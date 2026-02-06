import request from '@/utils/request'

// 获取商户列表数据
export function listMerchantApi() {
  return request({
    url: '/system/customer/getCustomerList',
    method: 'get',
  })
}

// 获取已经启用的店铺列表数据
export function listStoreApi() {
  return request({
    url: '/admin/store/listActive',
    method: 'get',
  })
}

// 通过输入店铺名词获取已经启用的店铺列表数据
export function getListStoreApiByKey(params) {
  return request({
    url: '/admin/store/listActiveByKey',
    method: 'get',
    params
  })
}

// 获取币种
export function listCurrencyApi(storeId) {
  return request({
    url: `/system/customer/getDefaultCurrencyByStoreId?storeId=${storeId}`,
    method: 'get',
  })
}
export function listCurrencyApi2(params) {
  return request({
    url: `/system/customer/getDefaultCurrencyByStoreId`,
    method: 'get',
    params
  })
}
// 运费模板
export function listShipTplApi() {
  return request({
    url: '/system/shipTplV3/all',
    method: 'get',
  })
}

// 查询运输方式下拉接口
export function listShippingMethodApi() {
  return request({
    url: '/admin/shippingMethod/listAll',
    method: 'get',
  })
}

// 根据客户查店铺，有显示绑定的店铺，没有查到显示全部

export function getStoreByCustomerIdApi(params) {
  return request({
    url: '/admin/store/getAllByCustomerId',
    method: 'get',
    params
  })
}