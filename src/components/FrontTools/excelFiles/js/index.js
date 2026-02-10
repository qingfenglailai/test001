
export function BDCodeObj(){
  return  [
    {bd: 'Dalal Ounnabi', salesperson: 'Dalal Ounnabi',  email:'dalal@dropshipchinapro.com', whatsAPP: '+8619032285295', code: '1'},
    {bd: 'Jessa', salesperson: 'Jessa',  email:'jessa@dropshipchinapro.com', whatsAPP: '+8618958104178', code: '2'},
    {bd: 'Karstein', salesperson: 'Karstein',  email:'karstein@dropshipchinapro.com', whatsAPP: '+639171221202', code: '3'},
    {bd: 'Sackod', salesperson: 'Sackod ',  email:'sackod@dropshipchinapro.com', whatsAPP: '+8613758209044', code: '4'},
    {bd: 'Luca', salesperson: 'Luca',  email:'Luca@dropshipchinapro.com', whatsAPP: '+8619032286317', code: '5'},
  ]
}

// 货币
export function currencySymbolObj(){
  return {
      // 主要国际货币
      "USD": "$",      // 美元 - United States Dollar
      "EUR": "€",      // 欧元 - Euro
      "GBP": "£",      // 英镑 - British Pound
      "JPY": "¥",      // 日元 - Japanese Yen
      "CNY": "¥",      // 人民币 - Chinese Yuan
      "HKD": "$",      // 港币 - Hong Kong Dollar

      // 其他美元符号货币
      "CAD": "$",      // 加元 - Canadian Dollar
      "AUD": "$",      // 澳元 - Australian Dollar
      "NZD": "$",      // 新西兰元 - New Zealand Dollar
      "SGD": "$",      // 新加坡元 - Singapore Dollar
      "MXN": "$",      // 墨西哥比索 - Mexican Peso

      // 北欧货币
      "CHF": "CHF",    // 瑞士法郎 - Swiss Franc
      "SEK": "kr",     // 瑞典克朗 - Swedish Krona
      "DKK": "kr",     // 丹麦克朗 - Danish Krone
      "NOK": "kr",     // 挪威克朗 - Norwegian Krone
      "ISK": "kr",     // 冰岛克朗 - Icelandic Krona

      // 新兴市场货币
      "BRL": "R$",     // 巴西雷亚尔 - Brazilian Real
      "INR": "₹",      // 印度卢比 - Indian Rupee
      "RUB": "₽",      // 俄罗斯卢布 - Russian Ruble
      "ZAR": "R",      // 南非兰特 - South African Rand

      // 亚洲货币
      "KRW": "₩",      // 韩元 - South Korean Won
      "THB": "฿",      // 泰铢 - Thai Baht
      "MYR": "RM",     // 马来西亚林吉特 - Malaysian Ringgit
      "IDR": "Rp",     // 印尼盾 - Indonesian Rupiah
      "PHP": "₱",      // 菲律宾比索 - Philippine Peso
      "VND": "₫",      // 越南盾 - Vietnamese Dong
      "TWD": "NT$",    // 新台币 - New Taiwan Dollar

      // 中东/非洲货币
      "AED": "د.إ",    // 阿联酋迪拉姆 - UAE Dirham
      "SAR": "﷼",      // 沙特里亚尔 - Saudi Riyal
      "TRY": "₺",      // 土耳其里拉 - Turkish Lira
      "EGP": "£",      // 埃及镑 - Egyptian Pound
      "ILS": "₪",      // 以色列新谢克尔 - Israeli Shekel

      // 其他欧洲货币
      "PLN": "zł",     // 波兰兹罗提 - Polish Zloty
      "CZK": "Kč",     // 捷克克朗 - Czech Koruna
      "HUF": "Ft",     // 匈牙利福林 - Hungarian Forint
      "RON": "lei",    // 罗马尼亚列伊 - Romanian Leu

      // 大洋洲/其他
      "FJD": "$",      // 斐济元 - Fijian Dollar
      "PGK": "K",      // 巴布亚新几内亚基那 - Papua New Guinean Kina

      // 加密货币
      "BTC": "₿",      // 比特币 - Bitcoin
      "ETH": "Ξ",      // 以太坊 - Ethereum
  }
}
// 货币下拉
export function currencySymbolOption(){
  return  [
    {label: '美元 (USD - $)', value: 'USD'},
    {label: '欧元 (EUR - €)', value: 'EUR'},
    {label: '英镑 (GBP - £)', value: 'GBP'},
    {label: '日元 (JPY - ¥)', value: 'JPY'},
    {label: '人民币 (CNY - ¥)', value: 'CNY'},
    {label: '澳大利亚元 (AUD - $)', value: 'AUD'},
    {label: '加拿大元 (CAD - $)', value: 'CAD'},
  ]
}
