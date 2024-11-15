<template>
  <div class="app-container">
    客户账单
  </div>
  <!-- <div class="app-container">
    <el-tabs class="el-tabs" v-model="activeName" type="card">
      <el-tab-pane label="汇总" name="Summary"></el-tab-pane>
      <el-tab-pane label="账单明细" name="BillDetail"></el-tab-pane>
    </el-tabs>
    <component :is="currentTabComponent"></component>
  </div> -->
</template>

<script>
import Summary from './components/summary'
import BillDetail from './components/billDetail'

export default {
  name: 'CustomerBilling',
  components: {
    Summary,
    BillDetail
  },
  props: {},
  data() {
    return {
        activeName: 'Summary'
    };
  },
  computed: {
    currentTabComponent () {
      return this.activeName
    }
  },
  methods: {}
};
</script>

<style lang="scss" scoped>
.el-tabs ::v-deep .el-tabs__header .el-tabs__item{
  width: 100px;
  text-align: center;
}
</style>