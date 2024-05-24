import request from "@/utils/request";

// 列表
export function taxRateGetList(params) {
  return request({
    url: "/system/countryTax/page",
    method: "get",
    params
  });
}
// 新增
export function taxRateAdd(data) {
  return request({
    url: "/system/countryTax",
    method: "post",
    data
  });
}
// 编辑
export function taxRateEdit(data) {
  return request({
    url: "/system/countryTax",
    method: "put",
    data
  });
}
// 删除
export function taxRateDelete(data) {
  return request({
    url: "/system/countryTax/delete",
    method: "post",
    data
  });
}
