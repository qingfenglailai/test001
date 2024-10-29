// 输入规则
export const rulesList = {
  number:  /[^0-9]/gi,       //正整数
  numberGreter:/[^0-9]/gi, //大于0的正整数
  quotNumber:  /[^+-0-9]/gi, //带正负号
  pointNumber:  /[^0-9]/gi,  //带小数点
  cellPhone:/[^0-9-]/gi,        //电话号码 带 -
  phone: /[^0-9]/gi,       //正整数
  iden:/[^0-9xX]/g,         //身份证号
  english:/[^a-z]/gi,         //英文
  numEng:/[^0-9a-z]/gi,   //字符和数字
  email:/[^0-9a-z@.]/gi
}




export const rulesInputType = {
  numberGreter:[rulesList.numberGreter],
  number: [rulesList.number], // 正整数
  phone: [rulesList.phone], // 正整数
  quotNumber: [rulesList.quotNumber], // 带正负号
  pointNumber: [rulesList.pointNumber], // 带小数点
  cellPhone: [rulesList.cellPhone], // 电话号码
  iden: [rulesList.iden], // 身份证号
  english:[rulesList.english],
  numEng:[rulesList.numEng],  //字符和数字

  email: [rulesList.email]

}

