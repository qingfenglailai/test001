<template>
  <div class="app-container">
    <el-tabs class="el-tabs" v-model="activeTab" type="card">
      <el-tab-pane label="返点积分流水" name="Rebate"></el-tab-pane>
      <el-tab-pane label="其他权益" name="Other"></el-tab-pane>
    </el-tabs>
    <keep-alive :include="keepAliveInclude">
      <component :is="currentTabComponent"></component>
    </keep-alive>
    
  </div>
</template>

<script>
import Rebate from "./components/rebateFlow.vue";
import Other from "./components/otherEquity.vue";
export default {
  name: "EquityFlow",
  components: {
    Rebate,
    Other
  },
  data() {
    return {
      activeTab: "Rebate",
      keepAliveInclude: ["RebateFlow", "OtherEquity"]
    };
  },
  methods: {},
  computed: {
    currentTabComponent() {
      return this.activeTab;
    }
  },
  mounted() {},
  created() {}
};
</script>

<style lang="scss" scoped>
.el-tabs ::v-deep .el-tabs__header .el-tabs__item {
  width: 100px;
  text-align: center;
}
::v-deep .el-tabs .el-tabs__header .el-tabs__item{
  width: 116px!important;
}
</style>
