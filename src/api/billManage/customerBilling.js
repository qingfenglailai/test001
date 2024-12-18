import request from "@/utils/request";

// ————汇总————
// 汇总-列表
export function listSummaryApi(query) {
    return request({
      url: 'admin/bill/page',
      method: 'get',
      params: query
    })
}

// 汇总-导出
export function exportSummaryApi(query) {
    return request({
      url: 'admin/bill/export',
      method: 'get',
      params: query,
      responseType: 'blob'
    })
}

// 汇总-更细期初余额
export function updateInitialBalanceApi(data,id) {
  return request({
    url: `admin/bill/resetBalanceStart/${id}`,
    method: 'post',
    data: data
  })
}

// 汇总-店铺明细列表
export function getStoreDetailApi(id) {
  return request({
    url: `/admin/bill/${id}`,
    method: 'get',
  })
}


// ————账单明细————
// 明细-列表
export function listDetailApi(query) {
  return request({
    url: 'admin/bill/detail/page',
    method: 'get',
    params: query
  })
}

// 确认账单明细到汇总
export function confirmBillDetail(id) {
  return request({
    url: `/admin/bill/detail/confirm/${id}`,
    method: 'post'
  })
}

// 取消
export function cancelBillDetail(id) {
  return request({
    url: `/admin/bill/detail/cancel/${id}`,
    method: 'post'
  })
}


// ————财务库存————
// 列表接口
export function getInventoryBillPage(query) {
  return request({
    url: '/admin/inventoryBill/page',
    method: 'get',
    params: query
  })
}
// 导出
export function inventoryBillOutPutPage(data) {
  return request({
    url: '/admin/inventoryBill/outPutPage',
    method: 'post',
    data: data,
    responseType: 'blob'
  })
}



// 下载库存对账导入模板
export function BillDownloadTemplate(data) {
  return request({
    url: '/admin/inventoryBill/downloadTemplate',
    method: 'post',
    data: data,
    responseType: 'blob'
  })
}
// 导入库存对账
export function BillInputRecord(data) {
  return request({
    url: '/admin/inventoryBill/inputRecord',
    method: 'post',
    data: data,
  })
}
// 修改库存对账
export function updateBillInputRecord(data) {
  return request({
    url: '/admin/inventoryBill/edit',
    method: 'post',
    data: data,
  })
}
