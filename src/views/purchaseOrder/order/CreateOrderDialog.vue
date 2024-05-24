<template>
  <el-dialog
    :visible.sync="dialogVisible"
    :fullscreen="true"
    :before-close="handleClose"
  >
    <div slot="title" style="font-size:16px;">
      <p class="title">采购商品订单 purchase order</p>
    </div>
    <!-- 表格 -->
    <el-form ref="form" :model="detailform" label-width="130px">
      <el-row>
        <el-col :span="4">
          <el-form-item label="商户名:">
            <span>{{ detailform.name }}</span>
          </el-form-item>
        </el-col>
        <!-- <el-col :span="4">
          <el-form-item label="账号别名:">
            <span>Shopify</span>
          </el-form-item>
        </el-col> -->
        <!-- <el-col :span="4">
          <el-form-item label="仓库代码:">
            <span>{{ detailform.outerOrderNo }}</span>
          </el-form-item>
        </el-col> -->
        <el-col :span="4">
          <el-form-item label="手机号码/电话:">
            <span>{{ detailform.phone }}</span>
          </el-form-item>
        </el-col>
        <el-col :span="4">
          <el-form-item label="收件人邮箱:">
            <span>{{ detailform.email }}</span>
          </el-form-item>
        </el-col>
        <el-col :span="4">
          <el-form-item label="日期:">
            <span>{{ detailform.createTimeFmt }}</span>
          </el-form-item>
        </el-col>
        <el-col :span="4">
          <el-form-item label="余额:">
            <span class="balance">${{ detailform.balance }}</span>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>

    <!-- 列表 -->
    <ProductOrderList
      :list="list"
      :balance="Number(detailform.balance)"
      @addProductOpen="addProductOpen"
      @deleteProduct="deleteProduct"
    ></ProductOrderList>

    <ProductDialog :merchantId='detailform.merchantId' @addProduct="addProduct" ref="ProductDialog"></ProductDialog>

    <span slot="footer" class="dialog-footer">
      <el-button @click="handleClose">关 闭</el-button>
      <el-button type="primary" @click="submitOrder">确 认</el-button>
    </span>
  </el-dialog>
</template>

<script>
import ProductOrderList from "./ProductOrderList";
import ProductDialog from "./ProductDialog";
import { createOrder } from "@/api/purchaseOrder/order.js";

export default {
  components: {
    ProductOrderList,
    ProductDialog
  },
  props: {
    detailform: {
      type: Object,
      default: () => {
        return {};
      }
    }
  },
  data() {
    return {
      dialogVisible: false,
      list: []
    };
  },
  methods: {
    open() {
      this.dialogVisible = true;
    },
    handleClose() {
      this.dialogVisible = false;
      this.$refs.ProductDialog.clearCheck()
    },
    // 提交订单
    async submitOrder() {
      if (this.list.length === 0) {
        this.$message.info("请添加商品！");
        return;
      }
      if (
        this.list.some(item => {
          return item.price==='';
        })
      ) {
        this.$message.error("商品价格不能为空！");
        return;
      }
      const arr = this.list.map(item => {
        return {
          price: item.price,
          quantity: item.quantity,
          skuRelationId: item.id
        };
      });
      const obj = {
        merchantId: this.detailform.merchantId,
        skuPriceList: arr
      };
      try {
        const data = await createOrder(obj);
        this.$message.success("创建订单成功！");
        console.log(data);
        this.handleClose();
        this.$emit("initOrderList");
      } catch (error) {
        console.log(error);
      }
    },
    // 合并
     mergeArrays(arr1, arr2) {
      const ids = new Set(arr1.map(obj => obj.id));
      const filteredArr2 = arr2.filter(obj => !ids.has(obj.id));
      const mergedArray = arr1.concat(filteredArr2);
      return mergedArray;
    },
    // 添加
    addProduct(arr) {
      this.list = arr;
    },
    // 删除
    deleteProduct(id) {
      // const index = this.list.findIndex(obj => obj.id === id);
      // this.list.splice(index, 1);
      this.$refs.ProductDialog.orderPush(id);
    },
    addProductOpen() {
      this.$refs.ProductDialog.open();
    }
  }
};
</script>

<style lang="scss" scoped>
.title {
  text-align: center;
  font-size: 30px;
  font-weight: 600;
  margin-bottom: 0;
}
.balance {
  font-size: 30px;
  line-height: 10px;
}
</style>
