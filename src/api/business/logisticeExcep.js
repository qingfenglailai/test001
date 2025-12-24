import request from '@/utils/request'

// 分页查询异常列表

export function getListByPage(params) {
  return request({
    url: '/api/logistics/exception-order/list',
    method: 'post',
    data: params
  })
}

// 导出异常数据
export function exportDataFile(params) {
  return request({
    url: '/api/logistics/exception-order/export',
    method: 'get',
    params: params,
    responseType: 'blob'
  })
}
