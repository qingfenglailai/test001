import request from "@/utils/request";

export function profitList(data) {
  return request({
    url: "/admin/mch/ecPrdSku/country/profit/page",
    method: "post",
    data
  });
}
export function profitSave(data) {
  return request({
    url: "/admin/mch/ecPrdSku/country/profit/save",
    method: "post",
    data
  });
}
export function getUpdateExcel() {
  return request({
    url: "/admin/mch/ecPrdSku/relation/country/profit/excel/download",
    method: "get",
    responseType: "blob"
  });
}
export function updateExcel(formData) {
  return request({
    url: "/admin/mch/ecPrdSku/relation/update/spCntPrf/excel/import/export",
    method: "post",
    data: formData, // 将FormData对象作为data传递
    headers: {
      "Content-Type": "multipart/form-data" // 设置请求头
    }
  });
}
