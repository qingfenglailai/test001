<!--performance 勾选店铺-->
<template>
  <el-dialog
    title="选择店铺"
    :visible.sync="dialogVisible"
    width="800px"
    append-to-body
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    custom-class="store-selector-dialog"
    @close="handleClose"
  >
    <!-- 已选择的店铺标签 -->
    <div class="selected-stores" v-if="selectedStores.length > 0">
      <el-tag
        v-for="store in selectedStores"
        :key="store.id"
        closable
        effect="light"
        class="tag-item"
        size="medium"
        @close="removeStore(store)"
      >
        {{ store.codeName }}
      </el-tag>
    </div>

    <!-- 搜索框 -->
    <div class="search-section">
      <el-input
        v-model="searchKeyword"
        placeholder="请输入店铺名称"
        prefix-icon="el-icon-search"
        clearable
        size="medium"
        class="search-input"
        @input="handleSearch"
      />
    </div>

    <!-- 店铺列表 -->
    <div class="store-list-container" v-loading="isloading">
      <div class="store-list-header">
        <div class="header-left">
          <span class="header-text">选择店铺</span>
          <el-checkbox
            v-model="selectAll"
            :indeterminate="isIndeterminate"
            :disabled="availableStores.length === 0"
            @change="handleSelectAllChange"
            class="select-all-checkbox"
          >
            全选
          </el-checkbox>
        </div>
        <span class="store-count">共 {{ filteredStores.length }} 个店铺</span>
      </div>

      <div class="store-list" v-loading="loading">
        <!-- 使用 Element UI 的 Checkbox Group -->
        <el-checkbox-group
          v-model="selectedStoreIds"
          @change="handleCheckboxChange"
          class="store-checkbox-group"
        >
          <div
            v-for="store in filteredStores"
            :key="store.id"
            class="store-item"
            :class="{
              'selected': isSelected(store),
              'disabled': !store.performanceEnable
            }"
          >
            <el-checkbox
              :label="store.id"
              :disabled="!store.performanceEnable"
              class="store-checkbox"
            >
              <div class="store-info">
                <div class="store-name">{{ store.codeName }}</div>
              </div>
            </el-checkbox>
          </div>
        </el-checkbox-group>

        <!-- 空状态 -->
        <div class="empty-state" v-if="filteredStores.length === 0 && !loading">
          <i class="el-icon-search"></i>
          <p>未找到相关店铺</p>
        </div>
      </div>
    </div>

    <!-- 底部按钮 -->
    <div slot="footer" class="dialog-footer">
      <div class="footer-info">
        <span v-if="selectedStores.length > 0">
          已选择 <strong>{{ selectedStores.length }}</strong> 个店铺
        </span>
      </div>
      <div class="footer-buttons">
        <el-button @click="handleCancel" size="medium">取消</el-button>
        <el-button
          type="primary"
          @click="handleConfirm"
          size="medium"

        >
          确定
        </el-button>
      </div>
    </div>
  </el-dialog>
</template>

<script>
import {getShopListApiByCus, updatePerformanceApi } from "@/api/billManage/performance.js";

export default {
  name: 'StoreSelector',
  props: {
    visible: {
      type: Boolean,
      default: false
    },
    cusId:{
      type: String,
      default: ''
    },
    // 已选中的店铺列表
    value: {
      type: Array,
      default: () => []
    },
    // 是否多选
    multiple: {
      type: Boolean,
      default: true
    },
    // 最大选择数量
    maxSelect: {
      type: Number,
      default: 10000
    },
    // 当前行对象
    rowItemInfo: {
      type: Object,
      default: null
    },
  },
  data() {
    return {
      isloading: false,
      dialogVisible: false,
      searchKeyword: '',
      loading: false,
      selectedStores: [],
      selectedStoreIds: [], // 用于 checkbox-group 的 v-model
      // 店铺数据
      storeList: [],
      // 全选相关
      selectAll: false,
      isIndeterminate: false
    }
  },
  computed: {
    filteredStores() {
      if (!this.searchKeyword) {
        return this.storeList
      }
      return this.storeList.filter(store =>
        store.codeName.toLowerCase().includes(this.searchKeyword.toLowerCase())
      )
    },
    // 可选择的店铺（排除禁用的）
    availableStores() {
      return this.filteredStores.filter(store => store.performanceEnable)
    }
  },
  watch: {
    visible: {
      handler(val) {
        this.dialogVisible = val
        if (val) {
          this.getStoreOptions(this.cusId);
        }
      },
      immediate: true
    },
    dialogVisible(val) {
      this.$emit('update:visible', val)
    },
    // 监听选中的店铺变化，更新全选状态
    selectedStoreIds: {
      handler() {
        this.updateSelectAllStatus()
      },
      immediate: true
    },
    // 监听可选择店铺的变化
    availableStores: {
      handler() {
        this.updateSelectAllStatus()
      },
      immediate: true
    }
  },
  methods: {
    // 获取店铺列表
    getStoreOptions(cusId, isRefsh = false) {
      this.isloading = true;
      getShopListApiByCus(cusId,{
        performanceDate: this.rowItemInfo.performanceDate,
      }).then(res => {
        this.isloading = false;
        this.storeList = res.data;
        if(!isRefsh){
          this.selectedStoreIds = [...this.value];
          this.selectedStores = this.storeList.filter(store => this.selectedStoreIds.includes(store.id));
        }

      }).catch(err=>{
        this.storeList = [];
        this.isloading = false;
      });
    },
    // 搜索处理
    handleSearch() {
      // 这里可以添加防抖逻辑
      // 实际项目中可能需要调用API搜索
    },

    // 处理多选框变化
    handleCheckboxChange(selectedIds) {
      // 检查是否超过最大选择数量
      if (this.multiple && selectedIds.length > this.maxSelect) {
        this.$message.warning(`最多只能选择${this.maxSelect}个店铺`)
        // 恢复到之前的状态
        this.selectedStoreIds = this.selectedStores.map(store => store.id)
        return
      }

      // 如果是单选模式，只保留最后一个选择
      if (!this.multiple && selectedIds.length > 1) {
        const lastSelected = selectedIds[selectedIds.length - 1]
        this.selectedStoreIds = [lastSelected]
        selectedIds = [lastSelected]
      }

      // 更新选中的店铺列表
      this.selectedStores = this.storeList.filter(store =>
        selectedIds.includes(store.id)
      )
    },

    // 移除店铺
    removeStore(store) {
      const index = this.selectedStores.findIndex(item => item.id === store.id);
      if (index > -1) {
        this.selectedStores.splice(index, 1)
        this.selectedStoreIds = this.selectedStores.map(s => s.id);
        this.filteredStores.forEach(store2 => {
          if (store2.id === store.id) {
            store2.performanceEnable = true;
          }
        })
      }
    },

    // 判断是否已选择
    isSelected(store) {
      return this.selectedStores.some(item => item.id === store.id)
    },

    // 确认选择
    handleConfirm() {
      // console.log(this.selectedStores);
      this.$emit('input', [...this.selectedStores])
      this.$emit('confirm', [...this.selectedStores])
      this.dialogVisible = false
    },

    // 取消选择
    handleCancel() {
      this.selectedStores = [...this.value]
      this.selectedStoreIds = this.selectedStores.map(store => store.id)
      this.dialogVisible = false
    },

    // 关闭弹框
    handleClose() {
      this.handleCancel();
      this.$emit('cancel', false)
    },

    // 处理全选checkbox的变化
    handleSelectAllChange(checked) {
      if (checked) {
        // 全选：只添加当前可选择但未选中的店铺
        const availableStoreIds = this.availableStores.map(store => store.id)
        const currentSelectedIds = [...this.selectedStoreIds]

        // 添加所有可选择但未选中的店铺
        availableStoreIds.forEach(id => {
          if (!currentSelectedIds.includes(id)) {
            currentSelectedIds.push(id)
          }
        })

        this.selectedStoreIds = currentSelectedIds
        this.selectedStores = this.storeList.filter(store =>
          this.selectedStoreIds.includes(store.id)
        )
      } else {
        // 取消全选：只移除当前可选择的店铺，保留不可选择但已选中的店铺
        const availableStoreIds = this.availableStores.map(store => store.id)
        const remainingSelectedIds = this.selectedStoreIds.filter(id =>
          !availableStoreIds.includes(id)
        )

        this.selectedStoreIds = remainingSelectedIds
        this.selectedStores = this.storeList.filter(store =>
          this.selectedStoreIds.includes(store.id)
        )
      }
    },

    // 更新全选状态
    updateSelectAllStatus() {
      const availableStoreIds = this.availableStores.map(store => store.id)
      const selectedCount = this.selectedStoreIds.filter(id =>
        availableStoreIds.includes(id)
      ).length

      if (selectedCount === 0) {
        // 没有选中任何店铺
        this.selectAll = false
        this.isIndeterminate = false
      } else if (selectedCount === availableStoreIds.length && availableStoreIds.length > 0) {
        // 全部选中
        this.selectAll = true
        this.isIndeterminate = false
      } else {
        // 部分选中
        this.selectAll = false
        this.isIndeterminate = true
      }
    }
  }
}
</script>

<style lang="scss" scoped>
// 弹框整体样式
::v-deep .store-selector-dialog {
  border-radius: 12px;
  overflow: hidden;

  .el-dialog__body {
    padding: 24px;
    min-height: 300px;
    overflow: hidden;
  }

  .el-dialog__footer {
    padding: 16px 24px;
    background-color: #fafafa;
    border-top: 1px solid #ebeef5;
  }
}

// 已选择店铺标签区域
.selected-stores {
  margin-bottom: 20px;
  padding: 16px;
  background: rgba(245, 247, 250, 0.5);
  border-radius: 8px;
  border: 1px solid #e1e8ed;
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: 8px;
  .tag-item {
    margin: 0; /* 重置默认边距 */
  }

  .store-tag {
    margin: 4px 8px 4px 0;
    padding: 8px 12px;
    border-radius: 20px;
    font-size: 13px;
    font-weight: 500;
    background: white;
    border: 1px solid #d9ecff;
    color: #409eff;

    ::v-deep .el-tag__close {
      margin-left: 6px;
      color: #909399;

      &:hover {
        background-color: #409eff;
        color: white;
      }
    }
  }
}

// 搜索区域
.search-section {
  margin-bottom: 20px;

  .search-input {
    ::v-deep .el-input__inner {
      //border-radius: 25px;
      border: 2px solid #e4e7ed;
      padding-left: 45px;
      height: 44px;
      font-size: 14px;
      transition: all 0.3s ease;

      &:focus {
        border-color: #409eff;
        box-shadow: 0 0 0 2px rgba(64, 158, 255, 0.1);
      }
    }

    ::v-deep .el-input__prefix {
      left: 15px;
      color: #c0c4cc;
    }
  }
}

// 店铺列表容器
.store-list-container {
  .store-list-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 16px;
    padding-bottom: 12px;
    border-bottom: 2px solid #f0f2f5;

    .header-left {
      display: flex;
      align-items: center;
      gap: 16px;

      .header-text {
        font-size: 16px;
        font-weight: 600;
        color: #303133;
      }

      .select-all-checkbox {
        ::v-deep .el-checkbox__label {
          font-size: 14px;
          font-weight: 500;
          color: #606266;
        }

        ::v-deep .el-checkbox__input.is-checked .el-checkbox__inner {
          background-color: #409eff;
          border-color: #409eff;
        }

        ::v-deep .el-checkbox__input.is-indeterminate .el-checkbox__inner {
          background-color: #409eff;
          border-color: #409eff;

          &:before {
            content: '';
            position: absolute;
            display: block;
            background-color: #fff;
            height: 2px;
            transform: scale(0.5);
            left: 0;
            right: 0;
            top: 5px;
          }
        }

        ::v-deep .el-checkbox__input.is-disabled .el-checkbox__inner {
          background-color: #edf2fc;
          border-color: #dcdfe6;
          cursor: not-allowed;
        }

        &.is-disabled {
          ::v-deep .el-checkbox__label {
            color: #c0c4cc;
            cursor: not-allowed;
          }
        }
      }
    }

    .store-count {
      font-size: 13px;
      color: #909399;
      background: #f5f7fa;
      padding: 4px 12px;
      border-radius: 12px;
    }
  }

  .store-list {
    max-height: 280px;
    overflow-y: auto;

    // 自定义滚动条
    &::-webkit-scrollbar {
      width: 6px;
    }

    &::-webkit-scrollbar-track {
      background: #f1f1f1;
      border-radius: 3px;
    }

    &::-webkit-scrollbar-thumb {
      background: #c1c1c1;
      border-radius: 3px;

      &:hover {
        background: #a8a8a8;
      }
    }
  }
}

// 多选框组样式
.store-checkbox-group {
  width: 100%;

  ::v-deep .el-checkbox-group {
    width: 100%;
  }
}

// 店铺项目
.store-item {
  display: flex;
  align-items: center;
  margin-bottom: 8px;
  border: 2px solid #f5f7fa;
  border-radius: 12px;
  transition: all 0.3s ease;
  background: white;

  &:hover:not(.disabled) {
    border-color: #c6e2ff;
    background: linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%);
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(64, 158, 255, 0.15);
  }

  &.selected:not(.disabled) {
    border-color: #409eff;
    background: linear-gradient(135deg, #e6f4ff 0%, #d4edda 100%);
  }

  &.disabled {
    background: #f5f7fa;
    border-color: #e4e7ed;
    opacity: 0.6;
    cursor: not-allowed;
  }

  .store-checkbox {
    width: 100%;
    margin: 0;

    ::v-deep .el-checkbox__label {
      padding-left: 10px;
    }

    ::v-deep .el-checkbox__input {
      margin: 16px;

      &.is-checked .el-checkbox__inner {
        background-color: #409eff;
        border-color: #409eff;
      }

      &.is-disabled .el-checkbox__inner {
        background-color: #edf2fc;
        border-color: #dcdfe6;
        cursor: not-allowed;

        &:after {
          border-color: #c0c4cc;
        }
      }
    }
  }

  .store-info {
    flex: 1;
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 8px 16px 8px 0;

    .store-name {
      font-size: 15px;
      font-weight: 600;
      color: #303133;
    }

    .store-status {
      margin-left: 8px;
      .el-tag {
        font-size: 12px;
      }
    }
  }

  &.disabled .store-info .store-name {
    color: #c0c4cc;
  }
}

// 空状态
.empty-state {
  text-align: center;
  padding: 40px 20px;
  color: #909399;

  i {
    font-size: 48px;
    margin-bottom: 16px;
    color: #c0c4cc;
  }

  p {
    font-size: 14px;
    margin: 0;
  }
}

// 底部按钮区域
.dialog-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;

  .footer-info {
    font-size: 14px;
    color: #606266;

    strong {
      color: #409eff;
      font-weight: 600;
    }
  }

  .footer-buttons {
    .el-button {
      padding: 10px 24px;
      font-weight: 500;

      &.el-button--primary {
        background: linear-gradient(135deg, #409eff 0%, #36a3f7 100%);
        border: none;

        &:hover {
          background: linear-gradient(135deg, #66b1ff 0%, #5dade2 100%);
        }

        &:disabled {
          background: #c0c4cc;
          opacity: 0.6;
        }
      }
    }
  }
}
</style>
