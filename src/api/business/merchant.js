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
export function activeMerchant(formData) {
  return request({
    // url: `/admin/merchant/active?merchantId=${merchantId}`,
    url: '/admin/merchant/active',
    method: 'post',
    data:formData,
    Headers: {
      'Content-Type': 'application/x-www-form-urlencoded'
    }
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