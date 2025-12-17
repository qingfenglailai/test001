<template>
  <el-dialog
    :title="title"
    :visible="show"
    append-to-body
    :before-close="handleClose"
    :width="width"
    :close-on-click-modal="false"
  >
    <el-form
      ref="form"
      :model="formData"
      :rules="rules"
      label-width="100px"
      class="formbox"
      v-loading="saveLoading"
    >
    <el-form-item label="邮箱" prop="email">
        <el-input
          v-model="formData.email"
          placeholder="请输入"
          clearable
        >
          <i slot="prefix" class="el-icon-message"></i>
        </el-input>
      </el-form-item>
      
      <el-form-item label="Whatsapp" prop="whatsApp">
        <el-input
          v-model="formData.whatsApp"
          placeholder="请输入"
          clearable
        >
          <i slot="prefix" class="el-icon-mobile-phone"></i>
        </el-input>
      </el-form-item>
      
      <el-form-item label="Slack" prop="slack">
        <el-input
          v-model="formData.slack"
          placeholder="请输入"
          clearable
        >
          <i slot="prefix" class="el-icon-chat-dot-round"></i>
        </el-input>
      </el-form-item>
      
      <el-form-item label="Discord" prop="discord">
        <el-input
          v-model="formData.discord"
          placeholder="请输入"
          clearable
        >
          <i slot="prefix" class="el-icon-chat-line-round"></i>
        </el-input>
      </el-form-item>
    </el-form>
    <div slot="footer">
      <el-button type="default" size="mini" @click="handleClose">取消</el-button>
      <el-button type="primary" size="mini" :loading="saveLoading" :disabled="saveLoading" @click="handleSave">保存</el-button>
    </div>
  </el-dialog>
</template>

<script>
// 接口
import { contactInfoApi } from "@/api/cw/customer.js";
export default {
  name: "ContactInfoDialog",
  props: {
    show: {
      type: Boolean,
      default: false
    },
    title: {
      type: String,
      default: "客户联系方式"
    },
    width: {
      type: String,
      default: "500px"
    },
    // 接收初始联系方式数据
    contactData: {
      type: Object,
      default: () => ({})
    }

  },
  data() {
     // 邮箱验证函数
     const validateEmail = (rule, value, callback) => {
      if (!value) {
        callback();
        return;
      }
      const emailReg = /^[a-zA-Z0-9]+([-_.][a-zA-Z0-9]+)*@[a-zA-Z0-9]+([-_.][a-zA-Z0-9]+)*\.[a-z]{2,}$/;
      if (!emailReg.test(value)) {
        callback(new Error('请输入正确的邮箱格式'));
      } else {
        callback();
      }
    };
    return {
      saveLoading: false,
      formData: {
        email: '',
        whatsApp: '',
        slack: '',
        discord: ''
      },
      rules: {
        email: [
          { validator: validateEmail, trigger: 'blur' }
        ]
      },
    };
  },
  watch: {
    show(val) {
      if (val) {
        this.$nextTick(() => {
          this.initFormData();
        });
      }
    },
  },
  methods: {
    // 初始化弹窗数据
    initFormData() {
        if (this.contactData) {
            this.formData = {
                email: this.contactData.email ||  '',
                whatsApp: this.contactData.whatsApp || '',
                slack: this.contactData.slack || '',
                discord: this.contactData.discord || ''
            };
        } else {
            this.resetForm();
        };
    },
    handleSave() {
      this.$refs.form.validate((valid) => {
        if (valid) {
            this.saveLoading = true;
            const params = {
                id: this.contactData.id,
                email: this.formData.email,
                whatsApp: this.formData.whatsApp,
                slack: this.formData.slack,
                discord: this.formData.discord
            };
            contactInfoApi(params).then(res=>{
                this.$message.success('更新客户信息成功');
                this.saveLoading = false;
                this.$emit("save", this.formData);
                this.handleClose();
            }).catch(error=>{
                this.$message.error('保存失败：' + (error.msg || '未知错误'));
                this.saveLoading = false;
            });
        }else {
          return false;
        }
      });
    },
    handleClose() {
      this.$emit("update:show", false);
      this.$nextTick(() => {
        this.resetForm();
      });
    },
    // 重置表单
    resetForm() {
      this.formData = {
        email: '',
        whatsApp: '',
        slack: '',
        discord: ''
      };
      if (this.$refs.form) {
        this.$refs.form.clearValidate();
      }
    },
  }
};
</script>

<style scoped lang="scss">
.formbox {
  width: 90%;
}
::v-deep .el-input__prefix {
    left: 10px;
}

::v-deep .el-input__inner {
    padding-left: 35px;
}
::v-deep .el-dialog__body{
    padding: 30px 20px 10px 20px;
}
::v-deep .el-dialog{
    border-radius: 10px;
}

</style>