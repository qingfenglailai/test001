<template>
  <div class="">
    <!-- 数据看板 -->
    <div class="dashboard-container">
      <el-row :gutter="20" class="dashboard-row">
        <el-col style="padding: 0 16px 0 0" :span="5">
          <div class="dashboard-card">
            <div class="card-title">
              <i class="el-icon-document"></i>
              <span class="monthStyle">{{dashboardData.preMonth}}</span> 月待审核会员返点总金额
            </div>
            <div class="card-value">$ {{ formatMoneyHandle(dashboardData.preMonthWaitConfirmPoint)}}</div>
          </div>
        </el-col>
        <el-col style="padding: 0 16px 0 0" :span="5">
          <div class="dashboard-card">
            <div class="card-title">
              <svg-icon icon-class="money"
                style="margin-right: 4px; font-size: 10px"
              />
              <span class="monthStyle">{{dashboardData.currentMonth}}</span> 月应返点
            </div>
            <div class="card-value">$ {{formatMoneyHandle(dashboardData.currentShouldPointTotal)}}</div>
          </div>
        </el-col>
        <el-col style="padding: 0 16px 0 0" :span="5">
          <div class="dashboard-card">
            <div class="card-title">
              <i class="el-icon-present"></i>
              <span class="monthStyle">{{dashboardData.currentMonth}}</span> 月待第一次返点
            </div>
            <div class="card-value">$ {{formatMoneyHandle(dashboardData.currentFirstPointTotal)}}</div>
          </div>
        </el-col>
        <el-col style="padding: 0 16px 0 0" :span="5">
          <div class="dashboard-card">
            <div class="card-title">
              <i class="el-icon-present"></i>
              <span class="monthStyle">{{dashboardData.currentMonth}}</span> 月待第二次返点
            </div>
            <div class="card-value">$ {{formatMoneyHandle(dashboardData.currentLastPointTotal)}}</div>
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
      <el-form-item label="来源时间" prop="">
        <div class="display-flex" style="margin-left: 3px">
          <el-date-picker
            v-model="queryParams.rebateDateFrom"
            style="width: 180px"
            size="small"
            placeholder="开始时间"
            value-format="yyyy-MM"
            type="month"
          ></el-date-picker>
          <span style="box-sizing: border-box; margin: 0 6px">至</span>
          <el-date-picker
            v-model="queryParams.rebateDateTo"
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
          @change="debouncedHandleQuery"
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
          v-model="queryParams.financeMenIds"
          clearable
          filterable
          reserve-keyword
          collapse-tags
          multiple
          placeholder="请选择"
          @change="debouncedHandleQuery"
        >
          <el-option
            v-for="(item, index) in cwListOption"
            :key="index"
            :value="item.userId"
            :label="item.nickName"
          ></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-select
          v-model="queryParams.status"
          size="small"
          placeholder="请选择"
          clearable
          filterable
          @change="handleQuery"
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
          v-model.trim="queryParams.rebateCodes"
          placeholder="回车可以批量搜索"
          clearable
          size="small"
          @keyup.enter.native="mulHandleQuery(queryParams.rebateCodes)"
        />
      </el-form-item>
      <el-form-item
        label="BS"
        v-if="isSeniorFlg"
      >
        <el-select
          size="small"
          v-model="queryParams.maintenanceMenIds"
          clearable
          filterable
          reserve-keyword
          collapse-tags
          multiple
          placeholder="请选择"
          @change="debouncedHandleQuery"
        >
          <el-option
            v-for="(item, index) in memberBsOptions"
            :key="index"
            :value="item.userId"
            :label="item.nickName"
          ></el-option>
        </el-select>

      </el-form-item>
      <el-form-item label="审核人" v-if="isSeniorFlg">
        <el-select
          size="small"
          v-model="queryParams.confirmByIds"
          clearable
          filterable
          reserve-keyword
          collapse-tags
          multiple
          placeholder="请选择"
          @change="debouncedHandleQuery"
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
          v-model="queryParams.levelIds"
          placeholder="请选择"
          clearable
          multiple
          collapse-tags
          filterable
          reserve-keyword
          size="small"
          @change="debouncedHandleQuery"
        >
          <el-option
            v-for="item in memberLevelOptions"
            :key="item.id"
            :label="item.levelZhName"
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
          v-model="queryParams.memberChangeStatus"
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

      <el-form-item label="返点状态" prop="pointItemStatus" v-if="isSeniorFlg">
        <el-select
          v-model="queryParams.pointItemStatus"
          size="small"
          placeholder="请选择"
          clearable
          filterable
          @change="handleQuery"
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
      <el-button type="primary" plain size="mini" @click="exportFlow" v-hasPermi="['point:button:export']"
        >导出</el-button
      >
      <el-button type="primary" plain size="mini" @click="batchReview" v-hasPermi="['point:button:batchReview']"
        >批量审核</el-button
      >
      <p class="currencyTip">币种: USD</p>
    </div>
    <!-- 列表 -->
    <el-table
      v-loading="loading"
      :data="tableData"
      ref="mainTableRef"
      :height="tableHeight"
      highlight-selection-row
      @selection-change="handleSelectionChange"
    >
      <el-table-column type="selection" fixed="left" width="55" />
      <el-table-column
        label="来源时间"
        align="center"
        prop="pointMonth"
        fixed="left"
        width="120"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        label="返点流水号"
        align="center"
        prop="rebateCode"
        width="160"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        label="客户代码"
        align="center"
        prop="cusCode"
        width="120"
        fixed="left"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        label="上月会员等级"
        align="center"
        width="120"
        prop="memberLevelPreMonth"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        align="center"
        prop="consumptionAmount"
        width="150"
        :show-overflow-tooltip="true"
      >
        <template #header>
          <span>
            月总消费
            <el-tooltip :content="`
            上月有效消费金额 = 上月 (产品费用 + 运费 - 退款) - 上月末未偿还欠款；\n
            以上月最后一日账户余额判定：余额≥0 无欠款，全部消费均为有效消费；\n
            余额＜0 有欠款时，统计次月 1-4 日充值还款总额；\n
            充值≥欠款：欠款全额结清，消费全部算有效；\n
            充值＜欠款：仅按实际充值抵扣欠款，剩余未还欠款需从消费中扣除，剩余部分计入有效消费。
            `" placement="top" popper-class="popbox-span">
              <i class="el-icon-question"></i>
            </el-tooltip>
          </span>
        </template>
        <template slot-scope="{ row }">
          <editableCell
            :readonly="row.status !== 0"
            :permission="['point:button:update']"
            :inputValue="row.consumptionAmount"
            isFormat
            :pointObject="{ isSet: true, isPlenBySelf: true }"
            :formatType="'money'"
            :type="'number'"
            @hdBlur="handleChBlur($event, row, 'consumptionAmount')"
          ></editableCell>
          <el-link
            style="font-size: 12px"
            type="primary"
            @click="toPerformance(row)"
            >详情</el-link
          >
        </template>
      </el-table-column>
      <el-table-column
        label="最新会员等级"
        align="center"
        prop="memberLevelCurrent"
        width="120"
        :show-overflow-tooltip="true"
      >
        <template slot-scope="{ row }">
          {{ row.memberLevelCurrent }}
          <i
            v-if="row.memberChangeStatus == -1"
            style="color: #f56c6c; font-weight: bold"
            class="el-icon-bottom"
          ></i>
          <i
            v-else-if="row.memberChangeStatus == 1"
            style="color: #67c23a; font-weight: bold"
            class="el-icon-top"
          ></i>
          <i v-else></i>
        </template>
      </el-table-column>
      <el-table-column
        label="返点比例"
        align="center"
        prop="rebateRate"
        width="120"
        :show-overflow-tooltip="true"
      >
        <template slot-scope="{ row }"> {{ row.rebateRate }} % </template>
      </el-table-column>
      <el-table-column
        label="会员返点总积分"
        align="center"
        prop="rebatePointTotal"
        width="120"
        :show-overflow-tooltip="true"
      >
        <template slot-scope="{ row }">
          {{ formatMoneyHandle(row.rebatePointTotal) }}
        </template>
      </el-table-column>
      <el-table-column
        label="第一次返点"
        align="center"
        prop="firstPoint"
        width="160"
        :show-overflow-tooltip="true"
      >
        <template slot-scope="{ row }">
          {{ formatMoneyHandle(row.firstPoint) }} <br />
          {{ row.firstPointTime }} <br />
          <span v-if="row.firstPointItemStatus == 0">未发放</span>
          <span v-else-if="row.firstPointItemStatus == 1">已发放</span>
          <span v-else-if="row.firstPointItemStatus == 2">
            <el-popover
              placement="top"
              trigger="hover"
              popper-class="failure-reason-popover"
              @show="handleShowFailureReason(row, 'first')"
            >
              <div v-if="row.isLoadingFirstFailureReason">
                <i class="el-icon-loading"></i> 加载中...
              </div>
              <div class="failReaseClass" v-else-if="row.firstFailureReason">
                {{ row.firstFailureReason }}
              </div>
              <div v-else>暂无失败原因</div>
              <span
                slot="reference"
                style="color: #f56c6c; cursor: pointer; font-size: 12px"
                >发放失败!</span
              >
            </el-popover>
          </span>
          <span v-else-if="row.firstPointItemStatus == 3">已过期</span>
          <span v-else-if="row.firstPointItemStatus == 5">已取消</span>
          <span v-else>已使用</span>
        </template>
      </el-table-column>
      <el-table-column
        label="第二次返点"
        align="center"
        prop="lastPoint"
        width="160"
        :show-overflow-tooltip="true"
      >
        <template slot-scope="{ row }">
          {{ formatMoneyHandle(row.lastPoint) }} <br />
          {{ row.lastPointTime }} <br />
          <span v-if="row.lastPointItemStatus == 0">未发放</span>
          <span v-else-if="row.lastPointItemStatus == 1">已发放</span>
          <span v-else-if="row.lastPointItemStatus == 2">
            <el-popover
              placement="top"
              trigger="hover"
              popper-class="failure-reason-popover"
              @show="handleShowFailureReason(row, 'second')"
            >
              <div v-if="row.isLoadingSecondFailureReason">
                <i class="el-icon-loading"></i> 加载中...
              </div>
              <div v-else-if="row.secondFailureReason" class="failReaseClass">
                {{ row.secondFailureReason }}
              </div>
              <div v-else class="no-reason">暂无失败原因</div>
              <span
                slot="reference"
                style="color: #f56c6c; cursor: pointer; font-size: 12px"
                >发放失败!</span
              >
            </el-popover>
          </span>
          <span v-else-if="row.lastPointItemStatus == 3">已过期</span>
          <span v-else-if="row.lastPointItemStatus == 5">已取消</span>
          <span v-else>已使用</span>
        </template>
      </el-table-column>
      <el-table-column
        label="发放记录"
        align="center"
        prop="ffjl"
        width="120"
        :show-overflow-tooltip="true"
      >
        <template slot-scope="{ row }">
          <el-popover
            placement="bottom"
            trigger="click"
            v-if="row.costType !== 0"
          >
            <el-table :data="ffdetailTableData" size="mini" max-height="200px">
              <el-table-column
                label=""
                prop=""
                min-width="120"
                align="center"
                :show-overflow-tooltip="true"
              >
                <template slot-scope="{ row }">
                  {{ row.pointType == "1" ? "第一次返点" : "第二次返点" }}
                </template>
              </el-table-column>
              <el-table-column
                label="积分(USD)"
                align="center"
                prop=""
                min-width="120"
                :show-overflow-tooltip="true"
              >
                <template slot-scope="{ row }">
                  {{ formatMoneyHandle(row.point) }}
                </template>
              </el-table-column>
              <el-table-column
                label="实际发放积分（币种）| 汇率"
                align="center"
                prop=""
                min-width="250"
                :show-overflow-tooltip="true"
              >
                <template slot="header" slot-scope="{ row }">
                    <span>实际发放积分（币种）| 汇率</span>
                    <el-tooltip placement="top">
                      <div slot="content">
                        实际发放积分=积分（USD）/汇率
                      </div>
                      <i
                      class="el-icon-question"
                      style="cursor: pointer;color: #909399;margin-left: 4px;"
                      ></i>
                    </el-tooltip>
                </template>
                <template slot-scope="{ row }">
                  <div>
                    <span style="vertical-align: middle;">{{ formatMoneyHandle(row.pointReal) }} {{ row.currency }}</span>
                    |
                    <span style="vertical-align: middle;">{{ row.exchangeRate }}</span>
                  </div>

                </template>
              </el-table-column>
              <el-table-column
                label="预计发放时间"
                align="center"
                prop="issueTime"
                min-width="160"
                :show-overflow-tooltip="true"
              >
              </el-table-column>
              <el-table-column
                label="实际发放时间"
                align="center"
                prop="issueAt"
                min-width="160"
                :show-overflow-tooltip="true"
              >
              </el-table-column>
              <el-table-column
                label="到期时间"
                align="center"
                prop="expireAt"
                min-width="160"
                :show-overflow-tooltip="true"
              >
              </el-table-column>
              <el-table-column
                label="积分抵扣"
                align="center"
                prop="consumedPoint"
                min-width="160"
                :show-overflow-tooltip="true"
              >
                <template slot-scope="{ row }">
                  {{ formatMoneyHandle(row.consumedPoint) }}
                </template>
              </el-table-column>
              <el-table-column
                label="过期积分"
                align="center"
                prop="expiredPoint"
                min-width="160"
                :show-overflow-tooltip="true"
              >
                <template slot-scope="{ row }">
                  {{ formatMoneyHandle(row.expiredPoint) }}
                </template>
              </el-table-column>
              <el-table-column
                label="状态"
                align="center"
                prop="status"
                min-width="120"
                :show-overflow-tooltip="true"
              >
                <template slot-scope="{ row }">
                  {{ getPointStatusText(row.status) }}
                </template>
              </el-table-column>
              <el-table-column
                label="PerformanceID"
                align="center"
                prop="performanceId"
                min-width="120"
                :show-overflow-tooltip="true"
              >
              </el-table-column>
            </el-table>
            <el-link
              slot="reference"
              style="font-size: 12px"
              type="primary"
              @click="lookDetail(row)"
              >查看详情</el-link
            >
          </el-popover>
        </template>
      </el-table-column>
      <el-table-column
        label="财务"
        align="center"
        prop="financeMen"
        width="120"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        label="BS"
        align="center"
        prop="maintenanceMen"
        width="120"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        label="状态"
        align="center"
        prop="status"
        width="120"
        :show-overflow-tooltip="true"
      >
        <template slot-scope="{ row }">
          <span class="status-badge" :style="getStatusStyle(row.status)">
            {{ getStatusText(row.status) }}
          </span>
        </template>
      </el-table-column>
      <el-table-column
        label="说明信息"
        align="center"
        prop="note"
        width="120"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        label="创建时间"
        align="center"
        prop="gmtCreate"
        width="150"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        label="审核人/时间"
        align="center"
        prop=""
        width="150"
        :show-overflow-tooltip="true"
      >
        <template slot-scope="{ row }">
          {{ row.confirmBy }} <br />
          {{ row.confirmAt }}
        </template>
      </el-table-column>
      <el-table-column
        label="操作"
        align="center"
        width="150"
        fixed="right"
        :show-overflow-tooltip="true"
      >
        <template slot-scope="{ row }">
          <el-button
            v-show="row.status == 0"
            size="mini"
            type="text"
            @click="reviewHandle(row)"
            v-hasPermi="['point:button:review']"
            >审核</el-button
          >
          <el-button
            v-show="row.status == 1 || row.status == 2"
            type="text"
            size="mini"
            @click="cancelPayout(row)"
            v-hasPermi="['point:button:cancelPayout']"
            >取消发放</el-button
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
      style="margin-top: 6px !important;"
    />
    <!-- 多选搜索组件弹窗 -->
    <MulSearchDialog
      mulTitle="批量查询"
      :show.sync="mulSearchDialogData.show"
      labelText="请输入返点流水号"
      @save="saveMulSearch"
    ></MulSearchDialog>
    <!-- 批量审核弹窗 -->
    <batch-review-dialog
      :visible.sync="batchReviewDialogData.show"
      :customer-count="batchReviewDialogData.cusCount"
      :total-amount="batchReviewDialogData.totalAmount"
      :detail-data="batchReviewDialogData.rebateDetailData"
      :review-type="batchReviewDialogData.type"
      @approve="handleApprove"
      @cancel-distribution="handleCancelDistribution"
    />
  </div>
</template>

<script>
import MulSearchDialog from "../../../billManage/billDetails/components/mulSearchDialog.vue";
import BatchReviewDialog from "./cmp/batchReviewDialog.vue";
import editableCell from "@/components/PageComponents/editableCell.vue";
import { listMerchantApi } from "@/api/pub/pubApi";
import { listUser } from "@/api/system/user";
import { formatMoney } from "@/utils/formatMoney";
import {
  listCusMemberApi,
  memberLevelApi,
  batchConfirmOrCancelApi,
  totalPointApi,
  pointRecordApi,
  updateConsumptionAmountApi,
  dataForBatchConfirmApi,
  failedMsgApi,
  exportCusMemberApi,
  cancelPayoutApi,
} from "@/api/memberManage/equityFlow";
export default {
  name: "RebateFlow",
  components: {
    MulSearchDialog,
    BatchReviewDialog,
    editableCell
  },
  props: {},
  data() {
    return {
      total: 10,
      loading: false,
      tableData: [],
      ffdetailTableData: [], // 发放记录列表
      isSeniorFlg: false, // 是否展开高级搜索
      pageSizes: [30, 50, 100],
      tableHeight: 320,
      queryParams: {
        current: 1,
        size: 100,
        rebateDateFrom: "",
        rebateDateTo: "",
        rebateCodes: "",
        cusIds: [],
        financeMenIds: [],
        confirmByIds: [],
        levelIds: [],
        memberChangeStatus: "",
        status: "",
        pointItemStatus: "",
        maintenanceMenIds: [],
      },
      cloneQueryParams: {},
      dashboardData: [], // 返点看板数据
      endPickerOptions: {
        disabledDate: time => {
          if (!this.queryParams.rebateDateFrom) {
            return false;
          }
          return (
            time.getTime() < new Date(this.queryParams.rebateDateFrom).getTime()
          );
        }
      },
      mulSearchDialogData: {
        show: false
      },
      memberBsOptions: [], // BS option
      merchantOptions: [], // 商户option
      cwListOption: [], // 财务option
      memberLevelOptions: [], // 会员等级option
      levelChangeOptions: [
        { value: "1", label: "升级" },
        { value: "-1", label: "降级" },
        { value: "0", label: "不变" }
      ], // 等级变更option
      equityFlowStatusOptions: [], // 权益流水状态option字典
      rebateStatusOptions: [], // 返点状态option字典
      multipleSelection: [], // 多选
      batchReviewDialogData: {
        show: false,
        cusCount: 0,
        totalAmount: 0,
        rebateDetailData: {},
        type: "single"
      },
      // 状态文案配置
      statusConfig: {
        0: { text: "待审核", color: "#F56C6C" },
        1: { text: "审核通过", color: "#409EFF" },
        2: { text: "部分发放", color: "#E6A23C" },
        3: { text: "已完成", color: "#67C23A" },
        4: { text: "已取消", color: "#909399" }
      },
      pointStatusConfig: {
        0: { text: "未发放", color: "#F56C6C" },
        1: { text: "已发放", color: "#67C23A" },
        3: { text: "已过期", color: "#909399" },
        2: { text: "发放失败", color: "#F56C6C"},
        4: { text: "已使用", color: "#F56C6C"},
        5: { text: "已取消", color: "#909399" }
      }
    };
  },
  mounted() {
    this.getBsListUserOptions();
    this.setDefaultDateRange();
    this.getMerchantOptions();
    this.getmMmberLevelOptions();
    this.getListUserOptions();
    this.getDictData();
    this.getDashboardData();
    this.handleQuery();
    this.cloneQueryParams = this._.cloneDeep(this.queryParams);
    // 创建防抖查询方法，300ms延迟
     this.debouncedHandleQuery = this.debounce(this.handleQuery, 300);
    window.onresize = () => {
      this.layoutTableHeight();
    };
  },
  activated() {
    this.$nextTick(() => {
      this.layoutTableHeight();
    })
  },
  methods: {
    getList() {
      const params = { ...this.queryParams };
      for (const key in params) {
        if (params[key] == "") {
          delete params[key];
        }
      }
      if(params.rebateCodes){
        params.rebateCodes = params.rebateCodes.replace(/[,，\s]+/g, ",").replace(/^,+|,+$/g, "");
      }
      this.loading = true;
      listCusMemberApi(params).then(res => {
        this.tableData = res.data.records;
        this.total = Number(res.data.total);
        this.loading = false;
        this.layoutTableHeight();
      });
    },
    handleQuery() {
      this.queryParams.current = 1;
      this.getList();
    },
    resetQuery() {
      this.queryParams = this._.cloneDeep(this.cloneQueryParams);
      this.handleQuery();
    },
    getDashboardData() {
      totalPointApi().then(res => {
        this.dashboardData = res.data;
      });
    },
    // 初始化默认时间范围为上个月
    setDefaultDateRange() {
      const now = new Date();
      const startDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const endDate = new Date(now.getFullYear(), now.getMonth(), 0);
      this.queryParams.rebateDateFrom = this.formatDate(startDate);
      this.queryParams.rebateDateTo = this.formatDate(endDate);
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
        // this.queryParams.rebateCodes = val.replace(/[，\n]/g, ",");
        this.queryParams.rebateCodes = val.replace(/[,，\s]+/g, ",").replace(/^,+|,+$/g, "");
        this.handleQuery();
      }
    },
    saveMulSearch(data) {
      // this.queryParams.rebateCodes = data.replace(/[，\n]/g, ",");
      this.queryParams.rebateCodes = data.replace(/[,，\s]+/g, ",").replace(/^,+|,+$/g, "");
      this.handleQuery();
      this.mulSearchDialogData.show = false;
    },
    // 获取商户列表
    getMerchantOptions() {
      listMerchantApi().then(res => {
        this.merchantOptions = res.data;
      });
    },
    //
    getmMmberLevelOptions() {
      memberLevelApi().then(res => {
        this.memberLevelOptions = res.data;
      });
    },
    // 获取人员信息
    getListUserOptions() {
      listUser({}).then(res => {
        this.cwListOption = res.rows || []; // 财务
      });
    },
    // 获取业务维护BS成员
    async getBsListUserOptions() {
      const peo1 = await listUser({
        pageNum: 1,
        pageSize: 999,
        deptId: 205
      }).then(res=>{return  res.rows || []})
      const peo2 = await listUser({
        pageNum: 1,
        pageSize: 999,
        deptId: 208
      }).then(res=>{return  res.rows || []})
      const allPeo = [...peo1,...peo2];
      this.memberBsOptions = allPeo;
    },
    // 获取字典数据
    getDictData() {
      this.getDicts("points_flow_status").then(res => {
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
        this.layoutTableHeight();
      });
    },
    // 表格高度自适应
    layoutTableHeight() {
      let _this = this;
      let t = setTimeout(() => {
        clearTimeout(t);
        // 如果来自子系统 需要高度少减去50px
        const isShowTop = _this.$store.state.settings.showTop;
        let hnum = _this.$refs.queryFormRef.$el.offsetHeight;
        const ewNumHeight= isShowTop?0:-80;
        _this.tableHeight = `calc(100vh - ${520 + hnum + ewNumHeight}px)`;
        _this.$refs.mainTableRef.doLayout();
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
          .$confirm("是否确认导出所选积分返点流水数据?", {
            confirmButtonText: "确定",
            cancelButtonText: "取消",
            type: "warning"
          })
          .then(function () {
            exportCusMemberApi(exportParams).then(res => {
              that.exportFile(res, "积分返点流水.xlsx", "application/vnd.ms-excel");
            });
          });
      }
    },
    // 批量审核
    batchReview() {
      // const params = { ...this.queryParams };
      // for (const key in params) {
      //   if (params[key] == "") {
      //     delete params[key];
      //   }
      // }
      // const excludeFields = ["current", "size"];
      // const result = this.checkRequiredFields(params, excludeFields);
      // if (this.multipleSelection.length == 0 && !result) {
      //   this.$message.warning("请勾选或者按照条件筛选需要审核的数据");
      // } else {
      //   const reviewParams =
      //     this.multipleSelection.length == 0
      //       ? params
      //       : { ids: this.multipleSelection };
      //   // hhhApi(reviewParams).then(res => {
      //   // this.batchReviewDialogData.show = true;
      //   // });
      // }
      if (this.multipleSelection.length == 0) {
        this.$message.warning("请勾选或者按照条件筛选需要审核的数据");
      } else {
        const pendingReviewData = this.tableData.filter(item =>
          this.multipleSelection.includes(item.id) && item.status == 0
        );

        if (pendingReviewData.length === 0) {
          this.$message.warning("请选择待审核的数据进行批量审核");
          return;
        }

        // 只传递待审核记录的ID给后端
        const pendingReviewIds = pendingReviewData.map(item => item.id);

        this.batchReviewDialogData.show = true;
        this.batchReviewDialogData.type = "batch";
        const params = { ids: pendingReviewIds };

        dataForBatchConfirmApi(params).then(res => {
          console.log(res.data, "审核");
          this.batchReviewDialogData.cusCount = res.data.cusCount;
          this.batchReviewDialogData.totalAmount = res.data.totalPoint;
        });
      }
    },
    // 单个审核
    reviewHandle(data) {
      this.batchReviewDialogData.show = true;
      this.batchReviewDialogData.type = "single";
      this.batchReviewDialogData.rebateDetailData = data;
      this.batchReviewDialogData.cusCount = data.cusCode;
      this.batchReviewDialogData.totalAmount = data.rebatePointTotal;
    },
    // 统一处理审核操作
    handleReviewAction(data, confirmFlag, successMessage) {
      const params = {
        ids: data.reviewType === "single" ? [data.id] : this.multipleSelection,
        note: data.description,
        confirmFlag: confirmFlag
      };
      batchConfirmOrCancelApi(params).then(res => {
        this.$message.success(successMessage);
        this.batchReviewDialogData.show = false;
        this.handleQuery();
      });
    },
    // 审核通过
    handleApprove(data) {
      this.handleReviewAction(data, true, "批量审核成功");
    },
    // 审核取消发放
    handleCancelDistribution(data) {
      this.handleReviewAction(data, false, "取消发放成功");
    },
    // 审核取消
    handleCancel() {
      this.batchReviewDialogData.show = false;
    },
    // 列表表格编辑失焦
    handleChBlur(info, row, key) {
      row[key] = info;
      const params = {
        consumptionAmount: row.consumptionAmount,
        id: row.id
      };
      updateConsumptionAmountApi(params).then(res => {
        this.$message.success("月总消费更新成功");
        this.handleQuery();
      });
    },
    // 查看发放记录详情
    lookDetail(data) {
      pointRecordApi(data.id).then(res => {
        this.ffdetailTableData = res.data;
      });
    },
    // 获取状态文本
    getStatusText(status) {
      return this.statusConfig[status]?.text || "未知状态";
    },
    // 获取返点状态文本
    getPointStatusText(status) {
      return this.pointStatusConfig[status]?.text || "未知状态";
    },

    // 获取状态样式
    getStatusStyle(status) {
      return {
        color: this.statusConfig[status]?.color || "#E6A23C"
      };
    },
    // 跳转performance页面
    toPerformance(data) {
      this.$router.push({
        path: "/Bill/Performance",
        query: {
          pointMonth: data.pointMonth,
          cusId: data.cusId
        }
      })

    },
    formatMoneyHandle1(money) {
      return formatMoney(money, 4);
    },
    formatMoneyHandle(money) {
      return formatMoney(money, 2);
    },
    // 金额格式化
    // formatMoneyHandle3(money) {
    //   if (money === null || money === undefined || money === '') {
    //       return formatMoney(money, 4);
    //     }
    //     const moneyStr = money.toString();
    //     const decimalPlaces = moneyStr.includes('.') ? moneyStr.split('.')[1].length : 0;
    //     return formatMoney(money, decimalPlaces);
    // },
    // 获取发放失败原因
    handleShowFailureReason(row, type) {
      const loadingKey = `isLoading${
        type === "first" ? "First" : "Second"
      }FailureReason`;
      const reasonKey = `${type === "first" ? "first" : "second"}FailureReason`;
      // 如果已经有失败原因或正在加载，则不重复请求
      if (row[reasonKey] !== undefined || row[loadingKey]) {
        return;
      }
      const rebateId =
        type === "first" ? row.firstPointItemId : row.lastPointItemId;
      this.$set(row, loadingKey, true);
      // 调用API获取失败原因
      failedMsgApi(rebateId)
        .then(res => {
          this.$set(row, reasonKey, res.data.content || res.data);
        })
        .finally(() => {
          this.$set(row, loadingKey, false);
        });
    },
    debouncedHandleQuery() {},
    // 防抖工具方法
    debounce(func, wait) {
      let timeout;
      return function executedFunction(...args) {
        const later = () => {
          clearTimeout(timeout);
          func.apply(this, args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
      };
    },
    // 取消发放
    cancelPayout(row){
      this.$confirm("请确定要取消发放吗？", "提示", {
        confirmButtonText: "确认",
        cancelButtonText: "取消",
        type: "warning"
      }).then(() => {
        console.log(row.id,'这');

        cancelPayoutApi(row.id).then(() => {
          this.$message.success("取消发放成功");
          this.getList();
        }).catch(() => {});
      }).catch(() => {});
    },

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
  vertical-align: inherit;
  color: #666;
  font-weight: bold;
}
.status-badge {
  font-size: 12px;
}
.monthStyle{
  font-size: 16px; font-weight: 600; color: #409eff;margin-right: 4px;
}
</style>
<style lang="scss" >
.popbox-span {
  white-space: pre-line;
}
.failure-reason-popover {
  // max-width: 180px !important;
  .failReaseClass {
    max-height: 100px;
    max-width: 180px;
    padding: 0 20px 0 10px;
    overflow-y: auto !important;
    overflow-x: hidden !important;
    word-wrap: break-word;
    line-height: 1.5;
    white-space: normal;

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
