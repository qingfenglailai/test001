<template>
    <el-dialog
      :title="dialogTitle"
      :visible.sync="visible"
      width="500px"
      @close="handleClose"
    >
      <div class="dialog-content">
        <el-form :model="form"  label-position="top">
          <el-form-item label="供应商">
            <el-input
              v-model="form.supplierInfo"
              type="textarea"
              :rows="6"
              placeholder="支持批量添加1688供应商"
              style="width: 100%"
            />
          </el-form-item>
        </el-form>
      </div>
      <div slot="footer" class="dialog-footer">
        <el-button size="mini" @click="handleClose">取消</el-button>
        <el-button size="mini" type="primary" @click="handleSubmit">确认添加</el-button>
      </div>
    </el-dialog>
  </template>
  
  <script>
  export default {
    name: 'SupplierAddDialog',
    props: {
      visible: {
        type: Boolean,
        default: false
      },
      dialogTitle: {
        type: String,
        default: '供应商添加'
      }
    },
    data() {
      return {
        form: {
          supplierInfo: ''
        }
      }
    },
    methods: {
      handleClose() {
        this.$emit('update:visible', false)
        this.resetForm()
      },
      resetForm() {
        this.form.supplierInfo = ''
      },
      handleSubmit() {
        if (!this.form.supplierInfo.trim()) {
          this.$message.warning('请输入供应商信息')
          return
        }
        
        // 发送添加请求
        this.$emit('submit', this.form.supplierInfo)
        this.visible = false
        this.resetForm()
      }
    }
  }
  </script>
  
  <style lang="scss" scoped>
  .dialog-content {
    padding: 20px 20px 0 20px;
  }
  ::v-deep .el-dialog__body{
    padding: 0;
    }
  
  .dialog-footer {
    text-align: right;
  }
  </style>