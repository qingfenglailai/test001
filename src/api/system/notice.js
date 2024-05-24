import request from '@/utils/request'

// 查询公告列表
export function listNotice(query) {
  return request({
    url: '/system/notice/list',
    method: 'get',
    params: query
  })
}

// 查询公告详细
export function getNotice(noticeId) {
  return request({
    url: '/system/notice/' + noticeId,
    method: 'get'
  })
}

// 新增公告
export function addNotice(data) {
  return request({
    url: '/system/notice',
    method: 'post',
    data: data
  })
}

// 修改公告
export function updateNotice(data) {
  return request({
    url: '/system/notice',
    method: 'put',
    data: data
  })
}

// 删除公告
export function delNotice(noticeId) {
  return request({
    url: '/system/notice/' + noticeId,
    method: 'delete'
  })
}

// 发布公告
export function publishNotice(noticeId) {
  return request({
    url: '/system/notice/publish?noticeId=' + noticeId,
    method: 'post'
  })
}

// 下架公告
export function unPublishNotice(noticeId) {
  return request({
    url: '/system/notice/unPublish?noticeId=' + noticeId,
    method: 'post'
  })
}

export function uploadImage(file) {
  return request({
      url: '/system/images/saveImg',
      method: 'post',
      data: file
  })
}
