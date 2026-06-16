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
          <el-table-column label="客户代码" align="center" min-width="130">
            <template slot-scope="{ row }">
              <div class="cus-code-cell">
                <span class="cus-code-cell__code">{{ row.cusCode || '-' }}</span>
                <span class="cus-code-cell__history">
                  {{ row.hasCommissionHistory ? '有返佣历史' : '无返佣历史' }}
                </span>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="转介绍客户数" align="center" min-width="130">
            <template slot-scope="{ row }">
              <span class="text-blue">
                {{ row.referredClientCount != null ? row.referredClientCount : '-' }}
              </span>
            </template>
          </el-table-column>
          <el-table-column label="转介绍客户消费总额" align="center" min-width="130">
            <template slot-scope="{ row }">
              {{ formatRowAmount(row.referredConsumptionTotal, row) }}
            </template>
          </el-table-column>
          <el-table-column label="可提现金额" align="center" min-width="130">
            <template slot-scope="{ row }">
              {{ formatRowAmount(row.withdrawableAmount, row) }}
            </template>
          </el-table-column>
          <el-table-column label="已返佣" align="center" min-width="130">
            <template slot-scope="{ row }">
              <span class="text-green">{{ formatRowAmount(row.paidCommission, row) }}</span>
            </template>
          </el-table-column>
          <el-table-column label="待返佣" align="center" min-width="130">
            <template slot-scope="{ row }">
              <span class="text-orange">{{ formatRowAmount(row.pendingCommission, row) }}</span>
            </template>
          </el-table-column>
          <el-table-column label="累计返佣" align="center" min-width="130">
            <template slot-scope="{ row }">
              {{ formatRowAmount(row.cumulativeCommission, row) }}
            </template>
          </el-table-column>
          <el-table-column label="处理中金额" align="center" min-width="130">
            <template slot-scope="{ row }">
              {{ formatRowAmount(row.inProgressAmount, row) }}
            </template>
          </el-table-column>
          <el-table-column label="操作" align="center" min-width="130">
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

// 接口联调完成后改为 false
const USE_MOCK_DATA = true

const MOCK_ALL_RECORDS = [
  {
    cusId: 1001,
    cusCode: 'MER000001',
    cusNickName: 'Alpha Store',
    hasCommissionHistory: false,
    referredClientCount: 18,
    referredConsumptionTotal: 182677.52,
    withdrawableAmount: 12500.0,
    paidCommission: 45680.3,
    pendingCommission: 3200.5,
    inProgressAmount: 1500.0,
    cumulativeCommission: 52380.8,
    currency: 'USD',
    currencySymbol: '$'
  },
  {
    cusId: 1002,
    cusCode: 'MER000002',
    cusNickName: 'Beta Shop',
    hasCommissionHistory: false,
    referredClientCount: 12,
    referredConsumptionTotal: 95640.18,
    withdrawableAmount: 8200.0,
    paidCommission: 28450.0,
    pendingCommission: 1850.0,
    inProgressAmount: 0,
    cumulativeCommission: 30300.0,
    currency: 'USD',
    currencySymbol: '$'
  },
  {
    cusId: 1003,
    cusCode: 'MER000003',
    cusNickName: 'Gamma Trade',
    hasCommissionHistory: true,
    referredClientCount: 0,
    referredConsumptionTotal: 42300.0,
    withdrawableAmount: 3600.0,
    paidCommission: 12800.0,
    pendingCommission: 0,
    inProgressAmount: 800.0,
    cumulativeCommission: 13600.0,
    currency: 'EUR',
    currencySymbol: '€'
  },
  {
    cusId: 1004,
    cusCode: 'MER000004',
    cusNickName: 'Delta Commerce',
    hasCommissionHistory: false,
    referredClientCount: 25,
    referredConsumptionTotal: 310250.88,
    withdrawableAmount: 18600.0,
    paidCommission: 72300.0,
    pendingCommission: 5600.0,
    inProgressAmount: 2200.0,
    cumulativeCommission: 80100.0,
    currency: 'CNY',
    currencySymbol: '¥'
  },
  {
    cusId: 1005,
    cusCode: 'MER000005',
    cusNickName: 'Echo Retail',
    hasCommissionHistory: false,
    referredClientCount: 8,
    referredConsumptionTotal: 67890.45,
    withdrawableAmount: 4500.0,
    paidCommission: 15600.0,
    pendingCommission: 980.0,
    inProgressAmount: 0,
    cumulativeCommission: 16580.0,
    currency: 'USD',
    currencySymbol: '$'
  },
  {
    cusId: 1006,
    cusCode: 'MER000006',
    cusNickName: 'Foxtrot LLC',
    hasCommissionHistory: true,
    referredClientCount: 0,
    referredConsumptionTotal: 15200.0,
    withdrawableAmount: 1200.0,
    paidCommission: 4800.0,
    pendingCommission: 0,
    inProgressAmount: 0,
    cumulativeCommission: 4800.0,
    currency: 'GBP',
    currencySymbol: '£'
  },
  {
    cusId: 1007,
    cusCode: 'MER000007',
    cusNickName: 'Golf Supplies',
    hasCommissionHistory: false,
    referredClientCount: 31,
    referredConsumptionTotal: 425680.0,
    withdrawableAmount: 28900.0,
    paidCommission: 98600.0,
    pendingCommission: 12400.0,
    inProgressAmount: 3500.0,
    cumulativeCommission: 114500.0,
    currency: 'USD',
    currencySymbol: '$'
  },
  {
    cusId: 1008,
    cusCode: 'MER000008',
    cusNickName: 'Hotel Goods',
    hasCommissionHistory: false,
    referredClientCount: 5,
    referredConsumptionTotal: 32100.0,
    withdrawableAmount: 2100.0,
    paidCommission: 8900.0,
    pendingCommission: 450.0,
    inProgressAmount: 600.0,
    cumulativeCommission: 9950.0,
    currency: 'CNY',
    currencySymbol: '¥'
  }
]

function getMockPageResult(params) {
  const keyword = (params.customerKeyword || '').trim().toLowerCase()
  let records = MOCK_ALL_RECORDS
  if (keyword) {
    records = records.filter(
      item =>
        (item.cusCode || '').toLowerCase().includes(keyword) ||
        (item.cusNickName || '').toLowerCase().includes(keyword)
    )
  }

  const isCny = params.currencyMode === 'CNY'
  const displayRecords = records.map(item => {
    if (!isCny) return { ...item }
    const rate = item.currency === 'CNY' ? 1 : item.currency === 'EUR' ? 7.8 : item.currency === 'GBP' ? 9.1 : 7.2
    const convert = val => Math.round(val * rate * 100) / 100
    return {
      ...item,
      referredConsumptionTotal: convert(item.referredConsumptionTotal),
      withdrawableAmount: convert(item.withdrawableAmount),
      paidCommission: convert(item.paidCommission),
      pendingCommission: convert(item.pendingCommission),
      inProgressAmount: convert(item.inProgressAmount),
      cumulativeCommission: convert(item.cumulativeCommission),
      currency: 'CNY',
      currencySymbol: '¥'
    }
  })

  const summarySource = isCny ? displayRecords : records.filter(item => item.referredClientCount > 0)
  const paidCommissionTotal = summarySource.reduce((sum, item) => sum + (isCny ? item.paidCommission : item.paidCommission * (item.currency === 'CNY' ? 1 : 7.2)), 0)
  const pendingCommissionTotal = summarySource.reduce((sum, item) => sum + (isCny ? item.pendingCommission : item.pendingCommission * (item.currency === 'CNY' ? 1 : 7.2)), 0)
  const cumulativeCommissionTotal = summarySource.reduce((sum, item) => sum + (isCny ? item.cumulativeCommission : item.cumulativeCommission * (item.currency === 'CNY' ? 1 : 7.2)), 0)

  const current = params.current || 1
  const size = params.size || 50
  const start = (current - 1) * size
  const pageRecords = displayRecords.slice(start, start + size)

  return {
    summaryCards: {
      paidCommissionTotal: Math.round(paidCommissionTotal * 100) / 100,
      pendingCommissionTotal: Math.round(pendingCommissionTotal * 100) / 100,
      referralCustomerCount: records.filter(item => item.referredClientCount > 0).length,
      cumulativeCommissionTotal: Math.round(cumulativeCommissionTotal * 100) / 100,
      currency: isCny ? 'CNY' : '',
      currencySymbol: isCny ? '¥' : ''
    },
    pageInfo: {
      records: pageRecords,
      total: displayRecords.length,
      current,
      size
    }
  }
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
      const applyResult = data => {
        this.summaryCards = {
          ...DEFAULT_SUMMARY_CARDS,
          ...(data.summaryCards || {})
        }
        const pageInfo = data.pageInfo || {}
        this.tableData = pageInfo.records || []
        this.total = parseInt(pageInfo.total || 0, 10)
      }

      if (USE_MOCK_DATA) {
        setTimeout(() => {
          applyResult(getMockPageResult(this.buildListParams()))
          this.loading = false
          this.$nextTick(() => {
            this.resetPageHeight()
            this.$refs.mainTableRef && this.$refs.mainTableRef.doLayout()
          })
        }, 300)
        return
      }

      summaryPageApi(this.buildListParams())
        .then(res => {
          applyResult(res.data || {})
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
        const symbol = this.summaryCards.currencySymbol || '¥'
        return `${symbol} ${formatMoney(value)}`
      }
      return value != null ? value : 0
    },
    formatRowAmount(amount, row) {
      if (amount === null || amount === undefined || amount === '') {
        return '-'
      }
      const symbol = this.isCnyMode
        ? (this.summaryCards.currencySymbol || '¥')
        : (row.currencySymbol || '')
      return `${symbol}${formatMoney(amount)}`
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
  padding: 0 16px;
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

  ::v-deep table {
    table-layout: fixed;
    width: 100% !important;
  }

  ::v-deep .el-table__header-wrapper th .cell,
  ::v-deep .el-table__body-wrapper td .cell {
    text-align: center;
    padding-left: 8px;
    padding-right: 8px;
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
