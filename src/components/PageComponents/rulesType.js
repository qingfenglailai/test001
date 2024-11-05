// 校验规则
export const rulesList = {
  empty: { required: true, message: '不能为空', trigger: ['blur'] }, // 不能为空

  sidesEmpty: { required: true, pattern: /([^\s]+)/, message: '不能为空', trigger: ['blur'] }, // 前后去空格（不能为空）

  // numberGreter:{required:true,pattern:/^[0-9]+(\.\d+)?$/,message:'aaa',trigger:['blur']}, //大于0的正整数
  numberGreter:{required:true,pattern: /^[1-9]\d*$/,message:'输入值不能小于1',trigger:['blur']}, //大于0的正整数

  number: { pattern: /^-?\d+\.?\d*$/, message: '请输入正确的数字', trigger: ['blur'] }, // 只能输入数字

  email: { pattern: /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/, message: '请输入正确的邮箱地址', trigger: ['blur', 'change'] }, // 邮箱

  phone: { pattern: /^1[3|4|5|6|7|8|9][0-9]\d{8}$/, message: '手机号格式不正确', trigger: ['blur'] }, // 手机号

  iden: { pattern: /^\d{6}((((((19|20)\d{2})(0[13-9]|1[012])(0[1-9]|[12]\d|30))|(((19|20)\d{2})(0[13578]|1[02])31)|((19|20)\d{2})02(0[1-9]|1\d|2[0-8])|((((19|20)([13579][26]|[2468][048]|0[48]))|(2000))0229))\d{3})|((((\d{2})(0[13-9]|1[012])(0[1-9]|[12]\d|30))|((\d{2})(0[13578]|1[02])31)|((\d{2})02(0[1-9]|1\d|2[0-8]))|(([13579][26]|[2468][048]|0[048])0229))\d{2}))(\d|X|x)$/,
    message: '身份证号码有误', trigger: ['blur'] },

  cellPhone: { pattern: /^(?:(?:\d{3}-)?\d{8}|^(?:\d{4}-)?\d{7,8})(?:-\d+)?$/, message: '电话号码有误', trigger: 'blur' }
}

export const rulesType = {
  numberGreter:[rulesList.numberGreter],
  int: [rulesList.number], // 数字类型
  string: [], // 普通字符串
  phone: [rulesList.phone],
  cellPhone: [rulesList.cellPhone],
  iden: [rulesList.iden],
  email: [rulesList.email]
}

