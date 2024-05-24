import request from '@/utils/request'


export function getPolicy() {
  return request({
    url: '/system/images/getPolicy',
    method: 'get'
  })
}
