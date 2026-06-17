import request from '@/utils/request'

// 客户佣金汇总列表
export function summaryPageApi(data) {
  return request({
    url: '/admin/cusCommission/report/summary/page',
    method: 'post',
    data
  })
}

// 导出客户佣金汇总
export function summaryExportApi(data) {
  return request({
    url: '/admin/cusCommission/report/summary/export',
    method: 'post',
    data,
    responseType: 'blob'
  })
}

// 客户佣金明细列表
export function detailPageApi(data) {
  return request({
    url: '/admin/cusCommission/report/detail/page',
    method: 'post',
    data
  })
}

// 导出客户佣金明细
export function detailExportApi(data) {
  return request({
    url: '/admin/cusCommission/report/detail/export',
    method: 'post',
    data,
    responseType: 'blob'
  })
}

// 重算佣金明细汇率
export function recalculateExchangeRateApi(data) {
  return request({
    url: '/admin/cusCommission/report/detail/recalculateExchangeRate',
    method: 'post',
    data
  })
}

// 转介绍客户下拉列表
export function referredClientsListApi(data) {
  return request({
    url: '/admin/cusCommission/report/referredClients/list',
    method: 'post',
    data: data || {}
  })
}
