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

// 生成美元
export function turnToUsdApi(data) {
  return request({
    url: "/admin/performance/turnToUsd",
    method: "post",
    data
  });
}
