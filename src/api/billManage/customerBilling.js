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


// ————账单明细————
// 列表接口
// 取消账单批次