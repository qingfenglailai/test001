import request from '@/utils/request'

// 1688产品映射分页列表
export function proMapPageApi(data) {
    return request({
        url: '/admin/1688/listPage',
        method: 'post',
        data
    })
}

// 导出
export function exportProMapExportApi(data) {
    return request({
      url: '/admin/1688/export',
      method: 'post',
      data,
      responseType: 'blob',
    })
  }

// 导入1688链接
export function import1688Api(data) {
    return request({
      url: "/admin/1688/file",
      method: "post",
      data,
      timeout: 5 * 60 * 1000
    });
}

// AI自动配对
export function matchAiApi(data) {
    return request({
      url: "/admin/1688/matchAi",
      method: "post",
      data,
      timeout: 0
    });
}

// AI自动配对同步
export function matchAiSync(data) {
  return request({
    url: "/admin/1688/matchAiSync",
    method: "post",
    data,
    timeout: 90000
  });
}

// 下载导入1688链接模板
export function download1688LinkTemplateApi(formData) {
    return request({
      url: `/admin/1688/downLoadTemplate`,
      method: 'post',
      data: formData,
      responseType: "blob"
    })
}

// 获取起批量
// export function getMinOrderApi(data) {
//   return request({
//     url: "/admin/1688/getMinimumOrderQuantity",
//     method: "post",
//     data
//   });
// }

// 绑定下拉选择的1688属性
export function bindproAttr1688Api(data) {
  return request({
    url: "/admin/1688/bindProductAttribute1688",
    method: "post",
    data
  });
}

// 1688多属性
export function getMoreAttrApi(data) {
  return request({
    url: "/admin/1688/getProduct1688SkuQuantity",
    method: "post",
    data
  });
}

// 点击配对获取商品信息
export function getProInfoApi(data) {
  return request({
    url: "/admin/1688/get1688SourceDetail",
    method: "post",
    data
  });
}

// 配对
export function matchApi(data) {
  return request({
    url: "/admin/1688/match",
    method: "post",
    data
  });
}

// 获取更多货源
export function getMoreSourceApi(data) {
  return request({
    url: "/admin/1688/getMore1688Source",
    method: "post",
    data
  });
}

// 添加1688链接
export function addUrl1688RelApi(data) {
  return request({
    url: "/admin/1688/addUrl1688Rel",
    method: "post",
    data
  });
}

// 同步添加1688链接
export function addUrl1688RelSync(data) {
  return request({
    url: "/admin/1688/addUrl1688RelSync",
    method: "post",
    data
  });
}

// 设置是否默认连接
export function defaultLinkApi(data) {
  return request({
    url: "/admin/1688/defaultLink",
    method: "post",
    data
  });
}

// 删除更多货源里的1688链接
export function removeMapLinkApi(data) {
  return request({
    url: "/admin/1688/removeUrl1688Rel",
    method: "post",
    data
  });
}


// 获取历史采购价
export function getPurchaseHistoryApi(query) {
  return request({
    url: "/admin/1688/purchase/history",
    method: "get",
    params: query
  });
}
// 导出历史采购数据 /admin/1688/purchase/export
export function exportPurchaseHistoryApi(query) {
  return request({
    url: "/admin/1688/purchase/export",
    method: "get",
    params: query,
    responseType: 'blob',
  });
}
// 获取采购数据趋势图
export function chartPurchaseHistoryApi(query) {
  return request({
    url: "/admin/1688/purchase/chart",
    method: "get",
    params: query
  });
}


// 批量解除配对
export function batchUnmatchApi(data) {
  return request({
    url: "/admin/1688/batchUnmatch",
    method: "post",
    data
  });
}

// 列表更新
export function updateBatchApi(data) {
  return request({
    url: "/admin/1688/updateBatch",
    method: "post",
    data
  });
}

/**
 * 1688映射导入初始化数据
 * **/
export function initToolApi(data) {
  return request({
    url: "/admin/1688/initTool",
    method: "post",
    data,
  });
}

// 多属性相关----------
// 根据链接查询属性
export function selectAttributeByUrl1688Api(params) {
  return request({
    url: "/admin/1688/selectAttributeByUrl1688",
    method: "get",
    params
  });
}

// 查询多属性
export function selectMultiDetailApi(data) {
  return request({
    url: "/admin/1688/selectMultiDetail",
    method: "post",
    data
  });
}

// 添加多属性（链接）
export function addMultiRelApi(data) {
  return request({
    url: "/admin/1688/addMultiRel",
    method: "post",
    data
  });
}

// 添加多属性子属性
export function addSubMultiRelApi(data) {
  return request({
    url: "/admin/1688/addSubMultiRel",
    method: "post",
    data
  });
}

// 删除多属性
export function removeMultiRelApi(data) {
  return request({
    url: "/admin/1688/removeMultiRel",
    method: "post",
    data
  });
}

/**
 * 添加多属性
 * @param {Array} product1688AddSubMultiCommandList - 多属性子属性列表
 * @param {String} item.multiId - 多属性id
 * @param {String} item.productId - 本地产品SKUID
 * @param {String} item.productSku - 商品sku
 * @param {String} item.url1688 - 1688链接
 * @param {String} item.skuId1688 - skuId1688
 * @param {String} item.quantity - 数量
 * @param {String} item.relId - 关联ID
 * **/
export function addMultiAttrApi(data) {
  return request({
    url: "/admin/1688/saveMultiRel",
    method: "post",
    data
  })
}
