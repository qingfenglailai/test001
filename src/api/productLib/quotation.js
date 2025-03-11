import request from "@/utils/request";
// 报价单复制
export function quotationClone(data) {
  return request({
    url: "/admin/quotation/clone",
    method: "post",
    data
  });
}
//报价单轮播图
export function quotationImagesById(id) {
  return request({
    url: "/admin/quotation/images/" + id,
    method: "get",
  });
}
//报价单列表（分页）
export function quotationPage(data) {
  return request({
    url: "/admin/quotation/page",
    method: "post",
    data
  });
}
//查询采购备注
export function quotationPurchaseNoteById(cusId) {
  return request({
    url: "admin/quotation/purchaseNote/" + cusId,
    method: "get",
  });
}
// 导入更新报价
export function quotationImport(data) {
  return request({
    url: "/admin/quotation/import",
    method: "post",
    data
  });
}
