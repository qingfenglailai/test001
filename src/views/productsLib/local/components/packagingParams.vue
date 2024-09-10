<template>
  <el-form
    ref="form"
    class="section"
    :model="formData"
    :rules="rules"
    label-width="120px"
  >
    <div class="section-title">包装参数</div>
    <div class="section-content">
      <el-row :gutter="24">
        <el-col :span="24">
          <el-form-item label="包装尺寸(cm)">
            <div class="flex-wrap">
              <InputNumber
                size="small"
                placeholder="长"
                v-model="formData.packageLength"
              ></InputNumber>
              <InputNumber
                size="small"
                placeholder="宽"
                v-model="formData.packageWidth"
              ></InputNumber>
              <InputNumber
                size="small"
                placeholder="高"
                v-model="formData.packageHeight"
              ></InputNumber>
            </div>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="包装体积(cm³)">
            <InputNumber
              size="small"
              placeholder="包装体积(cm³)"
              v-model="formData.packageVolume"
            ></InputNumber>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="包装重量(kg)">
            <InputNumber
              size="small"
              placeholder="包装重量"
              v-model="formData.packageWeight"
            ></InputNumber>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="包装数量">
            <InputNumber
              size="small"
              placeholder="请输入包装数量"
              v-model="formData.packageQuantity"
            ></InputNumber>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="包材成本">
            <InputNumber
              size="small"
              placeholder="请输入包材成本"
              v-model="formData.packageCost"
            ></InputNumber>
          </el-form-item>
        </el-col>
      </el-row>
    </div>
  </el-form>
</template>
<script>
import editMixins from "../editMixins";
export default {
  name: "PackagingParams",
  data() {
    return {
      rules: {}
    };
  },
  mixins: [editMixins],
  methods: {}
};
</script>
