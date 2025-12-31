<template>
  <div class="app-container">
    <el-tabs class="el-tabs" v-model="activeName" type="card">
      <el-tab-pane label="采购异常登记" name="Registration"></el-tab-pane>
      <el-tab-pane label="采购异常列表" name="List"></el-tab-pane>
    </el-tabs>
    <keep-alive>
      <component :is="currentTabComponent"></component>
    </keep-alive>
    
  </div>
</template>

<script>
// 组件
import Registration from '../purchaseAbnormal/components/abnormalRegistration.vue';
import List from '../purchaseAbnormal/components/abnormalList.vue';

export default {
  name: 'PurchaseAbnormal',
  components: {
    Registration,
    List
  },
  props: {},
  data() {
    return {
      activeName: 'Registration',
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
    width: 122px;
    text-align: center;
    }
</style>