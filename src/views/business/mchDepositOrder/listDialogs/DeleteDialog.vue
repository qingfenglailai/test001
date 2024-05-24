<template>
  <div>
    <el-dialog
      title="确认删除"
      :visible.sync="dialogVisible"
      width="400px"
      :before-close="handleClose"
    >
      <span class="text">此操作将永久删除此订单，确认删除吗？</span>
      <span slot="footer" class="dialog-footer">
        <el-button @click="dialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="submitForm"
          >确 定</el-button
        >
      </span>
    </el-dialog>
  </div>
</template>

<script>
import { deleteOrder } from "@/api/product/orderproduct.js";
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
      this.orderId = "";
      this.dialogVisible = false;
    },
    async submitForm() {
      // try {
      if (this.orderId) {
        await deleteOrder({
          id: this.orderId
        });
        this.$message.success("删除成功");
      }
      this.dialogVisible = false;
      this.$emit("init");
      // } catch (error) {
      //   this.$message.error("删除失败");
      // }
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
