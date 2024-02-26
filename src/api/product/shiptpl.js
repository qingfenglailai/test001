import request from '@/utils/request'

export function allTpl() {
  return request({
    url: '/system/tpl/all',
    method: 'get'
  })
}

// 查询运费模板列表
export function listTpl(query) {
  return request({
    url: '/system/tpl/list',
    method: 'get',
    params: query
  })
}

// 查询运费模板详细
export function getTpl(id) {
  return request({
    url: '/system/tpl/' + id,
    method: 'get'
  })
}

// 新增运费模板
export function addTpl(data) {
  return request({
    url: '/system/tpl',
    method: 'post',
    data: data
  })
}

// 修改运费模板
export function updateTpl(data) {
  return request({
    url: '/system/tpl',
    method: 'put',
    data: data
  })
}

// 删除运费模板
export function delTpl(id) {
  return request({
    url: '/system/tpl/' + id,
    method: 'delete'
  })
}
