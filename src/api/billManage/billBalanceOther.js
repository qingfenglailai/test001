import request from "@/utils/request";

///分页
export function systemBalanceOtherPage(data) {
  return request({
    url: "system/billBalanceOther/page",
    method: "post",
    data
  });
}

export function systemBalanceOtherCreateBill(data) {
  return request({
    url: "system/billBalanceOther/createBill",
    method: "post",
    data
  });
}

export function generalNewBillDataApi(data) {
  return request({
    url: "system/billBalanceOther/generalNewBillData",
    method: "post",
    data,
    timeout: 600000
  });
}
// 生成最新账单-GX
export function generalNewBillDataGxApi(data) {
  return request({
    url: "system/billBalanceOther/other/generalNewBillData",
    method: "post",
    data,
    timeout: 600000
  });
}
// 其他取消订单-GX
export function cancelOrderGxApi(data) {
  return request({
    url: "system/billBalanceOther/other/cancelBill",
    method: "post",
    data
  });
}


export function changeBillPriceApi(data) {
  return request({
    url: "system/billBalanceOther/changeBillPrice",
    method: "post",
    data
  });
}
export function cancelBillApi(data) {
  return request({
    url: "system/billBalanceOther/cancelBill",
    method: "post",
    data
  });
}
export function activeBillApi(id) {
  return request({
    url: "system/billBalanceOther/activeBill/" + id,
    method: "get"
  });
}

export function exportDataApi(data) {
  return request({
    url: "/system/billBalanceOther/export" ,
    method: "post",
    data,
    responseType: "blob", //必须要加 不加的话会出问题 转化失败或者请求乱码 下面的代码都无效
  });
}
