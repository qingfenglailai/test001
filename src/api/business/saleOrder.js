import request from '@/utils/request'

// 查询订单列表分页
export function listSaleOrder(query) {
  return request({
    url: '/admin/order/page',
    method: 'get',
    params: query
  })
}

export function saleOrderDetail(id) {
  return request({
    url: `/admin/order/${id}`,
    method: 'get'
  })
}

/**
 * 推送全部条件订单
 * @param {*} cmd 
 * @returns 
 */
export function pushFulfillmentAll(cmd) {
  return request({
    url: `/admin/order/pushFulfillment`,
    method: 'post',
    data: cmd
  })
}
