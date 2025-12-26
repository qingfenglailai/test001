<template>
  <el-dialog
    :title="title"
    :visible="show"
    append-to-body
    :before-close="handleClose"
    :width="width"
  >
    <el-form
      ref="form"
      :model="formData"
      :rules="rules"
      label-position="top"
      class="formbox"
      v-loading="saveLoading"
    >
      <el-form-item label="审核备注" prop="remark" >
        <el-input
          v-model="formData.remark"
          type="textarea"
          :rows="6"
          placeholder="请输入审核备注"
          maxlength="500"
          show-word-limit
        />
      </el-form-item>
    </el-form>
    <div slot="footer">
      <!-- <el-button type="default" size="mini" @click="handleClose">取消</el-button> -->
      <el-button 
        type="primary" 
        size="mini" 
        :loading="saveLoading" 
        :disabled="saveLoading" 
        @click="auditHandle('1')"
      >
        审核通过
      </el-button>
      <el-button 
        type="default" 
        size="mini" 
        :loading="saveLoading" 
        :disabled="saveLoading" 
        @click="auditHandle('2')"
      >
        审核不通过
      </el-button>
    </div>
  </el-dialog>
</template>

<script>
// 接口
import { financeAuditApi } from "@/api/purchaseManage/purchaseAbnormal";

export default {
  name: "AuditDialog",
  props: {
    show: {
      type: Boolean,
      default: false
    },
    title: {
      type: String,
      default: "财务审核"
    },
    width: {
      type: String,
      default: "500px"
    },
    // 审核数据：可以是单个ID或ID数组或查询条件
    auditData: {
      type: Object,
      default: () => ({})
    }
  },
  data() {
    return {
      saveLoading: false,
      nopassLoading: false,
      formData: {
        remark: ''
      },
      rules: {
        remark: [
          { max: 500, message: '审核备注不能超过500个字符', trigger: 'blur' }
        ]
      }
    };
  },
  watch: {
    show: {
      handler(newVal) {
        if (newVal) {
          this.formData.remark = '';
          this.$nextTick(() => {
            this.$refs.form && this.$refs.form.clearValidate();
          });
        }
      },
      immediate: true
    }
  },
  methods: {
    // 审核处理
    auditHandle(status) {
      this.$refs.form.validate((valid) => {
        if (valid) {
          // const statusText = status === '1' ? '通过' : '不通过';
          // this.$confirm(`确认审核${statusText}吗？`, '提示', {
          //   confirmButtonText: '确定',
          //   cancelButtonText: '取消',
          //   type: 'warning'
          // }).then(() => {
            this.submitAudit(status);
          // });
        }
      });
    },
    
    // 提交审核
    submitAudit(status) {
      const params = {
        ...this.auditData,
        status: parseInt(status),
        remark: this.formData.remark.trim()
      };
      
      this.saveLoading = true;
      financeAuditApi(params)
        .then(res => {
          this.$message.success(`审核成功`);
          this.$emit('success');
          this.handleClose();
        })
        .catch(err => {
          console.error('审核失败:', err);
        })
        .finally(() => {
          this.saveLoading = false;
        });
    },
    
    handleClose() {
      this.$emit("update:show", false);
      this.formData.remark = '';
    }
  }
};
</script>

<style scoped lang="scss">
.formbox {
  width: 100%;
}

::v-deep .el-dialog__body{
  padding: 15px 20px 0 20px;
}
::v-deep .el-form--label-top .el-form-item__label{
  padding-bottom: 2px;
}
</style>