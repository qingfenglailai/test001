<template>
  <div class="app-container withdraw-application-page">
    <!-- 筛选条件 -->
    <el-form
      :model="queryParams"
      ref="queryForm"
      :inline="true"
      class="formbox-sty"
      label-width="80px"
    >
      <el-form-item label="申请时间" label-width="80px" prop="">
        <div class="display-flex" style="margin-left: 3px">
          <el-date-picker
            v-model="queryParams.applyStartTime"
            style="width: 220px"
            size="small"
            placeholder="开始时间"
            value-format="yyyy-MM-dd"
            type="date"
            :picker-options="startPickerOptions"
            @change="handleQuery"
          />
          <span style="box-sizing: border-box; margin: 0 6px">-</span>
          <el-date-picker
            v-model="queryParams.applyEndTime"
            style="width: 220px"
            size="small"
            placeholder="结束时间"
            value-format="yyyy-MM-dd"
            type="date"
            :picker-options="endPickerOptions"
            @change="handleQuery"
          />
        </div>
      </el-form-item>
      <el-form-item label="状态" prop="statusList" label-width="50px">
        <el-select
          v-model="queryParams.statusList"
          placeholder="请选择状态"
          clearable
          collapse-tags
          multiple
          filterable
          size="small"
          style="width: 220px"
          @change="handleQuery"
        >
          <el-option
            v-for="item in statusOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="客户代码" prop="cusCode">
        <el-input
          v-model.trim="queryParams.cusCode"
          placeholder="输入客户代码"
          clearable
          size="small"
          style="width: 180px"
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="提现单号" prop="settlementNo" v-if="isSeniorFlg">
        <el-input
          v-model.trim="queryParams.settlementNo"
          placeholder="输入提现单号"
          clearable
          size="small"
          style="width: 200px"
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="财务" prop="financeUserIds" v-if="isSeniorFlg" label-width="50px">
        <el-select
          v-model="queryParams.financeUserIds"
          placeholder="请选择财务"
          :loading="!financeOperatorLoaded"
          clearable
          collapse-tags
          multiple
          filterable
          size="small"
          style="width: 220px"
          @change="handleQuery"
        >
          <el-option
            v-for="(item, index) in financeSelectOptions"
            :key="'finance-opt-' + index"
            :label="item.nickName"
            :value="item.userId"
          />
        </el-select>
      </el-form-item>
      <el-form-item style="margin-right: 0">
        <el-button
          type="primary"
          icon="el-icon-search"
          size="mini"
          @click="handleQuery"
        >搜索</el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
        <el-button type="primary" size="mini" @click="handleToggleSenior">{{
          isSeniorFlg ? "收起高级检索" : "展开高级搜索"
        }}</el-button>
      </el-form-item>
    </el-form>

    <!-- 列表操作区 -->
    <div ref="boxCeilingRef" style="margin-bottom: 10px">
      <div class="list-toolbar">
        <el-button
          type="primary"
          plain
          icon="el-icon-download"
          size="mini"
          :loading="exportLoading"
          v-hasPermi="['withdraw:manage:export']"
          @click="handleExport"
        >导出</el-button>
        <span v-if="pendingCount > 0" class="pending-count">
          <span class="pending-count__label">待审核：</span>
          <span class="pending-count__value">{{ pendingCount }} 笔</span>
        </span>
      </div>
    </div>

    <!-- 数据表格 -->
    <div class="withdraw-table-panel" ref="tablePanelRef">
    <el-table
      v-loading="loading"
      :data="tableData"
      :height="tableHeight"
      ref="mainTableRef"
    >
      <el-table-column
        label="提现单号"
        align="center"
        prop="settlementNo"
        min-width="180"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        label="客户"
        align="center"
        prop="cusCode"
        min-width="130"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        label="申请时间"
        align="center"
        prop="applyAt"
        min-width="160"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        label="提现金额"
        align="center"
        min-width="120"
      >
        <template slot-scope="{ row }">
          {{ formatAmount(row.settlementAmount, row.currencySymbol) }}
        </template>
      </el-table-column>
      <el-table-column
        label="手续费"
        align="center"
        min-width="100"
      >
        <template slot-scope="{ row }">
          {{ formatAmount(row.feeAmount, row.currencySymbol) }}
        </template>
      </el-table-column>
      <el-table-column
        label="到账金额"
        align="center"
        min-width="120"
      >
        <template slot-scope="{ row }">
          {{ formatAmount(row.netAmount, row.currencySymbol) }}
        </template>
      </el-table-column>
      <el-table-column
        label="收款信息"
        align="center"
        prop="accountInformation"
        min-width="200"
      >
        <template slot-scope="{ row }">
          <editableCell
            :inputValue="row.accountInformation"
            :defaultTxt="'-'"
            multilineDisplay
            :maxLines="2"
            @hdBlur="handleAccountInfoBlur($event, row)"
          />
        </template>
      </el-table-column>
      <el-table-column
        label="状态"
        align="center"
        prop="status"
        min-width="100"
      >
        <template slot-scope="{ row }">
          <el-tag :type="getStatusTagType(row.status)" size="small">
            {{ row.statusLabel || getStatusLabel(row.status) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column
        align="center"
        prop="rejectReason"
        min-width="160"
      >
        <template #header>
          <span>
            拒绝原因
            <el-tooltip
              content="该字段会显示在商户端给客户查看，请使用英文填写拒绝原因"
              placement="top"
            >
              <i class="el-icon-question" style="cursor: pointer; margin-left: 2px"></i>
            </el-tooltip>
          </span>
        </template>
        <template slot-scope="{ row }">
          <editableCell
            :inputValue="row.rejectReason"
            :defaultTxt="'-'"
            multilineDisplay
            :maxLines="2"
            @hdBlur="handleRejectReasonBlur($event, row)"
          />
        </template>
      </el-table-column>
      <el-table-column
        label="财务"
        align="center"
        min-width="120"
        :show-overflow-tooltip="true"
      >
        <template slot-scope="{ row }">
          {{ formatFinanceNames(row.financeNames) }}
        </template>
      </el-table-column>
      <el-table-column
        label="处理人"
        align="center"
        prop="processedBy"
        min-width="110"
        :show-overflow-tooltip="true"
      >
        <template slot-scope="{ row }">
          {{ row.processedBy || '-' }}
        </template>
      </el-table-column>
      <el-table-column
        label="处理时间"
        align="center"
        prop="processedAt"
        min-width="160"
        :show-overflow-tooltip="true"
      >
        <template slot-scope="{ row }">
          {{ row.processedAt || '-' }}
        </template>
      </el-table-column>
      <el-table-column
        label="操作"
        align="center"
        fixed="right"
        min-width="100"
      >
        <template slot-scope="{ row }">
          <el-button
            v-if="isRowAuditable(row)"
            size="mini"
            type="text"
            v-hasPermi="['withdraw:manage:audit']"
            @click="openAuditDialog(row)"
          >审核</el-button>
          <span v-else class="withdraw-processed-text">已处理</span>
        </template>
      </el-table-column>
    </el-table>

    <!-- 分页 -->
    <div class="main-pagination" ref="paginationRef">
      <pagination
        :total="total"
        :page.sync="queryParams.current"
        :page-sizes="pageSizes"
        :limit.sync="queryParams.size"
        @pagination="getList"
      />
    </div>
    </div>

    <!-- 审核弹窗 -->
    <AuditWithdrawDialog
      :show.sync="auditDialogData.show"
      :row="auditDialogData.row"
      @success="getList"
    />
  </div>
</template>

<script>
import editableCell from "@/components/PageComponents/editableCell.vue";
import AuditWithdrawDialog from "./components/auditWithdrawDialog.vue";
import { getManageUsersByTypeApi } from "@/api/system/user";
import { formatMoney } from "@/utils/formatMoney";
import {
  withdrawPageApi,
  withdrawExportApi,
  withdrawUpdateFieldsApi
} from "@/api/commissionManage/withdrawApplication";

export default {
  name: "WithdrawalApplication",
  components: {
    editableCell,
    AuditWithdrawDialog
  },
  data() {
    return {
      isSeniorFlg: false,
      loading: false,
      exportLoading: false,
      tableData: [],
      total: 0,
      pendingCount: 0,
      tableHeight: 200,
      pageSizes: [30, 50, 100],
      queryParams: {
        current: 1,
        size: 30,
        applyStartTime: "",
        applyEndTime: "",
        statusList: [],
        cusCode: "",
        settlementNo: "",
        financeUserIds: []
      },
      cloneQueryParams: {},
      startPickerOptions: {
        disabledDate: time => {
          if (!this.queryParams.applyEndTime) {
            return false;
          }
          const endOfDay = new Date(this.queryParams.applyEndTime);
          endOfDay.setHours(0, 0, 0, 0);
          const selectedDay = new Date(time);
          selectedDay.setHours(0, 0, 0, 0);
          return selectedDay > endOfDay;
        }
      },
      endPickerOptions: {
        disabledDate: time => {
          if (!this.queryParams.applyStartTime) {
            return false;
          }
          const startOfDay = new Date(this.queryParams.applyStartTime);
          startOfDay.setHours(0, 0, 0, 0);
          const selectedDay = new Date(time);
          selectedDay.setHours(0, 0, 0, 0);
          return selectedDay < startOfDay;
        }
      },
      statusOptions: [
        { value: 1, label: "待审核" },
        { value: 2, label: "已完成" },
        { value: 3, label: "已拒绝" }
      ],
      operatorOptionsFinance: [],
      financeOperatorLoaded: false,
      auditDialogData: {
        show: false,
        row: {}
      }
    };
  },
  computed: {
    /** 财务下拉：财务部所有人员 + 无财务 */
    financeSelectOptions() {
      if (!this.financeOperatorLoaded) return [];
      return [
        { userId: 0, nickName: "无财务" },
        ...(this.operatorOptionsFinance || [])
      ];
    }
  },
  created() {
    this.initDefaultDateRange();
    this.cloneQueryParams = this._.cloneDeep(this.queryParams);
    this.getFinanceOptions();
    this.getList();
  },
  mounted() {
    this.resetPageHeight();
    window.addEventListener("resize", this.resetPageHeight);
  },
  beforeDestroy() {
    window.removeEventListener("resize", this.resetPageHeight);
  },
  methods: {
    initDefaultDateRange() {
      const end = new Date();
      const start = new Date();
      start.setDate(start.getDate() - 29);
      this.queryParams.applyStartTime = this.parseTime(start, "{y}-{m}-{d}");
      this.queryParams.applyEndTime = this.parseTime(end, "{y}-{m}-{d}");
    },
    getFinanceOptions() {
      this.financeOperatorLoaded = false;
      // manType: 4 财务人员（与 payment、客户管理等页面保持一致）
      getManageUsersByTypeApi({ manType: "4" })
        .then(res => {
          this.operatorOptionsFinance = res.data || [];
        })
        .catch(() => {
          this.operatorOptionsFinance = [];
        })
        .finally(() => {
          this.financeOperatorLoaded = true;
        });
    },
    buildListParams() {
      const params = { ...this.queryParams };
      if (params.applyStartTime) {
        params.applyStartTime = `${params.applyStartTime} 00:00:00`;
      }
      if (params.applyEndTime) {
        params.applyEndTime = `${params.applyEndTime} 23:59:59`;
      }
      Object.keys(params).forEach(key => {
        const val = params[key];
        if (Array.isArray(val) && val.length === 0) {
          delete params[key];
        } else if (val === "" || val === undefined || val === null) {
          delete params[key];
        }
      });
      return params;
    },
    getList() {
      this.loading = true;
      withdrawPageApi(this.buildListParams())
        .then(res => {
          const data = res.data || {};
          const pageInfo = data.pageInfo || data;
          this.tableData = pageInfo.records || data.records || [];
          this.total = parseInt(pageInfo.total || data.total || 0);
          this.pendingCount = parseInt(data.pendingCount || 0);
        })
        .catch(() => {
          this.tableData = [];
          this.total = 0;
        })
        .finally(() => {
          this.loading = false;
          this.$nextTick(() => {
            this.resetPageHeight();
            this.$refs.mainTableRef && this.$refs.mainTableRef.doLayout();
          });
        });
    },
    handleQuery() {
      this.queryParams.current = 1;
      this.getList();
    },
    resetQuery() {
      this.queryParams = this._.cloneDeep(this.cloneQueryParams);
      this.handleQuery();
      this.resetPageHeight();
    },
    handleExport() {
      const that = this;
      that
        .$confirm("是否确认导出当前筛选结果?", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning"
        })
        .then(() => {
          that.exportLoading = true;
          return withdrawExportApi(that.buildListParams());
        })
        .then(res => {
          that.exportFile(
            res,
            `提现申请_${that.parseTime(new Date(), "{y}{m}{d}{h}{i}{s}")}.xlsx`,
            "application/vnd.ms-excel"
          );
        })
        .catch(() => {})
        .finally(() => {
          that.exportLoading = false;
        });
    },
    isRowAuditable(row) {
      return Number(row.status) === 1;
    },
    openAuditDialog(row) {
      this.auditDialogData.row = { ...row };
      this.auditDialogData.show = true;
    },
    handleAccountInfoBlur(value, row) {
      const newValue = (value || "").trim();
      const oldValue = (row.accountInformation || "").trim();
      if (newValue === oldValue) return;
      if (!newValue && !oldValue) return;
      withdrawUpdateFieldsApi({
        id: row.id,
        accountInformation: newValue === "-" ? "" : newValue
      })
        .then(() => {
          this.$message.success("收款信息更新成功");
          row.accountInformation = newValue === "-" ? "" : newValue;
        })
        .catch(() => {
          this.getList();
        });
    },
    handleRejectReasonBlur(value, row) {
      const newValue = (value || "").trim();
      const oldValue = (row.rejectReason || "").trim();
      if (newValue === oldValue) return;
      if (newValue === "-" && !oldValue) return;
      withdrawUpdateFieldsApi({
        id: row.id,
        rejectReason: newValue === "-" ? "" : newValue
      })
        .then(() => {
          this.$message.success("拒绝原因更新成功");
          row.rejectReason = newValue === "-" ? "" : newValue;
        })
        .catch(() => {
          this.getList();
        });
    },
    formatAmount(amount, symbol) {
      const prefix = symbol || "";
      return `${prefix}${formatMoney(amount)}`;
    },
    formatFinanceNames(names) {
      if (!names || !names.length) return "-";
      return names.join("、");
    },
    getStatusLabel(status) {
      const item = this.statusOptions.find(opt => opt.value === status);
      return item ? item.label : "-";
    },
    getStatusTagType(status) {
      const map = {
        1: "warning",
        2: "success",
        3: "danger",
        4: "info"
      };
      return map[status] || "info";
    },
    handleToggleSenior() {
      this.isSeniorFlg = !this.isSeniorFlg;
      this.resetPageHeight(300);
    },
    resetPageHeight(delay = 0) {
      const run = () => {
        this.$nextTick(() => {
          const panelEl = this.$refs.tablePanelRef;
          const paginationEl = this.$refs.paginationRef;
          const tableRef = this.$refs.mainTableRef;
          if (!panelEl || !tableRef) return;

          const panelHeight = panelEl.clientHeight;
          const paginationHeight = paginationEl ? paginationEl.offsetHeight : 0;
          this.tableHeight = Math.max(Math.floor(panelHeight - paginationHeight), 200);
          tableRef.doLayout();
        });
      };
      if (delay > 0) {
        setTimeout(run, delay);
      } else {
        run();
      }
    }
  }
};
</script>

<style lang="scss" scoped>
.withdraw-application-page {
  display: flex;
  flex-direction: column;
  height: calc(100vh - 84px);
  overflow: hidden;
  box-sizing: border-box;
}

.withdraw-table-panel {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.list-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.pending-count {
  font-size: 13px;

  &__label {
    color: #303133;
  }

  &__value {
    color: #e6a23c;
    font-weight: 700;
  }
}

.withdraw-processed-text {
  color: #c0c4cc;
  font-size: 12px;
  line-height: 28px;
}

.main-pagination {
  flex-shrink: 0;
  background: #fff;
  border-top: 1px solid #ebeef5;
  padding: 4px 8px;

  ::v-deep .pagination-container {
    height: 45px;
    margin-top: 0 !important;
    padding: 8px 16px;
  }
}
</style>
