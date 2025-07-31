<template>
    <el-dialog
      title="取消确认"
      :visible.sync="dialogVisible"
      width="400px"
      :before-close="handleClose"
      :close-on-click-modal="false"
      class="cancel-confirm-dialog"
    >
      <el-form
        ref="cancelForm"
        :model="form"
        label-width="80px"
      >
        <el-form-item label="取消原因" prop="reason" required>
          <el-input
            v-model="form.reason"
            type="textarea"
            :rows="4"
            placeholder="请输入取消原因"
          ></el-input>
        </el-form-item>
      </el-form>
      
      <div slot="footer" class="dialog-footer">
        <el-button size="small" @click="handleCancel">取消</el-button>
        <el-button size="small" type="primary" @click="handleConfirm">确认</el-button>
      </div>
    </el-dialog>
  </template>
  
  <script>
  export default {
    name: "CancelConfirmDialog",
    props: {
      visible: {
        type: Boolean,
        default: false
      }
    },
    data() {
      return {
        form: {
          reason: ""
        },
      };
    },
    computed: {
      dialogVisible: {
        get() {
          return this.visible;
        },
        set(val) {
          this.$emit("update:visible", val);
        }
      }
    },
    methods: {
      // 确认按钮
      handleConfirm() {
        this.$refs.cancelForm.validate(valid => {
          if (valid) {
            this.$emit("confirm", this.form.reason);
            this.resetForm();
          }
        });
      },
      
      // 取消按钮
      handleCancel() {
        this.handleClose();
      },
      
      // 关闭对话框
      handleClose() {
        this.resetForm();
        this.$emit("update:visible", false);
      },
      
      // 重置表单
      resetForm() {
        this.$refs.cancelForm && this.$refs.cancelForm.resetFields();
        this.form.reason = "";
      }
    }
  };
  </script>
  
  <style lang="scss" scoped>
  .cancel-confirm-dialog ::v-deep.el-dialog__body{
    padding: 30px 40px 0 20px;
  }
  </style>