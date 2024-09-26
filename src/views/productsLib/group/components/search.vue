<template>
  <div>
    <el-form :model="searchParams" ref="queryForm" :inline="true">
      <el-form-item label="" prop="productSku">
        <el-input
          placeholder="请输入内容"
          v-model="searchParams.keywords"
          size="small"
          clearable
          style="width: 400px"
        >
          <el-select
            v-model="searchParams.type"
            slot="prepend"
            placeholder="请选择"
            style="width: 140px"
          >
            <el-option label="产品组sku编码" value="groupCode"></el-option>
            <el-option label="产品组名称" value="groupName"></el-option>
          </el-select>
        </el-input>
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
        type: "groupName",
        keywords: ""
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
      let { type, keywords } = this.searchParams;

      this.$emit(
        "search",
        this.filterSearchParams({
          [type]: keywords
        })
      );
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
</style>
