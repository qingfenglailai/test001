<template>
  <el-dialog
    :title="dialogTitle"
    :visible="show"
    :before-close="handleCancel"
    width="520px"
    append-to-body
    :close-on-click-modal="false"
    custom-class="mul-select-dialog"
  >
    <div class="mul-select-body">
      <el-select
        v-model="selectedValues"
        multiple
        filterable
        clearable
        collapse-tags
        placeholder="请选择，可输入关键字过滤"
        size="small"
        class="mul-select-input"
        :reserve-keyword="true"
      >
        <el-option
          v-for="item in options"
          :key="`${item.value}_${item.id || ''}`"
          :label="item.label || item.value"
          :value="item.value"
        />
      </el-select>
      <div class="mul-select-tip">
        已选择 <span class="num">{{ selectedValues.length }}</span> 项
      </div>
    </div>
    <div slot="footer">
      <el-button size="mini" @click="handleCancel">取消</el-button>
      <el-button type="primary" size="mini" @click="handleConfirm">确定</el-button>
    </div>
  </el-dialog>
</template>

<script>
export default {
  name: "MulSelectDialog",
  props: {
    show: {
      type: Boolean,
      default: false,
    },
    title: {
      type: String,
      default: "批量选择",
    },
    // 数据源（与 autocomplete 的建议项保持同结构：{ value, label, id }）
    options: {
      type: Array,
      default: () => [],
    },
    // 父级当前已选的字符串（逗号分隔），用于回显
    initialValue: {
      type: String,
      default: "",
    },
    // 字段标识，用于回传父组件区分字段
    fieldName: {
      type: String,
      default: "",
    },
  },
  data() {
    return {
      selectedValues: [],
    };
  },
  computed: {
    dialogTitle() {
      return this.title;
    },
  },
  watch: {
    show(val) {
      if (val) {
        this.syncFromInitial();
      }
    },
  },
  methods: {
    syncFromInitial() {
      const txt = (this.initialValue || "").toString();
      this.selectedValues = txt
        .split(/[，,]/)
        .map(s => s.trim())
        .filter(Boolean);
    },
    handleCancel() {
      this.selectedValues = [];
      this.$emit("update:show", false);
    },
    handleConfirm() {
      const result = Array.from(new Set(this.selectedValues)).join(",");
      this.$emit("confirm", { fieldName: this.fieldName, value: result });
      this.$emit("update:show", false);
    },
  },
};
</script>

<style lang="scss" scoped>
::v-deep .mul-select-dialog .el-dialog__body {
  padding: 16px 20px 4px;
}

.mul-select-body {
  .mul-select-input {
    width: 100%;
  }

  .mul-select-tip {
    margin-top: 10px;
    font-size: 12px;
    color: #909399;

    .num {
      color: #188FFE;
      font-weight: 600;
      margin: 0 2px;
    }
  }
}
</style>
