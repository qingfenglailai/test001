<template>
  <div class="app-container">
    <!-- 表单 -->
    <el-form
      :model="queryParams"
      ref="queryForm"
      :inline="true"
      class="formbox"
      label-width="70px"
    >
      <el-form-item label="1688订单号" label-width="90px">
        <el-input
            v-model.trim="queryParams.orderNo"
            placeholder="回车Enter批量搜索"
            clearable
            style="width: 200px"
            size="small"
            @keyup.enter.native="mulHandleQuery(queryParams.orderNo,'orderNo')"
          />
      </el-form-item>
      <el-form-item label="采购单号" label-width="70px">
        <el-input
            v-model.trim="queryParams.purchase1688OrderCode"
            placeholder="回车Enter批量搜索"
            clearable
            style="width: 200px"
            size="small"
            @keyup.enter.native="mulHandleQuery(queryParams.purchase1688OrderCode,'purchase1688OrderCode')"
          />
      </el-form-item>

      <el-form-item label="">
        <!-- 1688订单等查询 -->
        <div class="display-flex">
          <div style="width: 120px; text-align: right">
            <el-dropdown
              @command="
                (cmd, ...args) => this.handleCommand(cmd, 'orderNumberType')
              "
            >
              <span class="el-dropdown-link">
                {{ labelObj.orderNumberType
                }}<i class="el-icon-arrow-down el-icon--right"></i>
              </span>
              <el-dropdown-menu slot="dropdown">
                <el-dropdown-item
                  v-for="(item, index) in selectNumTypes"
                  :key="'num_' + item.command + '_' + index"
                  :command="item"
                >
                  {{ item.label }}
                </el-dropdown-item>
              </el-dropdown-menu>
            </el-dropdown>
          </div>
          <div style="margin-left: 3px">
            <el-input
              v-model.trim="queryParams.orderNumber"
              placeholder="回车Enter批量搜索"
              clearable
              style="width: 220px"
              size="small"
              @keyup.enter.native="mulHandleQuery(queryParams.orderNumber,'orderNumber')"
            />
          </div>
        </div>
      </el-form-item>
      <!-- 时间 -->
      <el-form-item label="">
        <div class="display-flex">
          <div style="width: 90px; text-align: right">
            <el-dropdown
              @command="(cmd, ...args) => this.handleCommand(cmd, 'dateType')"
            >
              <span class="el-dropdown-link">
                {{ labelObj.dateType
                }}<i class="el-icon-arrow-down el-icon--right"></i>
              </span>
              <el-dropdown-menu slot="dropdown">
                <el-dropdown-item
                  v-for="(item,index) in selectTimeTypes"
                  :key="'time_' + item.command + '_' + index"
                  :command="item"
                >
                  {{ item.label }}
                </el-dropdown-item>
              </el-dropdown-menu>
            </el-dropdown>
          </div>
          <div style="margin-left: 3px">
            <el-date-picker
              style="width: 200px"
              v-model="queryParams.startDate"
              size="small"
              placeholder="开始时间"
              value-format="yyyy-MM-dd"
              type="date"
              :picker-options="startPickerOptions"
              @change="handleQuery"
            ></el-date-picker>
            <span style="box-sizing: border-box; margin: 0 6px">-</span>
            <el-date-picker
              style="width: 200px"
              v-model="queryParams.endDate"
              size="small"
              placeholder="结束时间"
              value-format="yyyy-MM-dd"
              type="date"
              :picker-options="endPickerOptions"
              @change="handleQuery"
            ></el-date-picker>
          </div>
        </div>
      </el-form-item>
      <el-form-item label="客户" label-width="50px" v-if="isSeniorFlg">
        <el-select
          v-model="queryParams.cusIds"
          placeholder="请选择客户"
          clearable
          collapse-tags
          multiple
          filterable
          size="small"
          style="width: 220px"
          @change="handleQuery"
        >
          <el-option
            v-for="item in merchantOptions"
            :key="item.id"
            :label="item.cusCode"
            :value="item.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="采购员" v-if="isSeniorFlg">
        <el-select
          v-model="queryParams.userIds"
          placeholder="请选择采购员"
          clearable
          collapse-tags
          multiple
          filterable
          allow-create
          size="small"
          style="width: 220px"
          @change="handleQuery"
        >
          <el-option
            v-for="item in purchaseOptions"
            :key="item.userId"
            :label="item.nickName"
            :value="item.userId"
          />
        </el-select>
      </el-form-item>
      <!-- 备注 -->
      <el-form-item v-if="isSeniorFlg">
        <div class="display-flex">
          <div style="width: 120px; text-align: right">
            <el-dropdown
              @command="(cmd, ...args) => this.handleCommand(cmd, 'remarkType')"
            >
              <span class="el-dropdown-link">
                {{ labelObj.remarkType
                }}<i class="el-icon-arrow-down el-icon--right"></i>
              </span>
              <el-dropdown-menu slot="dropdown">
                <el-dropdown-item
                  v-for="(item,index) in selectRemarkTypes"
                  :key="'remark_' + item.command + '_' + index"
                  :command="item"
                >
                  {{ item.label }}
                </el-dropdown-item>
              </el-dropdown-menu>
            </el-dropdown>
          </div>
          <div style="margin-left: 3px">
            <el-input
              v-model.trim="queryParams.remark"
              placeholder="请输入关键词搜索"
              clearable
              style="width: 220px"
              size="small"
              @keyup.enter.native="handleQuery"
            />
          </div>
        </div>
      </el-form-item>
      <!-- <el-form-item label="仓库" label-width="50px">
          <el-select
            v-model="queryParams.warehouseCode"
            placeholder="请选择仓库"
            clearable
            size="small"
            style="width: 220px;"
            @change="handleQuery"
            >
            <el-option
                v-for="item in warehouseOptions"
                :key="item.whCode"
                :label="item.whName"
                :value="item.whCode"
            />
            </el-select>
      </el-form-item> -->
      <el-form-item label="物流状态" prop="type" label-width="93px" v-if="isSeniorFlg">
        <el-select
          v-model="queryParams.logisticsStatus"
          placeholder="请选择物流状态"
          clearable
          size="small"
          style="width: 220px"
          @change="handleQuery"
        >
          <el-option
            v-for="item in logisticsStatusOptions"
            :key="item.dictValue"
            :label="item.dictLabel"
            :value="item.dictValue"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="订单状态" prop="type" label-width="93px" v-if="isSeniorFlg && queryParams.status == 'all'">
        <el-select
          v-model="queryParams.statusList"
          placeholder="请选择订单状态"
          clearable
          collapse-tags
          multiple
          filterable
          size="small"
          style="width: 220px"
          @change="handleQuery"
        >
          <el-option
            v-for="item in statusTabs"
            :key="item.dictValue"
            :label="item.dictLabel"
            :value="item.dictValue"
          />
        </el-select>
      </el-form-item>


      <el-form-item label="买家账号" prop="type" label-width="93px" v-if="isSeniorFlg">
        <el-select
          v-model="queryParams.buyerLoginIds"
          placeholder="请选择"
          clearable
          collapse-tags
          multiple
          filterable
          allow-create
          size="small"
          style="width: 220px"
          @change="handleQuery"
        >
          <el-option
            v-for="(item, index)  in buyerLoginOptions"
            :key="`buyer_${index}`"
            :label="item"
            :value="item"
          />
        </el-select>
      </el-form-item>
      <el-form-item>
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
        <el-button type="primary" size="mini" @click="handleToggleSenior">{{
          isSeniorFlg ? "收起高级检索" : "展开高级搜索"
        }}</el-button>
      </el-form-item>
    </el-form>
    <!-- 功能按钮 -->
    <div>
      <!-- <el-button size="mini" type="primary" plain @click="mulPay" v-hasPermi="['purchase:1688Order:mulPay']">批量支付</el-button> -->
      <el-button
        v-show="queryParams.status == '2'"
        size="mini"
        type="primary"
        plain
        @click="mulUrge"
        v-hasPermi="['purchase:1688Order:mulUrge']"
        >批量催卖家发货</el-button
      >
      <el-button
        size="mini"
        type="primary"
        plain
        @click="exportOrder1688"
        v-hasPermi="['purchase:1688Order:export']"
        :loading="exportLoading"
        :disabled="exportLoading"
      >
        导出</el-button
      >
      <el-button
        size="mini"
        type="primary"
        plain
        @click="openImportReconDialog"
        v-hasPermi="['purchase:1688Order:importRecon']"
      >导入万里汇账单</el-button>
    </div>
    <!-- 切换 -->
    <div style="margin-top: 10px">
      <el-tabs v-model="queryParams.status" @tab-click="handleClick">
        <el-tab-pane label="全部" name="all"></el-tab-pane>
        <el-tab-pane
          v-for="tab in statusTabs"
          :key="tab.dictValue"
          :label="tab.dictLabel"
          :name="tab.dictValue"
        >
        </el-tab-pane>
      </el-tabs>
    </div>
    <!-- 表格 -->
    <el-table
      ref="mainTableRef"
      :data="tableData"
      style="width: 100%"
      v-loading="loading"
      :height="tableHeight"
      class="tableClass"
      @selection-change="handleSelectionChange"
    >
      <el-table-column type="selection" width="55" fixed="left">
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
        show-overflow-tooltip
      >
        <template slot-scope="scope">
          <el-link
            @click="toPurchase1688Order(scope.row.purchase1688OrderCode)"
            style="color: #409eff"
            v-hasPermi="['purchase:1688Order:associatedPurNo']"
            >{{ scope.row.purchase1688OrderCode }}</el-link
          >
        </template>
      </el-table-column>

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
    <div>
      <pagination
        :total="total"
        :page.sync="queryParams.current"
        :page-sizes="pageSizes"
        :limit.sync="queryParams.size"
        @pagination="getList"
      />
    </div>
    <!-- 批量查询 -->
    <MulSearchDialog
      mulTitle="批量查询"
      :show.sync="mulSearchDialogData.show"
      labelText="请输入对应查询内容"
      tipText="提示：每行一个查询内容,换行输入或者逗号分隔多个内容"
      @save="saveMulSearch"
    ></MulSearchDialog>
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
import LogisticsInfoDialog from "./components/logisticsInfoDialog.vue";

export default {
  name: "Order1688",
  components: {
    MulSearchDialog,
    LogisticsInfoDialog,
  },
  props: {},
  data() {
    return {
      total: 0,
      loading: false,
      pageSizes: [30, 50, 100],
      queryParams: {
        current: 1,
        size: 30,
        orderNumberType: "2",
        orderNumber: "",
        dateType: "1",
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
        statusList: '', // 订单状态
        orderNo:'', // 1688订单号
        purchase1688OrderCode: '', // 采购单号
      },
      isSeniorFlg: false, // 是否展开高级搜索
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
        // { label: "1688订单号", command: "0" },
        // { label: "采购单号", command: "1" },
        { label: "供应商名称", command: "2" },
        { label: "外部支付交易ID", command: "3" },
        { label: "店铺名称", command: "4" },
        { label: "卖家账号", command: "5" },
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
        dateType: "下单时间",
        remarkType: "平台备注"
      },
      mulSearchDialogData: {
        show: false,
        fieldName: '',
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
  methods: {
    getList() {
      const params = { ...this.queryParams };
      for (const key in params) {
        if (params[key] === "") {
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
    handleQuery() {
      this.queryParams.current = 1;
      this.getList();
    },
    resetQuery() {
      this.queryParams = this._.cloneDeep(this.cloneQueryParams);
      this.labelObj.orderNumberType = "供应商名称";
      this.labelObj.dateType = "下单时间";
      this.labelObj.remarkType = "平台备注";
      this.handleQuery();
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
    // 批量查询
    mulHandleQuery(data,fieldName) {
      if (!data) {
        this.mulSearchDialogData.fieldName = fieldName;
        this.mulSearchDialogData.show = true;
      } else {
        this.handleQuery();
      }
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
    // 列表切换
    handleClick(tab) {
      this.queryParams.status = tab._props.name;
      if (tab._props.name !== 'all') {
        this.queryParams.statusList = '';
      }
      this.handleQuery();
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
    // 自动计算表格高度
    calculateTableHeight(){
      this.$nextTick(() => {
        let hnum = this.$refs.queryForm.$el.offsetHeight;
        this.tableHeight = `calc(100vh - ${270 + hnum}px)`;
        this.$refs.mainTableRef.doLayout();
      });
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

::v-deep.el-form-item {
  margin-bottom: 10px;
}
</style>
