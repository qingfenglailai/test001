import request from '@/utils/request'

// 所有规格基础信息列表
export function allRule(query) {
  return request({
    url: '/system/productRule/all',
    method: 'get',
    params: query
  })
}

// 查询规格基础信息列表
export function listRule(query) {
  return request({
    url: '/system/productRule/list',
    method: 'get',
    params: query
  })
}

// 查询规格基础信息详细
export function getRule(id) {
  return request({
    url: '/system/productRule/' + id,
    method: 'get'
  })
}

// 新增规格基础信息
export function addRule(data) {
  return request({
    url: '/system/productRule',
    method: 'post',
    data: data
  })
}

// 修改规格基础信息
export function updateRule(data) {
  return request({
    url: '/system/productRule',
    method: 'put',
    data: data
  })
}

// 删除规格基础信息
export function delRule(id) {
  return request({
    url: '/system/productRule/' + id,
    method: 'delete'
  })
}
