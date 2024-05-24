<template>
  <div>
    <el-dialog
      title="确认发送"
      :visible.sync="dialogVisible"
      width="400px"
      :before-close="handleClose"
    >
      <span class="text">订单已生成，是否发送邮件通知客户？</span>
      <span slot="footer" class="dialog-footer">
        <el-button @click="dialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="dialogVisible = false"
          >确 定</el-button
        >
      </span>
    </el-dialog>
  </div>
</template>

<script>
export default {
  data() {
    return {
      dialogVisible: false,
      checked: false
    };
  },
  methods: {
    open() {
      this.dialogVisible = true;
    },
    handleClose() {
      this.dialogVisible = false;
    }
  }
};
</script>

<style lang="scss" scoped>
::v-deep .el-dialog:not(.is-fullscreen) {
  margin-top: 30vh !important;
}
.text {
  font-size: 16px;
}

</style>
