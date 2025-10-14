// 通用去重工具函数

class ArrayUniqueUtilsFun {
  // 基于单个属性去重
  static byProperty(arr, property) {
    const seen = new Set();
    return arr.filter(item => {
      const value = item[property];
      if (seen.has(value)) {
        return false;
      }
      seen.add(value);
      return true;
    });
  }

  // 基于多个属性去重
  static byMultipleProperties(arr, properties) {
    const seen = new Set();
    return arr.filter(item => {
      const key = properties.map(prop => item[prop]).join('|');
      if (seen.has(key)) {
        return false;
      }
      seen.add(key);
      return true;
    });
  }

  // 基于自定义比较函数去重
  static byComparator(arr, comparator) {
    return arr.filter((item, index, self) =>
      index === self.findIndex(t => comparator(t, item))
    );
  }

  // 基于完整对象去重
  static byFullObject(arr) {
    const seen = new Set();
    return arr.filter(item => {
      const key = JSON.stringify(item);
      if (seen.has(key)) {
        return false;
      }
      seen.add(key);
      return true;
    });
  }

  // 保留最新的记录
  static keepLatest(arr, property, timeProperty = 'timestamp') {
    const map = new Map();
    arr.forEach(item => {
      const key = item[property];
      if (!map.has(key) || item[timeProperty] > map.get(key)[timeProperty]) {
        map.set(key, item);
      }
    });
    return Array.from(map.values());
  }
}


const ArrayUniqueUtils = ArrayUniqueUtilsFun;

export default ArrayUniqueUtils;


/*** 使用示例 ***/
// // 基于 id 去重
// const uniqueById = utils.byProperty(users, 'id');
// // 基于多个属性去重
// const uniqueByMultiple = utils.byMultipleProperties(products, ['id', 'name']);
// // 基于自定义比较函数去重
// const uniqueByCustom = utils.byComparator(users, (a, b) => a.id === b.id && a.name === b.name);
