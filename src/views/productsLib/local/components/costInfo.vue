<template>
  <el-form
    ref="form"
    class="section"
    :model="formData"
    :rules="rules"
    label-width="140px"
  >
    <div class="section-title">成本信息</div>
    <div class="section-content">
      <el-row :gutter="24">
        <el-col :span="12">
          <el-form-item label="成本价(RMB)" prop="costPrice">
            <div class="flex-wrap">
              <InputNumber
                size="small"
                type="number"
                v-model="formData.costPrice"
              ></InputNumber>
              <el-button type="text">历史成本价</el-button>
            </div>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="采购均价(RMB)" prop="purchaseAverage">
            <InputNumber
              size="small"
              type="number"
              v-model="formData.purchaseAverage"
            ></InputNumber>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="最新采购价(RMB)" prop="purchaseLastest">
            <InputNumber
              size="small"
              type="number"
              v-model="formData.purchaseLastest"
            ></InputNumber>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="最低采购价(RMB)" prop="purchaseLowest">
            <InputNumber
              size="small"
              type="number"
              v-model="formData.purchaseLowest"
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
  name: "CostInfo",
  data() {
    return {
      rules: {}
    };
  },
  mixins: [editMixins],
  methods: {}
};
</script>
