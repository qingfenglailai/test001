<template>
  <div>
    <el-form :model="searchParams" ref="queryForm" :inline="true">
      <el-form-item label="客户">
        <el-select
          size="small"
          v-model="searchParams.cusIds"
          filterable
          multiple
          clearable
          @change="search"
        >
          <el-option
            :value="item.id"
            :label="item.cusCode"
            v-for="item in customerList"
            :key="item.id"
          ></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="费用类型">
        <el-select size="small" v-model="searchParams.costType" clearable @change="search">
          <el-option
            :value="item.value"
            :label="item.label"
            v-for="item in costTypeOptions"
            :key="item.value"
          ></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="新订单号">
        <el-select size="small" v-model="searchParams.newOrderNoExist" clearable  @change="search">
          <el-option
            :value="item.value"
            :label="item.label"
            v-for="item in newOrderNoExistOptions"
            :key="item.value"
          ></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="">
        <el-select size="small" v-model="searchParams.dtType" class="dt-type">
          <el-option
            v-for="item in dtTypeOptions"
            :label="item.label"
            :value="item.value"
            :key="item.value"
          ></el-option>
        </el-select>
        <el-date-picker
          type="daterange"
          align="right"
          style="width: 300px;"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          size="small"
          v-model="rangeDate"
          @change="dateRangeChange"
          clearable
        >
        </el-date-picker>
      </el-form-item>
      <el-form-item label="创建人">
        <el-select
          size="small"
          v-model="searchParams.createBy"
          filterable
          class="inpsele-search-width"
          collapse-tags
          multiple
          clearable
          @change="search"
        >
          <el-option
            v-for="item in createByOptions"
            :key="item.userId"
            :label="item.nickName"
            :value="item.nickName"
          />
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
import { listUser } from "@/api/system/user";

import dayjs from "dayjs";
export default {
  name: "Search",
  data() {
    return {
      searchParams: {
        cusIds: [],
        costType: "",
        dtType: 0,
        dtEnd: "",
        dtBegin: "",
        newOrderNoExist: null,
        createBy:"",
      },
      costTypeOptions: [
        {
          label: "其他费用",
          value: 0
        },
        {
          label: "样品单",
          value: 1
        },
        {
          label: "手工订单",
          value: 2
        }
      ],
      newOrderNoExistOptions:[
        {
          label: "有",
          value: true
        },
        {
          label: "无",
          value: false
        },
      ],
      createByOptions:[], // 创建人
      rangeDate: [],
      dtTypeOptions: [
        {
          label: "入账时间",
          value: 0
        },
        {
          label: "创建时间",
          value: 1
        }
      ],
      cloneSearchParams: {}
    };
  },
  props: {
    customerList: Array
  },
  created() {
    this.cloneSearchParams = _.cloneDeep(this.searchParams);
    this.getCreateByOptions()
  },
  methods: {
    dateRangeChange(res) {
      if (!res) {
        this.searchParams.dtEnd = "";
        this.searchParams.dtBegin = "";
        return;
      }
      const [startDate, endDate] = res;

      this.searchParams.dtBegin = dayjs(startDate).format("YYYY-MM-DD");
      this.searchParams.dtEnd = dayjs(endDate).format("YYYY-MM-DD");
      this.search();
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
      this.$emit("search", this.filterSearchParams(this.searchParams));
    },
    reset() {
      this.searchParams = _.cloneDeep(this.cloneSearchParams);
      this.rangeDate =[];
      console.log( this.searchParams,'重置后的搜索条件');
      this.search();
    },
    getCreateByOptions() {
      listUser().then(response => {
          this.createByOptions = response.rows;
        }
      );
    },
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
.dt-type {
  margin-right: 8px;
  width: 100px;
}
</style>
