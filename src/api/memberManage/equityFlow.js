import request from '@/utils/request'

// 返点积分流水分页
export function listCusMemberApi(query) {
  return request({
    url: '/admin/cusMember/page',
    method: 'post',
    data: query
  })
}

// 批量审核和取消发放
export function batchConfirmOrCancelApi(query) {
  return request({
    url: '/admin/cusMember/batchConfirmOrCancel',
    method: 'post',
    data: query
  })
}

// 单个审核
// export function singleConfirmApi(id) {
//   return request({
//     url:  `/admin/cusMember/confirmById/${id}`,
//     method: 'post',
//   })
// }

// 会员积分汇总数据查询
export function totalPointApi(params) {
  return request({
    url: '/admin/cusMember/getTotalPoint',
    method: 'get',
    params
  })
}

// 根据ID查发放记录
export function pointRecordApi(rebateId) {
  return request({
    url: `/admin/cusMember/pointRecord/${rebateId}`,
    method: 'get',
  })
}

// 返点失败获取失败原因
export function failedMsgApi(itemId) {
  return request({
    url: `/admin/cusMember/getFailedMsg/${itemId}`,
    method: 'get',
  })
}

// 积分返点导出
export function exportCusMemberApi(query) {
  return request({
    url: '/admin/cusMember/export',
    method: 'post',
    data: query,
    responseType: "blob",
  })
}

// 获取审核提示信息
export function dataForBatchConfirmApi(query) {
  return request({
    url: '/admin/cusMember/getDataForBatchConfirm',
    method: 'post',
    data: query
  })
}

// 月总消费更新
export function updateConsumptionAmountApi(data) {
  return request({
    url: '/admin/cusMember/updateConsumptionAmount',
    method: 'post',
    data
  })
}

// 会员等级
export function memberLevelApi(params) {
  return request({
    url: '/admin/memberLevel/list',
    method: 'get',
    params
  })
}

// 其他权益分页
export function otherBenefitApi(query) {
  return request({
    url: '/admin/otherBenefit/page',
    method: 'post',
    data: query
  })
}

// 其他权益取消
export function cancelOtherBenefitApi(params) {
  return request({
    url: '/admin/otherBenefit/cancel',
    method: 'get',
    params
  })
}

// 其他权益导出
export function exportOtherBenefitApi(query) {
  return request({
    url: '/admin/otherBenefit/export',
    method: 'post',
    data: query,
    responseType: "blob",
  })
}

// 取消发放
export function cancelPayoutApi(id) {
  return request({
    url: `/admin/cusMember/cancel/${id}`,
    method: 'post'
  })
}