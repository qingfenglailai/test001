import request from '@/utils/request'

// 返点积分流水分页
export function listCusMemberApi(query) {
    return request({
      url: '/admin/cusMember/page',
      method: 'post',
      data: query
    })
  }