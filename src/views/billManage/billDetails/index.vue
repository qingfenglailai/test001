<template>
  <div class="app-container">
    <el-tabs class="el-tabs" v-model="activeName" type="card">
      <el-tab-pane label="订单" name="Order"></el-tab-pane>
      <el-tab-pane label="售后" name="AfterSale"></el-tab-pane>
      <el-tab-pane label="其他" name="Other"></el-tab-pane>
      <el-tab-pane label="佣金" name="Commission"></el-tab-pane>
    </el-tabs>
    <keep-alive>
      <component :is="currentTabComponent"></component>
    </keep-alive>
    
  </div>
</template>

<script>

import Order from '../billDetails/components/billOrderDetails';
import AfterSale from '../billDetails/components/billAfterSale.vue';
import Other from '../billDetails/components/billOtherDetails';
import Commission from '../billDetails/components/billCommissionDetails';

export default {
  name: 'BillDetails',
  components: {
    Order,
    AfterSale,
    Other,
    Commission
  },
  data () {
    return {
      activeName: 'Order',
    }
  },
  computed: {
    currentTabComponent () {
      return this.activeName
    }
  },
  watch: {
    '$route.query.tab'(tab) {
      if (tab) this.activeName = tab;
    },
  },
  activated() {
    if (this.$route.query.tab) {
      this.activeName = this.$route.query.tab;
    }
  },
  created () {
    if (this.$route.query.tab) {
      this.activeName = this.$route.query.tab;
    }
  },
}
</script>

<style lang="scss" scoped>
.el-tabs ::v-deep .el-tabs__header .el-tabs__item{
  width: 100px;
  text-align: center;
}
</style>
