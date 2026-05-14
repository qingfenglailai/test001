import request from "@/utils/request";

export function exchangeRateList() {
  return request({
    url: "/admin/exchangeRate/listAll",
    method: "get"
  });
}

export function listDistinctCode() {
  return request({
    url: "/admin/exchangeRate/listDistinctCode",
    method: "get"
  });
}

export function listDistinctCodeByOrder() {
  return request({
    url: "/admin/exchangeRate/listDistinctCodeByOrder",
    method: "get"
  });
}

export function exchangeRateAdd(data) {
  return request({
    url: "/admin/exchangeRate/add",
    method: "post",
    data
  });
}
export function exchangeRateEdit(data) {
  return request({
    url: "/admin/exchangeRate/update",
    method: "post",
    data
  });
}
// 删除
export function exchangeRateDel(id) {
  return request({
    url: "/admin/exchangeRate/delete?id=" + id,
    method: "post"
  });
}

// 获取实时汇率
export function realTimeExchangeRateApi(data) {
  return request({
    url: "/system/realtime/exchange-rate/page",
    method: "post",
    data
  });
}
// 获取实时汇率更新时间
export function updateTimeApi() {
  return request({
    url: "/system/realtime/exchange-rate/lasted",
    method: "get"
  });
}

// 获取结算汇率列表
export function settleExchangeRateList(data) {
  return request({
    url: "/admin/settleExchangeRate/list",
    method: "post",
    data
  });
}
// 新增编辑结算汇率
export function settleExchangeRateAddOrUpdate(data) {
  return request({
    url: "/admin/settleExchangeRate/addOrUpdate",
    method: "post",
    data
  });
}
//删除结算汇率
export function settleExchangeRateDelete(id) {
  return request({
    url: "/admin/settleExchangeRate/delete/" + id,
    method: "delete"
  });
}


