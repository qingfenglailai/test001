import axios from 'axios'
import { Notification, MessageBox, Message } from 'element-ui'
import store from '@/store'
import { getToken } from '@/utils/auth'
import errorCode from '@/utils/errorCode'

axios.defaults.headers['Content-Type'] = 'application/json;charset=utf-8'
// 创建axios实例
const service = axios.create({
  // axios中请求配置有baseURL选项，表示请求URL公共部分
  baseURL: process.env.VUE_APP_BASE_API,
  // 超时
  timeout: 30000
})

// request拦截器
const pendingRequests = new Map();
service.interceptors.request.use(config => {
  // isCancelToken 是否需要取消重复请求
  if(config.isCancelToken){
    const { method, url, params, data } = config;
    const requestKey = `${url.split('/').pop()}:${method}-${url}${method === 'post'?'-'+JSON.stringify(data):(params?'-' + JSON.stringify(params):'')}`;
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
service.interceptors.response.use(res => {
    // 请求成功时，移除对应的请求
    const { method, url, params, data } = res.config;
    resposeCnfigSelf = res.config;
    const requestKey = `${url.split('/').pop()}:${method}-${url}${method === 'post'?'-'+JSON.stringify(data):(params?'-' + JSON.stringify(params):'')}`;
    pendingRequests.delete(requestKey);

    // 未设置状态码则默认成功状态
    const code = res.data.code || 200;
    // 获取错误信息
    const msg = errorCode[code] || res.data.msg || errorCode['default']
    if (code === 401) {
      MessageBox.confirm('登录状态已过期，您可以继续留在该页面，或者重新登录', '系统提示', {
          confirmButtonText: '重新登录',
          cancelButtonText: '取消',
          type: 'warning'
        }
      ).then(() => {
        store.dispatch('LogOut').then(() => {
          location.href = '/admin';
        })
      })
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
    } else {
      return res.data
    }
  },
  (error) => {
    let { message } = error;
    if(message === 'Duplicate request canceled'){
      // 请求失败时，移除对应的请求
      const { method, url, params, data } = resposeCnfigSelf;
      const requestKey = `${url.split('/').pop()}:${method}-${url}${method === 'post'?'-'+JSON.stringify(data):(params?'-' + JSON.stringify(params):'')}`;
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
