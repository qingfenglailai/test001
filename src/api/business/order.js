import request from '@/utils/request'

// 查询订单列表分页
export function listOrder(query) {
  return request({
    url: '/admin/order/page',
    method: 'get',
    params: query
  })
}
export function newlistOrder(data) {
  return request({
    url: '/admin/order/pay/page',
    method: 'post',
    data
  })
}

export function detail(id) {
  return request({
    url: `/admin/order/${id}`,
    method: 'get'
  })
}
export function payDetail(id) {
  return request({
    url: `/admin/order/pay/${id}`,
    method: "get"
  });
}
export function updateShipTpl(data) {
  return request({
    url: "/admin/order/updateShipTpl",
    method: "post",
    data
  });
}
export function isFreeTax(data) {
  return request({
    url: "/admin/order/updateFreeTax",
    method: "post",
    data
  });
}
export function updateTaxPrice(data) {
  return request({
    url: "/admin/order/updateTaxPrice",
    method: "post",
    data
  });
}
export function payOrder(data) {
  return request({
    url: "/admin/order/payOrder",
    method: "post",
    data
  });
}
export function updateCalcOpts(data) {
  return request({
    url: "/admin/order/updateCalcOpts",
    method: "post",
    data
  });
}
export function updateOrder(id) {
  return request({
    url: "/admin/order/refresh/fromEc/" + id,
    method: "get",
  });
}
export function refundCalc(data) {
  return request({
    url: "/admin/order/refund/calc",
    method: "post",
    data
  });
}
export function refundOrder(data) {
  return request({
    url: "/admin/order/refund",
    method: "post",
    data
  });
}



export function saveTrackNoEnd(cmd) {
  return request({
    url: `/admin/order/saveTrackNoEnd`,
    method: 'post',
    data: cmd
  })
}

/**
 * 依据选择id进行推送物流信息
 * @param {*} cmd
 * @returns
 */
export function pushFulfillmentByIds(cmd) {
  return request({
    url: `/admin/order/pushFulfillment`,
    method: 'post',
    data: cmd
  })
}

/**
 * 推送全部条件订单
 * @param {*} cmd
 * @returns
 */
export function pushFulfillmentAll(cmd) {
  return request({
    url: `/admin/order/pushFulfillment`,
    method: 'post',
    data: cmd
  })
}

// 自动合单-获取合单配置
export function autoMergeInfoApi(query) {
  return request({
    url: '/admin/combineOrder/getConfig',
    method: 'get',
    params: query
  })
}

// 自动合单-更新合单配置
export function updateAutoMergeInfoApi(data) {
  return request({
    url: '/admin/combineOrder/updateConfig',
    method: 'post',
    data: data
  })
}

// 待提交订单---订单收件地址
export function updateAdressApi(data) {
  return request({
    url: '/admin/order/edit/adress',
    method: 'post',
    data: data
  })
}

// 提交聚水潭
export function subJSTOrderApi(data) {
  return request({
    url: '/admin/order/submit/order',
    method: 'post',
    data: data
  })
}

// 订单作废
export function invalidateOrderApi(data) {
  return request({
    url: '/admin/order/delete',
    method: 'post',
    data: data
  })
}

// 待提交订单 - 按店铺和店铺单号重新下载并提交
export function redownloadOrderByOuterOrderNoApi(data) {
  return request({
    url: '/admin/order/redownloadOrderByOuterOrderNo',
    method: 'post',
    data,
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}

/** 下载聚水潭跨境物流导入模板 */
export function downloadCrossborderLogisticsTemplateApi() {
  return request({
    url: '/admin/order/crossborderLogistics/importTemplate',
    method: 'get',
    responseType: 'blob'
  })
}

/** 导入/更新聚水潭跨境物流信息 */
export function importCrossborderLogisticsApi(formData) {
  return request({
    url: '/admin/order/crossborderLogistics/import',
    method: 'post',
    data: formData,
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}
