import request from '@/utils/request'

/**
 * 财务库存-分页查询
 * @param {Object} data - 查询参数
 * @param {Number} data.size - 每页显示条数，默认 10
 * @param {Number} data.current - 当前页，默认 1
 * @param {String} data.billDateStart - 账单日期（开始）
 * @param {String} data.billDateEnd - 账单日期（结束）
 * @param {Number} data.cusId - 客户ID
 * @param {String} data.sysSku - 系统SKU
 * @param {String} data.styleCode - 款式编码
 * @param {String} data.sysProductName - 系统商品名称
 * @param {Number} data.statusCode - 状态码：0-未确认，1-已确认
 * @param {Number} data.financePersonId - 财务人员ID
 * @param {Array<Number>} data.ids - 仓库库存ID数组
 * @returns {Promise}
 */
export function getFinancialInventoryPageApi(data) {
  return request({
    url: '/admin/financial/inventory/page',
    method: 'post',
    data
  })
}

/**
 * 财务库存导出
 * @param {Object} data - 导出参数（同分页查询参数）
 * @param {Number} data.size - 每页显示条数，默认 10
 * @param {Number} data.current - 当前页，默认 1
 * @param {String} data.billDateStart - 账单日期（开始）
 * @param {String} data.billDateEnd - 账单日期（结束）
 * @param {Number} data.cusId - 客户ID
 * @param {String} data.sysSku - 系统SKU
 * @param {String} data.styleCode - 款式编码
 * @param {String} data.sysProductName - 系统商品名称
 * @param {Number} data.statusCode - 状态码：0-未确认，1-已确认
 * @param {Number} data.financePersonId - 财务人员ID
 * @param {Array<Number>} data.ids - 仓库库存ID数组
 * @returns {Promise}
 */
export function exportFinancialInventoryApi(data) {
  return request({
    url: '/admin/financial/inventory/export',
    method: 'post',
    data,
    responseType: 'blob'
  })
}

/**
 * 财务库存-新增/更新
 * @param {Object} data - 新增/更新参数
 * @param {String} data.billDate - 账单日期（必填）
 * @param {Number} data.cusId - 客户ID
 * @param {String} data.cusCode - 客户编码（必填）
 * @param {Array<Object>} data.financialWarehouseInventoryCreateCommands - 财务仓库库存列表
 */
export function addOrUpdateFinancialInventoryApi(data) {
  return request({
    url: '/admin/financial/inventory/addOrUpdate',
    method: 'post',
    data
  })
}

/**
 * 财务库存-批量删除
 * @param {Array<Number>} data - 要删除的ID数组
 * @returns {Promise}
 */
export function batchDeleteFinancialInventoryApi(data) {
  return request({
    url: '/admin/financial/inventory/batch/delete',
    method: 'post',
    data
  })
}

/**
 * 财务库存-批量确认
 * @param {Array<Number>} data - 要确认的ID数组
 * @returns {Promise}
 */
export function batchConfirmFinancialInventoryApi(data) {
  return request({
    url: '/admin/financial/inventory/batch/confirm',
    method: 'post',
    data
  })
}

/**
 * 财务库存-批量取消确认
 * @param {Array<Number>} data - 要取消确认的ID数组
 * @returns {Promise}
 */
export function batchCancelConfirmFinancialInventoryApi(data) {
  return request({
    url: '/admin/financial/inventory/batch/cancel/confirm',
    method: 'post',
    data
  })
}

/**
 * 获取关联的平台商品 (平台SKU 查看更多)
 * @id: id
 * **/
export function getPlatformSkuApi(data) {
  return request({
    url: '/admin/financial/inventory/platformSku',
    method: 'get',
    params: data
  })
}

/**
 * 修改库存
 * @param id: table row ID
 * @initialInventory: 期初库存
 * @shipmentConsumption: 发货(消耗)
 * @purchase: 采购
 * @other: 其他
 * **/
export function updateInventoryApi(data) {
  return request({
    url: '/admin/financial/inventory/update/inventory',
    method: 'post',
    data
  })
}
