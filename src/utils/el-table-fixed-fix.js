/**
 * Element UI Table 固定列层级修复工具
 * 解决滑动表格时固定列内容穿透问题
 * 
 * 使用方法：在 main.js 中引入并自动修复
 */

/**
 * 修复表格固定列的 z-index
 * @param {Element} tableEl - 表格 DOM 元素
 */
export function fixTableZIndex(tableEl) {
  if (!tableEl) return;

  // 查找所有固定列容器
  const fixedLeft = tableEl.querySelector('.el-table__fixed');
  const fixedRight = tableEl.querySelector('.el-table__fixed-right');
  
  // 设置固定列容器的 z-index
  if (fixedLeft) {
    fixedLeft.style.zIndex = '3';
    fixedLeft.style.backgroundColor = '#fff';
    
    // 为表头单元格添加背景色
    const headerCells = fixedLeft.querySelectorAll('.el-table__header .el-table__cell');
    headerCells.forEach(cell => {
      if (!cell.style.backgroundColor) {
        cell.style.backgroundColor = '#F8F8F9';
      }
    });
    
    // 为表体单元格添加背景色
    const bodyCells = fixedLeft.querySelectorAll('.el-table__body .el-table__cell');
    bodyCells.forEach(cell => {
      if (!cell.style.backgroundColor) {
        cell.style.backgroundColor = '#fff';
      }
    });
  }
  
  if (fixedRight) {
    fixedRight.style.zIndex = '3';
    fixedRight.style.backgroundColor = '#fff';
    
    // 为表头单元格添加背景色
    const headerCells = fixedRight.querySelectorAll('.el-table__header .el-table__cell');
    headerCells.forEach(cell => {
      if (!cell.style.backgroundColor) {
        cell.style.backgroundColor = '#F8F8F9';
      }
    });
    
    // 为表体单元格添加背景色
    const bodyCells = fixedRight.querySelectorAll('.el-table__body .el-table__cell');
    bodyCells.forEach(cell => {
      if (!cell.style.backgroundColor) {
        cell.style.backgroundColor = '#fff';
      }
    });
  }

  // 降低主体内容的 z-index
  const bodyWrapper = tableEl.querySelector('.el-table__body-wrapper');
  if (bodyWrapper) {
    bodyWrapper.style.zIndex = '1';
  }
}

/**
 * 监听表格渲染，自动修复
 * @param {Element} tableEl - 表格 DOM 元素
 */
export function watchTableRender(tableEl) {
  if (!tableEl) return;

  // 初始修复
  fixTableZIndex(tableEl);

  // 使用 MutationObserver 监听 DOM 变化
  const observer = new MutationObserver(() => {
    fixTableZIndex(tableEl);
  });

  observer.observe(tableEl, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['class', 'style']
  });

  return observer;
}

/**
 * Vue 插件：自动修复所有 el-table
 */
export default {
  install(Vue) {
    // 全局混入
    Vue.mixin({
      mounted() {
        this.$nextTick(() => {
          // 查找当前组件中的所有表格
          const tables = this.$el.querySelectorAll && this.$el.querySelectorAll('.el-table');
          
          if (tables && tables.length > 0) {
            tables.forEach(table => {
              fixTableZIndex(table);
              
              // 监听表格数据更新
              const tableComponent = this.$children.find(
                child => child.$options._componentTag === 'el-table'
              );
              
              if (tableComponent) {
                // 在表格数据更新后重新修复
                const originalDoLayout = tableComponent.doLayout;
                tableComponent.doLayout = function(...args) {
                  const result = originalDoLayout.apply(this, args);
                  setTimeout(() => {
                    fixTableZIndex(table);
                  }, 0);
                  return result;
                };
              }
            });
          }
        });
      }
    });

    // 添加全局方法
    Vue.prototype.$fixTableZIndex = fixTableZIndex;
  }
};
