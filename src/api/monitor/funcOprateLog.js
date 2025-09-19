import request from '@/utils/request'

// 功能操作日志
export function funcLogPageApi(data) {
    return request({
      url: '/system/auditLog/page',
      method: 'post',
      data
    })
  }