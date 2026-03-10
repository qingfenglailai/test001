import request from "@/utils/request";

// 产品组-删除组关系
export function productLocalGroupDelete(data) {
  return request({
    url: "/admin/product/local/group/delete",
    method: "post",
    data
  });
}
// 产品组-分页查询
export function productLocalGroupPage(data) {
  return request({
    url: "/admin/product/local/group/page",
    method: "post",
    data
  });
}
// 产品组-保存或编辑
export function productLocalGroupSave(data) {
  return request({
    url: "/admin/product/local/group/save",
    method: "post",
    data
  });
}
// 标签删除，传id
export function productLocalLabelDelete(data) {
  return request({
    url: "/admin/product/local/label/delete",
    method: "post",
    data
  });
}

// 查找所有标签
export function productLocalLabelList(query) {
  return request({
    url: "/admin/product/local/label/list",
    method: "get",
    params: query
  });
}
// 查找所有标签
export function productLocalLabelTypeList(query) {
  return request({
    url: "/admin/product/local/labelType/list",
    method: "get",
    params: query
  });
}
// 标签新增和修改，传id代表修改，不传则代表新增
export function productLocalLabelSave(data) {
  return request({
    url: "/admin/product/local/label/save",
    method: "post",
    data
  });
}

// 删除标签，传id（就是关联表的id）
export function productLocalLabelrelationDelete(data) {
  return request({
    url: "/admin/product/local/labelRelation/delete",
    method: "post",
    data
  });
}
// 打标签，传产品id和标签id
export function productLocalLabelrelationSign(data) {
  return request({
    url: "/admin/product/local/labelRelation/sign",
    method: "post",
    data
  });
}

// 本地产品库-查询产品详情
export function productLocalDetail(id) {
  return request({
    url: "/admin/product/local/detail/" + id,
    method: "get"
  });
}

// 本地产品库-查询产品详情
export function productLocalLog(id) {
  return request({
    url: "/admin/product/local/log/" + id,
    method: "get"
  });
}

// 本地产品创建
export function productLocalSave(data) {
  return request({
    url: "/admin/product/local/save",
    method: "post",
    data
  });
}
// 本地产品库-分页查询
export function productLocalPage(params) {
  return request({
    url: "/admin/product/local/page",
    method: "get",
    isCancelToken: true,
    params
  });
}
// 平台产品库-同步产品"
export function productPlatformSync(data) {
  return request({
    url: "/admin/product/platform/sync",
    method: "post",
    data
  });
}
// 平台产品库-分页
export function productPlatformPage(data) {
  return request({
    url: "/admin/product/platform/page",
    method: "post",
    data
  });
}
// 平台产品库-快速匹配-批量确认
export function productPlatformQuickAdaptConfirm(data) {
  return request({
    url: "/admin/product/platform/quickAdapt/confirm",
    method: "post",
    data
  });
}
// 平台产品库-快速匹配查询
export function productPlatformQuickAdaptPage(data) {
  return request({
    url: "/admin/product/platform/quickAdapt/page",
    method: "post",
    data: data,
    timeout: 0
  });
}

// 平台产品库-加入本地产品库
export function productPlatformJoinLocal(data) {
  return request({
    url: "/admin/product/platform/joinLocal",
    method: "post",
    data
  });
}
// 一键同步到易仓
export function productLocalSyncToEcang(data) {
  return request({
    url: "/admin/product/local/syncToEcang",
    method: "post",
    data
  });
}

// 供应商信息
export function productLocalGetSupplierInfo(url) {
  return request({
    url: "/admin/product/local/getSupplierInfo/" + url,
    method: "get"
  });
}

// 历史成本价-单条记录删除，传id即可
export function productLocalCostHistoryDelete(data) {
  return request({
    url: "/admin/product/local/costHistory/delete",
    method: "post",
    data
  });
}

// 历史成本价-按照tab搜索列表，传递productId和type type=M代表按月加权成本，=A代表历史成本
export function productLocalCostHistoryList(params) {
  return request({
    url: "/admin/product/local/costHistory/list",
    method: "get",
    params
  });
}
// 历史成本价-重算成本，传开始时间，结束时间和产品id
export function productLocalCostHistoryRecount(data) {
  return request({
    url: "/admin/product/local/costHistory/recount",
    method: "post",
    data
  });
}
// 历史成本价-按照tab搜索列表，传递productId和type type=M代表按月加权成本，=A代表历史成本
export function productLocalCostHistorySave(data) {
  return request({
    url: "/admin/product/local/costHistory/save",
    method: "post",
    data
  });
}

// 产品组-查看产品组详情
export function productLocalGroupDetail(id) {
  return request({
    url: "/admin/product/local/group/detail/" + id,
    method: "get"
  });
}

// 本地产品库导入
export function productLocalProductInput(data) {
  return request({
    url: "/admin/product/local/product/input",
    method: "post",
    data
  });
}
// 本地产品库报价模板导入
export function productLocalProductInputBillInfo(data) {
  return request({
    url: "/admin/product/inputBillInfo",
    method: "post",
    data
  });
}
// 本地产品库报价模板下载
export function productLocalDownBillInfoTemplate(data) {
  return request({
    url: "/admin/product/downBillInfoTemplate",
    method: "get",
    data,
    responseType: "blob"
  });
}


// 本地产品库导出
export function productLocalProductOutput(params) {
  return request({
    url: "/admin/product/local/product/output",
    method: "get",
    params,
    responseType: "blob",
    timeout: 1800000
  });
}

// 依据客户id获取人员列表
export function customerGetBelongBusMan(params) {
  return request({
    url: "/system/customer/getBelongBusMan",
    method: "get",
    params
  });
}
// 依据客户id获取币种
export function customerGetDefaultCurrencyByCustomerId(params) {
  return request({
    url: "/system/customer/getDefaultCurrencyByCustomerId",
    method: "get",
    params
  });
}



// 依据客户id获取币种
export function productLocalUserUpdateConfig(data) {
  return request({
    url: "/admin/product/local/user/updateConfig",
    method: "post",
    data
  });
}
// 获取用户表头配置
export function productLocalUserConfig(params) {
  return request({
    url: "/admin/product/local/user/config",
    method: "get",
    params
  });
}
// 导出报价信息
export function outputBillInfoByParams(data) {
  return request({
    url: "/admin/product/outputBillInfo",
    method: "post",
    data,
    responseType: "blob"
  });
}

// 推送到聚水潭在线产品
export function productSyncToJuShuiTan(data) {
  return request({
    url: "/admin/product/platform/syncToJuShuiTan",
    method: "post",
    data,
  });
}

// 解绑映射关系
export function productUnbind(data) {
  return request({
    url: "/admin/product/platform/unbindJuShuiTanRelation",
    method: "post",
    data,
  });
}

// 导出安全库存
export function exportSafetyStockApi(params) {
  return request({
    url: "/admin/product/local/product/export/inventory",
    method: "get",
    params,  
    responseType: "blob", 
    timeout: 1800000
  });
}

// 导入安全库存
export function importSafetyStockApi(data) {
  return request({
    url: "/admin/product/local/product/input/safetyStock",
    method: "post",
    data,
    // headers: {
    //   'Content-Type': 'multipart/form-data'
    // }
  });
}

// 安全库存模板
export function downloadSafetyStockTemplate() {
  return request({
    url: "/admin/product/local/product/export/exportTemplate",
    method: "post",
    responseType: "blob"
  });
}