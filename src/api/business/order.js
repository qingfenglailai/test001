import request from '@/utils/request'

// 查询订单列表分页
export function listOrder(query) {
  return request({
    url: '/admin/order/page',
    method: 'get',
    params: query
  })
}

export function detail(id) {
  return request({
    url: `/admin/order/${id}`,
    method: 'get'
  })
}

export function saveTrackNoEnd(cmd) {
  return request({
    url: `/admin/order/saveTrackNoEnd`,
    method: 'post',
    data: cmd
  })
}

/**
 * 依据选择id进行推送物流信息
 * @param {*} cmd 
 * @returns 
 */
export function pushFulfillmentByIds(cmd) {
  return request({
    url: `/admin/order/pushFulfillment`,
    method: 'post',
    data: cmd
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
