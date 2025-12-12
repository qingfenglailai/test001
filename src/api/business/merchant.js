import request from '@/utils/request'

// 查询商户列表
export function listMerchant(query) {
  return request({
    url: '/admin/merchant/page',
    method: 'get',
    params: query
  })
}

// 查询详细
export function getMerchantDetail(merchantId) {
  return request({
    url: '/admin/merchant/' + merchantId,
    method: 'get'
  })
}
// 查询详细
export function getMerchant(merchantId) {
  return request({
    url: '/admin/merchant/detail' + merchantId,
    method: 'get'
  })
}

// 启用
export function activeMerchant(merchantId) {
  return request({
    url: `/admin/merchant/active?merchantId=${merchantId}`,
    method: 'post'
  })
}

// 禁用
export function forbidMerchant(merchantId) {
  return request({
    url: `/admin/merchant/forbid?merchantId=${merchantId}`,
    method: 'post'
  })
}

// 禁用
export function pushSet(cmd) {
  return request({
    url: `/admin/store/pushSet`,
    method: 'post',
    data: cmd
  })
}

// 邮件标发设置
export function emailSet(cmd){
  return request({
    url:`/admin/store/emailSet`,
    method: 'post',
    data: cmd
  })
}

// 标发
export function fulfillApi(id) {
  return request({
    url: `/admin/store/fulfill/${id}`,
    method: 'post'
  })
}

// 下载订单
// export function downOrderApi(id) {
//   return request({
//     url: '/admin/store/pull' + id,
//     method: 'get'
//   })
// }
export function downOrderApi(id) {
  return request({
    url: `/admin/store/pull/${id}`,
    method: 'get'
  })
}
// 提交订单
export function subOrderApi(id) {
  return request({
    url: `/admin/store/submit/${id}`,
    method: 'post'
  })
}

// 新增商户信息接口

export function addMerchantApi(data) {
  return request({
    url: '/admin/merchant/add ',
    method: 'post',
    data: data
  })
}

// 同步聚水潭店铺
export function syncJSTStoreApi() {
  return request({
    url: '/admin/merchant/syncJuStore',
    method: 'get'
  })
}

// 订单订单下载及提交方式
export function orderDownloadSetApi(data){
  return request({
    url:`/admin/store/orderDownloadSet`,
    method: 'post',
    data
  })
}

// 是否推送定制信息和是否推送异常sku设置
export function orderPushSetApi(data){
  return request({
    url:`/admin/store/orderPushSet`,
    method: 'post',
    data
  })
}

// 是否下载COD订单设置
export function codOrderSetApi(data){
  return request({
    url: `/admin/store/orderCodDownloadSet`,
    method: 'post',
    data
  })
}

// 定制信息配置
export function customizeConfigSetApi(data){
  return request({
    url: `/admin/store/customizeConfigSet`,
    method: 'post',
    data
  })
}
