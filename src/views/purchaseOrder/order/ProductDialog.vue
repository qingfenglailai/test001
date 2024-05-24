<template>
  <div class="productDialog">
    <el-dialog
      title="提示"
      :visible.sync="dialogVisible"
      width="1120px"
      :before-close="handleClose"
      append-to-body
    >
      <el-form
        :model="queryParams"
        ref="queryForm"
        :inline="true"
      >
        <el-form-item label="sku编码：" prop="productSku">
          <el-input
            v-model="queryParams.productSku"
            placeholder="请输入sku编码"
            clearable
            size="small"
            @keyup.enter.native="handleQuery"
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
  </div>
</template>

<script>
import ProductList from "./ProductList.vue";
// import ProductImageList from "./ProductImageList.vue";

import { bindList } from "@/api/purchaseOrder/bind.js";

export default {
  props: ["merchantId"],
  components: {
    ProductList
    // ProductImageList
  },
  data() {
    return {
      dialogVisible: false,
      loading: true,
      list: [],
      total: 0,
      queryParams: {
        current: 1,
        size: 16,
        productName: undefined
      }
    };
  },
  methods: {
    handleQuery() {
      this.queryParams.current = 1;
      this.getList();
    },
    clearCheck() {
      this.$refs.ProductList.clearCheck();
    },
    // async getList() {
    //   this.loading = true;
    //   const { data } = await listProduct(this.queryParams);
    //   const { total, records } = data;
    //   this.list = records;
    //   this.total = Number(total);
    //   this.loading = false;
    // },
    async getList() {
      const obj = {
        merchantId: this.merchantId,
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
      this.queryParams = {
        current: 1,
        size: 10,
        productName: undefined
      };
      this.handleQuery();
    },
    open() {
      this.handleQuery();
      this.dialogVisible = true;
    },
    handleClose() {
      this.dialogVisible = false;
    },
    // 添加商品到 orderlist
    addProduct() {
      this.$emit("addProduct", this.$refs.ProductList.checkDetailList);
      // this.handleClose();
    },
    orderPush(item) {
      this.$refs.ProductList.orderPush(item);
    }
  }
};
</script>

<style lang="scss" scoped>
.productDialog ::v-deep .el-dialog__body {
  background-color: #f8f8f8;
}
</style>
