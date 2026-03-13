import request from '@/utils/request'

// 采购异常分页列表
export function abnormalPageApi(data) {
    return request({
        url: '/purchase/abnormal/listPage',
        method: 'post',
        data
    })
}

//  导出
export function exportAbnormalApi(data) {
    return request({
      url: '/purchase/abnormal/export',
      method: 'post',
      data,
      responseType: 'blob',
    })
}

// 批量删除
export function batchDeleteApi(data) {
    return request({
        url: '/purchase/abnormal/batchDelete',
        method: 'post',
        data
    })
}

// 审核
export function financeAuditApi(data) {
    return request({
        url: '/purchase/abnormal/audit',
        method: 'post',
        data
    })
}

// 更新
export function updateAbnormalApi(data) {
    return request({
        url: '/purchase/abnormal/update',
        method: 'post',
        data
    })
}

// 提交异常采购
export function submitAbnormalApi(data) {
    return request({
        url: '/purchase/abnormal/submit',
        method: 'post',
        data
    })
}

// 根据采购单号拉取采购商品列表
export function pullByPurchaseOrderNoApi(data) {
    return request({
        url: '/purchase/abnormal/pull',
        method: 'post',
        data
    })
}

// 根据条件查询采购商品列表
export function selectPageItemsApi(data) {
    return request({
        url: '/purchase/abnormal/selectPageItems',
        method: 'post',
        data
    })
}

// 复制更新列表
export function copyUpdateInfoApi(data) {
    return request({
        url: '/purchase/abnormal/updateInfo',
        method: 'post',
        data
    })
}

// 一键复制采购数量到异常数量
export function syncAbnormalQtyApi(data) {
    return request({
        url: '/purchase/abnormal/syncAbnormalQty',
        method: 'post',
        data
    })
}

// 批量添加异常登记
export function batchAddAbnormalApi(data) {
    return request({
        url: '/purchase/abnormal/batchAdd',
        method: 'post',
        data
    })
}

// 批量确认
export function mulConfirmApi(data) {
    return request({
        url: '/purchase/abnormal/confirm',
        method: 'post',
        data
    })
}

