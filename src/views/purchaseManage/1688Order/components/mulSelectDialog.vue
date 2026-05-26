<template>
  <el-dialog
    :title="dialogTitle"
    :visible="show"
    :before-close="handleCancel"
    width="560px"
    append-to-body
    :close-on-click-modal="false"
    custom-class="mul-select-dialog"
  >
    <div class="mul-select-body">
      <div class="mul-select-toolbar">
        <el-input
          v-model="keyword"
          size="small"
          clearable
          placeholder="输入关键字搜索"
          prefix-icon="el-icon-search"
          class="mul-select-search"
        />
        <div class="mul-select-actions">
          <el-checkbox
            :indeterminate="isIndeterminate"
            :value="isAllSelected"
            @change="handleToggleAll"
            class="mulse-chbox"
          >
            全选
          </el-checkbox>
          <el-button type="text" size="mini" @click="handleInvert">反选</el-button>
          <el-button type="text" size="mini" @click="handleClear">清空</el-button>
        </div>
      </div>

      <div class="mul-select-list">
        <template v-if="filteredOptions.length">
          <el-checkbox-group v-model="selectedValues" class="mul-checkbox-group">
            <el-checkbox
              v-for="item in filteredOptions"
              :key="`${item.value}_${item.id || ''}`"
              :label="item.value"
              class="mul-checkbox-item"
            >
              <span class="mul-checkbox-label" :title="item.label || item.value">
                {{ item.label || item.value }}
              </span>
            </el-checkbox>
          </el-checkbox-group>
        </template>
        <div v-else class="mul-select-empty">暂无匹配数据</div>
      </div>

      <div class="mul-select-tip">
        已选择 <span class="num">{{ selectedValues.length }}</span> 项
        <span v-if="keyword" class="filter-info">
          （当前筛选：{{ filteredOptions.length }} / {{ options.length }}）
        </span>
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
    options: {
      type: Array,
      default: () => [],
    },
    initialValue: {
      type: String,
      default: "",
    },
    fieldName: {
      type: String,
      default: "",
    },
  },
  data() {
    return {
      selectedValues: [],
      keyword: "",
    };
  },
  computed: {
    dialogTitle() {
      return this.title;
    },
    filteredOptions() {
      const kw = (this.keyword || "").trim().toLowerCase();
      if (!kw) return this.options;
      return this.options.filter(item => {
        const label = (item.label || "").toString().toLowerCase();
        const value = (item.value || "").toString().toLowerCase();
        return label.includes(kw) || value.includes(kw);
      });
    },
    filteredValues() {
      return this.filteredOptions.map(i => i.value);
    },
    isAllSelected() {
      if (!this.filteredValues.length) return false;
      return this.filteredValues.every(v => this.selectedValues.includes(v));
    },
    isIndeterminate() {
      const selectedInFilter = this.filteredValues.filter(v =>
        this.selectedValues.includes(v)
      ).length;
      return selectedInFilter > 0 && selectedInFilter < this.filteredValues.length;
    },
  },
  watch: {
    show(val) {
      if (val) {
        this.syncFromInitial();
        this.keyword = "";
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
    handleToggleAll(checked) {
      const filterSet = new Set(this.filteredValues);
      if (checked) {
        const merged = new Set([...this.selectedValues, ...this.filteredValues]);
        this.selectedValues = Array.from(merged);
      } else {
        this.selectedValues = this.selectedValues.filter(v => !filterSet.has(v));
      }
    },
    handleInvert() {
      const selectedSet = new Set(this.selectedValues);
      const filterSet = new Set(this.filteredValues);
      const keepOutside = this.selectedValues.filter(v => !filterSet.has(v));
      const inverted = this.filteredValues.filter(v => !selectedSet.has(v));
      this.selectedValues = [...keepOutside, ...inverted];
    },
    handleClear() {
      this.selectedValues = [];
    },
    handleCancel() {
      this.selectedValues = [];
      this.keyword = "";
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
  .mul-select-toolbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 10px;

    .mul-select-search {
      flex: 1;
      max-width: 260px;
    }

    .mul-select-actions {
      display: flex;
      align-items: center;
      gap: 8px;
    }
  }

  .mul-select-list {
    max-height: 360px;
    min-height: 200px;
    overflow-y: auto;
    border: 1px solid #ebeef5;
    border-radius: 4px;
    padding: 8px 12px;
    background: #fafafa;
  }

  .mul-checkbox-group {
    display: flex;
    flex-direction: column;
  }

  .mul-checkbox-item {
    display: flex;
    align-items: center;
    margin: 0;
    padding: 6px 0;
    border-bottom: 1px dashed #f0f0f0;

    &:last-child {
      border-bottom: none;
    }

    ::v-deep .el-checkbox__label {
      width: 100%;
      overflow: hidden;
      line-height: 18px;
    }
  }

  .mul-checkbox-label {
    display: inline-block;
    max-width: 440px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    vertical-align: unset;
  }

  .mul-select-empty {
    padding: 40px 0;
    text-align: center;
    color: #c0c4cc;
    font-size: 13px;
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

    .filter-info {
      margin-left: 6px;
      color: #b0b4bc;
    }
  }

  .mulse-chbox{
    display: flex;
    align-items: center;
    ::v-deep .el-checkbox__label{
      color: #66b1ff;
      font-size: 12px;
    }
  }
}
</style>
