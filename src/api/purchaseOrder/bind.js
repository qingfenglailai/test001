import request from "@/utils/request";

export function bindList(data) {
  return request({
    url: "/admin/mch/ecPrdSku/relation/page",
    method: "post",
    data
  });
}
export function addBind(data) {
  return request({
    url: "/admin/mch/ecPrdSku/relation/bind",
    method: "post",
    data
  });
}
export function editBind(data) {
  return request({
    url: "/admin/mch/ecPrdSku/relation/save",
    method: "post",
    data
  });
}
export function delBind(data) {
  return request({
    url: "/admin/mch/ecPrdSku/relation/unbind",
    method: "post",
    data
  });
}
export function getBind(id) {
  return request({
    url: "/admin/mch/ecPrdSku/relation/" + id,
    method: "get"
  });
}
export function getExcel() {
  return request({
    url: "/admin/mch/ecPrdSku/relation/bind/excel/download",
    method: "get",
    responseType: "blob"
  });
}
export function importExcel(formData) {
  return request({
    url: "/admin/mch/ecPrdSku/relation/bind/excel/import/export",
    method: "post",
    data: formData, // 将FormData对象作为data传递
    responseType: "blob",
    headers: {
      "Content-Type": "multipart/form-data" // 设置请求头
    }
  });
}
export function getUpdateExcel() {
  return request({
    url: "/admin/mch/ecPrdSku/relation/update/excel/download",
    method: "get",
    responseType: "blob"
  });
}
export function updateExcel(formData) {
  return request({
    url: "/admin/mch/ecPrdSku/relation/update/excel/import/export",
    method: "post",
    data: formData, // 将FormData对象作为data传递
    responseType: "blob",
    headers: {
      "Content-Type": "multipart/form-data" // 设置请求头
    }
  });
}
