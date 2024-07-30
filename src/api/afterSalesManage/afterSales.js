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

// 更新售后原因
export function updateAfterSalesReasonApi(data) {
  return request({
    url: '/admin/afterSale/reason/update',
    method: 'post',
    data: data
  })
}

// 获取售后编辑一大串内容
export function afterSalesReasonConApi() {
  return request({
    url: '/admin/afterSale/reason/all',
    method: 'get'
  })
}

// 售后单作废
export function cancelAfterSalesApi(ids) {
  return request({
    url: `/admin/afterSale/cancel/${ids}`,
    method: 'post'
  })
}

// 售后单审核
export function reviewAfterSalesApi(formData) {
  return request({
    url: `/admin/afterSale/review/${formData.ids}`,
    method: 'post',
    data: formData,
    Headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
  })
}