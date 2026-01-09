import request from '@/utils/request'

/**
 * 分页查询采购单列表
 * @param {Object} data - 查询参数
 * @param {Number} data.current - 当前页
 * @param {Number} data.size - 每页条数
 * **/
export function getProcurementListApi(data) {
    return request({
        url: '/purchaseOrder/listPage',
        method: 'post',
        data
    })
}

/**
 * 根据ID查询采购单详情
 * @param {String|Number} id - 采购单ID
 * **/
export function getProcurementDetailApi(id) {
    return request({
        url: `/purchaseOrder/${id}`,
        method: 'get'
    })
}

/**
 * 导出采购单数据
 * @param {Object} data - 导出参数
 * **/
export function exportProcurementApi(data) {
    return request({
        url: '/purchaseOrder/export',
        method: 'post',
        data,
        responseType: 'blob'
    })
}

/**
 * 拉取聚水潭采购单
 * @param {Object} data - 拉取参数
 * **/
export function pullJstProcurementApi(data) {
    return request({
        url: '/purchaseOrder/pull/jst',
        method: 'post',
        data
    })
}

/**
 * 更改采购单状态
 * @param {Object} params - 状态参数
 * @param {String|Number} params.id - 采购单ID
 * @param {String} params.status - 状态值
 * **/
export function updateProcurementStatusApi(params) {
    return request({
        url: '/purchaseOrder/updateStatus',
        method: 'get',
        params
    })
}

/**
 * 查询采购产品明细
 * @param {Object} data - 查询参数
 * @param {String|Number} data.purchaseOrderId - 采购单ID
 * **/
export function getProcurementProductListApi(data) {
    return request({
        url: '/purchaseOrder/selectPurchaseOrderItem',
        method: 'post',
        data
    })
}

/**
 * 1688账号检查
 * **/
export function check1688AccountApi() {
  return request({
    url: '/purchaseOrder/check1688Account',
    method: 'get',
  })
}
