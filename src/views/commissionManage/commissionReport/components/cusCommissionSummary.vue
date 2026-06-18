<template>
  <div class="cus-commission-summary">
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

    <!-- 筛选条件 -->
    <div class="filter-panel">
      <el-form
        :model="queryParams"
        ref="queryForm"
        :inline="true"
        class="filter-form"
        label-width="80px"
        @submit.native.prevent
      >
        <el-form-item label="客户搜索" prop="customerKeyword">
          <el-input
            v-model.trim="queryParams.customerKeyword"
            placeholder="输入客户代码或名称"
            clearable
            size="small"
            style="width: 240px"
            prefix-icon="el-icon-search"
            @keyup.enter.native="handleQuery"
          />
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
            icon="el-icon-download"
            size="small"
            :loading="exportLoading"
            @click="handleExport"
            v-hasPermi="['commissionReport:manage:exportSum']"
          >导出Excel</el-button>
        </div>
      </div>

      <div class="table-panel" ref="tablePanelRef">
        <el-table
          v-loading="loading"
          :data="tableData"
          :height="tableHeight"
          ref="mainTableRef"
          class="commission-summary-table"
        >
          <el-table-column label="客户代码" align="center" min-width="1">
            <template slot-scope="{ row }">
              <div class="cus-code-cell">
                <span class="cus-code-cell__code">{{ row.cusCode || '-' }}</span>
                <span class="cus-code-cell__history">
                  {{ row.hasCommissionHistory ? '有返佣历史' : '无返佣历史' }}
                </span>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="转介绍客户数" align="center" min-width="1">
            <template slot-scope="{ row }">
              <span class="text-blue">
                {{ row.referredClientCount != null ? row.referredClientCount : '-' }}
              </span>
            </template>
          </el-table-column>
          <el-table-column label="转介绍客户消费总额" align="center" min-width="1">
            <template slot-scope="{ row }">
              {{ formatRowAmount(row.referredConsumptionTotal, row) }}
            </template>
          </el-table-column>
          <el-table-column label="可提现金额" align="center" min-width="1">
            <template slot-scope="{ row }">
              {{ formatRowAmount(row.withdrawableAmount, row) }}
            </template>
          </el-table-column>
          <el-table-column label="已返佣" align="center" min-width="1">
            <template slot-scope="{ row }">
              <span class="text-green">{{ formatRowAmount(row.paidCommission, row) }}</span>
            </template>
          </el-table-column>
          <el-table-column label="待返佣" align="center" min-width="1">
            <template slot-scope="{ row }">
              <span class="text-orange">{{ formatRowAmount(row.pendingCommission, row) }}</span>
            </template>
          </el-table-column>
          <el-table-column label="累计返佣" align="center" min-width="1">
            <template slot-scope="{ row }">
              {{ formatRowAmount(row.cumulativeCommission, row) }}
            </template>
          </el-table-column>
          <el-table-column label="处理中金额" align="center" min-width="1">
            <template slot-scope="{ row }">
              {{ formatRowAmount(row.inProgressAmount, row) }}
            </template>
          </el-table-column>
          <el-table-column label="操作" align="center" min-width="1">
            <template slot-scope="{ row }">
              <el-button
                type="text"
                size="mini"
                icon="el-icon-view"
                @click="handleViewDetail(row)"
              >佣金明细</el-button>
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
import {
  summaryPageApi,
  summaryExportApi
} from '@/api/commissionManage/commissionReport'

const DEFAULT_SUMMARY_CARDS = {
  paidCommissionTotal: 0,
  pendingCommissionTotal: 0,
  referralCustomerCount: 0,
  cumulativeCommissionTotal: 0,
  currency: '',
  currencySymbol: ''
}

const CURRENCY_SYMBOL_MAP = {
  CNY: '¥',
  USD: '$',
  EUR: '€',
  GBP: '£'
}

function getCurrencySymbol(codeOrSymbol) {
  if (!codeOrSymbol || codeOrSymbol === 'ORIGINAL' || codeOrSymbol === '原始币种') {
    return ''
  }
  return CURRENCY_SYMBOL_MAP[codeOrSymbol] || codeOrSymbol
}

export default {
  name: 'CusCommissionSummary',
  data() {
    return {
      loading: false,
      exportLoading: false,
      tableData: [],
      total: 0,
      tableHeight: 200,
      pageSizes: [50, 100, 200],
      summaryCards: { ...DEFAULT_SUMMARY_CARDS },
      currencyOptions: [
        { label: '原始币种', value: 'ORIGINAL' },
        { label: 'CNY', value: 'CNY' }
      ],
      summaryCardConfig: [
        {
          key: 'paidCommissionTotal',
          label: '已返佣总额',
          icon: 'el-icon-money',
          iconClass: 'icon-green',
          isMoney: true
        },
        {
          key: 'pendingCommissionTotal',
          label: '待返佣总额',
          icon: 'el-icon-time',
          iconClass: 'icon-orange',
          isMoney: true
        },
        {
          key: 'referralCustomerCount',
          label: '返佣客户数',
          icon: 'el-icon-user',
          iconClass: 'icon-blue',
          isMoney: false
        },
        {
          key: 'cumulativeCommissionTotal',
          label: '累计返佣',
          icon: 'el-icon-data-line',
          iconClass: 'icon-purple',
          isMoney: true
        }
      ],
      queryParams: {
        current: 1,
        size: 50,
        customerKeyword: '',
        currencyMode: 'ORIGINAL',
        onlyWithReferredClients: true,
        includeHistoryNoReferredClients: true
      },
      cloneQueryParams: {}
    }
  },
  computed: {
    isCnyMode() {
      return this.queryParams.currencyMode === 'CNY'
    }
  },
  created() {
    this.cloneQueryParams = this._.cloneDeep(this.queryParams)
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
    buildListParams() {
      const params = { ...this.queryParams }
      Object.keys(params).forEach(key => {
        const val = params[key]
        if (val === '' || val === undefined || val === null) {
          delete params[key]
        }
      })
      return params
    },
    getList() {
      this.loading = true
      summaryPageApi(this.buildListParams())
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
          this.$nextTick(() => {
            this.resetPageHeight()
          })
        })
    },
    handleQuery() {
      this.queryParams.current = 1
      this.getList()
    },
    resetQuery() {
      this.queryParams = this._.cloneDeep(this.cloneQueryParams)
      this.handleQuery()
    },
    handleExport() {
      const that = this
      that
        .$confirm('是否确认导出当前筛选结果?', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        })
        .then(() => {
          that.exportLoading = true
          return summaryExportApi(that.buildListParams())
        })
        .then(res => {
          that.exportFile(
            res,
            `客户佣金汇总_${that.parseTime(new Date(), '{y}{m}{d}{h}{i}{s}')}.xlsx`,
            'application/vnd.ms-excel'
          )
        })
        .catch(() => {})
        .finally(() => {
          that.exportLoading = false
        })
    },
    handleViewDetail(row) {
      this.$emit('navigate-detail', {
        cusId: row.cusId,
        cusCode: row.cusCode
      })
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
    getRowCurrencySymbol(row) {
      if (this.isCnyMode) {
        return getCurrencySymbol(this.summaryCards.currency) || '¥'
      }
      // 原始币种模式优先使用接口返回的 currencySymbol，避免未映射币种代码（如 KRW）覆盖真实符号
      return row.currencySymbol || getCurrencySymbol(row.currency) || ''
    },
    formatRowAmount(amount, row) {
      if (amount === null || amount === undefined || amount === '') {
        return '-'
      }
      const symbol = this.getRowCurrencySymbol(row)
      if (!symbol) {
        return formatMoney(amount)
      }
      return `${symbol} ${formatMoney(amount)}`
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
.cus-commission-summary {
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

    &.icon-blue {
      background: linear-gradient(135deg, #409eff, #79bbff);
    }

    &.icon-purple {
      background: linear-gradient(135deg, #9b59b6, #b07cc6);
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
    margin-bottom: 4px;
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

.cus-code-cell {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  text-align: center;

  &__code {
    font-weight: 500;
    color: #303133;
  }

  &__history {
    font-size: 12px;
    color: #909399;
    line-height: 1.4;
  }
}

.commission-summary-table {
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

  ::v-deep .el-table__header-wrapper th,
  ::v-deep .el-table__body-wrapper td {
    text-align: center;
  }
}

.text-blue {
  color: #409eff;
  font-weight: 500;
}

.text-green {
  color: #67c23a;
  font-weight: 500;
}

.text-orange {
  color: #e6a23c;
  font-weight: 500;
}

.main-pagination {
  flex-shrink: 0;
  border-top: 1px solid #ebeef5;

  ::v-deep .pagination-container {
    height: 45px;
    margin-top: 0 !important;
    padding: 8px 0;
  }
}
</style>
