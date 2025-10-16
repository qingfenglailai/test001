<template>
  <div class="sub-result-dialog">
    <el-dialog
    :visible.sync="dialogVisible"
    :title="dialogTitle"
    width="500px"
    :close-on-click-modal="false"
    @close="closeHandle"
  >
    <div class="result-content">
      <!-- 成功/失败统计 -->
      <div class="result-summary">
        <span style="display: inline-block; width: 4px; height: 16px; background-color: #409EFF;vertical-align: sub;margin-right: 8px;"></span>
        <span>提交结果:</span>
        ( 成功: <span style="color: #409eff;font-weight: 600;">{{ resultData.successNum }}</span> 条;
         失败: <span style="color: #f56c6c; font-weight: 600;">{{ resultData.failedNum }}</span> 条 )
      </div>

      <!-- 失败详情 -->
      <div v-show="resultData.failedDetails.length > 0" class="fail-list">
        <!-- <p style="margin-top: 10px; color: #909399;">失败详情:</p> -->
        <ul style="list-style-type: none; padding-left: 10px;">
          <li v-for="(item, index) in resultData.failedDetails" :key="index" style="padding: 5px 0; color: #F56C6C;">
            {{ item }}
          </li>
        </ul>
      </div>

      <!-- 没有失败时提示 -->
      <!-- <div v-else class="no-fail">
        <p style="color: #666; text-align: center; margin-top: 10px;">全部提交成功！</p>
      </div> -->
    </div>

    <!-- <span slot="footer" class="dialog-footer">
      <el-button type="primary" @click="onConfirm">确 定</el-button>
    </span> -->
  </el-dialog>
  </div>

</template>

<script>
export default {
  name: 'SubResultDialog',
  props: {
    visible: {
      type: Boolean,
      default: false
    },
    dialogTitle: {
      type: String,
      default: '提交聚水潭'
    },
    resultData: {
      type: Object,
      default: () => ({
        successNum: 0,
        failedNum: 0,
        failedDetails: []
      })
    }
  },
  data() {
    return {
      dialogVisible: false,
    };
  },
  watch: {
      visible(newVal) {
        this.dialogVisible = newVal;
      }
    },
  methods: {
    closeHandle(){
      this.$emit('update:visible', false)
    },
  }
};
</script>

<style lang="scss" scoped>
// .sub-result-dialog ::v-deep .el-dialog__body{
//   padding: 10px 20px 30px 20px;
// }
</style>