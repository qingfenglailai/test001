import request from "@/utils/request";

/** 账单汇总分页查询 POST /bill/summary/page */
export function billSummaryPageApi(data) {
  return request({
    url: "/bill/summary/page",
    method: "post",
    data,
    isCancelToken: true
  });
}

/** 账单汇总可选标签 GET /bill/summary/tag/list */
export function billSummaryTagListApi() {
  return request({
    url: "/bill/summary/tag/list",
    method: "get"
  });
}

/** 根据多个客户ID批量获取店铺列表 POST /admin/store/listByCustomerIds */
export function storeListByCustomerIdsApi(cusIds) {
  return request({
    url: "/admin/store/listByCustomerIds",
    method: "post",
    data: Array.isArray(cusIds) ? cusIds : []
  });
}

/** 查询售后明细 GET /bill/summary/after-sale/detail?id={id} */
export function billSummaryAfterSaleDetailApi(id) {
  return request({
    url: "/bill/summary/after-sale/detail",
    method: "get",
    params: { id }
  });
}

/** 查询利润率详情 POST /bill/summary/profit/detail */
export function billSummaryProfitDetailApi(data) {
  return request({
    url: "/bill/summary/profit/detail",
    method: "post",
    data
  });
}

/** 查询物流单号明细 GET /bill/summary/logisticsNo/detail?id={id} */
export function billSummaryLogisticsNoDetailApi(id) {
  return request({
    url: "/bill/summary/logisticsNo/detail",
    method: "get",
    params: { id }
  });
}

/** 查询SKU明细 GET /bill/summary/sku/detail?orderId={orderId} */
export function billSummarySkuDetailApi(orderId) {
  return request({
    url: "/bill/summary/sku/detail",
    method: "get",
    params: { orderId }
  });
}

/** 查询重量明细 GET /bill/summary/weight/detail?id={id} */
export function billSummaryWeightDetailApi(id) {
  return request({
    url: "/bill/summary/weight/detail",
    method: "get",
    params: { id }
  });
}

/** 查询物流成本明细 GET /bill/summary/logistics/detail?id={id} */
export function billSummaryLogisticsDetailApi(id) {
  return request({
    url: "/bill/summary/logistics/detail",
    method: "get",
    params: { id }
  });
}

/** 查询汇率明细 GET /bill/summary/exchangeRate/detail?id={id} */
export function billSummaryExchangeRateDetailApi(id) {
  return request({
    url: "/bill/summary/exchangeRate/detail",
    method: "get",
    params: { id }
  });
}

/** 批量重算结算汇率 POST /bill/summary/batch/recalculate/exchangeRate */
export function billSummaryBatchRecalcExchangeRateApi(data) {
  return request({
    url: "/bill/summary/batch/recalculate/exchangeRate",
    method: "post",
    data
  });
}

/** 批量关账/取消关账/失效账单 POST /bill/summary/batch/reconcile */
export function billSummaryBatchReconcileApi(data) {
  return request({
    url: "/bill/summary/batch/reconcile",
    method: "post",
    data
  });
}

/** 导入物流成本 POST /bill/summary/import/logisticsCost */
export function billSummaryImportLogisticsCostApi(data) {
  return request({
    url: "/bill/summary/import/logisticsCost",
    method: "post",
    data
  });
}

/** 下载导入模板 GET /bill/summary/down/Template */
export function billSummaryDownTemplateApi() {
  return request({
    url: "/bill/summary/down/Template",
    method: "get",
    responseType: "blob"
  });
}

/** 更新毛利率异常分析备注 POST /bill/summary/update/profit/abnormal/remark */
export function billSummaryUpdateProfitAbnormalRemarkApi(data) {
  return request({
    url: "/bill/summary/update/profit/abnormal/remark",
    method: "post",
    data
  });
}
