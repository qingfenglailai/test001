import request from '@/utils/request'

// 分页查询导出任务
export function listExportTasks(query) {
  return request({
    url: '/api/export/tasks/listPage',
    method: 'post',
    data: query
  })
}

// 新建导出任务
export function createExportTask(data) {
  return request({
    url: '/api/export/tasks/create',
    method: 'post',
    data: data
  })
}

// 下载导出文件
export function downloadExportTask(id) {
  return request({
    url: '/api/export/tasks/download',
    method: 'get',
    params: { id },
    responseType: 'blob' // Important for file downloads
  })
}

// 取消导出任务
export function cancelExportTask(id) {
  return request({
    url: '/api/export/tasks/cancel',
    method: 'post',
    params: { id }
  })
}

// 重试导出任务
export function retryExportTask(id) {
  return request({
    url: '/api/export/tasks/retry',
    method: 'post',
    params: { id }
  })
}

// 删除导出任务
export function deleteExportTask(id) {
  return request({
    url: '/api/export/tasks/delete',
    method: 'post',
    params: { id }
  })
}
