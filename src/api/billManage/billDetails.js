import request from '@/utils/request'

// 查询结算订单明细列表分页
export function billOrderApi(query) {
  return request({
    url: '/admin/order/bill/page',
    method: 'get',
    params: query
  })
}