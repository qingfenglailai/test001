import request from "@/utils/request";

///新增
export function systemBkdAdd(data) {
  return request({
    url: "system/bkd",
    method: "post",
    data
  });
}

///更新
export function systemBkdUpdate(data) {
  return request({
    url: "system/bkd",
    method: "put",
    data
  });
}

///删除
export function systemBkdDelete(query) {
  return request({
    url: "system/bkd/delete",
    method: "get",
    params: query
  });
}

///不开单分页
export function systemBkdPage(query) {
  return request({
    url: "system/bkd/page",
    method: "get",
    params: query
  });
}

///详情
export function systemBkdDetail(id) {
  return request({
    url: "system/bkd/" + id,
    method: "get"
  });
}

// 点击客户获取店铺
export function getStoreByCustomerIdApi(query) {
  return request({
    url: "/admin/store/getByCustomerId",
    method: "get",
    params: query
  });
}

// 根据店铺id查询币种
export function getCurrencyByStoreIdApi(query) {
  return request({
    url: "/admin/store/currency/getByStoreId",
    method: "get",
    params: query
  });
}

// 根据客户查询币种
export function getDefaultCurrencyByCusApi(query) {
  return request({
    url: "/system/customer/getDefaultCurrencyByCustomerId",
    method: "get",
    params: query
  });
}

// 发货仓库列表
export function getWarehouseListApi() {
  return request({
    url: "/admin/inventory/getWareHouseFromJu",
    method: "get"
  });
}

// 列表新订单号编辑更新
export function newOrderNoUpdateApi(data) {
  return request({
    url: "/system/bkd/edit/newOrderNo",
    method: "post",
    data
  });
}

// 通知订单
export function notifyOperateApi(data) {
  return request({
    url: "/system/bkd/notice/makeOrder",
    method: "post",
    data
  });
}


// 导入样品手工单 excel模板
export function downloadTemplateBkdMb() {
  return request({
    url: "system/bkd/down/Template",
    method: "get",
    responseType: "blob"
  });
}
// 导入样品或者手工单
export function importSampleOrManualOrder(data) {
  return request({
    url: "system/bkd/import/order",
    method: "post",
    data
  });
}

// 导入新单号 模板
export function downloadNewNumberTemplate() {
  return request({
    url: "system/bkd/down/orderNoTemplate",
    method: "get",
    responseType: "blob"
  });
}

// 导入新单号
export function importNewNumber(data) {
  return request({
    url: "system/bkd/import/newOrderNo",
    method: "post",
    data
  });
}

// 导出不开单
export function exportNoBillApi(data) {
  return request({
    url: '/system/bkd/export',
    method: 'post',
    data,
    responseType: 'blob',
  })
}

// 验证地址合法性
export function verifyAddressApi(data) {
  return request({
    url: '/admin/ai/tool/verifyAddress',
    method: 'post',
    data,
    timeout: 5 * 60 * 1000
  })
}
// 验证导入地址
export function verifyImportAddressApi(data) {
  return request({
    url: '/system/bkd/import/verifyAddress',
    method: 'post',
    data
  })
}
