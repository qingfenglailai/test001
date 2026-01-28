import request from "@/utils/request";

export function shipTplV3GetAll() {
  return request({
    url: "/system/shipTplV3/all",
    method: "get"
  });
}

// 列表
export function shipTplV3GetList(params) {
  return request({
    url: "/system/shipTplV3/page",
    method: "get",
    params
  });
}

export function getshipTplV3(id) {
  return request({
    url: '/system/shipTplV3/' + id,
    method: 'get'
  })
}

export function getshipRuleTplV3(id) {
  return request({
    url: '/system/shipTplV3/rule/' + id,
    method: 'get'
  })
}

export function getshipTplV3Detail(id) {
  return request({
    url: '/system/shipTplV3/detail/' + id,
    method: 'get'
  })
}


export function bind(id, data) {
  return request({
    url: '/system/shipTplV3/bind/' + id,
    method: 'post',
    data
  })
}

export function preBindCheck(id, data) {
  return request({
    url: '/system/shipTplV3/preBindCheck/' + id,
    method: 'post',
    data
  })
}

export function copy(id, name) {
  return request({
    url: '/system/shipTplV3/copy/' + id + '?name=' + name,
    method: 'post',
    timeout: 600000
  })
}

// 新增
export function shipTplV3Add(data) {
  return request({
    url: "/system/shipTplV3",
    method: "post",
    data
  });
}
//修改保存明细
export function saveDetail(data) {
  return request({
    url: "/system/shipTplV3/saveDetail",
    method: "post",
    data
  });
}

export function validate(data) {
  return request({
    url: "/system/shipTplV3/validate",
    method: "post",
    data
  });
}

// 编辑
export function shipTplV3Edit(data) {
  return request({
    url: "/system/shipTplV3",
    method: "put",
    data,
    timeout: 600000
  });
}

export function shipTplV3Calc(data) {
  return request({
    url: "/system/shipTplV3/calc",
    method: "post",
    data
  });
}

export function shipTplV3CalcWithCurrency(data) {
  return request({
    url: "/system/shipTplV3/calcWithCurrency",
    method: "post",
    data
  });
}

export function shipTplV3GetWorkCalcId(id) {
  return request({
    url: "/system/shipTplV3/getCalcId/" + id,
    method: "get"
  });
}

// 删除
export function shipTplV3Delete(id) {
  return request({
    url: "/system/shipTplV3/delete?id=" + id,
    method: "get"
  });
}

export function shipTplV3DeleteDetail(detailId) {
  return request({
    url: "/system/shipTplV3/deleteDetail?id="+detailId,
    method: "get"
  });
}

export function copyPreChk(id, data) {
  return request({
    url: '/system/shipTplV3/copyPreChk/' + id,
    method: 'post',
    data
  })
}

export function saveEndDt(id, data) {
  return request({
    url: '/system/shipTplV3/saveEndDt/' + id + '?end=' + data,
    method: 'post',
    timeout: 600000
  })
}

export function subCopy(pid, id, name) {
  return request({
    url: '/system/shipTplV3/subCopy/' + pid + '/' + id + '?name=' + name,
    method: 'post',
    timeout: 600000
  })
}

export function batchSubDelete(id, data) {
  return request({
    url: '/system/shipTplV3/batchSubDelete/' + id,
    method: 'post',
    data
  })
}

export function exportTpl(id) {
  return request({
    url: "/system/shipTplV3/export/" + id ,
    method: "get",
    timeout: 600000,
    responseType: "blob", //必须要加 不加的话会出问题 转化失败或者请求乱码 下面的代码都无效
  });
}

export function exportTemplateTpl(type) {
  return request({
    url: "/system/shipTplV3/templateExport/" + type ,
    method: "get",
    responseType: "blob", //必须要加 不加的话会出问题 转化失败或者请求乱码 下面的代码都无效
  });
}

export function getShipTplV3BySmCode(fixedPriceId, smCode) {
  return request({
    url: "/system/shipTplV3/getTpl?smCode="+smCode + '&fixedPriceId=' + fixedPriceId,
    method: "get"
  });
}

// 导入更新
export function importUpdate(data) {
  return request({
    url: "/system/shipTplV3/importUpdate",
    method: "post",
    data
  });
}

