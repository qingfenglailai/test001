<template>
  <el-dialog
    title="取消确认"
    :visible.sync="dialogVisible"
    width="500px"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    class="cancel-order-dialog"
  >
    <div class="dialog-content">
      <el-form ref="cancelForm" :model="formData" :rules="formRules" label-width="90px">
        <!-- 取消原因 -->
        <el-form-item label="取消原因" prop="reason" required>
          <el-select
            v-model="formData.reason"
            placeholder="买家取消订单"
            style="width: 100%;"
          >
            <el-option
              v-for="item in cancelReasonOptions"
              :key="item.dictValue"
              :label="item.dictLabel"
              :value="item.dictValue"
            ></el-option>
          </el-select>
        </el-form-item>

        <!-- 备注 -->
        <el-form-item label="备注" prop="remark">
          <el-input
            type="textarea"
            v-model="formData.remark"
            placeholder="请输入取消原因"
            :rows="4"
            maxlength="200"
            show-word-limit
          ></el-input>
        </el-form-item>
      </el-form>
    </div>

    <!-- 底部按钮 -->
    <div slot="footer" class="dialog-footer">
      <el-button @click="handleCancel" size="medium">取消</el-button>
      <el-button type="primary" @click="handleConfirm" size="medium">确定</el-button>
    </div>
  </el-dialog>
</template>

<script>
export default {
  name: 'CancelOrderDialog',
  props: {
    visible: {
      type: Boolean,
      default: false
    },
    // 订单信息
    orderInfo: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      dialogVisible: false,
      // 表单数据
      formData: {
        reason: 'other',
        remark: ''
      },
      // 表单验证规则
      formRules: {
        reason: [
          { required: true, message: '请选择取消原因', trigger: 'change' }
        ]
      },
      // 取消原因选项
      cancelReasonOptions: []
    }
  },
  watch: {
    visible: {
      handler(val) {
        this.dialogVisible = val;
        if (val) {
          this.getDictData();
          this.initDialog();
        }
      },
      immediate: true
    },
    dialogVisible(val) {
      this.$emit('update:visible', val);
    }
  },
  methods: {
    /**
     * 初始化弹框
     */
    initDialog() {
      // 重置表单
      this.formData = {
        reason: 'other',
        remark: ''
      };
      // 清除验证
      this.$nextTick(() => {
        if (this.$refs.cancelForm) {
          this.$refs.cancelForm.clearValidate();
        }
      });
    },

    /**
     * 取消操作
     */
    handleCancel() {
      this.dialogVisible = false;
      this.$emit('cancel');
    },

    /**
     * 确认取消订单
     */
    handleConfirm() {
      this.$refs.cancelForm.validate((valid) => {
        if (valid) {
          // 发送确认事件，传递取消原因和备注
          const cancelData = {
            reason: this.formData.reason,
            remark: this.formData.remark,
            id: this.orderInfo
          };

          this.$emit('confirm', cancelData);
          this.dialogVisible = false;
        } else {
          this.$message.warning('请完善必填信息');
          return false;
        }
      });
    },

    /**
     * 获取取消原因文本
     * @param {String} value - 取消原因值
     */
    getCancelReasonText(dictValue) {
      const option = this.cancelReasonOptions.find(item => item.dictValue === dictValue);
      return option ? option.dictLabel : '';
    },

    /**
     * 字典数据
     * **/
    getDictData(){
      this.getDicts('cancel_reason_1688').then(res=>{
        this.cancelReasonOptions = res.data || [];
      })
    }

  }
};
</script>

<style scoped lang="scss">
.cancel-order-dialog {
  ::v-deep .el-dialog {
    border-radius: 8px;

    .el-dialog__header {
      padding: 20px 20px 10px;
      border-bottom: 1px solid #f0f0f0;

      .el-dialog__title {
        font-size: 16px;
        font-weight: 500;
        color: #303133;
      }

      .el-dialog__close {
        font-size: 18px;
        color: #909399;

        &:hover {
          color: #409eff;
        }
      }
    }

    .el-dialog__body {
      padding: 30px 20px;
    }

    .el-dialog__footer {
      padding: 10px 20px 20px;
      text-align: right;
      border-top: 1px solid #f0f0f0;
    }
  }
}

.dialog-content {
  .el-form {
    .el-form-item {
      margin-bottom: 22px;

      &:last-child {
        margin-bottom: 0;
      }

      ::v-deep .el-form-item__label {
        font-weight: 500;
        color: #606266;

        &::before {
          color: #f56c6c;
          margin-right: 4px;
        }
      }

      .el-select {
        width: 100%;
      }

      .el-textarea {
        ::v-deep .el-textarea__inner {
          border: 1px solid #dcdfe6;
          border-radius: 4px;
          padding: 10px;
          font-size: 14px;
          line-height: 1.5;
          resize: none;

          &:focus {
            border-color: #409eff;
            outline: none;
          }

          &::placeholder {
            color: #c0c4cc;
          }
        }
      }
    }
  }
}

.dialog-footer {
  .el-button {
    padding: 9px 24px;

    &:first-child {
      margin-right: 12px;
    }
  }
}
</style>

