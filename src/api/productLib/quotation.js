import request from "@/utils/request";
// 报价单复制
export function quotationClone(data) {
  return request({
    url: "/admin/quotation/clone",
    method: "post",
    data
  });
}
//报价单轮播图
export function quotationImagesById(id) {
  return request({
    url: "/admin/quotation/images/" + id,
    method: "get",
  });
}
//报价单列表（分页）
export function quotationPage(data) {
  return request({
    url: "/admin/quotation/page",
    method: "post",
    data,
    timeout: 5 * 60 * 1000
  });
}
//查询采购备注
export function quotationPurchaseNoteById(cusId) {
  return request({
    url: "admin/quotation/purchaseNote/" + cusId,
    method: "get",
  });
}
// 采购备注更新
export function purchaseNoteUpdate(data) {
  return request({
    url: "/admin/quotation/purchaseNote/update",
    method: "post",
    data
  });
}
// 报价单复制 查询sku编码
export function queryStyleCode(cusCode) {
  return request({
    url: "/admin/quotation/lastStyleCode/" + cusCode,
    method: "get",
  });
}
/** 按客户编号查询该客户最近一条报价单（报价员非空）的报价员用户ID与昵称 */
export function lastQuotationQuoterByCusCode(cusCode) {
  return request({
    url: "/admin/quotation/lastQuotationQuoter/" + encodeURIComponent(cusCode),
    method: "get",
  });
}
// 导入更新报价
export function quotationImport(data) {
  return request({
    url: "/admin/quotation/import",
    method: "post",
    data
  });
}
// 批量更新
export function batchUpdate(data) {
  return request({
    url: "/admin/quotation/batchUpdate",
    method: "post",
    data
  });
}
// 批量删除
export function batchDel(data) {
  return request({
    url: "/admin/quotation/batchDel",
    method: "post",
    data
  });
}
// 批量删除 新改
export function batchDelByView(data) {
  return request({
    url: "/admin/quotation/batchDelByView",
    method: "post",
    data
  });
}
// 推送BS确认
export function bsConfirm(data) {
  return request({
    url: "/admin/quotation/bsConfirm",
    method: "post",
    data
  });
}

// 列表编辑
export function updateSingle(data) {
  return request({
    url: "/admin/quotation/updateSingle",
    method: "post",
    data
  });
}

// 导出报价内部
export function outputFile(data) {
  return request({
    url: "/admin/quotation/output",
    method: "post",
    data,
    timeout: 600000,
    responseType: "blob", //必须要加 不加的话会出问题 转化失败或者请求乱码 下面的代码都无效
  });
}

// 导出报价客户
export function outputForCusFile(data) {
  return request({
    url: "/admin/quotation/outputForCus",
    method: "post",
    data,
    timeout: 600000,
    // responseType: "blob", //必须要加 不加的话会出问题 转化失败或者请求乱码 下面的代码都无效
  });
}

// 下载报价模板
export function downQuotationFile(data) {
  return request({
    url: "/admin/quotation/downQuotationTemplate",
    method: 'post',
    data,
    responseType: "blob"
  });
}

// 根据客户获取客户信息
export function getCustomerByCodeApi(query) {
  return request({
    url: "/admin/quotation/getCustomerByCode" ,
    method: "get",
    params: query
  });
}
// 报价单详情
export function getDetailInfoById(params) {
  return request({
    url: "/admin/quotation/detail",
    method: 'get',
    params
  });
}

// 解析1688 地址
export function analysisUrl(params) {
  return request({
    url: "/admin/quotation/analysis/url",
    method: 'get',
    params
  });
}

// 新增编辑报价管理
export function addOrUpdate(data) {
  return request({
    url: "/admin/quotation/addOrUpdate",
    method: "post",
    data
  });
}

// 获取新的汇率
export function getExchangeRateApi(params) {
  return request({
    url: "/admin/quotation/getExchangeRate",
    method: 'get',
    params
  });
}

// 获取续件费
export function getStepCostApi(query) {
  return request({
    url: "/admin/quotation/stepCost",
    method: 'get',
    params: query
  });
}

/***
 计算最终附加重量
 @location: location值
 @weight: 重量值
 ***/
export function getFinallCecal(query) {
  return request({
    url: "/system/tpl/compute/finalWeight",
    method: 'get',
    params: query
  });
}

/***
 * 报价单获取申报金额（新）：DeclaredPriceNewCommand
 * @param {object} data - { needTax, cusCode, currency, weight, qtys, countryChannels: [{ countryCode, shippingChannel }] }
 ***/
export function getDeclareAmountApi(data) {
  return request({
    url: "/admin/quotation/calcDeclaredPriceNew",
    method: "post",
    data
  });
}

/**
 * 申报价 与发货渠道无关:有关项currency cusCode packageWeight quantitys countryCode
 * 从报价运费表行收集「国家 + 发货渠道」列表（去重），与 DeclaredPriceNewCommand.countryChannels 一致
 * @param {Array} bjyfRows
 * @param {(row: object) => boolean} [filterFn]
 */
export function collectCountryChannelsFromBjyf(bjyfRows, filterFn) {
  const list = [];
  (bjyfRows || []).forEach(row => {
    if (!row) {
      return;
    }
    if (filterFn && !filterFn(row)) {
      return;
    }
    list.push({
      countryCode: row.countryCode,
      shippingChannel: row.shippingChannel
    });
  });
  return list;
}

/**
 * 组装申报金额试算（新）请求体
 * @param {object} formLike - 含 taxesRequired（是否需要税费）、cusCode、currency、packageWeight、quantitys
 * @param {{ countryChannels: Array<{countryCode:string, shippingChannel:string}>, needTax?: boolean }} options
 */
export function buildCalcDeclaredPriceNewBody(formLike, { countryChannels, needTax }) {
  const qtyRaw = formLike.quantitys;
  const qtys = Array.isArray(qtyRaw)
    ? qtyRaw.map(q => parseInt(q, 10) || 0)
    : qtyRaw != null && qtyRaw !== ""
      ? [parseInt(qtyRaw, 10) || 0]
      : [];
  const resolvedNeedTax =
    needTax !== undefined && needTax !== null
      ? !!needTax
      : !!formLike.taxesRequired;
  return {
    needTax: resolvedNeedTax,
    cusCode: formLike.cusCode,
    currency: formLike.currency,
    weight:
      formLike.packageWeight != null && formLike.packageWeight !== ""
        ? Number(formLike.packageWeight)
        : null,
    qtys,
    countryChannels: countryChannels || []
  };
}

/***
 获取根据发货方式获取对应数量的预估运费和汇率
 @weight:实重：
 @volume:抛重：
 @countryCode国家：
 @shipTplId
 @currency 币种
 @qtys:数量：[1,2,3,4],
 @location:location值
 ****/
export function getCalcAllByShipMethods(data) {
  return request({
    url: "/system/shipTplV3/calcWithQty",
    method: 'post',
    data: data
  });
}

/***
 // 批量获取运费表格对应数量的预估运费和汇率 数组对象格式
 @countryCode: "AD",
 @currency: "USD",
 @weight: "0,
 @volume: "0",
 @qtys: [1],
 @shipTplId: "123",
 @location: "CN"
 **/
export function getCalcWithCountryQty(data) {
  return request({
    url: "/system/shipTplV3/calcWithCountryQty",
    method: 'post',
    data: data
  });
}

// 同步到一口价数据检测弹窗
export function syncToFixedPriceCheckApi(data) {
  return request({
    url: "/admin/quotation/syncToFixedPriceCheck",
    method: "post",
    data
  });
}

// 确认同步到一口价
export function syncToFixedPriceApi(data) {
  return request({
    url: "/admin/quotation/syncToFixedPrice",
    method: "post",
    data
  });
}

// 运费检测 同重量不同运费
export function shipFeeCheckApi(data) {
  return request({
    url: "/admin/quotation/shipFeeCheck",
    method: "post",
    data
  })
}

// 组合品产品报价详情
export function getCombosDetailApi(params) {
  return request({
    url: "/admin/quotation/combos",
    method: "get",
    params
  });
}

// 获取客户国家平均利润率
export function getAverageProfitApi(data) {
  return request({
    url: "/admin/quotation/average/profit",
    method: "post",
    data
  })
}

// 添加多国家报价

export function quotationAddCountry(data) {
  return request({
    url: "/admin/quotation/quotationAddCountry",
    method: "post",
    data
  })
}

/**
 * 翻译1688图片地址
 * @url: 图片地址
 * @originalLanguage 原始语言
 * @targetLanguage 目标语言
 * **/

export function imageTranslate(params) {
  return request({
    url: "/admin/quotation/image/translate",
    method: "get",
    params
  });
}

// 失效报价
export function batchExpired(data) {
  return request({
    url: "/admin/quotation/batchExpired",
    method: "post",
    data
  });
}
/**
 * 查询报价单MOQ列表（含总费用计算）
 * @quotationId  {integer} 报价单ID（必填）
 * @quantity     {integer} 数量-对应产品费数量（必填）
 * @quantityUnit {string}  数量单位（必填）
 * @shippingFeeId {integer} 运费行ID（必填）
 */
export function getMoqListApi(params) {
  return request({
    url: "/admin/quotation/moq/list",
    method: "get",
    params
  });
}

/**
 * 保存报价单MOQ（全量覆盖）
 * @quotationId  {integer}          报价单ID（必填）
 * @quantity     {integer}          数量-对应产品费数量（必填）
 * @quantityUnit {string}           数量单位（必填）
 * @moqs         {QuotationMoqDTO[]} MOQ列表
 *   每项字段: id?, moqMin, moqMax, productFee?, sort?
 */
export function saveMoqApi(data) {
  return request({
    url: "/admin/quotation/moq/save",
    method: "post",
    data
  });
}

// 一键取消改价
export function cancalChangeApi(data) {
  return request({
    url: "/admin/quotation/cancalChange",
    method: "post",
    data
  })
}


// 确认报价（完成报价）
export function completeQuotationApi(data) {
  return request({
    url: "/admin/quotation/confirmed",
    method: "post",
    data
  });
}

// 导出聚水潭SKU
export function exportJstSkuAPi(data) {
  return request({
    url: "/admin/quotation/export/sku",
    method: "post",
    data,
    timeout: 600000,
    responseType: "blob",
    returnFullResponseForBlob: true,
  });
}

// 同步一口价运费检测
export function syncFixedPriceCheckApi(data) {
  return request({
    url: "/admin/quotation/syncShipFeeCheck",
    method: "post",
    data
  });
}


/**
 * 按属性完全匹配查询运输方式
 * @countryCode: <Array> 国家编码
 * @weight: <number > 重量
 * @location: <string > CN / US
 * @attr: <Array > 属性数组
 * **/
export function calcBestByAttr(data) {
  return request({
    url: "/system/shipTplV3/calcBestByAttr",
    method: "post",
    data
  })
}

/**
 * 报价同步一口价——同国家多渠道取运费最低值
 * **/
export function syncFixedPriceMultiChannelShipFeeCheck(data) {
  return request({
    url: "/admin/quotation/syncFixedPriceMultiChannelShipFeeCheck",
    method: "post",
    data
  })
}
/** 报价单历史快照列表 */
export function getQuotationArchiveList(quotationId) {
  return request({
    url: "/admin/quotation/getArchiveList",
    method: "get",
    params: { id: quotationId }
  });
}

/** 按快照 id 预览（结构与详情接口一致） */
export function previewArchive(archiveId) {
  return request({
    url: "/admin/quotation/previewArchive",
    method: "get",
    params: { id: archiveId }
  });
}

/** 用当前快照替换正式报价单 */
export function cancalChangeSingle(archiveId) {
  return request({
    url: "/admin/quotation/cancalChangeSingle",
    method: "get",
    params: { id: archiveId }
  });
}

/**
 * 判断并解析1688链接
 * @url: <string> 1688链接
 * **/
export function parse1688UrlApi(params) {
  return request({
    url: "/admin/quotation/analysis/url/detail",
    method: "get",
    params
  })
}

/**
 * 根据国家和渠道查询欧盟操作费（已汇率转换）
 * @params.currency <string> 币种
 * @params.items <Array> 国家渠道信息数组
 * @params.items[0].countryCode <string> 国家编码
 * @params.items[0].scCode <string> 渠道
 * @return.data <Object> 欧盟操作费数组 { countryCode_shippingChannel: 0}
 *
 * **/
export function getCountryOperationFee(params) {
  return request({
    url: "/admin/countryOperationFeeRule/resolveFee",
    method: "post",
    data: params
  })
}
