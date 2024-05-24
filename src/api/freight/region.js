import request from '@/utils/request'

export function regionList (data) {
  return request({
    url: '/system/tpl/country/region/page',
    method: 'post',
    data
  })
}
// export function profitSave(data) {
//   return request({
//     url: "/admin/mch/ecPrdSku/country/profit/save",
//     method: "post",
//     data
//   });
// }
export function getUpdateExcel () {
  return request({
    url: '/system/tpl/country/region/zipCode/excel/download',
    method: 'get',
    responseType: 'blob'
  })
}
export function updateExcel (formData, countryCode, tplId) {
  formData.append('countryCode', countryCode) // 添加文件到formData对象中
  formData.append('tplId', tplId) // 添加文件到formData对象中
  return request({
    timeout: 0,
    url: '/system/tpl/country/region/zipCode/excel/import',
    method: 'post',
    data: formData, // 将FormData对象作为data传递
    responseType: 'blob',
    headers: {
      'Content-Type': 'multipart/form-data' // 设置请求头
    },
  })
}
