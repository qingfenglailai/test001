import request from '@/utils/request'

//添加sku
export function addSkus(data) {
  return request({
    url: '/admin/order/1688/addSkus',
    method: 'post',
    data: data
  })
}


//获取账号对应的收件地址
export function listAddr(data) {
  return request({
    url: '/admin/order/1688/listAddr',
    method: 'get',
    params: data
  })
}


//同步采购单

export function syncPurchaseOrder(data) {
  return request({
    url: '/admin/order/1688/syncPurchaseOrder',
    method: 'get',
    params: data
  })
}


//更新sku的分组信息
export function updateGroupSkuInfo(data) {
  return request({
    url: `/admin/order/1688/updateGroupSkuInfo/${data.id}`,
    method: 'post',
  })
}

// 预览下单
export function previewOrder(data) {
  return request({
    url: '/admin/order/1688/previewOrder',
    method: 'post',
    data: data
  })
}


// 获取下单数量信息
export function qtyInfoByIds(data) {
  return request({
    url: '/admin/order/1688/qtyInfoByIds',
    method: 'post',
    data: data
  })
}


// 下单
export function createOrder(data) {
  return request({
    url: '/admin/order/1688/createOrder',
    method: 'post',
    data: data,
    timeout: 60000
  })
}


// 取消1688订单
export function cancelOrder(data) {
  return request({
    url: `/admin/order/1688/cancelOrder`,
    method: 'post',
    data
  })
}


// 检查sku的利润率

export function skuProfitRateCCXheck(data) {
  return request({
    url: '/admin/order/1688/skuProfitRateCheck',
    method: 'post',
    data: data
  })
}

//生成单据号(首饰工作室和其他)
export function generateOrderCode(params) {
  return request({
    url: '/admin/order/1688/generateOrderCode',
    method: 'get',
    params
  })
}


// 余货检测通知
export function surplusNotify(code) {
  return request({
    url: `/admin/order/1688/surplusNotify/${code}`,
    method: 'post',
  })
}
// 余货检测通知单一
export function surplusNotifyById(id) {
  return request({
    url: `/admin/order/1688/surplusNotifyById/${id}`,
    method: 'post',
  })
}


// 删除
export function delRowItem(id) {
  return request({
    url: `/admin/order/1688/del/${id}`,
    method: 'post',
  })
}

// 编辑采购数量

export function resetPurchaseQty(data) {
  return request({
    url: '/admin/order/1688/resetPurchaseQty',
    method: 'post',
    data: data
  })
}

// 批量更新sku的分组信息

export function batchUpdateGroupSkuInfo(data) {
  return request({
    url: '/admin/order/1688/batchUpdateGroupSkuInfo',
    method: 'post',
    data: data
  })
}



// 批量预览

export function batchPreviewOrder(data) {
  return request({
    url: '/admin/order/1688/batchPreviewOrder',
    method: 'post',
    data: data,
    timeout: 5 * 60 * 1000
  })
}


// 设置采购单的所属客户
export function setCusByCodeId(data) {
  return request({
    url: `/admin/order/1688/setCus/${data.code}/${data.cusId}`,
    method: 'post',
  })
}

// 重新计算购买数量
export function reCalcBuyQty(id) {
  return request({
    url: `/admin/order/1688/reCalcBuyQty/${id}`,
    method: 'post',
  })
}

// 保存地址/备注/红包/拼接方式/

export function saveAddr(data) {
  return request({
    url: '/admin/order/1688/saveAddr',
    method: 'post',
    data: data
  })
}



// 设置下单数量

export function setBuyQty(id, buyQty) {
  return request({
    url: `/admin/order/1688/setBuyQty/${id}/${buyQty}`,
    method: 'post',
  })
}

 //批量下单
export function batchCreateOrder(data) {
  return request({
    url: '/admin/order/1688/batchCreateOrder',
    method: 'post',
    data: data,
    timeout: 5 * 60 * 1000
  })
}


/**
 * 更新Item属性
 * @id: itemId
 * @specId:specId
 * @skuAttr: 属性内容
 * @img1688: 图片内容
 * **/
export function setSkuAttr(data) {
  return request({
    url: '/admin/order/1688/setSkuAttr',
    method: 'post',
    data: data
  })
}

/**
 * 按id查询item信息
 * **/
export function getItem(id) {
  return request({
    url: `/admin/order/1688/getItem/${id}`,
    method: 'post',
  })
}


/**
 * 保存基础地址信息
 * @code: 采购单编号
 * @addr: 收货地址
 * @selectedConcat: 拼接选择
 * @addrNote: 备注
 * **/
export function saveAddrBase(data) {
  return request({
    url: '/admin/order/1688/saveAddrBase',
    method: 'post',
    data: data
  })
}

/**
 * 获取基础地址信息
 * @code: 采购单编号
 * **/
export function getAddrBase(code) {
  return request({
    url: `/admin/order/1688/getAddrBase/${code}`,
    method: 'get',
  })
}

/**
 * 获取失败的sku列表
 * @Array: [分组ID]
 * **/
export function listFailedItem(data) {
  return request({
    url: '/admin/order/1688/listFailedItem',
    method: 'post',
    data: data
  })
}
/**
 * guolv失败的sku分组
 * @Array: [分组Item ID]
 * **/
export function setFailedGroup(data) {
  return request({
    url: '/admin/order/1688/setFailedGroup',
    method: 'post',
    data: data
  })
}

/**
 * 按款分组
 * @param {Array} data - 分组ID
 * **/
export function groupByStyleCode(data) {
  return request({
    url: '/admin/order/1688/groupByStyleCode',
    method: 'post',
    data: data
  })
}

/**
 * 取消按款分组
 * @param {Array} data - 分组ID
 * **/
export function cancelGroupByStyleCode(data) {
  return request({
    url: '/admin/order/1688/cancelGroupByStyleCode',
    method: 'post',
    data: data
  })
}

/**
 * 编辑item内部备注
 * @param {Object} data - { itemId: number, internalRemark: string }
 * **/
export function updateInternalRemark(data) {
  return request({
    url: '/admin/order/1688/updateInternalRemark',
    method: 'post',
    data: data
  })
}

/**
 * 1688 补充订单留言（成功后同步主表 1688 留言）
 * @param {Object} data - { id: number, remark1688: string } 采购主单 id + 补充留言内容
 * **/
export function tradeAddFeedbackApi(data) {
  return request({
    url: '/admin/order/1688/tradeAddFeedback',
    method: 'post',
    data: data
  })
}

export function clearFailedMsg(itemId) {
  return request({
    url: `/admin/order/1688/clearFailedMsg/${itemId}`,
    method: 'post',
  })
}

/**
 * 更新1688映射信息
 * @id:下单行ID
 *
 * **/
export function update1688Mapping(data) {
  return request({
    url: `/admin/order/1688/updateMapping/${data.id}`,
    method: 'post',
  })
}
