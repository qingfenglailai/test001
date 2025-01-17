<template>
  <el-dialog
    title="选择本地SKU产品"
    :visible="show"
    append-to-body
    :before-close="close"
    width="900px"
  >
    <el-form :model="searchParams" ref="queryForm" :inline="true">
<!--      <el-form-item label="产品分类" prop="categoryId">-->
<!--        <Treeselect-->
<!--          v-model="searchParams.categoryId"-->
<!--          :options="cateOptions"-->
<!--          :normalizer="normalizer"-->
<!--          :show-count="true"-->
<!--          placeholder="请选择"-->
<!--          style="width: 300px"-->
<!--        />-->
<!--      </el-form-item>-->

      <el-form-item label="sku编码" prop="platformProductSku">
        <el-input
          placeholder="请输入sku编码"
           clearable
          v-model="searchParams.platformProductSku"
        />
      </el-form-item>
      <el-form-item label="产品名" prop="localProductName">
        <el-input
          placeholder="请输入产品名"
          clearable
          v-model="searchParams.localProductName"
        />
      </el-form-item>

<!--      <el-form-item label="" prop="productSku">-->
<!--        <el-input-->
<!--          placeholder="请输入关键词搜索"-->
<!--          v-model="searchParams[keywordsType]"-->
<!--        >-->
<!--          <el-select-->
<!--            v-model="keywordsType"-->
<!--            slot="prepend"-->
<!--            placeholder="请选择"-->
<!--            style="width: 130px"-->
<!--          >-->
<!--            <el-option label="搜索产品名" value="localProductName"></el-option>-->
<!--            <el-option-->
<!--              label="搜索sku编码"-->
<!--              value="platformProductSku"-->
<!--            ></el-option>-->
<!--          </el-select>-->
<!--        </el-input>-->
<!--      </el-form-item>-->

      <el-form-item>
        <el-button
          type="primary"
          icon="el-icon-search"
          size="small"
          @click="search"
          >搜索</el-button
        >
      </el-form-item>
    </el-form>
    <el-table
      v-loading="tableLoading"
      :data="tableData"
      row-key="id"
      ref="table"
      @selection-change="handleSelectionChange"
    >
      <el-table-column
        type="selection"
        width="55"
        reserve-selection
      ></el-table-column>
      <el-table-column
        label="图片展示"
        align="left"
        min-width="120">
        <template slot-scope="scope">
          <el-image
            v-if="scope.row.image"
            style="width: 80px; height: 80px"
            :src="scope.row.image"
            :preview-src-list="[scope.row.image]">
          </el-image>
        </template>
      </el-table-column>
      <el-table-column
        label="sku编码"
        align="left"
        prop="localSku"
        min-width="120"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        label="产品名称"
        align="left"
        prop="localProductName"
        min-width="120"
        :show-overflow-tooltip="true"
      />
    </el-table>
    <pagination
      v-if="paginationData.total > 0"
      :total="paginationData.total"
      :page.sync="paginationData.page"
      :limit.sync="paginationData.size"
      @pagination="paginationChange"
    />

    <div slot="footer" class="footer">
      <el-button type="default" size="small" @click="close">取消</el-button>
      <el-button
        type="primary"
        size="small"
        @click="save"
        :loading="saveLoading"
        >确认选择</el-button
      >
    </div>
  </el-dialog>
</template>
<script>
import _ from "lodash";
import {
  productLocalPage,
  productPlatformQuickAdaptConfirm
} from "@/api/productLib/index";
import { listCate } from "@/api/system/cate";
import Treeselect from "@riophae/vue-treeselect";
import "@riophae/vue-treeselect/dist/vue-treeselect.css";
export default {
  name: "EditDialog",
  components: { Treeselect },
  props: {
    show: Boolean,
    confirm: Boolean,
    data: Object
  },
  data() {
    return {
      saveLoading: false,
      cateOptions: [],
      paginationData: {
        page: 1,
        size: 10,
        total: 0
      },
      searchParams: {
        categoryId: null,
        platformProductSku:'' ,
        localProductName:''
      },
      keywordsType: "localProductName",
      tableLoading: false,
      tableData: [],
      setDefaultSelected: false
    };
  },
  watch: {
    show(val) {
      if (val) {
        if (this.data && this.data.localProductId) {
          this.setDefaultSelected = true;
        }
        this.search();
      } else {
        this.reset();
      }
    },
    searchParams:{
      handler(){
        this.paginationData.page  =1
      },
      deep:true
    }
  },
  mounted() {
    this.cloneFormData = _.cloneDeep(this.formData);
    this.listCate();
  },
  methods: {
    /** 转换菜单数据结构 */
    normalizer(node) {
      if (node.children && !node.children.length) {
        delete node.children;
      }
      return {
        id: node.id,
        label: node.name,
        children: node.children
      };
    },
    listCate() {
      listCate({ isMerchant: false }).then(res => {

        this.cateOptions = this.handleTree(res.data, "id");
      });
    },
    filterSearchParams(searchParams) {
      let result = {};
      Object.keys(searchParams).forEach(key => {
        let value = searchParams[key];
        // 过滤值为空或null的参数
        if (!(value === "" || value === null)) {
          result[key] = value;
        }
      });
      return result;
    },
    search() {
      const { page, size } = this.paginationData;
      let params = {
        ...this.searchParams,
        current: page,
        size
      };
      // if (this.keywordsType === "localProductName") {
      //   delete params.platformProductSku;
      // } else {
      //   delete params.localProductName;
      // }
      this.tableLoading = true;
      productLocalPage(this.filterSearchParams(params))
        .then(res => {
          this.tableData = res.data.records.map(item => {
            try {
              if (item.localSku.indexOf("[") === 0) {
                item.localSku = JSON.parse(item.localSku).join("、");
              }
            } catch (err) {}
            return item;
          });
          this.paginationData.total = res.data.total * 1;
          this.setDefaultSelected && this.rowSelection();
        })
        .finally(() => {
          this.tableLoading = false;
        });
    },
    rowSelection() {
      let selected = this.data.localProductId;
      let tableData = this.tableData;
      const table = this.$refs.table;
      tableData.forEach(v => {
        selected === v.id && table.toggleRowSelection(v);
      });
    },
    paginationChange() {
      this.search();
    },
    handleSelectionChange(selected) {
      this.selected = selected;
    },
    reset() {
      this.$refs.table.clearSelection();
      this.selected = [];
    },
    save() {
      if (!this.selected.length) {
        this.$message.error("请选择一项数据");
        return;
      }
      if (this.selected.length > 1) {
        this.$message.error("只能选择一项本地SKU产品！");
        return;
      }
      if (this.confirm) {
        let params = {
          confirmCommands: [
            {
              localProductId: this.selected[0].id,
              platformId: this.data.id
            }
          ]
        };
        this.saveLoading = true;
        productPlatformQuickAdaptConfirm(params)
          .then(res => {
            this.$emit("save");
            this.close();
          })
          .finally(() => {
            this.saveLoading = false;
          });
      } else {
        this.$emit("selectedProducts", this.selected);
        this.close();
      }
    },
    close() {
      this.$emit("update:show", false);
    }
  }
};
</script>
<style lang="scss" scoped>
.el-form-item__content .el-input-group {
  vertical-align: middle;
}
.footer {
  border-top: 1px solid #eee;
  padding-top: 18px;
}
</style>
