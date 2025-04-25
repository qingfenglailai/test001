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
        <el-col :span="8" v-for="(item, key) in list" :key="key">
          <el-form-item :label="item.label">
            <el-select
              size="small"
              placeholder="请选择"
              v-model="formData[item.key]"
              multiple
              clearable
              filterable
            >
              <el-option
                :label="option.nickName"
                :value="option.userId"
                :key="option.userId"
                v-for="option in userInfoOptions"
              ></el-option>
            </el-select>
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
      rules: {},
      list: [
        {
          label: "业务开发",
          key: "businessRelationUserId"
        },
        {
          label: "业务维护",
          key: "businessRelationAssistantId"
        },
        {
          label: "采购",
          key: "businessRelationBuyerId"
        },
        {
          label: "订单",
          key: "businessRelationOrderPeopleId"
        },
        {
          label: "财务",
          key: "businessRelationFinanceId"
        },
        {
          label: "质检",
          key: "businessRelationQualityCheckerId"
        }
      ]
    };
  },
  props: {
    userInfoOptions: Array
  },

  mixins: [editMixins],
  methods: {}
};
</script>
