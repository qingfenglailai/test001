<template>
  <el-form ref="form" :model="user" :rules="rules" label-width="100px">
    <el-form-item label="用户昵称" prop="nickName">
      <el-input v-model="user.nickName" />
    </el-form-item>
    <el-form-item label="手机号码" prop="phonenumber">
      <el-input v-model="user.phonenumber" maxlength="11" />
    </el-form-item>
    <el-form-item label="邮箱" prop="email">
      <el-input v-model="user.email" maxlength="50" />
    </el-form-item>
    <el-form-item label="性别">
      <el-radio-group v-model="user.sex">
        <el-radio label="0">男</el-radio>
        <el-radio label="1">女</el-radio>
      </el-radio-group>
    </el-form-item>
    <el-form-item label="报价员简称">
      <el-input
        v-model="user.quoterAbbr"
        placeholder="请输入报价员简称"
        clearable
        class="sku-input"
      />
    </el-form-item>
    <el-form-item label="采购账号">
      <div class="sku-input-group">
        <el-input
          v-model="purchaseAccount"
          placeholder="请输入采购账号"
          clearable
          class="sku-input"
          @keyup.enter.native="handleCreatCg"
          @blur="handleCreatCg"
        />
        <el-tag
          closable
          @close="handleCloseBySkutag(item)"
          v-for="(item, index) in plateCgzhs" :key="index" type="info">{{ item.purchaseAccount }}</el-tag>
      </div>
    </el-form-item>
    <el-form-item>
      <el-button type="primary" size="mini" @click="submit">保存</el-button>
      <el-button type="danger" size="mini" @click="close">关闭</el-button>
    </el-form-item>
  </el-form>
</template>

<script>
import { updateUserProfile, list1688Account, delete1688Account, add1688Account } from "@/api/system/user";

export default {
  props: {
    user: {
      type: Object
    }
  },
  data() {
    return {
      purchaseAccount: '', // 采购账号输入框
      plateCgzhs:[], // 采购账号tags
      // 表单校验
      rules: {
        nickName: [
          { required: true, message: "用户昵称不能为空", trigger: "blur" }
        ],
        email: [
          { required: true, message: "邮箱地址不能为空", trigger: "blur" },
          {
            type: "email",
            message: "'请输入正确的邮箱地址",
            trigger: ["blur", "change"]
          }
        ],
        phonenumber: [
          { required: true, message: "手机号码不能为空", trigger: "blur" },
          {
            pattern: /^1[3|4|5|6|7|8|9][0-9]\d{8}$/,
            message: "请输入正确的手机号码",
            trigger: "blur"
          }
        ]
      }
    };
  },
  watch:{
    user:{
      handler(val){
        this.get1688Account()
      },
      deep: true,
      immediate: true
    },
  },

  methods: {
    // 创建采购账号
    handleCreatCg(){
      if(!this.purchaseAccount || !(this.user && this.user.userId)){
        return
      }
      add1688Account({
        "purchaseAccount": this.purchaseAccount,
        "userId": this.user.userId
      }).then(res=>{
        this.$message.success('创建成功')
        this.purchaseAccount = '';
        this.get1688Account();
      }).catch(err=>{
        this.purchaseAccount = '';
      })
    },
    handleCloseBySkutag(item){
      delete1688Account(item).then(res=>{
        this.$message.success('删除成功')
        this.get1688Account();
      }).catch(err=>{

      })
    },
    // 获取采购账号
    get1688Account(){
     if(this.user && this.user.userId){
       list1688Account(this.user.userId).then(res=>{
         this.plateCgzhs = res.data || [];
       })
     }

    },


    submit() {
      this.$refs["form"].validate(valid => {
        if (valid) {
          updateUserProfile(this.user).then(response => {
            this.msgSuccess("修改成功");
          });
        }
      });
    },
    close() {
      this.$store.dispatch("tagsView/delView", this.$route);
      this.$router.push({ path: "/index" });
    }
  }
};
</script>
<style lang="scss" scoped>
// SKU输入组
.sku-input-group {
  display: flex;
  align-items: center;
  gap: 10px;

  .sku-input {
    width: 50%;
  }
}
</style>
