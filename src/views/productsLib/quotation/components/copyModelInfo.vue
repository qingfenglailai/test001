<!--复制报价单-->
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
      label-width="80px"
      v-loading="saveLoading"
      class="form">
      <el-form-item label="客户" prop="cusId">
        <el-select
          v-model="formData.cusId"
          placeholder="请选择客户"
          class="width100"
          @change="handleCgCus"
          allow-create
          clearable  filterable size="small">
          <el-option
            v-for="item in merchantOptions"
            :key="item.id"
            :label="item.cusCode"
            :value="item.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="款式代号" prop="styleCode">
        <el-input
          v-model.trim="formData.styleCode"
          placeholder="请输入款式代号"
          clearable
          size="small"
        />
        <span v-if="isRepeatInfo.isRepeat" style="color: #F56C6C">已存在{{ isRepeatInfo.repeatInfo }}</span>
      </el-form-item>

    </el-form>
    <div slot="footer">
      <el-button type="default" size="mini" @click="handleClose">取消</el-button>
      <el-button type="primary" size="mini" @click="handleSave">确认</el-button>
    </div>
  </el-dialog>
</template>

<script>
import {
  getCustomerList
} from "@/api/system/customer";
import {quotationClone, queryStyleCode} from '@/api/productLib/quotation'
export default {
  name: "copyModelInfo",
  props: {
    show: {
      type: Boolean,
      default: false
    },
    type: {
      type: String,
      default: "add"
    },
    data: Array,
    title:{
      type: String,
      default: "报价单复制"
    },
    width:{
      type: String,
      default: "500px"
    },
    // 表格行信息
    itemInfo:{
      type: Object,
      default: () => {}
    }

  },
  data(){
    return {
      saveLoading: false,
      formData:{
        cusId:'', // 客户id
        styleCode: '', // 产品编码
      },
      rules:{
        styleCode: [
          { required: true, message: '请输入款式代号', trigger: 'blur' },
        ],
        cusId: [
          { required: true, message: '请选择客户', trigger: 'change' },
        ],
      },
      merchantOptions: [],
      isRepeatInfo:{
        isRepeat: false,
        repeatInfo: ''
      },
    }
  },
  watch: {
    show(val) {
      if (!val) {
        this.resetModelForm();
      }else {
        this.getMerchantList('isfirst');
       this.$nextTick(()=>{
         this.resetModelForm();
         this.formData.cusId = this.itemInfo.cusId;
         this.formData.id = this.itemInfo.id;
       })
      }
    }
  },
  methods: {
    handleCgCus(val){
      this.formData.cusCode = '';
      let matched = false;
      this.merchantOptions.forEach(e=>{
        if(e.id == val){
          this.formData.cusCode = e.cusCode;
          matched = true;
        }
      })
      // 手动输入时未找到匹配选项，将输入值直接作为 cusCode
      if (!matched && val) {
        this.formData.cusCode = val;
      }
      this.handleQuerySKU(this.formData.cusCode);
    },
    // 获取商户列表
    getMerchantList(isfirst) {
      getCustomerList().then(res => {
        this.merchantOptions = res.data;
        if(isfirst){
          this.$nextTick(()=>{
            this.handleCgCus(this.formData.cusId);
          })
        }
      });
    },
    handleQuerySKU(val){
      if(!val){
        this.$message.warning('该客户没有客户编码，请先添加客户编码');
        return
      }
      this.saveLoading = true;
      val && queryStyleCode(val).then(res=>{
        this.saveLoading = false;
        if(res.data){
          this.isRepeatInfo.isRepeat = true;
          const nums = res.data.match(/\d+/g).pop() + '';
          let index = res.data.lastIndexOf(nums);
          const ovj = res.data.slice(0,index);
          this.formData.styleCode = ovj + (nums * 1 + 1);
          this.isRepeatInfo.repeatInfo = res.data;
        }else {
          this.isRepeatInfo.isRepeat = false;
          this.isRepeatInfo.repeatInfo = '';
          this.formData.styleCode = '';
        }
      })
    },
    handleSave(){
      this.$refs["form"].validate((valid) => {
        if (valid) {
          this.$confirm('是否确认复制报价单?', "警告", {
            confirmButtonText: "确定",
            cancelButtonText: "取消",
            type: "warning"
          }).then(() => {
            this.saveLoading = true;
            this.handleCgCus(this.formData.cusId);
            // 判断是否从下拉选项中选择（选择时 cusId 为数字 id，手动输入时为字符串）
            const isSelectedFromOptions = this.merchantOptions.some(e => e.id == this.formData.cusId);
            const payload = {
              ...this.formData,
              cusId: isSelectedFromOptions ? this.formData.cusId : 0
            };
            quotationClone(payload).then(res=>{
              this.$message.success('复制成功');
              this.saveLoading = false;
              this.$emit("copySuccess", true);
            }).catch(err=>{
              this.saveLoading = false;
            })

            }).catch(()=> {
            this.saveLoading = false;
            this.$message({
              type: 'info',
              message: '已取消复制'
            })
          })
        } else {
          this.$message.warning('请输入所有必填项');
          console.log('error submit!!');
          return false;
        }
      })


      // quotationClone()
    },
    handleClose(){
      this.$emit("copySuccess", false);
      this.resetModelForm();
    },
    resetModelForm(){
      this.saveLoading = false;
      Object.keys(this.formData).forEach(e=>{
        this.formData[e] = '';
      })
      this.$refs["form"].resetFields();
    }
  }
};
</script>
<style
  scoped
  lang="scss">

</style>
