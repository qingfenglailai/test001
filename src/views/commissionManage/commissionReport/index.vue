<template>
  <div class="app-container commission-report-page">
    <el-tabs class="commission-report-tabs" v-model="activeName" type="card" @tab-click="handleTabClick">
      <el-tab-pane label="客户佣金汇总" name="CusCommissionSummary"></el-tab-pane>
      <el-tab-pane label="客户佣金明细" name="CommissionDetail"></el-tab-pane>
    </el-tabs>
    <div class="tab-content">
      <component
        :is="currentTabComponent"
        :drill-down-params="drillDownParams"
        @navigate-detail="handleNavigateDetail"
        @navigate-summary="handleNavigateSummary"
      />
    </div>
  </div>
</template>

<script>
import CusCommissionSummary from './components/cusCommissionSummary'
import CommissionDetail from './components/commissionDetail'

export default {
  name: 'CommissionReport',
  components: {
    CusCommissionSummary,
    CommissionDetail
  },
  data() {
    return {
      activeName: 'CusCommissionSummary',
      drillDownParams: null
    }
  },
  computed: {
    currentTabComponent() {
      return this.activeName
    }
  },
  created() {
    const tab = this.$route.query.tab
    if (tab === 'detail') {
      this.activeName = 'CommissionDetail'
    }
    const cusId = this.$route.query.cusId
    if (cusId) {
      this.drillDownParams = {
        cusId: Number(cusId),
        cusCode: this.$route.query.cusCode || ''
      }
      this.activeName = 'CommissionDetail'
    }
  },
  methods: {
    handleTabClick() {
      if (this.activeName !== 'CommissionDetail') {
        this.drillDownParams = null
      }
    },
    handleNavigateDetail(params) {
      this.drillDownParams = { ...params }
      this.activeName = 'CommissionDetail'
    },
    handleNavigateSummary() {
      this.activeName = 'CusCommissionSummary'
    }
  }
}
</script>

<style lang="scss" scoped>
.commission-report-page {
  display: flex;
  flex-direction: column;
  height: calc(100vh - 84px);
  overflow: hidden;
  box-sizing: border-box;
}

.commission-report-tabs {
  flex-shrink: 0;

  ::v-deep .el-tabs__header .el-tabs__item {
    width: 120px;
    text-align: center;
  }

  ::v-deep .el-tabs__content {
    display: none;
  }
}

.tab-content {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
</style>
