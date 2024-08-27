import request from "@/utils/request";

// 列表
export function baseTagGetList(type, tagName) {
  return request({
    url: "/system/baseTag/list?type=" + type + "&tagName=" + tagName,
    method: "get"
  });
}

// 新增
export function baseTagAdd(data) {
  return request({
    url: "/system/baseTag",
    method: "post",
    data
  });
}
// 编辑
export function baseTagEdit(data) {
  return request({
    url: "/system/baseTag",
    method: "put",
    data
  });
}

export function baseTagDel(id) {
  return request({
    url: "/system/baseTag/delete?id=" + id,
    method: "get"
  });
}