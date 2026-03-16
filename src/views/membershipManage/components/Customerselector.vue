<template>
  <el-dialog
    title="选择客户"
    :visible.sync="dialogVisible"
    width="600px"
    :before-close="handleClose"
    class="customer-selector-dialog"
  >
    <div class="selected-customers">
      <!-- 已选择的客户标签 -->
      <el-tag
        v-for="(customer, index) in currentSelectedCustomers"
        :key="index"
        closable
        @close="removeCustomer(customer)"
        class="customer-tag"
      >
        {{ customer.cusCode }}
      </el-tag>
    </div>

    <div class="customer-selector">
      <div class="selector-label">客户</div>
      <el-select
        v-model="selectedCustomerIds"
        multiple
        filterable

        placeholder="请选择客户"
        class="customer-select"
        @change="handleSelectionChange"
      >
        <el-option
          v-for="(customer, index) in customerOptions"
          :key="index"
          :label="customer.cusCode"
          :value="customer.id"
        >
        </el-option>
      </el-select>
    </div>

    <div slot="footer" class="dialog-footer">
      <el-button @click="handleClose" size="small">取消</el-button>
      <el-button type="primary" @click="handleConfirm" size="small">确定</el-button>
    </div>
  </el-dialog>
</template>

<script>
import {
  listMerchantApi
} from "@/api/pub/pubApi";

export default {
  name: 'CustomerSelector',
  props: {
    visible: {
      type: Boolean,
      default: false
    },
    selectedCustomers: {
      type: Array,
      default: () => {
        return []
      }
    }
  },
  data() {
    return {
      loading: false,
      customerOptions: [],
      selectedCustomerIds: [],
      // 客户数据
      allCustomers: [],
      allCustomersBase: [],
    }
  },
  computed: {
    dialogVisible: {
      get() {
        return this.visible
      },
      set(val) {
        this.$emit('update:visible', val)
      }
    },
    // 计算当前选中的客户对象列表
    currentSelectedCustomers() {
      return this.selectedCustomerIds.map(id => {
        return this.allCustomers.find(customer => customer.id === id)
      }).filter(Boolean)
    }
  },
  watch: {
    visible(newVal) {
      if (newVal) {
        this.initializeData()
      }
    },
    selectedCustomers: {
      handler(newVal) {
        this.selectedCustomerIds = newVal
      },
      immediate: true,
      deep: true
    }
  },
  methods: {
// 根据 id 去重合并
    mergeUnique (arr1, arr2, key = 'id'){
      const map = new Map();

      // 合并数组
      [...arr1, ...arr2].forEach(item => {
        map.set(item[key], item); // 重复的会被覆盖，保留最后的
      });

      return [...map.values()];
    },
    // 初始化数据
    initializeData(isDetail) {
      listMerchantApi().then(res => {
        this.allCustomers = res.data;
        this.customerOptions = res.data;
        this.allCustomersBase = res.data;
        // this.selectedCustomerIds = this.selectedCustomers;
      });
    },

    // 远程搜索方法
    remoteSearch(query) {
      if (query !== '') {

        let arrsobj = [];
        let arrsobj2 = [];
        this.allCustomers.forEach(customer => {
          if(customer.cusCode.toLowerCase().includes(query.toLowerCase())){
            arrsobj.push(customer);
          }
        })
        this.selectedCustomerIds.forEach(item=>{
          const obj = this.allCustomersBase.find(customer => customer.id === item);
          arrsobj2.push(obj);
        })

        const arrsobj3 = this.mergeUnique(arrsobj, arrsobj2);
        this.customerOptions = arrsobj3 || [];

      } else {
        this.customerOptions = this.allCustomers;
      }
    },

    // 处理选择变化
    handleSelectionChange(selectedIds) {
      // 更新选中的客户ID列表，这会触发计算属性currentSelectedCustomers的更新
      this.selectedCustomerIds = selectedIds
    },

    // 移除客户标签
    removeCustomer(customer) {
      const index = this.selectedCustomerIds.indexOf(customer.id);
      if (index > -1) {
        this.selectedCustomerIds.splice(index, 1)
      }
    },

    // 关闭弹框
    handleClose() {
      this.dialogVisible = false
    },

    // 确认选择
    handleConfirm() {
      // 使用计算属性获取当前选中的客户列表
      this.$emit('confirm', this.currentSelectedCustomers)
      this.dialogVisible = false
    }
  }
}
</script>

<style scoped lang="scss">
.customer-selector-dialog {
  .el-dialog__body {
    padding: 20px;
  }
}

.selected-customers {
  margin-bottom: 20px;
  min-height: 60px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  padding: 10px;
  background-color: #fafafa;

  .customer-tag {
    margin-right: 8px;
    margin-bottom: 8px;
  }
}

.customer-selector {
  display: flex;
  align-items: center;
  gap: 10px;

  .selector-label {
    font-size: 14px;
    color: #333;
    min-width: 40px;
  }

  .customer-select {
    flex: 1;

    .el-select__tags {
      display: none; // 隐藏select内部的标签，使用上面的标签区域
    }
  }
}

.dialog-footer {
  text-align: right;

  .el-button {
    margin-left: 10px;
  }
}

// 自定义选择器样式
:deep(.el-select) {
  .el-select__tags {
    display: none !important;
  }
}
</style>

