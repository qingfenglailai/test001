import request from '@/utils/request'

// 查询库存列表分页
export function listStock(query) {
  return request({
    url: '/admin/inventory/page',
    method: 'get',
    params: query
  })
}

export function detailStock(id) {
  return request({
    url: `/admin/inventory/detail?id=${id}`,
    method: 'get'
  })
}

export function saveRelation(data) {
  return request({
    url: `/admin/inventory/saveRelation`,
    method: 'post',
    data: data
  })
}

// 全部仓库信息
export function listWareHouse() {
  return request({
    url: '/admin/inventory/allWareHouse',
    method: 'get'
  })
}
export function syncWareHouse(data) {
  return request({
    url: "/admin/inventory/sync",
    method: "post",
    data
  });
}