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
            <el-option label="搜索sku编码" value="localSku"></el-option>
            <el-option label="搜索产品名" value="localProductName"></el-option>
            <el-option label="搜索款式编码" value="styleCode"></el-option>
            <el-option label="产品组编码" value="groupCode"></el-option>
            <el-option
              label="产品组名称"
              value="groupName"
            ></el-option> </el-select
        ></el-input>
      </el-form-item>
<!--      <el-form-item label="客户" prop="bindMerchantId">-->
<!--        <el-select-->
<!--          size="small"-->
<!--          v-model="searchParams.bindMerchantId"-->
<!--          filterable-->
<!--          multiple-->
<!--          reserve-keyword-->
<!--          clearable-->
<!--        >-->
<!--          <el-option-->
<!--            :value="item.id"-->
<!--            :label="item.cusCode"-->
<!--            v-for="item in customerList"-->
<!--            :key="item.id"-->
<!--          ></el-option>-->
<!--        </el-select>-->
<!--      </el-form-item>-->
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
      <el-form-item label="创建时间">
        <el-date-picker
          v-model="searchParams.createTimeBefore" style="width: 180px;"
          size="small" placeholder="开始时间"
          value-format="yyyy-MM-dd HH:mm:ss"
          type="datetime"
        ></el-date-picker>
        <span style="box-sizing: border-box; margin: 0 6px">-</span>
        <el-date-picker
          v-model="searchParams.createTimeAfter"
          style="width: 180px"
          size="small"
          placeholder="结束时间"
          value-format="yyyy-MM-dd HH:mm:ss"
          :picker-options="pickerOptionsAfter"
          type="datetime"
        ></el-date-picker>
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
        styleCode: "",
        groupCode: "",
        groupName: "",
        bindMerchantId: [],
        businessRelationAssistantId: [],
        businessRelationBuyerId: [],

        labelId: [],
        categoryId: [],
        warehouseId: [],
        createTimeBefore: '',
        createTimeAfter: ''
      },
      cloneSearchParams: {},
      keywordsType: "localSku",
      customerList: [],
      cateOptions: [],
      warehouseList: [],
      tags: [],
      userOptions: [],
      pickerOptionsAfter: {
        disabledDate: time => {
          if (this.searchParams.createTimeBefore) {
            return time.getTime() < new Date(this.searchParams.createTimeBefore).getTime();
          }
        }
      }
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
      ["localProductName", "localSku", "styleCode", "groupCode", "groupName"]
        .filter(v => v !== this.keywordsType)
        .forEach(v => {
          delete searchParams[v];
        });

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
  width: 220px;
  height: 32px;
  line-height: 12px;
  ::v-deep .vue-treeselect__control {
    height: 100%;
    box-sizing: border-box;
  }
}
</style>
