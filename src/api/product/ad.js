import request from "@/utils/request";

// 查询供应商列表
export function listAd(query) {
  return request({
    url: "/system/ad/page",
    method: "get",
    params: query
  });
}

// 查询供应商详细
export function getAd(id) {
  return request({
    url: "/system/ad/" + id,
    method: "get"
  });
}

// 新增供应商
export function addAd(data) {
  return request({
    url: "/system/ad",
    method: "post",
    data: data
  });
}

export function activeInfo(data) {
  return request({
    url: "/system/ad/activeInfo",
    method: "post",
    data: data
  });
}

// 修改供应商
export function updateAd(data) {
  return request({
    url: "/system/ad",
    method: "put",
    data: data
  });
}

// 删除供应商
export function delAd(id) {
  return request({
    url: "/system/ad/" + id,
    method: "delete"
  });
}

export function getAdActive() {
  return request({
    url: "/system/ad/activeList",
    method: "get"
  });
}
