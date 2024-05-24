import request from '@/utils/request'

export function listTagAll (data) {
  return request({
    url: '/system/product/tag/list',
    method: 'post',
    headers: {
      'Content-Type': 'application/json' // 设置请求头
    },
    data
  })
}
export function listTag (data) {
  return request({
    url: '/system/product/tag/page',
    method: 'post',
    headers: {
      'Content-Type': 'application/json' // 设置请求头
    },
    data
  })
}
export function addTag (data) {
  return request({
    url: '/system/product/tag/add',
    method: 'post',
    data
  })
}
export function delTag (params) {
  return request({
    url: '/system/product/tag/delete',
    method: 'get',
    params
  })
}
export function updateTag (data) {
  return request({
    url: '/system/product/tag/update',
    method: 'post',
    data
  })
}
export function delTagAll (data) {
  return request({
    url: '/system/product/tag/batch/delete',
    method: 'post',
    data
  })
}
