<template>
  <el-dialog
    title="加入本地产品库"
    :visible="show"
    append-to-body
    :before-close="close"
    width="1000px"
  >
    <el-table :data="tableData" :max-height="maxHeight">
      <el-table-column
        label="序号"
        type="index"
        show-overflow-tooltip
        width="50"
      />

      <el-table-column
        label="图片"
        prop="image"
        min-width="120"
        :show-overflow-tooltip="true"
      >
        <template slot-scope="{ row }">
          <el-image :src="row.image" class="img"></el-image>
        </template>
      </el-table-column>
      <el-table-column
        label="平台SKU"
        prop="productSku"
        min-width="120"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        label="属性"
        prop="properties"
        min-width="120"
        :show-overflow-tooltip="true"
      />
      <el-table-column label="SKU编码" prop="localSku" min-width="150">
        <template slot-scope="{ row }">
          <el-input v-model="row.localSku" size="small"></el-input>
        </template>
      </el-table-column>
      <el-table-column label="商品名称" prop="localProductName" min-width="150">
        <template slot-scope="{ row }">
          <el-input v-model="row.localProductName" size="small"></el-input>
        </template>
      </el-table-column>

      <el-table-column
        fixed="right"
        label="操作"
        align="center"
        width="120px"
        class-name="small-padding fixed-width"
      >
        <template slot-scope="scope">
          <el-button size="mini" type="text" @click="remove(scope.$index)"
            >移除</el-button
          >
        </template>
      </el-table-column>
    </el-table>

    <div slot="footer">
      <el-button type="default" size="mini" @click="close">取消</el-button>
      <el-button type="primary" size="mini" @click="save" :loading="saveLoading"
        >确认</el-button
      >
    </div>
  </el-dialog>
</template>
<script>
import { productPlatformJoinLocal } from "@/api/productLib";
export default {
  name: "JoinLocalSkuDialog",
  components: {},
  props: {
    show: Boolean,
    data: Array
  },
  data() {
    return {
      saveLoading: false,
      tableData: [],
      maxHeight: window.innerHeight - 400
    };
  },
  watch: {
    show(val) {
      if (val) {
        this.tableData = this.data.map(v => {
          return {
            localSku: "",
            localProductName: "",
            ...v,
            platformId: v.productId,
            platformSku: v.productSku
          };
        });
      } else {
        this.tableData = [];
      }
    }
  },
  mounted() {},
  methods: {
    remove(index) {
      if (this.tableData.length === 1) {
        this.$message.error("至少保留一项信息");
        return;
      }
      this.tableData.splice(index, 1);
    },
    verify() {
      const data = this.tableData;
      return data.every(v => {
        return v.localSku && v.localProductName;
      });
    },
    save() {
      const verifyResult = this.verify();
      if (!verifyResult) {
        this.$message.error("请完善库存SKU和商品名称！");
        return;
      }
      if (this.tableData.length === 0) {
        this.$message.error("暂无数据！");
        return;
      }
      // 发送请求
      const data = {
        platFormLocalRelationCommands: this.tableData
      };
      productPlatformJoinLocal(data).then(res => {
        this.$message.success("保存成功！");
        this.close();
        this.$emit("save");
      });
    },
    close() {
      this.$emit("update:show", false);
    }
  }
};
</script>
<style lang="scss" scoped>
.img {
  width: 65px;
  height: 65px;
}
</style>
