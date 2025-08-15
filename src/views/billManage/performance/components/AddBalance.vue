<template>
  <el-dialog
    title="添加Balance"
    :visible.sync="dialogVisible"
    width="600px"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    custom-class="balance-dialog"
    @close="handleClose"
  >
    <!-- 固定表头 -->
    <div class="balance-headers">
      <div class="header-row">
        <div class="header-item">充值金额</div>
        <div class="header-item">退款金额</div>
        <div class="header-item">产品费</div>
        <div class="header-item">运费</div>
      </div>
    </div>

    <!-- 输入区域 -->
    <div class="input-container">
      <div class="input-row">
        <el-input
          v-model="formData.value1"
          class="balance-input"
          clearable
          @input="handleInput('value1', $event)"
          @paste.native="handlePaste('value1', $event)"
          @focus="handleFocus('value1')"
        />

        <el-input
          v-model="formData.value2"
          class="balance-input"
          clearable
          @input="handleInput('value2', $event)"
          @paste.native="handlePaste('value2', $event)"
          @focus="handleFocus('value2')"
        />

        <el-input
          v-model="formData.value3"
          class="balance-input"
          clearable
          @input="handleInput('value3', $event)"
          @paste.native="handlePaste('value3', $event)"
          @focus="handleFocus('value3')"
        />

        <el-input
          v-model="formData.value4"
          class="balance-input"
          clearable
          @input="handleInput('value4', $event)"
          @paste.native="handlePaste('value4', $event)"
          @focus="handleFocus('value4')"
        />
      </div>

      <!-- 粘贴提示 -->
      <div class="paste-hint" v-if="showPasteHint">
        <i class="el-icon-info"></i>
        支持从Excel/表格复制多列数据粘贴，将自动分配到对应列。支持正数和负数输入，空值自动填充为0
      </div>
    </div>

    <!-- 操作按钮 -->
    <div slot="footer" class="dialog-footer">
      <el-button @click="handleCancel" size="medium">取消</el-button>
      <el-button type="primary" @click="handleConfirm" size="medium">确定</el-button>
    </div>
  </el-dialog>
</template>

<script>
export default {
  name: 'BalanceDialog',
  props: {
    visible: {
      type: Boolean,
      default: false
    },
    initialData: {
      type: Object,
      default: () => ({
        value1: '',
        value2: '',
        value3: '',
        value4: ''
      })
    }
  },
  data() {
    return {
      dialogVisible: false,
      showPasteHint: true,
      formData: {
        value1: '',
        value2: '',
        value3: '',
        value4: ''
      },
      focusedField: null,
      globalPasteListener: null
    }
  },
  watch: {
    visible: {
      handler(val) {
        this.dialogVisible = val;
        if (val) {
          this.initializeData();
          this.addGlobalPasteListener();
        } else {
          this.removeGlobalPasteListener();
        }
      },
      immediate: true
    },
    dialogVisible(val) {
      this.$emit('update:visible', val);
    }
  },
  beforeDestroy() {
    this.removeGlobalPasteListener();
  },
  methods: {
    // 添加全局粘贴监听器
    addGlobalPasteListener() {
      this.removeGlobalPasteListener();

      this.globalPasteListener = (event) => {
        if (this.dialogVisible && this.focusedField) {
          this.handlePaste(this.focusedField, event);
        }
      };

      document.addEventListener('paste', this.globalPasteListener);
    },

    // 移除全局粘贴监听器
    removeGlobalPasteListener() {
      if (this.globalPasteListener) {
        document.removeEventListener('paste', this.globalPasteListener);
        this.globalPasteListener = null;
      }
    },

    // 初始化数据
    initializeData() {
      this.formData = { ...this.initialData };
      this.focusedField = null;
    },

    // 处理输入
    handleInput(field, value) {
      const cleanValue = this.cleanNumericValue(value);
      this.$set(this.formData, field, cleanValue);
    },

    // 处理粘贴事件
    handlePaste(field, event) {
      event.preventDefault();

      try {
        const clipboardData = event.clipboardData || window.clipboardData;
        const pastedText = clipboardData.getData('text');

        if (!pastedText || pastedText.trim() === '') {
          return;
        }

        // 检查是否是多列数据
        if (this.isMultiColumnData(pastedText)) {
          this.handleMultiColumnPaste(pastedText);
        } else {
          // 单列数据处理
          const cleanValue = this.cleanNumericValue(pastedText);
          // 如果清理后的值为空，则填充为'0'
          const finalValue = cleanValue && cleanValue !== '' && cleanValue !== '-' && cleanValue !== '.' ? cleanValue : '0';
          this.$set(this.formData, field, finalValue);
        }
      } catch (error) {
        this.$message.error('粘贴处理失败，请重试');
      }
    },

    // 检查是否是多列数据
    isMultiColumnData(text) {
      return text.includes('\t') || /\s{2,}/.test(text) || text.includes('\n') || /\d+\s+\d+/.test(text);
    },

    // 处理多列粘贴 - 保持Excel列位置对应关系
    handleMultiColumnPaste(pastedText) {
      let values = [];

      // 按优先级分割数据
      if (pastedText.includes('\t')) {
        values = pastedText.split('\t');
      } else if (pastedText.includes('\n')) {
        values = pastedText.split('\n');
      } else if (/\s{2,}/.test(pastedText)) {
        values = pastedText.split(/\s{2,}/);
      } else if (/\d+\s+\d+/.test(pastedText)) {
        values = pastedText.split(/\s+/);
      } else {
        values = [pastedText];
      }

      // 确保有4个位置，空位用'0'填充
      while (values.length < 4) {
        values.push('0');
      }

      // 只取前4列
      values = values.slice(0, 4);

      // 字段映射
      const fields = ['value1', 'value2', 'value3', 'value4'];
      let filledCount = 0;

      // 按位置一一对应填充
      values.forEach((value, index) => {
        const cleanValue = this.cleanNumericValue(value);
        // 如果清理后的值为空，则填充为'0'
        const finalValue = cleanValue && cleanValue !== '' && cleanValue !== '-' && cleanValue !== '.' ? cleanValue : '0';
        this.$set(this.formData, fields[index], finalValue);
        if (finalValue !== '0') {
          filledCount++;
        }
      });
    },

    // 清理数值，只保留数字、小数点和负号
    cleanNumericValue(value) {
      if (!value || value.trim() === '') return '';

      // 移除所有非数字字符，保留小数点、负号和逗号
      let cleaned = String(value).replace(/[^0-9.\-,]/g, '');

      // 移除千位分隔符逗号
      cleaned = cleaned.replace(/,/g, '');

      // 处理多个小数点，只保留第一个
      const parts = cleaned.split('.');
      if (parts.length > 2) {
        cleaned = parts[0] + '.' + parts.slice(1).join('');
      }

      // 处理多个负号，只保留开头的
      if (cleaned.includes('-')) {
        const isNegative = cleaned.charAt(0) === '-';
        cleaned = cleaned.replace(/-/g, '');
        if (isNegative) {
          cleaned = '-' + cleaned;
        }
      }

      // 如果为空或只有小数点，返回空字符串
      if (!cleaned || cleaned === '.') {
        return '';
      }

      // 如果只是负号，保留负号（允许用户继续输入）
      if (cleaned === '-') {
        return '-';
      }

      return cleaned;
    },

    // 处理焦点事件
    handleFocus(field) {
      this.focusedField = field;
    },

    // 格式化显示数值（添加千位分隔符）
    formatDisplayValue(value) {
      if (!value || value === '0') return '';

      const num = parseFloat(value);
      if (isNaN(num)) return value;

      return num.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      });
    },

    // 处理确认
    handleConfirm() {
      const result = { ...this.formData };

      // 转换为数值类型
      Object.keys(result).forEach(key => {
        const value = result[key];
        // 处理空字符串、单独的负号或无效值
        if (!value || value === '-' || value === '.') {
          result[key] = 0;
        } else {
          const numValue = parseFloat(value);
          result[key] = isNaN(numValue) ? 0 : numValue;
        }
      });

      this.$emit('confirm', {
        data: result
      });

      this.handleClose();
    },

    // 处理取消
    handleCancel() {
      this.handleClose();
    },

    // 关闭弹框
    handleClose() {
      this.dialogVisible = false;
      this.removeGlobalPasteListener();
      this.$emit('close');

      // 重置数据
      this.$nextTick(() => {
        this.initializeData();
      });
    }
  }
}
</script>

<style lang="scss" scoped>
.balance-dialog {
  ::v-deep .el-dialog__header {
    padding: 20px 20px 10px;
    border-bottom: 1px solid #ebeef5;
  }

  ::v-deep .el-dialog__body {
    padding: 20px;
  }

  ::v-deep .el-dialog__footer {
    padding: 10px 20px 20px;
    text-align: right;
  }
}

.balance-headers {
  margin-bottom: 10px;

  .header-row {
    display: flex;
    gap: 15px;

    .header-item {
      flex: 1;
      text-align: center;
      font-weight: 500;
      color: #303133;
      font-size: 14px;
      padding: 8px 0;
      background: #f5f7fa;
      border: 1px solid #dcdfe6;
      border-radius: 4px;
    }
  }
}

.input-container {
  .input-row {
    display: flex;
    gap: 15px;
    margin-bottom: 15px;

    .balance-input {
      flex: 1;

      ::v-deep .el-input__inner {
        text-align: center;
        font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;

        &:focus {
          border-color: #409EFF;
          box-shadow: 0 0 0 2px rgba(64, 158, 255, 0.2);
        }
      }
    }
  }

  .paste-hint {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 10px 15px;
    background: #f0f9ff;
    border: 1px solid #b3d8ff;
    border-radius: 4px;
    color: #409EFF;
    font-size: 12px;

    .el-icon-info {
      font-size: 14px;
    }
  }
}

.dialog-footer {
  .el-button {
    min-width: 80px;
  }
}

// 响应式设计
@media (max-width: 768px) {
  .balance-dialog {
    ::v-deep .el-dialog {
      width: 90% !important;
      margin: 5vh auto !important;
    }
  }

  .balance-headers .header-row,
  .input-container .input-row {
    flex-direction: column;
    gap: 10px;
  }
}
</style>

