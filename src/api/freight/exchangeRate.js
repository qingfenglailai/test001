import request from "@/utils/request";

export function exchangeRateList() {
  return request({
    url: "/admin/exchangeRate/listAll",
    method: "get"
  });
}
export function exchangeRateEdit(data) {
  return request({
    url: "/admin/exchangeRate/update",
    method: "post",
    data
  });
}
