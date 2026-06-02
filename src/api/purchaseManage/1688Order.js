import request from '@/utils/request'

// 1688产品映射分页列表
export function order1688PageApi(data) {
    return request({
        url: '/admin/order/1688/page',
        method: 'post',
        data
    })
}

//  导出
export function export1688OrderApi(data) {
    return request({
      url: '/admin/order/1688/export',
      method: 'post',
      data,
      responseType: 'blob',
      timeout: 0
    })
}

//   催卖家发货
export function urgeDeliveryApi(data) {
    return request({
        url: "/admin/order/1688/urgeDelivery",
        method: "post",
        data: data
    });
}

// 查看订单物流信息
export function getLogisticsTraceInfosApi(query) {
    return request({
      url: "/admin/order/1688/getLogisticsTraceInfos",
      method: "get",
      params: query
    });
}

// 物流公司列表
export function logisticsCompanyApi() {
    return request({
        url: "/admin/order/1688/logistics",
        method: "get",
    });
}

// 跟踪物流
export function logisticsTraceApi(query) {
    return request({
        url: "/admin/order/1688/trace/logistics",
        method: "get",
        params: query
    });
}

// 查看跟踪
export function logisticsTraceDetailApi(query) {
    return request({
        url: "/admin/order/1688/logisticsTraceDetail",
        method: "get",
        params: query
    });
}
// 添加更新物流确定
export function updateLogisticsTraceInfosApi(data) {
    return request({
        url: '/admin/order/1688/updateLogisticsTraceInfos',
        method: 'post',
        data
    })
}

// 1688订单明细
export function order1688DetailApi(data) {
    return request({
        url: '/admin/order/1688/product/list',
        method: 'post',
        data
    })
}

// 买家接口
export function getAccountListApi(query) {
    return request({
      url: "/admin/account/1688/getAccountList",
      method: "get",
      params: query
    });
}

// 映射本地产品
export function queryLocalProductApi(data) {
    return request({
        url: '/admin/product/short/local/page',
        method: 'post',
        data
    })
}

// 保存产品关系
export function saveProductRelationApi(data) {
    return request({
        url: "/admin/order/1688/save/product/relation",
        method: "post",
        data
    });
}

// 导入万里汇账单
export function importReconApi(formData) {
    return request({
        url: '/admin/order/1688/import/recon',
        method: 'post',
        data: formData,
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 0
    });
}

// 下载万里汇账单导入模板
export function downloadReconTemplateApi() {
    return request({
        url: '/admin/order/1688/down/Template',
        method: 'get',
        responseType: 'blob',
        timeout: 0
    });
}