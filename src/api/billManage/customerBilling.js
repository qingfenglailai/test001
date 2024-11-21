import request from "@/utils/request";

// ————汇总————
// 汇总-列表
export function listSummaryApi(query) {
    return request({
      url: '',
      method: 'get',
      params: query
    })
}

// 汇总-导出
export function exportSummaryApi(query) {
    return request({
      url: '',
      method: 'get',
      params: query,
      responseType: 'blob'
    })
}
// 汇总-店铺明细
// 更新列表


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
