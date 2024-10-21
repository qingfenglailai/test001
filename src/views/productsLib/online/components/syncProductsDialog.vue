<template>
  <el-dialog
    title="同步产品"
    :visible="show"
    append-to-body
    :before-close="close"
    width="500px"
  >
    <el-form ref="form" :model="formData" :rules="rules" label-width="80px">
      <el-form-item label="客户" prop="merchantId">
        <el-select
          size="small"
          v-model="formData.merchantId"
          filterable
          class="select"
          @change="merchantIdChange"
        >
          <el-option
            :value="item.id"
            :label="item.cusCode"
            v-for="item in customerList"
            :key="item.id"
          ></el-option>
        </el-select>
      </el-form-item>

      <el-form-item label="选择店铺" prop="storeId">
        <el-select
          size="small"
          v-model="formData.storeId"
          placeholder="请选择店铺"
          filterable
          class="select"
        >
          <el-option
            v-for="item in storeOptions"
            :key="item.id"
            :label="item.codeName"
            :value="item.id"
          />
        </el-select>
      </el-form-item>
    </el-form>
    <div slot="footer">
      <el-button type="default" size="mini" @click="close">关闭</el-button>
      <el-button type="primary" size="mini" @click="save" :loading="saveLoading"
        >确认</el-button
      >
    </div>
  </el-dialog>
</template>
<script>
import _ from "lodash";
import { productPlatformSync } from "@/api/productLib/index";
import {listByCustomerId} from '@/api/business/store'
export default {
  name: "SyncProductsDialog",
  props: {
    show: Boolean,
    customerList: Array,

  },
  data() {
    return {
      saveLoading: false,
      formData: {
        merchantId: "",
        storeId: ""
      },
      cloneFormData: {},
      storeOptions:[],
      rules: {
        merchantId: [{ required: true, message: "请选择", trigger: "change" }],
        storeId: [{ required: true, message: "请选择", trigger: "change" }]
      }
    };
  },
  watch: {
    show(val) {
      if (val) {
      } else {
        this.reset();
      }
    }
  },
  mounted() {
    this.cloneFormData = _.cloneDeep(this.formData);
  },
  methods: {
    merchantIdChange(val){

      this.formData.storeId = ''
      listByCustomerId({merchantId:val}).then(res=>{

        this.storeOptions = res.data || []
      })
    },
    reset() {
      this.$refs.form.resetFields();
      this.formData = _.cloneDeep(this.cloneFormData);
    },
    save() {
      this.$refs["form"].validate(valid => {
        if (!valid) {
          return;
        }
        // 发送请求
        this.saveLoading = true;
        productPlatformSync(this.formData)
          .then(res => {
            this.$message.success("同步产品预计需要5-10分钟，请耐心等待！！");
            this.close();
            this.$emit("save");
          })
          .finally(() => {
            this.saveLoading = false;
          });
      });
    },
    close() {
      this.$emit("update:show", false);
    }
  }
};
</script>
<style lang="scss" scoped>
.select {
  width: 100%;
}
</style>
