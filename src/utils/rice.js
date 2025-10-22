/**
 * 通用js方法封装处理
 * Copyright (c) 2021 rice
 */

const baseURL = process.env.VUE_APP_BASE_API

// 日期格式化
export function parseTime(time, pattern) {
	if (arguments.length === 0 || !time) {
		return null
	}
	const format = pattern || '{y}-{m}-{d} {h}:{i}:{s}'
	let date
	if (typeof time === 'object') {
		date = time
	} else {
		if ((typeof time === 'string') && (/^[0-9]+$/.test(time))) {
			time = parseInt(time)
		} else if (typeof time === 'string') {
			time = time.replace(new RegExp(/-/gm), '/');
		}
		if ((typeof time === 'number') && (time.toString().length === 10)) {
			time = time * 1000
		}
		date = new Date(time)
	}
	const formatObj = {
		y: date.getFullYear(),
		m: date.getMonth() + 1,
		d: date.getDate(),
		h: date.getHours(),
		i: date.getMinutes(),
		s: date.getSeconds(),
		a: date.getDay()
	}
	const time_str = format.replace(/{(y|m|d|h|i|s|a)+}/g, (result, key) => {
		let value = formatObj[key]
		// Note: getDay() returns 0 on Sunday
		if (key === 'a') { return ['日', '一', '二', '三', '四', '五', '六'][value] }
		if (result.length > 0 && value < 10) {
			value = '0' + value
		}
		return value || 0
	})
	return time_str
}

// 表单重置
export function resetForm(refName) {
	if (this.$refs[refName]) {
		this.$refs[refName].resetFields();
	}
}

// 添加日期范围
export function addDateRange(params, dateRange, propName) {
	var search = params;
	search.params = {};
	if (null != dateRange && '' != dateRange) {
		if (typeof(propName) === "undefined") {
			search.params["beginTime"] = dateRange[0];
			search.params["endTime"] = dateRange[1];
		} else {
			search.params["begin" + propName] = dateRange[0];
			search.params["end" + propName] = dateRange[1];
		}
	}
	return search;
}

// 回显数据字典
export function selectDictLabel(datas, value) {
	var actions = [];
	Object.keys(datas).some((key) => {
		if (datas[key].dictValue == ('' + value)) {
			actions.push(datas[key].dictLabel);
			return true;
		}
	})
	return actions.join('');
}

// 回显数据字典（字符串数组）
export function selectDictLabels(datas, value, separator) {
	var actions = [];
	var currentSeparator = undefined === separator ? "," : separator;
	var temp = value.split(currentSeparator);
	Object.keys(value.split(currentSeparator)).some((val) => {
		Object.keys(datas).some((key) => {
			if (datas[key].dictValue == ('' + temp[val])) {
				actions.push(datas[key].dictLabel + currentSeparator);
			}
		})
	})
	return actions.join('').substring(0, actions.join('').length - 1);
}

// 通用下载方法
export function download(fileName) {
	window.location.href = baseURL + "/common/download?fileName=" + encodeURI(fileName) + "&delete=" + true;
}
function jsonToQueryString(jsonObj) {
  const params = new URLSearchParams()
  for (const key in jsonObj) {
    if (jsonObj.hasOwnProperty(key)) {
      if(jsonObj[key]!=undefined){
        params.append(key, jsonObj[key])
      }
    }
  }
  const queryString = params.toString()
  return queryString;
}
export function downloadNew(apiUrl, ps) {
  var t = jsonToQueryString(ps)
	window.location.href = baseURL + apiUrl + '?' + t
}

// 导出文件
export function exportFile(data, fileName, mimeType) {
  const blob = new Blob([data], { type: mimeType })
  const a = document.createElement('a')
  const href = window.URL.createObjectURL(blob)
  a.href = href
  a.download = fileName
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  window.URL.revokeObjectURL(href)
}

// 排除对象某些属性不为空验证
export function checkRequiredFields(obj, excludeFields) {
  const keys = Object.keys(obj)
  const requiredKeys = keys.filter(key => !excludeFields.includes(key))
  const result = requiredKeys.some(key => {
    if (typeof obj[key] === 'string') {
      return obj[key] !== ''
    } else if (Array.isArray(obj[key])) {
      return obj[key].length > 0
    } else if (typeof obj[key] === 'number') {
      return true // 数字类型都算有效，即使值为0
    }
    else if (typeof obj[key] === 'boolean') {
      return true // 布尔类型都算有效
    }
    return false
  })
  return result
}

// 规范化查询参数
export function convertArraysToStrings(obj) {
  Object.keys(obj).forEach(key => {
    if (Array.isArray(obj[key])) {
      obj[key] = obj[key].length > 0 ? obj[key].join(',') : ''
      // obj[key] = obj[key].join(',')
    }
  })
}

// 格式化日期
export function updateDateRange(obj,startDateKey, endDateKey) {
  if (!this.dateRange || this.dateRange.length === 0) {
    obj[startDateKey] = ''
    obj[endDateKey] = ''
  } else {
    obj[startDateKey] = this.dateRange[0]
    obj[endDateKey] = this.dateRange[1]
  }
}

// 字符串格式化(%s )
export function sprintf(str) {
	var args = arguments, flag = true, i = 1;
	str = str.replace(/%s/g, function () {
		var arg = args[i++];
		if (typeof arg === 'undefined') {
			flag = false;
			return '';
		}
		return arg;
	});
	return flag ? str : '';
}

// 转换字符串，undefined,null等转化为""
export function praseStrEmpty(str) {
	if (!str || str == "undefined" || str == "null") {
		return "";
	}
	return str;
}

/**
 * 构造树型结构数据
 * @param {*} data 数据源
 * @param {*} id id字段 默认 'id'
 * @param {*} parentId 父节点字段 默认 'parentId'
 * @param {*} children 孩子节点字段 默认 'children'
 * @param {*} rootId 根Id 默认 0
 */
export function handleTree(data, id, parentId, children, rootId) {
	id = id || 'id'
	parentId = parentId || 'parentId'
	children = children || 'children'
	rootId = rootId || Math.min.apply(Math, data.map(item => { return item[parentId] })) || "0"
	//对源数据深度克隆
	const cloneData = JSON.parse(JSON.stringify(data))
	//循环所有项
	const treeData = cloneData.filter(father => {
		let branchArr = cloneData.filter(child => {
			//返回每一项的子级数组
			return father[id] === child[parentId]
		});
		branchArr.length > 0 ? father.children = branchArr : '';
		//返回第一层
		return father[parentId] === rootId;
	});
	return treeData != '' ? treeData : data;
}
/**
 * 回显数据字典
 * val: 字典值;
 * list: 字典列表;
 * cals: 自定义cod;
 * cals2: 自定义字符串key
 *
 */
export function getDictLabel(val, list, cals, cals2, isArray) {
  let str = ''
  if (list && list.length > 0 && !cals && !cals2) {
    list.forEach(e => {
      if (e.dictValue == val) {
        str = e.dictLabel
      }
    })
  }
  if (list && list.length > 0 && cals && cals2) {
    if(!isArray){
      list.forEach(e => {
        if (eval('e.' + cals) == val) {
          str = eval('e.' + cals2)
        }
      })
    }else {
      for(let i = 0; i < list.length; i++){
        let m = list[i];
        for(let j = 0; j < val.length; j++){
          let n = val[j];
          if (eval('m.' + cals) == n) {
            str += eval('m.' + cals2 ) + ' ';
          }
        }
      }
    }
  }
  return str
}
/**
 * 判断当前对象是否为空值的初始状态
 * queryParams: 查询参数
 * outParams: 需要排除的参数
 * **/
export function isQueryParamEmpty(queryParams, outParams) {
  let  newParams = {}
  if(!outParams || outParams.length === 0){
    newParams = queryParams;
  }else {
    outParams.forEach(e=>{
      delete queryParams[e];
    })
    newParams = queryParams
  }
  for (const key in newParams) {
    const value = newParams[key];
    // 检查是否为 null 或 undefined
    if (value === null || typeof value === "undefined") {
      continue;
    }
    // 检查是否为空字符串
    if (typeof value === "string" && value.trim() === "") {
      continue;
    }
    // 检查是否为空数组
    if (Array.isArray(value) && value.length === 0) {
      continue;
    }
    // 检查是否为空对象
    if (value instanceof Object && Object.keys(value).length === 0) {
      continue;
    }
    // 如果以上条件都不满足，说明存在非空值
    return false;
  }
  // 如果所有值都满足空状态条件
  return true;
}

// 增加自定义的toFiexd方法, 解决精度问题
if (!Number.prototype.myToFixed) {
  Number.prototype.myToFixed = function (n) {
    if (typeof n !== 'number' || n < 0) n = 0;
    let num = Number(this);
    if (isNaN(num)) return 'NaN';
    let factor = Math.pow(10, n);
    let result = Math.round(num * factor) / factor;
    return result.toFixed(n);
  }
}
