/**
 * 金额格式化工具函数
 * 将数字格式化为标准的金额展示方式（用逗号分割）
 */

/**
 * 格式化金额
 * @param {Number|String} amount - 金额数字
 * @param {Number} decimals - 保留小数位数，默认2位
 * @param {String} decimalSeparator - 小数点分隔符，默认'.'
 * @param {String} thousandsSeparator - 千位分隔符，默认','
 * @param {String} prefix - 前缀符号，默认''
 * @param {String} suffix - 后缀符号，默认''
 * @returns {String} 格式化后的金额字符串
 */
export function formatMoney(
  amount,
  decimals = 2,
  decimalSeparator = '.',
  thousandsSeparator = ',',
  prefix = '',
  suffix = ''
) {
  try {
    // 处理空值、null、undefined
    if (amount === null || amount === undefined || amount === '') {
      return '0.00'
    }

    // 转换为数字
    const num = parseFloat(amount)

    // 检查是否为有效数字
    if (isNaN(num)) {
      return '0.00'
    }

    // 处理负数
    const isNegative = num < 0
    const absNum = Math.abs(num)

    // 保留指定小数位数
    const fixedNum = absNum.toFixed(decimals);

    // 分离整数部分和小数部分
    const parts = fixedNum.split('.')
    const integerPart = parts[0]
    const decimalPart = parts[1]

    // 给整数部分添加千位分隔符
    const formattedInteger = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, thousandsSeparator)

    // 组合结果
    let result = formattedInteger
    if (decimals > 0 && decimalPart) {
      result += decimalSeparator + decimalPart
    }

    // 添加负号
    if (isNegative) {
      result = '-' + result
    }

    // 添加前缀和后缀
    return prefix + result + suffix

  } catch (error) {
    console.error('金额格式化错误:', error)
    return '0.00'
  }
}

/**
 * 格式化纯数字
 * @param {Number|String} amount - 数字
 * @param {Number} decimals - 保留小数位数，默认2位
 * @returns {String} 格式化后的字符串
 */
export function formatNumbers(amount, decimals = 0) {
  return formatMoney(amount, decimals, '.', ',', '', '')
}


/**
 * 格式化人民币
 * @param {Number|String} amount - 金额数字
 * @param {Number} decimals - 保留小数位数，默认2位
 * @returns {String} 格式化后的人民币字符串
 */
export function formatRMB(amount, decimals = 2) {
  return formatMoney(amount, decimals, '.', ',', '¥', '')
}

/**
 * 格式化美元
 * @param {Number|String} amount - 金额数字
 * @param {Number} decimals - 保留小数位数，默认2位
 * @returns {String} 格式化后的美元字符串
 */
export function formatUSD(amount, decimals = 2) {
  return formatMoney(amount, decimals, '.', ',', '$', '')
}

/**
 * 格式化欧元
 * @param {Number|String} amount - 金额数字
 * @param {Number} decimals - 保留小数位数，默认2位
 * @returns {String} 格式化后的欧元字符串
 */
export function formatEUR(amount, decimals = 2) {
  return formatMoney(amount, decimals, '.', ',', '€', '')
}

/**
 * 简化版金额格式化（只添加千位分隔符）
 * @param {Number|String} amount - 金额数字
 * @returns {String} 格式化后的金额字符串
 */
export function addThousandsSeparator(amount) {
  return formatMoney(amount, 2, '.', ',', '', '')
}

/**
 * 格式化金额（不显示小数）
 * @param {Number|String} amount - 金额数字
 * @returns {String} 格式化后的整数金额字符串
 */
export function formatMoneyInteger(amount) {
  return formatMoney(amount, 0, '.', ',', '', '')
}

/**
 * 智能格式化金额（小数为0时不显示小数部分）
 * @param {Number|String} amount - 金额数字
 * @param {Number} maxDecimals - 最大小数位数，默认2位
 * @returns {String} 格式化后的金额字符串
 */
export function formatMoneyIntelligent(amount, maxDecimals = 2) {
  try {
    const num = parseFloat(amount)
    if (isNaN(num)) return '0'

    // 检查是否为整数
    if (num % 1 === 0) {
      return formatMoney(num, 0, '.', ',', '', '')
    }

    // 动态确定小数位数
    const decimalPart = num.toString().split('.')[1]
    const actualDecimals = decimalPart ? Math.min(decimalPart.length, maxDecimals) : 0

    return formatMoney(num, actualDecimals, '.', ',', '', '')
  } catch (error) {
    return '0'
  }
}


// Vue 过滤器版本（用于模板中）
export const moneyFilters = {
  // 基础金额格式化
  money: formatMoney,
  // 人民币格式化
  rmb: formatRMB,
  // 美元格式化
  usd: formatUSD,
  // 欧元格式化
  eur: formatEUR,
  // 只添加千位分隔符
  thousands: addThousandsSeparator,
  // 整数金额格式化
  moneyInt: formatMoneyInteger,
  // 智能金额格式化
  moneyAuto: formatMoneyIntelligent,
  // 数字格式化
  numbers: formatNumbers

}

export default {
  formatMoney,
  formatRMB,
  formatUSD,
  formatEUR,
  addThousandsSeparator,
  formatMoneyInteger,
  formatMoneyIntelligent,
  moneyFilters
}
