<template>
  <div>
    <el-table
      v-loading="loading"
      height="calc(100vh - 400px)"
      :data="list"
      @row-click="rowClick"
    >
      <!-- <el-table-column
        label="序号"
        type="index"
        show-overflow-tooltip
        width="50"
      /> -->
      <el-table-column align="center" min-width="50" label="商户" prop="merchantName"></el-table-column>
      <el-table-column label="图片" min-width="80" class="imgClass">
        <template slot-scope="scope">
           <el-image :src="scope.row.mainImg" :style="`width:100px;height:100px;`"></el-image>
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
    rowClick(val) {
      this.$emit("addProduct", val);
    }
  }
};
</script>

<style lang="scss" scoped>
::v-deep .el-table tbody tr:hover > td {
  background-color: #eef3fd !important;
  /* color: #FFFFFF; */
  cursor: pointer;
}
</style>
