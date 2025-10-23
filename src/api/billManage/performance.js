import request from "@/utils/request";

// 查询performance分页
export function performanceListApi(data) {
  return request({
    url: "/admin/performance/page",
    method: "post",
    data
  });
}

// 确认账单
export function batchConfirmApi(data) {
  return request({
    url: "/admin/performance/batchConfirm",
    method: "post",
    data
  });
}

// 取消账单
export function batchUnConfirmApi(data) {
  return request({
    url: "/admin/performance/batchUnConfirm",
    method: "post",
    data
  });
}

//   获取环比数据
export function amountAndRateApi(data) {
  return request({
    url: "/admin/performance/amountAndRate",
    method: "post",
    data
  });
}


// 获取客户对应的可编辑店铺数据 post
export function getShopListApiByCus(cusId,params) {
  return request({
    url: `/admin/performance/listEnableStore/${cusId}`,
    method: "get",
    params
  });
}
// 新增保存行数据
export function addPerformanceApi(data) {
  return request({
    url: "/admin/performance/create",
    method: "post",
    data
  });
}
// 更新行数据
export function updatePerformanceApi(data) {
  return request({
    url: "/admin/performance/updateStoreOrCus",
    method: "post",
    data
  });
}

// 导出当前表格数据
export function exportPerformanceApi(data) {
  return request({
    url: "/admin/performance/export",
    method: "post",
    data,
    responseType: "blob"
  });
}
// 删除当前行
export function deletePerformanceApi(id) {
  return request({
    url: `/admin/performance/delete/${id}`,
    method: "post",
  });
}

// 生成美元
export function turnToUsdApi(data) {
  return request({
    url: "/admin/performance/turnToUsd",
    method: "post",
    data
  });
}

// 更新金额
export function updateAmountApi(data) {
  return request({
    url: "/admin/performance/updateAmount",
    method: "post",
    data
  });
}

/**
 * 期初余额查询 获取上一条记录
 * cusId：客户id
 * storeIds：店铺id
 * **/
export function getPreRecordApi(data) {
  return request({
    url: "/admin/performance/getPreRecord",
    method: "post",
    data
  });
}


// 欠费提醒设置详情
export function debtReminderDetail() {
  return request({
    url: "/admin/debtReminder/detail",
    method: "get",
  });
}
// 欠费提醒设置
export function debtReminderSet(data) {
  return request({
    url: "/admin/debtReminder/set",
    method: "post",
    data
  });
}


