<template>
  <div>
    <div class="checkDialog">
      <el-dialog
        title="选择SKU"
        width="750px"
        :visible.sync="dialogVisible"
        :before-close="handleClose"
        append-to-body
      >
        <el-table :data="skuList" height="calc(100vh - 400px)">
          <el-table-column
            min-width="150"
            label="SKU"
            prop="sku"
          ></el-table-column>
          <el-table-column label="Price" prop="price"></el-table-column>
          <el-table-column label="Weight(kg)" prop="weight"></el-table-column>
          <el-table-column label="Size" prop="size"></el-table-column>
          <el-table-column min-width="120" label="操作">
            <template slot-scope="scope">
              <el-checkbox
                :value="checkList.includes(scope.row.id)"
                @change="$emit('orderPush', scope.row.id , scope.row)"
                >添加到订单</el-checkbox
              >
            </template>
          </el-table-column>
        </el-table>
        <span slot="footer" class="dialog-footer">
          <el-button @click="handleClose">取 消</el-button>
          <el-button type="primary" @click="addProduct">确 定</el-button>
        </span>
      </el-dialog>
    </div>
  </div>
</template>

<script>
export default {
  props: {
    skuList: {
      type: Array,
      default: () => []
    },
    checkList: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      dialogVisible: false
    };
  },
  methods: {
    // $emit('addProduct')
    addProduct() {
      this.handleClose();
      this.$emit("addProduct");
    },
    open() {
      this.dialogVisible = true;
    },
    handleClose() {
      this.dialogVisible = false;
    }
  }
};
</script>

<style lang="scss" scoped></style>
