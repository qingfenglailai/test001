import request from '@/utils/request'

// 国家列表
export function listCountry() {
  return request({
    url: '/common/country/listAll',
    method: 'get'
  })
}