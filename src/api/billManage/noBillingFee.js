import request from "@/utils/request";

///新增
export function systemBkdAdd(data) {
  return request({
    url: "system/bkd",
    method: "post",
    data
  });
}

///更新
export function systemBkdUpdate(data) {
  return request({
    url: "system/bkd",
    method: "put",
    data
  });
}

///删除
export function systemBkdDelete(query) {
  return request({
    url: "system/bkd/delete",
    method: "get",
    params: query
  });
}

///不开单分页
export function systemBkdPage(query) {
  return request({
    url: "system/bkd/page",
    method: "get",
    params: query
  });
}

///详情
export function systemBkdDetail(id) {
  return request({
    url: "system/bkd/" + id,
    method: "get"
  });
}
