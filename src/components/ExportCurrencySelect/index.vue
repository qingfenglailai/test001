<template>
  <div class="export-currency-select">
    <el-select v-model="selected" size="mini" style="width: 90px;" placeholder="导出币种" @change="handleChange">
      <el-option v-for="item in options" :key="item.value" :label="item.label" :value="item.value"></el-option>
    </el-select>
  </div>
</template>

<script>
import { listDistinctCode } from "@/api/freight/exchangeRate";

export default {
  name: "ExportCurrencySelect",
  props: {
    value: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      selected: this.value,
      options: []
    };
  },
  watch: {
    value(val) {
      this.selected = val;
    }
  },
  created() {
    this.loadOptions();
  },
  methods: {
    loadOptions() {
      listDistinctCode().then(res => {
        const codes = res.data || [];
        const options = [{ label: '原币种', value: '' }];
        codes.forEach(code => {
          options.push({ label: code, value: code });
        });
        this.options = options;
      });
    },
    handleChange(val) {
      this.$emit('input', val);
    }
  }
};
</script>

<style scoped>
.export-currency-select {
  position: relative;
  float: right;
  display: inline-block;
  margin-top: 2px;
  margin-right: 8px;
}
.export-currency-select >>> .el-input__inner {
  border: none;
  background-color: #f5f7fa;
  color: #909399;
  font-size: 12px;
  height: 28px;
  line-height: 28px;
  padding-left: 12px;
  padding-right: 26px;
  border-radius: 30px;
  cursor: pointer;
}
.export-currency-select >>> .el-input__inner:hover {
  color: #606266;
}
.export-currency-select >>> .el-input__suffix {
  right: 6px;
}
.export-currency-select >>> .el-input__icon {
  line-height: 28px;
  font-size: 12px;
  color: #909399;
}
</style>
