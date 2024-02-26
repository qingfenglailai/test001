import request from '@/utils/request'

// 查询商品分类列表
export function listCate(query) {
  return request({
    url: '/system/cate/list',
    method: 'get',
    params: query
  })
}

// 查询商品分类详细
export function getCate(cateId) {
  return request({
    url: '/system/cate/' + cateId,
    method: 'get'
  })
}

// 查询商品分类下拉树结构
export function treeselect() {
  return request({
    url: '/system/cate/treeselect',
    method: 'get'
  })
}


// 新增商品分类
export function addCate(data) {
  return request({
    url: '/system/cate',
    method: 'post',
    data: data
  })
}

// 修改商品分类
export function updateCate(data) {
  return request({
    url: '/system/cate',
    method: 'put',
    data: data
  })
}

// 删除商品分类
export function delCate(cateId) {
  return request({
    url: '/system/cate/' + cateId,
    method: 'delete'
  })
}