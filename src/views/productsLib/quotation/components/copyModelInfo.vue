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
      class="form">
      <el-form-item label="客户">
        <el-select
          v-model="formData.cusIds"
          placeholder="请选择客户"
          class="width100"
          clearable collapse-tags multiple filterable size="small">
          <el-option
            v-for="item in merchantOptions"
            :key="item.id"
            :label="item.cusCode"
            :value="item.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="款式代号">
        <el-input
          v-model.trim="formData.skuCode"
          placeholder="请输入款手代号"
          clearable
          size="small"
         @blur="handleQuerySKU(formData.skuCode)"
        />
        <span style="color: #F56C6C">已存在K8071</span>
      </el-form-item>

    </el-form>
    <div slot="footer">
      <el-button type="default" size="mini" @click="handleClose">取消</el-button>
      <el-button type="primary" size="mini" @click="handleSave">确认</el-button>
    </div>
  </el-dialog>
</template>

<script>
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
    }

  },
  data(){
    return {
      formData:{
        cusIds:'', // 客户id
        skuCode: '', // 产品编码
      },
      rules:{},
      merchantOptions: []
    }
  },
  watch: {
    show(val) {
      if (!val) {
        this.resetModelForm();
      }
    }
  },
  methods: {
    handleQuerySKU(val){
      console.log(val);
    },
    handleSave(){
      this.saveLoading = true;
      this.$emit("save", this.formData);
    },
    handleClose(){
      this.$emit("update:show", false);
      this.resetModelForm();
    },
    resetModelForm(){
      this.saveLoading = false;
      Object.keys(this.formData).forEach(e=>{
        this.formData[e] = '';
      })
    }
  }
};
</script>
<style
  scoped
  lang="scss">

</style>
