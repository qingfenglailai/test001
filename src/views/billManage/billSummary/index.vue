<template>
  <div class="app-container bill-summary-page" :class="{ 'is-sidebar-collapsed': sidebarCollapsed }">
    <div class="bill-summary-layout">
      <aside class="bill-summary-sidebar" :class="{ 'is-collapsed': sidebarCollapsed }">
        <div class="sidebar-toolbar">
          <div class="sidebar-toolbar__left">
            <span class="tool-btn" @click="resetQuery">
              <i class="el-icon-refresh-left"></i> 重置
            </span>
          </div>
          <div class="sidebar-toolbar__center">
            <el-button class="toolbtn-bg" size="mini" type="primary" icon="el-icon-search" @click="handleQuery">查询</el-button>
          </div>
          <div class="sidebar-toolbar__right">
            <span class="tool-btn tool-btn-filter" @click="toggleSidebar">
              收起
              <i class="el-icon-arrow-left el-icon--right"></i>
            </span>
          </div>
        </div>
        <el-scrollbar class="sidebar-scroll" :native="false">
          <el-form ref="queryForm" :model="queryForm" class="sidebar-form" size="small">
            <el-form-item>
              <div class="field-shell field-shell-type">
                <el-dropdown
                  class="field-tag field-tag-block"
                  trigger="click"
                  @command="cmd => handleTagCommand(cmd, 'timeQueryType', timeQueryTypeOptions)"
                >
                  <span class="field-tag-inner">
                    <span class="label-text" :title="getTagLabel('timeQueryType', timeQueryTypeOptions)">
                      {{ getTagLabel("timeQueryType", timeQueryTypeOptions) }}
                    </span>
                    <i class="el-icon-arrow-down"></i>
                  </span>
                  <el-dropdown-menu slot="dropdown">
                    <el-dropdown-item v-for="item in timeQueryTypeOptions" :key="'t_' + item.value" :command="item.value">
                      {{ item.label }}
                    </el-dropdown-item>
                  </el-dropdown-menu>
                </el-dropdown>
              </div>
              <div class="field-shell field-shell-secondary">
                <el-date-picker
                  v-model="billDateStart"
                  type="date"
                  placeholder="开始时间"
                  value-format="yyyy-MM-dd"
                  size="small"
                  :picker-options="startPickerOptions"
                  class="field-input field-input-full field-input-date"
                />
              </div>
              <div class="field-shell field-shell-secondary">
                <el-date-picker
                  v-model="billDateEnd"
                  type="date"
                  placeholder="结束时间"
                  value-format="yyyy-MM-dd"
                  size="small"
                  :picker-options="endPickerOptions"
                  class="field-input field-input-full field-input-date"
                />
              </div>
            </el-form-item>
            <el-form-item>
              <div class="field-shell field-shell-multi">
                <el-select
                  ref="collapseSelectCusIds"
                  v-model="queryForm.cusIds"
                  multiple
                  collapse-tags
                  filterable
                  clearable
                  placeholder="请选择"
                  size="small"
                  class="field-input"
                >
                  <el-option v-for="item in customerList" :key="item.id" :label="item.cusCode" :value="item.id" />
                </el-select>
                <span class="field-tag is-static" title="客户">客户</span>
              </div>
            </el-form-item>
            <el-form-item>
              <div class="field-shell field-shell-multi">
                <el-select
                  ref="collapseSelectStoreIds"
                  v-model="queryForm.storeIds"
                  multiple
                  collapse-tags
                  filterable
                  clearable
                  placeholder="全部"
                  size="small"
                  class="field-input"
                >
                  <el-option
                    v-for="item in storeOptions"
                    :key="item.id"
                    :label="item.codeName || item.name"
                    :value="item.id"
                  />
                </el-select>
                <span class="field-tag is-static" title="聚水潭店铺">聚水潭店铺</span>
              </div>
            </el-form-item>
            <el-form-item>
              <div class="field-shell">
                <el-input
                  v-model="queryForm.keyWords"
                  clearable
                  size="small"
                  placeholder="双击批量搜索"
                  class="field-input"
                  @dblclick.native="openKeyWordsBatchDialog"
                />
                <el-dropdown
                  class="field-tag"
                  trigger="click"
                  @command="cmd => handleTagCommand(cmd, 'keyWordType', keyWordTypeOptions)"
                >
                  <span class="field-tag-inner">
                    <span class="label-text" :title="getTagLabel('keyWordType', keyWordTypeOptions)">
                      {{ getTagLabel("keyWordType", keyWordTypeOptions) || "关键词" }}
                    </span>
                    <i class="el-icon-arrow-down"></i>
                  </span>
                  <el-dropdown-menu slot="dropdown">
                    <el-dropdown-item v-for="opt in keyWordTypeOptions" :key="'k_' + opt.value" :command="opt.value">
                      {{ opt.label }}
                    </el-dropdown-item>
                  </el-dropdown-menu>
                </el-dropdown>
              </div>
            </el-form-item>
        
            
            <el-form-item>
              <div class="field-shell field-shell-multi">
                <el-select
                  ref="collapseSelectShippingChannel"
                  v-model="queryForm.shippingChannel"
                  multiple
                  collapse-tags
                  filterable
                  clearable
                  placeholder="全部"
                  size="small"
                  class="field-input"
                  :filter-method="filterShipMethod"
                >
                  <el-option v-for="item in shipMethodFiltered" :key="item.smCode" :label="`${item.smNameCn}(${item.smCode})`" :value="item.smCode" />
                </el-select>
                <span class="field-tag is-static" title="发货方式">发货方式</span>
              </div>
            </el-form-item>
            <el-form-item>
              <div class="field-shell field-shell-multi">
                <el-select
                  ref="collapseSelectCountryCodes"
                  v-model="queryForm.countryCodes"
                  multiple
                  collapse-tags
                  filterable
                  clearable
                  placeholder="全部"
                  size="small"
                  class="field-input"
                  :filter-method="countryDataFilter"
                >
                  <el-option v-for="item in bindCountryList" :key="item.countryCode" :value="item.countryCode" :label="item.countryCode">
                    <span style="float: left">{{ item.countryCode }}</span>
                    <span style="float: right; color: #8492a6; font-size: 12px">{{ item.countryNameCN }}</span>
                  </el-option>
                </el-select>
                <span class="field-tag is-static" title="国家">国家</span>
              </div>
            </el-form-item>
            <el-form-item>
              <div class="field-shell field-shell-type">
                <el-dropdown
                  class="field-tag field-tag-block"
                  trigger="click"
                  @command="cmd => handleTagCommand(cmd, 'rangeType', rangeTypeOptions)"
                >
                  <span class="field-tag-inner">
                    <span class="label-text" :title="getTagLabel('rangeType', rangeTypeOptions)">
                      {{ getTagLabel("rangeType", rangeTypeOptions) }}
                    </span>
                    <i class="el-icon-arrow-down"></i>
                  </span>
                  <el-dropdown-menu slot="dropdown">
                    <el-dropdown-item v-for="opt in rangeTypeOptions" :key="'r_' + opt.value" :command="opt.value">
                      {{ opt.label }}
                    </el-dropdown-item>
                  </el-dropdown-menu>
                </el-dropdown>
              </div>
              <div class="field-shell field-shell-secondary">
                <el-input
                  v-model="rangeStartStr"
                  clearable
                  size="small"
                  placeholder="开始值"
                  class="field-input field-input-full"
                  @keyup.enter.native="handleQuery"
                  @blur="syncRangeFromInputs"
                />
              </div>
              <div class="field-shell field-shell-secondary">
                <el-input
                  v-model="rangeEndStr"
                  clearable
                  size="small"
                  placeholder="结束值"
                  class="field-input field-input-full"
                  @keyup.enter.native="handleQuery"
                  @blur="syncRangeFromInputs"
                />
              </div>
            </el-form-item>
            <el-form-item>
              <div class="field-shell">
                <el-select v-model="queryForm.tag" clearable filterable placeholder="请选择" size="small" class="field-input">
                  <el-option
                    v-for="(opt, idx) in tagFilterOptions"
                    :key="'tag_' + idx + '_' + (opt.label || '')"
                    :label="opt.label"
                    :value="opt.label"
                  />
                </el-select>
                <span class="field-tag is-static" title="标签">标签</span>
              </div>
            </el-form-item>
            <el-form-item>
              <div class="field-shell">
                <el-select v-model="queryForm.location" clearable placeholder="全部" size="small" class="field-input">
                  <el-option v-for="item in locationTypeOptions" :key="item.dictValue" :label="item.dictLabel" :value="item.dictLabel" />
                </el-select>
                <span class="field-tag is-static" title="location">location</span>
              </div>
            </el-form-item>
            <el-form-item>
              <div class="field-shell">
                <el-select v-model="queryForm.hasAfterSale" clearable placeholder="全部" size="small" class="field-input">
                  <el-option label="是" :value="true" />
                  <el-option label="否" :value="false" />
                </el-select>
                <span class="field-tag is-static" title="是否有售后">是否有售后</span>
              </div>
            </el-form-item>
            <el-form-item>
              <div class="field-shell field-shell-multi">
                <el-select
                  ref="collapseSelectShipTplIds"
                  v-model="queryForm.shipTplIds"
                  multiple
                  collapse-tags
                  filterable
                  clearable
                  placeholder="请选择"
                  size="small"
                  class="field-input"
                >
                  <el-option v-for="item in tplList" :key="item.id" :label="item.name" :value="item.id" />
                </el-select>
                <span class="field-tag is-static" title="运费模板">运费模板</span>
              </div>
            </el-form-item>
            <el-form-item>
              <div class="field-shell field-shell-multi">
                <el-select
                  ref="collapseSelectRolePeopleIds"
                  v-model="queryForm.rolePeopleIds"
                  multiple
                  collapse-tags
                  filterable
                  clearable
                  placeholder="请选择人员"
                  size="small"
                  class="field-input"
                >
                  <el-option v-for="u in rolePeopleOptions" :key="u.userId" :label="u.nickName" :value="u.userId" />
                </el-select>
                <el-dropdown class="field-tag field-tag-role" trigger="click" @command="handleRoleTypeCommand">
                  <span class="field-tag-inner">
                    <span class="label-text" :title="getRoleTypeFilterLabel()">{{ getRoleTypeFilterLabel() }}</span>
                    <i class="el-icon-arrow-down"></i>
                  </span>
                  <el-dropdown-menu slot="dropdown">
                    <el-dropdown-item v-for="opt in roleTypeFilterOptions" :key="'rt_' + opt.value" :command="opt.value">
                      {{ opt.label }}
                    </el-dropdown-item>
                  </el-dropdown-menu>
                </el-dropdown>
              </div>
            </el-form-item>
            <el-form-item>
              <div class="field-shell">
                <el-select v-model="queryForm.hasLogisticsCost" clearable placeholder="全部" size="small" class="field-input">
                  <el-option label="是" :value="true" />
                  <el-option label="否" :value="false" />
                </el-select>
                <span class="field-tag is-static" title="是否有物流成本">是否有物流成本</span>
              </div>
            </el-form-item>
            <el-form-item>
              <div class="field-shell">
                <el-select v-model="queryForm.takePickWeight" clearable placeholder="全部" size="small" class="field-input">
                  <el-option label="是" :value="true" />
                  <el-option label="否" :value="false" />
                </el-select>
                <span class="field-tag is-static" title="是否取抛重">是否取抛重</span>
              </div>
            </el-form-item>
          </el-form>
        </el-scrollbar>
      </aside>

      <div v-show="sidebarCollapsed" class="sidebar-expand-btn" @click="toggleSidebar">
        <i class="el-icon-s-operation"></i>
        <span>展开</span>
        <i class="el-icon-arrow-right"></i>
      </div>

      <main class="main-panel">
        <div class="main-toolbar" ref="mainToolbarRef">
          <div class="action-bar">
            <span v-hasPermi="['bill:summary:import']" class="action-bar__perm-item">
              <el-button v-if="reconcileTab !== '1'" type="primary" size="mini" plain @click="importLogisticsCostDialog.show = true">导入物流成本</el-button>
            </span>
            <span v-hasPermi="['bill:summary:recalc']" class="action-bar__perm-item">
              <el-button v-if="reconcileTab === '0'" type="primary" size="mini" plain @click="handleRecalcExchangeRate">重算结算汇率</el-button>
            </span>
            <span v-hasPermi="['bill:summary:mulClose']" class="action-bar__perm-item">
              <el-button v-if="reconcileTab === '0'" type="primary" size="mini" plain :loading="reconcileLoading" :disabled="reconcileLoading" @click="handleBatchReconcile">批量关账</el-button>
            </span>
            <el-button v-hasPermi="['bill:summary:export']" type="primary" size="mini" plain :loading="exportLoading" :disabled="exportLoading" @click="handleExport">导出</el-button>
            <span v-hasPermi="['bill:summary:cancelClose']" class="action-bar__perm-item">
              <el-button v-if="reconcileTab !== '0'" type="primary" size="mini" plain :loading="cancelReconcileLoading" :disabled="cancelReconcileLoading" @click="handleCancelReconcile">取消关账</el-button>
            </span>
            <span v-hasPermi="['bill:summary:invalidate']" class="action-bar__perm-item">
              <el-button v-if="reconcileTab !== '1'" type="primary" size="mini" plain :loading="invalidBillLoading" :disabled="invalidBillLoading" @click="handleInvalidBill">失效账单</el-button>
            </span>
          </div>
          <div class="tabs-wrap">
            <el-tabs v-model="reconcileTab" @tab-click="onReconcileTabClick">
              <el-tab-pane label="未关账" name="0" />
              <el-tab-pane label="已关账" name="1" />
              <el-tab-pane label="已作废" name="2" />
              <el-tab-pane name="99">
                <span slot="label">全部有效<el-tooltip content="全部有效数据，状态包含未关帐和已关帐" placement="top"><i class="el-icon-question" style="margin-left:2px;color:#E6A23C;cursor:pointer;"></i></el-tooltip></span>
              </el-tab-pane>
            </el-tabs>
            <div class="tabs-right-actions">
              <RightToolbar class="rbarButton-box-icon" :showRefresh="false" :search="false"
                :columns="columns"
                :showColumnsType="'transfer'"
                @rightBarChangeById="rightBarChangeById"
              ></RightToolbar>
              <span class="statistical-notes-link" @click="statisticalNotesDialog.show = true">统计说明</span>
            </div>
          </div>
        </div>
        <virtual-scroll ref="virtualScroll" :data="tableData" :item-size="80" key-prop="id" @change="(list) => virtualList = list">
        <template v-slot="{ headerCellFixedStyle, cellFixedStyle }">
        <el-table v-loading="loading" :data="virtualList" stripe border :height="tableMaxHeight" row-key="id" @selection-change="handleSelectionChange" :header-cell-style="headerCellFixedStyle" :cell-style="cellFixedStyle">
          <virtual-column type="selection" width="48" vfixed="left" />
          <virtual-column v-if="colVisible[0]" :key="0" label="账单时间/批次号" width="160" vfixed="left" show-overflow-tooltip>
            <template slot-scope="{ row }">
              <div>{{ row.billDate }}</div>
              <div>{{ row.billGroupNo }}</div>
              <el-tag v-if="row.reconcileStatusText" size="mini" :type="reconcileTagType(row.reconcileStatus)">{{ row.reconcileStatusText }}</el-tag>
            </template>
          </virtual-column>
          <virtual-column v-if="colVisible[1]" :key="1" prop="cusCode" label="客户" width="100" vfixed="left" align="center" show-overflow-tooltip />
          <virtual-column v-if="colVisible[2]" :key="2" label="店铺" width="140" vfixed="left">
            <template slot-scope="{ row }">
              <div class="ellipsis-1" :title="row.storeCodeName || ''">{{ row.storeCodeName || "-" }}</div>
              <div class="ellipsis-1 sub-muted" :title="row.storeName || ''">{{ row.storeName || "-" }}</div>
            </template>
          </virtual-column>
          <virtual-column v-if="colVisible[3]" :key="3" label="订单号" width="140" vfixed="left">
            <template slot-scope="{ row }">
              <div class="ellipsis-1" :title="row.orderNo || ''">{{ row.orderNo || "-" }}</div>
              <div class="ellipsis-1 sub-muted" :title="row.outerOrderNo || ''">{{ row.outerOrderNo || "-" }}</div>
            </template>
          </virtual-column>
          <el-table-column label="订单基本信息" align="center" v-if="groupVisible['订单基本信息']">
            <el-table-column v-if="colVisible[4]" :key="4" prop="location" label="Location" width="100" align="center" show-overflow-tooltip />
            <el-table-column v-if="colVisible[5]" :key="5" label="国家/邮编分区" min-width="140">
              <template slot-scope="{ row }">
                <div class="ellipsis-1" :title="row.country || ''">{{ row.country || "-" }}</div>
                <div class="ellipsis-1 sub-muted" :title="row.zipCode || ''">{{ row.zipCode || "-" }}</div>
              </template>
            </el-table-column>
            <el-table-column v-if="colVisible[6]" :key="6" label="运费/账单毛利率" min-width="120" align="center">
              <template slot-scope="{ row }">
                <span> {{ fmtPercent(row.grossProfitRate) }}</span><br/>
                <span class="sub-muted"> {{ fmtPercent(row.shippingCostProfitRate) }}</span>
                <span style="font-size:12px;position: absolute;right: 6px;bottom: 2px;color: #409EFF;cursor: pointer;" @click="lookProfitRate(row)">利润率</span>
              </template>
            </el-table-column>
            <el-table-column v-if="colVisible[7]" :key="7" prop="currency" label="币种" width="72" align="center" />
            <el-table-column v-if="colVisible[8]" :key="8" label="跟踪号" min-width="120">
              <template slot-scope="{ row }">
                <span class="ellipsis-1" :title="row.trackNo || ''">{{ row.trackNo || "-" }}</span>
                <i class="el-icon-document cell-detail-icon" @click="openOrderInfo(row, 'logisticsNo')"></i>
              </template>
            </el-table-column>
          </el-table-column>
          <el-table-column v-if="colVisible[9]" :key="9" label="商品信息" min-width="160" align="center">
              <template slot-scope="{ row }">
                <div class="ellipsis-1">{{ row.stockSkuTotal != null && row.stockSkuTotal !== "" ? row.stockSkuTotal : "-" }}</div>
                <div class="ellipsis-1 sub-muted" :title="row.stockSkus || ''">{{ row.stockSkus || "-" }}</div>
                <i class="el-icon-document cell-detail-icon" @click="openOrderInfo(row, 'sku')"></i>
              </template>
          </el-table-column>
          <el-table-column label="计算基础" align="center" v-if="groupVisible['计算基础']">
            <el-table-column v-if="colVisible[10]" :key="10" label="账单/物流重量" min-width="132" align="center">
              <template slot-scope="{ row }">
                <div> {{ fmtNum(row.weightFinal) }}</div>
                <div> {{ fmtNum(row.actualWeight) }}</div>
                <div :class="Number(row.weightDiff) > 0.5 ? 'bill-summary-danger-text' : 'sub-muted'">差 {{ fmtNum(row.weightDiff) }}</div>
                <i class="el-icon-document cell-detail-icon" @click="openOrderInfo(row, 'weight')"></i>
              </template>
            </el-table-column>
            <el-table-column v-if="colVisible[11]" :key="11" label="发货方式" min-width="180">
              <template slot-scope="{ row }">
                <div class="ellipsis-1" :title="row.shippingMethod || ''">{{ row.shippingMethod || "-" }}</div>
                <div class="ellipsis-1 sub-muted" :title="row.shipTplName || ''">{{ row.shipTplName || "-" }}</div>
                <el-tooltip v-if="row.shippingCostCalcExpression" placement="top" effect="dark">
                  <div slot="content" style="white-space:pre-wrap;">{{ row.shippingCostCalcExpression }}</div>
                  <span class="cell-detail-icon" style="font-size:12px;">查看详情</span>
                </el-tooltip>
              </template>
            </el-table-column>
          </el-table-column>
          <el-table-column label="订单结算明细(账单币种)" align="center" v-if="groupVisible['订单结算明细']">
            <el-table-column v-if="colVisible[12]" :key="12" label="账单总费用" width="102" align="right">
              <template slot-scope="{ row }">{{ fmtNum(row.totalCost) }}</template>
            </el-table-column>
            <el-table-column v-if="colVisible[13]" :key="13" label="产品费" width="88" align="right">
              <template slot-scope="{ row }">{{ fmtNum(row.productCost) }}</template>
            </el-table-column>
            <el-table-column v-if="colVisible[14]" :key="14" label="打包费" width="88" align="right">
              <template slot-scope="{ row }">{{ fmtNum(row.packingCost) }}</template>
            </el-table-column>
            <el-table-column v-if="colVisible[15]" :key="15" label="定制费" width="88" align="right">
              <template slot-scope="{ row }">{{ fmtNum(row.customizedCost) }}</template>
            </el-table-column>
            <el-table-column v-if="colVisible[16]" :key="16" label="操作费" width="88" align="right">
              <template slot-scope="{ row }">{{ fmtNum(row.operateCost) }}</template>
            </el-table-column>
            <el-table-column v-if="colVisible[17]" :key="17" label="续件费" width="88" align="right">
              <template slot-scope="{ row }">{{ fmtNum(row.stepCost) }}</template>
            </el-table-column>
            <el-table-column v-if="colVisible[18]" :key="18" label="账单运费" min-width="180" align="right">
              <template slot-scope="{ row }">
                <div>{{ fmtNum(row.billShippingFee) }}</div>
                <div class="sub-muted">{{ buildShippingFormula(row) }}</div>
              </template>
            </el-table-column>
            <el-table-column v-if="colVisible[19]" :key="19" label="税费" min-width="180" align="right">
              <template slot-scope="{ row }">
                <div>{{ fmtNum(row.tax) }}</div>
                <div class="sub-muted">{{ buildTaxFormula(row) }}</div>
              </template>
            </el-table-column>
            <el-table-column v-if="colVisible[20]" :key="20" label="附加费" width="88" align="right">
              <template slot-scope="{ row }">{{ fmtNum(row.additionalFee) }}</template>
            </el-table-column>
            <el-table-column v-if="colVisible[21]" :key="21" label="其他" width="88" align="right">
              <template slot-scope="{ row }">{{ fmtNum(row.otherFee) }}</template>
            </el-table-column>
          </el-table-column>
          <el-table-column label="收入汇总(RMB)" align="center" v-if="groupVisible['收入汇总']">
            <el-table-column v-if="colVisible[22]" :key="22" label="服务费收入(RMB)" min-width="180" align="right">
              <template slot-scope="{ row }">
                <div>{{ fmtNum(row.serviceIncomeRmb) }}</div>
                <div class="sub-muted">{{ buildServiceIncomeFormula(row) }}</div>
                <span style="font-size:12px;position: absolute;right: 6px;bottom: 2px;color: #409EFF;cursor: pointer;" @click="lookExchangeRate(row)">汇率明细</span>
              </template>
            </el-table-column>
            <el-table-column v-if="colVisible[23]" :key="23" label="运费收入(RMB)" min-width="180" align="right">
              <template slot-scope="{ row }">
                <div>{{ fmtNum(row.shippingIncomeRmb) }}</div>
                <div class="sub-muted">{{ buildShippingIncomeFormula(row) }}</div>
              </template>
            </el-table-column>
            <el-table-column v-if="colVisible[24]" :key="24" label="账单物流总费用(RMB)" width="160" align="right">
              <template slot-scope="{ row }">{{ fmtNum(row.totalIncomeRmb) }}</template>
            </el-table-column>
            <el-table-column v-if="colVisible[25]" :key="25" label="物流总成本(RMB)" width="150" align="right">
              <template slot-scope="{ row }">
                <span>{{ fmtNum(row.logisticsTotalCost) }}</span>
                <i class="el-icon-document cell-detail-icon" @click="openOrderInfo(row, 'logistics')"></i>
              </template>
            </el-table-column>
            <el-table-column v-if="colVisible[26]" :key="26" label="运费毛利/毛利率（RMB）" min-width="180" align="center">
              <template slot-scope="{ row }">
                <div>{{ fmtNum(row.grossProfitRmb) }}</div>
                <div class="sub-muted">{{ fmtPercent(row.grossProfitRate) }}</div>
              </template>
            </el-table-column>
          </el-table-column>
          <el-table-column label="时间信息" align="center" v-if="groupVisible['时间信息']">
            <el-table-column v-if="colVisible[27]" :key="27" label="账单员信息" min-width="160" align="center">
              <template slot-scope="{ row }">
                <template v-if="row.gmtCreate || row.billUserName">
                  <div>{{ row.billUserName || "-" }}</div>
                  <div class="sub-muted">{{ row.gmtCreate || "-" }}</div>
                </template>
                <span v-else>-</span>
              </template>
            </el-table-column>
            <el-table-column v-if="colVisible[28]" :key="28" label="修改信息" min-width="160" align="center">
              <template slot-scope="{ row }">
                <template v-if="row.gmtModified || row.gmtModifyBy">
                  <div>{{ row.gmtModifyBy || "-" }}</div>
                  <div class="sub-muted">{{ row.gmtModified || "-" }}</div>
                </template>
                <span v-else>-</span>
              </template>
            </el-table-column>
            <el-table-column v-if="colVisible[29]" :key="29" label="关账信息" min-width="160" align="center">
              <template slot-scope="{ row }">
                <template v-if="row.closeTime || row.closeBy">
                  <div>{{ row.closeBy || "-" }}</div>
                  <div class="sub-muted">{{ row.closeTime || "-" }}</div>
                </template>
                <span v-else>-</span>
              </template>
            </el-table-column>
          </el-table-column>
          <el-table-column label="其它" align="center" v-if="groupVisible['其它']">
            <el-table-column v-if="colVisible[30]" :key="30" label="财务" width="120" align="center" show-overflow-tooltip>
              <template slot-scope="{ row }">{{ row.financeUserName || row.financialName || "-" }}</template>
            </el-table-column>
            <el-table-column v-if="colVisible[31]" :key="31" label="BS" width="120" align="center" show-overflow-tooltip>
              <template slot-scope="{ row }">{{ row.bsUserName || row.bsName || "-" }}</template>
            </el-table-column>
            <el-table-column v-if="colVisible[32]" :key="32" label="售后" min-width="120" align="center">
              <template slot-scope="{ row }">
                <template v-if="row.hasAfterSale === true">
                  <div class="bill-summary-danger-text">有售后</div>
                  <div><el-link type="primary" :underline="false" style="font-size:12px;position: absolute;right: 6px;bottom: 2px;" @click="openAfterSaleDialog(row)">售后详情</el-link></div>
                </template>
                <span v-else>-</span>
              </template>
            </el-table-column>
            <el-table-column v-if="colVisible[33]" :key="33" prop="shippingFeeRemark" label="运费费用备注" min-width="120" show-overflow-tooltip />
          </el-table-column>
          <virtual-column v-if="colVisible[34]" :key="34" label="毛利率异常分析备注" vfixed="right" min-width="168">
              <template slot-scope="{ row }">
                <div class="bill-summary-editable-remark">
                  <EditableCell
                    :inputValue="row.profitAbnormalRemark"
                    :rowItemObj="row"
                    rowKeyName="profitAbnormalRemark"
                    type="textarea"
                    placeholder="双击编辑"
                    :autosize="{ minRows: 2, maxRows: 8 }"
                    :multilineDisplay="true"
                    :maxLines="3"
                    size="small"
                    @hdBlur="handleProfitAbnormalRemarkBlur($event, row)"
                  />
                </div>
              </template>
          </virtual-column>
          <virtual-column v-if="colVisible[35]" :key="35" label="标签" vfixed="right" min-width="140">
            <template slot-scope="{ row }">
              <el-tooltip
                v-if="row.tagNames"
                :manual="true"
                :value="tagTooltipRowId === row.id"
                placement="top"
                effect="dark"
                popper-class="bill-summary-tag-tooltip"
              >
                <div slot="content">{{ row.tagNames }}</div>
                <div
                  class="bill-summary-danger-text bill-summary-tag-text"
                  @mouseenter="handleTagCellMouseEnter($event, row)"
                  @mouseleave="handleTagCellMouseLeave"
                >{{ row.tagNames }}</div>
              </el-tooltip>
              <span v-else>-</span>
            </template>
          </virtual-column>
        </el-table>
        </template>
        </virtual-scroll>
        <div class="pagination-container">
          <el-pagination
            background
            :current-page="pagination.current"
            :page-sizes="[100, 200, 300, 500]"
            :page-size="pagination.size"
            layout="total, sizes, prev, pager, next, jumper"
            :total="pagination.total"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
          />
        </div>
      </main>
    </div>
    <MulSearchDialog
      mulTitle="批量查询"
      :show.sync="mulSearchDialogData.show"
      @save="saveMulKeyWordsSearch"
    />
    <AfterSalesDetailDialog
      :show.sync="afterSaleDialog.show"
      :row="afterSaleDialog.row"
      @go-detail="handleGoAfterSaleDetail"
    />
    <ProfitDetailDialog
      :show.sync="profitDialog.show"
      :row="profitDialog.row"
      :query="profitDialog.query"
    />
    <ExchangeRateDetailDialog
      :show.sync="exchangeRateDialog.show"
      :row="exchangeRateDialog.row"
    />
    <OrderInfoDialog
      :show.sync="orderInfoDialog.show"
      :row="orderInfoDialog.row"
      :initial-tab="orderInfoDialog.initialTab"
    />
    <ImportLogisticsCostDialog
      :show.sync="importLogisticsCostDialog.show"
      @close="getList"
    />
    <StatisticalNotesDialog
      :show.sync="statisticalNotesDialog.show"
    />
    <!-- 多选第一个 tag 悬浮层（样式与 Element +N el-tooltip 一致） -->
    <div
      v-show="collapseFirstTagTip.show"
      ref="collapseFirstTagFloatPanel"
      role="tooltip"
      x-placement="bottom"
      class="el-tooltip__popper is-dark bill-summary-collapse-first-tip"
      :style="{
        top: collapseFirstTagTip.top + 'px',
        left: collapseFirstTagTip.left + 'px'
      }"
      @mouseenter="onCollapseFirstTagFloatEnter"
      @mouseleave="onCollapseFirstTagFloatLeave"
    >
      <div class="bill-summary-collapse-first-tip__content">
        <el-tag size="mini" hit color="#303133" type="info" disable-transitions>
          {{ collapseFirstTagTip.label }}
        </el-tag>
      </div>
      <div
        class="popper__arrow"
        :style="{ left: collapseFirstTagTip.arrowLeft + 'px', transform: 'translateX(-50%)' }"
      ></div>
    </div>
  </div>
</template>

<script>
import store from "@/store";
import { getCustomerList } from "@/api/system/customer";
import { listCountry } from "@/api/product/country";
import { shipTplV3GetAll } from "@/api/freight/shippingv3";
import { listShippingMethodApi } from "@/api/pub/pubApi";
import { getManageUsersByTypeApi } from "@/api/system/user";
import { createExportTask } from "@/api/system/downloadHub";
import {
  billSummaryPageApi,
  billSummaryTagListApi,
  billSummaryUpdateProfitAbnormalRemarkApi,
  billSummaryBatchRecalcExchangeRateApi,
  billSummaryBatchReconcileApi,
  storeListByCustomerIdsApi
} from "@/api/billManage/billSummary";
import MulSearchDialog from "@/views/billManage/billDetails/components/mulSearchDialog";
import EditableCell from "@/components/PageComponents/editableCell.vue";
import AfterSalesDetailDialog from "./components/afterSalesDetailDialog.vue";
import ProfitDetailDialog from "./components/ProfitDetailDialog.vue";
import ExchangeRateDetailDialog from "./components/exchangeRateDetailDialog.vue";
import OrderInfoDialog from "./components/orderInfoDialog.vue";
import ImportLogisticsCostDialog from "./components/importLogisticsCostDialog.vue";
import StatisticalNotesDialog from "./components/statisticalNotesDialog.vue";
import VirtualScroll, { VirtualColumn } from "el-table-virtual-scroll";

/** 默认：结束=今天，开始=今天往前 7 天 */
function getDefaultBillDates() {
  const end = new Date();
  const start = new Date(end.getTime());
  start.setDate(start.getDate() - 7);
  const fmt = d => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  };
  return { billDateStart: fmt(start), billDateEnd: fmt(end) };
}

const emptyForm = () => ({
  timeQueryType: 1,
  cusIds: [],
  storeIds: [],
  keyWordType: 1,
  keyWords: "",
  shippingChannel: [],
  countryCodes: [],
  rangeType: 1,
  rangeStartValue: undefined,
  rangeEndValue: undefined,
  tag: "",
  location: "",
  hasAfterSale: undefined,
  shipTplIds: [],
  roleType: 1,
  rolePeopleIds: [],
  hasLogisticsCost: undefined,
  takePickWeight: undefined
});

/** 支持回车/双击打开 MulSearchDialog 的关键词类型（含备注类 4、5，多值逗号拼接与接口约定一致） */
const KEY_WORD_BATCH_TYPES = [1, 2, 3, 4, 5, 6, 7];

export default {
  name: "BillSummary",
  components: {
    MulSearchDialog,
    EditableCell,
    AfterSalesDetailDialog,
    ProfitDetailDialog,
    ExchangeRateDetailDialog,
    OrderInfoDialog,
    ImportLogisticsCostDialog,
    StatisticalNotesDialog,
    VirtualScroll,
    VirtualColumn
  },
  data() {
    const billDates = getDefaultBillDates();
    return {
      sidebarCollapsed: false,
      loading: false,
      reconcileLoading: false,
      cancelReconcileLoading: false,
      invalidBillLoading: false,
      exportLoading: false,
      billDateStart: billDates.billDateStart,
      billDateEnd: billDates.billDateEnd,
      rangeStartStr: "",
      rangeEndStr: "",
      queryForm: emptyForm(),
      reconcileTab: "0",
      mulSearchDialogData: {
        show: false
      },
      afterSaleDialog: {
        show: false,
        row: {}
      },
      profitDialog: {
        show: false,
        row: {},
        query: {}
      },
      exchangeRateDialog: {
        show: false,
        row: {}
      },
      orderInfoDialog: {
        show: false,
        row: {},
        initialTab: "logisticsNo"
      },
      importLogisticsCostDialog: {
        show: false
      },
      statisticalNotesDialog: {
        show: false
      },
      collapseFirstTagTip: {
        show: false,
        top: 0,
        left: 0,
        arrowLeft: 16,
        label: ""
      },
      customerList: [],
      storeOptions: [],
      countryList: [],
      bindCountryList: [],
      shipMethodOptions: [],
      shipMethodFiltered: [],
      tplList: [],
      locationTypeOptions: [],
      rolePeopleOptions: [],
      tableData: [],
      virtualList: [],
      /** 标签列 tooltip 当前展示的行 id（仅内容超过 3 行时设置） */
      tagTooltipRowId: null,
      selectionRows: [],
      pagination: {
        current: 1,
        size: 20,
        total: 0
      },
      tableMaxHeight: 520,
      timeQueryTypeOptions: [
        { label: "账单时间", value: 1 },
        { label: "创建时间", value: 2 },
        { label: "更新时间", value: 3 },
        { label: "关帐时间", value: 4 },
        { label: "汇率创建时间", value: 5 },
        { label: "汇率更新时间", value: 6 }
      ],
      keyWordTypeOptions: [
        { label: "账单批次ID", value: 1 },
        { label: "内部单号", value: 2 },
        { label: "线上单号", value: 3 },
        { label: "运费费用备注", value: 4 },
        { label: "毛利率异常备注", value: 5 },
        { label: "系统SKU", value: 6 },
        { label: "平台SKU", value: 7 }
      ],
      rangeTypeOptions: [
        { label: "运费毛利率", value: 1 },
        { label: "账单利润率", value: 2 },
        { label: "一口价综合平均利润率", value: 3 },
        { label: "国家平均利润率", value: 4 },
        { label: "重量差", value: 5 }
      ],
      /** 账单查询 roleType：1=财务 2=业务维护；人员接口 manType：财务=4，业务维护=1 */
      roleTypeFilterOptions: [
        { label: "财务", value: 1 },
        { label: "业务维护", value: 2 }
      ],
      /** GET /bill/summary/tag/list 返回的 BillTagDTO 列表 */
      tagFilterOptions: [],
      columns: [
        { key: 0, label: "账单时间/批次号", visible: true, group: "订单基本信息" },
        { key: 1, label: "客户", visible: true, group: "订单基本信息" },
        { key: 2, label: "店铺", visible: true, group: "订单基本信息" },
        { key: 3, label: "订单号", visible: true, group: "订单基本信息" },
        { key: 4, label: "Location", visible: true, group: "订单基本信息" },
        { key: 5, label: "国家/邮编分区", visible: true, group: "订单基本信息" },
        { key: 6, label: "运费/账单毛利率", visible: true, group: "订单基本信息" },
        { key: 7, label: "币种", visible: true, group: "订单基本信息" },
        { key: 8, label: "跟踪号", visible: true, group: "订单基本信息" },
        { key: 9, label: "商品信息", visible: true },
        { key: 10, label: "账单/物流重量", visible: true, group: "计算基础" },
        { key: 11, label: "发货方式", visible: true, group: "计算基础" },
        { key: 12, label: "账单总费用", visible: true, group: "订单结算明细" },
        { key: 13, label: "产品费", visible: true, group: "订单结算明细" },
        { key: 14, label: "打包费", visible: true, group: "订单结算明细" },
        { key: 15, label: "定制费", visible: true, group: "订单结算明细" },
        { key: 16, label: "操作费", visible: true, group: "订单结算明细" },
        { key: 17, label: "续件费", visible: true, group: "订单结算明细" },
        { key: 18, label: "账单运费", visible: true, group: "订单结算明细" },
        { key: 19, label: "税费", visible: true, group: "订单结算明细" },
        { key: 20, label: "附加费", visible: true, group: "订单结算明细" },
        { key: 21, label: "其他费用", visible: true, group: "订单结算明细" },
        { key: 22, label: "服务费收入(RMB)", visible: true, group: "收入汇总" },
        { key: 23, label: "运费收入(RMB)", visible: true, group: "收入汇总" },
        { key: 24, label: "账单物流总费用(RMB)", visible: true, group: "收入汇总" },
        { key: 25, label: "物流总成本(RMB)", visible: true, group: "收入汇总" },
        { key: 26, label: "运费毛利/毛利率", visible: true, group: "收入汇总" },
        { key: 27, label: "账单员信息", visible: true, group: "时间信息" },
        { key: 28, label: "修改信息", visible: true, group: "时间信息" },
        { key: 29, label: "关账信息", visible: true, group: "时间信息" },
        { key: 30, label: "财务", visible: true, group: "其它" },
        { key: 31, label: "BS", visible: true, group: "其它" },
        { key: 32, label: "售后", visible: true, group: "其它" },
        { key: 33, label: "运费费用备注", visible: true, group: "其它" },
        { key: 34, label: "毛利率异常分析备注", visible: true },
        { key: 35, label: "标签", visible: true }
      ]
    };
  },
  computed: {
    userInfo() {
      return store.state.user.userInfo;
    },
    startPickerOptions() {
      const self = this;
      return {
        disabledDate(time) {
          const today = new Date();
          today.setHours(23, 59, 59, 999);
          if (time.getTime() > today.getTime()) return true;
          const oneYearAgo = new Date(today);
          oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);
          if (time.getTime() < oneYearAgo.getTime()) return true;
          if (self.billDateEnd) {
            const end = new Date(self.billDateEnd);
            end.setHours(23, 59, 59, 999);
            if (time.getTime() > end.getTime()) return true;
            const oneYearBeforeEnd = new Date(end);
            oneYearBeforeEnd.setFullYear(oneYearBeforeEnd.getFullYear() - 1);
            if (time.getTime() < oneYearBeforeEnd.getTime()) return true;
          }
          return false;
        }
      };
    },
    /** 根据 group 名称判断该分组是否至少有一个子列可见 */
    groupVisible() {
      const map = {};
      this.columns.forEach(col => {
        if (col.group) {
          if (!map[col.group]) map[col.group] = false;
          if (col.visible) map[col.group] = true;
        }
      });
      return map;
    },
    colVisible() {
      const map = {};
      this.columns.forEach(col => { map[col.key] = col.visible; });
      return map;
    },
    endPickerOptions() {
      const self = this;
      return {
        disabledDate(time) {
          const today = new Date();
          today.setHours(23, 59, 59, 999);
          if (time.getTime() > today.getTime()) return true;
          const oneYearAgo = new Date(today);
          oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);
          if (time.getTime() < oneYearAgo.getTime()) return true;
          if (self.billDateStart) {
            const start = new Date(self.billDateStart);
            start.setHours(0, 0, 0, 0);
            if (time.getTime() < start.getTime()) return true;
            const oneYearAfterStart = new Date(start);
            oneYearAfterStart.setFullYear(oneYearAfterStart.getFullYear() + 1);
            if (time.getTime() > oneYearAfterStart.getTime()) return true;
          }
          return false;
        }
      };
    }
  },
  watch: {
    sidebarCollapsed() {
      this.$nextTick(() => this.calcTableHeight());
      this.collapseFirstTagTip.show = false;
      this._activeCollapseFirstTag = null;
    },
    "queryForm.rangeStartValue"(v) {
      this.rangeStartStr = v === undefined || v === null || v === "" ? "" : String(v);
    },
    "queryForm.rangeEndValue"(v) {
      this.rangeEndStr = v === undefined || v === null || v === "" ? "" : String(v);
    },
    /** 客户变化时重新拉取店铺列表，并剔除当前已选但不在新列表中的店铺 */
    "queryForm.cusIds"(v) {
      this.loadStoreOptions(v);
    }
  },
  created() {
    this.initOptions();
    this.getCustomerList();
    this.loadBillTagOptions();
    this.loadStoreOptions([]);
    this.restoreColumns();
  },
  mounted() {
    this.calcTableHeight();
    window.addEventListener("resize", this.calcTableHeight);
    this.loadRolePeopleOptions().finally(() => {
      this.handleQuery();
    });
    this.$nextTick(() => this.setupSidebarCollapseTagHover());
  },
  beforeDestroy() {
    window.removeEventListener("resize", this.calcTableHeight);
    this.teardownSidebarCollapseTagHover();
    this.cancelHideCollapseFirstTagTip();
  },
  methods: {
    /** 从 localStorage 恢复列显隐配置 */
    restoreColumns() {
      let tableColumns = localStorage.getItem("fiexePriceColumns");
      if (tableColumns) {
        let columnsBylocal = JSON.parse(tableColumns);
        const routName = this.$route.name;
        if (columnsBylocal[routName]) {
          for (let i = 0; i < this.columns.length; i++) {
            let obj = this.columns[i];
            let isFlg = false;
            for (let j = 0; j < columnsBylocal[routName].length; j++) {
              let ob2 = columnsBylocal[routName][j];
              if (obj.key === ob2.key) {
                isFlg = true;
                break;
              }
            }
            if (!isFlg) {
              columnsBylocal[routName].push(obj);
            }
          }
          this.columns = columnsBylocal[routName];
        }
      }
    },
    /** 列显隐变化后刷新表格布局 */
    rightBarChangeById() {
      this.$nextTick(() => {
        const table = this.$el.querySelector('.el-table');
        if (table && table.__vue__) {
          table.__vue__.doLayout();
        }
      });
    },
    /** 切换左侧筛选面板的展开/收起 */
    toggleSidebar() {
      this.sidebarCollapsed = !this.sidebarCollapsed;
    },
    /** collapse-tags 多选：第一个 tag 悬浮层（+N 仍走 Element 默认逻辑） */
    getCollapseSelectMetas() {
      return [
        {
          ref: "collapseSelectCusIds",
          field: "cusIds",
          options: () => this.customerList,
          getValue: item => item.id,
          getLabel: item => item.cusCode
        },
        {
          ref: "collapseSelectStoreIds",
          field: "storeIds",
          options: () => this.storeOptions,
          getValue: item => item.id,
          getLabel: item => item.codeName || item.name
        },
        {
          ref: "collapseSelectShippingChannel",
          field: "shippingChannel",
          options: () => this.shipMethodOptions,
          getValue: item => item.smCode,
          getLabel: item => `${item.smNameCn}(${item.smCode})`
        },
        {
          ref: "collapseSelectCountryCodes",
          field: "countryCodes",
          options: () => this.countryList,
          getValue: item => item.countryCode,
          getLabel: item => item.countryCode
        },
        {
          ref: "collapseSelectShipTplIds",
          field: "shipTplIds",
          options: () => this.tplList,
          getValue: item => item.id,
          getLabel: item => item.name
        },
        {
          ref: "collapseSelectRolePeopleIds",
          field: "rolePeopleIds",
          options: () => this.rolePeopleOptions,
          getValue: item => item.userId,
          getLabel: item => item.nickName
        }
      ];
    },
    findFirstCollapseTagEl(selectRootEl) {
      if (!selectRootEl) return null;
      const tagsWrap = selectRootEl.querySelector(".el-select__tags > span");
      if (!tagsWrap) return null;
      const firstTag = tagsWrap.querySelector(".el-tag:first-child");
      if (!firstTag) return null;
      const textEl = firstTag.querySelector(".el-select__tags-text");
      const text = (textEl?.textContent || firstTag.textContent || "").replace(/\s+/g, " ").trim();
      if (/^\+\s*\d+$/.test(text)) return null;
      return firstTag;
    },
    findSidebarFirstCollapseTagFromEvent(target) {
      if (!target || !target.closest) return null;
      const tag = target.closest(".field-shell-multi .el-select__tags .el-tag");
      if (!tag) return null;
      const tagsWrap = tag.closest(".el-select__tags > span");
      if (!tagsWrap || tag !== tagsWrap.querySelector(".el-tag:first-child")) return null;
      return tag;
    },
    findCollapseSelectMetaByTag(tag) {
      const selectEl = tag.closest(".el-select");
      if (!selectEl) return null;
      return this.getCollapseSelectMetas().find(meta => {
        const sel = this.$refs[meta.ref];
        return sel && sel.$el === selectEl;
      });
    },
    handleSidebarCollapseTagMouseOver(e) {
      const tag = this.findSidebarFirstCollapseTagFromEvent(e.target);
      if (!tag) return;
      if (this._activeCollapseFirstTag === tag) return;
      this._activeCollapseFirstTag = tag;
      const meta = this.findCollapseSelectMetaByTag(tag);
      if (!meta) return;
      const values = this.queryForm[meta.field];
      if (!Array.isArray(values) || values.length === 0) return;
      const label = this.resolveCollapseFirstLabel(meta);
      if (!label) return;
      tag.removeAttribute("title");
      this.showCollapseFirstTagTip(tag, label);
    },
    handleSidebarCollapseTagMouseOut(e) {
      const tag = this.findSidebarFirstCollapseTagFromEvent(e.target);
      if (!tag) return;
      const related = e.relatedTarget;
      if (related) {
        if (tag.contains(related)) return;
        const panel = this.$refs.collapseFirstTagFloatPanel;
        if (panel && panel.contains(related)) return;
      }
      if (this._activeCollapseFirstTag === tag) {
        this._activeCollapseFirstTag = null;
      }
      this.scheduleHideCollapseFirstTagTip();
    },
    setupSidebarCollapseTagHover() {
      const sidebar = this.$el && this.$el.querySelector(".bill-summary-sidebar");
      if (!sidebar || this._sidebarCollapseHoverBound) return;
      this._sidebarCollapseHoverBound = true;
      this._activeCollapseFirstTag = null;
      this._sidebarCollapseTagMouseOver = e => this.handleSidebarCollapseTagMouseOver(e);
      this._sidebarCollapseTagMouseOut = e => this.handleSidebarCollapseTagMouseOut(e);
      sidebar.addEventListener("mouseover", this._sidebarCollapseTagMouseOver);
      sidebar.addEventListener("mouseout", this._sidebarCollapseTagMouseOut);
    },
    teardownSidebarCollapseTagHover() {
      const sidebar = this.$el && this.$el.querySelector(".bill-summary-sidebar");
      if (!sidebar || !this._sidebarCollapseHoverBound) return;
      sidebar.removeEventListener("mouseover", this._sidebarCollapseTagMouseOver);
      sidebar.removeEventListener("mouseout", this._sidebarCollapseTagMouseOut);
      this._sidebarCollapseHoverBound = false;
      this._activeCollapseFirstTag = null;
    },
    resolveCollapseFirstLabel(meta) {
      const sel = this.$refs[meta.ref];
      if (sel && Array.isArray(sel.selected) && sel.selected.length > 0) {
        const currentLabel = sel.selected[0].currentLabel;
        if (currentLabel !== undefined && currentLabel !== null && String(currentLabel).trim() !== "") {
          return String(currentLabel);
        }
      }
      const values = this.queryForm[meta.field];
      if (!Array.isArray(values) || values.length === 0) return "";
      const firstVal = values[0];
      const options = meta.options() || [];
      const matched = options.find(item => {
        const val = meta.getValue(item);
        return val === firstVal || String(val) === String(firstVal);
      });
      if (matched) return meta.getLabel(matched) || String(firstVal);
      return String(firstVal);
    },
    cancelHideCollapseFirstTagTip() {
      if (this._collapseFirstTagHideTimer) {
        clearTimeout(this._collapseFirstTagHideTimer);
        this._collapseFirstTagHideTimer = null;
      }
    },
    scheduleHideCollapseFirstTagTip() {
      this.cancelHideCollapseFirstTagTip();
      this._collapseFirstTagHideTimer = setTimeout(() => {
        this.collapseFirstTagTip.show = false;
        this._collapseFirstTagHideTimer = null;
      }, 180);
    },
    onCollapseFirstTagFloatEnter() {
      this.cancelHideCollapseFirstTagTip();
    },
    onCollapseFirstTagFloatLeave() {
      this.scheduleHideCollapseFirstTagTip();
    },
    showCollapseFirstTagTip(anchorEl, label) {
      if (!anchorEl || !label) return;
      this.cancelHideCollapseFirstTagTip();
      const rect = anchorEl.getBoundingClientRect();
      const anchorCenter = rect.left + rect.width / 2;
      this.collapseFirstTagTip.label = label;
      this.collapseFirstTagTip.show = true;
      this.collapseFirstTagTip.top = rect.bottom + 12;
      this.collapseFirstTagTip.left = anchorCenter;
      this.$nextTick(() => {
        const panel = this.$refs.collapseFirstTagFloatPanel;
        if (!panel || !this.collapseFirstTagTip.show) return;
        const panelWidth = panel.offsetWidth;
        const viewportWidth = window.innerWidth || document.documentElement.clientWidth;
        let left = anchorCenter - panelWidth / 2;
        if (left + panelWidth > viewportWidth - 12) {
          left = Math.max(12, viewportWidth - panelWidth - 12);
        }
        if (left < 12) left = 12;
        this.collapseFirstTagTip.left = left;
        let arrowLeft = anchorCenter - left - 6;
        arrowLeft = Math.max(12, Math.min(panelWidth - 24, arrowLeft));
        this.collapseFirstTagTip.arrowLeft = arrowLeft;
      });
    },
    /** 根据表单字段值获取对应下拉选项的显示标签 */
    getTagLabel(formField, options) {
      const v = this.queryForm[formField];
      if (v === undefined || v === null || v === "") {
        return "";
      }
      const found = options.find(o => o.value === v);
      return found ? found.label : "";
    },
    /** 标签列：三行内能展示完则不提示，超出省略时鼠标移入展示全部 */
    handleTagCellMouseEnter(event, row) {
      const el = event.currentTarget;
      if (!el || el.scrollHeight <= el.clientHeight + 1) return;
      this.tagTooltipRowId = row.id;
    },
    handleTagCellMouseLeave() {
      this.tagTooltipRowId = null;
    },
    /** 下拉菜单选择后将选中值写入对应表单字段 */
    handleTagCommand(cmd, formField, options) {
      const n = Number(cmd);
      const val = Number.isNaN(n) ? cmd : n;
      const opt = options.find(o => o.value === val);
      this.$set(this.queryForm, formField, opt ? opt.value : val);
    },
    /** 将范围输入框的字符串值同步到 queryForm 的数值字段 */
    syncRangeFromInputs() {
      const parseNum = s => {
        if (s === "" || s === null || s === undefined) return undefined;
        const x = Number(s);
        return Number.isNaN(x) ? undefined : x;
      };
      this.queryForm.rangeStartValue = parseNum(this.rangeStartStr);
      this.queryForm.rangeEndValue = parseNum(this.rangeEndStr);
    },
    /** 临时占位提示：功能尚未开发时调用 */
    tipTodo(name, row) {
      if (row && row.id) {
        this.$message.info(`${name}（id=${row.id}）功能待接入`);
      } else {
        this.$message.info(`${name}功能待接入`);
      }
    },
    /** 打开售后明细弹窗 */
    openAfterSaleDialog(row) {
      this.afterSaleDialog.row = row;
      this.afterSaleDialog.show = true;
    },
    /** 从售后明细弹窗跳转到售后管理页面 */
    handleGoAfterSaleDetail({ row, items }) {
      this.afterSaleDialog.show = false;
      const orderNos = (items || []).map(i => i.orderNo).filter(Boolean).join(",");
      const afterSaleTypes = [...new Set((items || []).map(i => i.afterSaleType).filter(Boolean))].join(",");
      this.$router.push({
        path: "/afterSalesManage/AfterSales",
        query: { orderNos, afterSaleTypes }
      });
    },
    /** 毛利率异常分析备注失焦时保存到后端 */
    handleProfitAbnormalRemarkBlur(val, row) {
      const next = val != null && val !== "" ? String(val).trim() : "";
      const prev =
        row.profitAbnormalRemark != null && row.profitAbnormalRemark !== ""
          ? String(row.profitAbnormalRemark).trim()
          : "";
      if (next === prev) return;
      if (!row.id) {
        this.$message.warning("无法保存：缺少行 id");
        return;
      }
      billSummaryUpdateProfitAbnormalRemarkApi({
        id: row.id,
        profitAbnormalRemark: next
      })
        .then(() => {
          this.$set(row, "profitAbnormalRemark", next || "");
          this.$message.success("更新成功");
        })
        .catch(() => {
          this.$set(row, "profitAbnormalRemark", prev || "");
        });
    },
    /** 根据对账状态返回 el-tag 的类型颜色 */
    reconcileTagType(status) {
      if (status === 0) return "warning";
      if (status === 1) return "success";
      if (status === 2) return "danger";
      return "info";
    },
    /** 格式化数值，保留两位小数；空值返回 "-" */
    fmtNum(v) {
      if (v === null || v === undefined || v === "") return "-";
      const n = Number(v);
      if (Number.isNaN(n)) return v;
      return n.toFixed(2);
    },
    /** 格式化百分比，直接追加 % 号，不做二次加工 */
    fmtPercent(v) {
      if (v === null || v === undefined || v === "") return "-";
      return `${v}%`;
    },
    // 格式化公式中的数字，保留两位小数；空值用 0 占位
    fmtFormulaNum(v) {
      if (v === null || v === undefined || v === "") return "0";
      const n = Number(v);
      if (Number.isNaN(n)) return String(v);
      return n.toFixed(2);
    },
    // 账单运费公式：预估运费 * (1 + 账单运费利润率) / 运费汇率
    buildShippingFormula(row) {
      if (!row) return "";
      const calc = row.shippingCostCalc ?? "";
      const rate = row.shippingCostProfitRate;
      const exch = row.shippingExchangeRate ?? "";
      const ratePart = rate == null || rate === "" ? "" : `${rate}%`;
      return `${calc} * (1+${ratePart}) / ${exch}`;
    },
    // 税费公式：申报金额 * 税率 / 税费汇率
    buildTaxFormula(row) {
      if (!row) return "";
      const declared = row.declaredPrice ?? "";
      const rate = row.taxRate;
      const exch = row.taxExchangeRate ?? "";
      const ratePart = rate == null || rate === "" ? "" : `${rate}%`;
      return `${declared} * ${ratePart} / ${exch}`;
    },
    // 服务费收入(RMB) = 服务费收入(账单币种) * 结算汇率
    buildServiceIncomeFormula(row) {
      if (!row) return "";
      const local = row.serviceIncomeBillCurrency ?? "";
      const exch = row.billCurrencyExchangeRate ?? "";
      const result = row.serviceIncomeRmb ?? "";
      return `${local} * ${exch} = ${result}`;
    },
    // 运费收入(RMB) = 运费收入(账单币种) * 结算汇率
    buildShippingIncomeFormula(row) {
      if (!row) return "";
      const local = row.shippingIncomeBillCurrency  ?? "";
      const exch = row.billCurrencyExchangeRate ?? "";
      const result = row.shippingIncomeRmb ?? "";
      return `${local} * ${exch} = ${result}`;
    },
    /** 动态计算表格最大高度，使表格区域自适应窗口 */
    calcTableHeight() {
      this.$nextTick(() => {
        const table = this.$el.querySelector('.main-panel .el-table');
        if (table) {
          const rect = table.getBoundingClientRect();
          const paginationH = 52;
          const bottomPad = 12;
          this.tableMaxHeight = Math.max(280, window.innerHeight - rect.top - paginationH - bottomPad);
        } else {
          const h = window.innerHeight;
          const toolbarH = this.$refs.mainToolbarRef ? this.$refs.mainToolbarRef.offsetHeight : 72;
          this.tableMaxHeight = Math.max(280, h - toolbarH - 200);
        }
      });
    },
    /** 根据当前选择的客户ID列表拉取聚水潭店铺；未选客户时获取全部店铺 */
    loadStoreOptions(cusIds) {
      const ids = Array.isArray(cusIds) ? cusIds : [];
      storeListByCustomerIdsApi(ids)
        .then(res => {
          const list = Array.isArray(res.data) ? res.data : [];
          this.storeOptions = list;
          if (this.queryForm.storeIds && this.queryForm.storeIds.length) {
            const validSet = new Set(list.map(s => s.id).filter(Boolean));
            this.queryForm.storeIds = this.queryForm.storeIds.filter(id => validSet.has(id));
          }
        })
        .catch(() => {
          this.storeOptions = [];
        });
    },
    /** 拉取账单标签下拉选项 */
    loadBillTagOptions() {
      billSummaryTagListApi()
        .then(res => {
          const list = res.data;
          this.tagFilterOptions = Array.isArray(list) ? list : [];
        })
        .catch(() => {
          this.tagFilterOptions = [];
        });
    },
    /** 初始化页面所需的下拉选项数据（国家、发货方式、运费模板、仓库类型） */
    initOptions() {
      listCountry().then(res => {
        this.countryList = res.data || [];
        this.bindCountryList = this.countryList;
      });
      listShippingMethodApi().then(res => {
        this.shipMethodOptions = res.data || [];
        this.shipMethodFiltered = this.shipMethodOptions;
      });
      shipTplV3GetAll().then(res => {
        this.tplList = res.data || [];
      });
      this.getDicts("location_type").then(res => {
        this.locationTypeOptions = res.data || [];
      });
    },
    /** 获取客户列表，业务助理角色只获取归属自己的客户 */
    getCustomerList() {
      const params = {};
      if (this.userInfo && this.userInfo.roles) {
        this.userInfo.roles.forEach(item => {
          if (item.roleKey === "ywzhuli") {
            params.belongFlag = true;
          }
        });
      }
      getCustomerList(params).then(res => {
        this.customerList = res.data || [];
      });
    },
    /** 国家下拉远程搜索过滤（支持中文名和国家编码） */
    countryDataFilter(val) {
      if (!val) {
        this.bindCountryList = this.countryList;
        return;
      }
      const q = val.toUpperCase();
      this.bindCountryList = this.countryList.filter(
        item => item.countryNameCN.indexOf(val) > -1 || (item.countryCode && item.countryCode.toUpperCase().indexOf(q) > -1)
      );
    },
    /** 发货方式下拉搜索过滤（支持中文名和编码） */
    filterShipMethod(query) {
      if (!query) {
        this.shipMethodFiltered = this.shipMethodOptions;
        return;
      }
      const q = query.toLowerCase();
      this.shipMethodFiltered = this.shipMethodOptions.filter(
        item =>
          (item.smNameCn && item.smNameCn.toLowerCase().includes(q)) || (item.smCode && item.smCode.toLowerCase().includes(q))
      );
    },
    /** 获取当前角色类型筛选的显示文本 */
    getRoleTypeFilterLabel() {
      const v = this.queryForm.roleType;
      const opt = this.roleTypeFilterOptions.find(o => o.value === v);
      return opt ? opt.label : "角色类型";
    },
    /** 与后端 getManageUsersByType：4=财务 1=业务维护 */
    roleTypeToManType() {
      const rt = this.queryForm.roleType;
      if (rt === 1) return "4";
      if (rt === 2) return "1";
      return null;
    },
    /** 根据角色类型加载对应角色人员选项列表 */
    loadRolePeopleOptions() {
      const manType = this.roleTypeToManType();
      if (manType == null) {
        this.rolePeopleOptions = [];
        return Promise.resolve();
      }
      return getManageUsersByTypeApi({ manType }).then(res => {
        const list = res.data || [];
        const rt = this.queryForm.roleType;
        if (rt === 1) {
          list.unshift({ userId: "0", nickName: "无财务" });
        } else if (rt === 2) {
          list.unshift({ userId: "0", nickName: "无BS" });
        }
        this.rolePeopleOptions = list;
      });
    },
    /** 角色类型下拉菜单选择后触发 */
    handleRoleTypeCommand(cmd) {
      const val = Number(cmd);
      if (Number.isNaN(val) || this.queryForm.roleType === val) return;
      this.$set(this.queryForm, "roleType", val);
      this.onRoleTypeChangeAndQuery();
    },
    /** 角色类型切换后重置人员列表并重新加载 */
    onRoleTypeChangeAndQuery() {
      this.queryForm.rolePeopleIds = [];
      return this.loadRolePeopleOptions();
    },
    /** 对账状态 Tab 切换后重新加载数据 */
    onReconcileTabClick() {
      this.pagination.current = 1;
      this.getList();
    },
    /** 表格多选行变化回调 */
    handleSelectionChange(rows) {
      this.selectionRows = rows;
    },
    /** 每页条数变化时重新加载首页数据 */
    handleSizeChange(size) {
      this.pagination.size = size;
      this.pagination.current = 1;
      this.getList();
    },
    /** 翻页时加载对应页数据 */
    handleCurrentChange(page) {
      this.pagination.current = page;
      this.getList();
    },
    /** 关键词：输入为空且类型支持批量时双击打开 MulSearchDialog */
    openKeyWordsBatchDialog() {
      const empty =
        this.queryForm.keyWords === undefined ||
        this.queryForm.keyWords === null ||
        String(this.queryForm.keyWords).trim() === "";
      if (empty && KEY_WORD_BATCH_TYPES.includes(this.queryForm.keyWordType)) {
        this.mulSearchDialogData.show = true;
      }
    },
    /** 批量关键词搜索弹窗确认后，格式化并触发查询 */
    saveMulKeyWordsSearch(data) {
      this.queryForm.keyWords = data.replace(/[，\n]/g, ",");
      this.mulSearchDialogData.show = false;
      this.handleQuery();
    },
    /** 执行搜索查询，重置到第一页 */
    handleQuery() {
      if (!this.billDateStart || !this.billDateEnd) {
        this.$message.warning("开始时间和结束时间不能为空");
        return;
      }
      this.syncRangeFromInputs();
      this.pagination.current = 1;
      this.getList();
    },
    /** 重置所有查询条件为默认值并重新加载数据 */
    resetQuery() {
      this.queryForm = emptyForm();
      const billDates = getDefaultBillDates();
      this.billDateStart = billDates.billDateStart;
      this.billDateEnd = billDates.billDateEnd;
      this.rangeStartStr = "";
      this.rangeEndStr = "";
      this.reconcileTab = "0";
      this.pagination.current = 1;
      this.loadRolePeopleOptions().finally(() => {
        this.getList();
      });
    },
    /** 与接口约定：dateType 区分维度，起止统一 billStartDate / billEndDate（Apifox BillSummaryQuery） */
    appendTimeRangeToBody(body) {
      const start = this.billDateStart;
      const end = this.billDateEnd;
      if (!start && !end) return;
      const t = this.queryForm.timeQueryType || 1;
      body.dateType = t;
      if (start) body.billStartDate = start;
      if (end) body.billEndDate = end;
    },
    /** 组装列表查询请求体（含分页、筛选条件、时间范围、对账状态） */
    buildRequestBody() {
      const body = {
        current: this.pagination.current,
        size: this.pagination.size
      };
      const q = { ...this.queryForm };
      if (q.cusIds && q.cusIds.length) body.cusIds = q.cusIds;
      if (q.storeIds && q.storeIds.length) body.storeIds = q.storeIds;
      if (q.keyWordType != null && q.keyWords && String(q.keyWords).trim()) {
        body.keyWordType = q.keyWordType;
        body.keyWords = String(q.keyWords).trim();
      }
      if (q.shippingChannel && q.shippingChannel.length) body.shippingChannel = q.shippingChannel;
      if (q.countryCodes && q.countryCodes.length) body.countryCodes = q.countryCodes;
      if (q.rangeType != null && q.rangeType !== "") {
        body.rangeType = q.rangeType;
        if (q.rangeStartValue != null && q.rangeStartValue !== "") body.rangeStartValue = q.rangeStartValue;
        if (q.rangeEndValue != null && q.rangeEndValue !== "") body.rangeEndValue = q.rangeEndValue;
      }
      if (q.tag) body.tag = q.tag.trim();
      if (q.location) body.location = q.location;
      if (q.hasAfterSale === true || q.hasAfterSale === false) body.hasAfterSale = q.hasAfterSale;
      if (q.shipTplIds && q.shipTplIds.length) body.shipTplIds = q.shipTplIds;
      if (q.roleType != null && q.roleType !== "") {
        body.roleType = q.roleType;
        if (q.rolePeopleIds && q.rolePeopleIds.length) body.rolePeopleIds = q.rolePeopleIds;
      }
      if (q.hasLogisticsCost === true || q.hasLogisticsCost === false) body.hasLogisticsCost = q.hasLogisticsCost;
      if (q.takePickWeight === true || q.takePickWeight === false) body.takePickWeight = q.takePickWeight;
      this.appendTimeRangeToBody(body);
      if (this.reconcileTab !== "all" && this.reconcileTab !== "99") {
        body.reconcileStatus = Number(this.reconcileTab);
      }
      return body;
    },
    /** 调用分页接口获取账单汇总列表数据 */
    getList() {
      this.loading = true;
      billSummaryPageApi(this.buildRequestBody())
        .then(res => {
          const page = res.data || {};
          this.tableData = page.records || [];
          this.pagination.total = parseInt(page.total || 0, 10);
        })
        .finally(() => {
          this.loading = false;
        });
    },
    /** 打开利润率详情弹窗，传入当前行和页面查询条件 */
    lookProfitRate(row) {
      const body = this.buildRequestBody();
      delete body.current;
      delete body.size;
      this.profitDialog.query = body;
      this.profitDialog.row = row;
      this.profitDialog.show = true;
    },
    /** 打开汇率明细弹窗 */
    lookExchangeRate(row) {
      this.exchangeRateDialog.row = row;
      this.exchangeRateDialog.show = true;
    },
    /** 打开单号信息弹窗，tab 为初始激活页签 */
    openOrderInfo(row, tab) {
      this.orderInfoDialog.row = row;
      this.orderInfoDialog.initialTab = tab;
      this.orderInfoDialog.show = true;
    },
    /** 重算结算汇率：支持勾选行或按搜索条件批量重算 */
    handleRecalcExchangeRate() {
      const params = this.buildRequestBody();
      delete params.current;
      delete params.size;
      const excludeFields = ["reconcileStatus", "dateType", "rangeType", "roleType"];
      const result = this.checkRequiredFields(params, excludeFields);
      if (this.selectionRows.length == 0 && !result) {
        this.$message.warning("请选择搜索条件或者勾选再操作");
        return;
      }
      this.$confirm("确定要重算这些订单的汇率吗？", "汇率重算确认", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      }).then(() => {
        this.$message.success("汇率重算中，请稍后刷新查看");
        const data = this.selectionRows.length == 0
          ? params
          : { orderIds: this.selectionRows.map(r => r.id) };
        billSummaryBatchRecalcExchangeRateApi(data).then(() => {
          this.$message.success("重算结算汇率成功!");
          this.getList();
        });
      }).catch(() => {});
    },
    /** 批量关账：支持勾选行或按搜索条件操作 */
    handleBatchReconcile() {
      const params = this.buildRequestBody();
      delete params.current;
      delete params.size;
      const excludeFields = ["reconcileStatus", "dateType", "rangeType", "roleType"];
      const result = this.checkRequiredFields(params, excludeFields);
      if (this.selectionRows.length == 0 && !result) {
        this.$message.warning("请选择搜索条件或者勾选再操作");
        return;
      }
      this.$confirm("关帐后这些订单将不能修改，请确定要继续操作吗？", "关帐确认", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      }).then(() => {
        this.reconcileLoading = true;
        const data = this.selectionRows.length == 0
          ? { query: params, operateType: 1 }
          : { orderIds: this.selectionRows.map(r => r.id), operateType: 1 };
        billSummaryBatchReconcileApi(data).then(() => {
          this.getList();
          this.$message.success("批量关账成功！");
        }).finally(() => {
          this.reconcileLoading = false;
        });
      }).catch(() => {});
    },
    /** 取消关账：支持勾选行或按搜索条件操作 */
    handleCancelReconcile() {
      const params = this.buildRequestBody();
      delete params.current;
      delete params.size;
      const excludeFields = ["reconcileStatus", "dateType", "rangeType", "roleType"];
      const result = this.checkRequiredFields(params, excludeFields);
      if (this.selectionRows.length == 0 && !result) {
        this.$message.warning("请选择搜索条件或者勾选再操作");
        return;
      }
      this.$confirm("确定要取消关账这些订单吗？", "取消关账确认", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      }).then(() => {
        this.cancelReconcileLoading = true;
        const data = this.selectionRows.length == 0
          ? { query: params, operateType: 2 }
          : { orderIds: this.selectionRows.map(r => r.id), operateType: 2 };
        billSummaryBatchReconcileApi(data).then(() => {
          this.getList();
          this.$message.success("取消关账成功！");
        }).finally(() => {
          this.cancelReconcileLoading = false;
        });
      }).catch(() => {});
    },
    /** 失效账单：支持勾选行或按搜索条件操作 */
    handleInvalidBill() {
      const params = this.buildRequestBody();
      delete params.current;
      delete params.size;
      const excludeFields = ["reconcileStatus", "dateType", "rangeType", "roleType"];
      const result = this.checkRequiredFields(params, excludeFields);
      if (this.selectionRows.length == 0 && !result) {
        this.$message.warning("请选择搜索条件或者勾选再操作");
        return;
      }
      this.$confirm("确定要失效这些账单吗？", "失效账单确认", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      }).then(() => {
        this.invalidBillLoading = true;
        const data = this.selectionRows.length == 0
          ? { query: params, operateType: 3 }
          : { orderIds: this.selectionRows.map(r => r.id), operateType: 3 };
        billSummaryBatchReconcileApi(data).then(() => {
          this.getList();
          this.$message.success("失效账单成功！");
        }).finally(() => {
          this.invalidBillLoading = false;
        });
      }).catch(() => {});
    },
    /** 导出账单汇总：支持勾选行或按搜索条件导出，通过下载中心下载 */
    handleExport() {
      const params = this.buildRequestBody();
      delete params.current;
      delete params.size;
      const excludeFields = ["reconcileStatus", "dateType", "rangeType", "roleType"];
      const result = this.checkRequiredFields(params, excludeFields);
      if (this.selectionRows.length == 0 && !result) {
        this.$message.warning("请选择搜索条件或者勾选再操作");
        return;
      }
      const exportParams = this.selectionRows.length == 0
        ? params
        : { orderIds: this.selectionRows.map(r => r.id) };
      this.exportLoading = true;
      createExportTask({
        bizCode: "bill_summary",
        requestParams: exportParams
      }).then(res => {
        if (res.success) {
          this.$message.success("导出任务创建成功，稍后可在下载中心查看");
        } else {
          this.$message.error("导出任务创建失败");
        }
      }).finally(() => {
        this.exportLoading = false;
      });
    },
  }
};
</script>

<style scoped>
.bill-summary-page.app-container {
  padding: 0 !important;
  margin: 0;
}
.bill-summary-layout {
  position: relative;
  display: flex;
  align-items: stretch;
  height: calc(100vh - 84px);
  min-height: 480px;
  margin: 0;
  padding: 0;
  overflow: hidden;
}
.bill-summary-sidebar {
  width: 280px;
  min-width: 240px;
  background: #fff;
  border: none;
  box-shadow: none;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  padding: 0;
  transition: width 0.3s ease, min-width 0.3s ease, opacity 0.3s ease;
}
.bill-summary-sidebar .sidebar-scroll {
  flex: 1 1 auto;
  min-height: 0;
  width: 100%;
}
.bill-summary-sidebar .sidebar-scroll >>> .el-scrollbar__wrap {
  overflow-x: hidden;
}
.bill-summary-sidebar .sidebar-scroll >>> .el-scrollbar__view {
  display: flex;
  flex-direction: column;
}
.bill-summary-sidebar.is-collapsed {
  width: 28px !important;
  min-width: 28px !important;
  overflow: hidden;
}
.bill-summary-sidebar.is-collapsed > * {
  visibility: hidden;
  opacity: 0;
}
.sidebar-toolbar {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  padding: 8px 10px;
  border-bottom: 1px solid #ebeef5;
  font-size: 13px;
  color: #606266;
  background: #fafbfc;
}
.sidebar-toolbar__left,
.sidebar-toolbar__right {
  flex: 1 1 0;
  min-width: 0;
  display: flex;
  align-items: center;
}
.sidebar-toolbar__left {
  justify-content: flex-start;
}
.sidebar-toolbar__center {
  flex: 0 0 auto;
  display: flex;
  justify-content: center;
}
.sidebar-toolbar__right {
  justify-content: flex-end;
}
.sidebar-toolbar .toolbtn-bg {
  background: #188ffe;
  border-color: #188ffe;
  margin: 0;
  min-width: 88px;
  padding-left: 18px;
  padding-right: 18px;
}
.sidebar-toolbar .tool-btn {
  cursor: pointer;
  user-select: none;
  display: inline-flex;
  align-items: center;
  gap: 2px;
  white-space: nowrap;
}
.sidebar-toolbar .tool-btn:hover {
  color: #409eff;
}
.sidebar-toolbar .tool-btn i {
  margin-right: 2px;
}
.sidebar-toolbar .tool-btn-filter i {
  margin-right: 0;
  margin-left: 2px;
}
.sidebar-form {
  padding: 10px 10px 14px;
  flex: 0 0 auto;
}
.sidebar-form >>> .el-form-item {
  display: block;
  margin-bottom: 10px !important;
  margin-right: 0;
}
.sidebar-form >>> .el-form-item__content {
  line-height: 1;
  width: 100%;
}
.sidebar-form >>> .el-input,
.sidebar-form >>> .el-select {
  width: 100%;
}
.field-shell {
  display: flex;
  align-items: center;
  background: #fff;
  border: 1px solid #dcdfe6;
  border-radius: 6px;
  min-height: 36px;
  padding: 2px 4px 2px 2px;
  transition: border-color 0.18s ease;
}
.field-shell:hover,
.field-shell:focus-within {
  border-color: #188ffe;
}
.field-shell-multi {
  align-items: center;
  min-height: 36px;
  max-height: 36px;
  flex-wrap: nowrap;
  overflow: hidden;
  white-space: nowrap;
}
.field-input {
  flex: 1 1 auto;
  min-width: 0;
  max-width: 100%;
  overflow: hidden;
}
.field-input >>> .el-input__inner {
  border: none !important;
  background: transparent !important;
  height: 30px;
  line-height: 30px;
  padding-left: 8px;
  padding-right: 30px !important;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  box-shadow: none !important;
}
.field-input >>> .el-select .el-input__inner {
  padding-right: 50px !important;
}
.field-shell-multi .field-input >>> .el-select .el-input__inner {
  padding-right: 28px !important;
}
.field-input >>> .el-input__suffix {
  right: 2px;
  display: flex;
  align-items: center;
  height: 100%;
  padding-left: 6px;
  background: linear-gradient(to right, rgba(255, 255, 255, 0), #fff 6px, #fff);
  pointer-events: none;
}
.field-input >>> .el-input__suffix-inner {
  display: inline-flex;
  align-items: center;
  background: #fff;
  pointer-events: auto;
}
.field-input >>> .el-input__suffix-inner .el-input__icon {
  line-height: 30px;
}
.field-input.field-input-full {
  width: 100%;
}
.field-input-date >>> .el-input__inner {
  padding-left: 28px !important;
}
.field-input >>> .el-select__tags {
  background: transparent;
  max-width: calc(100% - 50px) !important;
}
/* collapse-tags：第一个选项 +N 单行展示，超出省略不换行 */
.field-shell-multi .field-input >>> .el-select {
  display: block;
  height: 30px;
  max-height: 30px;
  overflow: hidden;
}
.field-shell-multi .field-input >>> .el-select .el-input {
  height: 30px !important;
  max-height: 30px !important;
  overflow: hidden;
}
.field-shell-multi .field-input >>> .el-select .el-input__inner {
  height: 30px !important;
  max-height: 30px !important;
  line-height: 30px !important;
}
.field-shell-multi .field-input >>> .el-select__tags {
  display: flex !important;
  flex-wrap: nowrap !important;
  align-items: center;
  top: 0 !important;
  transform: none !important;
  height: 30px !important;
  max-height: 30px !important;
  max-width: calc(100% - 28px) !important;
  line-height: 30px !important;
  white-space: nowrap !important;
  overflow: hidden;
  z-index: 2;
  pointer-events: auto;
}
.field-shell-multi .field-input >>> .el-select__tags .el-tag:first-child {
  position: relative;
  z-index: 3;
  pointer-events: auto;
  cursor: default;
}
.field-shell-multi .field-input >>> .el-select__input {
  pointer-events: none;
}
.field-shell-multi .field-input >>> .el-select:has(.el-input.is-focus) .el-select__input {
  pointer-events: auto;
}
.field-shell-multi .field-input >>> .el-select__tags > span {
  display: inline-flex;
  flex-wrap: nowrap;
  align-items: center;
  flex: 1 1 auto;
  min-width: 0;
  max-width: 100%;
  overflow: visible;
  white-space: nowrap;
}
.field-shell-multi .field-input >>> .el-select__tags .el-tag {
  height: 22px;
  line-height: 20px;
  white-space: nowrap;
  margin: 2px 0 2px 4px;
}
.field-shell-multi .field-input >>> .el-select__tags .el-tag:first-child:not(:only-child) {
  flex: 0 1 auto;
  width: auto;
  min-width: 0;
  max-width: calc(100% - 32px);
  overflow: hidden;
}
.field-shell-multi .field-input >>> .el-select__tags .el-tag:only-child {
  flex: 1 1 auto;
  min-width: 0;
  max-width: 100%;
  overflow: hidden;
}
.field-shell-multi .field-input >>> .el-select__tags .el-tag:last-child:not(:only-child) {
  flex: 0 0 auto;
  flex-shrink: 0;
  min-width: 26px;
  max-width: none;
  margin-left: 2px;
  padding: 0 4px;
  overflow: visible;
}
.field-shell-multi .field-input >>> .el-select__tags .el-tag:first-child .el-select__tags-text {
  display: inline-block;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  vertical-align: middle;
}
.field-tag {
  flex: 0 0 90px;
  flex-shrink: 0;
  width: 90px;
  min-width: 90px;
  min-height: 28px;
  line-height: 1.25;
  padding: 4px 6px;
  border-radius: 5px;
  background: #e2f1ff;
  color: #188ffe;
  font-size: 12px;
  cursor: pointer;
  user-select: none;
  display: inline-flex;
  align-items: center;
  justify-content: flex-start;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  margin-left: auto;
  box-sizing: border-box;
}
.field-tag.is-static {
  cursor: default;
}
.field-tag.field-tag-block {
  flex: 1 1 auto;
  width: 100%;
  margin-left: 0;
  justify-content: space-between;
}
.field-tag.field-tag-role {
  flex: 0 0 90px;
  width: 90px;
  min-width: 90px;
}
.field-tag-inner {
  display: inline-flex;
  align-items: center;
  justify-content: flex-start;
  width: 100%;
  min-width: 0;
  overflow: hidden;
}
.field-tag-inner .label-text {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.field-tag-inner i {
  margin-left: 2px;
  font-size: 12px;
}
.field-shell-type {
  padding: 2px;
}
.field-shell-secondary {
  margin-top: 6px;
}
.sidebar-expand-btn {
  position: absolute;
  top: 50%;
  left: 0;
  transform: translateY(-50%);
  z-index: 10;
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  width: 28px;
  padding: 10px 0;
  background: #e2f1ff;
  color: #188ffe;
  border-radius: 0 6px 6px 0;
  cursor: pointer;
  user-select: none;
  font-size: 12px;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.08);
  transition: background 0.2s ease, color 0.2s ease;
}
.sidebar-expand-btn:hover {
  background: #188ffe;
  color: #fff;
}
.sidebar-expand-btn span {
  writing-mode: vertical-rl;
  letter-spacing: 4px;
}
.main-panel {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  margin: 0;
  padding: 0 12px 12px 0;
  background-color: #fff;
  overflow: auto;
  border: none;
}
.main-panel >>> .el-table.el-table--border .el-table__body-wrapper .el-table__body tr td:last-child {
  border-right: none;
}
.main-panel >>> .el-table.el-table--border .el-table__header thead tr > th:last-child:not(.gutter) {
  border-right: none;
}
.main-panel >>> .el-table.el-table--border th.gutter {
  border-right: none;
}
.main-panel >>> .el-table.el-table--group.el-table--border::after {
  display: none;
}
/* 表头与内容统一居中 */
.main-panel >>> .el-table th.el-table__cell > .cell,
.main-panel >>> .el-table td.el-table__cell > .cell {
  text-align: center;
}
.main-toolbar {
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  align-items: stretch;
  width: 100%;
}
.action-bar {
  flex-shrink: 0;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-start;
  gap: 12px;
  box-sizing: border-box;
  min-height: 44px;
  padding: 8px 12px;
  border-bottom: none;
}
.action-bar__perm-item {
  display: contents;
}
.action-bar .el-button {
  margin: 0;
  padding-left: 10px;
  padding-right: 10px;
}
.action-bar .el-button >>> .el-icon-loading {
  font-size: 12px;
  margin-right: 2px;
}
.action-bar .el-button + .el-button {
  margin-left: 0;
}
.tabs-wrap {
  flex-shrink: 0;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.tabs-right-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}
.statistical-notes-link {
  flex-shrink: 0;
  font-size: 13px;
  color: #409eff;
  cursor: pointer;
  padding-right: 12px;
  white-space: nowrap;
}
.statistical-notes-link:hover {
  color: #66b1ff;
}
/* 去掉操作栏下方与 Tabs 之间的灰色横线（el-tabs nav-wrap 伪元素） */
.tabs-wrap >>> .el-tabs__header {
  margin-bottom: 8px;
  margin-top: 0;
  border-bottom: none;
}
.tabs-wrap >>> .el-tabs__nav-wrap::after {
  display: none;
}
.bill-summary-editable-remark >>> div[style*="display: flex"] {
  width: 100%;
  justify-content: flex-start;
}
.bill-summary-editable-remark >>> .el-textarea {
  width: 100%;
}
.sub-muted {
  font-size: 12px;
  color: #909399;
}
.ellipsis-1 {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.bill-summary-danger-text {
  color: #f56c6c;
  font-size: 12px;
  line-height: 1.4;
}
.bill-summary-tag-text {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
  line-clamp: 3;
  overflow: hidden;
  text-overflow: ellipsis;
  word-break: break-word;
  white-space: normal;
  width: 100%;
  text-align: left;
}
.pagination-container {
  margin-top: 12px;
  text-align: right;
}
.cell-detail-icon {
  position: absolute;
  right: 4px;
  bottom: 2px;
  font-size: 14px;
  color: #409EFF;
  cursor: pointer;
}
</style>

<style lang="scss">
/* 标签列 tooltip */
.bill-summary-tag-tooltip {
  max-width: 200px;
  white-space: normal;
  word-break: break-word;
  line-height: 1.5;
}

/* 多选第一个 tag 悬浮层：与 Element +N collapse-tags tooltip 一致（单行不换行） */
.bill-summary-collapse-first-tip {
  position: fixed;
  z-index: 5000;
  width: max-content;
  max-width: none;
  margin: 0;
  padding: 8px 10px;
  pointer-events: auto;
  transform-origin: center top;
  box-sizing: border-box;
  .bill-summary-collapse-first-tip__content {
    display: flex;
    flex-wrap: nowrap;
    gap: 3px;
    line-height: 1.5;
    max-width: none;
    .el-tag {
      margin-right: 3px;
      max-width: none;
      height: 20px;
      padding: 0 5px;
      line-height: 19px;
      white-space: nowrap;
      background-color: #303133 !important;
      border: 1px solid #909399 !important;
      color: #909399;
    }
    .el-tag.el-tag--info.is-hit {
      border-color: #909399 !important;
    }
  }
}
</style>
