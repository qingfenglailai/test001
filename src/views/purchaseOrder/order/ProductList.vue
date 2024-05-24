<template>
  <div>
    <el-table v-loading="loading" height="calc(100vh - 400px)" :data="list">
      <el-table-column
        label="序号"
        type="index"
        show-overflow-tooltip
        width="50"
      />
      <el-table-column label="图片" min-width="80" class="imgClass">
        <template slot-scope="scope">
           <el-image :src="scope.row.mainImg" :style="`width:80px;height:80px;`"></el-image>
          <!-- <img
            style="width:100%"
            v-if="scope.row.mainImg"
            :src="scope.row.mainImg"
            alt="no img found"
          />
          <img
            style="width:100%"
            v-else
            src="../../../assets/images/noImage.jpg"
            alt="no img found"
          /> -->
        </template>
      </el-table-column>
      <!-- <el-table-column label="类型" prop="quantity"></el-table-column> -->
      <el-table-column
        show-overflow-tooltip
        label="productSku"
        prop="productSku"
      ></el-table-column>
      <el-table-column label="SKU" prop="productTitle"></el-table-column>
      <el-table-column label="重量" prop="productWeight"></el-table-column>
      <el-table-column
        label="价格"
        prop="productDeclaredValue"
      ></el-table-column>
      <el-table-column min-width="100" label="操作">
        <template slot-scope="scope">
          <el-checkbox
            :value="checkList.includes(scope.row.id)"
            @change="orderPush(scope.row.id, scope.row)"
            >添加到订单</el-checkbox
          >
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<script>
export default {
  props: {
    list: {
      type: Array,
      default: () => []
    },
    loading: {
      type: Boolean,
      default: true
    }
  },
  data() {
    return {
      checkList: [],
      checkDetailList: []
    };
  },
  methods: {
     clearCheck(){
      this.checkList = []
      this.checkDetailList = []
      this.$emit('addProduct')
    },
    orderPush(id, item) {
      const index = this.checkList.indexOf(id);
      // 获取勾选的id
      if (index !== -1) {
        this.checkList.splice(index, 1);
        this.checkDetailList.splice(index, 1);
      } else {
        this.checkList.push(id);
        // 获取勾选的sku详情
        // const { data } = await detailProduct(id);
        const data = { ...item };
        // 默认数量为 1
        data.price = item.productDeclaredValue;
        data.quantity = 1;
        this.checkDetailList.push(data);
      }
      this.$emit("addProduct");
    }
  }
};
</script>

<style lang="scss" scoped></style>
