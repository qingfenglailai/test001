import request from '@/utils/request'

// 查询结算佣金明细列表分页
export function billCommissionApi(query) {
    return request({
        url: '/admin/cusCommission/page',
        method: 'get',
        params: query
    })
}

// 标记无效
export function abandonCommissionApi(ids) {
    return request({
      url: `/admin/cusCommission/abandon/${ids}`,
      method: 'post'
    })
}
  // 激活结算
  export function activeCommissionApi(ids) {
    return request({
      url: `/admin/cusCommission/active/${ids}`,
      method: 'post'
    })
}

  // 导出
export function exportCommissionApi(query) {
    return request({
      url: '/admin/cusCommission/export',
      method: 'get',
      params: query,
      responseType: 'blob'
    })
}
// 生成账单
export function createCommissionApi(data) {
  return request({
    url: '/admin/cusCommission/createBill',
    method: 'post',
    data: data
  })
}

// 佣金编辑
export function modifyCommissionApi(data) {
  return request({
    url: '/admin/cusCommission/modify',
    method: 'post',
    data: data
  })
}