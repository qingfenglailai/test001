import request from '@/utils/request'

// 今日订单
export function getTodayOrder(query) {
  // return request({
  //   url: '/admin/chart/todayOrder',
  //   method: 'get',
  //   params: query
  // })
  return Promise.reject()
}

// 今日销售
export function getTodaySales(query) {
  // return request({
  //   url: '/admin/chart/todaySales',
  //   method: 'get',
  //   params: query
  // })
  return Promise.reject()
}

// 今日sku数据
export function getHotSale() {
  // return request({
  //   url: '/admin/chart/hotSale',
  //   method: 'get'
  // })
  return Promise.reject()
}

// app安装数据
export function getAppInstallData() {
  return request({
    url: '/admin/chart/appInstallData',
    method: 'get'
  })
}

//app授权数据
export function getAppAautData(query) {
  return request({
    url: '/admin/chart/appAuthData',
    method: 'get',
    params: query
  })
}

//已发通知
export function getNotice(query) {
  return request({
    url: '/admin/chart/getNotice',
    method: 'get',
    params: query
  })
}

//已发商户通知
export function getMerchantNotice(query) {
  return request({
    url: '/admin/chart/getMerchantNotice',
    method: 'get',
    params: query
  })
}
