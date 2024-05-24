<template>
  <div class="productDialog">
    <el-dialog
      title="提示"
      :visible.sync="dialogVisible"
      width="1120px"
      :before-close="handleClose"
      append-to-body
    >
      <el-form :model="queryParams" ref="queryForm" :inline="true">
        <el-form-item label="sku编码:" prop="productSku">
          <el-input
            v-model="queryParams.productSku"
            placeholder="请输入sku编码"
            clearable
            size="small"
            @keyup.enter.native="handleQuery"
          />
        </el-form-item>
        <el-form-item label="商户:" prop="merchantName">
          <el-input
            style="width: 220px"
            v-model="formDate.merchantName"
            placeholder="请选择商户"
            clearable
            size="small"
            @focus="isShowM = true"
            @clear="clearMerchant"
          />
        </el-form-item>
        <el-form-item>
          <el-button
            type="primary"
            icon="el-icon-search"
            size="mini"
            @click="handleQuery"
            >搜索</el-button
          >
          <el-button icon="el-icon-refresh" size="mini" @click="resetQuery"
            >重置</el-button
          >
        </el-form-item>
      </el-form>
      <!-- 列表 -->
      <ProductList
        @addProduct="addProduct"
        ref="ProductList"
        :loading="loading"
        :list="list"
      />

      <!-- 分页 -->
      <pagination
        v-show="total > 0"
        :total="total"
        :pageSizes="[8, 16, 24, 32]"
        :page.sync="queryParams.current"
        :limit.sync="queryParams.size"
        @pagination="getList"
      />
    </el-dialog>
    <merchant-dialog
      :merchantDialogVisible="isShowM"
      v-on:listenMerchantDialog="receiveFromMerchantDialog"
      @closeDialog="isShowM = false"
    />
  </div>
</template>

<script>
import ProductList from "./ProductList.vue";
// import ProductImageList from "./ProductImageList.vue";
import MerchantDialog from "@/views/business/order/MerchantDialog";

import { bindList } from "@/api/purchaseOrder/bind.js";

export default {
  // props: ["merchantId"],
  components: {
    MerchantDialog,
    ProductList
    // ProductImageList
  },
  data() {
    return {
      dialogVisible: false,
      isShowM: false,

      loading: true,
      list: [],
      total: 0,
      queryParams: {
        current: 1,
        size: 16,
        productName: undefined
      },
      formDate: {
        merchantId: "",
        merchantName: ""
      }
    };
  },
  methods: {
    receiveFromMerchantDialog(query) {
      // console.log('query', query)
      this.formDate.merchantId = query.id;
      this.formDate.merchantName = query.name;
    },
    clearMerchant() {
      this.formDate.merchantId = "";
      this.formDate.merchantName = "";
    },
    handleQuery() {
      this.queryParams.current = 1;
      this.getList();
    },
    async getList() {
      const obj = {
        merchantId: this.formDate.merchantId,
        productSku: this.queryParams.productSku,
        current: this.queryParams.current,
        size: this.queryParams.size
      };
      this.loading = true;
      const { data } = await bindList(obj);
      const { total, records } = data;
      this.list = records;
      this.total = Number(total);
      this.loading = false;
    },
    resetQuery() {
      this.clearMerchant();
      this.queryParams = {
        current: 1,
        size: 10,
        productName: undefined
      };
      this.handleQuery();
    },
    open() {
      this.clearMerchant();
      this.handleQuery();
      this.dialogVisible = true;
    },
    handleClose() {
      this.dialogVisible = false;
    },
    // 添加商品到 orderlist
    addProduct(val) {
      this.$emit("addProduct", val);
      console.log(1, val);
      this.handleClose();
    },
    orderPush(item) {
      this.$refs.ProductList.orderPush(item);
    }
  }
};
</script>

<style lang="scss" scoped>
// .productDialog ::v-deep .el-dialog__body {
//  background-color: #f8f8f8;
// }
</style>
