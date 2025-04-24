import request from "@/utils/request";

export function addedweightGetList() {
  return request({
    url: "/system/tpl/weightTpl",
    method: "get"
  });
}
export function addedweightUpdate(data) {
  return request({
    url: "/system/tpl/weightTpl/update",
    method: "post",
    data
  });
}

// 获取聚水潭仓库list
export function getWareHouseFromJu(params) {
  return request({
    url: "/admin/inventory/getWareHouseFromJu",
    method: "get",
    params
  });
}
