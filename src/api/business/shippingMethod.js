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

export function detailShippingMethod(params) {
  return request({
    url: `/admin/shippingMethod/detail`,
    method: 'get',
    params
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

// 获取发货渠道列表 tree
export function getListByScCode() {
  return request({
    url: `/admin/shippingMethod/ListByScCode`,
    method: 'get'
  })
}

// 渠道等级设置
export function updateShippingLevel(data) {
  return request({
    url: '/admin/shippingMethod/updateShippingMethod',
    method: 'post',
    data: data
  })
}

// 设置标发方式
export function updateHeadSendFlag(data) {
  return request({
    url: '/admin/shippingMethod/updateHeadSendFlag',
    method: 'post',
    data: data
  })
}


// 抛比系数设置
export function updateVolumeRateCoef(data) {
  return request({
    url: '/admin/shippingMethod/updateVolumeRateCoef',
    method: 'post',
    data: data
  })
}