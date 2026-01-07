<template>
  <el-dialog
    title="拉取JST采购单"
    :visible.sync="visible"
    width="500px"
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <el-input
      v-model="orderNumbers"
      type="textarea"
      :rows="8"
      placeholder="每行一个JST采购单号"
      @keydown.native="handleKeydown"
    />
    <div class="dialog-tip">
      提示：每行一个单号，按行输入或逗号分隔多个单号
    </div>

    <span slot="footer" class="dialog-footer">
      <el-button @click="handleCancel">取消</el-button>
      <el-button type="primary" @click="handleConfirm">确定</el-button>
    </span>
  </el-dialog>
</template>

<script>
/**
 * 拉取JST采购单弹框组件
 */
export default {
  name: 'PullJstDialog',

  props: {
    // 控制弹框显示/隐藏
    show: {
      type: Boolean,
      default: false
    }
  },

  data() {
    return {
      visible: false,
      orderNumbers: '' // 采购单号输入内容
    };
  },

  watch: {
    show: {
      handler(val) {
        this.visible = val;
      },
      immediate: true
    },

    visible(val) {
      if (!val) {
        this.$emit('update:show', false);
      }
    }
  },

  methods: {
    /**
     * 处理键盘输入
     * 将逗号替换为换行符
     */
    handleKeydown(e) {
      if (e.key === ',') {
        e.preventDefault();
        const textarea = e.target;
        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        const value = this.orderNumbers;
        this.orderNumbers = value.substring(0, start) + '\n' + value.substring(end);
        this.$nextTick(() => {
          textarea.selectionStart = textarea.selectionEnd = start + 1;
        });
      }
    },

    /**
     * 取消
     */
    handleCancel() {
      this.visible = false;
      this.orderNumbers = '';
    },

    /**
     * 确定
     */
    handleConfirm() {
      if (!this.orderNumbers.trim()) {
        this.$message.warning('请输入JST采购单号');
        return;
      }

      // 解析输入的单号（支持换行和逗号分隔）
      const numbers = this.orderNumbers
        .split(/[\n,]/)
        .map(item => item.trim())
        .filter(item => item);

      if (numbers.length === 0) {
        this.$message.warning('请输入有效的采购单号');
        return;
      }

      this.$emit('confirm', numbers);
      this.visible = false;
      this.orderNumbers = '';
    },

    /**
     * 关闭弹框
     */
    handleClose() {
      this.orderNumbers = '';
      this.$emit('update:show', false);
    }
  }
};
</script>

<style lang="scss" scoped>
.dialog-tip {
  margin-top: 10px;
  font-size: 12px;
  color: #909399;
  line-height: 1.5;
}

::v-deep .el-dialog {
  .el-dialog__header {
    border-bottom: 1px solid #e4e7ed;
  }

  .el-dialog__body {
    padding: 20px;
  }

  .el-textarea__inner {
    font-family: inherit;
    line-height: 1.8;
  }
}
</style>

