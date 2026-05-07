import request from '@/utils/request'

// 售后列表
export function listAfterSalesApi(query) {
  return request({
    url: '/admin/afterSale/page',
    method: 'post',
    data: query
  })
}

// 获取售后原因下拉列表
export function listAfterSalesReasonApi(query) {
  return request({
    url: '/admin/afterSale/reason/list',
    method: 'get',
    params: query,
  })
}

// 更新售后原因
export function updateAfterSalesReasonApi(data) {
  return request({
    url: '/admin/afterSale/reason/update',
    method: 'post',
    data: data
  })
}

// 获取售后编辑一大串内容
export function afterSalesReasonConApi() {
  return request({
    url: '/admin/afterSale/reason/all',
    method: 'get'
  })
}

// 售后单作废
export function cancelAfterSalesApi(ids) {
  return request({
    url: `/admin/afterSale/cancel/${ids}`,
    method: 'post'
  })
}

// 售后单审核
export function reviewAfterSalesApi(formData) {
  return request({
    url: `/admin/afterSale/review`,
    method: 'post',
    data: formData,
    Headers: { 'Content-Type': 'application/x-www-form-urlencoded'}
  })
}

// 导出售后单
export function exportAfterSalesApi(query) {
  return request({
    url: '/admin/afterSale/outputExcel',
    method: 'post',
    data: query,
    responseType: 'blob',
    timeout: 60000
  })
}

// 创建或者更新售后单
export function createOrUpdateAfterSalesApi(data) {
  return request({
    url: '/admin/afterSale/createOrUpdate',
    method: 'post',
    data: data
  })
}

// 根据所给单号（平台交易号或者订单号）信息查询对应的订单号列表或者交易单号或者物流号
export function getOrderListByTradeNoApi(query) {
  return request({
    url: '/admin/afterSale/listOrder',
    method: 'get',
    params: query
  })
}

// 根据店铺iD查询客户信息
export function getCustomerByStoreId(storeId) {
  return request({
    url: `/admin/customerByStoreId/${storeId}`,
    method: 'get'
  })
}

// 根据订单iD查询商品明细
export function getOrderDetailApi(orderId) {
  return request({
    url: `/admin/afterSale/listOrderItems/${orderId}`,
    method: 'get'
  })
}

// 确认售后单    /admin/afterSale/confirm/{id}
export function confirmAfterSalesApi(data) {
  return request({
    url: '/admin/afterSale/confirm',
    method: 'post',
    data: data
  })
}

// 获取售后单的弹窗类型
export function getModalTypeApi(id) {
  return request({
    url: `/admin/afterSale/getModalType/${id}`,
    method: 'get'
  })
}

// 售后单详情
export function getAfterSalesDetailApi(id) {
  return request({
    url: `/admin/afterSale/detail/${id}`,
    method: 'get'
  })
}

// 售后单分页查询 库存列表  redo弹窗 添加商品弹窗查询那块
export function getInventoryApi(query) {
  return request({
    url: '/admin/afterSale/inventory/page',
    method: 'get',
    params: query
  })
}

// 导入
export function importExcelApi(formData,merchantId) {
  return request({
    url: `/admin/afterSale/import/${merchantId}`,
    method: 'post',
    data: formData,
    headers: {
      'Content-Type': 'multipart/form-data' // 设置请求头
    },
  })
}
// 下载导入模板
export function downloadExcelApi() {
  return request({
    url: '/admin/afterSale/tempDownload',
    method: 'get',
    responseType: "blob"
  })
}

// 更新售后新物流单号
export function updateTrackNoApi(data) {
  return request({
    url: '/admin/afterSale/updateTrackNo',
    method: 'post',
    data: data
  })
}

// 下载新单号模板
export function downloadNewNumberTemplate(formData) {
  return request({
    url: `/admin/afterSale/downloadNewNumberTemplate`,
    method: 'post',
    data: formData,
    responseType: "blob"
  })
}

// 导入新单号 inputNewNumber
export function importNewNumber(formData) {
  return request({
    url: `/admin/afterSale/importNewNumber`,
    method: 'post',
    data: formData,
    headers: {
      'Content-Type': 'multipart/form-data' // 设置请求头
    },
  })
}

// 批量更新标发状态
export function updateFulfillStatus(data) {
  return request({
    url: `/admin/afterSale/updateFulfillStatus`,
    method: 'post',
    data,
  })
}

// 易仓批量导入售后单
export function importCreateOrUpdate(formData) {
  return request({
    url: `/admin/afterSale/importAfterSale`,
    method: 'post',
    data: formData,
    headers: {
      'Content-Type': 'multipart/form-data' // 设置请求头
    },
  })
}

// 售后聚水潭批量导入售后单 importAfterSaleFromJushuitan
export function importAfterSaleFromJushuitan(formData) {
  return request({
    url: `/admin/afterSale/importAfterSaleFromJushuitan`,
    method: 'post',
    data: formData,
    headers: {
      'Content-Type': 'multipart/form-data' // 设置请求头
    },
  })
}

// 财务审核备注修改
export function updateFinancialComment(data) {
  return request({
    url: `/admin/afterSale/updateFinancialComment`,
    method: 'post',
    data,
  })
}

// 手动标发批量 reFulfillByIds
export function reFulfillByIdsByhandle(data) {
  return request({
    url: `/admin/afterSale/reFulfillByIds`,
    method: 'post',
    data,
  })
}

export function getDeptToList() {
  return [
    { value: "无", label: "无" },
    { value: "系统", label: "系统" },
    { value: "物流", label: "物流" },
    { value: "业务维护", label: "业务维护" },
    { value: "订单", label: "订单" },
    { value: "质量原因", label: "质量原因" },
    { value: "采购部门", label: "采购部门" },
    { value: "IT部门", label: "IT部门" },
    { value: "杭州A仓质检", label: "杭州A仓质检" },
    { value: "杭州A仓打包 ", label: "杭州A仓打包" },
    { value: "杭州B仓质检", label: "杭州B仓质检" },
    { value: "杭州B仓打包 ", label: "杭州B仓打包" },
    { value: "东莞质检", label: "东莞质检" },
    { value: "东莞打包", label: "东莞打包" },
    { value: "美东仓", label: "美东仓" },
    { value: "美西仓", label: "美西仓" },
  ]
}

// 根据部门名称查找用户列表
export function selectByUserDeptNameApi(query) {
  return request({
    url: '/system/user/selectByUserDeptName',
    method: 'get',
    params: query,
  })
}

// resend计算 产品费
export function calcProductFeeApi(data) {
  return request({
    url: `/admin/afterSale/calcProductFee`,
    method: 'post',
    data,
  })
}


