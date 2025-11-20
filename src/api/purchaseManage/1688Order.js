import request from '@/utils/request'

// 1688产品映射分页列表
export function order1688PageApi(data) {
    return request({
        url: '/admin/order/1688/page',
        method: 'post',
        data
    })
}

// 查看物流信息
export function getLogisticsTraceInfosApi(query) {
    return request({
      url: "/admin/order/1688/getLogisticsTraceInfos",
      method: "get",
      params: query
    });
  }

//  导出
export function export1688OrderApi(data) {
    return request({
      url: '/admin/order/1688/export',
      method: 'post',
      data,
      responseType: 'blob',
    })
  }

//   催卖家发货
export function urgeDeliveryApi(query) {
    return request({
      url: "/admin/order/1688/urgeDelivery",
      method: "get",
      params: query
    });
  }