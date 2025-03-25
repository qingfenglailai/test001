const tableData = {
  "JE560": []
};
// 底部固定格式 一口价管理
const tableFoot = [
  [
    {text: '1', style: 'tableCell'},
    {text: 'This quotation is based on the basic packaging. If you change or upgrade the packaging,the cost needsto be updated.', style: 'tableCell',alignment: 'left',  colSpan: 10},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
  ],
  [
    {text: '2', style: 'tableCell'},
    {text: 'This quotation does not include remote area charges. Ordersin remote areas are subjectto additional charges.', style: 'tableCell',alignment: 'left',  colSpan: 10},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
  ],
  [
    {text: '3', style: 'tableCell'},
    {text: 'Bulk Delivery:3-4 days after payment of bulk. Price for 1 pc.', style: 'tableCell',alignment: 'left',  colSpan: 10},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
  ],
  [
    {text: '4', style: 'tableCell'},
    {text: 'The prices of transportin the quotation are based on the weight and dimensionsreceived from the factory and are subjectto changes.', style: 'tableCell',alignment: 'left',  colSpan: 10},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
  ],
  [
    {text: '5', style: 'tableCell'},
    {text: 'Address:No.1-39, Juyuan Road, JiangganDistrict, Hangzhou, PRC ,310020', style: 'tableCell',alignment: 'left',  colSpan: 10},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
  ],
  [
    {text: '6', style: 'tableCell'},
    {text: 'Some of the parcels may require the recipientsto pick them up.', style: 'tableCell',alignment: 'left',  colSpan: 10},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
  ],
  [
    {text: '7', style: 'tableCell'},
    {text: 'AccountNumber: 20000013039429/ Account Name: HONGKONGQITONG INTERNATIONALLIMITED / Bank Name: JP MORGANCHASE BANK, N.A.', style: 'tableCell',alignment: 'left',  colSpan: 10},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
  ],
  [
    {text: '8', style: 'tableCell'},
    {text: 'If the number of ordersfrom a single store is less than 5 on the same day, an additionalfee of $1 will be charged.', style: 'tableCell',alignment: 'left',  colSpan: 10},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
  ],
  [
    {text: '9', style: 'tableCell', color: '#FF3636'},
    {text: 'The declared price in the United States may change according to local customs policies. ', style: 'tableCell',alignment: 'left',  colSpan: 10, color: '#FF3636'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
  ],

  [
    {text: 'Terms and Conditions', style: 'tableCell', bold: true, colSpan: 11, fillColor: '#FFEFAB'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
  ],

  [
    {text: '1', style: 'tableCell'},
    {text: 'Shipping times: The shipping time marked on the quotation is an estimation based on our realshipping time for the past 30 days. There is no guarantee for the shipping time because unpredictablefactors can affect shipping times.', style: 'tableCell',alignment: 'left',  colSpan: 10},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
  ],
  [
    {text: '2', style: 'tableCell'},
    {text: 'Refunds, resends, and returns: We will offer a full refund or replacementif the products are badly damaged only if pictures or videosthat prove such damage are providedwithin three days after the product is delivered to the final customer. We will offerfree resend service if the customer providesthe correct address. Still, the package was returned to the overseaswarehouse, or the courier companymade a mistake during the delivery. As returning productswould mean more expenses,we do not require our customersto return the productsto our warehouse.', style: 'tableCell',alignment: 'left',  colSpan: 10},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
  ],
  [
    {text: '3', style: 'tableCell'},
    {text: 'Pricing:Our initial quotation prices are based on the sales volume expectationas per the client\'s communication.However, if we can\'t get to the initialsales volumementioned previously,we will increase the price or stop cooperation. Prices are subjectto change due to fluctuationsin currency exchange,raw material costs, and other factors. However, users will be informed of such changes one week before the changesstart applying.', style: 'tableCell',alignment: 'left',  colSpan: 10},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
  ],
  [
    {text: '4', style: 'tableCell'},
    {text: 'Payment Methods: Payments can be made through Alibaba Trade Assurance, Payoneer, Transferwise, and Wire Transfers. Note: Paymentsmay be subjectto the following conditions: 1. Payments under $2000 via Alibaba,USD via ACH network and EUR via SEPA network, and wire transfers over $5000 are free of charge. 2. Wire transfers under $5000 are subjectto a $30 charge the customershall bear 3. Payments over $2000 via Alibabawill be subjectto a 1% charge the customershall bear.', style: 'tableCell',alignment: 'left',  colSpan: 10},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
  ],
  [
    {text: '5', style: 'tableCell'},
    {text: 'Payment structure: We require 100% paymentin advance, and we willstop fulfillmentif the customer\'s balance is negative.', style: 'tableCell',alignment: 'left',  colSpan: 10},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
  ],
  [
    {text: '6', style: 'tableCell'},
    {text: 'Product Details: During the quotation,the clientshould offer the full details of the product, ie. Particularfunctions, if the productis flammable, containsliquid, magnetic parts, etc. When the client receivesthe quotation, it is the client\'sresponsibility to confirm that the product on it is the product they are selling.', style: 'tableCell',alignment: 'left',  colSpan: 10},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
  ],
  [
    {text: '7', style: 'tableCell'},
    {text: 'VAT: The clientshould decide the amount of VAT that we declare to the shipping company,we can recommendthe amount, but the clientshould undertake all the risks of low declaration.', style: 'tableCell',alignment: 'left',  colSpan: 10},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
  ],
  [
    {text: '8', style: 'tableCell'},
    {text: 'MOQs: The MOQ for stock purchasesis 30 PCS, and the minimum account balance top-up amountis USD 100.', style: 'tableCell',alignment: 'left',  colSpan: 10},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
    {text: '', style: 'tableCell'},
  ],
]
// 底部固定格式 客户报价单
const tableFootKH = [
  [
    {text: '1', style: 'tableCell'},
    {text: 'This quotation is based on the basic packaging. If you change or upgrade the packaging,the cost needsto be updated.', style: 'tableCell',alignment: 'left',  colSpan: 16},
    ...createEmptyObjects(15)
  ],
  [
    {text: '2', style: 'tableCell'},
    {text: 'This quotation does not include remote area charges. Ordersin remote areas are subjectto additional charges.', style: 'tableCell',alignment: 'left',  colSpan: 16},
    ...createEmptyObjects(15)
  ],
  [
    {text: '3', style: 'tableCell'},
    {text: 'Bulk Delivery:3-4 days after payment of bulk. Price for 1 pc.', style: 'tableCell',alignment: 'left',  colSpan: 16},
    ...createEmptyObjects(15)
  ],
  [
    {text: '4', style: 'tableCell'},
    {text: 'The prices of transportin the quotation are based on the weight and dimensionsreceived from the factory and are subjectto changes.', style: 'tableCell',alignment: 'left',  colSpan: 16},
    ...createEmptyObjects(15)
  ],
  [
    {text: '5', style: 'tableCell'},
    {text: 'Address:No.1-39, Juyuan Road, JiangganDistrict, Hangzhou, PRC ,310020', style: 'tableCell',alignment: 'left',  colSpan: 16},
    ...createEmptyObjects(15)
  ],
  [
    {text: '6', style: 'tableCell'},
    {text: 'Some of the parcels may require the recipientsto pick them up.', style: 'tableCell',alignment: 'left',  colSpan: 16},
    ...createEmptyObjects(15)
  ],
  [
    {text: '7', style: 'tableCell'},
    {text: 'AccountNumber: 20000013039429/ Account Name: HONGKONGQITONG INTERNATIONALLIMITED / Bank Name: JP MORGANCHASE BANK, N.A.', style: 'tableCell',alignment: 'left',  colSpan: 16},
    ...createEmptyObjects(15)
  ],
  [
    {text: '8', style: 'tableCell'},
    {text: 'If the number of ordersfrom a single store is less than 5 on the same day, an additionalfee of $1 will be charged.', style: 'tableCell',alignment: 'left',  colSpan: 16},
    ...createEmptyObjects(15)
  ],
  [
    {text: '9', style: 'tableCell', color: '#FF3636'},
    {text: 'The declared price in the United States may change according to local customs policies. ', style: 'tableCell',alignment: 'left',  colSpan: 16, color: '#FF3636'},
    ...createEmptyObjects(15)
  ],

  [
    {text: 'Terms and Conditions', style: 'tableCell', bold: true, colSpan: 17, fillColor: '#FFEFAB'},
    ...createEmptyObjects(16)
  ],

  [
    {text: '1', style: 'tableCell'},
    {text: 'Shipping times: The shipping time marked on the quotation is an estimation based on our realshipping time for the past 30 days. There is no guarantee for the shipping time because unpredictablefactors can affect shipping times.', style: 'tableCell',alignment: 'left',  colSpan: 16},
    ...createEmptyObjects(15)
  ],
  [
    {text: '2', style: 'tableCell'},
    {text: 'Refunds, resends, and returns: We will offer a full refund or replacementif the products are badly damaged only if pictures or videosthat prove such damage are providedwithin three days after the product is delivered to the final customer. We will offerfree resend service if the customer providesthe correct address. Still, the package was returned to the overseaswarehouse, or the courier companymade a mistake during the delivery. As returning productswould mean more expenses,we do not require our customersto return the productsto our warehouse.', style: 'tableCell',alignment: 'left',  colSpan: 16},
    ...createEmptyObjects(15)
  ],
  [
    {text: '3', style: 'tableCell'},
    {text: 'Pricing:Our initial quotation prices are based on the sales volume expectationas per the client\'s communication.However, if we can\'t get to the initialsales volumementioned previously,we will increase the price or stop cooperation. Prices are subjectto change due to fluctuationsin currency exchange,raw material costs, and other factors. However, users will be informed of such changes one week before the changesstart applying.', style: 'tableCell',alignment: 'left',  colSpan: 16},
    ...createEmptyObjects(15)
  ],
  [
    {text: '4', style: 'tableCell'},
    {text: 'Payment Methods: Payments can be made through Alibaba Trade Assurance, Payoneer, Transferwise, and Wire Transfers. Note: Paymentsmay be subjectto the following conditions: 1. Payments under $2000 via Alibaba,USD via ACH network and EUR via SEPA network, and wire transfers over $5000 are free of charge. 2. Wire transfers under $5000 are subjectto a $30 charge the customershall bear 3. Payments over $2000 via Alibabawill be subjectto a 1% charge the customershall bear.', style: 'tableCell',alignment: 'left',  colSpan: 16},
    ...createEmptyObjects(15)
  ],
  [
    {text: '5', style: 'tableCell'},
    {text: 'Payment structure: We require 100% paymentin advance, and we willstop fulfillmentif the customer\'s balance is negative.', style: 'tableCell',alignment: 'left',  colSpan: 16},
    ...createEmptyObjects(15)
  ],
  [
    {text: '6', style: 'tableCell'},
    {text: 'Product Details: During the quotation,the clientshould offer the full details of the product, ie. Particularfunctions, if the productis flammable, containsliquid, magnetic parts, etc. When the client receivesthe quotation, it is the client\'sresponsibility to confirm that the product on it is the product they are selling.', style: 'tableCell',alignment: 'left',  colSpan: 16},
    ...createEmptyObjects(15)
  ],
  [
    {text: '7', style: 'tableCell'},
    {text: 'VAT: The clientshould decide the amount of VAT that we declare to the shipping company,we can recommendthe amount, but the clientshould undertake all the risks of low declaration.', style: 'tableCell',alignment: 'left',  colSpan: 16},
    ...createEmptyObjects(15)
  ],
  [
    {text: '8', style: 'tableCell'},
    {text: 'MOQs: The MOQ for stock purchasesis 30 PCS, and the minimum account balance top-up amountis USD 100.', style: 'tableCell',alignment: 'left',  colSpan: 16},
    ...createEmptyObjects(15)
  ],
]
// 头部基础信息
const headTbles = [

]
// 用户信息
const clinetInfo = [
  [
    {text: 'Client\'s name:', style: 'tableCell',colSpan: 5, alignment: 'left'},
    {text: ''},
    {text: ''},
    {text: ''},
    {text: ''},
    {text: 'Quotation validity period:', style: 'tableCell',colSpan: 6, alignment: 'left'},
    {text: ''},
    {text: ''},
    {text: ''},
    {text: ''},
    {text: ''},

  ],
  [
    {text: 'Please see the quotation belowas a reference, if you have any questions, please contact us', style: 'tableCell',alignment: 'left', colSpan: 5},
    {text: '', style: '',alignment: 'left'},
    {text: ''},
    {text: ''},
    {text: ''},
    {text: 'Salesperson:Sackod Diadié\n' +
        'E-mail:sackod@dropshipchinapro.com\n' +
        'LinkedIn:http://linkedin.com/in/ssacko75 Whatsapp:86 137 5820 9044', style: 'tableCell', colSpan: 6, alignment: 'left'},
    {text: ''},
    {text: '', style: 'tableCell',},
    {text: ''},
    {text: ''},
    {text: ''},

  ]
]
// 用户信息客户报价单固定格式
const clinetInfoKH = [
  [
    {text: 'Client\'s name:', style: 'tableCell', alignment: 'left', colSpan: 7},
    ...createEmptyObjects(6),
    {text: 'Quotation validity period:', style: 'tableCell',colSpan: 10, alignment: 'left'},
    ...createEmptyObjects(9)
  ],
  [
    {text: 'Please see the quotation belowas a reference, if you have any questions, please contact us', style: 'tableCell',alignment: 'left', colSpan: 7},
    ...createEmptyObjects(6),
    {text: 'Salesperson:Sackod Diadié\n' +
        'E-mail:sackod@dropshipchinapro.com\n' +
        'LinkedIn:http://linkedin.com/in/ssacko75 Whatsapp:86 137 5820 9044', style: 'tableCell', colSpan: 10, alignment: 'left'},
    ...createEmptyObjects(9),

  ]
]

// 获取当前时间 加七天
export function getDayTime() {
  // 获取当前日期
  const currentDate = new Date();
  let td = currentDate.toISOString().split('T')[0];

// 获取七天后的日期
  const sevenDaysLater = new Date();
  sevenDaysLater.setDate(currentDate.getDate() + 7);
  let td7 = sevenDaysLater.toISOString().split('T')[0];
 return `${td} - ${td7}`
}
// 生成指定个数的空对象
function createEmptyObjects(count) {
  let arr = [];
  for (let i = 0; i < count; i++) {
    arr.push({text: '', style: 'tableCell'});
  }
  return arr;
}
export function createEmptyObjectsOut(count) {
  let arr = [];
  for (let i = 0; i < count; i++) {
    arr.push({text: '', style: 'tableCell'});
  }
  return arr;
}

export function getTblist() {
  return tableData;
}
export function getTableFoot() {
  return tableFoot;
}
export function getTbHead() {
  return headTbles;
}
// 客户报价单底部
export function getTableFootKH() {
  return tableFootKH;
}
// 客户报价单信息
export function getClinetInfoKH() {
  return clinetInfoKH;
}

export function getClintInfo() {
  return clinetInfo;
}
