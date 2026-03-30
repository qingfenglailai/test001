import request from '@/utils/request'


// 分頁-列表
export function listOperateRegistrationApi(query) {
  return request({
    url: '/system/operateRegistration/page',
    method: 'get',
    params: query
  })
}

// 保存数据
export function saveOrderDataApi(data) {
  return request({
    url: '/system/operateRegistration',
    method: 'post',
    data,
    timeout: 0
  })
}

// 财务组确认(单条)
export function financeConfirmApi(query) {
  return request({
    url: '/system/operateRegistration/financeConfirm',
    method: 'get',
    params: query
  })
}
// 财务组确认(多条)
export function financeConfirmMulApi(data) {
  return request({
    url: '/system/operateRegistration/batchFinanceConfirm',
    method: 'post',
    data
  })
}

// 检查一个月内的操作组已确认财务未确认的记录
export function checkNotFinanceConfirmedMonthlyApi(query) {
  return request({
    url: '/system/operateRegistration/checkNotFinanceConfirmedMonthly',
    method: 'get',
    params: query
  })
}

// 订单组确认
export function opConfirmApi(query) {
  return request({
    url: '/system/operateRegistration/opConfirm',
    method: 'get',
    params: query
  })
}

// 获取售后订单数
export function syncSaleOrderNumApi(query) {
  return request({
    url: '/system/operateRegistration/syncSaleOrderNum',
    method: 'get',
    params: query
  })
}

// 删除
export function deleteRegistrationApi(query) {
  return request({
    url: '/system/operateRegistration/delete',
    method: 'get',
    params: query
  })
}

// 获取订单登记总量
export function getRegistrationSumSaleNum(query) {
  return request({
    url: '/system/operateRegistration/sumSaleNum',
    method: 'get',
    params: query
  })
}

// 操作登记入口-今日待办提示（财务部门红点等）
export function getTodoHintApi() {
  return request({
    url: '/system/operateRegistration/todoHint',
    method: 'get'
  })
}

// 财务出账看板浮窗
export function getFinanceOutboardPanelApi(query) {
  return request({
    url: '/system/financeOutboard/panel',
    method: 'get',
    params: query
  })
}

// 财务出账看板-主管视角导出（与 supervisorClerkRows 同口径）
export function financeOutboardSupervisorExportApi(params) {
  return request({
    url: '/system/financeOutboard/supervisorExport',
    method: 'get',
    params,
    responseType: 'blob',
    timeout: 0
  })
}
