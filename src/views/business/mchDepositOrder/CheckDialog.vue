<template>
  <div>
    <div class="checkDialog">
      <el-dialog
        title="创建寄存商品订单"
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
          <el-form-item label="店铺:" prop="storeName">
            <el-select
              @change="changeStore"
              style="width:100%"
              v-model="queryParams.storeName"
              placeholder="请选择"
            >
              <el-option
                v-for="item in storeOptions"
                :key="item.value"
                :label="item.label"
                :value="item"
              >
              </el-option>
            </el-select>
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
import { listByMerchantId } from "@/api/business/store.js";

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
      storeOptions: []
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
    // 获取商户列表
    async initStore() {
      try {
        const { data } = await listByMerchantId(this.queryParams.merchantId);
        this.storeOptions = data.map(item => {
          return {
            value: item.id,
            label: item.codeName
          };
        });
        if (this.storeOptions.length) {
          this.changeStore(this.storeOptions[0]);
        } else {
          this.$message.info("未查询到该商户下拥有的店铺");
        }
      } catch (error) {
        console.dir(error);
      }
    },
    changeStore(item) {
      const obj = { storeId: item.value, storeName: item.label };
      this.queryParams = { ...this.queryParams, ...obj };
    },
    receiveFromMerchantDialog(query) {
      this.clearMerchant();
      this.queryParams = { ...query };
      // 初始化选项
      this.queryParams.createTimeFmt = dayjs().format("YYYY-MM-DD HH:mm");
      this.queryParams.merchantId = query.id;
      this.queryParams.merchantName = query.name;
      this.initStore();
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
      if (!this.queryParams.merchantId || !this.queryParams.storeId) {
        this.$message({
          type: "info",
          message: "请选择店铺！"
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
