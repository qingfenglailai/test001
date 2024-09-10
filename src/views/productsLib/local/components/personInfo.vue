<template>
  <el-form
    ref="form"
    class="section"
    :model="formData"
    :rules="rules"
    label-width="100px"
  >
    <div class="section-title">人员信息</div>
    <div class="section-content">
      <el-row :gutter="24">
        <el-col :span="8">
          <el-form-item label="业务开发">
            <el-input
              size="small"
              placeholder="请选择"
              v-model="formData.businessRelationUserId"
            ></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="业务维护">
            <el-input
              size="small"
              placeholder="请选择"
              disabled
              v-model="formData.businessRelationAssistantId"
            ></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="采购">
            <el-input
              size="small"
              placeholder="请选择"
              disabled
              v-model="formData.businessRelationBuyerId"
            ></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="订单">
            <el-input
              size="small"
              placeholder="请选择"
              disabled
              v-model="formData.businessRelationOrderPeopleId"
            ></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="财务">
            <el-input
              size="small"
              placeholder="请选择"
              disabled
              v-model="formData.businessRelationFinanceId"
            ></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="质检">
            <el-input
              size="small"
              placeholder="请选择"
              disabled
              v-model="formData.businessRelationQualityCheckerId"
            ></el-input>
          </el-form-item>
        </el-col>
      </el-row>
    </div>
  </el-form>
</template>
<script>
import editMixins from "../editMixins";
export default {
  name: "PersonInfo",
  data() {
    return {
      rules: {}
    };
  },
  mixins: [editMixins],
  methods: {}
};
</script>
