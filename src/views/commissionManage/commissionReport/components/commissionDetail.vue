<template>
  <div class="commission-detail-placeholder">
    <el-empty :description="emptyDescription">
      <el-button
        v-if="drillDownParams && drillDownParams.cusCode"
        type="primary"
        size="small"
        @click="$emit('navigate-summary')"
      >返回客户佣金汇总</el-button>
    </el-empty>
  </div>
</template>

<script>
export default {
  name: 'CommissionDetail',
  props: {
    drillDownParams: {
      type: Object,
      default: null
    }
  },
  computed: {
    emptyDescription() {
      if (this.drillDownParams && this.drillDownParams.cusCode) {
        return `佣金明细功能开发中（客户：${this.drillDownParams.cusCode}）`
      }
      return '佣金明细功能开发中'
    }
  }
}
</script>

<style lang="scss" scoped>
.commission-detail-placeholder {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 400px;
}
</style>
