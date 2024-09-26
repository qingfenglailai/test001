<template>
  <el-form
    ref="form"
    class="section"
    :model="formData"
    :rules="rules"
    label-width="100px"
  >
    <div class="section-title">申报信息</div>
    <div class="section-content">
      <el-row :gutter="24">
        <el-col :span="12">
          <el-form-item label="申报中文名称" prop="submitNameCn">
            <el-input size="small" v-model="formData.submitNameCn"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="申报英文名" prop="submitNameEn">
            <el-input size="small" v-model="formData.submitNameEn"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="申报金额($)" prop="submitMoney">
            <InputNumber
              size="small"
              v-model="formData.submitMoney"
            ></InputNumber>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="申报重量(kg)" prop="submitWeight">
            <InputNumber
              size="small"
              v-model="formData.submitWeight"
            ></InputNumber>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="海关编码" prop="customsTariffCode">
            <el-input
              size="small"
              v-model="formData.customsTariffCode"
            ></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item label="特殊属性" prop="optionList">
            <el-checkbox-group v-model="formData.optionList">
              <el-checkbox
                :label="item.value"
                v-for="item in attrs"
                :key="item.value"
                >{{ item.label }}</el-checkbox
              >
            </el-checkbox-group>
          </el-form-item>
        </el-col>
      </el-row>
    </div>
  </el-form>
</template>
<script>
import editMixins from "../editMixins";
export default {
  name: "productDeclarationInfo",
  data() {
    return {
      rules: {},
      arr: ["electric"],
      attrs: [
        {
          label: "含电",
          value: "electric"
        },
        {
          label: "含磁",
          value: "magnetic"
        },
        {
          label: "液体化妆品",
          value: "liquid"
        },
        {
          label: "非液体化妆品",
          value: "notLiquid"
        }
      ]
    };
  },
  mixins: [editMixins],

  methods: {}
};
</script>
