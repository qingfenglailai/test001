import request from '@/utils/request'

// 查询结算订单明细列表分页
export function billOrderApi(data) {
  return request({
    url: '/admin/billOrder/page',
    method: 'post',
    isCancelToken: true,
    data,
  })
}

// 标记无效
export function abandonBillApi(ids) {
  return request({
    url: `/admin/billOrder/abandon/${ids}`,
    method: 'post'
  })
}
// 激活结算
export function activeBillApi(ids) {
  return request({
    url: `/admin/billOrder/active/${ids}`,
    method: 'post'
  })
}
// 生成账单
export function createBillApi(data) {
  return request({
    url: '/admin/billOrder/createBill',
    method: 'post',
    data:data
  })
}
// 导出
export function exportBillApi(data) {
  return request({
    url: '/admin/billOrder/export',
    method: 'post',
    data,
    responseType: 'blob',
  })
}

// 生成一口价模版
export function fixedPriceGenerateApi(data) {
  return request({
    url: '/admin/billOrder/fixedPriceGenerate',
    method: 'post',
    data
  })
}
// 手动重算
export function reCalcApi(data) {
  return request({
    url: '/admin/billOrder/reCalc',
    method: 'post',
    data:data,
    timeout: 0,
    isCancelToken: true,
  })
}
// 手动同步订单
export function syncBillApi(data) {
  return request({
    url: '/admin/billOrder/sync',
    method: 'post',
    data:data,
    timeout: 600000,
    isCancelToken: true,
  })
}

// 更新订单
export function updateOrderApi(data) {
  return request({
    url: '/admin/billOrder/updateOrder',
    method: 'post',
    data,
    timeout: 0
  })
}

// 更新列表编辑数据
export function updateBillListApi(data) {
  return request({
    url: '/admin/billOrder/update',
    method: 'post',
    data:data
  })
}

// 点击客户获取当天该客户待提交的订单
export function getCusBillOrderApi(data) {
  return request({
    url: '/system/operateRegistration/getCusOrders',
    method: 'post',
    data:data
  })
}

// 批量修改
export function batchUpdate(data) {
  return request({
    url: '/admin/billOrder/batchUpdate',
    method: 'post',
    data:data
  })
}

// 批量生成一口价财务提示
export function fixedPriceGeneratePromptApi(data) {
  return request({
    url: '/admin/billOrder/fixedPriceGeneratePrompt',
    method: 'post',
    data
  })
}