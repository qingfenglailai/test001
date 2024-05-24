import request from "@/utils/request";

export function listSaleOrder(params) {
  return request({
    url: "/admin/mch/purchaseOrder/page",
    method: "get",
    params
  });
}
export function confirmOrder(data) {
  return request({
    url: "/admin/mch/purchaseOrder/confirm",
    method: "post",
    data
  });
}
export function createOrder(data) {
  return request({
    url: "/admin/mch/purchaseOrder/create",
    method: "post",
    data
  });
}
export function deleteOrder(data) {
  return request({
    url: "/admin/mch/purchaseOrder/delete",
    method: "post",
    data
  });
}
export function payOrder(data) {
  return request({
    url: "/admin/mch/purchaseOrder/pay",
    method: "post",
    data
  });
}
export function purchaseOrderDetail(id) {
  return request({
    url: "/admin/mch/purchaseOrder/" + id,
    method: "get"
  });
}
export function purchaseOrderExcel(data) {
  return request({
    url: "/admin/mch/purchaseOrder/export/ecPcOrderTmp",
    method: "PATCH",
    responseType: "blob", //必须要加 不加的话会出问题 转化失败或者请求乱码 下面的代码都无效
    //服务器响应的数据类型，可以是 'arraybuffer', 'blob', 'document', 'json', 'text', 'stream'，默认是'json'
    data
  });
}
