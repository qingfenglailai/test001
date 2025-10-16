import request from '@/utils/request'

// 供应商分页
export function supplierPageApi(data) {
    return request({
      url: '/admin/purchase/supplier/page',
      method: 'post',
      data
    })
  }

 // 添加供应商
  export function supplierAddApi(data) {
    return request({
      url: '/admin/purchase/supplier/add',
      method: 'post',
      data
    })
  }

 // 导出
  export function supplierExportApi(data) {
    return request({
      url: '/admin/purchase/supplier/export',
      method: 'post',
      data,
      responseType: 'blob',
    })
  }

 // 认证
  export function supplierReviewApi(data) {
    return request({
      url: '/admin/purchase/supplier/review',
      method: 'post',
      data
    })
  }