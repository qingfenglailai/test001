import request from "@/utils/request";

///更新
export function systemFixedPriceUpdate(data) {
  return request({
    url: "system/fixedPrice",
    method: "put",
    data
  });
}

///删除
export function systemFixedPriceDelete(query) {
  return request({
    url: "system/fixedPrice/delete",
    method: "get",
    params: query
  });
}

///不开单分页
export function systemFixedPricePage(data) {
  return request({
    url: "system/fixedPrice/page",
    method: "post",
    data
  });
}

///当行修改费用
export function systemFixedPriceChangeFee(data) {
  return request({
    url: "system/fixedPrice/changeFee",
    method: "post",
    data
  });
}

///确认
export function systemFixedPriceConfirmOrder(id) {
  return request({
    url: "system/fixedPrice/confirmOrder/" + id,
    method: "get"
  });
}
///标记取消
export function systemFixedPriceCancelOrder(id) {
  return request({
    url: "system/fixedPrice/cancelOrder/" + id,
    method: "get"
  });
}
///取消改价
export function systemFixedPriceCancelChangeFee(id) {
  return request({
    url: "system/fixedPrice/cancelChangeFee/" + id,
    method: "get"
  });
}

// batchUpdate 批量修改报价
export function systemFixedPriceBatchUpdate(data) {
  return request({
    url: "system/fixedPrice/batchUpdate",
    method: "post",
    data,
    timeout: 600000
  });
}

export function systemFixedPriceBatchUpdateTpl(data) {
  return request({
    url: "system/fixedPrice/batchUpdateTpl",
    method: "post",
    data,
    timeout: 600000
  });
}

export function systemFixedPriceBatchConfirm(data) {
  return request({
    url: "system/fixedPrice/batchConfirm",
    method: "post",
    data,
    timeout: 600000
  });
}
export function systemFixedPriceBatchReCalc(data) {
  return request({
    url: "system/fixedPrice/batchReCalcProductFee",
    method: "post",
    data,
    timeout: 600000
  });
}
export function systemFixedPriceBatchCancel(data) {
  return request({
    url: "system/fixedPrice/batchCancelOrder",
    method: "post",
    data,
    timeout: 600000
  });
}

// 一键取消旧的接口
export function systemFixedPriceBatchCancelFee(data) {
  return request({
    url: "system/fixedPrice/batchCancelChangeFee",
    method: "post",
    data,
    timeout: 600000
  });
}

export function exportTemplateTpl(type) {
  return request({
    url: "/system/fixedPrice/templateExport?type=" + type,
    method: "get",
    responseType: "blob", //必须要加 不加的话会出问题 转化失败或者请求乱码 下面的代码都无效
  });
}

export function exportTpl(data) {
  return request({
    url: "/system/fixedPrice/export" ,
    method: "post",
    data,
    timeout: 600000,
    responseType: "blob", //必须要加 不加的话会出问题 转化失败或者请求乱码 下面的代码都无效
  });
}

export function exportCustomerTpl(data) {
  return request({
    url: "/system/fixedPrice/exportCustomer" ,
    method: "post",
    data,
    timeout: 600000,
    responseType: "blob", //必须要加 不加的话会出问题 转化失败或者请求乱码 下面的代码都无效
    returnFullResponseForBlob: true,
  });
}

export function systemCustomerCountryProfitList(cusId) {
  return request({
    url: "system/customerCountryProfit/list?cusId=" + cusId,
    method: "get"
  });
}

export function updateCountryProfitApi(data) {
  return request({
    url: "system/customerCountryProfit/save",
    method: "post",
    data,
    timeout: 600000
  });
}

// 导出一口价数据list
export function exportCustomerSimple(data) {
  return request({
    url: "system/fixedPrice/exportCustomerSimple",
    method: "post",
    data,
    timeout: 600000
  });
}

// 一口价确认判断是否有采购报价
export function getCheckExistQuotation(data) {
  return request({
    url: "system/fixedPrice/checkExistQuotationFixedPrice",
    method: "post",
    data,
    timeout: 600000
  });
}


// 一口价  一键取消新的接口
export function batchCancelOrderByQueryApi(data) {
  return request({
    url: "/system/fixedPrice/batchCancelOrderByQuery",
    method: "post",
    data,
    timeout: 600000
  });
}

//
export function notcieOutBillApi(data) {
  return request({
    url: "/admin/quotation/notcie/issue",
    method: "post",
    data,
  });
}

// 一键确认检测接口
export function batchConfirmCheckApi(data) {
  return request({
    url: "/system/fixedPrice/batchConfirmCheck",
    method: "post",
    data,
  });
}

// 确认检测接口
export function confirmOrderCheckApi(id) {
  return request({
    url: `/system/fixedPrice/confirmOrderCheck/${id}`,
    method: "post",
  });
}

// 同步一口价到报价中心
export function syncToQuotationApi(data) {
  return request({
    url: "/system/fixedPrice/syncToQuotation",
    method: "post",
    data,
  });
}

// 批量删除一口价（仅删除已失效且未生成账单的）
export function batchDeleteApi(data) {
  return request({
    url: "/system/fixedPrice/delete",
    method: "post",
    data,
  });
}
