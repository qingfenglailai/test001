import { Notification, Message } from 'element-ui'
import { getToken } from '@/utils/auth'

/**
 * 多线程批量请求处理器 - 批次级返回
 * 返回按批次整合的结果，而非逐条展开
 * @batchSize: 批次大小
 * @workerCount: 线程数
 * @retryCount: 重试次数
 * @timeout: 超时时间
 * @resultMode: 结果返回模式: 'batch' - 按批次返回 / 'merged' - 合并所有批次的业务数据（去重）/ 'raw' - 原始批次响应（包含完整的response）
 * @options: 扩展参数
 */
export class MultiThreadBatchRequest {
  constructor(options = {}) {
    this.options = {
      batchSize: 20,
      workerCount: 5,
      retryCount: 3,
      timeout: 30000,
      resultMode: 'merged',
      // 调试开关：打印每个批次的入参/体积/耗时等（默认关闭）
      debug: false,
      // 调试时：payload 预览条数（避免刷屏）
      debugPreview: 5,
      // 调试时：是否在 URL 上追加标记参数（便于在 Network 中区分请求来源）
      debugMarkInQuery: true,
      ...options
    }

    this.workers = []
    this.batchResults = [] // 存储批次级结果
    this.isCancelled = false
  }

  async execute(params, onProgress) {
    const { config, batchSize = 20, workerCount = 5, resultMode } = params

    // 可在调用 execute 时临时开启调试
    if (typeof params.debug === 'boolean') this.options.debug = params.debug
    if (typeof params.debugPreview === 'number') this.options.debugPreview = params.debugPreview
    if (typeof params.debugMarkInQuery === 'boolean') this.options.debugMarkInQuery = params.debugMarkInQuery

    if (resultMode) this.options.resultMode = resultMode

    this.options.batchSize = batchSize
    this.options.workerCount = workerCount

    const dataArray = config.data || []

    // 调试：给这一轮 execute 生成一个 requestId，方便在 Network/后端日志中串起来
    const requestId = config.requestId || `${Date.now()}_${Math.random().toString(16).slice(2)}`
    // 写回，后续用于 worker / headers / query 标记
    config.requestId = requestId

    if (!Array.isArray(dataArray) || dataArray.length === 0) {
      return Promise.resolve({ data: [], total: 0, batches: 0 })
    }

    if (typeof Worker === 'undefined') {
      return this.fallbackToSingleThread(dataArray, config, onProgress)
    }

    this.onProgress = onProgress
    const chunks = this.chunkArray(dataArray, batchSize)
    this.totalBatches = chunks.length

    console.log(
      `[MultiThread] 数据分片: 共 ${dataArray.length} 条，分成 ${chunks.length} 批，使用 ${Math.min(workerCount, chunks.length)} 个 Workers`,
      this.options.debug ? ` (debug ON, rid=${requestId})` : ''
    )

    try {
      const workerScript = this.getWorkerScript()
      const blob = new Blob([workerScript], { type: 'application/javascript' })
      const workerUrl = URL.createObjectURL(blob)

      const requestConfig = this.prepareRequestConfig(config)
      const result = await this.runWorkerPool(chunks, requestConfig, workerUrl)

      URL.revokeObjectURL(workerUrl)
      return result

    } catch (error) {
      console.error('[MultiThread] 执行错误:', error)
      throw error
    }
  }

  chunkArray(array, size) {
    const chunks = []
    for (let i = 0; i < array.length; i += size) {
      chunks.push({
        items: array.slice(i, i + size), // 这是数组
        startIndex: i,
        chunkId: Math.floor(i / size),
        count: Math.min(size, array.length - i)
      })
    }
    return chunks
  }

  prepareRequestConfig(config) {
    const isToken = (config.headers || {}).isToken === false
    const headers = {
      'Content-Type': 'application/json;charset=utf-8',
      ...config.headers
    }

    if (getToken() && !isToken) {
      headers['token'] = getToken()
    }

    const baseURL = config.baseURL || process.env.VUE_APP_BASE_API || ''
    const url = config.url.startsWith('http') ? config.url : `${baseURL}${config.url}`

    return {
      url,
      method: (config.method || 'POST').toUpperCase(),
      headers,
      timeout: this.options.timeout,
      // 如果后端需要 { list: [...] } 格式，配置 dataKey
      dataKey: config.dataKey || null,
      // 调试相关
      debug: !!this.options.debug,
      debugPreview: this.options.debugPreview,
      debugMarkInQuery: this.options.debugMarkInQuery,
      requestId: config.requestId || null
    }
  }

  runWorkerPool(chunks, requestConfig, workerUrl) {
    return new Promise((resolve, reject) => {
      const workerCount = Math.min(this.options.workerCount, chunks.length)
      const pendingChunks = [...chunks]
      let completedBatches = 0

      for (let i = 0; i < workerCount; i++) {
        const worker = new Worker(workerUrl)

        worker.onmessage = (e) => {
          const { type, data, error, meta } = e.data

          switch (type) {
            case 'batch_complete':
              completedBatches++

              // 保存批次级结果（不展开）
              this.batchResults.push({
                chunkId: meta.chunkId,
                startIndex: meta.startIndex,
                count: meta.count,
                success: true,
                response: data, // 完整的后端响应
                items: meta.items // 原始请求数据（用于对照）
              })

              // 进度回调
              if (this.onProgress) {
                this.onProgress({
                  percentage: Math.round((completedBatches / this.totalBatches) * 100),
                  completed: completedBatches,
                  total: this.totalBatches,
                  currentBatch: meta.chunkId,
                  batchSize: meta.count
                })
              }

              // 分配下一批或结束
              if (pendingChunks.length > 0 && !this.isCancelled) {
                const nextChunk = pendingChunks.shift()
                worker.postMessage({
                  type: 'process',
                  chunk: nextChunk,
                  config: requestConfig,
                  retryCount: this.options.retryCount
                })
              } else if (completedBatches === this.totalBatches) {
                this.finalize(resolve, reject)
              }
              break

            case 'error':
              completedBatches++
              this.batchResults.push({
                chunkId: meta.chunkId,
                startIndex: meta.startIndex,
                count: meta.count,
                success: false,
                error: error.message,
                items: meta.items
              })

              if (completedBatches === this.totalBatches) {
                this.finalize(resolve, reject)
              }
              break

            case 'auth_error':
              this.handleAuthError()
              reject(new Error('登录状态已过期'))
              break
          }
        }

        worker.onerror = (err) => {
          console.error(`[Worker ${i}] 错误:`, err)
        }

        if (pendingChunks.length > 0) {
          const chunk = pendingChunks.shift()
          worker.postMessage({
            type: 'process',
            chunk,
            config: requestConfig,
            retryCount: this.options.retryCount
          })
        }

        this.workers.push(worker)
      }

      // 超时保护
      setTimeout(() => {
        if (completedBatches < this.totalBatches) {
          this.terminateAll()
          reject(new Error('请求处理超时'))
        }
      }, this.options.timeout * 3)
    })
  }

  finalize(resolve, reject) {
    this.terminateAll()

    const { resultMode } = this.options

    let finalResult

    switch (resultMode) {
      case 'batch':
        // 模式1：按批次返回
        finalResult = {
          data: this.batchResults,
          total: this.batchResults.length,
          success: this.batchResults.filter(b => b.success).length,
          failed: this.batchResults.filter(b => !b.success).length,
          batches: this.totalBatches
        }
        break

      case 'raw':
        // 模式2：返回原始响应数组
        finalResult = {
          data: this.batchResults.map(b => b.response),
          total: this.batchResults.length,
          batches: this.totalBatches
        }
        break

      case 'merged':
      default:
        // 模式3：智能合并（默认）
        finalResult = this.mergeBatchResults()
        break
    }

    // 错误提示
    const failedBatches = this.batchResults.filter(b => !b.success)
    if (failedBatches.length > 0) {
      Message({
        message: `${failedBatches.length} 个批次处理失败`,
        type: 'error',
        duration: 5 * 1000
      })
    }

    resolve(finalResult)
  }

  /**
   * 智能合并批次结果
   * 将各批次的 response.data 数组合并、去重
   */
  mergeBatchResults() {
    const allBusinessData = []
    const errorMsgs = []

    this.batchResults.forEach(batch => {
      if (!batch.success) {
        errorMsgs.push({
          chunkId: batch.chunkId,
          error: batch.error,
          items: batch.items
        })
        return
      }

      const response = batch.response
      // 适配不同后端返回格式
      let businessData = null

      if (response.data && Array.isArray(response.data)) {
        // 格式1: { code: 200, data: [...] }
        businessData = response.data
      } else if (response.data && response.data.data && Array.isArray(response.data.data)) {
        // 格式2: { code: 200, data: { data: [...], msg: '' } }
        businessData = response.data.data
      } else if (Array.isArray(response)) {
        // 格式3: 直接返回数组
        businessData = response
      }

      if (businessData) {
        // 添加批次标记（便于追踪）
        const markedData = businessData.map(item => ({
          ...item,
          _batchId: batch.chunkId, // 标记来自哪个批次
          _batchIndex: batch.startIndex
        }))
        allBusinessData.push(...markedData)
      }
    })

    // 去重（根据id字段，如果有的话）
    const uniqueData = this.deduplicateById(allBusinessData)

    return {
      data: uniqueData,              // 合并后的业务数据（去重）
      rawBatches: this.batchResults, // 原始批次数据（备查）
      total: uniqueData.length,      // 总记录数（去重后）
      totalBatches: this.totalBatches,
      successBatches: this.batchResults.filter(b => b.success).length,
      failedBatches: this.batchResults.filter(b => !b.success).length,
      errors: errorMsgs
    }
  }

  /**
   * 根据id去重
   */
  deduplicateById(array) {
    if (!array.length) return []

    // 检查是否有id字段
    const hasId = Object.prototype.hasOwnProperty.call(array[0], 'id')
    if (!hasId) return array

    const seen = new Set()
    return array.filter(item => {
      if (seen.has(item.id)) return false
      seen.add(item.id)
      return true
    })
  }

  handleAuthError() {
    Notification.warning({
      title: '登录状态已过期',
      message: '批量请求中检测到登录失效'
    })
  }

  terminateAll() {
    this.workers.forEach(worker => worker.terminate())
    this.workers = []
  }

  cancel() {
    this.isCancelled = true
    this.terminateAll()
    Message.info('已取消批量请求')
  }

  async fallbackToSingleThread(dataArray, config, onProgress) {
    const chunks = this.chunkArray(dataArray, this.options.batchSize)
    this.batchResults = []

    for (let i = 0; i < chunks.length; i++) {
      try {
        const response = await fetch(this.prepareRequestConfig(config).url, {
          method: (config.method || 'POST').toUpperCase(),
          headers: {
            'Content-Type': 'application/json;charset=utf-8',
            ...(getToken() ? { 'token': getToken() } : {})
          },
          body: (config.dataKey
            ? JSON.stringify({ [config.dataKey]: chunks[i].items })
            : JSON.stringify(chunks[i].items))
        })

        if (this.options.debug) {
          console.log('[SingleThread Request]', { chunkId: i, itemsLen: chunks[i].items.length })
        }

        const data = await response.json()

        this.batchResults.push({
          chunkId: i,
          success: true,
          response: data,
          items: chunks[i].items
        })

        if (onProgress) {
          onProgress({ percentage: Math.round((i + 1) / chunks.length * 100) })
        }

      } catch (error) {
        this.batchResults.push({
          chunkId: i,
          success: false,
          error: error.message,
          items: chunks[i].items
        })
      }
    }

    return this.mergeBatchResults()
  }

  getWorkerScript() {
    return `
      self.onmessage = async function(e) {
        const { type, chunk, config, retryCount } = e.data
        if (type !== 'process') return

        const { items, startIndex, chunkId, count } = chunk

        const fetchBatch = async (attempt = 1) => {
          const controller = new AbortController()
          const timeoutId = setTimeout(() => controller.abort(), ${this.options.timeout})

          try {
            // 组装请求体
            const requestBody = config.dataKey
              ? JSON.stringify({ [config.dataKey]: items })
              : JSON.stringify(items)

            // ===== DEBUG: 打标 + 打印每个请求入参（Worker 线程里最准确）=====
            const t0 = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now()

            // 1) URL 打标（可选）：便于在 Network 列表区分每个 chunk
            let finalUrl = config.url
            if (config.debug && config.debugMarkInQuery) {
              const mark = \`__fromWorker=1&__rid=\${encodeURIComponent(config.requestId || '')}&__chunkId=\${chunkId}&__len=\${items ? items.length : 0}\`
              finalUrl += (finalUrl.indexOf('?') >= 0 ? '&' : '?') + mark
            }

            // 2) Header 打标（可选）：便于后端日志对齐
            const headers = { ...(config.headers || {}) }
            if (config.debug) {
              headers['X-From-Worker'] = '1'
              headers['X-Debug-ReqId'] = String(config.requestId || '')
              headers['X-Debug-ChunkId'] = String(chunkId)
              headers['X-Debug-Batch-Len'] = String(items ? items.length : 0)
              headers['X-Debug-Body-Size'] = String(requestBody ? requestBody.length : 0)
            }

            if (config.debug) {
              const previewN = Number(config.debugPreview || 0)
              let bodyPreview = null
              try {
                bodyPreview = Array.isArray(items) && previewN > 0 ? items.slice(0, previewN) : null
              } catch (e) {}

              console.log('[Worker Request]',
                { rid: config.requestId, chunkId, startIndex, count,
                  itemsLen: items ? items.length : 0,
                  method: config.method, url: finalUrl,
                  bodySize: requestBody ? requestBody.length : 0,
                  preview: bodyPreview
                }
              )
            }
            // ================================================================

            const response = await fetch(finalUrl, {
              method: config.method,
              headers,
              body: requestBody,
              signal: controller.signal
            })

            clearTimeout(timeoutId)

            if (response.status === 401) {
              self.postMessage({ type: 'auth_error' })
              throw new Error('401 Unauthorized')
            }

            if (!response.ok) {
              throw new Error('Request failed with status code ' + response.status)
            }

            const data = await response.json()
            const t1 = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now()
            if (config.debug) {
              console.log('[Worker Response]', { rid: config.requestId, chunkId, status: response.status, costMs: Math.round(t1 - t0) })
            }

            const code = data.code || 200

            if (code !== 200) {
              throw new Error(data.msg || '业务错误')
            }

            return {
              success: true,
              data: data,
              attempt: attempt
            }

          } catch (error) {
            clearTimeout(timeoutId)

            if (attempt < retryCount && error.name !== 'AbortError') {
              const delay = Math.min(1000 * Math.pow(2, attempt - 1), 5000)
              await new Promise(r => setTimeout(r, delay))
              return fetchBatch(attempt + 1)
            }

            throw error
          }
        }

        try {
          const result = await fetchBatch()

          self.postMessage({
            type: 'batch_complete',
            data: result.data, // 完整的后端响应
            meta: {
              chunkId,
              startIndex,
              count,
              items // 原始请求数据
            }
          })

        } catch (error) {
          self.postMessage({
            type: 'error',
            error: { message: error.message },
            meta: { chunkId, startIndex, count, items }
          })
        }
      }
    `
  }
}

export const multiThreadBatchRequest = new MultiThreadBatchRequest()

export default MultiThreadBatchRequest
