import request from '@/utils/request'

export function listAfterSales(query) {
  return request({
    url: '/admin/afterSale/page',
    method: 'get',
    params: query
  })
}