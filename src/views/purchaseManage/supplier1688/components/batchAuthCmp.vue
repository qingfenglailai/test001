<template>
    <el-dialog
    :title="dialogTitle"
    :visible.sync="dialogVisible"
    width="500px"
    @close="handleClose"
    >
    <div class="dialog-content">
        <el-form :model="form"  label-position="top">
          <el-form-item label="认证备注:">
            <el-input
              v-model="form.authNote"
              type="textarea"
              :rows="6"
              placeholder="认证备注"
              style="width: 100%"
            />
          </el-form-item>
        </el-form>

      </div>
      <div slot="footer" class="dialog-footer">
        <el-button size="mini" @click="handleSubmit('0')">认证不通过</el-button>
        <el-button size="mini" type="primary" @click="handleSubmit('1')">认证通过</el-button>
      </div>
    </el-dialog>
</template>

<script>
export default {
  name: '',
  props: {
    visible: {
        type: Boolean,
        default: false
    },
    dialogTitle: {
        type: String,
        default: '供应商认证'
    },
  },
  data() {
    return {
        dialogVisible: false,
        form: {
          authNote: '',
          pass: ''
        }
    };
  },
  watch: {
    visible(newVal) {
      this.dialogVisible = newVal;
    }
  },
  methods: {
    handleClose() {
        this.$emit('update:visible', false)
        this.resetForm()
    },
    resetForm() {
        this.form.authNote = ''
        this.form.pass = ''
    },
    handleSubmit(flag) {
      const submitData = {
        note: this.form.authNote,
        pass: flag === '1' ? true : false
      };
        // 发送添加请求
        this.$emit('submit', submitData)
        this.handleClose()
      }
  }
};
</script>

<style  lang="scss" scoped>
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