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
      v-loading="confirmLoading"
    >
      <el-form-item label="追加审核备注" prop="remark" >
        <el-input
          v-model="formData.remark"
          type="textarea"
          :rows="6"
          placeholder="请输入备注"
          show-word-limit
        />
      </el-form-item>
    </el-form>
    <div slot="footer">
      <el-button 
        type="primary" 
        size="mini" 
        :loading="confirmLoading"
        @click="confirmHandle()"
      >
        确认
      </el-button>
      <el-button type="default" size="mini" @click="handleClose">取消</el-button>
    </div>
  </el-dialog>
</template>

<script>
// 接口
import { mulConfirmApi } from "@/api/purchaseManage/purchaseAbnormal";

export default {
  name: "ConfirmDialog",
  props: {
    show: {
      type: Boolean,
      default: false
    },
    title: {
      type: String,
      default: "确认采购异常"
    },
    width: {
      type: String,
      default: "500px"
    },
    // 确认数据：可以是单个ID或ID数组或查询条件
    confirmData: {
      type: Object,
      default: () => ({})
    }
  },
  data() {
    return {
      confirmLoading: false,      // 审核通过 loading
      formData: {
        remark: ''
      },
      rules: {
        // remark: [
        //   { max: 500, message: '审核备注不能超过500个字符', trigger: 'blur' }
        // ]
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
    // 确认处理
    confirmHandle() {
      const params = {
        ...this.confirmData,
        remark: this.formData.remark.trim()
      };
      mulConfirmApi(params)
        .then(res => {
          this.$message.success(`确认成功`);
          this.$emit('success');
          this.handleClose();
        })
        .catch(err => {
          console.error('确认失败:', err);
        })
        .finally(() => {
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