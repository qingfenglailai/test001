import request from '@/utils/request'

// 查询商户列表分页
export function listStore(query) {
  return request({
    url: '/admin/store/page',
    method: 'get',
    params: query
  })
}

// 查询当前商户的所有店铺
export function listByMerchantId(merchantId) {
  return request({
    url: '/admin/store/listByMerchantId?merchantId=' + merchantId,
    method: 'get'
  })
}

// 启用
export function activeStore(storeId) {
  return request({
    url: `/admin/store/active?storeId=${storeId}`,
    method: 'post'
  })
}

// 禁用
export function forbidStore(storeId) {
  return request({
    url: `/admin/store/forbid?storeId=${storeId}`,
    method: 'post'
  })
}

export function currencySet(cmd){
  return request({
    url:`/admin/store/currencySet`,
    method: 'post',
    data: cmd
  })
}

export function listByMerchantIds(data) {
  return request({
    url: '/admin/store/listByMerchantIds',
    method: 'post',
    data: data
  })
}

<<<<<<< HEAD
// 查询未关联商户的店铺
export function listNotBindApi() {
  return request({
    url: '/admin/store/listNotBind',
    method: 'get'
  })
}
=======
export function listByCustomerId(params) {
  return request({
    url: '/admin/store/listByCustomerId',
    method: 'get',
    params
  })
}
>>>>>>> 2400cba6ed8cd1e3c13a792ce9475dd2e9d06daa
