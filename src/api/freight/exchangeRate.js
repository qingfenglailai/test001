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