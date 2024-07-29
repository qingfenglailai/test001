import request from '@/utils/request'

// 获取商户列表数据
export function listMerchantApi() {
  return request({
    url: '/admin/merchant/listActive',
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