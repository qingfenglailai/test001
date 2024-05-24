<template>
  <div class="checkDialog">
    <el-dialog
      append-to-body
      title="修改运费毛利率"
      width="450px"
      top="30vh"
      :visible.sync="dialogVisible"
      :before-close="handleClose"
    >
      <el-form :model="formDate" ref="queryForm" label-width="auto">
        <el-form-item label="运费毛利率:" prop="shipValue">
          <el-input style="width: 160px" v-model="formDate.shipValue" />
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
import { shipProfitEdit } from "@/api/product/cusproduct.js";
export default {
  data() {
    return {
      dialogVisible: false,
      formDate: {
        shipValue: ""
      }
    };
  },
  methods: {
    handleClose() {
      this.dialogVisible = false;
    },
    open(value) {
      this.dialogVisible = true;
      this.formDate.shipValue = value;
    },
    async submitForm() {
      const data = await shipProfitEdit({
        profit:this.formDate.shipValue
      });
      console.log(data);

      this.$emit("initShipValue");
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
