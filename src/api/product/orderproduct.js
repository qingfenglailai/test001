import request from "@/utils/request";
// 查询平台商品列表 (带sku)
export function listProduct(query) {
  return request({
    url: "/system/product/sku/page",
    method: "get",
    params: query
  });
}
// 获取sku详情
export function detailProduct(id) {
  return request({
    url: `/system/product/sku/detail/${id}`,
    method: "get"
  });
}
// 创建寄存订单
export function createOrder(data) {
  return request({
    url: "/admin/mch/depositedOrder/create",
    method: "post",
    data
  });
}
// 确认寄存订单
export function confirmOrder(data) {
  return request({
    url: "/admin/mch/depositedOrder/submitToEcang",
    method: "post",
    data
  });
}
// 确认寄存订单
export function deleteOrder(data) {
  return request({
    url: "/admin/mch/depositedOrder/delete",
    method: "post",
    data
  });
}
// 支付订单
export function payOrder(data) {
  return request({
    url: "/admin/mch/depositedOrder/pay",
    method: "post",
    data
  });
}
