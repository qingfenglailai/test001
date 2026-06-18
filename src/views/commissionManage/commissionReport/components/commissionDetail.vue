<template>
  <div class="commission-detail">
    <!-- 顶部汇总卡片 -->
    <div class="summary-cards">
      <div
        v-for="card in summaryCardConfig"
        :key="card.key"
        class="summary-card"
      >
        <div class="summary-card__icon" :class="card.iconClass">
          <i :class="card.icon"></i>
        </div>
        <div class="summary-card__content">
          <div class="summary-card__label">{{ card.label }}</div>
          <div class="summary-card__value">
            {{ getCardDisplayValue(card) }}
          </div>
        </div>
      </div>
    </div>

    <!-- 筛选 -->
    <div class="filter-panel">
      <el-form
        :model="queryParams"
        ref="queryForm"
        :inline="true"
        class="filter-form"
        label-width="90px"
        @submit.native.prevent
      >
        <el-form-item label="时间范围" prop="consumeStartTime" label-width="70px">
          <div class="date-range-picker">
            <el-date-picker
              v-model="queryParams.consumeStartTime"
              style="width: 168px"
              size="small"
              placeholder="开始时间"
              value-format="yyyy-MM-dd"
              type="date"
              :picker-options="startPickerOptions"
            />
            <span class="date-range-picker__separator">-</span>
            <el-date-picker
              v-model="queryParams.consumeEndTime"
              style="width: 168px"
              size="small"
              placeholder="结束时间"
              value-format="yyyy-MM-dd"
              type="date"
              :picker-options="endPickerOptions"
            />
          </div>
        </el-form-item>
        <el-form-item label="客户" prop="cusIds" label-width="50px">
          <el-select
            v-model="queryParams.cusIds"
            placeholder="全部客户"
            clearable
            filterable
            multiple
            collapse-tags
            reserve-keyword
            size="small"
            style="width: 240px"
            @change="handleCustomerChange"
          >
            <el-option
              v-for="item in customerOptions"
              :key="item.id"
              :label="item.cusCode"
              :value="item.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="转介绍客户" prop="cusIdFroms">
          <el-select
            v-model="queryParams.cusIdFroms"
            placeholder="全部客户"
            clearable
            filterable
            multiple
            collapse-tags
            size="small"
            style="width: 320px"
            :loading="referredClientLoading"
          >
            <el-option
              v-for="item in referredClientOptions"
              :key="item.id"
              :label="getReferredClientLabel(item)"
              :value="item.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="返现状态" prop="cashbackStatusFilter">
          <el-select
            v-model="queryParams.cashbackStatusFilter"
            size="small"
            style="width: 140px"
          >
            <el-option
              v-for="item in cashbackStatusOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="币种" prop="currencyMode" label-width="50px">
          <el-select
            v-model="queryParams.currencyMode"
            size="small"
            style="width: 140px"
            @change="handleQuery"
          >
            <el-option
              v-for="item in currencyOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item class="filter-actions">
          <el-button type="primary" icon="el-icon-search" size="small" @click="handleQuery">查询</el-button>
          <el-button icon="el-icon-refresh" size="small" @click="resetQuery">重置</el-button>
        </el-form-item>
      </el-form>
    </div>

    <!-- 列表区域 -->
    <div class="list-section" ref="listSectionRef">
      <div class="list-header">
        <div class="list-header__actions">
          <el-button
            type="primary"
            plain
            icon="el-icon-refresh"
            size="small"
            :loading="recalculateLoading"
            v-hasPermi="['commissionReport:manage:recalRate']"
            @click="handleRecalculate"
          >重算汇率</el-button>
          <el-button
            type="primary"
            plain
            icon="el-icon-download"
            size="small"
            :loading="exportLoading"
            v-hasPermi="['commissionReport:manage:export']"
            @click="handleExport"
          >导出Excel</el-button>
        </div>
      </div>

      <div class="table-panel" ref="tablePanelRef">
        <el-table
          v-loading="loading"
          :data="tableData"
          :height="tableHeight"
          ref="mainTableRef"
          class="commission-detail-table"
          @selection-change="handleSelectionChange"
        >
          <el-table-column type="selection" width="48" align="center" />
          <el-table-column label="消费时间" align="center" min-width="1">
            <template slot-scope="{ row }">
              {{ row.consumeAt || '-' }}
            </template>
          </el-table-column>
          <el-table-column label="客户" align="center" min-width="1" class-name="col-ellipsis" show-overflow-tooltip>
            <template slot-scope="{ row }">
              {{ row.cusCode || '-' }}
            </template>
          </el-table-column>
          <el-table-column label="转介绍客户" align="center" width="160" class-name="col-ellipsis" show-overflow-tooltip>
            <template slot-scope="{ row }">
              {{ row.referredClientLabel || formatReferredClient(row) }}
            </template>
          </el-table-column>
          <el-table-column label="返佣比例" align="center" min-width="1">
            <template slot-scope="{ row }">
              {{ row.commissionRateLabel || '-' }}
            </template>
          </el-table-column>
          <el-table-column label="消费金额" align="center" min-width="1">
            <template slot-scope="{ row }">
              {{ formatConsumptionAmount(row) }}
            </template>
          </el-table-column>
          <el-table-column label="返佣金额" align="center" min-width="1">
            <template slot-scope="{ row }">
              <span class="text-bold">{{ formatCommissionAmount(row.commissionAmount, row) }}</span>
            </template>
          </el-table-column>
          <el-table-column label="待返佣金额" align="center" min-width="1">
            <template slot-scope="{ row }">
              {{ formatCommissionAmount(row.pendingCommissionAmount, row) }}
            </template>
          </el-table-column>
          <el-table-column label="消费关联Performance ID" align="center" width="180" show-overflow-tooltip>
            <template slot-scope="{ row }">
              {{ formatPerformanceId(row.sourcePerformanceId) }}
            </template>
          </el-table-column>
          <el-table-column label="待返关联Performance ID" align="center" width="180" show-overflow-tooltip>
            <template slot-scope="{ row }">
              <span class="performance-ids">{{ formatPendingPerformanceIds(row.pendingPerformanceIds) }}</span>
            </template>
          </el-table-column>
          <el-table-column label="返现状态" align="center" min-width="1">
            <template slot-scope="{ row }">
              <el-button
                v-if="row.cashbackStatus"
                :type="getCashbackTagType(row.cashbackStatus)"
                plain
                size="mini"
                class="cashback-status-btn"
              >{{ formatCashbackStatus(row.cashbackStatus) }}</el-button>
              <span v-else>-</span>
            </template>
          </el-table-column>
        </el-table>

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
    </div>
  </div>
</template>

<script>
import { formatMoney } from '@/utils/formatMoney'
import { getCustomerListInit } from '@/api/system/customer'
import {
  detailPageApi,
  detailExportApi,
  recalculateExchangeRateApi,
  referredClientsListApi
} from '@/api/commissionManage/commissionReport'

const DEFAULT_SUMMARY_CARDS = {
  totalCommissionAmount: 0,
  pendingCommissionAmount: 0,
  currency: '',
  currencySymbol: ''
}

const CURRENCY_SYMBOL_MAP = {
  CNY: '¥',
  USD: '$',
  EUR: '€',
  GBP: '£'
}

const CASHBACK_STATUS_LABEL = {
  ALL: '全部',
  PAID: '已支付',
  PARTIAL_PAID: '部分支付',
  PENDING: '待支付',
  已支付: '已支付',
  部分支付: '部分支付',
  待支付: '待支付'
}

const CASHBACK_STATUS_TAG = {
  PAID: 'success',
  PARTIAL_PAID: 'warning',
  PENDING: 'danger',
  已支付: 'success',
  部分支付: 'warning',
  待支付: 'danger'
}

function formatDateStr(date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function getCurrencySymbol(code) {
  if (!code || code === 'ORIGINAL' || code === '原始币种') {
    return ''
  }
  return CURRENCY_SYMBOL_MAP[code] || code
}

export default {
  name: 'CommissionDetail',
  props: {
    drillDownParams: {
      type: Object,
      default: null
    }
  },
  data() {
    return {
      loading: false,
      recalculateLoading: false,
      exportLoading: false,
      referredClientLoading: false,
      tableData: [],
      total: 0,
      tableHeight: 200,
      pageSizes: [50, 100, 200],
      selectedRows: [],
      summaryCards: { ...DEFAULT_SUMMARY_CARDS },
      referredClientOptions: [],
      customerOptions: [],
      currencyOptions: [
        { label: '原始币种', value: 'ORIGINAL' },
        { label: 'CNY', value: 'CNY' }
      ],
      cashbackStatusOptions: [
        { label: '全部', value: 'ALL' },
        { label: '已支付', value: 'PAID' },
        { label: '部分支付', value: 'PARTIAL_PAID' },
        { label: '待支付', value: 'PENDING' }
      ],
      summaryCardConfig: [
        {
          key: 'totalCommissionAmount',
          label: '总返佣金额',
          icon: 'el-icon-data-line',
          iconClass: 'icon-green',
          isMoney: true
        },
        {
          key: 'pendingCommissionAmount',
          label: '待返佣金额',
          icon: 'el-icon-time',
          iconClass: 'icon-orange',
          isMoney: true
        }
      ],
      queryParams: {
        current: 1,
        size: 50,
        consumeStartTime: '',
        consumeEndTime: '',
        cusIds: [],
        cusIdFroms: [],
        cashbackStatusFilter: 'ALL',
        currencyMode: 'CNY'
      },
      cloneQueryParams: {},
      startPickerOptions: {
        disabledDate: time => {
          const selectedDay = new Date(time)
          selectedDay.setHours(0, 0, 0, 0)
          const today = new Date()
          today.setHours(0, 0, 0, 0)
          if (selectedDay.getTime() > today.getTime()) {
            return true
          }
          if (!this.queryParams.consumeEndTime) {
            return false
          }
          const endOfDay = new Date(this.queryParams.consumeEndTime)
          endOfDay.setHours(0, 0, 0, 0)
          return selectedDay.getTime() > endOfDay.getTime()
        }
      },
      endPickerOptions: {
        disabledDate: time => {
          const selectedDay = new Date(time)
          selectedDay.setHours(0, 0, 0, 0)
          const today = new Date()
          today.setHours(0, 0, 0, 0)
          if (selectedDay.getTime() > today.getTime()) {
            return true
          }
          if (!this.queryParams.consumeStartTime) {
            return false
          }
          const startOfDay = new Date(this.queryParams.consumeStartTime)
          startOfDay.setHours(0, 0, 0, 0)
          return selectedDay.getTime() < startOfDay.getTime()
        }
      }
    }
  },
  computed: {
    isCnyMode() {
      return this.queryParams.currencyMode === 'CNY'
    }
  },
  watch: {
    drillDownParams: {
      deep: true,
      handler(val) {
        if (val && val.cusId) {
          this.applyDrillDownCustomer(val.cusId)
        }
      }
    }
  },
  created() {
    this.initDefaultDateRange()
    this.customerOptions = getCustomerListInit()
    this.cloneQueryParams = this._.cloneDeep(this.queryParams)
    if (this.drillDownParams && this.drillDownParams.cusId) {
      this.queryParams.cusIds = [this.drillDownParams.cusId]
    }
    this.loadReferredClients()
    this.getList()
  },
  mounted() {
    this.resetPageHeight()
    window.addEventListener('resize', this.resetPageHeight)
  },
  beforeDestroy() {
    window.removeEventListener('resize', this.resetPageHeight)
  },
  methods: {
    initDefaultDateRange() {
      const end = new Date()
      const start = new Date()
      start.setDate(start.getDate() - 6)
      this.queryParams.consumeStartTime = formatDateStr(start)
      this.queryParams.consumeEndTime = formatDateStr(end)
    },
    buildListParams(extra = {}) {
      const params = {
        ...this.queryParams,
        ...extra
      }

      if (params.cashbackStatusFilter === 'ALL') {
        delete params.cashbackStatusFilter
      }

      Object.keys(params).forEach(key => {
        const val = params[key]
        if (val === '' || val === undefined || val === null) {
          delete params[key]
        }
        if (Array.isArray(val) && val.length === 0) {
          delete params[key]
        }
      })

      return params
    },
    applyDrillDownCustomer(cusId) {
      this.queryParams.cusIds = [cusId]
      this.queryParams.cusIdFroms = []
      this.loadReferredClients()
      this.handleQuery()
    },
    handleCustomerChange() {
      this.queryParams.cusIdFroms = []
      this.loadReferredClients()
    },
    validateDateRange() {
      if (!this.queryParams.consumeStartTime || !this.queryParams.consumeEndTime) {
        this.$message.warning('请选择时间范围')
        return false
      }
      const start = new Date(this.queryParams.consumeStartTime)
      const end = new Date(this.queryParams.consumeEndTime)
      if (start.getTime() > end.getTime()) {
        this.$message.warning('开始日期不能晚于结束日期')
        return false
      }
      const maxEnd = new Date(start)
      maxEnd.setMonth(maxEnd.getMonth() + 12)
      if (end.getTime() > maxEnd.getTime()) {
        this.$message.warning('时间范围不能超过12个月')
        return false
      }
      return true
    },
    loadReferredClients() {
      this.referredClientLoading = true
      const params = {}
      const cusIds = this.queryParams.cusIds || []
      if (cusIds.length > 0) {
        params.cusIds = cusIds
      }
      referredClientsListApi(params)
        .then(res => {
          this.referredClientOptions = res.data || []
        })
        .catch(() => {
          this.referredClientOptions = []
        })
        .finally(() => {
          this.referredClientLoading = false
        })
    },
    getList() {
      if (!this.validateDateRange()) {
        return
      }

      this.loading = true
      detailPageApi(this.buildListParams())
        .then(res => {
          const data = res.data || {}
          this.summaryCards = {
            ...DEFAULT_SUMMARY_CARDS,
            ...(data.summaryCards || {})
          }
          const pageInfo = data.pageInfo || {}
          this.tableData = pageInfo.records || []
          this.total = parseInt(pageInfo.total || 0, 10)
        })
        .catch(() => {
          this.tableData = []
          this.total = 0
          this.summaryCards = { ...DEFAULT_SUMMARY_CARDS }
        })
        .finally(() => {
          this.loading = false
          this.selectedRows = []
          this.$nextTick(() => {
            this.resetPageHeight()
            this.$refs.mainTableRef && this.$refs.mainTableRef.doLayout()
          })
        })
    },
    handleQuery() {
      this.queryParams.current = 1
      this.getList()
    },
    resetQuery() {
      this.queryParams = this._.cloneDeep(this.cloneQueryParams)
      this.loadReferredClients()
      this.handleQuery()
    },
    handleSelectionChange(rows) {
      this.selectedRows = rows || []
    },
    handleRecalculate() {
      if (!this.validateDateRange()) {
        return
      }

      const selectedIds = this.selectedRows.map(item => item.orderId).filter(Boolean)
      const tip = selectedIds.length
        ? `确认对选中的 ${selectedIds.length} 条记录重算汇率？`
        : '将按当前筛选条件批量重算汇率，是否继续？'

      this.$confirm(tip, '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(() => {
          this.recalculateLoading = true
          const params = this.buildListParams()
          if (selectedIds.length) {
            params.orderIds = selectedIds
          }
          return recalculateExchangeRateApi(params)
        })
        .then(() => {
          this.$message.success('重算汇率成功')
          this.getList()
        })
        .catch(err => {
          if (err !== 'cancel') {
            // 错误提示由 request 拦截器处理
          }
        })
        .finally(() => {
          this.recalculateLoading = false
        })
    },
    handleExport() {
      if (!this.validateDateRange()) {
        return
      }
      const selectedIds = this.selectedRows.map(item => item.orderId).filter(Boolean)
      const tip = selectedIds.length
        ? `是否确认导出选中的 ${selectedIds.length} 条记录?`
        : '是否确认导出当前筛选结果?'
      const that = this
      that
        .$confirm(tip, '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        })
        .then(() => {
          that.exportLoading = true
          const params = that.buildListParams()
          if (selectedIds.length) {
            params.orderIds = selectedIds
          }
          return detailExportApi(params)
        })
        .then(res => {
          that.exportFile(
            res,
            `客户佣金明细_${that.parseTime(new Date(), '{y}{m}{d}{h}{i}{s}')}.xlsx`,
            'application/vnd.ms-excel'
          )
        })
        .catch(() => {})
        .finally(() => {
          that.exportLoading = false
        })
    },
    getReferredClientLabel(item) {
      if (item.cusNickName) {
        return `${item.cusCode} (${item.cusNickName})`
      }
      return item.cusCode || '-'
    },
    formatReferredClient(row) {
      if (row.cusCodeFrom && row.cusNickNameFrom) {
        return `${row.cusCodeFrom} (${row.cusNickNameFrom})`
      }
      return row.cusCodeFrom || '-'
    },
    getCardDisplayValue(card) {
      const value = this.summaryCards[card.key]
      if (card.isMoney) {
        if (!this.isCnyMode) {
          return '--'
        }
        const symbol = getCurrencySymbol(this.summaryCards.currency) || '¥'
        return `${symbol} ${formatMoney(value)}`
      }
      return value != null ? value : 0
    },
    formatConsumptionAmount(row) {
      if (row.consumptionAmount === null || row.consumptionAmount === undefined || row.consumptionAmount === '') {
        return '-'
      }
      const symbol = getCurrencySymbol(row.consumptionCurrency)
      return `${symbol} ${formatMoney(row.consumptionAmount)}`
    },
    formatCommissionAmount(amount, row) {
      if (amount === null || amount === undefined || amount === '') {
        return '-'
      }
      const symbol = this.isCnyMode
        ? (getCurrencySymbol(this.summaryCards.currency) || '¥')
        : (row.currencySymbol || getCurrencySymbol(row.currency) || getCurrencySymbol(row.consumptionCurrency) || '')
      if (!symbol) {
        return formatMoney(amount)
      }
      return `${symbol} ${formatMoney(amount)}`
    },
    formatPerformanceId(id) {
      if (id === null || id === undefined || id === '') {
        return '-'
      }
      return id
    },
    formatPendingPerformanceIds(value) {
      if (!value || !String(value).trim()) {
        return '-'
      }
      return String(value).trim()
    },
    formatCashbackStatus(status) {
      return CASHBACK_STATUS_LABEL[status] || status || '-'
    },
    getCashbackTagType(status) {
      return CASHBACK_STATUS_TAG[status] || 'info'
    },
    resetPageHeight() {
      this.$nextTick(() => {
        const panelEl = this.$refs.tablePanelRef
        const paginationEl = this.$refs.paginationRef
        const tableRef = this.$refs.mainTableRef
        if (!panelEl || !tableRef) return

        const panelHeight = panelEl.clientHeight
        const paginationHeight = paginationEl ? paginationEl.offsetHeight : 0
        this.tableHeight = Math.max(Math.floor(panelHeight - paginationHeight), 200)
        this.stretchTableFullWidth()
      })
    },
    stretchTableFullWidth() {
      const tableRef = this.$refs.mainTableRef
      if (!tableRef || !tableRef.$el) return

      tableRef.doLayout()
      this.$nextTick(() => {
        const bodyWrapper = tableRef.$el.querySelector('.el-table__body-wrapper')
        if (!bodyWrapper) return

        const tableWidth = bodyWrapper.clientWidth
        const headerTable = tableRef.$el.querySelector('.el-table__header-wrapper table')
        const bodyTable = bodyWrapper.querySelector('table')
        const emptyBlock = tableRef.$el.querySelector('.el-table__empty-block')

        if (headerTable) headerTable.style.width = `${tableWidth}px`
        if (bodyTable) bodyTable.style.width = `${tableWidth}px`
        if (emptyBlock) emptyBlock.style.width = `${tableWidth}px`

        tableRef.doLayout()
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.commission-detail {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.summary-cards {
  display: flex;
  gap: 16px;
  margin-bottom: 16px;
  flex-shrink: 0;
}

.summary-card {
  flex: 1;
  display: flex;
  align-items: flex-start;
  padding: 20px;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08);
  min-width: 0;

  &__icon {
    width: 44px;
    height: 44px;
    border-radius: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-right: 14px;
    flex-shrink: 0;

    i {
      font-size: 22px;
      color: #fff;
    }

    &.icon-green {
      background: linear-gradient(135deg, #67c23a, #85ce61);
    }

    &.icon-orange {
      background: linear-gradient(135deg, #e6a23c, #f0c78a);
    }
  }

  &__content {
    min-width: 0;
    flex: 1;
  }

  &__label {
    font-size: 13px;
    color: #909399;
    margin-bottom: 6px;
  }

  &__value {
    font-size: 22px;
    font-weight: 700;
    color: #303133;
    line-height: 1.3;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
}

.filter-panel {
  background: #fff;
  border-radius: 8px;
  padding: 16px 16px 4px;
  margin-bottom: 16px;
  flex-shrink: 0;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.06);
}

.filter-form {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
}

.filter-actions {
  margin-right: 0 !important;
}

.date-range-picker {
  display: flex;
  align-items: center;

  &__separator {
    box-sizing: border-box;
    margin: 0 4px;
    color: #606266;
  }
}

.list-section {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.06);
  overflow: hidden;
}

.list-header {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  padding: 14px 16px;
  border-bottom: 1px solid #ebeef5;
  flex-shrink: 0;

  &__actions {
    display: flex;
    align-items: center;
    gap: 8px;
  }
}

.table-panel {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  padding: 0;
}

.commission-detail-table {
  width: 100%;

  ::v-deep .el-table__header-wrapper,
  ::v-deep .el-table__body-wrapper,
  ::v-deep .el-table__header,
  ::v-deep .el-table__body {
    width: 100% !important;
  }

  ::v-deep .el-table__empty-block {
    width: 100% !important;
    min-width: 100%;
  }

  ::v-deep table {
    table-layout: fixed;
    width: 100% !important;
  }

  ::v-deep .el-table__header-wrapper th .cell,
  ::v-deep .el-table__body-wrapper td .cell {
    text-align: center;
    padding-left: 6px;
    padding-right: 6px;
    word-break: break-word;
    white-space: normal;
    line-height: 1.4;
  }

  ::v-deep td.col-ellipsis .cell {
    white-space: nowrap !important;
    overflow: hidden;
    text-overflow: ellipsis;
    word-break: normal !important;
  }

  ::v-deep .el-table__header-wrapper th,
  ::v-deep .el-table__body-wrapper td {
    text-align: center;
  }

  ::v-deep .cashback-status-btn {
    pointer-events: none;
    cursor: default;
    padding: 5px 12px;
  }
}

.performance-ids {
  white-space: pre-line;
  word-break: break-all;
  line-height: 1.5;
}

.text-bold {
  font-weight: 600;
  color: #303133;
}

.main-pagination {
  flex-shrink: 0;
  border-top: 1px solid #ebeef5;
  padding: 0 16px;

  ::v-deep .pagination-container {
    height: 45px;
    margin-top: 0 !important;
    padding: 8px 0;
  }
}
</style>
