<template>
  <el-dialog
    title="通过图片快速映射"
    :visible="show"
    append-to-body
    :before-close="close"
    width="1200px"
  >
    <el-table :data="tableData" :max-height="maxHeight" :loading="tableLoading">
      <el-table-column type="selection" width="50" />

      <el-table-column
        label="平台图片"
        prop="image"
        min-width="100"
        :show-overflow-tooltip="true"
      >
        <template slot-scope="{ row }">
          <el-image :src="row.iamge" class="img"></el-image>
        </template>
      </el-table-column>
      <el-table-column
        label="平台商品名称"
        prop="productSku"
        min-width="120"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        label="平台SKU编码"
        prop="properties"
        min-width="120"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        label="平台产品ID"
        prop="properties"
        min-width="120"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        label="本地图片"
        prop="image"
        min-width="100"
        :show-overflow-tooltip="true"
      >
        <template slot-scope="{ row }">
          <el-image :src="row.iamge" class="img"></el-image>
        </template>
      </el-table-column>
      <el-table-column
        label="本地产品名称"
        prop="productSku"
        min-width="120"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        label="本地库存SKU"
        prop="properties"
        min-width="120"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        label="创建时间"
        prop="properties"
        min-width="120"
        :show-overflow-tooltip="true"
      />

      <el-table-column
        fixed="right"
        label="操作"
        align="center"
        width="120px"
        class-name="small-padding fixed-width"
      >
        <template slot-scope="{ $index, row }">
          <el-button
            size="mini"
            type="text"
            @click="selectLocalSkuDialogShow(row)"
            >更换</el-button
          >
          <el-button
            size="mini"
            type="text"
            @click="tableData.splice($index, 1)"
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
    <!-- 弹窗 -->
    <SelectProductsDialog
      :show.sync="selectProductsDialogData.show"
      :data="selectProductsDialogData.data"
      @selectedProducts="selectedLocalSku"
    ></SelectProductsDialog>
  </el-dialog>
</template>
<script>
import {
  productPlatformQuickAdaptPage,
  productPlatformQuickAdaptConfirm
} from "@/api/productLib";
import SelectProductsDialog from "./selectProductsDialog.vue";
export default {
  name: "QuicklyMapThroughImagesDialog",
  components: { SelectProductsDialog },
  props: {
    show: Boolean,
    data: Array
  },
  data() {
    return {
      saveLoading: false,
      tableData: [{}],
      tableLoading: false,
      maxHeight: window.innerHeight - 400,
      selectProductsDialogData: {
        show: false,
        data: null
      }
    };
  },
  watch: {
    show(val) {
      if (val) {
        this.productPlatformQuickAdaptPage();
      } else {
        this.tableData = [];
      }
    }
  },
  mounted() {},
  methods: {
    selectedLocalSku() {},
    selectLocalSkuDialogShow(row) {
      this.selectProductsDialogData = {
        show: true,
        data: row
      };
    },
    productPlatformQuickAdaptPage() {
      this.tableLoading = true;
      console.log(this.data);
      productPlatformQuickAdaptPage({ platformIds: this.data })
        .then(res => {
          this.tableData = res.data;
        })
        .finally(() => {
          this.tableLoading = false;
        });
    },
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
      productPlatformQuickAdaptConfirm(data).then(res => {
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
