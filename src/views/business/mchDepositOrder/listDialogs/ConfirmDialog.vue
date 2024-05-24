<template>
  <div>
    <el-dialog
      title="确认订单"
      :visible.sync="dialogVisible"
      width="400px"
      :before-close="handleClose"
    >
      <span class="text">是否代替客户确认订单？</span>
      <span slot="footer" class="dialog-footer">
        <el-checkbox class="checkBox" v-model="checked"
          >同时发送邮件给客户</el-checkbox
        >
        <div>
          <el-button @click="dialogVisible = false">取 消</el-button>
          <el-button type="primary" @click="submitForm">确 定</el-button>
        </div>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import { confirmOrder } from "@/api/product/orderproduct.js";
export default {
  data() {
    return {
      orderId: "",
      dialogVisible: false,
      checked: false
    };
  },
  methods: {
    open(row) {
      const { id } = row;
      this.orderId = id;
      this.dialogVisible = true;
    },
    handleClose() {
      this.orderId = ''
      this.dialogVisible = false;
    },
    async submitForm() {
      try {
        if (this.orderId) {
          await confirmOrder({
            orderId: this.orderId
          });
          this.$message.success("提交成功");
        }
        this.dialogVisible = false;
        this.$emit('init')
      } catch (error) {
        this.$message.error("提交失败");
        console.log(error)
      }
    }
  }
};
</script>

<style lang="scss" scoped>
::v-deep .el-dialog:not(.is-fullscreen) {
  margin-top: 30vh !important;
}
.dialog-footer {
  margin: 0 10px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.text {
  font-size: 16px;
  // font-weight: 700;
}
.checkBox {
  transform: scale(1.1);
}
</style>
