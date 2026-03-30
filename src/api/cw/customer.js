import request from "@/utils/request";

// 列表
export function customerGetList(params) {
  return request({
    url: "/system/customer/page",
    method: "get",
    params
  });
}
export function customerMerchantGetList(params) {
  return request({
    url: "/system/customer/merchantPage",
    method: "get",
    params
  });
}
export function getCustomer(id) {
  return request({
    url: '/system/customer/' + id,
    method: 'get'
  })
}

export function getBelong(id) {
  return request({
    url: '/system/customer/getBelong/' + id,
    method: 'get'
  })
}

export function bindMerchant(id, merchantId) {
  return request({
    url: '/system/customer/bind?id=' + id + '&merchantId=' + merchantId,
    method: 'get'
  })
}

export function cancelBindMerchant(id,merchantId) {
  return request({
    url: '/system/customer/cancelBind?id=' + id + '&merchantId=' + merchantId,
    method: 'get'
  })
}

// 新增
export function customerAdd(data) {
  return request({
    url: "/system/customer",
    method: "post",
    data
  });
}
// 编辑
export function customerEdit(data) {
  return request({
    url: "/system/customer",
    method: "put",
    data
  });
}
// 删除
export function customerDelete(data) {
  return request({
    url: "/system/customer/delete",
    method: "post",
    data
  });
}

//聚水潭根据shopId查询 codeName
export function getCodeNameByShopId(params) {
  return request({
    url: "/admin/store/getCodeNameByShopId",
    method: "get",
    params
  });
}

// 店铺绑定聚水潭店铺信息
export function bindJuShop(data) {
  return request({
    url: "/admin/store/bindJuShop",
    method: "post",
    data
  });
}




/**
 * 财务计费渠道 查询
 * data: 国家/发货渠道等json
 * id： 客户ID
 * **/
export function listShippingMethodConfig(data, id) {
  return request({
    url: "/system/customer/listShippingMethodConfig/"+ id,
    method: "get",
    data
  });
}

export function getCustomerProfit(id) {
  return request({
    url: '/system/customer/profit/' + id,
    method: 'get'
  })
}

export function saveCustomerProfit(data) {
  return request({
    url: '/system/customer/saveProfit',
    method: 'post',
    data
  })
}

// 设置店铺主账户
export function masterAccountSet(data) {
  return request({
    url: '/admin/store/masterAccountSet',
    method: 'post',
    data
  })
}

// 更新客户联系信息
export function contactInfoApi(data) {
  return request({
    url: '/system/customer/update/contactInfo',
    method: 'post',
    data
  })
}

// 无效店铺设置
export function performanceDisableSetApi(data) {
  return request({
    url: '/admin/store/performanceDisable',
    method: 'post',
    data
  })
}

// 批量设置账单情况
export function batchBillSituationApi(data) {
  return request({
    url: '/system/customer/batch/billSituation',
    method: 'post',
    data
  })
}