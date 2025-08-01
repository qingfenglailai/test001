<template>
  <div class="app-container">
    <div class="registbox">
      <div class="registbox-6">
        <el-calendar v-model="caleOpDate" v-show="isTransLR">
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
          <el-form-item label="财务">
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
        <div class="dashboard-container">
          <el-row :gutter="16" class="dashboard-row">
            <el-col>
              <div class="cardTitle">
                <i class="el-icon-s-order"></i> 单量
              </div>
              <div class="row-data">{{ amountAndRateData.orderNum }}</div>
              <div>
                <p style="display: inline-block">
                  <span
                    style="color: #fe5500"
                    v-if="amountAndRateData.orderNumPercent < 0"
                  >
                    <i class="el-icon-caret-bottom"></i>
                    {{ amountAndRateData.orderNumPercent }} %
                  </span>
                  <span style="color: #67c23a" v-else>
                    <i class="el-icon-caret-top"></i>
                    {{ amountAndRateData.orderNumPercent }} %
                  </span>
                </p>
                <p class="comparison-text">
                  环比<span>{{ amountAndRateData.percentType }}</span>
                </p>
              </div>
            </el-col>
            <el-col>
              <div class="cardTitle">
                <i class="el-icon-s-order"></i> 充值金额
              </div>
              <div class="row-data">{{ amountAndRateData.paymentDeposit }}</div>
              <div>
                <p style="display: inline-block">
                  <span
                    style="color: #fe5500"
                    v-if="amountAndRateData.paymentDepositPercent < 0"
                  >
                    <i class="el-icon-caret-bottom"></i>
                    {{ amountAndRateData.paymentDepositPercent }} %
                  </span>
                  <span style="color: #67c23a" v-else>
                    <i class="el-icon-caret-top"></i>
                    {{ amountAndRateData.paymentDepositPercent }} %
                  </span>
                </p>
                <p class="comparison-text">
                  环比<span>{{ amountAndRateData.percentType }}</span>
                </p>
              </div>
            </el-col>
            <el-col>
              <div class="cardTitle">
                <i class="el-icon-s-order"></i> 会员返点
              </div>
              <div class="row-data">{{ amountAndRateData.rebateAmount }}</div>
              <div>
                <p style="display: inline-block">
                  <span
                    style="color: #fe5500"
                    v-if="amountAndRateData.rebateAmountPercent < 0"
                  >
                    <i class="el-icon-caret-bottom"></i>
                    {{ amountAndRateData.rebateAmountPercent }} %
                  </span>
                  <span style="color: #67c23a" v-else>
                    <i class="el-icon-caret-top"></i>
                    {{ amountAndRateData.rebateAmountPercent }} %
                  </span>
                </p>
                <p class="comparison-text">
                  环比<span>{{ amountAndRateData.percentType }}</span>
                </p>
              </div>
            </el-col>
            <el-col>
              <div class="cardTitle">
                <i class="el-icon-s-order"></i> 退款金额
              </div>
              <div class="row-data">{{ amountAndRateData.refundAmount }}</div>
              <div>
                <p style="display: inline-block">
                  <span
                    style="color: #fe5500"
                    v-if="amountAndRateData.refundAmountPercent < 0"
                  >
                    <i class="el-icon-caret-bottom"></i>
                    {{ amountAndRateData.refundAmountPercent }} %
                  </span>
                  <span style="color: #67c23a" v-else>
                    <i class="el-icon-caret-top"></i>
                    {{ amountAndRateData.refundAmountPercent }} %
                  </span>
                </p>
                <p class="comparison-text">
                  环比<span>{{ amountAndRateData.percentType }}</span>
                </p>
              </div>
            </el-col>
            <el-col>
              <div class="cardTitle">
                <i class="el-icon-s-order"></i> 产品费
              </div>
              <div class="row-data">{{ amountAndRateData.purchaseCost }}</div>
              <div>
                <p style="display: inline-block">
                  <span
                    style="color: #fe5500"
                    v-if="amountAndRateData.purchaseCostPercent < 0"
                  >
                    <i class="el-icon-caret-bottom"></i>
                    {{ amountAndRateData.purchaseCostPercent }} %
                  </span>
                  <span style="color: #67c23a" v-else>
                    <i class="el-icon-caret-top"></i>
                    {{ amountAndRateData.purchaseCostPercent }} %
                  </span>
                </p>
                <p class="comparison-text">
                  环比<span>{{ amountAndRateData.percentType }}</span>
                </p>
              </div>
            </el-col>
            <el-col>
              <div class="cardTitle">
                <i class="el-icon-s-order"></i> 运费
              </div>
              <div class="row-data">{{ amountAndRateData.shippingCost }}</div>
              <div>
                <p style="display: inline-block">
                  <span
                    style="color: #fe5500"
                    v-if="amountAndRateData.shippingCostPercent < 0"
                  >
                    <i class="el-icon-caret-bottom"></i>
                    {{ amountAndRateData.shippingCostPercent }} %
                  </span>
                  <span style="color: #67c23a" v-else>
                    <i class="el-icon-caret-top"></i>
                    {{ amountAndRateData.shippingCostPercent }} %
                  </span>
                </p>
                <p class="comparison-text">
                  环比<span>{{ amountAndRateData.percentType }}</span>
                </p>
              </div>
            </el-col>
            <el-col>
              <div class="cardTitle">
                <i class="el-icon-s-order"></i> 佣金
              </div>
              <div class="row-data">{{ amountAndRateData.commissionAmount }}</div>
              <div>
                <p style="display: inline-block">
                  <span
                    style="color: #fe5500"
                    v-if="amountAndRateData.commissionAmountPercent < 0"
                  >
                    <i class="el-icon-caret-bottom"></i>
                    {{ amountAndRateData.commissionAmountPercent }} %
                  </span>
                  <span style="color: #67c23a" v-else>
                    <i class="el-icon-caret-top"></i>
                    {{ amountAndRateData.commissionAmountPercent }} %
                  </span>
                </p>
                <p class="comparison-text">
                  环比<span>{{ amountAndRateData.percentType }}</span>
                </p>
              </div>
            </el-col>
            <el-col>
              <div class="cardTitle">
                <i class="el-icon-s-order"></i> 期末金额
              </div>
              <div class="row-data">{{ amountAndRateData.balanceEnd }}</div>
              <div>
                <p style="display: inline-block">
                  <span
                    style="color: #fe5500"
                    v-if="amountAndRateData.balanceEndPercent < 0"
                  >
                    <i class="el-icon-caret-bottom"></i>
                    {{ amountAndRateData.balanceEndPercent }} %
                  </span>
                  <span style="color: #67c23a" v-else>
                    <i class="el-icon-caret-top"></i>
                    {{ amountAndRateData.balanceEndPercent }} %
                  </span>
                </p>
                <p class="comparison-text">
                  环比<span>{{ amountAndRateData.percentType }}</span>
                </p>
              </div>
            </el-col>
          </el-row>
        </div>

        <div style="margin: 20px 0">
          <el-button size="mini" type="primary" @click="handleCreatRow"
            >新增</el-button
          >
          <el-button size="mini" type="primary">导出</el-button>
          <el-button size="mini" type="primary">添加Balnce</el-button>
          <el-button size="mini" type="primary" @click="turnToUsdHandle"
            >生成美元</el-button
          >
          <el-button size="mini" type="primary" @click="batchConfirmHandle"
            >确认账单</el-button
          >
          <el-button size="mini" type="primary" @click="batchUnConfirmHandle"
            >取消确认</el-button
          >
          <el-button
            size="mini"
            type="primary"
            plain
            @click="changeCurrency('CNY')"
            >CNY</el-button
          >
          <el-button
            size="mini"
            type="primary"
            plain
            @click="changeCurrency('USD')"
            >USD</el-button
          >
          <el-button
            size="mini"
            type="primary"
            plain
            @click="changeCurrency('DEFAULT')"
            >原币</el-button
          >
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
                :rowItemObj="row"
                :rowKeyName="'cusCode'"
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
            align="center"
            prop="storeIds"
            width="200"
          >
            <template slot-scope="scope">
              <span class="text-ov-158">{{ scope.row.storesStr }}</span>
              <i
                class="el-icon-edit"
                :class="`${scope.row.storesStr ? 'mglf5' : ''}`"
                style="color: #409eff; cursor: pointer"
                @click="handleEditStore(scope.row, scope.$index)"
              ></i>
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
            label="单量"
            align="center"
            prop="orderNum"
            width="110"
            :show-overflow-tooltip="true"
          >
            <template slot-scope="{ row }"> </template>
          </el-table-column>
          <el-table-column
            label="期初余额"
            align="center"
            prop="balanceStart"
            width="110"
            :show-overflow-tooltip="true"
          >
            <template slot-scope="{ row }">
              <InputNumber
                v-if="!row.id || row.firstRecord"
                v-model="row.balanceStart"
                size="small"
                placeholder="请输入期初余额"
              ></InputNumber>
              <span v-else> {{ row.balanceStart }}</span>
            </template>
          </el-table-column>
          <el-table-column
            label="充值金额"
            align="center"
            prop="paymentDeposit"
            width="110"
            :show-overflow-tooltip="true"
          >
            <template slot-scope="{ row }">
              <span :class="isArrowColor(row.paymentDeposit)">{{
                isArrowGe(row.paymentDeposit)
              }}</span>
              <editableCell
                class="costfee-box"
                :class="isArrowColor(row.paymentDeposit)"
                :inputValue="row.paymentDeposit"
                @hdBlur="handleChBlurByCost($event, row, 'paymentDeposit')"
              ></editableCell>
            </template>
          </el-table-column>
          <el-table-column
            label="返点"
            align="center"
            prop="rebateAmount"
            width="110"
            :show-overflow-tooltip="true"
          >
            <template slot-scope="{ row }">
              <span :class="isArrowColor(row.rebateAmount)"
                >{{ isArrowGe(row.rebateAmount) }}{{ row.rebateAmount }}</span
              >
            </template>
          </el-table-column>
          <el-table-column
            label="退款金额"
            align="center"
            prop="refundAmount"
            width="110"
            :show-overflow-tooltip="true"
          >
            <template slot-scope="{ row }">
              <span :class="isArrowColor(row.refundAmount)">{{
                isArrowGe(row.refundAmount)
              }}</span>
              <editableCell
                class="costfee-box"
                :class="isArrowColor(row.refundAmount)"
                :inputValue="row.refundAmount"
                @hdBlur="handleChBlurByCost($event, row, 'refundAmount')"
              ></editableCell>
            </template>
          </el-table-column>
          <el-table-column
            label="产品费?"
            align="center"
            prop="purchaseCost"
            width="110"
            :show-overflow-tooltip="true"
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
              <span :class="isArrowColor(row.purchaseCost)">{{
                isArrowGe(row.purchaseCost)
              }}</span>
              <editableCell
                class="costfee-box"
                :class="isArrowColor(row.purchaseCost)"
                :inputValue="row.purchaseCost"
                @hdBlur="handleChBlurByCost($event, row, 'purchaseCost')"
              ></editableCell>
            </template>
          </el-table-column>
          <el-table-column
            label="运费?"
            align="center"
            prop="shippingCost"
            width="110"
            :show-overflow-tooltip="true"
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
              <span :class="isArrowColor(row.shippingCost)">{{
                isArrowGe(row.shippingCost)
              }}</span>
              <editableCell
                class="costfee-box"
                :class="isArrowColor(row.shippingCost)"
                :inputValue="row.shippingCost"
                @hdBlur="handleChBlurByCost($event, row, 'shippingCost')"
              ></editableCell>
            </template>
          </el-table-column>
          <el-table-column
            label="佣金"
            align="center"
            prop="commissionAmount"
            width="110"
            :show-overflow-tooltip="true"
          >
            <template slot-scope="{ row }">
              <span :class="isArrowColor(row.commissionAmount)">{{
                isArrowGe(row.commissionAmount)
              }}</span>
              <editableCell
                class="costfee-box"
                :class="isArrowColor(row.commissionAmount)"
                :inputValue="row.commissionAmount"
                @hdBlur="handleChBlurByCost($event, row, 'commissionAmount')"
              ></editableCell>
            </template>
          </el-table-column>
          <el-table-column
            label="期末余额"
            align="center"
            prop="balanceEnd"
            width="110"
            :show-overflow-tooltip="true"
          >
            <template slot-scope="{ row }">
              <span :class="isArrowColor(row.balanceEnd)"
                >{{ isArrowGe(row.balanceEnd) }}{{ row.balanceEnd }}</span
              >
            </template>
          </el-table-column>
          <el-table-column
            label="确认人/确认时间"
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
            <template slot-scope="{ row }">
              <el-button
                type="text"
                v-if="row.status != 1"
                @click="deleteRow(row)"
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
      v-model="modelStoreInfo.currentSelectedStores"
      :cusId="modelStoreInfo.cusId"
      @confirm="handleStoreConfirm"
    ></StoreSelector>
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
  deletePerformanceApi
} from "@/api/billManage/performance";
import CancelConfirmDialog from "./components/cancelConfirmDialog.vue";
import moment from "moment";
import StoreSelector from "@/views/billManage/performance/components/StoreSelector.vue";
import editableCell from "@/components/PageComponents/editableCell.vue";
import InputNumber from "@/components/InputNumber/index.vue";
export default {
  name: "Performance",
  components: {
    InputNumber,
    StoreSelector,
    editableCell,
    CancelConfirmDialog
  },
  props: {},
  data() {
    return {
      multipleSelection: [], // 多选
      modelStoreInfo: {
        show: false,
        cusId: "",
        currentSelectedStores: [] // 当前已选店铺
      }, // 店铺弹框信息
      rowItem: null, // 当前行数据
      rowItemIndex: -1, // 当前行下标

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
        hasRemark: "",
        status: "",
        performanceDateFrom: "",
        performanceDateTo: "",
        balanceEndFrom: "",
        balanceEndTo: "",
        currency: "DEFAULT", // 币种
        ids: "",
        remark: "" // 取消原因
      },
      cloneQueryParams: {},
      merchantOptions: [], // 商户option
      storeOptions: [], // 店铺option
      cwListOption: [], // 财务option
      amountAndRateData: {} // 环比数据
    };
  },
  mounted() {
    this.handleCureChange();
    this.getMerchantOptions();
    this.getDictOptionData();
    this.getStoreOptions();
    this.getList();
    this.getAmountAndRate();
    this.cloneQueryParams = this._.cloneDeep(this.queryParams);
    window.onresize = () => {
      this.layoutTableHeight();
    };
  },
  computed: {
    // 用于计算当前值的上升和下降
    isArrowColor() {
      return costFee => {
        if (!costFee || costFee == 0) {
          return "costfee-down";
        }
        return costFee > 0 ? "costfee-up" : "costfee-down";
      };
    },
    isArrowGe() {
      return costFee => {
        if (!costFee || costFee == 0) {
          return "";
        }
        return costFee > 0 ? "+" : "-";
      };
    }
  },
  methods: {
    getList() {
      this.loading = true;
      if (this.queryParams.performanceDate != null) {
        this.queryParams.performanceDate = moment(
          new Date(this.queryParams.performanceDate).getTime()
        ).format("YYYY-MM-DD");
      }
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
      if (this.queryParams.performanceDate != null) {
        this.queryParams.performanceDate = moment(
          new Date(this.queryParams.performanceDate).getTime()
        ).format("YYYY-MM-DD");
      }
      amountAndRateApi(this.queryParams).then(res => {
        this.amountAndRateData = res.data || {}; // 启用数据赋值
      });
    },
    // 获取箭头图标
    getArrowIcon(percent) {
      return percent > 0 ? "el-icon-arrow-up" : "el-icon-arrow-down";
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
      this.handleQuery();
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
      const times = this.parseTime(this.caleOpDate, "{y}-{m}-{d}");
      const Obj = {
        performanceDate: times,
        balanceStart: 0, // 期初余额
        commissionAmount: 0, // 佣金金额
        cusCode: "", // 客户编码
        cusId: 0, // 客户id
        orderNum: 0, // 订单数
        paymentDeposit: 0, // 充值金额
        purchaseCost: 0, // 产品费
        rebateAmount: 0, // 返点金额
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
      if (!row.cusCode) {
        this.$message.warning("请先选择客户");
        return;
      }
      if (!row.storeIds.length) {
        this.$message.warning("请先选择店铺");
        return;
      }
      if (!row.balanceStart) {
        this.$message.warning("请先填写期初余额");
        return;
      }
      if (!row.id) {
        addPerformanceApi(row)
          .then(res => {
            this.$message.success("创建成功");
            this.getList();
          })
          .catch(err => {
            this.$message.error("创建失败：", err.msg);
          });
      } else {
        updatePerformanceApi(row)
          .then(res => {
            this.$message.success("修改成功");
            this.getList();
          })
          .catch(err => {
            this.$message.error("修改失败：", err.msg);
          });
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
    // 获取店铺列表
    getStoreOptions() {
      listStoreApi().then(res => {
        this.storeOptions = res.data;
      });
    },
    changeCus(data) {
      this.queryParams.storeIds = "";
      listByCustomerIds(data).then(res => {
        this.storeOptions = res.data || [];
      });
      this.handleQuery();
    },
    // 表格高度自适应
    layoutTableHeight() {
      // let _this = this;
      // let t = setTimeout(() => {
      //   clearTimeout(t);
      //   let hnum = _this.$refs.queryFormRef.$el.offsetHeight;
      //   _this.tableHeight = `calc(100vh - ${220 + hnum}px)`;
      //   _this.$refs.mainTableRef.doLayout();
      // }, 400);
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
      addPerformanceApi(row).then(res => {
        this.$message.success("新增成功");
        this.handleQuery();
      });
    },
    // 表格编辑客户
    handleChBlur(info, rowItem) {
      if (rowItem.id) {
        const matchedMerchant = this.merchantOptions.find(
          item => item.cusCode === info
        );
        if (matchedMerchant) {
          rowItem.cusId = matchedMerchant.id;
        }
        updatePerformanceApi(rowItem).then(res => {
          this.$message.success("客户修改成功");
          this.handleQuery();
        });
      }
    },
    // 删除
    deleteRow(row) {
      this.$confirm("此操作将永久删除该数据, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      })
        .then(() => {
          deletePerformanceApi(row.id)
            .then(res => {
              this.$message.success("删除成功");
              this.getList();
            })
            .catch(err => {
              this.$message.error("删除失败：", err.msg);
            });
        })
        .catch(() => {
          this.$message({
            type: "info",
            message: "已取消删除"
          });
        });
    },
    // 店铺修改弹框
    handleEditStore(row, index) {
      if (!row.cusCode) {
        this.$message.warning("请先选择客户");
        return;
      }
      this.rowItem = row;
      this.rowItemIndex = index;
      this.modelStoreInfo.show = true;
    },
    // 店铺修改弹框-确认选择
    handleStoreConfirm(list) {
      this.tableData[this.rowItemIndex].storeIds = list.map(item => item.id);
      this.tableData[this.rowItemIndex].stores = list.map(item => item.name);
      this.tableData[this.rowItemIndex].storesStr =
        this.tableData[this.rowItemIndex].stores.join(",");
      console.log(this.tableData);
    },
    // 费用
    handleChBlurByCost(info, row, key) {
      console.log(info, row);
      row[key] = info;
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
    }
  }
};
</script>

<style lang="scss" scoped>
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
  height: 100%;
  margin: 0 auto;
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
    }
  }
  .registbox-18 {
    width: calc(100% - 308px);
    .confirmedStyle {
      color: #409eff;
    }
    .pendingStyle {
      color: green;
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
  margin-top: 20px;
  padding: 15px 20px;
  border: 1px solid #eee;
  border-radius: 8px;
  .dashboard-row {
    display: flex;
    justify-content: space-around;
  }
  .row-data {
    font-size: 32px;
    margin: 8px 6px 0 8px;
    color: #666;
  }
  .cardTitle{
    color: #606266; 
    font-size: 14px;
  }
  .comparison-text {
    display: inline-block;
    font-size: 14px;
    color: #ccc;
    margin-left: 6px;
  }
}
</style>
