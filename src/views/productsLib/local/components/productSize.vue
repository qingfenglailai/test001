<template>
  <el-form
    ref="form"
    class="section"
    :model="formData"
    :rules="rules"
    label-width="100px"
  >
    <div class="section-title">产品尺寸</div>
    <div class="section-content">
      <el-row :gutter="24">
        <el-col :span="24">
          <el-form-item label="产品尺寸(cm)">
            <div class="flex-wrap">
              <InputNumber
                size="small"
                placeholder="长"
                v-model="formData.length"
              />
              <InputNumber
                size="small"
                placeholder="宽"
                v-model="formData.width"
              ></InputNumber>
              <InputNumber
                size="small"
                placeholder="高"
                v-model="formData.height"
              ></InputNumber>
            </div>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="体积(cm³)">
            <InputNumber
              size="small"
              placeholder="体积(cm³)"
              v-model="formData.volume"
            ></InputNumber>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="重量(kg)">
            <InputNumber
              size="small"
              :decimalLength="3"
              placeholder="重量(kg)"
              v-model="formData.weight"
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
  name: "ProductSize",
  data() {
    return {
      rules: {}
    };
  },
  mixins: [editMixins],
  methods: {}
};
</script>
