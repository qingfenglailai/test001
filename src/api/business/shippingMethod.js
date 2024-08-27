import request from '@/utils/request'

// 查询库存列表分页
export function pageShippingMethod(query) {
  return request({
    url: '/admin/shippingMethod/page',
    method: 'get',
    params: query
  })
}
export function listShippingMethod(query) {
  return request({
    url: '/admin/shippingMethod/list',
    method: 'get',
    params: query
  })
}

export function detailShippingMethod(key) {
  return request({
    url: `/admin/shippingMethod/detail?key=${key}`,
    method: 'get'
  })
}

export function updateShippingMethod(data) {
  return request({
    url: `/admin/shippingMethod/update`,
    method: 'post',
    data: data
  })
}

export function syncShippingMethod() {
  return request({
    url: `/admin/shippingMethod/sync`,
    method: 'post'
  })
}