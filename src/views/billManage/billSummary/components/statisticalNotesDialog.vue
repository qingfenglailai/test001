<template>
  <el-dialog
    title="统计说明"
    :visible="show"
    append-to-body
    :before-close="close"
    width="680px"
  >
    <el-table :data="tableData" border stripe size="small">
      <el-table-column prop="tag" label="标签" width="140" align="center">
        <template slot-scope="{ row }">
          <span :style="{ color: row.color, fontWeight: 'bold' }">{{ row.tag }}</span>
        </template>
      </el-table-column>
      <el-table-column prop="desc" label="说明" />
    </el-table>
    <div slot="footer" class="dialog-footer">
      <el-button type="primary" size="small" @click="close">Close</el-button>
    </div>
  </el-dialog>
</template>
<script>
export default {
  name: "StatisticalNotesDialog",
  props: {
    show: Boolean
  },
  data() {
    return {
      tableData: [
        { tag: "价卡不一致", color: "#909399", desc: "使用物流计费重带入当前订单的价卡计算，算出来的预估运费和物流总成本不相等，则自动打上该标签" },
        { tag: "负利润", color: "#909399", desc: "运费毛利润(RMB)或者账单利润率小于等于0" },
        { tag: "实际利润偏低", color: "#909399", desc: "运费毛利润(RMB)小于账单利润率" },
        { tag: "利润低于平均", color: "#909399", desc: "运费毛利润小于一口价国家平均利润率" },
        { tag: "异常费", color: "#909399", desc: "差=物流计费单-账单重量，重量差 > 0" },
        { tag: "抛重", color: "#909399", desc: "物流计费重=材积重" }
      ]
    };
  },
  methods: {
    close() {
      this.$emit("update:show", false);
    }
  }
};
</script>
<style scoped>
::v-deep .el-dialog__body {
  padding: 20px;
}
</style>
