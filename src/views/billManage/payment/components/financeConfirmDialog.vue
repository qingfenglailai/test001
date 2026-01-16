<template>
  <el-dialog
    title="到账异常确认"
    :visible="show"
    append-to-body
    :before-close="handleClose"
    width="500px"
  >
    <el-form
      ref="form"
      :model="formData"
      :rules="rules"
      label-width="100px"
      class="formbox"
      v-loading="saveLoading"
    >
      <!-- 手续费 -->
      <el-form-item label="手续费" prop="feeAmount">
        <el-input
          v-model="formData.feeAmount"
          placeholder="请输入手续费"
          clearable
        />
      </el-form-item>

      <!-- 审核备注 -->
      <el-form-item label="审核备注" prop="financeRemark">
        <el-input
          v-model="formData.financeRemark"
          type="textarea"
          :rows="4"
          placeholder="请输入审核备注"
          clearable
        />
      </el-form-item>
    </el-form>
    
    <div slot="footer">
      <el-button 
        type="primary" 
        size="mini" 
        :loading="saveLoading && financeStatus === '1'" 
        :disabled="saveLoading" 
        @click="handleConfirm('1')"
      >
        审核通过
      </el-button>
      <el-button 
        type="default" 
        size="mini" 
        :loading="saveLoading && financeStatus === '2'" 
        :disabled="saveLoading" 
        @click="handleConfirm('2')"
      >
        审核不通过
      </el-button>
    </div>
  </el-dialog>
</template>

<script>
// 引入API接口
import { financeConfirmApi } from '@/api/billManage/payment';

export default {
  name: "FinanceConfirmDialog",
  props: {
    show: {
      type: Boolean,
      default: false
    },
    // 类型：1-批量勾选ID，2-查询参数批量，3-单条数据
    type: {
      type: String,
      default: '',
      validator: (val) => ['', '1', '2', '3'].includes(val)  // 允许空字符串
    },
    // 确认参数：根据 type 不同，内容不同
    confirmParams: {
      type: [Array, Object],
      default: null
    }
  },
  data() {
    return {
      saveLoading: false,
      financeStatus: null, // 当前操作：1-通过，2-不通过
      formData: {
        feeAmount: '',
        financeRemark: ''
      },
      rules: {}
    };
  },
  watch: {
    show(val) {
      if (!val) {
        this.resetForm();
      }
    }
  },
  methods: {
    // 构建请求参数
    buildParams(data) {
      const baseParams = {
        financeStatus: data,
        feeAmount: this.formData.feeAmount,
        financeRemark: this.formData.financeRemark
      };

      // 根据 type 组装不同的参数
      if (this.type === '1') {
        // 1-批量勾选
        return {
          ...baseParams,
          ...this.confirmParams
        };
      } else if (this.type === '2') {
        // 2-查询参数批量
        return {
          ...baseParams,
          ...this.confirmParams
        };
      } else if (this.type === '3') {
        // 3-单条数据
        return {
          ...baseParams,
          ids: [this.confirmParams.id]
        };
      }
      return baseParams;
    },
    
    // 统一确认方法
    handleConfirm(data) {
      this.financeStatus = data;
      const params = this.buildParams(data);
      console.log(params,'财务确认的参数');
      // this.saveLoading = true;
      // 调用统一确认接口
      // financeConfirmApi(params).then(() => {
      //     this.$message.success('审核成功');
      //     this.handleClose();
      //     this.$emit('success');
      //   })
      //   .finally(() => {
      //     this.saveLoading = false;
      //     this.financeStatus = '';
      //   });
    },
    
    // 关闭弹窗
    handleClose() {
      this.$emit('update:show', false);
    },
    
    // 重置表单
    resetForm() {
      this.$nextTick(() => {
        if (this.$refs.form) {
          this.$refs.form.resetFields();
        }
        this.formData = {
          feeAmount: '',
          financeRemark: ''
        };
        this.financeStatus = '';
      });
    }
  }
};
</script>

<style scoped lang="scss">
.formbox {
  width: 90%;
  
  ::v-deep .el-form-item {
    margin-bottom: 22px;
  }
  
  ::v-deep .el-input__inner {
    width: 100%;
  }
  
  ::v-deep .el-textarea__inner {
    width: 100%;
  }
}
</style>