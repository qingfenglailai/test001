<template>
  <div>
    <div class="checkDialog">
      <el-dialog
        title="创建采购商品订单"
        width="400px"
        top="30vh"
        :visible.sync="dialogVisible"
        :before-close="handleClose"
      >
        <el-form :model="queryParams" ref="queryForm" label-width="68px">
          <el-form-item label="商户名:" prop="merchantName">
            <el-input
              v-model="queryParams.merchantName"
              placeholder="请选择商户"
              clearable
              @focus="clkShowM"
              @clear="clearMerchant"
            />
          </el-form-item>
        </el-form>
        <span slot="footer" class="dialog-footer">
          <el-button @click="dialogVisible = false">取 消</el-button>
          <el-button type="primary" @click="goDetail">下一步</el-button>
        </span>
      </el-dialog>
    </div>

    <!-- 订单创建详情页面 -->
    <create-order-dialog
      :detailform="queryParams"
      @initOrderList="initOrderList"
      ref="CreateOrderDialog"
    />

    <MerchantDialog
      :merchantDialogVisible="isShowM"
      v-on:listenMerchantDialog="receiveFromMerchantDialog"
      @closeDialog="closeMerchant"
    />
  </div>
</template>

<script>

import MerchantDialog from "@/views/business/order/MerchantDialog";
import CreateOrderDialog from "./CreateOrderDialog.vue";
import dayjs from "dayjs";

export default {
  components: {
    CreateOrderDialog,
    MerchantDialog
  },
  props: {},
  data() {
    return {
      dialogVisible: false,
      isShowM: false,
      queryParams: {
        merchantName: "",
        merchantId: "",
        storeId: "",
        storeName: ""
      },
    };
  },
  methods: {
    open() {
      this.clearMerchant();
      this.dialogVisible = true;
    },
    handleClose() {
      this.dialogVisible = false;
    },
    initOrderList() {
      this.handleClose();
      this.$emit("initOrderList");
    },
    receiveFromMerchantDialog(query) {
      this.clearMerchant();
      this.queryParams = { ...query };
      this.queryParams.createTimeFmt = dayjs().format("YYYY-MM-DD HH:mm");
      this.queryParams.merchantId = query.id;
      this.queryParams.merchantName = query.name;
    },
    clearMerchant() {
      this.queryParams = {
        merchantName: "",
        merchantId: "",
        storeId: "",
        storeName: ""
      };
      this.storeOptions = [];
    },
    closeMerchant() {
      this.isShowM = false;
    },
    clkShowM() {
      this.isShowM = true;
    },
    goDetail() {
      if (!this.queryParams.merchantId) {
        this.$message({
          type: "info",
          message: "请选择商户！"
        });
      } else {
        this.$refs.CreateOrderDialog.open();
      }
    }
  }
};
</script>

<style lang="scss" scoped>
.el-dialog:not(.is-fullscreen) {
  margin-top: 30vh !important;
}
.checkDialog ::v-deep .el-dialog__body {
  padding: 20px 20px 0 30px;
}
</style>
