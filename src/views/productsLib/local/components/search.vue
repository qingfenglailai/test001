<template>
  <div>
    <el-form :model="searchParams" ref="queryForm" :inline="true">
      <el-form-item label="" prop="productSku">
        <el-input
          v-model="searchParams[keywordsType]"
          placeholder="请输入关键词搜索"
          clearable
          size="small"
          @keyup.enter.native="search"
        >
          <el-select
            v-model="keywordsType"
            slot="prepend"
            placeholder="请选择"
            style="width: 120px"
          >
            <el-option label="搜索产品名" value="localProductName"></el-option>
            <el-option
              label="搜索sku编码"
              value="localSku"
            ></el-option> </el-select
        ></el-input>
      </el-form-item>
      <el-form-item label="客户" prop="bindMerchantId">
        <el-select
          size="small"
          v-model="searchParams.bindMerchantId"
          filterable
          multiple
          reserve-keyword
          clearable
        >
          <el-option
            :value="item.id"
            :label="item.cusCode"
            v-for="item in customerList"
            :key="item.id"
          ></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="业务维护" prop="businessRelationAssistantId">
        <el-select
          size="small"
          v-model="searchParams.businessRelationAssistantId"
          filterable
          multiple
          clearable
        >
          <el-option
            v-for="item in userOptions"
            :key="item.userId"
            :value="item.userId"
            :label="item.nickName"
          ></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="采购" prop="businessRelationBuyerId">
        <el-select
          size="small"
          v-model="searchParams.businessRelationBuyerId"
          filterable
          multiple
          clearable
        >
          <el-option
            v-for="item in userOptions"
            :key="item.userId"
            :value="item.userId"
            :label="item.nickName"
          ></el-option
        ></el-select>
      </el-form-item>
      <el-form-item label="供应商" prop="supplierId">
        <el-select
          size="small"
          v-model="searchParams.supplierId"
          filterable
          multiple
          clearable
        >
          <el-option
            v-for="item in userOptions"
            :key="item.userId"
            :value="item.userId"
            :label="item.nickName"
          ></el-option
        ></el-select>
      </el-form-item>
      <el-form-item label="产品标签" prop="labelId">
        <el-select
          size="small"
          v-model="searchParams.labelId"
          filterable
          multiple
          clearable
        >
          <el-option
            :label="item.labelName"
            :value="item.id"
            v-for="item in tags"
            :key="item.id"
          ></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="产品分类" prop="categoryId">
        <Treeselect
          v-model="searchParams.categoryId"
          :options="cateOptions"
          :normalizer="normalizer"
          :show-count="true"
          placeholder="请选择"
          multiple
          class="treeselect"
        />
      </el-form-item>
      <el-form-item label="仓库" prop="warehouseId">
        <el-select
          size="small"
          v-model="searchParams.warehouseId"
          filterable
          multiple
          reserve-keyword
          clearable
        >
          <el-option
            v-for="item in warehouseList"
            :key="item.id"
            :label="item.whName"
            :value="item.id"
          ></el-option>
        </el-select>
      </el-form-item>

      <el-form-item>
        <el-button
          type="primary"
          icon="el-icon-search"
          size="mini"
          @click="search"
          >搜索</el-button
        >
        <el-button icon="el-icon-refresh" size="mini" @click="reset"
          >重置</el-button
        >
      </el-form-item>
    </el-form>
  </div>
</template>
<script>
import _ from "lodash";
import Treeselect from "@riophae/vue-treeselect";
import { listCate } from "@/api/system/cate";
import { listUser } from "@/api/system/user";
import "@riophae/vue-treeselect/dist/vue-treeselect.css";

import { getCustomerList } from "@/api/system/customer";
import { listWareHouse } from "@/api/business/stock";
import { productLocalLabelList } from "@/api/productLib/index";
export default {
  name: "Search",
  components: { Treeselect },
  data() {
    return {
      searchParams: {
        localProductName: "",
        localSku: "",
        bindMerchantId: [],
        businessRelationAssistantId: [],
        businessRelationBuyerId: [],
        supplierId: [],
        labelId: [],
        categoryId: [],
        warehouseId: []
      },
      cloneSearchParams: {},
      keywordsType: "localProductName",
      customerList: [],
      cateOptions: [],
      warehouseList: [],
      tags: [],
      userOptions: []
    };
  },
  created() {
    this.cloneSearchParams = _.cloneDeep(this.searchParams);
    this.getMerchantList();
    this.listCate();
    this.listWareHouse();
    this.productLocalLabelList();
    this.listUser();
  },
  mounted() {
    // this.search();
  },
  methods: {
    listUser() {
      listUser().then(res => {
        this.userOptions = res.rows;
        console.log("userOptions:", this.userOptions);
      });
    },
    productLocalLabelList() {
      productLocalLabelList().then(res => {
        this.tags = res.data || [];
      });
    },
    listWareHouse() {
      listWareHouse().then(res => {
        this.warehouseList = res.data;
      });
    },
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
    getMerchantList() {
      getCustomerList().then(res => {
        this.customerList = res.data;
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
      let searchParams = this.filterSearchParams(this.searchParams);
      if (this.keywordsType === "localProductName") {
        delete searchParams.localSku;
      } else {
        delete searchParams.localProductName;
      }
      this.$emit("search", searchParams);
    },
    reset() {
      this.searchParams = _.cloneDeep(this.cloneSearchParams);
      this.search();
    }
  }
};
</script>

<style lang="scss" scoped>
.el-form-item__content .el-input-group {
  vertical-align: middle;
}
.el-form-item {
  margin-bottom: 15px;
}
.treeselect {
  width: 250px;
  height: 32px;
  line-height: 12px;
  ::v-deep .vue-treeselect__control {
    height: 100%;
    box-sizing: border-box;
  }
}
</style>
