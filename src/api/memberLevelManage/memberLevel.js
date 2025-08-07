import request from '@/utils/request'

// 新增会员等级
export const addOrUpdate = (data) => {
  return request({
    url: '/admin/memberLevel/addOrUpdate',
    method: 'post',
    data
  })
}

// 会员绑定客户
export const memberLevelBindCustomer = (data) => {
  return request({
    url: '/admin/memberLevel/bind/customer',
    method: 'post',
    data
  })
}


//删除会员等级
export const memberLevelDelete = (id) => {
  return request({
    url: `/admin/memberLevel/delete/${id}`,
    method: 'post'
  })
}


// 会员等级列表
export const memberLevelPage = (data) => {
  return request({
    url: '/admin/memberLevel/page',
    method: 'post',
    data
  })
}

// 会员选择权益
export const memberLevelSelectedBenefit = (data) => {
  return request({
    url: '/admin/memberLevel/selected/benefit',
    method: 'post',
    data
  })
}





