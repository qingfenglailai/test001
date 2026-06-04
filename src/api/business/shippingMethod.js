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

/**
 * 管理端更新渠道（ShippingMethodAdminUpdateCommand）：id 必填；url / defaultChannel / quoteAlias 按需传入，未传字段后端不修改
 */
export function updateShippingMethod(data) {
  if (data == null || data.id == null) {
    return Promise.reject(new Error('缺少渠道 id'))
  }
  const payload = { id: data.id }
  if (Object.prototype.hasOwnProperty.call(data, 'url')) {
    payload.url = data.url
  }
  if (Object.prototype.hasOwnProperty.call(data, 'defaultChannel')) {
    payload.defaultChannel = data.defaultChannel
  }
  if (Object.prototype.hasOwnProperty.call(data, 'quoteAlias')) {
    payload.quoteAlias = data.quoteAlias
  }
  return request({
    url: `/admin/shippingMethod/update`,
    method: 'post',
    data: payload
  })
}

/** 删除运输方式渠道（仅超级管理员，后端校验） */
export function deleteShippingMethodChannel(id) {
  return request({
    url: `/admin/shippingMethod/delete`,
    method: 'post',
    params: { id }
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

// 渠道等级设置 / 渠道属性
export function updateShippingLevel(data) {
  return request({
    url: '/admin/shippingMethod/updateShippingMethod',
    method: 'post',
    data: data
  })
}

// 设置标发方式
export function setFulfillWayApi(data) {
  return request({
    url: '/admin/shippingMethod/setFulfillWay',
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


/**
 * 新版运输方式查询
 * **/

//  所有服务商信息 (云途 燕文)
export function listProvider(params) {
  return request({
    url: '/admin/shippingMethod/listProvider',
    method: 'get',
    params
  })
}

/**
 * 查询服务商代码对应的默认渠道 G6层级
 * @spCode:渠道代码
 * **/
export function listDefaultChannelBySpCode(params) {
  return request({
    url: '/admin/shippingMethod/listDefaultChannelBySpCode',
    method: 'get',
    params
  })
}

/**
 * 查询渠道asCode 对应的衍生渠道
 * @asCode: 渠道asCode
 * **/
export function listByAsCode(params) {
  return request({
    url: '/admin/shippingMethod/listByAsCode',
    method: 'get',
    params
  })
}

// 查询所有的默认渠道
export function listAllDefaultChannel() {
  return request({
    url: '/admin/shippingMethod/listAllDefaultChannel',
    method: 'get'
  })
}

/**
 * 设置时效 用这个接口
 * **/
export function updateTimeliness(data) {
  return request({
    url: '/admin/shippingMethod/updateTimeliness',
    method: 'post',
    data: data
  })
}

/**
 * 获取渠道时效
 *@smCode: 渠道代码
 * **/
export function getShippingTimeliness(params) {
  return request({
    url: '/admin/shippingMethod/getShippingTimeliness',
    method: 'get',
    params
  })
}

