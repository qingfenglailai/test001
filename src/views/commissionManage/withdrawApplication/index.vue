<template>
  <div class="app-container">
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
        <span v-if="pendingCount > 0" class="pending-count">
          待审核：{{ pendingCount }} 笔
        </span>
        <el-button
          type="primary"
          plain
          icon="el-icon-download"
          size="mini"
          :loading="exportLoading"
          v-hasPermi="['withdraw:manage:export']"
          @click="handleExport"
        >导出</el-button>
      </div>
    </div>

    <!-- 数据表格 -->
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
            v-if="row.auditable"
            size="mini"
            type="text"
            @click="openAuditDialog(row)"
          >审核</el-button>
          <el-button
            v-else
            size="mini"
            type="text"
            disabled
          >已处理</el-button>
        </template>
      </el-table-column>
    </el-table>

    <pagination
      v-show="total > 0"
      :total="total"
      :page.sync="queryParams.current"
      :page-sizes="pageSizes"
      :limit.sync="queryParams.size"
      @pagination="getList"
      style="margin-top: 6px !important;"
    />

    <!-- 审核弹窗 -->
    <el-dialog
      title="提现审核"
      :visible.sync="auditDialog.visible"
      width="560px"
      append-to-body
      @close="resetAuditDialog"
    >
      <el-descriptions :column="1" border size="small">
        <el-descriptions-item label="提现单号">
          {{ auditDialog.row.settlementNo }}
        </el-descriptions-item>
        <el-descriptions-item label="客户">
          {{ auditDialog.row.cusCode }}
        </el-descriptions-item>
        <el-descriptions-item label="申请时间">
          {{ auditDialog.row.applyAt }}
        </el-descriptions-item>
        <el-descriptions-item label="提现金额">
          {{ formatAmount(auditDialog.row.settlementAmount, auditDialog.row.currencySymbol) }}
        </el-descriptions-item>
        <el-descriptions-item label="收款信息">
          {{ auditDialog.row.accountInformation || '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="账户类型">
          {{ auditDialog.row.accountTypeLabel || '-' }}
        </el-descriptions-item>
      </el-descriptions>

      <div v-if="auditDialog.showRejectForm" style="margin-top: 16px">
        <div style="margin-bottom: 8px">
          <span>拒绝原因</span>
          <el-tooltip
            content="该字段会显示在商户端给客户查看，请使用英文填写拒绝原因"
            placement="top"
          >
            <i class="el-icon-question" style="cursor: pointer; margin-left: 4px"></i>
          </el-tooltip>
          <span style="color: #f56c6c; margin-left: 4px">*</span>
        </div>
        <el-input
          v-model.trim="auditDialog.rejectReason"
          type="textarea"
          :rows="3"
          maxlength="200"
          show-word-limit
          placeholder="请使用英文填写拒绝原因"
        />
      </div>

      <div slot="footer" class="dialog-footer">
        <el-button @click="auditDialog.visible = false">取 消</el-button>
        <template v-if="!auditDialog.showRejectForm">
          <el-button type="danger" :loading="auditDialog.loading" @click="showRejectForm">
            拒 绝
          </el-button>
          <el-button type="primary" :loading="auditDialog.loading" @click="handleApprove">
            同 意
          </el-button>
        </template>
        <template v-else>
          <el-button @click="auditDialog.showRejectForm = false">返 回</el-button>
          <el-button type="danger" :loading="auditDialog.loading" @click="handleReject">
            确认拒绝
          </el-button>
        </template>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import editableCell from "@/components/PageComponents/editableCell.vue";
import { selectByUserDeptNameApi } from "@/api/afterSalesManage/afterSales";
import { formatMoney } from "@/utils/formatMoney";
import {
  withdrawPageApi,
  withdrawExportApi,
  withdrawApproveApi,
  withdrawRejectApi,
  withdrawUpdateFieldsApi
} from "@/api/commissionManage/withdrawApplication";

const FINANCE_SYSTEM_USER_ID = -1;

export default {
  name: "WithdrawalApplication",
  components: {
    editableCell
  },
  data() {
    return {
      isSeniorFlg: false,
      loading: false,
      exportLoading: false,
      tableData: [],
      total: 0,
      pendingCount: 0,
      tableHeight: "calc(100vh - 320px)",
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
      auditDialog: {
        visible: false,
        loading: false,
        showRejectForm: false,
        rejectReason: "",
        row: {}
      }
    };
  },
  computed: {
    financeSelectOptions() {
      if (!this.financeOperatorLoaded) return [];
      return [
        { userId: 0, nickName: "无财务" },
        { userId: FINANCE_SYSTEM_USER_ID, nickName: "系统" },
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
      selectByUserDeptNameApi({ deptName: "财务部" })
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
          const pageInfo = data.pageInfo || {};
          this.tableData = pageInfo.records || [];
          this.total = parseInt(pageInfo.total || 0);
          this.pendingCount = parseInt(data.pendingCount || 0);
        })
        .finally(() => {
          this.loading = false;
          this.$nextTick(() => {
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
    openAuditDialog(row) {
      this.auditDialog.row = { ...row };
      this.auditDialog.rejectReason = "";
      this.auditDialog.showRejectForm = false;
      this.auditDialog.visible = true;
    },
    resetAuditDialog() {
      this.auditDialog.loading = false;
      this.auditDialog.showRejectForm = false;
      this.auditDialog.rejectReason = "";
      this.auditDialog.row = {};
    },
    showRejectForm() {
      this.auditDialog.showRejectForm = true;
      this.auditDialog.rejectReason = "";
    },
    handleApprove() {
      const row = this.auditDialog.row;
      if (!row.id) return;
      this.auditDialog.loading = true;
      withdrawApproveApi(row.id)
        .then(() => {
          this.$message.success("审核通过");
          this.auditDialog.visible = false;
          this.getList();
        })
        .finally(() => {
          this.auditDialog.loading = false;
        });
    },
    handleReject() {
      const row = this.auditDialog.row;
      const reason = (this.auditDialog.rejectReason || "").trim();
      if (!reason) {
        this.$message.warning("请填写拒绝原因");
        return;
      }
      if (!row.id) return;
      this.auditDialog.loading = true;
      withdrawRejectApi({
        id: row.id,
        rejectReason: reason
      })
        .then(() => {
          this.$message.success("已拒绝该提现申请");
          this.auditDialog.visible = false;
          this.getList();
        })
        .finally(() => {
          this.auditDialog.loading = false;
        });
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
      const t = setTimeout(() => {
        clearTimeout(t);
        this.resetPageHeight();
      }, 300);
    },
    resetPageHeight() {
      this.$nextTick(() => {
        const formEl = this.$refs.queryForm && this.$refs.queryForm.$el;
        const hnum = formEl ? formEl.offsetHeight : 0;
        this.tableHeight = `calc(100vh - ${280 + hnum}px)`;
        this.$refs.mainTableRef && this.$refs.mainTableRef.doLayout();
      });
    }
  }
};
</script>

<style lang="scss" scoped>
.list-toolbar {
  display: flex;
  align-items: center;
  gap: 12px;
}

.pending-count {
  color: #e6a23c;
  font-size: 13px;
}
</style>
