import request from '@/utils/request'

// 国家列表
export function listCountry() {
  return request({
    url: '/common/country/listAll',
    method: 'get'
  })
}

// 批量试算运费：根据国家+较大重量（实重和抛重进行比较）算出运费模板维护内所有渠道的运费
export function getCalcAllByCountry(data) {
  return request({
    url: '/system/shipTplV3/calcAll',
    method: 'post',
    data
  })
}
