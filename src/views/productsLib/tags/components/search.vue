<template>
  <div>
    <el-form :model="searchParams" ref="queryForm" :inline="true">
      <el-form-item label="">
        <el-input
          v-model="searchParams.labelName"
          placeholder="请输入关键词搜索"
          clearable
          size="small"
          @keyup.enter.native="search"
        />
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
export default {
  name: "Search",
  data() {
    return {
      searchParams: {
        labelName: ""
      },
      cloneSearchParams: {}
    };
  },
  created() {
    this.cloneSearchParams = _.cloneDeep(this.searchParams);
  },
  methods: {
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
      this.$emit("search", this.filterSearchParams(this.searchParams));
    },
    reset() {
      this.searchParams = _.cloneDeep(this.cloneSearchParams);
      this.search();
    }
  }
};
</script>
