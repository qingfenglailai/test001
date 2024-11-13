<template>
  <div class="">
    <el-form
      :model="queryParams"
      ref="queryForm"
      :inline="true"
      label-width="80px"
    >
      <el-form-item label="客户" prop="cusIds">
        <el-select
          v-model="queryParams.cusIds"
          placeholder="请选择客户"
          clearable
          multiple
          filterable
          size="small"
        >
          <el-option
            v-for="item in merchantOptions"
            :key="item.id"
            :label="item.cusCode"
            :value="item.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="账单时间">
        <el-date-picker
          v-model="dateRange"
          size="small"
          style="width: 230px"
          value-format="yyyy-MM-dd"
          type="daterange"
          range-separator="-"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
        ></el-date-picker>
      </el-form-item>
      <el-form-item>
        <el-button
          type="primary"
          icon="el-icon-search"
          size="mini"
          @click="handleQuery"
          >搜索</el-button
        >
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery"
          >重置</el-button
        >
      </el-form-item>
    </el-form>
    <div style="margin: 0 0 10px 0">
      <el-button type="primary" plain size="mini" @click="exportBill"
        >导出</el-button
      >
    </div>
    
    <div class="width100 fixpagenation">
      <pagination
        v-show="total > 0"
        :total="total"
        :page.sync="queryParams.current"
        :limit.sync="queryParams.size"
        @pagination="getList"
      />
    </div>
  </div>
</template>

<script>
import { listMerchantApi } from "@/api/pub/pubApi";
import { listSummaryApi, exportSummaryApi
} from "@/api/billManage/customerBilling";

export default {
  name: "",
  props: {},
  data() {
    return {
      loading: false,
      total: 1,
      queryParams: {
        current: 1,
        size: 10,
        cusIds: ""
      },
      dateRange: [],
      merchantOptions: [], // 商户列表
      cloneQueryParams: {}
    };
  },
  methods: {
    getList() {
      const params = { ...this.queryParams };
      this.updateDateRange(params, "hhh", "hhh1");
      for (const key in params) {
        if (params[key] == "") {
          delete params[key];
        }
      }
      console.log(params, "查询参数");
    //   listSummaryApi(params).then((res) => {
    //     this.tableData = res.data.records;
    //     this.total = parseInt(res.data.total);
    //   })
    },
    handleQuery() {
      this.queryParams.current = 1;
      this.getList();
    },
    resetQuery() {
      this.dateRange = [];
      this.queryParams.hhh = "";
      this.queryParams.hhh1 = "";
      this.queryParams = this._.cloneDeep(this.cloneQueryParams);
      this.handleQuery();
    },
    getMerchantOptions() {
      listMerchantApi().then(res => {
        this.merchantOptions = res.data;
      });
    },
    exportBill() {
      const params = { ...this.queryParams };
      this.updateDateRange(params, "hhh", "hhh1");
      for (const key in params) {
        if (params[key] == "") {
          delete params[key];
        }
      }
      const excludeFields = ["current", "size"];
      const result = this.checkRequiredFields(params, excludeFields);
      if (this.multipleSelection.length == 0 && !result) {
        this.$message.warning("请选择要导出的账单");
      } else {
        const exportParams =
          this.multipleSelection == ""
            ? params
            : { ids: this.multipleSelection.split(",") };
        const that = this;
        that
          .$confirm("是否确认导出所选的汇总账单?", {
            confirmButtonText: "确定",
            cancelButtonText: "取消",
            type: "warning"
          })
          .then(function () {
            exportSummaryApi(exportParams).then(res => {
              that.exportFile(res, "账单.xlsx", "application/vnd.ms-excel");
              that.resetQuery();
            });
          });
      }
    },
  },
  mounted() {
    this.getMerchantOptions();
    this.cloneQueryParams = this._.cloneDeep(this.queryParams);
  }
};
</script>

<style scoped></style>
