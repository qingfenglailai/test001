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
