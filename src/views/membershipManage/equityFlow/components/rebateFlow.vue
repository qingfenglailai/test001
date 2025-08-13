<template>
  <div class="">
    <!-- 数据看板 -->
    <div class="dashboard-container">
      <el-row :gutter="20" class="dashboard-row">
        <el-col
          v-for="item in dashboardConfig"
          :key="item.key"
          style="padding: 0 16px 0 0"
          :span="5"
        >
          <div class="dashboard-card">
            <div class="card-title">
              <i v-if="item.icon.startsWith('el-icon-')" :class="item.icon"></i>
              <svg-icon
                v-else
                :icon-class="item.icon"
                style="margin-right: 4px; font-size: 10px"
              />
              <span style="font-family: 2rem">{{
                getFieldValue(item.month)
              }}</span>
              {{ item.title }}
            </div>
            <div class="card-value">$ {{ getFieldValue(item.key) }}</div>
          </div>
        </el-col>
      </el-row>
    </div>
    <!-- 查询form -->
    <el-form
      :model="queryParams"
      ref="queryFormRef"
      :inline="true"
      class="formbox-sty"
      label-width="70px"
    >
      <el-form-item label="时间" prop="">
        <div class="display-flex" style="margin-left: 3px">
          <el-date-picker
            v-model="queryParams.sj1"
            style="width: 180px"
            size="small"
            placeholder="开始时间"
            value-format="yyyy-MM"
            type="month"
          ></el-date-picker>
          <span style="box-sizing: border-box; margin: 0 6px">至</span>
          <el-date-picker
            v-model="queryParams.sj2"
            style="width: 180px"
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
      <el-form-item label="财务">
        <el-select
          size="small"
          v-model="queryParams.cw"
          clearable
          filterable
          reserve-keyword
          collapse-tags
          multiple
          placeholder="请选择"
          @change="handleQuery"
        >
          <el-option
            v-for="(item, index) in cwListOption"
            :key="index"
            :value="item.userId"
            :label="item.nickName"
          ></el-option>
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
            v-for="item in equityFlowStatusOptions"
            :key="item.dictValue"
            :label="item.dictLabel"
            :value="item.dictValue"
          />
        </el-select>
      </el-form-item>
      <el-form-item
        label="返点流水号"
        prop=""
        label-width="85px"
        v-if="isSeniorFlg"
      >
        <el-input
          v-model.trim="queryParams.fdlsh"
          placeholder="回车可以批量搜索"
          clearable
          size="small"
          @keyup.enter.native="mulHandleQuery(queryParams.fdlsh)"
        />
      </el-form-item>
      <el-form-item label="审核人" v-if="isSeniorFlg">
        <el-select
          size="small"
          v-model="queryParams.shr"
          clearable
          filterable
          reserve-keyword
          collapse-tags
          multiple
          placeholder="请选择"
          @change="handleQuery"
        >
          <el-option
            v-for="(item, index) in cwListOption"
            :key="index"
            :value="item.userId"
            :label="item.nickName"
          ></el-option>
        </el-select>
      </el-form-item>

      <el-form-item
        label="最新会员等级"
        prop=""
        label-width="100px"
        v-if="isSeniorFlg"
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
            :label="item.cusCode"
            :value="item.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item
        label="会员等级变化"
        prop=""
        label-width="100px"
        v-if="isSeniorFlg"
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

      <el-form-item label="返点状态" prop="fdzt" v-if="isSeniorFlg">
        <el-select
          v-model="queryParams.fdzt"
          size="small"
          placeholder="请选择"
          clearable
          filterable
        >
          <el-option
            v-for="item in rebateStatusOptions"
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
        <el-button type="primary" size="mini" @click="handleToggleSenior">{{
          isSeniorFlg ? "收起高级检索" : "展开高级搜索"
        }}</el-button>
      </el-form-item>
    </el-form>
    <!-- 功能按钮 -->
    <div style="margin: 15px 0">
      <el-button type="primary" plain size="mini" @click="exportFlow"
        >导出</el-button
      >
      <el-button type="primary" plain size="mini" @click="batchReview"
        >批量审核</el-button
      >
      <p class="currencyTip">币种: USD</p>
    </div>
    <!-- 列表 -->
    <!-- 多选搜索组件弹窗 -->
    <MulSearchDialog
      mulTitle="批量查询"
      :show.sync="mulSearchDialogData.show"
      labelText="请输入返点流水号"
      @save="saveMulSearch"
    ></MulSearchDialog>
    <!-- 批量审核弹窗 -->
    <batch-review-dialog
      :visible="batchReviewDialogData.show"
      :customer-count="batchReviewDialogData.cusCount"
      :total-amount="batchReviewDialogData.totalAmount"
      @cancel="handleCancel"
      @approve="handleApprove"
      @cancel-distribution="handleCancelDistribution"
    />
  </div>
</template>

<script>
import MulSearchDialog from "../../../billManage/billDetails/components/mulSearchDialog.vue";
import BatchReviewDialog from "./cmp/batchReviewDialog.vue";
import { listMerchantApi } from "@/api/pub/pubApi";
import { listUser } from "@/api/system/user";

export default {
  name: "",
  components: {
    MulSearchDialog,
    BatchReviewDialog
  },
  props: {},
  data() {
    return {
      total: 0,
      loading: false,
      tableData: [],
      isSeniorFlg: false, // 是否展开高级搜索
      pageSizes: [100, 200, 300],
      tableHeight: 600,
      queryParams: {
        current: 1,
        size: 100,
        sj1: "",
        sj2: "",
        fdlsh: "",
        cusIds: "",
        cw: "",
        shr: "",
        hydj: "",
        hydjbh: "",
        zt: "",
        fdzt: ""
      },
      cloneQueryParams: {},
      dashboardConfig: [
        {
          key: "name",
          month: "7",
          title: "月待审核会员返点总金额",
          icon: "el-icon-document",
          isMoney: true // 是否金额 金额采取formater
        },
        {
          key: "hh1",
          month: "7",
          title: "月应返点",
          icon: "money",
          isMoney: true // 是否金额 金额采取formater
        },
        {
          key: "hh2",
          month: "7",
          title: "月待第一次返点",
          icon: "el-icon-present",
          isMoney: true // 是否金额 金额采取formater
        },
        {
          key: "hh3",
          month: "7",
          title: "月待二次返点",
          icon: "el-icon-present",
          isMoney: true // 是否金额 金额采取formater
        }
      ],
      dashboardData: [], // 返点看板数据
      endPickerOptions: {
        disabledDate: time => {
          if (!this.queryParams.sj1) {
            return false;
          }
          return time.getTime() < new Date(this.queryParams.sj1).getTime();
        }
      },
      mulSearchDialogData: {
        show: false
      },
      merchantOptions: [], // 商户option
      cwListOption: [], // 财务option
      memberLevelOptions: [], // 会员等级option
      levelChangeOptions: [
        { value: 1, label: "升级" },
        { value: 2, label: "降级" },
        { value: 3, label: "不变" }
      ], // 等级变更option
      equityFlowStatusOptions: [], // 权益流水状态option字典
      rebateStatusOptions: [], // 返点状态option字典
      multipleSelection: [], // 多选
      batchReviewDialogData: {
        show: false,
        cusCount: 0,
        totalAmount: 0
      }
    };
  },
  mounted() {
    this.handleQuery();
    this.setDefaultDateRange();
    this.getMerchantOptions();
    this.getListUserOptions();
    this.getDictData();
    this.cloneQueryParams = this._.cloneDeep(this.queryParams);
    window.onresize = () => {
      this.layoutTableHeight();
    };
  },
  methods: {
    getList() {},
    handleQuery() {
      this.queryParams.current = 1;
      this.getList();
    },
    resetQuery() {
      this.queryParams = this._.cloneDeep(this.cloneQueryParams);
      this.handleQuery();
    },
    getFieldValue(key) {
      return this.dashboardData[key] || 0;
    },
    // 初始化默认时间范围为上个月
    setDefaultDateRange() {
      const now = new Date();
      const startDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const endDate = new Date(now.getFullYear(), now.getMonth(), 0);
      this.queryParams.sj1 = this.formatDate(startDate);
      this.queryParams.sj2 = this.formatDate(endDate);
    },
    // 格式化日期为 yyyy-MM 格式
    formatDate(date) {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, "0");
      return `${year}-${month}`;
    },
    // 回车批量搜索返点流水号
    mulHandleQuery(val) {
      if (!val) {
        this.mulSearchDialogData.show = true;
      } else {
        this.handleQuery();
      }
    },
    saveMulSearch(data) {
      this.queryParams.number = data.replace(/[，\n]/g, ",");
      this.handleQuery();
      this.mulSearchDialogData.show = false;
    },
    // 获取商户列表
    getMerchantOptions() {
      listMerchantApi().then(res => {
        this.merchantOptions = res.data;
      });
    },
    // 获取人员信息
    getListUserOptions() {
      listUser({}).then(res => {
        this.cwListOption = res.rows || []; // 财务
      });
    },
    // 获取字典数据
    getDictData() {
      this.getDicts("equity_flow_status").then(res => {
        this.equityFlowStatusOptions = res.data;
      });
      this.getDicts("rebate_status").then(res => {
        this.rebateStatusOptions = res.data;
      });
    },
    // 是否展开搜索
    handleToggleSenior() {
      this.isSeniorFlg = !this.isSeniorFlg;
      this.$nextTick(() => {
        let hnum = this.$refs.queryFormRef.$el.offsetHeight;
        this.tableHeight = `calc(100vh - ${231 + hnum}px)`;
        // this.$refs.mainTableRef.doLayout();
      });
    },
    // 表格高度自适应
    layoutTableHeight() {
      let _this = this;
      let t = setTimeout(() => {
        clearTimeout(t);
        let hnum = _this.$refs.queryFormRef.$el.offsetHeight;
        _this.tableHeight = `calc(100vh - ${231 + hnum}px)`;
        // _this.$refs.mainTableRef.doLayout();
      }, 400);
    },
    // 列表勾选
    handleSelectionChange(data) {
      this.multipleSelection = data.map(item => item.id);
    },
    // 导出
    exportFlow() {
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
          .$confirm("是否确认导出所选流水数据?", {
            confirmButtonText: "确定",
            cancelButtonText: "取消",
            type: "warning"
          })
          .then(function () {
            console.log("调用导出接口");
            // hhhApi(exportParams).then(res => {
            //   that.exportFile(res, "流水.xlsx", "application/vnd.ms-excel");
            // });
          });
      }
    },
    // 批量审核
    batchReview() {
      const params = { ...this.queryParams };
      for (const key in params) {
        if (params[key] == "") {
          delete params[key];
        }
      }
      const excludeFields = ["current", "size"];
      const result = this.checkRequiredFields(params, excludeFields);
      if (this.multipleSelection.length == 0 && !result) {
        this.$message.warning("请勾选或者按照条件筛选需要审核的数据");
      } else {
        const reviewParams =
          this.multipleSelection.length == 0
            ? params
            : { ids: this.multipleSelection };
        console.log("调用获取批量审核数据接口");
        // hhhApi(reviewParams).then(res => {
        this.batchReviewDialogData.show = true;
        // });
      }
    },
    // 审核取消
    handleCancel() {
      this.batchReviewDialogData.show = false;
    },
    // 审核通过
    handleApprove(data) {
      console.log(data.description, "审核通过");
    },
    // 取消发放
    handleCancelDistribution(data) {
      console.log(data.description, "取消发放");
    }
  }
};
</script>

<style lang="scss" scoped>
.dashboard-container {
  width: 100%;
  margin-top: 15px;
  margin-bottom: 20px;
  .dashboard-row {
    margin: 0 !important;
    display: flex;
    // justify-content: space-between;
    flex-wrap: nowrap; // 强制不换行
  }
  .dashboard-card {
    padding: 16px;
    background: #fff;
    border-radius: 4px;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
    min-width: 200px;
    height: 120px;
    overflow: hidden;
  }
  .card-title {
    display: flex;
    align-items: center;
    font-size: 12px;
    color: #999;
    margin-bottom: 20px;

    i {
      margin-right: 4px;
      font-size: 14px;
      color: #666;
    }
  }
  .card-value {
    font-size: 26px;
    font-weight: bold;
    text-align: center;
    color: #666;
    margin: 8px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}
.currencyTip {
    display: inline-block;
    margin: 4px 0 0 10px;
    font-size: 16px;
    vertical-align: bottom;
    color: #f56c6c;
    font-weight: bold;
  }
</style>
