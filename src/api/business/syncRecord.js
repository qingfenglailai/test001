import request from '@/utils/request'

// 查询列表分页
export function listSyncRecord(query) {
  return request({
    url: '/admin/syncLog/page',
    method: 'get',
    params: query
  })
}

export function detailSyncRecord(key) {
  return request({
    url: `/admin/shippingMethod/detail?key=${key}`,
    method: 'get'
  })
}