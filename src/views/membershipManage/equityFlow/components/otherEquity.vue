<template>
  <div class="">
    <!-- 查询form -->
    <el-form
      :model="queryParams"
      ref="queryFormRef"
      :inline="true"
      class="formbox-sty"
      label-width="50px"
    >
      <el-form-item label="时间" prop="" >
        <div class="display-flex" style="margin-left: 3px">
          <el-date-picker
            v-model="queryParams.sj1"
            style="width: 150px"
            size="small"
            placeholder="开始时间"
            value-format="yyyy-MM"
            type="month"
          ></el-date-picker>
          <span style="box-sizing: border-box; margin: 0 6px">至</span>
          <el-date-picker
            v-model="queryParams.sj2"
            style="width: 150px"
            size="small"
            placeholder="结束时间"
            value-format="yyyy-MM"
            type="month"
            :picker-options="endPickerOptions"
            @change="handleQuery"
          ></el-date-picker>
        </div>
      </el-form-item>
      <el-form-item label="客户" prop="cusIds">
        <el-select
          v-model="queryParams.cusIds"
          placeholder="请选择客户"
          clearable
          multiple
          collapse-tags
          filterable
          reserve-keyword
          size="small"
          @change="handleQuery"
        >
          <el-option
            v-for="item in merchantOptions"
            :key="item.id"
            :label="item.cusCode"
            :value="item.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item
        label="会员等级"
        prop=""
        label-width="75px"
      >
        <el-select
          v-model="queryParams.hydj"
          placeholder="请选择"
          clearable
          multiple
          collapse-tags
          filterable
          reserve-keyword
          size="small"
          @change="handleQuery"
        >
          <el-option
            v-for="item in memberLevelOptions"
            :key="item.id"
            :label="item.hydj"
            :value="item.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item
        label="会员等级变化"
        prop=""
        label-width="100px"
      >
        <el-select
          v-model="queryParams.hydjbh"
          placeholder="请选择"
          clearable
          filterable
          reserve-keyword
          size="small"
          @change="handleQuery"
        >
          <el-option
            v-for="item in levelChangeOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="状态" prop="zt">
        <el-select
          v-model="queryParams.zt"
          size="small"
          placeholder="请选择"
          clearable
          filterable
        >
          <el-option
            v-for="item in otherEquityStatusOptions"
            :key="item.dictValue"
            :label="item.dictLabel"
            :value="item.dictValue"
          />
        </el-select>
      </el-form-item>
      <el-form-item style="margin-right: 0">
        <el-button
          type="primary"
          icon="el-icon-search"
          size="mini"
          @click="handleQuery"
          >查询</el-button
        >
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery"
          >重置</el-button
        >
        <!-- <el-button type="primary" size="mini" @click="handleToggleSenior">{{
          isSeniorFlg ? "收起高级检索" : "展开高级搜索"
        }}</el-button> -->
      </el-form-item>
    </el-form>
    <!-- 功能按钮 -->
    <div style="margin: 15px 0">
      <el-button type="primary" plain size="mini" @click="exportOtherEquity"
        >导出</el-button
      >
      <p class="currencyTip">币种: USD</p>
    </div>
    <!-- 列表 -->
    <el-table
      v-loading="loading"
      :data="tableData"
      ref="mainTableRef"
      :height="tableHeight"
      highlight-selection-row
      @selection-change="handleSelectionChange"
    >
      <el-table-column type="selection" fixed="left" width="55" />
      <el-table-column
        label="时间"
        align="center"
        prop="sj"
        width="120"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        label="权益流水号"
        align="center"
        prop="qylsh"
        width="120"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        label="客户代码"
        align="center"
        prop="cusCode"
        width="120"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        label="上月会员等级"
        align="center"
        width="120"
        prop="syhydj"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        label="月总消费"
        align="center"
        prop="yzxf"
        width="150"
        :show-overflow-tooltip="true"
      >
        <template slot-scope="{ row }">
          <editableCell
            :inputValue="row.yzxf"
            isFormat
            :formatType="'money'"
            :type="'number'"
            @hdBlur="handleChBlur($event, row, 'yzxf')"
          ></editableCell>
          <el-link
            style="font-size: 12px"
            type="primary"
            @click="toPerformance(row)"
            >详情</el-link
          >
        </template>
      </el-table-column>
    </el-table>
    <!-- 分页 -->
    <pagination
      v-show="total > 0"
      :total="total"
      :page.sync="queryParams.current"
      :page-sizes="pageSizes"
      :limit.sync="queryParams.size"
      @pagination="getList"
    />
  </div>
</template>

<script>
import { listMerchantApi } from "@/api/pub/pubApi";
export default {
  name: "",
  props: {},
  data() {
    return {
      total: 10,
      loading: false,
      tableData: [],
      isSeniorFlg: false, // 是否展开高级搜索
      pageSizes: [30, 50, 100],
      tableHeight: 420,
      queryParams: {
        current: 1,
        size: 100,
        sj1: "",
        sj2: "",
        hydj: "",
        cusIds: "",
        hydjbh: "",
        zt: "",
      },
      cloneQueryParams: {},
      endPickerOptions: {
        disabledDate: time => {
          if (!this.queryParams.sj1) {
            return false;
          }
          return (
            time.getTime() < new Date(this.queryParams.sj1).getTime()
          );
        }
      },
      merchantOptions: [], // 商户option
      otherEquityStatusOptions: [], //其他权益状态
      memberLevelOptions: [], // 会员等级option
      levelChangeOptions: [
        { value: 1, label: "升级" },
        { value: -1, label: "降级" },
        { value: 0, label: "不变" }
      ], // 等级变更option
      // 状态文案配置
      statusConfig: {
        0: { text: "待发放", color: "#E6A23C" },
        1: { text: "已发放", color: "#67C23A" },
        2: { text: "已取消", color: "#909399" }
      },
      multipleSelection: [], // 多选
    };
  },
  mounted() {
    this.handleQuery();
    this.getMerchantOptions();
    this.getDictData();
    this.cloneQueryParams = this._.cloneDeep(this.queryParams);
    window.onresize = () => {
      this.layoutTableHeight();
    };
  },
  methods: {
    getList() {
      console.log(this.queryParams, "查询参数");
    },
    handleQuery() {
      this.queryParams.current = 1;
      this.getList();
    },
    resetQuery() {
      this.queryParams = this._.cloneDeep(this.cloneQueryParams);
      this.handleQuery();
    },
    // 获取商户options
    getMerchantOptions() {
      listMerchantApi().then(res => {
        this.merchantOptions = res.data;
      });
    },
    // 获取字典信息
    getDictData() {

    },
    // 是否展开搜索
    handleToggleSenior() {
      this.isSeniorFlg = !this.isSeniorFlg;
      this.$nextTick(() => {
        this.layoutTableHeight();
      });
    },
    // 表格自适应
    layoutTableHeight() {
      let _this = this;
      let t = setTimeout(() => {
        clearTimeout(t);
        let hnum = _this.$refs.queryFormRef.$el.offsetHeight;
        _this.tableHeight = `calc(100vh - ${350 + hnum}px)`;
        _this.$refs.mainTableRef.doLayout();
      }, 400);
    },
    handleSelectionChange(data) {
      this.multipleSelection = data.map(item => item.id);
    },
    exportOtherEquity() {
      const params = { ...this.queryParams };
      for (const key in params) {
        if (params[key] == "") {
          delete params[key];
        }
      }
      const excludeFields = ["current", "size"];
      const result = this.checkRequiredFields(params, excludeFields);
      if (this.multipleSelection.length == 0 && !result) {
        this.$message.warning("请勾选或者按照条件筛选需要导出的数据");
      } else {
        const exportParams =
          this.multipleSelection.length == 0
            ? params
            : { ids: this.multipleSelection };
        const that = this;
        that
          .$confirm("是否确认导出所选其他权益?", {
            confirmButtonText: "确定",
            cancelButtonText: "取消",
            type: "warning"
          })
          .then(function () {
            console.log(exportParams,"调用导出接口");
            // hhhApi(exportParams).then(res => {
            //   that.exportFile(res, "流水.xlsx", "application/vnd.ms-excel");
            // });
          });
      }
    },
  }
};
</script>

<style lang="scss" scoped>
.currencyTip {
  display: inline-block;
  margin: 4px 0 0 10px;
  font-size: 16px;
  vertical-align: inherit;
  color: #f56c6c;
  font-weight: bold;
}
</style>
