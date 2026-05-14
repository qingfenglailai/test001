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

// 查询客户列表初始调度 没有入参
let customerListData = []
export function getCustomerListInit() {
  return customerListData
}
export async function setCustomerListInit(data) {
  const result = await getCustomerList();
  if(result.code === 200){
    customerListData = result.data || [];
  }
}
