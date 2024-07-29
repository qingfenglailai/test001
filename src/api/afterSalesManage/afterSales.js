import request from '@/utils/request'

// 售后列表
export function listAfterSalesApi(query) {
  return request({
    url: '/admin/afterSale/page',
    method: 'get',
    params: query
  })
}

// 获取售后原因下拉列表
export function listAfterSalesReasonApi(query) {
  return request({
    url: '/admin/afterSale/reason/list',
    method: 'get',
    params: query
  })
}