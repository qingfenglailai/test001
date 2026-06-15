import request from '@/utils/request'

// 提现申请列表
export function withdrawPageApi(data) {
  return request({
    url: '/admin/cusCommission/withdraw/page',
    method: 'post',
    data
  })
}

// 导出提现申请列表
export function withdrawExportApi(data) {
  return request({
    url: '/admin/cusCommission/withdraw/export',
    method: 'post',
    data,
    responseType: 'blob'
  })
}

// 审核通过提现申请
export function withdrawApproveApi(id) {
  return request({
    url: `/admin/cusCommission/withdraw/approve/${id}`,
    method: 'post'
  })
}

// 拒绝提现申请
export function withdrawRejectApi(data) {
  return request({
    url: '/admin/cusCommission/withdraw/reject',
    method: 'post',
    data
  })
}

// 更新收款信息或拒绝原因
export function withdrawUpdateFieldsApi(data) {
  return request({
    url: '/admin/cusCommission/withdraw/updateFields',
    method: 'post',
    data
  })
}
