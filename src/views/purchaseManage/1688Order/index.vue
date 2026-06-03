<template>
  <div class="app-container order1688-layout" :class="{ 'is-sidebar-collapsed': sidebarCollapsed }">
    <!-- 左侧搜索栏 -->
    <aside class="order1688-sidebar" :class="{ 'is-collapsed': sidebarCollapsed }">
      <!-- 顶部工具条：重置 / 刷新 / 筛选 -->
      <div class="sidebar-toolbar">
        <span class="tool-btn" @click="resetQuery">
          <i class="el-icon-refresh-left"></i> 重置
        </span>
        <el-button class="toolbtn-bg" @click="handleQuery" size="mini" type="primary" icon="el-icon-search">查询</el-button>
        <span class="tool-btn tool-btn-filter" @click="toggleSidebar">
<!--          <i class="el-icon-s-operation"></i> -->
          收起
          <i class="el-icon-arrow-left el-icon--right"></i>
        </span>
      </div>
      <el-scrollbar class="sidebar-scroll" :native="false">
      <!-- 搜索条件表单 -->
      <el-form
        :model="queryParams"
        ref="queryForm"
        class="sidebar-form"
        size="small"
      >
      <!-- 1688订单号（纯输入） -->
      <el-form-item>
        <div class="field-shell">
          <el-input
            v-model.trim="queryParams.orderNo"
            placeholder="回车批量搜索"
            clearable
            size="small"
            class="field-input"
            @keyup.enter.native="mulHandleQuery(queryParams.orderNo,'orderNo')"
          />
          <span class="field-tag is-static" title="1688订单号">1688订单号</span>
        </div>
      </el-form-item>
      <!-- 采购单号（纯输入） -->
      <el-form-item>
        <div class="field-shell">
          <el-input
            v-model.trim="queryParams.purchase1688OrderCode"
            placeholder="回车批量搜索"
            clearable
            size="small"
            class="field-input"
            @keyup.enter.native="mulHandleQuery(queryParams.purchase1688OrderCode,'purchase1688OrderCode')"
          />
          <span class="field-tag is-static" title="采购单号">采购单号</span>
        </div>
      </el-form-item>
      <!-- 供应商名称（含 外部交易号 / 卖家账号）：右侧 dropdown 选类型 -->
      <el-form-item>
        <div class="field-shell">
          <el-input
            v-model.trim="queryParams.orderNumber"
            placeholder="回车批量搜索"
            clearable
            size="small"
            class="field-input"
            @keyup.enter.native="mulHandleQuery(queryParams.orderNumber,'orderNumber')"
          />
          <el-dropdown
            class="field-tag"
            trigger="click"
            @command="cmd => handleTagCommand(cmd, 'orderNumberType', selectNumTypes)"
          >
            <span class="field-tag-inner">
              <span class="label-text" :title="getTagLabel('orderNumberType', selectNumTypes)">{{ getTagLabel('orderNumberType', selectNumTypes) }}</span>
              <i class="el-icon-arrow-down"></i>
            </span>
            <el-dropdown-menu slot="dropdown">
              <el-dropdown-item
                v-for="(item, index) in selectNumTypes"
                :key="'num_' + item.command + '_' + index"
                :command="item.command"
              >{{ item.label }}</el-dropdown-item>
            </el-dropdown-menu>
          </el-dropdown>
        </div>
      </el-form-item>
      <!-- 店铺名称（独立） -->
      <el-form-item>
        <div class="field-shell">
          <el-input
            v-model.trim="queryParams.shopName"
            placeholder="回车批量搜索"
            clearable
            size="small"
            class="field-input"
            @keyup.enter.native="mulHandleQuery(queryParams.shopName,'shopName')"
          />
          <span class="field-tag is-static" title="店铺名称">店铺名称</span>
        </div>
      </el-form-item>
      <!-- SKU/款号（右侧 dropdown 切换 SKU/款号） -->
      <!-- SKU / 款号（参考订单利润率样式：第一行类型选择，第二行输入；精确/模糊放入下拉） -->
      <el-form-item>
        <div class="field-shell field-shell-type">
          <el-dropdown
            class="field-tag field-tag-block"
            trigger="click"
            :hide-on-click="false"
            @command="cmd => handleTagCommand(cmd, 'skuSearchType', selectSkuTypes)"
          >
            <span class="field-tag-inner">
              <span class="label-text" :title="skuTagLabel">{{ skuTagLabel }}</span>
              <i class="el-icon-arrow-down"></i>
            </span>
            <el-dropdown-menu slot="dropdown" class="sku-dropdown-menu">
              <div class="el-dropdown-menu__item sku-match-line" @click.stop>
                <el-radio-group v-model="queryParams.batchMatchType" size="mini" @change="handleQuery">
                  <el-radio label="0">模糊</el-radio>
                  <el-radio label="1">精确</el-radio>
                </el-radio-group>
              </div>
              <div class="el-dropdown-menu__item--divided eldropbox"></div>
              <el-dropdown-item
                v-for="(item, index) in selectSkuTypes"
                :key="'sku_' + item.command + '_' + index"
                :command="item.command"
              >{{ item.label }}</el-dropdown-item>
            </el-dropdown-menu>
          </el-dropdown>
        </div>
        <div class="field-shell field-shell-secondary">
          <el-input
            v-model.trim="queryParams.skuKeyword"
            placeholder="回车批量搜索"
            clearable
            size="small"
            class="field-input"
            @keyup.enter.native="mulHandleQuery(queryParams.skuKeyword,'skuKeyword')"
          />
        </div>
      </el-form-item>
      <!-- 客户 -->
      <el-form-item>
        <div class="field-shell">
          <el-tooltip
            placement="top"
            :content="queryParams.cusIds"
            :disabled="!queryParams.cusIds"
            popper-class="field-multi-tooltip"
          >
            <el-autocomplete
              ref="autoCusIds"
              v-model.trim="queryParams.cusIds"
              placeholder="回车批量查询"
              clearable
              size="small"
              class="field-input"
              popper-class="elinput-popper-class"
              :fetch-suggestions="(q, cb) => querySuggestion(q, cb, 'cusIds')"
              @focus="multiAutoSnapshot.cusIds = queryParams.cusIds || ''"
              @select="item => handleSuggestionSelect(item, 'cusIds')"
              @keyup.enter.native="handleAutocompleteEnter('autoCusIds', queryParams.cusIds, 'cusIds', $event)"
            >
              <template slot-scope="{ item }">
                <div class="suggestion-item" :class="{ 'is-selected': isFieldValueSelected('cusIds', item.value) }">
                  <span class="suggestion-label">{{ item.label }}</span>
                  <i v-if="isFieldValueSelected('cusIds', item.value)" class="el-icon-check"></i>
                </div>
              </template>
            </el-autocomplete>
          </el-tooltip>
          <span class="field-tag is-static" title="客户代码">客户代码</span>
        </div>
      </el-form-item>
      <!-- 订单利润率 / SKU利润率 范围（右侧 dropdown 切换） -->
      <el-form-item>
        <!-- 第一行：利润率类型选择 -->
        <div class="field-shell field-shell-type">
          <el-dropdown
            class="field-tag field-tag-block"
            trigger="click"
            @command="cmd => handleTagCommand(cmd, 'profitRateType', selectProfitRateTypes)"
          >
            <span class="field-tag-inner">
              <span class="label-text" :title="getTagLabel('profitRateType', selectProfitRateTypes)">{{ getTagLabel('profitRateType', selectProfitRateTypes) }}</span>
              <i class="el-icon-arrow-down"></i>
            </span>
            <el-dropdown-menu slot="dropdown">
              <el-dropdown-item
                v-for="(item, index) in selectProfitRateTypes"
                :key="'profit_' + item.command + '_' + index"
                :command="item.command"
              >{{ item.label }}</el-dropdown-item>
            </el-dropdown-menu>
          </el-dropdown>
        </div>
        <!-- 第二行：最小 ~ 最大 -->
        <div class="field-range-row field-shell-secondary">
          <div class="field-shell field-shell-half">
            <el-input
              v-model.trim="queryParams.profitRateMin"
              placeholder="大于等于"
              clearable
              size="small"
              class="field-input"
              @keyup.enter.native="handleQuery"
              @blur="handleQuery"
            >
              <template slot="append">%</template>
            </el-input>
          </div>
          <div class="field-shell field-shell-half">
            <el-input
              v-model.trim="queryParams.profitRateMax"
              placeholder="小于等于"
              clearable
              size="small"
              class="field-input"
              @keyup.enter.native="handleQuery"
              @blur="handleQuery"
            >
              <template slot="append">%</template>
            </el-input>
          </div>
        </div>
      </el-form-item>
      <!-- 时间（下单 / 付款） -->
      <el-form-item>
        <!-- 第一行：时间类型选择 -->
        <div class="field-shell field-shell-type">
          <el-dropdown
            class="field-tag field-tag-block"
            trigger="click"
            @command="cmd => handleTagCommand(cmd, 'dateType', selectTimeTypes)"
          >
            <span class="field-tag-inner">
              <span class="label-text" :title="getTagLabel('dateType', selectTimeTypes)">{{ getTagLabel('dateType', selectTimeTypes) }}</span>
              <i class="el-icon-arrow-down"></i>
            </span>
            <el-dropdown-menu slot="dropdown">
              <el-dropdown-item
                v-for="(item, index) in selectTimeTypes"
                :key="'time_' + item.command + '_' + index"
                :command="item.command"
              >{{ item.label }}</el-dropdown-item>
            </el-dropdown-menu>
          </el-dropdown>
        </div>
        <!-- 第二行：开始时间 -->
        <div class="field-shell field-shell-secondary">
          <el-date-picker
            v-model="queryParams.startDate"
            size="small"
            placeholder="开始时间"
            value-format="yyyy-MM-dd"
            type="date"
            class="field-input field-input-full field-input-date"
            :picker-options="startPickerOptions"
            @change="handleQuery"
          ></el-date-picker>
        </div>
        <!-- 第三行：结束时间 -->
        <div class="field-shell field-shell-secondary">
          <el-date-picker
            v-model="queryParams.endDate"
            size="small"
            placeholder="结束时间"
            value-format="yyyy-MM-dd"
            type="date"
            class="field-input field-input-full field-input-date"
            :picker-options="endPickerOptions"
            @change="handleQuery"
          ></el-date-picker>
        </div>
      </el-form-item>
      <!-- 采购员 -->
      <el-form-item v-if="isSeniorFlg">
        <div class="field-shell">
          <el-tooltip
            placement="top"
            :content="queryParams.userIds"
            :disabled="!queryParams.userIds"
            popper-class="field-multi-tooltip"
          >
            <el-autocomplete
              ref="autoUserIds"
              v-model.trim="queryParams.userIds"
              placeholder="回车批量查询"
              clearable
              size="small"
              class="field-input"
              popper-class="elinput-popper-class"
              :fetch-suggestions="(q, cb) => querySuggestion(q, cb, 'userIds')"
              @focus="multiAutoSnapshot.userIds = queryParams.userIds || ''"
              @select="item => handleSuggestionSelect(item, 'userIds')"
              @keyup.enter.native="handleAutocompleteEnter('autoUserIds', queryParams.userIds, 'userIds', $event)"
            >
              <template slot-scope="{ item }">
                <div class="suggestion-item" :class="{ 'is-selected': isFieldValueSelected('userIds', item.value) }">
                  <span class="suggestion-label">{{ item.label }}</span>
                  <i v-if="isFieldValueSelected('userIds', item.value)" class="el-icon-check"></i>
                </div>
              </template>
            </el-autocomplete>
          </el-tooltip>
          <span class="field-tag is-static" title="采购员">采购员</span>
        </div>
      </el-form-item>
      <!-- 备注（右侧 dropdown 切换 1688备注/内部备注） -->
      <el-form-item v-if="isSeniorFlg">
        <div class="field-shell">
          <el-input
            v-model.trim="queryParams.remark"
            placeholder="请输入"
            clearable
            size="small"
            class="field-input"
            @keyup.enter.native="handleQuery"
          />
          <el-dropdown
            class="field-tag"
            trigger="click"
            @command="cmd => handleTagCommand(cmd, 'remarkType', selectRemarkTypes)"
          >
            <span class="field-tag-inner">
              <span class="label-text" :title="getTagLabel('remarkType', selectRemarkTypes)">{{ getTagLabel('remarkType', selectRemarkTypes) }}</span>
              <i class="el-icon-arrow-down"></i>
            </span>
            <el-dropdown-menu slot="dropdown">
              <el-dropdown-item
                v-for="(item, index) in selectRemarkTypes"
                :key="'remark_' + item.command + '_' + index"
                :command="item.command"
              >{{ item.label }}</el-dropdown-item>
            </el-dropdown-menu>
          </el-dropdown>
        </div>
      </el-form-item>
      <!-- 物流状态 -->
      <el-form-item v-if="isSeniorFlg">
        <div class="field-shell">
          <el-select
            v-model="queryParams.logisticsStatus"
            placeholder="请选择"
            clearable
            size="small"
            class="field-input field-inp-placeholder"
            @change="handleQuery"
          >
            <el-option
              v-for="item in logisticsStatusOptions"
              :key="item.dictValue"
              :label="item.dictLabel"
              :value="item.dictValue"
            />
          </el-select>
          <span class="field-tag is-static" title="物流状态">物流状态</span>
        </div>
      </el-form-item>
      <!-- 买家账号 -->
      <el-form-item v-if="isSeniorFlg">
        <div class="field-shell">
          <el-tooltip
            placement="top"
            :content="queryParams.buyerLoginIds"
            :disabled="!queryParams.buyerLoginIds"
            popper-class="field-multi-tooltip"
          >
            <el-autocomplete
              ref="autoBuyerLoginIds"
              v-model.trim="queryParams.buyerLoginIds"
              placeholder="回车批量查询"
              clearable
              size="small"
              class="field-input"
              popper-class="elinput-popper-class"
              :fetch-suggestions="(q, cb) => querySuggestion(q, cb, 'buyerLoginIds')"
              @focus="multiAutoSnapshot.buyerLoginIds = queryParams.buyerLoginIds || ''"
              @select="item => handleSuggestionSelect(item, 'buyerLoginIds')"
              @keyup.enter.native="handleAutocompleteEnter('autoBuyerLoginIds', queryParams.buyerLoginIds, 'buyerLoginIds', $event)"
            >
              <template slot-scope="{ item }">
                <div class="suggestion-item" :class="{ 'is-selected': isFieldValueSelected('buyerLoginIds', item.value) }">
                  <span class="suggestion-label">{{ item.label }}</span>
                  <i v-if="isFieldValueSelected('buyerLoginIds', item.value)" class="el-icon-check"></i>
                </div>
              </template>
            </el-autocomplete>
          </el-tooltip>
          <span class="field-tag is-static" title="买家账号">买家账号</span>
        </div>
      </el-form-item>
      <!-- 搜索按钮 -->
<!--      <el-form-item class="search-btn-item">-->
<!--        <el-button-->
<!--          type="primary"-->
<!--          size="small"-->
<!--          round-->
<!--          class="sidebar-search-btn"-->
<!--          @click="handleQuery"-->
<!--          >搜索</el-button-->
<!--        >-->
<!--      </el-form-item>-->
    </el-form>
    <!-- 订单状态（仅在右侧 tabs 选择"全部"时显示；多选，独立筛选字段 statusList） -->
    <div class="sidebar-status" v-show="queryParams.status === 'all'">
      <div class="sidebar-status-title">订单状态</div>
      <el-checkbox-group
        v-model="queryParams.statusList"
        class="sidebar-status-list"
        @change="handleStatusChange"
      >
        <el-checkbox
          v-for="tab in statusTabs"
          :key="tab.dictValue"
          :label="tab.dictValue"
        >{{ tab.dictLabel }}</el-checkbox>
      </el-checkbox-group>
    </div>
    </el-scrollbar>
    </aside>
    <!-- 折叠态下的展开按钮 -->
    <div
      v-show="sidebarCollapsed"
      class="sidebar-expand-btn"
      @click="toggleSidebar"
    >
      <i class="el-icon-s-operation"></i>
      <span>展开</span>
      <i class="el-icon-arrow-right"></i>
    </div>
    <!-- 右侧主区 -->
    <main class="order1688-main">
      <!-- 顶部功能按钮区 -->
      <div class="main-toolbar">
        <el-button
          v-show="queryParams.status == '2'"
          class="toolbar-btn"
          icon="el-icon-bell"
          v-hasPermi="['purchase:1688Order:mulUrge']"
          @click="mulUrge"
          >批量催卖家发货</el-button
        >
        <el-button
          class="toolbar-btn"
          icon="el-icon-download"
          :loading="exportLoading"
          :disabled="exportLoading"
          v-hasPermi="['purchase:1688Order:export']"
          @click="exportOrder1688"
          >导出</el-button
        >
        <el-button
          class="toolbar-btn"
          icon="el-icon-upload2"
          size="mini"
          type="primary"
          plain
          @click="openImportReconDialog"
          v-hasPermi="['purchase:1688Order:importRecon']"
        >导入万里汇账单</el-button>
      </div>
      <!-- 订单状态 tabs（独立字段 queryParams.status，与左侧 statusList 解耦） -->
      <div class="main-status-tabs">
        <el-tabs
          v-model="queryParams.status"
          @tab-click="handleStatusTabClick"
        >
          <el-tab-pane label="全部" name="all" />
          <el-tab-pane
            v-for="tab in statusTabs"
            :key="tab.dictValue"
            :label="tab.dictLabel"
            :name="tab.dictValue"
          />
        </el-tabs>
      </div>
      <div class="main-table-container">
    <!-- 表格 -->
    <el-table
      ref="mainTableRef"
      :data="tableData"
      style="width: 100%"
      v-loading="loading"
      :height="tableHeight"
      class="tableClass main-table"
      border
      @selection-change="handleSelectionChange"
      :header-cell-style="setTableHeadStyle"
    >
      <el-table-column type="selection" width="55" fixed="left" align="center">
      </el-table-column>
      <el-table-column
        prop=""
        label="采购订单号"
        align="center"
        width="200"
      >
        <template slot-scope="scope">
          <div>
            <el-link
              @click="to1688(scope.row.orderNo)"
              style="color: #409eff"
              >{{ scope.row.orderNo }}</el-link
            >
          </div>
          <div style="display:flex;align-items:center;justify-content:center;gap:4px;">
            <span v-if="scope.row.sourceTypePlatformDesc" style="color:#606266;font-size:12px;">{{ scope.row.sourceTypePlatformDesc }}</span>
            <el-button type="text" size="small" @click="toOrdrDetail(scope.row)" v-hasPermi="['purchase:1688Order:detail']">详情</el-button>
          </div>
          <div v-if="scope.row.autoReconDesc" :style="getReconColor(scope.row.autoReconDesc)">{{ scope.row.autoReconDesc }}</div>        </template>
      </el-table-column>
      <el-table-column
        prop=""
        label="采购订单状态"
        align="center"
        width="110"
        show-overflow-tooltip
      >
        <template slot-scope="scope">
          <div>
          <span :style="{ color: getStatusColor(scope.row.status) }">
            {{ getStatusLabel(scope.row.status) }}
          </span>
          </div>
          <div v-if="scope.row.wanliHuiRefundStatus" style="white-space: pre-line;font-size:12px;color:#E6A23C;margin-top: 4px;">{{ scope.row.wanliHuiRefundStatus }}</div>        </template>
      </el-table-column>
      <el-table-column
        prop="shopName"
        label="店铺名称"
        align="center"
        width="180"
      >
      <template slot-scope="scope">
        <el-tooltip :content="scope.row.shopName" placement="top">
          <div class="truncate-text">{{ scope.row.shopName }}</div>
        </el-tooltip>
      </template>
      </el-table-column>
      <el-table-column
        prop="cusCode"
        label="客户"
        align="center"
        width="120"
        show-overflow-tooltip
      />
      <el-table-column
        prop="purchase1688OrderCode"
        label="关联采购单号"
        align="center"
        width="160"
      >
        <template slot-scope="scope">
          <el-tooltip
            :content="scope.row.purchase1688OrderCode"
            placement="top"
            :disabled="!scope.row.purchase1688OrderCode"
          >
            <el-link
              class="cell-link-ellipsis"
              @click="toPurchase1688Order(scope.row.purchase1688OrderCode)"
              style="color: #409eff"
              v-hasPermi="['purchase:1688Order:associatedPurNo']"
              >{{ scope.row.purchase1688OrderCode }}</el-link
            >
          </el-tooltip>
        </template>
      </el-table-column>
      <!-- 订单利润率 -->
<!--      <el-table-column-->
<!--        prop="orderProfitRate"-->
<!--        label="订单利润率"-->
<!--        align="center"-->
<!--        width="110"-->
<!--        show-overflow-tooltip-->
<!--      >-->
<!--        <template slot-scope="scope">-->
<!--          <span :style="getProfitRateStyle(scope.row)">-->
<!--            {{ formatOrderProfitRate(scope.row) }}-->
<!--          </span>-->
<!--        </template>-->
<!--      </el-table-column>-->

      <el-table-column
        prop="itemTotalQty"
        label="下单总数量"
        align="center"
        width="140"
        show-overflow-tooltip
      />
      <el-table-column
        prop="sumProductPayment"
        label="下单产品总金额"
        align="center"
        width="140"
        show-overflow-tooltip
      />
      <el-table-column
        prop="shippingFee"
        label="运费"
        align="center"
        width="120"
        show-overflow-tooltip
      />
      <el-table-column
        prop="otherFeesOrDiscounts"
        label="其他费用或者折扣"
        align="center"
        width="130"
        show-overflow-tooltip
      />
      <el-table-column
        prop="totalAmount"
        label="采购应付总金额"
        align="center"
        width="120"
        show-overflow-tooltip
      />
      <el-table-column
        prop="refundPayment"
        label="退款金额"
        align="center"
        width="120"
        show-overflow-tooltip
      />
      <el-table-column
        prop="payTotalAmount"
        label="支付总金额"
        align="center"
        width="120"
        show-overflow-tooltip
      />
      <el-table-column
        prop=""
        label="支付手续费"
        align="center"
        width="150"
      >
        <template slot-scope="scope">
          <span>{{ getPayFeeTotal(scope.row) }}</span>
          <el-popover
            v-if="scope.row.payWfFeeAmount || scope.row.payPlatformFeeAmount"
            placement="top"
            trigger="click"
            width="220"
          >
            <div>
              <div>万里汇服务费：{{ scope.row.payWfFeeAmount || 0 }}</div>
              <div>跨境宝服务费：{{ scope.row.payPlatformFeeAmount || 0 }}</div>
            </div>
            <el-button slot="reference" type="text" size="mini" style="margin-left:4px">明细</el-button>
          </el-popover>
        </template>
      </el-table-column>
      <el-table-column
        prop="payRefundAmount"
        label="支付退款金额"
        align="center"
        width="130"
        show-overflow-tooltip
      />
      <el-table-column
        prop=""
        label="支付退款手续费"
        align="center"
        width="150"
      >
        <template slot-scope="scope">
          <span>{{ getPayRefundFeeTotal(scope.row) }}</span>
          <el-popover
            v-if="scope.row.payRefundWfFeeAmount || scope.row.payRefundPlatformFeeAmount"
            placement="top"
            trigger="click"
            width="220"
          >
            <div>
              <div>万里汇服务费：{{ scope.row.payRefundWfFeeAmount || 0 }}</div>
              <div>跨境宝服务费：{{ scope.row.payRefundPlatformFeeAmount || 0 }}</div>
            </div>
            <el-button slot="reference" type="text" size="mini" style="margin-left:4px">明细</el-button>
          </el-popover>
        </template>
      </el-table-column>

      <el-table-column
        prop="alipayTradeId"
        label="外部支付交易ID"
        align="center"
        width="160"
        show-overflow-tooltip
      />
      <el-table-column
        prop=""
        label="物流信息"
        width="180"
        header-align="center"
        align="left"
      >
        <template slot-scope="scope">
          <div>{{ scope.row.logisticsTraceTime }}</div>
          <el-tooltip :content="scope.row.logisticsRemark" placement="top">
            <div class="logistics-remark">{{ scope.row.logisticsRemark }}</div>
          </el-tooltip>
          <div :style="{ textAlign: scope.row.logisticsTraceTime ? 'center' : 'center' }">
            <el-button
              type="text"
              size="mini"
              @click="showLogistics(scope.row)"
              v-hasPermi="['purchase:1688Order:morelogisticsInfo']"
              >更多</el-button
            >
          </div>

        </template>
      </el-table-column>
      <el-table-column
        prop="buyerLoginId"
        label="买家账号"
        align="center"
        width="160"
        show-overflow-tooltip
      />
      <el-table-column
        prop="sellerLoginId"
        label="卖家账号"
        align="center"
        width="160"
        show-overflow-tooltip
      />
      <el-table-column
        prop="remark"
        label="平台备注"
        align="center"
        width="120"
        show-overflow-tooltip
      />
      <el-table-column
        prop="purchaseRemark"
        label="内部备注"
        align="center"
        width="120"
        show-overflow-tooltip
      />
      <el-table-column
        prop="buyer"
        label="采购员"
        align="center"
        width="120"
        show-overflow-tooltip
      />
      <el-table-column
        prop="purchaseTime"
        label="下单时间"
        align="center"
        width="180"
        show-overflow-tooltip
      />
      <el-table-column
        prop="payTime"
        label="付款时间"
        align="center"
        width="180"
        show-overflow-tooltip
      />
      <el-table-column
        prop="allDeliveredTime"
        label="发货时间"
        align="center"
        width="180"
        show-overflow-tooltip
      />
      <el-table-column
        prop=""
        label="对账信息"
        align="center"
        width="180"
      >
        <template slot-scope="scope">
          <div v-if="scope.row.reconciler || scope.row.gmtRecon">
            <div>{{ scope.row.reconciler }}</div>
            <div>{{ scope.row.gmtRecon }}</div>
          </div>
        </template>
      </el-table-column>
    </el-table>
    <!-- 分页 -->
    <div class="main-pagination">
      <pagination
        :total="total"
        :page.sync="queryParams.current"
        :page-sizes="pageSizes"
        :limit.sync="queryParams.size"
        @pagination="getList"
      />
    </div>
      </div>

    </main>
    <!-- 批量查询 -->
    <MulSearchDialog
      mulTitle="批量查询"
      :show.sync="mulSearchDialogData.show"
      labelText="请输入对应查询内容"
      tipText="提示：每行一个查询内容,换行输入或者逗号分隔多个内容"
      :placeholdMsg="placeholdMsgInfo"
      @save="saveMulSearch"
      class="mulsearch-dialog-box"
    ></MulSearchDialog>
    <!-- 客户/采购员/买家账号 批量多选弹框 -->
    <MulSelectDialog
      :show.sync="mulSelectDialogData.show"
      :title="mulSelectDialogData.title"
      :field-name="mulSelectDialogData.fieldName"
      :options="mulSelectDialogData.options"
      :initial-value="mulSelectDialogData.initialValue"
      @confirm="onMulSelectConfirm"
    />
    <!-- 查看物流信息 -->
    <LogisticsInfoDialog
      :show.sync="logisticsInfoDialogData.show"
      :orderId="logisticsInfoDialogData.orderId"
      :orderNo="logisticsInfoDialogData.orderNo"
      :logisticsCompanyList="logisticsCompanyList"
    >
    </LogisticsInfoDialog>

    <!-- 导入万里汇账单弹窗 -->
    <el-dialog
      title="导入万里汇账单"
      :visible.sync="importReconDialog.show"
      width="560px"
      :close-on-click-modal="false"
      @close="handleImportClose"
    >
      <div style="padding: 0 10px;">
        <div style="margin-bottom: 20px; font-size: 13px; color: #606266;">
          注意：请下载指定excel模板
          <el-link type="primary" @click="downloadImportTemplate" style="font-size:13px;">《下载导入模板》</el-link>
          导入
        </div>
        <el-form label-width="80px" size="small">
          <el-form-item label="上传文件" required>
            <el-upload
              ref="importReconUpload"
              action=""
              :http-request="handleImportRecon"
              :show-file-list="true"
              accept=".xlsx,.xls"
              :file-list="importReconDialog.fileList"
              :on-change="handleFileChange"
              :auto-upload="false"
            >
              <el-button size="small" :loading="importReconDialog.uploading">上传</el-button>
            </el-upload>
          </el-form-item>
        </el-form>
        <div v-if="importReconDialog.resultShow" style="margin-top: 4px; padding: 10px 12px; border-left: 4px solid #409EFF; background: #f5f9ff; font-size: 13px; color: #303133; line-height: 1.8;">
          上传结果（成功导入：<span style="color:#67C23A; font-weight:600;">{{ importReconDialog.successNum }}</span> 条，
          失败导入：<span style="color:#F56C6C; font-weight:600;">{{ importReconDialog.failedNum }}</span> 条
          <span v-if="importReconDialog.reportURL">
            ，点击下载<a href="javascript:void(0)" @click="downloadImportReport" style="color: #409EFF; text-decoration: none; cursor: pointer; font-size: 13px;">导入报告</a>
          </span>
          ）
        </div>
      </div>
      <span slot="footer">
        <el-button size="small" @click="handleImportClose">关闭</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
// 接口
import { getCustomerList } from "@/api/system/customer";
import { getManageUsersByTypeApi } from "@/api/system/user";
import { listWareHouse } from "@/api/business/stock";
import {
  order1688PageApi,
  export1688OrderApi,
  urgeDeliveryApi,
  logisticsCompanyApi,
  getAccountListApi,
  importReconApi,
  downloadReconTemplateApi,
} from "@/api/purchaseManage/1688Order";
import {createExportTask} from '@/api/system/downloadHub'
// 组件
import MulSearchDialog from "../../billManage/billDetails/components/mulSearchDialog.vue";
import MulSelectDialog from "./components/mulSelectDialog.vue";
import LogisticsInfoDialog from "./components/logisticsInfoDialog.vue";


export default {
  name: "Order1688",
  components: {
    MulSearchDialog,
    MulSelectDialog,
    LogisticsInfoDialog,
  },
  props: {},
  data() {
    return {
      placeholdMsgInfo: '', // 批量查询提示语
      total: 0,
      loading: false,
      pageSizes: [30, 50, 100],
      queryParams: {
        current: 1,
        size: 30,
        orderNumberType: "2",
        orderNumber: "",
        dateType: "0",
        startDate: "",
        endDate: "",
        remarkType: "0",
        remark: "",
        buyerLoginIds:'', // 买家账号
        cusIds: "",
        userIds: "", // 采购员
        status: "all", // 列表状态
        logisticsStatus: "", // 物流状态
        warehouseCode: "", // 仓库
        statusList: [], // 订单状态（左侧多选，独立于顶部 tabs）
        orderNo:'', // 1688订单号
        purchase1688OrderCode: '', // 采购单号
        shopName: '', // 店铺名称（独立搜索）
        // SKU / 款号 批量搜索
        skuSearchType: '6', // 6：SKU批量搜索（默认），7：款号批量搜索
        skuKeyword: '',
        batchMatchType: '1', // 1:精确 0:模糊
        // 订单利润率 / SKU利润率 区间搜索
        profitRateType: '0', // 0：订单利润率（默认），1：SKU利润率
        profitRateMin: '',
        profitRateMax: '',
      },
      isSeniorFlg: true, // 是否展开高级搜索
      sidebarCollapsed: false, // 左侧搜索栏是否收起
      tableData: [],
      tableHeight: 600, // 表格高度
      cloneQueryParams: {},
      merchantOptions: [], // 客户列表
      warehouseOptions: [], // 仓库列表
      purchaseOptions: [], // 采购员列表
      statusTabs: [], // 列表状态
      logisticsCompanyList: [], // 物流公司列表
      multipleSelection: [], // 多选
      logisticsStatusOptions: [], // 物流状态列表
      selectNumTypes: [
        { label: "供应商名称", command: "2" },
        { label: "外部交易号", command: "3" },
        { label: "卖家账号", command: "5" },
      ],
      selectSkuTypes: [
        { label: "SKU批量搜索", command: "6" },
        { label: "款号批量搜索", command: "7" },
      ],
      selectProfitRateTypes: [
        { label: "订单利润率范围", command: "0" },
        { label: "SKU利润率范围", command: "1" },
      ],
      selectTimeTypes: [
        { label: "下单日期", command: "1" },
        { label: "付款日期", command: "0" }
      ],
      selectRemarkTypes: [
        { label: "平台备注", command: "0" },
        { label: "内部备注", command: "1" }
      ],
      labelObj: {
        orderNumberType: "供应商名称",
        skuSearchType: "SKU批量搜索",
        profitRateType: "订单利润率范围",
        dateType: "下单时间",
        remarkType: "平台备注"
      },
      mulSearchDialogData: {
        show: false,
        fieldName: '',
      },
      mulSelectDialogData: {
        show: false,
        fieldName: '',
        title: '批量选择',
        options: [],
        initialValue: '',
      },
      logisticsInfoDialogData: {
        show: false,
        orderId: "",
        orderNo: ""
      },
      startPickerOptions: {
        disabledDate: time => {
          if (!this.queryParams.endDate) {
            return false;
          }
          const endOfDay = new Date(this.queryParams.endDate);
          endOfDay.setHours(0, 0, 0, 0);
          const selectedDay = new Date(time);
          selectedDay.setHours(0, 0, 0, 0);
          return selectedDay > endOfDay;
        }
      },
      endPickerOptions: {
        disabledDate: time => {
          if (!this.queryParams.startDate) {
            return false;
          }
          const startOfDay = new Date(this.queryParams.startDate);
          startOfDay.setHours(0, 0, 0, 0);
          const selectedDay = new Date(time);
          selectedDay.setHours(0, 0, 0, 0);
          return selectedDay < startOfDay;
        }
      },
      exportLoading: false,
      buyerLoginOptions: [],
      // 多选 autocomplete 选择前的真实值快照（避免 v-model 被 @select 单值覆盖后误判）
      multiAutoSnapshot: {
        cusIds: '',
        userIds: '',
        buyerLoginIds: '',
      },
      importReconDialog: {
        show: false,
        uploading: false,
        fileList: [],
        resultShow: false,
        successNum: 0,
        failedNum: 0,
        reportURL: '',
      },
    };
  },
  // mounted() {
  //   this.getMerchantList();
  //   this.getPurchaseList();
  //   this.getDictData();
  //   this.handleQuery();
  //   this.cloneQueryParams = this._.cloneDeep(this.queryParams);
  //   setTimeout(() => {
  //     this.getLogisticsCompanyList();
  //   },100);
  // },

  async mounted() {
    await Promise.allSettled([
      this.getMerchantList(),
      this.getPurchaseList(),
      this.getDictData(),
      this.getAccountList(),
      this.handleQuery(),
    ]);
    this.getLogisticsCompanyList();
    this.cloneQueryParams = this._.cloneDeep(this.queryParams);
    this.calculateTableHeight();
    window.onresize = () => {
      this.calculateTableHeight();
    };
  },
  computed: {
    // SKU/款号字段右侧标签显示：类型(精确/模糊)
    skuTagLabel() {
      const typeLabel = this.getTagLabel('skuSearchType', this.selectSkuTypes) || '';
      const matchLabel = this.queryParams.batchMatchType === '1' ? '精确' : '模糊';
      return typeLabel ? `${typeLabel}(${matchLabel})` : matchLabel;
    },
  },
  methods: {
    getList() {
      const params = { ...this.queryParams };
      // cusIds: 显示是 cusCode，提交需转为 id 串
      params.cusIds = this.mapNamesToIds(
        params.cusIds,
        this.merchantOptions,
        'cusCode',
        'id',
      );
      // userIds: 显示是 nickName，提交需转为 userId 串
      params.userIds = this.mapNamesToIds(
        params.userIds,
        this.purchaseOptions,
        'nickName',
        'userId',
      );
      for (const key in params) {
        if (params[key] === "" || params[key] == null) {
          delete params[key];
        }
        // statusList 为空数组时移除
        if (Array.isArray(params[key]) && params[key].length === 0) {
          delete params[key];
        }
      }
      this.loading = true;
      order1688PageApi(params).then(res => {
          this.loading = false;
          this.tableData = res.data.records;
          this.total = parseInt(res.data.total);
      });
    },
    // 将以逗号分隔的"显示名"字符串映射为对应 id 串（找不到的保留原值）
    mapNamesToIds(text, list, nameKey, idKey) {
      if (!text) return text;
      const arr = text.toString().split(/[，,]/).map(s => s.trim()).filter(Boolean);
      if (!arr.length) return '';
      const ids = arr.map(name => {
        const hit = (list || []).find(it => String(it[nameKey]) === name);
        return hit ? hit[idKey] : name;
      });
      return ids.join(',');
    },
    handleQuery() {
      this.queryParams.current = 1;
      this.getList();
    },
    resetQuery() {
      this.queryParams = this._.cloneDeep(this.cloneQueryParams);
      this.labelObj.orderNumberType = "供应商名称";
      this.labelObj.skuSearchType = "SKU批量搜索";
      this.labelObj.profitRateType = "订单利润率范围";
      this.labelObj.dateType = "下单时间";
      this.labelObj.remarkType = "平台备注";
      this.handleQuery();
    },
    // 订单利润率展示（直接使用后端返回的 orderProfitRate，不再换算）
    formatOrderProfitRate(row) {
      const rate = row.orderProfitRate;
      if (rate === null || rate === undefined || rate === '' || rate === '--') {
        return '--';
      }
      const num = Number(rate);
      if (isNaN(num)) return '--';
      return num.toFixed(2) + '%';
    },
    // 订单利润率颜色样式（负数红色标识）
    getProfitRateStyle(row) {
      const rate = row.orderProfitRate;
      if (rate === null || rate === undefined || rate === '' || rate === '--') {
        return {};
      }
      const num = Number(rate);
      if (isNaN(num)) return {};
      if (num < 0) {
        return { color: '#F56C6C', fontWeight: 600 };
      }
      return {};
    },
    // 获取客户
    getMerchantList() {
      getCustomerList().then(res => {
        this.merchantOptions = res.data;
      });
    },
    // 获取仓库
    getWarehouseList() {
      listWareHouse().then(res => {
        this.warehouseOptions = res.data;
      });
    },
    // 获取采购员
    getPurchaseList() {
      const params = {
        manType: "2"
      };
      getManageUsersByTypeApi(params).then(res => {
        this.purchaseOptions = res.data;
      });
    },
    // 获取买家账号
    getAccountList() {
      getAccountListApi().then(res => {
        this.buyerLoginOptions = res.data || [];
      });
    },
    // 字典数据
    getDictData() {
      this.getDicts("logistics_status_1688").then(res => {
        this.logisticsStatusOptions = res.data;
      });
      this.getDicts("order_status_1688").then(res => {
        this.statusTabs = res.data;
      });
    },
    // 根据字段名获取批量搜索弹框提示语
    getMulSearchPlaceholder(fieldName) {
      const map = {
        orderNo: '1688订单号',
        purchase1688OrderCode: '采购单号',
        shopName: '店铺名称',
      };
      let label = map[fieldName] || '查询内容';
      if (fieldName === 'orderNumber') {
        label = this.labelObj.orderNumberType || '供应商名称';
      } else if (fieldName === 'skuKeyword') {
        const skuLabel = this.labelObj.skuSearchType || 'SKU批量搜索';
        label = skuLabel.replace('批量搜索', '');
      }
      return `请输入${label}`;
    },
    // 批量查询
    mulHandleQuery(data, fieldName) {
      if (!data) {
        // 客户编码 / 采购员 / 买家账号 走多选弹框
        if (['cusIds', 'userIds', 'buyerLoginIds'].includes(fieldName)) {
          this.openMulSelectDialog(fieldName);
          return;
        }
        this.placeholdMsgInfo = this.getMulSearchPlaceholder(fieldName);
        this.mulSearchDialogData.fieldName = fieldName;
        this.mulSearchDialogData.show = true;
      } else {
        this.handleQuery();
      }
    },
    // 打开多选弹框（客户编码/采购员/买家账号）
    openMulSelectDialog(fieldName) {
      const titleMap = {
        cusIds: '批量选择客户编码',
        userIds: '批量选择采购员',
        buyerLoginIds: '批量选择买家账号',
      };
      let options = [];
      if (fieldName === 'cusIds') {
        options = (this.merchantOptions || []).map(it => ({
          value: it.cusCode,
          label: it.cusCode,
          id: it.id,
        }));
      } else if (fieldName === 'userIds') {
        options = (this.purchaseOptions || []).map(it => ({
          value: it.nickName,
          label: it.nickName,
          id: it.userId,
        }));
      } else if (fieldName === 'buyerLoginIds') {
        options = (this.buyerLoginOptions || []).map(it => ({
          value: it,
          label: it,
          id: it,
        }));
      }
      this.mulSelectDialogData = {
        show: true,
        fieldName,
        title: titleMap[fieldName] || '批量选择',
        options,
        initialValue: this.queryParams[fieldName] || '',
      };
    },
    // 多选弹框确定
    onMulSelectConfirm({ fieldName, value }) {
      if (fieldName) {
        this.queryParams[fieldName] = value;
        if (Object.prototype.hasOwnProperty.call(this.multiAutoSnapshot, fieldName)) {
          this.multiAutoSnapshot[fieldName] = value || '';
        }
      }
      this.handleQuery();
    },
    // el-autocomplete 回车：先强制关闭建议面板，再触发批量搜索
    handleAutocompleteEnter(refName, data, fieldName, evt) {
      const ref = this.$refs[refName];
      if (ref) {
        // 直接清空候选并隐藏 popper
        ref.suggestions = [];
        if (typeof ref.close === 'function') ref.close();
        ref.activated = false;
      }
      if (evt && evt.target && typeof evt.target.blur === 'function') {
        evt.target.blur();
      }
      this.$nextTick(() => {
        this.mulHandleQuery(data, fieldName);
      });
    },
    // 输入建议数据源
    querySuggestion(queryString, cb, fieldName) {
      const list = this.getFieldOptionList(fieldName);
      const kw = (queryString || '').toString();
      const segs = kw.split(/[，,]/).map(s => s.trim()).filter(Boolean);
      const lastSeg = kw.split(/[，,]/).pop().trim();
      // 当前值集合（已选）
      const selectedSet = new Set(segs.map(String));
      // 已选完整值列表（用于判断 lastSeg 是否仍是"已确认的选项"而非正在输入中的关键字）
      const isLastComplete = !!lastSeg && list.some(it => String(it.value) === lastSeg);
      // 聚焦或输入末尾是已完成选项（如 "A,B" 时 lastSeg=B 已是选项）时，展示全部
      const showAll = !lastSeg || isLastComplete;
      let result = showAll
        ? list.slice()
        : list.filter(it => (it.value || '').toString().toLowerCase().includes(lastSeg.toLowerCase()));
      // 已选项排前面，便于查看
      result.sort((a, b) => {
        const aSel = selectedSet.has(String(a.value)) ? 0 : 1;
        const bSel = selectedSet.has(String(b.value)) ? 0 : 1;
        return aSel - bSel;
      });
      cb(result.slice(0, 200));
    },
    // 字段对应的选项列表
    getFieldOptionList(fieldName) {
      if (fieldName === 'cusIds') {
        return (this.merchantOptions || []).map(item => ({
          value: item.cusCode,
          id: item.id,
          label: item.cusCode,
        }));
      }
      if (fieldName === 'userIds') {
        return (this.purchaseOptions || []).map(item => ({
          value: item.nickName,
          id: item.userId,
          label: item.nickName,
        }));
      }
      if (fieldName === 'buyerLoginIds') {
        return (this.buyerLoginOptions || []).map(item => ({
          value: item,
          id: item,
          label: item,
        }));
      }
      return [];
    },
    // 判断某选项是否已选中（用于建议项打勾高亮）
    isFieldValueSelected(fieldName, value) {
      const current = (this.queryParams[fieldName] || '').toString();
      if (!current) return false;
      const segs = current.split(/[，,]/).map(s => s.trim()).filter(Boolean);
      return segs.includes(String(value));
    },
    // 选中建议项：按多选切换逻辑（已选则取消，未选则追加）
    // 注意：v-model 在 @select 之前已被 @input 覆盖为单值，因此使用 multiAutoSnapshot 中保存的"选择前真实值"
    handleSuggestionSelect(item, fieldName) {
      const snapshot = (this.multiAutoSnapshot[fieldName] || '').toString();
      const segs = snapshot.split(/[，,]/).map(s => s.trim()).filter(Boolean);
      const lastSeg = segs.length ? segs[segs.length - 1] : '';
      const list = this.getFieldOptionList(fieldName);
      const pickedVal = String(item.value);
      const existIdx = segs.indexOf(pickedVal);
      if (existIdx !== -1) {
        // 已选 → 取消（切换）
        segs.splice(existIdx, 1);
      } else {
        // 若最后一段是用户正在输入的关键字（不属于完整选项），则替换它
        const isLastComplete = lastSeg && list.some(it => String(it.value) === lastSeg);
        if (lastSeg && !isLastComplete) {
          segs.pop();
        }
        segs.push(pickedVal);
      }
      const next = Array.from(new Set(segs)).join(',');
      this.queryParams[fieldName] = next;
      // 同步刷新快照，支持下拉不关闭情况下连续多选
      this.multiAutoSnapshot[fieldName] = next;
      this.handleQuery();
    },
    // 批量弹窗保存
    saveMulSearch(data) {
      const fieldName = this.mulSearchDialogData.fieldName;
      if (fieldName) {
        this.queryParams[fieldName] = data.replace(/[，\n]/g, ",");
      };
      // this.queryParams.orderNumber = data.replace(/[，\n]/g, ",");
      this.handleQuery();
      this.mulSearchDialogData.show = false;
    },
    // 下拉查询参数点击事件
    handleCommand(command, p1) {
      this.labelObj[p1] = command.label;
      this.queryParams[p1] = command.command;
    },
    // 批量支付
    mulPay() {},
    // 批量催卖家发货
    mulUrge() {
      const params = { ...this.queryParams };
      for (const key in params) {
        if (params[key] == "") {
          delete params[key];
        }
        if (Array.isArray(params[key]) && params[key].length === 0) {
          delete params[key];
        }
      }
      params.cusIds = this.mapNamesToIds(
        params.cusIds,
        this.merchantOptions,
        'cusCode',
        'id',
      );
      params.userIds = this.mapNamesToIds(
        params.userIds,
        this.purchaseOptions,
        'nickName',
        'userId',
      );
      const excludeFields = [
        "current",
        "size",
        "status",
        "orderNumberType",
        "dateType",
        "remarkType"
      ];
      const result = this.checkRequiredFields(params, excludeFields);
      if (this.multipleSelection.length == 0 && !result) {
        this.$message.warning("请选择要操作的数据");
      } else {
        this.$confirm("确认催卖家发货吗？", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning"
        }).then(() => {
          const urgeParams =
            this.multipleSelection == ""
              ? params
              : { orderIds: this.multipleSelection };
          const that = this;
          urgeDeliveryApi(urgeParams)
            .then(res => {
              this.$message.success("催卖家发货成功");
            })
            .finally(() => {});
        });
      }
    },
    // 导出
    exportOrder1688Old() {
      const params = { ...this.queryParams };
      for (const key in params) {
        if (params[key] == "") {
          delete params[key];
        }
        if (Array.isArray(params[key]) && params[key].length === 0) {
          delete params[key];
        }
      }
      const excludeFields = [
        "current",
        "size",
        "status",
        "orderNumberType",
        "dateType",
        "remarkType"
      ];
      const result = this.checkRequiredFields(params, excludeFields);
      if (this.multipleSelection.length == 0 && !result) {
        this.$message.warning("请选择要导出的数据");
      } else {
        this.exportLoading = true;
        const exportParams =
          this.multipleSelection == ""
            ? params
            : { orderIds: this.multipleSelection };
        const that = this;
        export1688OrderApi(exportParams)
          .then(res => {
            that.exportFile(res, "1688订单.xlsx", "application/vnd.ms-excel");
          })
          .finally(() => {
            that.exportLoading = false;
          });
      }
    },
    // 导出调用下载中心
    exportOrder1688() {
      const params = { ...this.queryParams };
      for (const key in params) {
        if (params[key] == "") {
          delete params[key];
        }
        if (Array.isArray(params[key]) && params[key].length === 0) {
          delete params[key];
        }
      }
      params.cusIds = this.mapNamesToIds(
        params.cusIds,
        this.merchantOptions,
        'cusCode',
        'id',
      );
      params.userIds = this.mapNamesToIds(
        params.userIds,
        this.purchaseOptions,
        'nickName',
        'userId',
      );
      const excludeFields = [
        "current",
        "size",
        "status",
        "orderNumberType",
        "dateType",
        "remarkType"
      ];
      const result = this.checkRequiredFields(params, excludeFields);
      if (this.multipleSelection.length == 0 && !result) {
        this.$message.warning("请选择要导出的数据");
      } else {
        this.exportLoading = true;
        const exportParams =
          this.multipleSelection == ""
            ? params
            : { orderIds: this.multipleSelection };
        const that = this;
        const paramsToOut = {
          // taskName: 'order_1688',
          bizCode: 'order_1688',
          requestParams: exportParams
        };
        createExportTask(paramsToOut)
          .then(res => {
            if(res.success){
              this.$message.success('导出任务创建成功,稍后可在下载中心查看');
            }else {
              this.$message.error('导出任务创建失败');
            }
          })
          .finally(() => {
            that.exportLoading = false;
          });
      }
    },
    // 列表切换（旧版 el-tabs 兼容方法，保留备用）
    handleClick(tab) {
      this.queryParams.status = tab._props.name;
      this.queryParams.statusList = [];
      this.handleQuery();
    },
    // 左侧检索条件中的订单状态（独立字段 statusList，不影响顶部 tabs）
    handleStatusChange() {
      this.handleQuery();
    },
    // 右侧顶部订单状态 tabs 切换：每次切换都清空左侧 statusList 勾选
    handleStatusTabClick() {
      this.queryParams.statusList = [];
      this.handleQuery();
    },
    // 通过 dropdown 切换右侧标签类型（供应商/SKU/利润率/时间/备注）
    handleTagCommand(command, fieldKey, options) {
      this.queryParams[fieldKey] = command;
      const item = (options || []).find(o => o.command === command);
      if (item) {
        this.labelObj[fieldKey] = item.label;
      }
      this.handleQuery();
    },
    // 获取右侧标签当前显示文本
    getTagLabel(fieldKey, options) {
      const cur = this.queryParams[fieldKey];
      const item = (options || []).find(o => o.command === cur);
      return item ? item.label : (this.labelObj[fieldKey] || '');
    },
    // 列表勾选
    handleSelectionChange(data) {
      this.multipleSelection = data.map(item => item.id);
    },
    // 1688订单跳转后台详情
    to1688(data) {
      window.open(
        `https://air.1688.com/app/ctf-page/trade-order-detail/index.html?orderId=${data}`
      );
    },
    // 跳转到1688订单详情
    toOrdrDetail(row) {
      this.$router.push({
        path: "/purchaseNew/1688OrderDetail",
        query: {
          orderNo: row.orderNo
        }
      });
    },
    // 状态映射
    getStatusLabel(status) {
      const item = this.statusTabs.find(t => t.dictValue === status);
      return item ? item.dictLabel : "未知";
    },
    // 状态映射
    getStatusColor(status) {
      const item = this.statusTabs.find(t => t.dictValue === status);
      // 根据 dictLabel 返回颜色，例如：
      const colors = {
        待付款: "#F56C6C",
        待发货: "#E6A23C",
        待收货: "#4ECDC4",
        已收货: "#409EFF",
        已完成: "#67C23A",
        已取消: "#909399",
        交易中止: "#606266",
        其他: "#606266",
        退款售后: "#E74C3C"
      };
      return colors[item?.dictLabel] || "#666";
    },
    // 对账状态颜色
    getReconColor(autoReconDesc) {
      const baseStyle = 'font-size:12px;';
      if (autoReconDesc.includes('对账异常')) {
        return baseStyle + 'color:#F56C6C;';  // 红色
      } else if (autoReconDesc.includes('已对账')) {
        return baseStyle + 'color:#67C23A;';  // 绿色
      } else if (autoReconDesc.includes('未对账')) {
        return baseStyle + 'color:#909399;';  // 灰色
      }
      return baseStyle;  // 默认
    },
    // 跳转到采购管理
    toPurchase1688Order(data) {
      // console.log(data, "等做完采购单管理再跳");
      this.$router.push({
        path: '/purchaseNew/procurementManagement',
        query: {
          purchaseOrderNo: data,
        }
      });
    },
    // 查看物流信息
    showLogistics(data) {
      this.logisticsInfoDialogData.show = true;
      this.logisticsInfoDialogData.orderId = data.id;
      this.logisticsInfoDialogData.orderNo = data.orderNo;
    },
    // 获取公司下拉列表
    getLogisticsCompanyList() {
      logisticsCompanyApi().then(res=>{
        this.logisticsCompanyList = res.data;
      });
    },
    // 高级检索按钮展开/收起
    handleToggleSenior() {
      this.isSeniorFlg = !this.isSeniorFlg;
      this.calculateTableHeight();
    },
    // 左侧搜索栏 展开/收起
    toggleSidebar() {
      this.sidebarCollapsed = !this.sidebarCollapsed;
      // 等过渡动画结束后再重新计算表格高度
      setTimeout(() => {
        this.calculateTableHeight && this.calculateTableHeight();
      }, 320);
    },
    // 自动计算表格高度（顶部多了订单状态 tabs，需要再扣除其高度）
    calculateTableHeight(){
      this.$nextTick(() => {
        this.tableHeight = `calc(100vh - 260px)`;
        if (this.$refs.mainTableRef) {
          this.$refs.mainTableRef.doLayout();
        }
      });
    },
    // 表格头部样式
    setTableHeadStyle({row, column, rowIndex, columnIndex}) {

      // 表头第一个单元格 和最后一个单元格分别增加圆角
      if (columnIndex === 0) {
        return {
          borderTopLeftRadius: '20px',
          borderColor: '#E4E4E4'
        }
      }

      let lastColumnIndex = this.$refs.mainTableRef.columns.length - 1;

      if (columnIndex === lastColumnIndex) {
        return {
          borderTopRightRadius: '20px',
          borderColor: '#E4E4E4'
         }
      }
      return {
        borderColor: '#E4E4E4'
      }

    },

    // 支付手续费合计（万里汇服务费 + 跨境宝服务费）
    getPayFeeTotal(row) {
      const a = parseFloat(row.payWfFeeAmount) || 0;
      const b = parseFloat(row.payPlatformFeeAmount) || 0;
      const total = a + b;
      return total ? total.toFixed(2) : '';
    },
    // 支付退款手续费合计（万里汇服务费 + 跨境宝服务费）
    getPayRefundFeeTotal(row) {
      const a = parseFloat(row.payRefundWfFeeAmount) || 0;
      const b = parseFloat(row.payRefundPlatformFeeAmount) || 0;
      const total = a + b;
      return total ? total.toFixed(2) : '';
    },
    // 打开导入万里汇账单弹窗
    openImportReconDialog() {
      this.importReconDialog.show = true;
      this.importReconDialog.resultShow = false;
      this.importReconDialog.fileList = [];
      this.importReconDialog.successNum = 0;
      this.importReconDialog.failedNum = 0;
      this.importReconDialog.reportURL = '';
    },
    // 上传万里汇账单
    handleImportRecon(options) {
      const formData = new FormData();
      formData.append('file', options.file);
      this.importReconDialog.uploading = true;
      importReconApi(formData)
        .then(res => {
          if (res.success) {
            this.importReconDialog.successNum = res.data.successNum || 0;
            this.importReconDialog.failedNum = res.data.failedNum || 0;
            this.importReconDialog.reportURL = res.data.reportURL || '';
            this.importReconDialog.resultShow = true;
            this.getList();
          } else {
            this.$message.error(res.msg || '导入失败');
          }
        })
        .catch(() => {
          this.$message.error('导入失败，请检查文件格式');
        })
        .finally(() => {
          this.importReconDialog.uploading = false;
        });
    },
    // 文件选择变化时处理（实现替换上传）
    handleFileChange(file, fileList) {
      // 只保留最新选择的文件，实现替换效果
      this.importReconDialog.fileList = fileList.slice(-1);
      // 自动触发上传
      if (file.raw) {
        this.handleImportRecon({ file: file.raw });
      }
    },
    // 下载导入报告（直接下载，不打开新窗口）
    downloadImportReport() {
      if (!this.importReconDialog.reportURL) {
        this.$message.warning('没有可下载的报告');
        return;
      }
      // 创建临时链接触发下载
      const link = document.createElement('a');
      link.href = this.importReconDialog.reportURL;
      link.download = '导入报告.xlsx';
      link.style.display = 'none';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    },
    // 关闭导入弹窗
    handleImportClose() {
      this.importReconDialog.show = false;
      this.importReconDialog.fileList = [];
      this.importReconDialog.resultShow = false;
      if (this.$refs.importReconUpload) {
        this.$refs.importReconUpload.clearFiles();
      }
    },
    // 下载万里汇账单导入模板
    downloadImportTemplate() {
      downloadReconTemplateApi().then(res => {
        const blob = new Blob([res], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = '万里汇账单导入模板.xlsx';
        a.click();
        window.URL.revokeObjectURL(url);
      }).catch(() => {
        this.$message.error('模板下载失败');
      });
    },
  }
};
</script>

<style lang="scss" scoped>
.main-table-container {
  box-sizing: border-box;
  padding: 12px 10px;
}
.el-dropdown-link {
  cursor: pointer;
  font-size: 14px;
  color: #606266;
  font-weight: 700;
  display: inline-block;
  text-align: right;
}

.logistics-remark {
  max-height: 48px;
  line-height: 16px;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}
.truncate-text {
  max-height: 48px;
  line-height: 16px;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

/* el-link 单行文本超出显示省略号 */
.cell-link-ellipsis {
  max-width: 100%;
  display: inline-block;
  vertical-align: middle;

  ::v-deep .el-link--inner {
    display: inline-block;
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}

/* ============ 左右两栏布局 ============ */
.order1688-layout {
  display: flex;
  align-items: stretch;
  padding: 0 !important;
  height: calc(100vh - 84px);
  background: #f5f7fa;
  overflow: hidden;
}

/* 左侧搜索 + 状态 */
.order1688-sidebar {
  width: 220px;
  min-width: 220px;
  background: #fff;
  border-right: 1px solid #ebeef5;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  padding: 0;
  transition: width 0.3s ease, min-width 0.3s ease, opacity 0.3s ease, border-right-color 0.3s ease;

  .sidebar-scroll {
    flex: 1 1 auto;
    min-height: 0;
    width: 100%;

    ::v-deep .el-scrollbar__wrap {
      overflow-x: hidden;
    }

    ::v-deep .el-scrollbar__view {
      display: flex;
      flex-direction: column;
    }
  }

  &.is-collapsed {
    width: 28px !important;
    min-width: 28px !important;
    overflow: hidden;

    > * {
      visibility: hidden;
      opacity: 0;
      transition: opacity 0.2s ease;
    }
  }
}

/* 折叠态展开按钮 */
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
  background: #E2F1FF;
  color: #188FFE;
  border-radius: 0 6px 6px 0;
  cursor: pointer;
  user-select: none;
  font-size: 12px;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.08);
  transition: background 0.2s ease, color 0.2s ease;

  &:hover {
    background: #188FFE;
    color: #fff;
  }

  span {
    writing-mode: vertical-rl;
    letter-spacing: 4px;
  }
}

.order1688-layout {
  position: relative;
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

  .toolbtn-bg {
    background: #188FFE;
  }
  .tool-btn {
    cursor: pointer;
    margin-right: 12px;
    user-select: none;
    display: inline-flex;
    align-items: center;
    gap: 2px;

    &:hover {
      color: #409eff;
    }

    i {
      margin-right: 2px;
    }
  }

  .tool-btn-filter {
    margin-left: auto;
    margin-right: 0;
  }
}

.sidebar-form {
  padding: 10px 10px 4px;
  flex: 0 0 auto;

  ::v-deep .el-form-item {
    display: block;
    margin-bottom: 10px !important;
    margin-right: 0;
  }

  ::v-deep .el-form-item__content {
    line-height: 1;
    width: 100%;
  }

  ::v-deep .el-input,
  ::v-deep .el-select {
    width: 100%;
  }

  /* ========= 字段外壳：左输入 + 右标签 ========= */
  .field-shell {
    display: flex;
    align-items: center;
    background: #fff;
    border: 1px solid #dcdfe6;
    border-radius: 6px;
    height: 36px;
    padding: 2px 4px 2px 2px;
    transition: border-color 0.18s ease;

    &:hover,
    &:focus-within {
      border-color: #188FFE;
    }
    .field-input-date {
      ::v-deep .el-input__inner {
        padding-left: 28px !important;
      }
    }
    ::v-deep .el-input {
        &:has(.el-input__suffix:hover) .el-input__inner {
          padding-right: 22px !important;
        }
      }
    .field-input {
      flex: 1;
      min-width: 0;

      ::v-deep .el-input__inner {
        border: none !important;
        background: transparent !important;
        height: 30px;
        line-height: 30px;
        padding-left: 8px;
        padding-right: 6px;
        box-shadow: none !important;
        &:hover {
          padding-right: 22px;
        }
      }
      ::v-deep .el-input__suffix {
        right: 2px;
      }

      ::v-deep .el-input-group__append {
        background: transparent;
        border: none;
        padding: 0 6px;
        color: #909399;
      }
      /* 多选 select 标签溢出处理 */
      ::v-deep .el-select__tags {
        background: transparent;
        max-width: calc(100% - 24px) !important;
      }
    }
    .field-inp-placeholder {
      ::v-deep .el-input__inner {
         padding-right: 22px;
      }

    }

    /* 右侧标签：统一宽度，蓝底圆角，可作静态文字或下拉触发器 */
    .field-tag {
      flex: 0 0 80px;
      width: 80px;
      height: 28px;
      line-height: 28px;
      padding: 0 8px;
      border-radius: 5px;
      background: #E2F1FF;
      color: #188FFE;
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

      &.is-static {
        cursor: default;
        display: inline-block;
        text-align: left;
      }

      .field-tag-inner {
        display: inline-flex;
        align-items: center;
        justify-content: flex-start;
        width: 100%;
        min-width: 0;
        overflow: hidden;

        > span,
        > .label-text {
          flex: 1;
          min-width: 0;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        i {
          margin-left: 2px;
          font-size: 12px;
        }
      }
    }
  }

  /* 区间行：内含 [输入1] ~ [输入2]，外层右侧仍是 field-tag */
  .field-shell-range {
    height: auto;
    padding: 4px;

    .range-inputs {
      flex: 1;
      display: flex;
      align-items: center;
      gap: 4px;
      min-width: 0;

      .el-input {
        flex: 1;
        min-width: 0;
      }
      .range-sep {
        color: #909399;
        flex: 0 0 auto;
      }
    }
  }

  /* 第二行（结束时间）紧贴上一项 */
  .field-shell-secondary {
    margin-top: 6px;
  }

  /* 仅放置类型选择 dropdown 的整行外壳 */
  .field-shell-type {
    padding: 2px;

    .field-tag.field-tag-block {
      flex: 1 1 auto;
      width: 100%;
      margin-left: 0;
      justify-content: space-between;
    }
  }

  /* 左右两栏区间行（最小/最大） */
  .field-range-row {
    display: flex;
    align-items: center;
    gap: 6px;

    .field-shell-half {
      flex: 1 1 0;
      min-width: 0;
    }
  }

  /* 子辅助行（精确/模糊 等） */
  .sub-radio-line {
    margin-bottom: 10px;
    padding-left: 2px;
    text-align: center;
    ::v-deep .el-radio {
      margin-right: 10px;
    }
    ::v-deep .el-radio__label {
      font-size: 12px;
      padding-left: 4px;
    }
  }

  /* 区间行（旧版，仍保留兼容） */
  .range-line {
    margin-top: 4px;
    display: flex;
    align-items: center;
    gap: 4px;

    .el-input {
      flex: 1;
      min-width: 0;
    }
    .range-sep {
      color: #909399;
      flex: 0 0 auto;
    }
    ::v-deep .el-input-group__append {
      padding: 0 6px;
    }
  }

  .search-btn-item {
    margin-top: 8px !important;
    margin-bottom: 12px !important;
  }

  /* 大圆角填充蓝色搜索按钮 */
  .sidebar-search-btn {
    width: 100%;
    height: 34px;
    background: #188FFE !important;
    border-color: #188FFE !important;
    color: #fff !important;

    font-size: 14px;
    font-weight: 500;
    letter-spacing: 2px;
    box-shadow: 0 2px 4px rgba(24, 143, 254, 0.25);

    &:hover,
    &:focus {
      background: #2f9bff !important;
      border-color: #2f9bff !important;
    }
  }
}

/* 左侧状态卡片（蓝色描边 + 蓝色标题条） */
.sidebar-status {
  margin: 4px 10px 12px;
  border: 1px solid #188FFE;
  border-radius: 10px;
  background: #fff;
  overflow: hidden;

  .sidebar-status-title {
    font-size: 14px;
    color: #fff;
    font-weight: 600;
    text-align: center;
    background: #188FFE;
    padding: 2px 10px;
    border-radius: 8px 8px 0 0;
    letter-spacing: 1px;
  }

  .sidebar-status-list {
    display: flex;
    flex-direction: column;
    padding: 10px 14px 6px;

    ::v-deep .el-checkbox {
      margin: 0 0 8px 0;
      display: flex;
      align-items: center;
      height: 22px;
    }
    ::v-deep .el-checkbox__input .el-checkbox__inner {
      width: 14px;
      height: 14px;
      border-color: #c0c4cc;
      border-radius: 3px;
    }
    ::v-deep .el-checkbox__input.is-checked .el-checkbox__inner {
      background: #188FFE;
      border-color: #188FFE;
    }
    ::v-deep .el-checkbox__input.is-checked + .el-checkbox__label {
      color: #303133;
    }
    ::v-deep .el-checkbox__label {
      font-size: 13px;
      color: #606266;
      padding-left: 8px;
      line-height: 18px;
    }
  }
}

/* 右侧主区 */
.tableClass {
  border: none !important;
}
.order1688-main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  background: #F9F9F9;
  overflow: hidden;

  .main-toolbar {
    background: #188FFE;
    padding: 0 4px;
    border-radius: 2px 2px 0 0;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    min-height: 36px;

    .toolbar-btn {
      height: 28px;
      padding: 0 14px;
      margin: 4px 2px !important;
      background: transparent !important;
      border: none !important;
      color: #fff !important;
      font-size: 13px;
      border-radius: 14px !important;
      transition: background-color 0.18s ease, color 0.18s ease;
      position: relative;

      ::v-deep i {
        margin-right: 2px;
        font-size: 14px;
      }

      /* 按钮之间的竖线分隔 */
      &::after {
        content: "";
        position: absolute;
        right: -2px;
        top: 50%;
        transform: translateY(-50%);
        width: 1px;
        height: 14px;
        background: rgba(255, 255, 255, 0.45);
        pointer-events: none;
      }
      &:last-child::after {
        display: none;
      }

      &:hover,
      &:focus {
        background: #FFB522 !important;
        color: #fff !important;

        &::after {
          display: none;
        }
      }

      &.is-disabled,
      &.is-disabled:hover,
      &:disabled,
      &:disabled:hover {
        background: transparent !important;
        color: rgba(255, 255, 255, 0.65) !important;
        cursor: not-allowed;
      }
    }
  }

  /* 订单状态 tabs */
  .main-status-tabs {
    background: #fff;
    padding: 0 12px;
    border-bottom: 1px solid #ebeef5;

    ::v-deep .el-tabs__header {
      margin: 0;
    }
    ::v-deep .el-tabs__nav-wrap::after {
      height: 1px;
      background-color: #ebeef5;
    }
    ::v-deep .el-tabs__item {
      height: 38px;
      line-height: 38px;
      font-size: 13px;
      color: #606266;
      padding: 0 14px !important;

      &.is-active {
        color: #188FFE;
        font-weight: 600;
      }
      &:hover {
        color: #188FFE;
      }
    }
    ::v-deep .el-tabs__active-bar {
      background-color: #188FFE;
      height: 2px;
    }
  }

  .main-table {
    background: #fff;
    flex: 1;

    ::v-deep .el-table__header th {
      background: #E9F0FA !important;
      color: #333333;
      font-weight: 600;
    }
  }

  .main-pagination {
    background: #fff;
    border-top: 1px solid #ebeef5;
    padding: 4px 8px;
    ::v-deep .pagination-container {
      height: 45px;
      margin-top: 0 !important;
    }
  }
}

/* 保留原有样式 */
::v-deep.el-form-item {
  margin-bottom: 10px;
}
</style>
<style lang="scss">
.elinput-popper-class {
  width: 175px !important;
  .el-autocomplete-suggestion__list li .suggestion-item.is-selected{
    background: rgba(255, 255, 255, 0);
  }
}
.mulsearch-dialog-box {
  z-index: 9999 !important;
}
.eldropbox{
  &::before{
    width: 100% !important;
    margin: 0 !important;
  }
}
/* 客户编码/采购员/买家账号 多选输入框 hover tooltip：长内容换行 */
.field-multi-tooltip {
  max-width: 320px;
  word-break: break-all;
  white-space: pre-wrap;
  line-height: 1.5;
}

/* el-autocomplete 建议项：已选高亮 + 打勾 */
.el-autocomplete-suggestion__list li {
  .suggestion-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    .suggestion-label {
      flex: 1;
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .el-icon-check {
      color: #188FFE;
      font-weight: 700;
      margin-left: 8px;
      flex: 0 0 auto;
    }
    &.is-selected {
      color: #188FFE;
      font-weight: 600;
      background: #F0F8FF;
    }
  }
}

/* SKU/款号 下拉中：模糊/精确 单选行（el-dropdown-menu 通过 popper 挂到 body，需用非 scoped 样式） */
.sku-dropdown-menu {
  .sku-match-line {
    cursor: default;
    padding: 4px 20px;
    background: transparent !important;
    color: inherit !important;
    line-height: 1.6;
    &:hover {
      background: transparent !important;
    }
    .el-radio {
      margin-right: 12px;
    }
    .el-radio__label {
      font-size: 12px;
      padding-left: 4px;
    }
  }
}
</style>
