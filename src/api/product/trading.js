import request from '@/utils/request'

// 查询消费记录列表
export function listTrading(query) {
  return request({
    url: '/system/balance/list',
    method: 'get',
    params: query
  })
}

// 查询消费记录详细
export function getTrading(id) {
  return request({
    url: '/system/balance/' + id,
    method: 'get'
  })
}

// 新增消费记录
export function addTrading(data) {
  return request({
    url: '/system/balance',
    method: 'post',
    data: data
  })
}

// 修改消费记录
export function adjustBalance(data) {
  return request({
    url: '/system/balance/adjust',
    method: 'post',
    data: data
  })
}

// 提现审核
export function adjustBalanceTx(data) {
  return request({
    url: '/system/balance/adjustTx',
    method: 'post',
    data: data
  })
}

// 删除消费记录
export function delTrading(id) {
  return request({
    url: '/system/balance/' + id,
    method: 'delete'
  })
}

export function addAdminChangeBalance(data) {
  return request({
    url: '/system/balance/adminChangeBalance',
    method: 'post',
    data: data
  })
}