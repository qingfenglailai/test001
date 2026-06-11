import axios from 'axios'
import { Notification, MessageBox, Message } from 'element-ui'
import store from '@/store'
import { getToken } from '@/utils/auth'
import errorCode from '@/utils/errorCode'

// 是否显示重新登录
export let isRelogin = { show: false }
axios.defaults.headers['Content-Type'] = 'application/json;charset=utf-8'
// 创建axios实例
const service = axios.create({
  // axios中请求配置有baseURL选项，表示请求URL公共部分
  baseURL: process.env.VUE_APP_BASE_API,
  // 超时
  timeout: 3 * 60 * 1000
})

// 存储每个请求的 delayResponse 配置（WeakMap 自动回收，不会内存泄漏）
const _delayResponseMap = new WeakMap();

/**
 * 判断 blob 响应是否为 JSON 错误信息（而非文件流）
 * 使用 slice 读取，避免消耗原始 blob
 */
async function parseBlobError(data, contentType) {
  const isJsonType = data.type === 'application/json'
    || (contentType && contentType.toLowerCase().includes('application/json'))
  if (!isJsonType || !(data instanceof Blob)) {
    return null
  }
  try {
    const text = await data.slice(0, data.size, data.type).text()
    const json = JSON.parse(text)
    if (json && typeof json.code !== 'undefined') {
      return json
    }
  } catch (e) {
    // 非 JSON 错误响应，按文件流处理
  }
  return null
}

/** 统一处理业务状态码，非 200 时 reject */
function handleBusinessCode(code, msg) {
  if (code === 401) {
    if (!isRelogin.show) {
      isRelogin.show = true;
      MessageBox.confirm('登录状态已过期，您可以继续留在该页面，或者重新登录', '系统提示', {
          confirmButtonText: '重新登录',
          cancelButtonText: '取消',
          type: 'warning'
        }
      ).then(() => {
        store.dispatch('FedLogOut').then(() => {
          isRelogin.show = false;
          location.href = '/admin';
        })
      }).catch(() => {
        isRelogin.show = false
      })
    }
    return Promise.reject('无效的会话，或者会话已过期，请重新登录。')
  } else if (code === 500) {
    Message({
      message: msg,
      type: 'error'
    })
    return Promise.reject(new Error(msg))
  } else if (code !== 200) {
    Notification.error({
      title: msg
    })
    return Promise.reject('error')
  }
  return null
}

// request拦截器
const pendingRequests = new Map();
service.interceptors.request.use(config => {
  // isCancelToken 是否需要取消重复请求
  if(config.isCancelToken){
    const { method, url, params, data } = config;
    const requestKey = `${url.split('/').pop()}:${method}-${url}${123456}`;
    if (pendingRequests.has(requestKey)) {
      // 如果存在重复请求，取消之前的请求
      const cancelToken = pendingRequests.get(requestKey);
      pendingRequests.delete(requestKey);
      cancelToken.cancel('Duplicate request canceled');
    }

    // 创建新的 CancelToken
    const CancelToken = axios.CancelToken;
    const source = CancelToken.source();
    pendingRequests.set(requestKey, source);
    config.cancelToken = source.token;
  } //if(config.isCancelToken)

  // 将 delayResponse 存入 WeakMap，防止 Axios 内部合并配置时丢失
  if (config.delayResponse) {
    _delayResponseMap.set(config, config.delayResponse);
  }

  // 是否需要设置 token
  const isToken = (config.headers || {}).isToken === false
  if (getToken() && !isToken) {
    config.headers['token'] = getToken() // 让每个请求携带自定义token 请根据实际情况自行修改
  }

  // get请求映射params参数
  if (config.method === 'get' && config.params) {
    let url = config.url + '?';
    for (const propName of Object.keys(config.params)) {
      const value = config.params[propName];
      var part = encodeURIComponent(propName) + "=";
      if (value !== null && typeof(value) !== "undefined") {
        if (typeof value === 'object') {
          for (const key of Object.keys(value)) {
            let params = propName + '[' + key + ']';
            var subPart = encodeURIComponent(params) + "=";
            url += subPart + encodeURIComponent(value[key]) + "&";
          }
        } else {
          url += part + encodeURIComponent(value) + "&";
        }
      }
    }
    url = url.slice(0, -1);
    config.params = {};
    config.url = url;
  }
  return config
}, error => {
    Promise.reject(error)
})

// 响应拦截器
let resposeCnfigSelf = null;
service.interceptors.response.use(async res => {
    // 请求成功时，移除对应的请求
    const { method, url, params, data } = res.config;
    resposeCnfigSelf = res.config;
    const requestKey = `${url.split('/').pop()}:${method}-${url}${123456}`;
    pendingRequests.delete(requestKey);

    // 延迟返回：优先从 WeakMap 取值（最可靠），兜底从 config 取
    const _delayMs = _delayResponseMap.get(res.config) || res.config.delayResponse;
    if (_delayMs > 0) {
      _delayResponseMap.delete(res.config);
      await new Promise(resolve => setTimeout(resolve, Number(_delayMs)));
    }
    // blob 导出：后端错误时通常以 application/json 返回 { code, msg }
    if (res?.config?.responseType === 'blob') {
      const contentType = res.headers['content-type'] || res.headers['Content-Type'] || ''
      const errorJson = await parseBlobError(res.data, contentType)
      if (errorJson) {
        const code = errorJson.code || 200
        const msg = errorCode[code] || errorJson.msg || errorCode['default']
        const rejectResult = handleBusinessCode(code, msg)
        if (rejectResult) return rejectResult
      }
      // 仅当单接口显式要求时，返回完整响应以读取 headers（避免影响其它页面）
      if (res?.config?.returnFullResponseForBlob) {
        return res
      }
      return res.data
    }

    // 未设置状态码则默认成功状态
    const code = res.data.code || 200;
    // 获取错误信息
    const msg = errorCode[code] || res.data.msg || errorCode['default']
    const rejectResult = handleBusinessCode(code, msg)
    if (rejectResult) return rejectResult
    return res.data
  },
  async (error) => {
    // HTTP 异常时，blob 响应体可能仍是 JSON 错误信息
    if (error.response?.config?.responseType === 'blob' && error.response?.data instanceof Blob) {
      const contentType = error.response.headers['content-type'] || error.response.headers['Content-Type'] || ''
      const errorJson = await parseBlobError(error.response.data, contentType)
      if (errorJson) {
        const code = errorJson.code || 500
        const msg = errorCode[code] || errorJson.msg || errorCode['default']
        const rejectResult = handleBusinessCode(code, msg)
        if (rejectResult) return rejectResult
      }
    }

    let { message } = error;
    if(message === 'Duplicate request canceled'){
      // 请求失败时，移除对应的请求
      const { method, url, params, data } = resposeCnfigSelf;
      const requestKey = `${url.split('/').pop()}:${method}-${url}${123456}`;
      pendingRequests.delete(requestKey);
      console.log( method, url, params, data);
       message = "数据正在处理中，请勿重复操作";
    }

    if (message === "Network Error") {
      message = "后端接口连接异常";
    }
    else if (message.includes("timeout")) {
      message = "系统接口请求超时";
    }
    else if (message.includes("Request failed with status code")) {
      message = "系统接口" + message.substr(message.length - 3) + "异常";
    }
    Message({
      message: message,
      type: 'error',
      duration: 5 * 1000
    })
    return Promise.reject(error)
  }
)

export default service
