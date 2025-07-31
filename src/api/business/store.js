import request from '@/utils/request'

// 查询商户列表分页
export function listStore(query) {
  return request({
    url: '/admin/store/page',
    method: 'get',
    params: query
  })
}

// 查询当前商户的所有店铺
export function listByMerchantId(merchantId) {
  return request({
    url: '/admin/store/listByMerchantId?merchantId=' + merchantId,
    method: 'get'
  })
}

// 启用
export function activeStore(storeId) {
  return request({
    url: `/admin/store/active?storeId=${storeId}`,
    method: 'post'
  })
}

// 禁用
export function forbidStore(storeId) {
  return request({
    url: `/admin/store/forbid?storeId=${storeId}`,
    method: 'post'
  })
}

// 店铺列表货币设置
export function currencySet(cmd){
  return request({
    url:`/admin/store/currencySet`,
    method: 'post',
    data: cmd
  })
}

export function listByMerchantIds(data) {
  return request({
    url: '/admin/store/listByMerchantIds',
    method: 'post',
    data: data
  })
}

// 查询未关联商户的店铺
export function listNotBindApi() {
  return request({
    url: '/admin/store/listNotBind',
    method: 'get'
  })
}
// 根据客户筛选店铺（客户单选版本）
export function listByCustomerId(params) {
  return request({
    url: '/admin/store/listByCustomerId',
    method: 'get',
    params
  })
}

// 根据客户筛选店铺（客户多选版本）
export function listByCustomerIds(data) {
  return request({
    url: '/admin/store/listByCustomerIds',
    method: 'post',
    data: data
  })
}

// 排除国家提交订到到聚水潭
export function excCountriseSet(data){
  return request({
    url:`/admin/store/excCountriseSet`,
    method: 'post',
    data: data
  })
}
