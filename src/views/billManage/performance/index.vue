<template>
  <div class="app-container">
    <div class="registbox">
      <div class="registbox-6">
        <el-calendar v-model="caleOpDate" v-show="isTransLR" class="caledarbox">
          <template slot="dateCell" slot-scope="{ data }">
            <p class="calendar-day" @click="handleDateSelect(data)">
              <span :class="data.isSelected ? 'is-selected' : ''">{{
                parseInt(data.day.split("-")[2], 10)
              }}</span>
            </p>
          </template>
        </el-calendar>
        <div class="trapezoid-icon trsbox-btn" @click="handleChangeLR">
          <i
            class="trs-icon"
            :class="isTransLR ? 'el-icon-arrow-left' : 'el-icon-arrow-right'"
          ></i>
        </div>
      </div>
      <div class="registbox-18">
        <el-form
          :model="queryParams"
          ref="queryFormRef"
          :inline="true"
          class="formbox-sty"
          label-width="75px"
        >
          <el-form-item label="客户" prop="cusIds">
            <el-select
              v-model="queryParams.cusIds"
              placeholder="请选择客户"
              clearable
              style="width: 200px"
              multiple
              collapse-tags
              filterable
              reserve-keyword
              size="small"
              @change="changeCus"
            >
              <el-option
                v-for="item in merchantOptions"
                :key="item.id"
                :label="item.cusCode"
                :value="item.id"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="店铺" prop="storeIds">
            <el-select
              v-model="queryParams.storeIds"
              placeholder="请选择店铺"
              clearable
              style="width: 200px"
              multiple
              collapse-tags
              filterable
              reserve-keyword
              size="small"
              @change="handleQuery"
            >
              <el-option
                v-for="item in storeOptions"
                :key="item.id"
                :label="item.codeName"
                :value="item.id"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="确认财务">
            <el-select
              size="small"
              style="width: 200px"
              v-model="queryParams.financeMen"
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
          <el-form-item label="财务" label-width="60px">
            <el-select
              size="small"
              v-model="queryParams.financeMenIds"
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
          <el-form-item label="有无提示">
            <el-select
              size="small"
              style="width: 150px"
              v-model="queryParams.hasRemark"
              clearable
              placeholder="请选择"
              @change="handleQuery"
            >
              <el-option :value="true" label="有提示信息"></el-option>
              <el-option :value="false" label="无提示信息"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="账单状态">
            <el-select
              size="small"
              style="width: 150px"
              v-model="queryParams.status"
              clearable
              placeholder="请选择"
              @change="handleQuery"
            >
              <el-option :value="1" label="已确认"></el-option>
              <el-option :value="0" label="待确认"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="期末金额">
            <el-input
              size="small"
              v-model="queryParams.balanceEndFrom"
              style="width: 100px"
            ></el-input>
            至
            <el-input
              size="small"
              v-model="queryParams.balanceEndTo"
              style="width: 100px"
            ></el-input>
          </el-form-item>
          <el-form-item label="账单时间" prop="">
            <div class="display-flex" style="margin-left: 3px">
              <el-date-picker
                v-model="queryParams.performanceDateFrom"
                style="width: 180px"
                size="small"
                placeholder="开始时间"
                value-format="yyyy-MM-dd"
                type="date"
              ></el-date-picker>
              <span style="box-sizing: border-box; margin: 0 6px">-</span>
              <el-date-picker
                v-model="queryParams.performanceDateTo"
                style="width: 180px"
                size="small"
                placeholder="结束时间"
                value-format="yyyy-MM-dd"
                type="date"
                @change="handleQuery"
              ></el-date-picker>
            </div>
          </el-form-item>

          <!-- 返点流水号、performanceId -->
          <el-form-item label="">
            <el-input
              v-model="queryParams[keywordsType]"
              placeholder="回车批量搜索"
              clearable
              size="small"
              @keyup.enter.native="handleMulSearch(queryParams[keywordsType])"
            >
              <el-select
                v-model="keywordsType"
                slot="prepend"
                placeholder="请选择"
                style="width: 135px"
              >
                <el-option label="返点流水号" value="rebateCode"></el-option>
                <el-option label="Performance ID" value="id"></el-option></el-select
            ></el-input>
          </el-form-item>




          <el-form-item style="margin-right: 0">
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

        <!-- 环比数据 -->
        <!-- --------------------------------------------- -->
        <div class="dashboard-container">
          <el-row :gutter="16" class="dashboard-row">
            <el-col v-for="item in dashboardConfig" :key="item.key" :span="3">
              <div class="dashboard-card">
                <div class="card-title">
                  <!-- <i :class="item.icon"></i> -->
                  <i
                    v-if="item.icon.startsWith('el-icon-')"
                    :class="item.icon"
                  ></i>
                  <svg-icon
                    v-else
                    :icon-class="item.icon"
                    style="margin-right: 4px; font-size: 10px"
                  />
                  {{ item.title }}
                </div>
                <div class="card-value">{{ getFieldValue(item.key) | formatMoneyJc(item, 0) }}</div>
                <div class="card-trend">
                  <div
                    class="trend-percent"
                    :class="getTrendClass(item.percentKey)"
                  >
                    <span v-if="getFieldValue(item.percentKey) === '--'" style="color: #999;"> -- </span>
                    <span v-else>
                      <i :class="getTrendIcon(item.percentKey)"></i>
                      {{ Math.abs(getFieldValue(item.percentKey)) }}%
                    </span>

                  </div>
                  <span class="trend-text">
                    环比{{ amountAndRateData.percentType || "昨日" }}
                  </span>
                </div>
              </div>
            </el-col>
          </el-row>
        </div>
        <!-- ------------------------------------------------------------ -->
        <div style="margin: 20px 0">
          <el-button
            size="mini"
            type="primary"
            @click="handleCreatRow"
            v-hasPermi="['performance:button:add']"
            >新增</el-button
          >
          <el-button
            size="mini"
            type="primary"
            @click="handleExoout"
            v-hasPermi="['performance:button:export']"
            >导出</el-button
          >
          <el-button
            size="mini"
            type="primary"
            @click="handleAddBalance"
            v-hasPermi="['performance:button:copyBalance']"
            >添加Balance</el-button
          >
          <el-button
            size="mini"
            type="primary"
            @click="turnToUsdHandle"
            v-hasPermi="['performance:button:turnToUsd']"
            >生成美元</el-button
          >
          <el-button
            size="mini"
            type="primary"
            @click="batchConfirmHandle"
            v-hasPermi="['performance:button:confirm']"
            >确认账单</el-button
          >
          <el-button
            size="mini"
            type="primary"
            @click="batchUnConfirmHandle"
            v-hasPermi="['performance:button:cancel']"
            >取消确认</el-button
          >
          <el-button
            size="mini"
            type="primary"
            :type="queryParams.currency === 'CNY' ? 'primary' : 'primary'"
            :plain="queryParams.currency !== 'CNY'"
            @click="changeCurrency('CNY')"
            >CNY</el-button
          >
          <el-button
            size="mini"
            type="primary"
            :type="queryParams.currency === 'USD' ? 'primary' : 'primary'"
            :plain="queryParams.currency !== 'USD'"
            @click="changeCurrency('USD')"
            >USD</el-button
          >
          <el-button
            size="mini"
            type="primary"
            :type="queryParams.currency === 'DEFAULT' ? 'primary' : 'primary'"
            :plain="queryParams.currency !== 'DEFAULT'"
            @click="changeCurrency('DEFAULT')"
            >原币</el-button
          >

<!--          <el-button-->
<!--            size="mini"-->
<!--            type="text"-->
<!--            style="float: right;"-->
<!--            @click="overdueReminderSettings"-->
<!--            >欠费提醒设置</el-button-->
<!--          >-->
        </div>
        <!-- 表格 -->
        <el-table
          v-loading="loading"
          :data="tableData"
          ref="mainTableRef"
          :height="tableHeight"
          :cell-class-name="'tablecell-box'"
          @selection-change="handleSelectionChange"
        >
          <el-table-column
            type="selection"
            fixed="left"
            width="55"
          ></el-table-column>
          <el-table-column
            label="账单时间"
            align="center"
            prop="performanceDate"
            width="120"
            fixed
            :show-overflow-tooltip="true"
          />
          <el-table-column
            label="客户"
            align="center"
            prop="cusCode"
            width="150"
            :show-overflow-tooltip="true"
            fixed
          >
            <template slot-scope="{ row }">
              <editableCell
                v-if="row.id"
                :cellType="'select'"
                :inputValue="row.cusCode"
                :optionData="merchantOptions"
                :permission="['performance:button:update']"
                :rowItemObj="row"
                :rowKeyName="'cusCode'"
                :readonly="
                  row.status === 1 || queryParams.currency !== 'DEFAULT'
                "
                isSelectBlur
                @hdChange="handleChBlur($event, row)"
              ></editableCell>
              <el-select
                v-else
                v-model="row.cusCode"
                size="mini"
                filterable
                clearable
                @change="handleSelectChange(row)"
                style="width: 100%"
              >
                <el-option
                  v-for="item in merchantOptions"
                  :key="item.id"
                  :label="item.cusCode"
                  :value="item.cusCode"
                />
              </el-select>
            </template>
          </el-table-column>
          <el-table-column
            label="店铺"
            fixed
            align="center"
            prop="storeIds"
            width="200"
          >
            <template slot-scope="scope">
              <el-popover
                placement="top"
                trigger="hover"
                popper-class="store-list-popover"
                :disabled="!scope.row.stores || scope.row.stores.length === 0"
              >
                <div>
                  <p style="margin: 6px 0; font-weight: 600">店铺账单</p>
                  <div class="store-list-body">
                    <div
                      v-for="(store, index) in scope.row.stores || []"
                      :key="index"
                      class="store-item"
                    >
                      {{ store }}
                    </div>
                    <div
                      v-if="!scope.row.stores || scope.row.stores.length === 0"
                      class="no-store"
                    >
                      暂无绑定店铺
                    </div>
                  </div>
                </div>
                <div slot="reference">
                  <span class="text-ov-158">{{ scope.row.storesStr }}</span>
                  <i
                    class="el-icon-edit"
                    :class="`${scope.row.storesStr ? 'mglf5' : ''}`"
                    v-if="
                      scope.row.status != 1 &&
                      queryParams.currency == 'DEFAULT' &&
                      hasEditPermission
                    "
                    style="color: #409eff; cursor: pointer"
                    @click="handleEditStore(scope.row, scope.$index)"
                  ></i>
                </div>
              </el-popover>
            </template>
          </el-table-column>

          <el-table-column
            label="单量"
            align="center"
            prop="orderNum"
            width="110"
          >
            <template slot-scope="{ row }">
              <editableCell
                :inputValue="row.orderNum"
                :permission="['performance:button:update']"
                :readonly="
                  row.status === 1 || queryParams.currency !== 'DEFAULT'
                "
                isFormat
                :formatType="'number'"
                :pointLength="0"
                :type="'number'"
                :minNumber="0"
                @hdBlur="handleChBlurByCost($event, row, 'orderNum')"
              ></editableCell>
            </template>
          </el-table-column>
          <el-table-column
            label="期初余额"
            align="center"
            prop="balanceStart"
            width="130"
          >
            <template slot-scope="{ row }">
              <InputNumber
                v-if="
                  (!row.id || row.firstRecord) &&
                  row.status != 1 &&
                  queryParams.currency == 'DEFAULT' &&
                  hasEditPermission
                "
                v-model="row.balanceStart"
                size="small"
                placeholder="请输入期初余额"
                @input="updateTableCost(row)"
              ></InputNumber>
              <span v-else> {{ formatAmount(row.balanceStart, 'isSelfPoint') }}</span>
            </template>
          </el-table-column>
          <el-table-column
            label="充值金额"
            align="center"
            prop="paymentDeposit"
            width="130"
          >
            <template slot-scope="{ row }">
              <editableCell
                class="costfee-box"
                :class="isArrowColor(row.paymentDeposit)"
                :permission="['performance:button:update']"
                :inputValue="row.paymentDeposit"
                :type="'number'"
                isFormat
                :pointObject="{isSet: true, isPlenBySelf: true}"
                :formatType="'money'"
                :readonly="
                  row.status === 1 || queryParams.currency !== 'DEFAULT'
                "
                @hdBlur="handleChBlurByCost($event, row, 'paymentDeposit')"
              ></editableCell>
            </template>
          </el-table-column>

          <el-table-column
            label="退款金额"
            align="center"
            prop="refundAmount"
            width="130"
          >
            <template slot-scope="{ row }">
              <editableCell
                class="costfee-box"
                :class="isArrowColor(row.refundAmount)"
                :inputValue="row.refundAmount"
                :type="'number'"
                isFormat
                :formatType="'money'"
                :pointObject="{isSet: true, isPlenBySelf: true}"
                :permission="['performance:button:update']"
                :readonly="
                  row.status === 1 || queryParams.currency !== 'DEFAULT'
                "
                @hdBlur="handleChBlurByCost($event, row, 'refundAmount')"
              ></editableCell>
            </template>
          </el-table-column>
          <el-table-column
            label="产品费?"
            align="center"
            prop="purchaseCost"
            width="130"
          >
            <template #header>
              <span class="tablehead-tit"
                >产品费
                <el-tooltip class="item" placement="top">
                  <div slot="content">
                    采购单及不开单费用，账单中Total Daily Orders Purchase
                    Cost字段
                  </div>
                  <i class="el-icon-question tablehead-tit-icon"></i>
                </el-tooltip>
              </span>
            </template>
            <template slot-scope="{ row }">
              <editableCell
                class="costfee-box"
                :class="isArrowColor(row.purchaseCost)"
                :inputValue="row.purchaseCost"
                isFormat
                :formatType="'money'"
                :pointObject="{isSet: true, isPlenBySelf: true}"
                :permission="['performance:button:update']"
                :readonly="
                  row.status === 1 || queryParams.currency !== 'DEFAULT'
                "
                :type="'number'"
                @hdBlur="handleChBlurByCost($event, row, 'purchaseCost')"
              ></editableCell>
            </template>
          </el-table-column>
          <el-table-column
            label="运费?"
            align="center"
            prop="shippingCost"
            width="130"
          >
            <template #header>
              <span class="tablehead-tit"
                >运费
                <el-tooltip class="item" placement="top">
                  <div slot="content">
                    采购单及不开单费用，账单中Total Daily Orders Fulfillment
                    Cost（China）字段
                  </div>
                  <i class="el-icon-question tablehead-tit-icon"></i>
                </el-tooltip>
              </span>
            </template>
            <template slot-scope="{ row }">
              <editableCell
                class="costfee-box"
                :class="isArrowColor(row.shippingCost)"
                :permission="['performance:button:update']"
                :inputValue="row.shippingCost"
                isFormat
                :formatType="'money'"
                :pointObject="{isSet: true, isPlenBySelf: true}"
                :readonly="
                  row.status === 1 || queryParams.currency !== 'DEFAULT'
                "
                :type="'number'"
                @hdBlur="handleChBlurByCost($event, row, 'shippingCost')"
              ></editableCell>
            </template>
          </el-table-column>
          <el-table-column
            label="佣金"
            align="center"
            prop="commissionAmount"
            width="130"
          >
            <template slot-scope="{ row }">
              <editableCell
                class="costfee-box"
                :class="isArrowColor(row.commissionAmount)"
                :inputValue="row.commissionAmount"
                :permission="['performance:button:update']"
                isFormat
                :formatType="'money'"
                :pointObject="{isSet: true, isPlenBySelf: true}"
                :readonly="
                  row.status === 1 || queryParams.currency !== 'DEFAULT'
                "
                :type="'number'"
                @hdBlur="handleChBlurByCost($event, row, 'commissionAmount')"
              ></editableCell>
            </template>
          </el-table-column>
          <el-table-column
            label="期末余额"
            align="center"
            prop="balanceEnd"
            width="130"
          >
            <template slot-scope="{ row }">
              <span :class="isArrowColor(row.balanceEnd)">{{
                  formatAmount(row.balanceEnd, 'isSelfPoint')
              }}</span>
            </template>
          </el-table-column>






          <el-table-column
            label="余额扣款"
            align="center"
            prop="balanceConsumed"
            width="130"
          >
            <template slot-scope="{ row }">
              <span :class="isArrowColor(row.balanceConsumed)">{{
                  formatAmount(row.balanceConsumed, 'isSelfPoint')
              }}</span>
            </template>
          </el-table-column>
          <el-table-column
            label="期初积分"
            align="center"
            prop="pointStart"
            width="130"
          >
            <template slot-scope="{ row }">
              <span :class="isArrowColor(row.pointStart)">{{
                  formatAmount(row.pointStart, 'isSelfPoint')
              }}</span>
            </template>
          </el-table-column>
          <el-table-column
            label="返点积分"
            align="center"
            prop="pointRebate"
            width="110"
          >
            <template slot-scope="{ row }">
              <span :class="isArrowColor(row.pointRebate)"
              >{{ row.pointRebate }}</span>
            </template>
          </el-table-column>
          <el-table-column
            label="积分抵扣"
            align="center"
            prop="pointConsumed"
            width="130"
          >
            <template slot-scope="{ row }">
              <span :class="isArrowColor(row.pointConsumed)">{{
                  formatAmount(row.pointConsumed, 'isSelfPoint')
              }}</span>
            </template>
          </el-table-column>
          <el-table-column
            label="过期积分"
            align="center"
            prop="pointExpired"
            width="130"
          >
            <template slot-scope="{ row }">
              <span :class="isArrowColor(row.pointExpired)">{{
                  formatAmount(row.pointExpired, 'isSelfPoint')
              }}</span>
            </template>
          </el-table-column>
          <el-table-column
            label="期末积分"
            align="center"
            prop="pointEnd"
            width="130"
          >
            <template slot-scope="{ row }">
              <span :class="isArrowColor(row.pointEnd)">{{
                  formatAmount(row.pointEnd, 'isSelfPoint')
              }}</span>
            </template>
          </el-table-column>
          <el-table-column
            label="币种"
            align="center"
            prop="currency"
            width="110"
            :show-overflow-tooltip="true"
          />
          <el-table-column
            label="财务"
            align="center"
            prop="financeMen"
            width="110"
            :show-overflow-tooltip="true"
          />
          <el-table-column
            label="确认财务/确认时间"
            align="center"
            width="160"
            :show-overflow-tooltip="true"
          >
            <template slot-scope="{ row }">
              {{ row.confirmBy }}<br />
              {{ row.confirmAt }}
            </template>
          </el-table-column>
          <el-table-column
            label="修改人/修改时间"
            align="center"
            prop=""
            width="160"
            :show-overflow-tooltip="true"
          >
            <template slot-scope="{ row }">
              {{ row.modifyBy }}<br />
              {{ row.gmtModified }}
            </template>
          </el-table-column>
          <el-table-column
            label="提示信息"
            align="center"
            prop="remark"
            width="110"
            :show-overflow-tooltip="true"
          />
          <el-table-column
            label="PerformanceID/返现流水号"
            align="center"
            prop=""
            width="190"
            :show-overflow-tooltip="true"
          >
            <template slot-scope="{ row }">
              <span>{{row.id}}</span><br/>
              <span>{{row.rebateCode}}</span>
            </template>
          </el-table-column>
          <el-table-column
            label="账单状态"
            align="center"
            prop="status"
            width="110"
            :show-overflow-tooltip="true"
          >
            <template slot-scope="{ row }">
              <span
                :class="row.status === 1 ? 'confirmedStyle' : 'pendingStyle'"
              >
                {{ row.status === 1 ? "已确认" : "待确认" }}
              </span>
            </template>
          </el-table-column>
          <el-table-column
            label="操作"
            fixed="right"
            align="center"
            width="110"
          >
            <template slot-scope="{ row, $index }">
              <el-button
                type="text"
                v-if="row.status != 1 && queryParams.currency == 'DEFAULT'"
                @click="deleteRow(row, $index)"
                v-hasPermi="['performance:button:delete']"
                >删除</el-button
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
        <!-- 取消确认对话框 -->
        <CancelConfirmDialog
          :visible.sync="showCancelDialog"
          @confirm="handleCancelConfirm"
        />
      </div>
    </div>
    <!--  勾选店铺 -->
    <StoreSelector
      :visible.sync="modelStoreInfo.show"
      :value="modelStoreInfo.currentSelectedStores"
      :cusId="modelStoreInfo.cusId"
      :rowItemInfo="rowItem"
      @confirm="handleStoreConfirm"
      @cancel="handleStoreCancel"
    ></StoreSelector>

    <!--  添加balance-->
    <AddBalance
      :visible.sync="balacnModelInfo.show"
      @confirm="handleBalacnConfirm"
    ></AddBalance>

    <!-- 多选搜索组件弹窗 -->
    <MulSearchDialog
      mulTitle="批量查询"
      :show.sync="mulSearchDialogData.show"
      labelText="请输入查询内容"
      @save="saveMulSearch"
    ></MulSearchDialog>

<!--    欠款提醒弹框表格-->
<!--    <DebtIntervalDialog-->
<!--      :visible.sync="debtInterVaModelInfo.show"-->
<!--    ></DebtIntervalDialog>-->
  </div>
</template>

<script>
import { listMerchantApi, listStoreApi } from "@/api/pub/pubApi";
import { listByCustomerIds } from "@/api/business/store"; // 客户获取店铺
import { listUser } from "@/api/system/user";
import {
  performanceListApi,
  batchConfirmApi,
  batchUnConfirmApi,
  amountAndRateApi,
  turnToUsdApi,
  addPerformanceApi,
  updatePerformanceApi,
  deletePerformanceApi,
  updateAmountApi,
  exportPerformanceApi,
  getPreRecordApi,
} from "@/api/billManage/performance";
import CancelConfirmDialog from "./components/cancelConfirmDialog.vue";
import MulSearchDialog from "../billDetails/components/mulSearchDialog.vue";
import moment from "moment";
import StoreSelector from "@/views/billManage/performance/components/StoreSelector.vue";
import editableCell from "@/components/PageComponents/editableCell.vue";
import InputNumber from "@/components/InputNumber/index.vue";
import AddBalance from "@/views/billManage/performance/components/AddBalance.vue";

import {formatMoney, formatNumbers} from "@/utils/formatMoney";

import store from "@/store";
import {
  parseTime
} from "@/utils/rice";
// import DebtIntervalDialog
//   from "@/views/billManage/performance/components/DebtIntervalDialog.vue";

export default {
  name: "Performance",
  components: {
    InputNumber,
    StoreSelector,
    editableCell,
    CancelConfirmDialog,
    AddBalance,
    MulSearchDialog, // 多选弹框
    // DebtIntervalDialog, // 多选弹框
  },
  props: {},
  data() {
    return {
      multipleSelection: [], // 多选
      selectedIndexes: [], // 多选下标
      modelStoreInfo: {
        show: false,
        cusId: "",
        currentSelectedStores: [] // 当前已选店铺
      }, // 店铺弹框信息
      rowItem: null, // 当前行数据
      rowItemIndex: -1, // 当前行下标
      balacnModelInfo: {
        show: false
      },
      debtInterVaModelInfo: {
        show: false
      }, // 欠费弹框

      isTransLR: true, // 是否日历伸缩
      caleOpDate: new Date(),
      isSeniorFlg: false, // 是否展开高级搜索
      total: 0,
      tableData: [],
      pageSizes: [100, 200, 300],
      loading: false,
      tableHeight: 600,
      showCancelDialog: false, // 取消确认弹窗show
      queryParams: {
        performanceDate: moment(new Date().getTime()).format("YYYY-MM-DD"), // 左侧日历字段
        current: 1,
        size: 100,
        cusIds: "",
        storeIds: "",
        financeMen: "",
        financeMenIds: "",
        hasRemark: "",
        status: "",
        performanceDateFrom: "",
        performanceDateTo: "",
        balanceEndFrom: "",
        balanceEndTo: "",
        currency: "DEFAULT", // 币种
        ids: "",
        remark: "", // 取消原因
        rebateCode: "", // 返点流水号
        id: "", // performanceId
      },
      keywordsType: "rebateCode",
      cloneQueryParams: {},
      merchantOptions: [], // 商户option
      storeOptions: [], // 店铺option
      cwListOption: [], // 财务option
      amountAndRateData: {}, // 环比数据
      dashboardConfig: [
        {
          key: "orderNum",
          percentKey: "orderNumPercent",
          title: "单量",
          icon: "el-icon-document",
          isNumber: true // 是否金额 金额采取formater
        },
        {
          key: "paymentDeposit",
          percentKey: "paymentDepositPercent",
          title: "充值金额",
          icon: "money",
          isMoney: true // 是否金额 金额采取formater
        },
        {
          key: "rebateAmount",
          percentKey: "rebateAmountPercent",
          title: "会员返点",
          icon: "el-icon-present"
        },
        {
          key: "refundAmount",
          percentKey: "refundAmountPercent",
          title: "退款金额",
          icon: "el-icon-refresh-left",
          isMoney: true
        },
        {
          key: "purchaseCost",
          percentKey: "purchaseCostPercent",
          title: "产品费",
          icon: "el-icon-shopping-bag-1",
          isMoney: true
        },
        {
          key: "shippingCost",
          percentKey: "shippingCostPercent",
          title: "运费",
          icon: "el-icon-truck",
          isMoney: true
        },
        {
          key: "commissionAmount",
          percentKey: "commissionAmountPercent",
          title: "佣金",
          icon: "el-icon-coin",
          isMoney: true
        }
        // {
        //   key: "balanceEnd",
        //   percentKey: "balanceEndPercent",
        //   title: "期末金额",
        //   icon: "el-icon-bank-card"
        // }
      ],
      // 批量查询弹窗
      mulSearchDialogData: {
        show: false
      },
      getStoreOptionsDebounce: null,
      changeCusDebounce: null,
    };
  },
  mounted() {
    // 获取地址栏参数 // status financeMen performanceDateFrom performanceDateTo
    const urlParams = this.$route.query;
    if(Object.getOwnPropertyNames(urlParams).length >0){
      this.queryParams.status = urlParams.status?Number(urlParams.status):null;
      this.queryParams.financeMenIds = urlParams.financeMenIds?[urlParams.financeMenIds + '']:null;
      this.queryParams.performanceDateFrom = urlParams.performanceDateFrom?(this.parseTime(urlParams.performanceDateFrom, '{y}-{m}-{d}')): null;
      this.queryParams.performanceDateTo = urlParams.performanceDateTo?(this.parseTime(urlParams.performanceDateTo, '{y}-{m}-{d}')): null;
    }
    this.getDictOptionData();
    this.handleCureChange();
    this.getMerchantOptions();

    this.getStoreOptions();
    this.cloneQueryParams = this._.cloneDeep(this.queryParams);
    this.handleQuery();
    window.onresize = () => {
      this.layoutTableHeight();
    };
  },
  computed: {
    // 用于计算当前值的上升和下降
    isArrowColor() {
      return (costFee, isRevert) => {
        if (!costFee || costFee == 0) {
          return "";
        }
        if (isRevert) {
          return costFee > 0 ? "costfee-down" : "costfee-up";
        }
        return costFee > 0 ? "costfee-up" : "costfee-down";
      };
    },
    isArrowGe() {
      return (costFee, isRevert) => {
        if (!costFee || costFee == 0) {
          return "";
        }
        const ovj = costFee + '';
        if (isRevert) {
          return costFee > 0 ? (ovj.includes('-') ? "" : "-") : '+';
        }
        return costFee > 0 ? "+" : (ovj.includes('-') ? "" : "-");
      };
    },
    // 检查是否有编辑权限
    hasEditPermission() {
      const permissions = this.getPermissions();
      const isfirsPreList = Array.isArray(permissions)
        ? permissions
        : [permissions];
      for (let i = 0; i < isfirsPreList.length; i++) {
        if (
          isfirsPreList[i] === "*:*:*" ||
          isfirsPreList[i] === "performance:button:update"
        ) {
          return true;
        }
      }
    }
  },
  watch: {
    $route: {
      handler(newVal, oldVal) {
        if (newVal.query.cusId) {
          const [year, month] = newVal.query.pointMonth.split('-').map(Number);
          const formatMonth = month < 10 ? `0${month}` : `${month}`;
          this.queryParams.performanceDateFrom = `${year}-${formatMonth}-01`;
          const lastDay = new Date(year, month, 0).getDate();
          this.queryParams.performanceDateTo = `${year}-${formatMonth}-${lastDay}`;
          this.queryParams.cusIds = [newVal.query.cusId];
          this.handleQuery();
          this.$router.replace({
            query: {}
          });
        }
      },
      immediate: true
    }
  },
  methods: {
    // 欠费提醒设置
    overdueReminderSettings(){
      this.debtInterVaModelInfo.show = true;
    },

    // 格式化金额
    formatAmount(amount, isSelfPoint) {
      if(!isSelfPoint){
        return formatMoney(amount)
      }else {
        const nums = this.formatNumber(amount);
        return formatMoney(amount, nums);
      }

    },
    // 获取小数点位数
    formatNumber(num) {
      if(!num){
        return 0
      }
      const decimalPlaces = (num.toString().split(".")[1] || "").length;
      return decimalPlaces;
    },
    // 获取当前客户权限
    getPermissions() {
      return store.state.user.permissions || ["*:*:*"];
    },
    getList() {
      if (this.queryParams.performanceDate != null) {
        this.queryParams.performanceDate = moment(
          new Date(this.queryParams.performanceDate).getTime()
        ).format("YYYY-MM-DD");
      }
      const keywordsType = this.keywordsType;
      ["rebateCode", "id"].forEach(key => {
        if (key !== keywordsType && this.queryParams[key]) {
          delete this.queryParams[key];
        }
      });
      if(this.queryParams[this.keywordsType]){
        this.queryParams[this.keywordsType] = this.queryParams[this.keywordsType].replace(/[,，\s]+/g, ",").replace(/^,+|,+$/g, "")
      }
      this.loading = true;
      performanceListApi(this.queryParams).then(res => {
        this.tableData = res.data.records;
        this.tableData = res.data.records.map(item => {
          return {
            ...item,
            performanceDate: moment(item.performanceDate).format("YYYY-MM-DD")
          };
        });
        this.total = Number(res.data.total);
        this.loading = false;
        this.layoutTableHeight();
      });
    },
    // 获取环比数据
    getAmountAndRate() {
      this.loading = true;
      if (this.queryParams.performanceDate != null) {
        this.queryParams.performanceDate = moment(
          new Date(this.queryParams.performanceDate).getTime()
        ).format("YYYY-MM-DD");
      }
      amountAndRateApi(this.queryParams).then(res => {
        this.amountAndRateData = res.data || {}; // 启用数据赋值
        this.loading = false;
      });
    },
    // 获取字段值
    getFieldValue(key) {
      return this.amountAndRateData[key] || 0;
    },

    // 获取趋势样式类
    getTrendClass(percentKey) {
      const value = this.getFieldValue(percentKey);
      return value < 0 ? "trend-down" : "trend-up";
    },

    // 获取趋势图标
    getTrendIcon(percentKey) {
      const value = this.getFieldValue(percentKey);
      return value < 0 ? "el-icon-caret-bottom" : "el-icon-caret-top";
    },

    // 查询
    handleQuery() {
      this.queryParams.current = 1;
      this.getList();
      this.getAmountAndRate();
    },
    // 币种切换
    changeCurrency(data) {
      this.queryParams.currency = data;
      this.handleQuery();
    },
    // 重置
    resetQuery() {
      this.queryParams = this._.cloneDeep(this.cloneQueryParams);
      this.queryParams.cusIds ='';
      this.queryParams.performanceDateFrom ='';
      this.queryParams.performanceDateTo ='';
      this.keywordsType = 'rebateCode'
      this.handleQuery();
      if(this.getStoreOptionsDebounce){
        clearTimeout(this.getStoreOptionsDebounce);
      }
      this.getStoreOptionsDebounce = setTimeout(() => {
        this.storeOptions = [];
        this.getStoreOptions();
      }, 300);
    },
    // 日历左右伸缩
    handleChangeLR() {
      this.isTransLR = !this.isTransLR;
      let doms = document.getElementsByClassName("registbox-6");
      let doms2 = document.getElementsByClassName("registbox-18");
      switch (this.isTransLR) {
        case true:
          doms[0].style.width = "308px";
          doms2[0].style.width = "calc(100% - 308px)";
          break;
        case false: // 收缩
          doms[0].style.width = "0px";
          doms2[0].style.width = "100%";
          break;
        default:
          return;
      }
    },
    // 日历-日期选择
    handleCureChange() {
      let _this = this;
      this.$nextTick(() => {
        // 点击上个月
        // 点击今天
        let currBtn = document.querySelector(
          ".el-calendar__button-group .el-button-group>button:nth-child(2)"
        );
        currBtn.addEventListener("click", () => {
          _this.caleOpDate = new Date();
          this.queryParams.performanceDate = _this.parseTime(
            _this.caleOpDate,
            "{y}-{m}-{d}"
          );
          this.handleQuery();
        });
        // 点击下个月
      });
    },
    handleDateSelect(day) {
      this.queryParams.performanceDate = day.day;
      this.handleQuery();
    },
    // 表格新增行
    handleCreatRow() {
      this.queryParams.currency = "DEFAULT";
      const times = this.parseTime(new Date(), "{y}-{m}-{d}");
      const Obj = {
        performanceDate: times,
        balanceStart: 0, // 期初余额
        commissionAmount: 0, // 佣金金额
        cusCode: "", // 客户编码
        cusId: 0, // 客户id
        orderNum: 0, // 订单数
        paymentDeposit: 0, // 充值金额
        purchaseCost: 0, // 产品费
        pointRebate: 0, // 返点金额
        refundAmount: 0, // 退款金额
        shippingCost: 0, // 运费
        storeIds: [],
        stores: [],
        storesStr: ""
      };
      this.tableData.unshift(Obj);
    },
    // 表格保存
    creatTableData(row) {
      if (!row.id) {
        addPerformanceApi(row)
          .then(res => {
            this.$message.success("创建成功");
            this.handleQuery();
          })
          .catch(err => {
            this.$message.error("创建失败：", err.msg);
          });
      } else {

        updatePerformanceApi(row)
          .then(res => {
            this.$message.success("修改成功");
            this.handleQuery();
          })
          .catch(err => {
            this.$message.error("修改失败：", err.msg);
          });
      }
    },
    updateTableData(row) {
      if (!row.id) {
        addPerformanceApi(row)
          .then(res => {
            this.$message.success("创建成功");
            this.handleQuery();
          })
          .catch(err => {
            this.$message.error("创建失败：", err.msg);
          });
      } else {
        getPreRecordApi({
          id: row.id,
          cusId: row.cusId,
          storeIds: row.storeIds
        }).then(res=>{
          updatePerformanceApi(row)
            .then(res222 => {
               if(!res.data){
                 this.$message.success("修改成功");
                 this.handleQuery();
               }else {
                 row.balanceStart = res.data.balanceEnd;
                 row.isFirstRecord = false;
                 row.preId = res.data.id;
                 row.pointStart = res.data.pointEnd;
                 updateAmountApi(row).then(res=>{
                   this.handleQuery();
                 }).catch(err=>{
                   this.$message.error("修改期初余额失败");
                 })
               }
            })
            .catch(err => {
              this.$message.error("修改失败：", err.msg);
            });

        })

      }
    },
    // 金额修改 isBalance 开启后需要默认删除入参中的ids
    updateTableCost(row, isBalance) {
      // 没有row.id 说明是新增
      if(!row.id){
        return this.creatTableData(row)
      }else {
        getPreRecordApi({
          id: row.id,
          cusId: row.cusId,
          storeIds: row.storeIds
        }).then(res=>{
         if(!res.data){
           updateAmountApi(row).then(res=>{
             this.$message.success("修改成功");
             if (isBalance) {
               delete this.queryParams.ids;
             }
             this.handleQuery();
           }).catch(err=>{
             this.$message.error("修改失败");
           })
         }else {
           row.balanceStart = res.data.balanceEnd;
           row.isFirstRecord = false;
           row.preId = res.data.id;
           row.pointStart = res.data.pointEnd;
           updateAmountApi(row).then(res=>{
             this.$message.success("修改成功");
             if (isBalance) {
               delete this.queryParams.ids;
             }
             this.handleQuery();
           }).catch(err=>{
             this.$message.error("修改失败");
           })
         }
        })

      }

    },

    // 获取商户列表
    getMerchantOptions() {
      listMerchantApi().then(res => {
        this.merchantOptions = res.data;
      });
    },
    // 获取字典信息
    getDictOptionData() {
      listUser({}).then(res => {
        this.cwListOption = res.rows || []; // 财务
      });
    },
    // 检索条件：获取店铺列表
    getStoreOptions() {
      listStoreApi().then(res => {
        this.storeOptions = res.data;
      });
    },
    changeCus(data) {
      this.queryParams.storeIds = "";
      // let that = this
      // let t = setTimeout(() => {
      //   clearTimeout(t);
      //   that.storeOptions = [];
      //   listByCustomerIds(data).then(res => {
      //     that.storeOptions = res.data || [];
      //   });
      //   that.handleQuery();
      // },200)}
      if (this.changeCusDebounce) {
        clearTimeout(this.changeCusDebounce);
      }
      this.handleQuery();
      this.changeCusDebounce = setTimeout(() => {
        listByCustomerIds(data).then(res => {
          this.storeOptions = res.data || [];
        }).catch(err => {
          console.error("获取店铺选项失败:", err);
        });
        }, 300);

    },
    // 表格高度自适应
    layoutTableHeight() {
      let _this = this;
      let t = setTimeout(() => {
        clearTimeout(t);
        let hnum = _this.$refs.queryFormRef.$el.offsetHeight;
        _this.tableHeight = `calc(100vh - ${385 + hnum}px)`;
        _this.$refs.mainTableRef.doLayout();
      }, 400);
    },
    // 表格编辑客户
    handleSelectChange(row) {
      row.isSelecting = false; // 选择后隐藏下拉框
      this.merchantOptions.forEach(e => {
        if (e.cusCode === row.cusCode) {
          row.cusId = e.id;
          this.modelStoreInfo.cusId = e.id;
        }
      });
      getPreRecordApi({
        cusId: row.cusId,
        storeIds: row.storeIds
      }).then(res=>{
        if(!res.data){
          addPerformanceApi(row).then(res2 => {
            this.$message.success("新增成功");
            this.handleQuery();
          });
        }else {
          row.balanceStart = res.data.balanceEnd;
          row.isFirstRecord = false;
          row.preId = res.data.id;
          row.pointStart = res.data.pointEnd;
          addPerformanceApi(row).then(res3 => {
            this.$message.success("新增成功");
            row.id = res3.data.id;
            updateAmountApi(row).then(res4 =>{
              this.handleQuery();
            }).catch(err=>{
              this.$message.error("修改期初余额失败");
            })
          });

        }
      })

    },
    // 表格编辑客户
    handleChBlur(info, rowItem) {
      if (!info) {
        rowItem.cusId = "";
      }
      this.merchantOptions.forEach(e => {
        if (e.cusCode === info) {
          rowItem.cusId = e.id;
          this.modelStoreInfo.cusId = e.id;
        }
      });
      if (rowItem.id) {
        const matchedMerchant = this.merchantOptions.find(
          item => item.cusCode === info
        );
        if (matchedMerchant) {
          rowItem.cusId = matchedMerchant.id;
        }

        getPreRecordApi({
          id: rowItem.id,
          cusId: rowItem.cusId,
          storeIds: rowItem.storeIds
        }).then(res=>{
          updatePerformanceApi(rowItem).then(res2 => {
            if(!res.data){
              this.$message.success("客户修改成功");
              this.handleQuery();
            }else{
              rowItem.balanceStart = res.data.balanceEnd;
              rowItem.isFirstRecord = false;
              rowItem.preId = res.data.id;
              rowItem.pointStart = res.data.pointEnd;
              updateAmountApi(rowItem).then(res=>{
                this.handleQuery();
              }).catch(err=>{
                this.$message.error("修改期初余额失败");
              })
            }

          });

        })
      }
    },
    // 删除
    deleteRow(row, index) {
      if (!row.id) {
        this.tableData.splice(index, 1);
        return;
      }
      this.$confirm("此操作将永久删除该数据, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      }).then(() => {
        deletePerformanceApi(row.id)
          .then(res => {
            this.$message.success("删除成功");
            delete this.queryParams.ids;
            this.handleQuery();
          })
          .catch(err => {
            this.$message.error("删除失败：", err.msg);
          })
          .catch(() => {
            this.$message({
              type: "info",
              message: "已取消删除"
            });
          });
      });
    },
    // 店铺修改弹框
    handleEditStore(row, index) {
      if (!row.cusId) {
        this.$message.warning("请先选择客户");
        return;
      }
      this.modelStoreInfo.cusId = row.cusId;
      this.modelStoreInfo.currentSelectedStores = row.storeIds;
      this.rowItem = row;
      this.rowItemIndex = index;
      this.modelStoreInfo.show = true;
    },
    // 店铺修改弹框-确认选择
    handleStoreConfirm(list) {
      this.tableData[this.rowItemIndex].storeIds = list.map(item => item.id);
      this.tableData[this.rowItemIndex].stores = list.map(
        item => item.codeName
      );
      this.tableData[this.rowItemIndex].storesStr =
        this.tableData[this.rowItemIndex].stores.join(",");
      this.updateTableData(this.tableData[this.rowItemIndex]);
    },
    handleStoreCancel() {
      this.modelStoreInfo.show = false;
    },
    // editTableCell 组件 失去焦点
    handleChBlurByCost(info, row, key) {
      row[key] = info;
      if (["orderNum"].includes(key)) {
        this.creatTableData(row);
      } else {
        this.updateTableCost(row);
      }
    },
    // 生成美元
    turnToUsdHandle() {
      const params = Object.assign({}, this.queryParams);
      // this.updateDateRange(params, "occurDateTimeStart", "occurDateTimeEnd");
      for (const key in params) {
        if (params[key] == "") {
          delete params[key];
        }
      }
      const excludeFields = ["current", "size", "currency"];
      const result = this.checkRequiredFields(params, excludeFields);
      if (!result) {
        this.$message.warning("请选择要生成美元的账单");
      } else {
        const usdParams = params;
        turnToUsdApi(usdParams)
          .then(res => {
            this.$message.success("生成美元成功");
            this.queryParams.ids = "";
            this.handleQuery();
            this.$refs.mainTableRef.clearSelection();
            this.queryParams.ids = "";
          })
          .catch(err => {
            this.$message.error("生成美元失败");
          });
      }
    },
    // 确认账单
    batchConfirmHandle() {
      this.$confirm(
        "确认后，客户将在商户端能看到他的账单数据，请确认是否继续？",
        "账单确认",
        {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
          buttonSize: "mini"
        }
      ).then(() => {
        batchConfirmApi(this.queryParams)
          .then(res => {
            this.$message.success("确认账单成功");
            this.queryParams.ids = "";
            this.handleQuery();
            this.$refs.mainTableRef.clearSelection();
          })
          .catch(err => {
            this.$message.error("确认账单失败");
          });
      });
    },
    // 取消账单
    batchUnConfirmHandle() {
      this.showCancelDialog = true;
    },
    handleCancelConfirm(reason) {
      this.queryParams.remark = reason;
      batchUnConfirmApi(this.queryParams)
        .then(res => {
          this.$message.success("取消账单成功");
          this.queryParams.ids = "";
          this.handleQuery();
          this.$refs.mainTableRef.clearSelection();
          this.queryParams.ids = "";
          this.showCancelDialog = false;
        })
        .catch(err => {
          this.$message.error("取消账单失败");
        });
    },
    // 表格勾选
    handleSelectionChange(val) {
      this.multipleSelection = val;
      this.queryParams.ids = val.map(item => item.id);
      // 获取选中行的下标集合
      this.selectedIndexes = val.map(selectedRow => {
        return this.tableData.findIndex(row => row === selectedRow);
      });
    },
    // 添加balance
    handleAddBalance() {
      if (this.multipleSelection.length == 0) {
        this.$message.warning("请先勾选数据");
        return;
      }
      if (this.multipleSelection.length > 1) {
        this.$message.warning("只能勾选一条数据");
        return;
      }
      const Objs = this.multipleSelection[0];
      if (Objs.status == 1) {
        this.$message.warning("已确认的账单不能添加balance");
        return;
      }

      this.balacnModelInfo.show = true;
    },
    // 添加balance-确认
    handleBalacnConfirm(result) {
      const feeInfo = result.data;
      const Indexes = this.selectedIndexes[0];
      // 自动填充到当前勾选行的 充值金额 产品费 退款金额 运费
      this.tableData[Indexes].paymentDeposit = feeInfo.value1 + "";
      this.tableData[Indexes].refundAmount = feeInfo.value2 + "";
      this.tableData[Indexes].purchaseCost = feeInfo.value3 + "";
      this.tableData[Indexes].shippingCost = feeInfo.value4 + "";
      this.updateTableCost(this.tableData[Indexes], "isBalance");
    },
    // 导出账单
    handleExoout() {
      // 定义需要检查的字段列表
      const fieldsToCheck = [
        "cusIds", // 客户
        "storeIds", // 店铺
        "financeMen", // 财务
        "financeMenIds", // 财务id
        "hasRemark", // 有无提示
        "status", // 账单状态
        "balanceEndFrom", // 期末金额起始
        "balanceEndTo", // 期末金额结束
        "performanceDateFrom", // 账单时间起始
        "performanceDateTo" // 账单时间结束
      ];

      const hasFormData = this.checkFormFields(this.queryParams, fieldsToCheck);
      const hasSelection =
        this.multipleSelection && this.multipleSelection.length > 0;
      // 如果既没有勾选数据，也没有填写检索条件，则提示用户
      if (!hasSelection && !hasFormData) {
        this.$message.warning("请勾选表格数据或填写检索条件后再导出");
        return;
      }

      // 构建导出参数
      const exportParams = { ...this.queryParams };

      // 如果有勾选数据，优先使用勾选的数据
      if (hasSelection) {
        exportParams.ids = this.multipleSelection.map(item => item.id);
      }
      // 清理空值参数
      for (const key in exportParams) {
        if (
          exportParams[key] === "" ||
          exportParams[key] === null ||
          exportParams[key] === undefined
        ) {
          delete exportParams[key];
        }
      }
      exportPerformanceApi(exportParams)
        .then(res => {
          this.exportFile(
            res,
            "performance账单.xlsx",
            "application/vnd.ms-excel"
          );
          this.$message.success("导出成功");
        })
        .catch(err => {
          this.$message.error("导出失败");
        });
    },
    // 通用表单字段检查方法
    checkFormFields(formData, fields) {
      return fields.some(field => {
        const value = formData[field];

        // 检查数组类型
        if (Array.isArray(value)) {
          return value.length > 0;
        }

        // 检查其他类型：排除空字符串、null、undefined
        return value !== "" && value !== null && value !== undefined;
      });
    },
    // 批量搜索返点流水号/performanceID
    handleMulSearch(val) {
      if (!val) {
        this.mulSearchDialogData.show = true;
      } else {
        this.queryParams[this.keywordsType] = val.replace(/[,，\s]+/g, ",").replace(/^,+|,+$/g, "");
        this.handleQuery();
      }
    },
    saveMulSearch(data) {
      this.queryParams[this.keywordsType] = data.replace(/[,，\s]+/g, ",").replace(/^,+|,+$/g, "");
      this.handleQuery();
      this.mulSearchDialogData.show = false;
    },
  },
  filters:{
    // 金额格式化
    formatMoneyJc(val, item){
      if(item.isMoney){
        return formatMoney(val);
      }else if(item.isNumber){
        return formatNumbers(val);
      }else {
        return val;
      }

    }
  }
};
</script>

<style lang="scss" scoped>
.caledarbox{
  ::v-deep   .el-calendar__header{
    padding: 12px 15px !important;
  }
}
.tablecell-box {
  padding: 2px 0 !important;
  .cell {
    line-height: 23px !important;
  }
}
.calendar-day {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
  height: 100%;
  margin: 0 auto;
  cursor: pointer;
}
.is-selected {
  color: #fff;
  display: inline-block;
  width: 20px;
  height: 20px;
  border-radius: 100%;
  background-color: #1989fa;
  text-align: center;
  line-height: 20px;
  transition: background-color 0.7s ease;
  pointer-events: none;
}
.calendarDiv {
  transition: width 0.3s ease;
}
.registbox {
  width: 100%;
  display: flex;
  justify-content: space-between;
  .registbox-6 {
    position: relative;
    width: 308px;
    ::v-deep .el-calendar__title {
      font-size: 14px !important;
    }
    ::v-deep .el-calendar-table .el-calendar-day {
      height: 40px !important;
      padding: 0 !important;
      position: relative;
    }
    td {
      position: relative;
    }
  }
  .registbox-18 {
    width: calc(100% - 308px);
    .confirmedStyle {
      color: #67c23a;
    }
    .pendingStyle {
      color: #ec808d;
    }
  }
}
.mglf5 {
  margin-left: 5px;
}
.text-ov-158 {
  max-width: 158px;
  display: inline-block;
  text-overflow: ellipsis;
  overflow: hidden;
  white-space: nowrap;
  vertical-align: bottom;
}

.costfee-up {
  color: #00aaaa;
}
.costfee-down {
  color: #ec808d;
}
.costfee-box {
  display: inline-block !important;
  vertical-align: top !important;
}

.dashboard-container {
  margin-top: 15px;
  .dashboard-row {
    margin: 0 !important;
    display: flex;
    justify-content: space-between;
    flex-wrap: nowrap; // 强制不换行
  }

  .dashboard-card {
    padding: 16px;
    background: #fff;
    border-radius: 4px;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
    width:170px;
    height: 120px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    min-width: 0; // 防止内容溢出
  }

  .card-title {
    display: flex;
    align-items: center;
    font-size: 12px;
    color: #999;
    margin-bottom: 8px;

    i {
      margin-right: 4px;
      font-size: 14px;
      color: #666;
    }
  }

  .card-value {
    font-size: 20px;
    font-weight: bold;
    color: #333;
    margin-bottom: 8px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .card-trend {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 11px;
  }

  .trend-percent {
    display: flex;
    align-items: center;
    font-weight: 500;

    i {
      margin-right: 2px;
      font-size: 12px;
    }

    &.trend-up {
      color: #67c23a;
    }

    &.trend-down {
      color: #f56c6c;
    }
  }

  .trend-text {
    color: #999;
    font-size: 10px;
    white-space: nowrap;
  }

  // 响应式设计
  @media (max-width: 1200px) {
    .dashboard-container .card-value {
      font-size: 16px;
    }
    .dashboard-container .card-title {
      font-size: 11px;
    }
  }
}

.store-list-popover {
  .store-item {
    padding: 6px 4px 6px 0;
  }
  .store-list-body {
    max-height: 120px; // 设置最大高度
    overflow-y: auto; // 垂直滚动
    overflow-x: hidden; // 隐藏水平滚动

    // 自定义滚动条样式
    &::-webkit-scrollbar {
      width: 4px;
    }

    &::-webkit-scrollbar-track {
      background: #f1f1f1;
      border-radius: 2px;
    }

    &::-webkit-scrollbar-thumb {
      background: #c1c1c1;
      border-radius: 2px;

      &:hover {
        background: #a8a8a8;
      }
    }
  }
}
</style>
