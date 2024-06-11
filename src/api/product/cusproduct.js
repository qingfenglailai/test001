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
// 查询平台商品详细
export function getProductPreview(data) {
  return request({
    url: '/system/product/preview/detail',
    method: 'post',
    data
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
// 批量上架
export function showProductArrayOn(data) {
  return request({
    url: '/system/product/batch/on',
    method: 'post',
    data
  })
}
// 批量下架
export function showProductArrayOff(data) {
  return request({
    url: '/system/product/batch/off',
    method: 'post',
    data
  })
}
// 批量下架
export function delProductArray(data) {
  return request({
    url: '/system/product/batch/delete',
    method: 'post',
    data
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
export function tagList(data) {
  return request({
    url: '/system/product/tag/list',
    method: 'post',
    headers: {
      "Content-Type": "application/json" // 设置请求头
    },
    data
  })
}
export function tagAdd(data) {
  return request({
    url: '/system/product/tag/add',
    method: 'post',
    data
  })
}
export function shipProfitGet(data) {
  return request({
    url: '/system/product/ship/profit/value',
    method: 'post',
    data
  })
}
export function shipProfitEdit(data) {
  return request({
    url: '/system/product/ship/profit/update',
    method: 'post',
    data
  })
}
export function tagDel(params) {
  return request({
    url: '/system/product/tag/delete',
    method: 'get',
    params
  })
}
// export function tagEdit() {
//   return request({
//     url: '/system/product/tag/update',
//     method: 'post'
//   })
// }

// 置顶
export function toTopApi(data) {
  return request({
    url: '/system/product/暂定',
    method: 'post',
    data: data
  })
}

// 搜图
export function searchImg(data) {
  return request({
    url : '/system/product/imgSearch',
    method : 'post',
    data : data
  })
}