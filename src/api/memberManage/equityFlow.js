import request from '@/utils/request'

// 返点积分流水分页
export function listCusMemberApi(query) {
  return request({
    url: '/admin/cusMember/page',
    method: 'post',
    data: query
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
    data: query
  })
}
