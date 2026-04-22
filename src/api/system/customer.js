import request from "@/utils/request";

// 查询客户列表
export function getCustomerList(query) {
  return request({
    url: "/system/customer/getCustomerList",
    method: "get",
    params: query
  });
}
// 查询币种列表
export function listDistinctCode(query) {
  return request({
    url: "/admin/exchangeRate/listDistinctCode",
    method: "get",
    params: query
  });
}
