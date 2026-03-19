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
    timeout: 1000 * 60,
    data
  })
}

// 国家分区
/****
 AU、CA、US、AR
 AU：AU1、AU2、AU3、AU4
 CA:CA1、CA2、CA3
 US:US1--US9
 AR:AR1、AR2、AR3、AR4
 ***/
const countryPartition = {
  AU: ['AU1', 'AU2', 'AU3', 'AU4'],
  CA: ['CA1', 'CA2', 'CA3', 'CA4'],
  US: ['US1', 'US2', 'US3', 'US4', 'US5', 'US6', 'US7', 'US8', 'US9'],
  AR: ['AR1', 'AR2', 'AR3', 'AR4'],
  NZ: ['NZ1', 'NZ2', 'NZ3', 'NZ4'],
}
export function getCountryPartition() {
  return countryPartition
}
