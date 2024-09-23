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
            <div class="flex-wrap" style="height: 36px">
              <InputNumber
                size="small"
                type="number"
                v-model="formData.costPrice"
                disabled
              ></InputNumber>
              <el-button type="text" v-if="productId" @click="show = true"
                >历史成本价</el-button
              >
            </div>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="采购均价(RMB)" prop="avgCostPrice">
            <InputNumber
              size="small"
              type="number"
              v-model="formData.avgCostPrice"
              disabled
            ></InputNumber>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="最新采购价(RMB)" prop="newestCostPrice">
            <InputNumber
              size="small"
              type="number"
              v-model="formData.newestCostPrice"
              disabled
            ></InputNumber>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="最低采购价(RMB)" prop="lowertCostPrice">
            <InputNumber
              size="small"
              type="number"
              v-model="formData.lowertCostPrice"
              disabled
            ></InputNumber>
          </el-form-item>
        </el-col>
      </el-row>
    </div>
    <HistoricalCostDialog
      :show.sync="show"
      :id="productId"
    ></HistoricalCostDialog>
  </el-form>
</template>
<script>
import editMixins from "../editMixins";
import HistoricalCostDialog from "./historicalCostDialog";
export default {
  name: "CostInfo",
  components: { HistoricalCostDialog },
  data() {
    return {
      rules: {},
      productId: "",
      show: false
    };
  },

  mixins: [editMixins],
  created() {
    this.productId = this.$route.query.id;
  },
  methods: {}
};
</script>
