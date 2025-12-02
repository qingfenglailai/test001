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


/**
 * 比较数组修改前后的变化，识别新增和删除的项（支持对象数组和基本类型数组）
 * @param {Array} oldArray - 修改前的数组
 * @param {Array} newArray - 修改后的数组
 * @param {String|Function} compareKey - 用于比较的唯一标识键名或比较函数（可选）
 * @returns {Object} 返回包含新增和删除的对象 { added: [], removed: [] }
 * 
 * @example
 * // 基本类型数组比较
 * const oldArr = ['a', 'b', 'c']
 * const newArr = ['b', 'c', 'd']
 * const result = compareArrayChanges(oldArr, newArr)
 * // result: { added: ['d'], removed: ['a'] }
 * 
 * @example
 * // 对象数组比较（使用键名）
 * const oldArr = [{ id: 1, name: 'A' }, { id: 2, name: 'B' }]
 * const newArr = [{ id: 2, name: 'B' }, { id: 3, name: 'C' }]
 * const result = compareArrayChanges(oldArr, newArr, 'id')
 * // result: { added: [{ id: 3, name: 'C' }], removed: [{ id: 1, name: 'A' }] }
 * 
 * @example
 * // 对象数组比较（使用比较函数）
 * const compareFunc = (item) => item.id
 * const result = compareArrayChanges(oldArr, newArr, compareFunc)
 * 
 * @example
 * // 对象数组深度比较（不提供compareKey）
 * const oldArr = [{ name: 'A' }, { name: 'B' }]
 * const newArr = [{ name: 'B' }, { name: 'C' }]
 * const result = compareArrayChanges(oldArr, newArr)
 * // result: { added: [{ name: 'C' }], removed: [{ name: 'A' }] }
 */
export function compareArrayChanges(oldArray, newArray, compareKey) {
  // 参数验证
  if (!Array.isArray(oldArray) || !Array.isArray(newArray)) {
    console.error('compareArrayChanges: 参数必须是数组');
    return { added: [], removed: [] };
  }

  // 如果数组为空，直接返回结果
  if (oldArray.length === 0 && newArray.length === 0) {
    return { added: [], removed: [] };
  }
  if (oldArray.length === 0) {
    return { added: [...newArray], removed: [] };
  }
  if (newArray.length === 0) {
    return { added: [], removed: [...oldArray] };
  }

  // 判断数组元素类型
  const isObjectArray = typeof oldArray[0] === 'object' && oldArray[0] !== null;
  const isPrimitiveArray = !isObjectArray;

  // 确定比较函数
  let getCompareValue;
  
  if (isPrimitiveArray) {
    // 基本类型数组（字符串、数字等），直接使用值本身
    getCompareValue = (item) => item;
  } else {
    // 对象数组
    if (typeof compareKey === 'function') {
      getCompareValue = compareKey;
    } else if (typeof compareKey === 'string') {
      getCompareValue = (item) => item[compareKey];
    } else {
      // 如果没有提供compareKey，则使用JSON.stringify进行深度比较
      getCompareValue = (item) => JSON.stringify(item);
    }
  }

  // 创建旧数组的值集合，用于快速查找
  const oldValuesSet = new Set();
  const oldValuesMap = new Map(); // 用于存储原始对象
  
  oldArray.forEach((item) => {
    const value = getCompareValue(item);
    oldValuesSet.add(value);
    // 对于基本类型，直接存储值；对于对象，存储引用
    if (!oldValuesMap.has(value)) {
      oldValuesMap.set(value, []);
    }
    oldValuesMap.get(value).push(item);
  });

  // 创建新数组的值集合
  const newValuesSet = new Set();
  const newValuesMap = new Map();
  
  newArray.forEach((item) => {
    const value = getCompareValue(item);
    newValuesSet.add(value);
    if (!newValuesMap.has(value)) {
      newValuesMap.set(value, []);
    }
    newValuesMap.get(value).push(item);
  });

  // 找出新增的项（在新数组中存在，但在旧数组中不存在）
  const added = [];
  newArray.forEach((item) => {
    const value = getCompareValue(item);
    if (!oldValuesSet.has(value)) {
      added.push(item);
    }
  });

  // 找出删除的项（在旧数组中存在，但在新数组中不存在）
  const removed = [];
  oldArray.forEach((item) => {
    const value = getCompareValue(item);
    if (!newValuesSet.has(value)) {
      removed.push(item);
    }
  });

  return {
    added,   // 新增的项
    removed  // 删除的项
  };
}

/**
 * 比较数组修改前后的详细变化，包含新增、删除和修改（支持对象数组和基本类型数组）
 * @param {Array} oldArray - 修改前的数组
 * @param {Array} newArray - 修改后的数组
 * @param {String|Function} compareKey - 用于比较的唯一标识键名或比较函数
 * @returns {Object} 返回包含新增、删除和修改的对象 { added: [], removed: [], modified: [], unchanged: [] }
 * 
 * @example
 * // 基本类型数组
 * const result = compareArrayChangesDetail(['a', 'b'], ['b', 'c'])
 * // result: { added: ['c'], removed: ['a'], modified: [], unchanged: ['b'] }
 * 
 * @example
 * // 对象数组
 * const oldArr = [{ id: 1, name: 'A' }, { id: 2, name: 'B' }]
 * const newArr = [{ id: 1, name: 'A-modified' }, { id: 3, name: 'C' }]
 * const result = compareArrayChangesDetail(oldArr, newArr, 'id')
 * // result: { 
 * //   added: [{ id: 3, name: 'C' }], 
 * //   removed: [{ id: 2, name: 'B' }],
 * //   modified: [{ old: { id: 1, name: 'A' }, new: { id: 1, name: 'A-modified' } }],
 * //   unchanged: []
 * // }
 */
export function compareArrayChangesDetail(oldArray, newArray, compareKey) {
  // 参数验证
  if (!Array.isArray(oldArray) || !Array.isArray(newArray)) {
    console.error('compareArrayChangesDetail: 参数必须是数组');
    return { added: [], removed: [], modified: [], unchanged: [] };
  }

  // 如果数组为空
  if (oldArray.length === 0 && newArray.length === 0) {
    return { added: [], removed: [], modified: [], unchanged: [] };
  }
  if (oldArray.length === 0) {
    return { added: [...newArray], removed: [], modified: [], unchanged: [] };
  }
  if (newArray.length === 0) {
    return { added: [], removed: [...oldArray], modified: [], unchanged: [] };
  }

  // 判断数组元素类型
  const isObjectArray = typeof oldArray[0] === 'object' && oldArray[0] !== null;
  const isPrimitiveArray = !isObjectArray;

  // 确定比较函数
  let getCompareValue;
  
  if (isPrimitiveArray) {
    // 基本类型数组，直接使用值本身
    getCompareValue = (item) => item;
  } else {
    // 对象数组
    if (typeof compareKey === 'function') {
      getCompareValue = compareKey;
    } else if (typeof compareKey === 'string') {
      getCompareValue = (item) => item[compareKey];
    } else {
      console.error('compareArrayChangesDetail: 对象数组必须提供compareKey');
      return { added: [], removed: [], modified: [], unchanged: [] };
    }
  }

  // 创建旧数组的映射
  const oldMap = new Map();
  oldArray.forEach((item) => {
    const key = getCompareValue(item);
    oldMap.set(key, item);
  });

  // 创建新数组的映射
  const newMap = new Map();
  newArray.forEach((item) => {
    const key = getCompareValue(item);
    newMap.set(key, item);
  });

  const added = [];
  const removed = [];
  const modified = [];
  const unchanged = [];

  // 找出新增和修改的项
  newArray.forEach((newItem) => {
    const key = getCompareValue(newItem);
    const oldItem = oldMap.get(key);
    
    if (!oldItem) {
      // 新增的项
      added.push(newItem);
    } else {
      // 检查是否修改
      if (isPrimitiveArray) {
        // 基本类型，值相同即未修改
        unchanged.push(newItem);
      } else {
        // 对象类型，深度比较
        if (JSON.stringify(oldItem) !== JSON.stringify(newItem)) {
          modified.push({
            old: oldItem,
            new: newItem
          });
        } else {
          unchanged.push(newItem);
        }
      }
    }
  });

  // 找出删除的项
  oldArray.forEach((oldItem) => {
    const key = getCompareValue(oldItem);
    if (!newMap.has(key)) {
      removed.push(oldItem);
    }
  });

  return {
    added,     // 新增的项
    removed,   // 删除的项
    modified,  // 修改的项 { old: 旧值, new: 新值 }（仅对象数组有效）
    unchanged  // 未修改的项
  };
}