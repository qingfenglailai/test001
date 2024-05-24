<template>
  <div class="checkDialog">
    <el-dialog
      append-to-body
      title="编辑总打包费($)"
      width="450px"
      top="30vh"
      :visible.sync="dialogVisible"
      :before-close="handleClose"
    >
      <el-form :model="formDate" ref="queryForm" label-width="auto">
        <el-form-item label="实际总打包费:" prop="ccTotalPackingChargeReal">
          <el-input
            style="width: 160px"
            v-model="formDate.ccTotalPackingChargeReal"
          />
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="dialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="submitForm">确认</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
export default {
  data() {
    return {
      dialogVisible: false,
      formDate: {
        ccTotalPackingChargeReal: ""
      }
    };
  },
  methods: {
    handleClose() {
      this.dialogVisible = false;
    },
    open(value) {
      this.dialogVisible = true;
      this.formDate.ccTotalPackingChargeReal = value;
    },
    submitForm() {
      this.$emit("editCalcOpts", this.formDate.ccTotalPackingChargeReal);
      this.handleClose();
    }
  }
};
</script>

<style lang="scss" scoped>
.vCode {
  display: flex;
  justify-content: space-between;
}
.text {
  // line-height: 36px;
  font-size: 14px;
  color: #666;
  margin-top: 5px;
  margin-left: 8px;
  span {
    font-size: 18px;
  }
}
.itemValue {
  font-size: 18px;
  //   font-weight: 700;
  color: #333;
}
.balance {
  font-weight: 700;
}
</style>
