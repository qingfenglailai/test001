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
        label-width="68px"
      >
        <el-form-item label="商品名" prop="email">
          <el-input
            v-model="queryParams.productName"
            placeholder="请输入商品名称"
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
      <!-- <ProductList ref="ProductList" :loading="loading" :list="list" /> -->
      <ProductImageList
        ref="ProductList"
        @addProduct="addProduct"
        :loading="loading"
        :list="list"
      ></ProductImageList>
      <!-- 分页 -->
      <pagination
        v-show="total > 0"
        :total="total"
        :pageSizes="[8, 16, 24, 32]"
        :page.sync="queryParams.current"
        :limit.sync="queryParams.size"
        @pagination="getList"
      />

      <!-- <span slot="footer" class="dialog-footer">
        <el-button @click="handleClose">取 消</el-button>
        <el-button type="primary" @click="addProduct">确 定</el-button>
      </span> -->
    </el-dialog>
  </div>
</template>

<script>
// import ProductList from "./ProductList.vue";
import ProductImageList from "./ProductImageList.vue";

import { listProduct } from "@/api/product/cusproduct.js";

export default {
  components: {
    // ProductList,
    ProductImageList
  },
  props: {},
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
      this.$refs.ProductImageList.clearCheck();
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
        current: this.queryParams.current,
        size: this.queryParams.size,
        name: this.queryParams.productName
      };
      this.loading = true;
      const { data } = await listProduct(obj);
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
