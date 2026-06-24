<template>
  <el-dialog
    title="更新结果"
    :visible="show"
    :before-close="close"
    width="520px"
    append-to-body
  >
    <div>
      <div class="result-title">
        成功：<span style="color: #67c23a; font-weight: bold;">{{ resultData.successNum || 0 }}</span> 条，
        失败：<span style="color: #f56c6c; font-weight: bold;">{{ resultData.failedNum || 0 }}</span> 条
      </div>
      <div v-if="resultData.failedDetails && resultData.failedDetails.length > 0" style="margin-top: 12px;">
        <p style="font-weight: bold; margin-bottom: 6px;">失败详情：</p>
        <div style="max-height: 300px; overflow-y: auto; background: #fef0f0; padding: 10px; border-radius: 4px; border: 1px solid #fde2e2;">
          <p v-for="(detail, index) in resultData.failedDetails" :key="index" style="margin: 4px 0; color: #f56c6c; font-size: 13px;">
            {{ (index + 1) + '、' + detail }}
          </p>
        </div>
      </div>
    </div>
    <div slot="footer">
      <el-button type="primary" size="small" @click="close">确定</el-button>
    </div>
  </el-dialog>
</template>
<script>
export default {
  name: "UpdateBillResultDialog",
  props: {
    show: Boolean,
    resultData: {
      type: Object,
      default: () => ({
        successNum: 0,
        failedNum: 0,
        failedDetails: []
      })
    }
  },
  methods: {
    close() {
      this.$emit("update:show", false);
    }
  }
};
</script>
<style lang="scss" scoped>
.result-title {
  font-size: 14px;
  line-height: 40px;
  display: flex;
  align-items: center;
  &::before {
    content: "";
    display: block;
    width: 4px;
    height: 14px;
    background: #409eff;
    border-radius: 1px;
    margin-right: 10px;
    flex-shrink: 0;
  }
}
</style>
