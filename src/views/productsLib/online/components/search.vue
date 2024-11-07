<template>
  <div>
    <el-form :model="searchParams" ref="queryForm" :inline="true">
      <el-form-item label="客户">
        <el-select
          size="small"
          v-model="searchParams.merchantId"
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
      <el-form-item label="">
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
            <el-option label="平台SKU" value="platformSku"></el-option>
            <el-option label="本地SKU" value="localSku"></el-option>
            <el-option label="产品标题" value="productName"></el-option> </el-select
        ></el-input>
      </el-form-item>

      <el-form-item label="店铺">
        <el-select
          size="small"
          v-model="searchParams.storeId"
          placeholder="请选择店铺"
          filterable
          multiple
          reserve-keyword
          clearable
        >
          <el-option
            v-for="item in storeOptions"
            :key="item.id"
            :label="item.codeName"
            :value="item.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="是否配对">
        <el-select
          size="small"
          v-model="searchParams.hasRelationFlag"
          clearable
        >
          <el-option
            v-for="item in boolOptions"
            :label="item.label"
            :value="item.value"
            :key="item.value"
          ></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="创建日期">
        <el-date-picker
          v-model="rangDate"
          type="daterange"
          align="right"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          size="small"
          @change="dateRangeChange"
          clearable
        >
        </el-date-picker>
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

import dayjs from "dayjs";
export default {
  name: "Search",
  data() {
    return {
      searchParams: {
        merchantId: [],
        platformSku: "",
        localSku: "",
        productName: "",
        storeId: [],
        createTimeAfter: "",
        createTimeBefore: "",
        hasRelationFlag: ""
      },
      rangDate: [],
      cloneSearchParams: {},
      keywordsType: "platformSku",

      boolOptions: [
        {
          label: "是",
          value: true
        },
        {
          label: "否",
          value: false
        }
      ]
    };
  },
  props: {
    customerList: Array,
    storeOptions: Array
  },
  created() {
    this.cloneSearchParams = _.cloneDeep(this.searchParams);
  },
  methods: {
    dateRangeChange(res) {
      if (!res) {
        this.searchParams.createTimeBefore = "";
        this.searchParams.createTimeAfter = "";
        return;
      }
      const [startDate, endDate] = res;

      this.searchParams.createTimeBefore =
        dayjs(startDate).format("YYYY-MM-DD");
      this.searchParams.createTimeAfter = dayjs(endDate).format("YYYY-MM-DD");
    },

    filterSearchParams(searchParams) {
      let result = {};
      Object.keys(searchParams).forEach(key => {
        let value = searchParams[key];
        // 过滤值为空或null的参数
        if (
          !(
            value === "" ||
            value === null ||
            (Array.isArray(value) && value.length === 0)
          )
        ) {
          result[key] = value;
        }
      });
      return result;
    },
    search() {
      const searchParams = this.filterSearchParams(this.searchParams);
      const keywordsType = this.keywordsType;
      ["platformSku", "localSku", "productName"].forEach(key => {
        if (key !== keywordsType && searchParams[key]) {
          delete searchParams[key];
        }
      });
      if(searchParams[this.keywordsType]){
        searchParams[this.keywordsType] = searchParams[this.keywordsType].replace(/\s+/g, ",")
      }
      this.$emit("search", searchParams);
    },
    reset() {
      this.searchParams = _.cloneDeep(this.cloneSearchParams);
      this.rangDate = [];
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
</style>
