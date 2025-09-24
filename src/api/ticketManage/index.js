import request from '@/utils/request'


// 分页查询工单列表
export function ticketList(data) {
  return request({
    url: '/api/ticket/list',
    method: 'post',
    data
  })
}

// 查询数量
export function selectCount() {
  return request({
    url: '/api/ticket/selectCount',
    method: 'get',
  })
}

//工单新增
export function addTicket(data) {
  return request({
    url: '/api/ticket/add',
    method: 'post',
    data
  })
}

// 转派工单
export function assignTicket(data) {
  return request({
    url: '/api/ticket/assign',
    method: 'post',
    data
  })
}

// 关闭工单
export function closeTicket(data) {
  return request({
    url: '/api/ticket/close',
    method: 'post',
    data
  })
}

// 完成工单
export function completeTicket(data) {
  return request({
    url: '/api/ticket/complete',
    method: 'post',
    data
  })
}

// 编辑工单
export function editTicket(data) {
  return request({
    url: '/api/ticket/edit',
    method: 'post',
    data
  })
}


// 重开工单
export function reopenTicket(data) {
  return request({
    url: '/api/ticket/reopen',
    method: 'post',
    data
  })
}

// 根据ID查询工单详情
export function getTicketById(id) {
  return request({
    url: `/api/ticket/${id}`,
    method: 'get'
  })
}


// 新增评论
export function addComment(data) {
  return request({
    url: '/api/ticket/comment/addComment',
    method: 'post',
    data
  })
}


// 评论数量
export function commentCount(data) {
  return request({
    url: '/api/ticket/comment/count',
    method: 'get',
    params: data
  })
  }


// 查询工单评论记录列表
export function commentList(data) {
  return request({
    url: '/api/ticket/comment/list',
    method: 'post',
    data
  })
}


// 更新评论
export function updateComment(data) {
  return request({
    url: '/api/ticket/comment/updateComment',
    method: 'post',
    data
  })
}


// 查询工单操作记录列表
export function operationLogList(data) {
  return request({
    url: '/api/ticket/operationLog/list',
    method: 'post',
    data
  })
}






