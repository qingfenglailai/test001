import request from "@/utils/request";

// 查询库存列表分页
export function listInventory(data) {
  return request({
    url: "/admin/inventory/ecSku/history/page",
    method: "POST",
    data
  });
}
// 查询账单库存分页
export function listInventoryBill(data) {
  return request({
    url: "/admin/inventory/bill/inventory/page",
    method: "POST",
    data
  });
}
// 初始化账单库存分页
export function initInventoryBill(data) {
  return request({
    url: "/admin/inventory/bill/inventory/init",
    method: "POST",
    data
  });
}
export function addInventoryBill(data) {
  return request({
    url: "/admin/inventory/bill/inventory/admin/add",
    method: "POST",
    data
  });
}
export function reduceInventoryBill(data) {
  return request({
    url: "/admin/inventory/bill/inventory/admin/reduce",
    method: "POST",
    data
  });
}
