import request from '@/utils/request'

// 新增会员权益
export function addMemberBenefit(data) {
  return request({
    url: '/admin/memberBenefit/add',
    method: 'post',
    data
  })
}

// 会员权益详情
export function getMemberBenefitDetail(params) {
  return request({
    url: '/admin/memberBenefit/detail',
    method: 'get',
    params
  })
}

// 编辑会员权益
export function editMemberBenefit(data) {
  return request({
    url: '/admin/memberBenefit/edit',
    method: 'post',
    data
  })
}


// 会员权益列表
export function getMemberBenefitList(data) {
  return request({
    url: '/admin/memberBenefit/page',
    method: 'post',
    data
  })
}

// 设置失效或激活
export function updateStatus(data) {
  return request({
    url: '/admin/memberBenefit/updateStatus',
    method: 'post',
    data
  })
}
