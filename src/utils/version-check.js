/**
 * 版本检测工具 —— 基于 localStorage 持久化版本号
 *
 * 工作原理：
 * 1. 打包时 webpack 插件生成 version.json（带唯一时间戳）
 * 2. 页面启动时 fetch version.json 获取「服务器最新版本」
 * 3. 与 localStorage 中保存的「上次已知版本」对比
 *    - 有差异 → 立即弹框通知更新（无需等待轮询）
 *    - 无差异 → 静默记录并开始轮询，用于检测用户「挂机」期间的新部署
 * 4. 用户点击刷新 → 先更新 localStorage → 再 reload
 *    （保证刷新后不会再次弹框）
 */

const LS_KEY = 'app_version_key'
const POLL_INTERVAL = 60 * 1000 // 1 分钟轮询一次，确保服务器更新后用户能尽快感知

let pollingTimer = null
const listeners = []

/**
 * 从服务器获取最新 version.json，每次带时间戳防止缓存
 * @returns {Promise<string|null>}
 */
async function fetchVersion() {
  try {
    const res = await fetch(`./version.json?_t=${Date.now()}`, {
      cache: 'no-store'
    })
    if (!res.ok) return null
    const data = await res.json()
    return data.version ? String(data.version) : null
  } catch (_) {
    return null
  }
}

/**
 * 注册「检测到新版本」的回调
 * @param {Function} callback - 参数为新版本号字符串
 */
export function onVersionChange(callback) {
  if (typeof callback === 'function') {
    listeners.push(callback)
  }
}

function notify(newVersion) {
  listeners.forEach(fn => fn(newVersion))
}

/**
 * 仅将新版本写入 localStorage，不刷新页面
 * 用于「关闭弹框但不强制刷新」的场景
 * @param {string} newVersion
 */
export function confirmUpdate(newVersion) {
  if (newVersion) {
    localStorage.setItem(LS_KEY, newVersion)
  }
}

/**
 * 在用户点击「立即刷新」时调用
 * 先把新版本存入 localStorage，再刷新，确保刷新后不再弹框
 * @param {string} newVersion
 */
export function confirmUpdateAndReload(newVersion) {
  confirmUpdate(newVersion)
  window.location.reload(true)
}

/**
 * 停止后台轮询
 */
export function stopVersionPolling() {
  if (pollingTimer) {
    clearInterval(pollingTimer)
    pollingTimer = null
  }
}

/**
 * 初始化版本检测（在 App.vue mounted 中调用）
 *
 * 启动逻辑：
 * ① 立即 fetch 服务器版本
 * ② 与 localStorage 对比 —— 有差异则立刻触发弹框
 * ③ 无差异则静默记录，启动定时轮询捕获「挂机」期间的新部署
 */
export async function startVersionPolling() {
  const serverVersion = await fetchVersion()

  // 获取失败（如 version.json 不存在）则退出，不影响正常使用
  if (!serverVersion) return

  const localVersion = localStorage.getItem(LS_KEY)

  if (!localVersion) {
    // 首次访问：直接记录当前版本，不弹框
    localStorage.setItem(LS_KEY, serverVersion)
  } else if (localVersion !== serverVersion) {
    // 页面刚加载就发现版本不一致 → 立即弹框
    // 注意：不再 return，继续往下启动轮询，确保后续部署也能感知
    notify(serverVersion)
  }

  // 无论是否刚刚弹框，都启动后台轮询，检测「挂机」期间的新部署
  if (pollingTimer) clearInterval(pollingTimer)

  pollingTimer = setInterval(async () => {
    const latest = await fetchVersion()
    if (!latest) return

    const stored = localStorage.getItem(LS_KEY)
    if (stored && latest !== stored) {
      // 发现新版本 → 弹框通知，但不停止轮询
      // 这样用户关闭弹框后，下一次部署依然能被检测到
      notify(latest)
    }
  }, POLL_INTERVAL)
}
