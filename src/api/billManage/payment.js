import request from "@/utils/request";

// payment分页
export function paymentPageApi(data) {
    return request({
        url: "/admin/payment/page",
        method: "post",
        data
    });
}

// 收款账户列表
export function getPayAccountListApi(query) {
    return request({
      url: "/admin/payment/method/list",
      method: "get",
      params: query
    });
  }

// payment删除
export function paymentDeleteApi(id) {
    return request({
        url: `/admin/payment/delete/${id}`,
        method: "post",
    });
}
  
// payment导出
export function paymentExportApi(data) {
    return request({
        url: '/admin/payment/export',
        method: "post",
        data,
        responseType: 'blob', // 返回类型blob
        timeout: 0
    });
}

// 财务确认
export function financeConfirmApi(data) {
  return request({
    url: "/admin/payment/finance/confirm",
    method: "post",
    data
  });
}

// 出纳确认
export function cashierConfirmApi(data) {
  return request({
    url: "/admin/payment/cashier/confirm",
    method: "post",
    data
  });
}

// 新增payment
export function createPaymentApi(data) {
  return request({
    url: "/admin/payment/create",
    method: "post",
    data
  });
}

// 更新编辑列表 编辑手续费/者充值金额/备注
export function editInfoApi(data) {
  return request({
    url: "/admin/payment/editInfo",
    method: "post",
    data
  });
}

// 编辑Payment
export function updatePaymentApi(data) {
  return request({
    url: "/admin/payment/update",
    method: "post",
    data
  });
}

// 查看详情
export function detailPaymentApi(id) {
  return request({
    url: `/admin/payment/${id}`,
    method: "get",
  });
}

// 客户最近一次登记内容，为空则是第一次登记
export function customerVerifyApi(cusId) {
  return request({
    url: `/admin/payment/customer/${cusId}`,
    method: "get",
  });
}

// 查询客户详情（获取客户币种）
export function getCustomerDetailApi(id) {
  return request({
    url: `/system/customer/${id}`,
    method: 'get'
  })
}

// 查询实时汇率
export function getExchangeRateApi(params) {
  return request({
    url: '/admin/query/exchangeRate',
    method: 'get',
    params
  })
}
