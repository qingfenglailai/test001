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
          style="width: 170px;"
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
        <el-select size="small" v-model="searchParams.costType" clearable @change="search" style="width: 170px;">
          <el-option
            :value="item.value"
            :label="item.label"
            v-for="item in costTypeOptions"
            :key="item.value"
          ></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="物流单号">
        <el-select size="small" v-model="searchParams.newOrderNoExist" clearable  @change="search" style="width: 170px;">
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
          v-model="searchParams.createBys"
          filterable
          collapse-tags
          multiple
          clearable
          style="width: 170px;"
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
      <!-- 费用号 -->
      <el-form-item label="费用号" v-if="isSeniorFlg">
        <el-input
        size="small"
        placeholder="回车Enter批量搜索"
        v-model.trim="searchParams.codes"
        clearable
        @keyup.enter.native="mulHandleQuery(searchParams.codes)"
        style="width: 170px;"
        ></el-input>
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
        <el-button type="primary" size="mini" @click="handleToggleSenior">{{
          isSeniorFlg ? "收起高级检索" : "展开高级搜索"
        }}</el-button>
      </el-form-item>
    </el-form>
    <!-- 批量单号搜索弹窗 -->
    <MulSearchDialog
      mulTitle="批量查询"
      :show.sync="mulSearchDialogData.show"
      @save="saveMulSearch"
    ></MulSearchDialog>
  </div>
</template>
<script>
import _ from "lodash";
import { listUser } from "@/api/system/user";
import MulSearchDialog from "../../billDetails/components/mulSearchDialog.vue";

import dayjs from "dayjs";
export default {
  name: "Search",
  components: {
    MulSearchDialog,
  },
  data() {
    return {
      searchParams: {
        cusIds: [],
        costType: "",
        dtType: 0,
        dtEnd: "",
        dtBegin: "",
        newOrderNoExist: null,
        createBys:"",
        codes: "",// 费用号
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
      cloneSearchParams: {},
      mulSearchDialogData: {
        show: false
      },
      isSeniorFlg: true, // 是否展开高级搜索
    };
  },
  props: {
    customerList: Array
  },
  created() {
    this.cloneSearchParams = _.cloneDeep(this.searchParams);
    this.getCreateByOptions();
    this.handleToggleSenior();
  },
  methods: {
    // setParamsByURL 通过地址栏过来的参数
    setParamsByURL(params) {
      console.log('通过地址栏过来的参数', params)
      this.searchParams.cusIds = [params.cusId];
      this.searchParams.costStatus = params.costStatus;
      this.search();
    },

    dateRangeChange(res) {
      if (!res) {
        this.searchParams.dtEnd = "";
        this.searchParams.dtBegin = "";
        this.search();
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
      this.search();
    },
    getCreateByOptions() {
      listUser().then(response => {
          this.createByOptions = response.rows;
        }
      );
    },
    // 批量查询费用号
    mulHandleQuery(val) {
      if (!val) {
        this.mulSearchDialogData.show = true;
      } else {
        this.search();
      }
    },
    // 保存批量弹框
    saveMulSearch(data) {
      this.searchParams.codes = data.replace(/[，\n]/g, ",");
      this.search();
      this.mulSearchDialogData.show = false;
    },
    // 高级检索按钮展开/收起
    handleToggleSenior() {
      this.isSeniorFlg = !this.isSeniorFlg;
      this.$nextTick(() => {
        let hnum = this.$refs.queryForm.$el.offsetHeight;
        this.$emit('toggleSenior', hnum);
        // this.tableHeight = `calc(100vh - ${266 + hnum}px)`;
        // this.$refs.mainTableRef.doLayout();
      });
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
