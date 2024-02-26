import request from '@/utils/request'

// 查询推荐app列表
export function listAppRecommend(query) {
  return request({
    url: '/admin/appRecommend/page',
    method: 'get',
    params: query
  })
}

// 详情
// 删除
export function delAppRecommend(appId) {
  return request({
    url: '/admin/appRecommend/del?appId=' + appId,
    method: 'post'
  })
}

// 新增推荐
export function addAppRecommend(data) {
  return request({
    url: '/admin/appRecommend/creat',
    method: 'post',
    data: data
  })
}

// 修改推荐
export function updateAppRecommend(data) {
  return request({
    url: '/admin/appRecommend/update',
    method: 'post',
    data: data
  })
}

// 发布推荐
export function publishAppRecommend(appId) {
  return request({
    url: '/admin/appRecommend/active?appId=' + appId,
    method: 'post'
  })
}

// 撤销推荐
export function unPublishAppRecommend(appId) {
  return request({
    url: '/admin/appRecommend/inactive?appId=' + appId,
    method: 'post'
  })
}

// 图片上传
export function uploadImage(file) {
  return request({
      url: '/admin/appRecommend/img',
      method: 'post',
      data: file
  })
}