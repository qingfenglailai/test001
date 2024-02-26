import request from '@/utils/request'

// 查询平台商品列表
export function listProduct(query) {
  return request({
    url: '/system/product/list',
    method: 'get',
    params: query
  })
}

// 查询平台商品详细
export function getProduct(id) {
  return request({
    url: '/system/product/' + id,
    method: 'get'
  })
}

// 新增平台商品
export function addProduct(data) {
  return request({
    url: '/system/product',
    method: 'post',
    data: data
  })
}

// 修改平台商品
export function updateProduct(data) {
  return request({
    url: '/system/product',
    method: 'put',
    data: data
  })
}

// 删除平台商品
export function delProduct(id) {
  return request({
    url: '/system/product/' + id,
    method: 'delete'
  })
}

// 上下架平台商品
export function showProduct(id, isShow) {
  return request({
    url: '/system/product/show?id=' + id + '&isShow=' + isShow,
    method: 'get'
  })
}

export function getAli(key) {
  return request({
    url: '/transfer/ali/get?key=' + key,
    method: 'get'
  })
}

export function getDesc(data) {
  return request({
    url: '/system/product/getDesc',
    method: 'post',
    data: data
  })
}