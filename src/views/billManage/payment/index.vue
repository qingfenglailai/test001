<template>
  <div class="app-container">
    <!-- 搜索表单 -->
    <el-form
      :model="queryParams"
      ref="queryForm"
      :inline="true"
      class="formbox"
      label-width="85px"
    >
      <!-- 客户 -->
      <el-form-item label="客户" prop="cusIds">
        <el-select
          v-model="queryParams.cusIds"
          placeholder="请选择客户"
          clearable
          multiple
          collapse-tags
          filterable
          size="small"
          style="width: 200px"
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

      <!-- 收款账号 -->
      <el-form-item label="收款账号" prop="receiveAccountIds">
        <el-select
          v-model="queryParams.receiveAccountIds"
          placeholder="请选择收款账号"
          clearable
          multiple
          collapse-tags
          filterable
          size="small"
          style="width: 200px"
          @change="handleQuery"
        >
          <el-option
            v-for="item in accountOptions"
            :key="item.id"
            :label="`${item.paymentMethodName} (${item.account})`"
            :value="item.id"
          />
        </el-select>
      </el-form-item>

      <!-- 财务（级联选择） -->
      <el-form-item label="">
        <div class="display-flex">
          <div style="width: 60px; text-align: right">
            <el-dropdown @command="(cmd) => handleCommand(cmd, 'managerType')">
              <span class="el-dropdown-link">
                {{ labelObj.managerType }}<i class="el-icon-arrow-down el-icon--right"></i>
              </span>
              <el-dropdown-menu slot="dropdown">
                <el-dropdown-item
                  v-for="(item, index) in selectFinanceTypes"
                  :key="'finance_' + item.command + '_' + index"
                  :command="item"
                >
                  {{ item.label }}
                </el-dropdown-item>
              </el-dropdown-menu>
            </el-dropdown>
          </div>
          <div style="margin-left: 3px">
            <el-select
              v-model="queryParams.userIds"
              placeholder="请选择财务人员"
              clearable
              multiple
              collapse-tags
              filterable
              size="small"
              style="width: 190px"
              @change="handleQuery"
            >
              <el-option
                v-for="item in currentUserOptions"
                :key="item.userId"
                :label="item.nickName"
                :value="item.userId"
              />
            </el-select>
          </div>
        </div>
      </el-form-item>

      <!-- 创建人，审核人，修改人，核对人 -->
      <el-form-item label="" >
        <div class="display-flex">
          <div style="width: 70px; text-align: right">
            <el-dropdown @command="(cmd) => handleCommand(cmd, 'handlerType')">
              <span class="el-dropdown-link">
                {{ labelObj.handlerType }}<i class="el-icon-arrow-down el-icon--right"></i>
              </span>
              <el-dropdown-menu slot="dropdown">
                <el-dropdown-item
                  v-for="(item, index) in selectUserTypes"
                  :key="'user_' + item.command + '_' + index"
                  :command="item"
                >
                  {{ item.label }}
                </el-dropdown-item>
              </el-dropdown-menu>
            </el-dropdown>
          </div>
          <div style="margin-left: 3px">
            <el-select
              v-model="queryParams.handlerIds"
              placeholder="请选择人员"
              clearable
              multiple
              collapse-tags
              filterable
              size="small"
              style="width: 190px"
              @change="handleQuery"
            >
              <el-option
                v-for="item in selectUserOptions2"
                :key="item.userId"
                :label="item.nickName"
                :value="item.userId"
              />
            </el-select>
          </div>
        </div>
      </el-form-item>

      <!-- 创建时间（级联选择） -->
      <el-form-item label="" v-if="isSeniorFlg">
        <div class="display-flex">
          <div style="width: 90px; text-align: right">
            <el-dropdown @command="(cmd) => handleCommand(cmd, 'timeType')">
              <span class="el-dropdown-link">
                {{ labelObj.timeType }}<i class="el-icon-arrow-down el-icon--right"></i>
              </span>
              <el-dropdown-menu slot="dropdown">
                <el-dropdown-item
                  v-for="(item, index) in selectTimeTypes"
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
              v-model="queryParams.startTime"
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
              v-model="queryParams.endTime"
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

      <!-- 采购备注（级联选择） -->
      <el-form-item label="" v-if="isSeniorFlg">
        <div class="display-flex">
          <div style="width: 110px; text-align: right">
            <el-dropdown @command="(cmd) => handleCommand(cmd, 'keywordType')">
              <span class="el-dropdown-link">
                {{ labelObj.keywordType }}<i class="el-icon-arrow-down el-icon--right"></i>
              </span>
              <el-dropdown-menu slot="dropdown">
                <el-dropdown-item
                  v-for="(item, index) in selectRemarkTypes"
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
              v-model="queryParams.keyword"
              placeholder="请输入关键词搜索"
              clearable
              size="small"
              style="width: 200px"
              @keyup.enter.native="handleQuery"
              @clear="handleQuery"
            />
          </div>
        </div>
      </el-form-item>

      <!-- paymnetId -->
      <el-form-item label="paymentID" v-if="isSeniorFlg">
        <el-input size="small"  placeholder="请输入paymentID" clearable  style="width: 200px" v-model="queryParams.paymentId"></el-input>
      </el-form-item>
      <!-- 搜索和重置按钮 -->
      <el-form-item>
        <el-button
          type="primary"
          icon="el-icon-search"
          size="mini"
          @click="handleQuery"
        >
          搜索
        </el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">
          重置
        </el-button>
        <el-button type="primary" size="mini" @click="handleToggleSenior">{{
          isSeniorFlg ? "收起高级检索" : "展开高级搜索"
        }}</el-button>
      </el-form-item>
    </el-form>

    <!-- 功能按钮 -->
    <div style="margin-bottom: 15px;">
      <el-button
        size="mini"
        type="primary"
        plain
        @click="addPayment"
        v-hasPermi="['billManage:payment:add']"
      >
      新增Payment</el-button
      >
      <el-button
        size="mini"
        type="primary"
        plain
        @click="confirmPayment"
        v-hasPermi="['billManage:payment:financeConfirm']"
        v-show="queryParams.status === '1'"
      >
      财务确认</el-button
      >
      <el-button
        size="mini"
        type="primary"
        plain
        @click="checkPayment"
        v-hasPermi="['billManage:payment:checkAmount']"
        v-show="queryParams.status === '2'"
      >
        核对金额</el-button
      >
      <el-button
        size="mini"
        type="primary"
        plain
        @click="exportPayment"
        v-hasPermi="['billManage:payment:export']"
        :loading="exportLoading"
        :disabled="exportLoading"
      >
        导出</el-button
      >
    </div>

    <!-- 列表切换 -->
    <div>
      <el-tabs v-model="queryParams.status" @tab-click="handleClick">
          <el-tab-pane label="待财务处理" name="1"></el-tab-pane>
          <el-tab-pane label="待出纳处理" name="2"></el-tab-pane>
          <el-tab-pane label="已完成" name="4"></el-tab-pane>
          <el-tab-pane label="已生效" name="all"></el-tab-pane>
          <el-tab-pane label="已取消" name="3"> </el-tab-pane>
        </el-tabs>
    </div>
    <!-- 表格部分（根据你的需求添加） -->
    <el-table
      ref="mainTableRef"
      :data="tableData"
      style="width: 100%"
      v-loading="loading"
      :height="tableHeight"
      class="tableClass"
      border
      @selection-change="handleSelectionChange"
    >
    <el-table-column type="selection" width="55" fixed="left"></el-table-column>
    <el-table-column prop="paymentTime"  label="付款时间" align="center" width="180" fixed="left" show-overflow-tooltip/>
    <!-- 客户 -->
    <el-table-column prop="cusCode" label="客户" align="center" width="120" fixed="left" show-overflow-tooltip>
      <template slot-scope="scope">
        <div style="display: flex; align-items: center; justify-content: center;">
          <!-- <img style="width: 20px;height: auto;" v-if="scope.row.isNewCustomer"   src="../../../assets/images/billManage/newCus.png" alt=""> -->
          <span>{{ scope.row.cusCode }}</span>
          <!-- 币种不一致提示 -->
          <el-tooltip
            v-if="!scope.row.currencyConsistency"
            effect="dark"
            placement="right"
          >
            <div slot="content">
              所选的收款账户不支持{{ scope.row.currency }}币种收款，<br/>请找财务确认！！
            </div>
            <i
              class="el-icon-warning"
              style="color: #F56C6C; margin-left: 4px; font-size: 16px; cursor: pointer;"
            ></i>
          </el-tooltip>
        </div>
        <img v-if="scope.row.isNewCustomer" class="newTagClass"  src="../../../assets/images/billManage/newCus.png" alt="">
        <div v-if="scope.row.cashierConfirmationStatus === 2" style="color: #E6A23C;font-size: 12px;">到账异常</div>
      </template>
    </el-table-column>

    <!-- 店铺 -->
    <el-table-column prop="storeName" label="店铺" align="center" width="150" fixed="left" show-overflow-tooltip />

    <!-- 充值金额 -->
    <el-table-column prop="rechargeAmount" label="充值金额" align="center" width="150">
      <template slot-scope="scope">
        <div style="display: flex; justify-content: center;align-items: center;">
          <span v-show="scope.row.rechargeAmount">
            {{ getCurrencySymbol(scope.row.currency) }}
          </span>
          <editableCell
            v-if="scope.row.financeConfirmationStatus === 0"
            :inputValue="scope.row.rechargeAmount"
            @hdBlur="handleChBlur($event, scope.row)"
            defaultTxt="--"
            style="min-width: 30px;"
          ></editableCell>
          <span v-else>{{ scope.row.rechargeAmount ? scope.row.rechargeAmount : '--' }}</span>
        </div>
        <div>
          <span v-show="scope.row.cusBillCurrencyAmount">{{getCurrencySymbol(scope.row.cusCurrency)}}</span><span> {{scope.row.cusBillCurrencyAmount?scope.row.cusBillCurrencyAmount:'--'}}</span><br/>
          <span>汇率: {{scope.row.googleExchangeRate?scope.row.googleExchangeRate:'--'}}</span>
        </div>
      </template>
    </el-table-column>

    <!-- 手续费 -->
    <el-table-column prop="feeAmount" label="手续费" align="center" width="120">
      <template slot-scope="scope">
        <!-- <span v-show="scope.row.feeAmount">$</span>
        <span>{{ scope.row.feeAmount ? scope.row.feeAmount : '--'}}</span> -->
        <div style="display: flex; justify-content: center;align-items: center;">
          <span v-show="scope.row.feeAmount"> {{getCurrencySymbol(scope.row.cusCurrency)}} </span>
          <editableCell
            v-if="scope.row.financeConfirmationStatus === 0 || scope.row.cashierConfirmationStatus === 0 || scope.row.cashierConfirmationStatus === 2"
            :inputValue="scope.row.feeAmount"
            style="min-width: 30px;"
            defaultTxt="--"
            @hdBlur="handleChBlur1($event, scope.row)"
          ></editableCell>
          <span v-else>{{ scope.row.feeAmount ? scope.row.feeAmount : '--' }}</span>
        </div>
      </template>
    </el-table-column>

    <!-- 到账金额 -->
    <el-table-column prop="receivedAmount" label="到账金额" align="center" width="120">
      <template slot-scope="scope">
        <span v-show="scope.row.receivedAmount">{{getCurrencySymbol(scope.row.cusCurrency)}}</span>
        <span>{{ scope.row.receivedAmount ? scope.row.receivedAmount : '--'}}</span>
      </template>
    </el-table-column>
    <!-- 出纳备注 -->
    <el-table-column prop="cashierRemark" label="出纳备注" align="center" width="180">
      <template slot-scope="scope">
        <editableCell
            v-if="scope.row.status !== '2'"
            :inputValue="scope.row.cashierRemark"
            type="textarea"
            :multilineDisplay="true"
            :maxLines="2"
            @hdBlur="handleChBlur4($event, scope.row)"
          ></editableCell>
          <div v-else>
            <el-tooltip :content="scope.row.cashierRemark" placement="top">
              <div class="truncate-text">{{ scope.row.cashierRemark }}</div>
            </el-tooltip>
          </div>
          <!-- <span v-else>{{ scope.row.cashierRemark ? scope.row.cashierRemark : '--' }}</span> -->
      </template>
    </el-table-column>

    <!-- 收款方式 -->
    <el-table-column prop="" label="收款方式" align="center" width="180" show-overflow-tooltip >
      <template slot-scope="scope">
        <div>{{ scope.row.receiveAccountName }}</div>
        <div>{{ scope.row.receiveAccount }}</div>
      </template>
    </el-table-column>

    <!-- 转账凭证 -->
    <el-table-column prop="transferVoucherUrls" label="转账凭证" align="center" width="100" >
      <template slot-scope="scope">
        <!-- <div v-if="scope.row.transferVoucherUrls && scope.row.transferVoucherUrls.length > 0">
          <el-image
            style="width: 60px; height: 60px;"
            :src="scope.row.transferVoucherUrls[0]"
            :preview-src-list="scope.row.transferVoucherUrls">
          </el-image>
        </div>
        <span v-else style="color: #ccc; font-size: 12px;">暂无</span> -->


        <!-- 查看按钮 -->
        <el-button
          type="text"
          size="small"
          v-hasPermi="['billManage:payment:seeTransferVoucherUrls']"
          :loading="voucherLoadingMap[scope.row.id]"
          @click="viewVoucher(scope.row.transferVoucherUrls, scope.row.id)"
        >
          查看
        </el-button>

        <!-- 隐藏的图片预览组件，预览列表使用转换后的地址 -->
        <el-image
          v-if="voucherPreviewMap[scope.row.id] && voucherPreviewMap[scope.row.id].length > 0"
          :ref="`voucherImage_${scope.row.id}`"
          style="display: none;"
          :src="voucherPreviewMap[scope.row.id][0]"
          :preview-src-list="voucherPreviewMap[scope.row.id]"
        />
      </template>
    </el-table-column>

    <!-- 发票 -->
    <el-table-column prop="invoiceUrls" label="发票" align="center" width="100" >
      <template slot-scope="scope">
        <el-button type="text" size="small" v-hasPermi="['billManage:payment:downloadInvoiceUrls']"  @click="downInvoice(scope.row.invoiceUrls)">下载</el-button>
      </template>
    </el-table-column>

    <!-- 发货标准 -->
    <el-table-column prop="shipStandardText" label="发货标准" align="center" width="180" show-overflow-tooltip >
      <template slot-scope="scope">
        <span>{{scope.row.shipStandardText }}</span>
      </template>
    </el-table-column>

    <!-- 发货标准备注 -->
    <el-table-column prop="shipStandardRemark" label="发货标准备注" align="center" width="180" show-overflow-tooltip >
      <template slot-scope="scope">
        <editableCell
            type="textarea"
            v-if="scope.row.financeConfirmationStatus === 0"
            :inputValue="scope.row.shipStandardRemark"
            :multilineDisplay="true"
            :maxLines="2"
            @hdBlur="handleChBlur5($event, scope.row)"
          ></editableCell>
          <div v-else>
            <el-tooltip :content="scope.row.shipStandardRemark" placement="top">
              <div class="truncate-text">{{ scope.row.shipStandardRemark }}</div>
            </el-tooltip>
          </div>
          <!-- <span v-else>{{ scope.row.shipStandardRemark ? scope.row.shipStandardRemark : '--' }}</span> -->
      </template>
    </el-table-column>

    <!-- BS备注 -->
    <el-table-column prop="bsRemark" label="BS备注" align="center" width="180" >
      <template slot-scope="scope">
        <editableCell
            type="textarea"
            v-if="scope.row.financeConfirmationStatus === 0"
            :inputValue="scope.row.bsRemark"
            :multilineDisplay="true"
            :maxLines="2"
            @hdBlur="handleChBlur2($event, scope.row)"
          ></editableCell>
          <div v-else>
            <el-tooltip :content="scope.row.bsRemark" placement="top">
              <div class="truncate-text">{{ scope.row.bsRemark }}</div>
            </el-tooltip>
          </div>
          <!-- <div class="truncate-text" v-else>{{ scope.row.bsRemark ? scope.row.bsRemark : '--' }}</div> -->
      </template>
    </el-table-column>

    <!-- 财务备注 -->
    <el-table-column prop="financeRemark" label="财务备注" align="center" width="180" >
      <template slot-scope="scope">
        <editableCell
            v-if="scope.row.status !== '2'"
            :inputValue="scope.row.financeRemark"
            type="textarea"
            :multilineDisplay="true"
            :maxLines="2"
            @hdBlur="handleChBlur3($event, scope.row)"
          ></editableCell>
          <div v-else>
            <el-tooltip :content="scope.row.financeRemark" placement="top">
              <div class="truncate-text">{{ scope.row.financeRemark }}</div>
            </el-tooltip>
          </div>
          <!-- <span v-else>{{ scope.row.financeRemark ? scope.row.financeRemark : '--' }}</span> -->
      </template>
    </el-table-column>

    <!-- 状态 -->
    <el-table-column prop="status" label="状态" align="center" width="140">
      <template slot-scope="scope">
        <el-tag :type="getStatusType(scope.row.status)" size="small">
          {{ getStatusText(scope.row.status) }}
        </el-tag>
      </template>
    </el-table-column>
    <!-- 财务 -->
    <el-table-column prop="financeUserName" label="财务" align="center" width="100" show-overflow-tooltip />
    <!-- BD -->
    <el-table-column prop="bdUserName" label="BD" align="center" width="100" show-overflow-tooltip />

    <!-- 创建信息 -->
    <el-table-column label="创建信息" align="center" width="180" show-overflow-tooltip>
      <template slot-scope="scope">
        <div>{{ scope.row.creatorName }}</div>
        <div>{{ scope.row.createTime }}</div>
      </template>
    </el-table-column>

    <!-- 修改信息 -->
    <el-table-column label="修改信息" align="center" width="180" show-overflow-tooltip>
      <template slot-scope="scope">
        <div>{{ scope.row.modifyName || '--' }}</div>
        <div>{{ scope.row.modifyTime || '--' }}</div>
      </template>
    </el-table-column>

    <!-- 核对信息 -->
    <el-table-column label="核对信息" align="center" width="180" show-overflow-tooltip>
      <template slot-scope="scope">
        <div>{{ scope.row.checkName }}</div>
        <div>{{ scope.row.checkTime }}</div>
      </template>
    </el-table-column>

    <!-- 审核信息 -->
    <el-table-column label="审核信息" align="center" width="180" show-overflow-tooltip>
      <template slot-scope="scope">
        <div>{{ scope.row.auditName  }}</div>
        <div>{{ scope.row.auditTime  }}</div>
      </template>
    </el-table-column>

    <!-- Payment ID -->
    <el-table-column prop="code" label="Payment ID" align="center" width="160" />

    <!-- 操作 -->
    <el-table-column fixed="right" label="操作" align="center" width="200">
      <template slot-scope="scope">
        <el-button
          v-hasPermi="['billManage:payment:edit']"
          v-show="scope.row.financeConfirmationStatus === 0 && queryParams.status === '1'  && scope.row.status === '1' && queryParams.status !== 'all'"
          type="text"
          size="small"
          @click="editPayment(scope.row)"
          >编辑</el-button>
        <el-button
          v-hasPermi="['billManage:payment:financeConfirm']"
          v-show="scope.row.financeConfirmationStatus === 0 && queryParams.status === '1' && scope.row.status === '1' && queryParams.status !== 'all'"
          type="text"
          size="small"
          @click="confirmHandle(scope.row)"
          >确认</el-button>
        <el-button
          v-hasPermi="['billManage:payment:checkAmount']"
          v-show="scope.row.cashierConfirmationStatus === 0 && queryParams.status === '2'  && scope.row.status === '1' && queryParams.status !== 'all'"
          type="text"
          size="small"
          @click="checkSameHandle(scope.row)"
          >核对一致</el-button>
        <el-button
          v-hasPermi="['billManage:payment:checkAmount']"
          v-show="scope.row.cashierConfirmationStatus === 0 && queryParams.status === '2'  && scope.row.status === '1' && queryParams.status !== 'all'"
          type="text"
          size="small"
          @click="checkDiffHandle(scope.row)"
          >核对不一致</el-button>
        <el-button
          v-hasPermi="['billManage:payment:delete']"
          v-show="scope.row.financeConfirmationStatus === 0 && queryParams.status === '1' && scope.row.status === '1' && queryParams.status !== 'all'"
          type="text"
          size="small"
          @click="cancelHandle(scope.row)"
          >删除</el-button>
      </template>
    </el-table-column>

    </el-table>

    <!-- 分页 -->
    <pagination
      :total="total"
      :page.sync="queryParams.current"
      :limit.sync="queryParams.size"
      @pagination="getList"
    />
    <!-- 财务确认弹窗 -->
    <FinanceConfirmDialog
      :show.sync="financeConfirmDialogData.show"
      :confirmParams="financeConfirmDialogData.confirmParams"
      :type="financeConfirmDialogData.type"
      @success="getList"
    />
    <!-- 出纳审核确认弹窗 -->
    <CheckAmountDialog
      :show.sync="checkAmountDialogData.show"
      :type="checkAmountDialogData.type"
      :checkParams="checkAmountDialogData.checkParams"
      @success="getList"
    >

    </CheckAmountDialog>
    <!-- 新增/编辑payment -->
    <add-payment-dialog
      :show.sync="addPaymentDialogData.show"
      :editData="addPaymentDialogData.editData"
      :merchantOptions="merchantOptions"
      :accountOptions="accountOptions"
      @success="getList"
    />
  </div>
</template>

<script>
// 接口（根据实际情况调整）
import { getCustomerList } from "@/api/system/customer";
import { listUser } from "@/api/system/user";
import { getManageUsersByTypeApi } from "@/api/system/user"; // 0：业务开发, 1：业务维护, 2：采购, 3：订单, 4：财务, 5：质检
import {
  getPayAccountListApi,
  paymentPageApi,
  paymentDeleteApi,
  paymentExportApi,
  cashierConfirmApi,
  createPaymentApi,
  editInfoApi,
  updatePaymentApi,
  detailPaymentApi,

} from "@/api/billManage/payment"; // 收款账号接口待补充

// 组件
import FinanceConfirmDialog from './components/financeConfirmDialog.vue';
import CheckAmountDialog from './components/checkAmountDialog.vue';
import AddPaymentDialog from './components/addPaymentDialog.vue';
import editableCell from "@/components/PageComponents/editableCell.vue";

// 工具
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import { currencySymbolObj } from "@/components/FrontTools/excelFiles/js/index.js";
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf';
pdfjsLib.GlobalWorkerOptions.workerSrc = `${process.env.BASE_URL}pdf.worker.min.js`;


export default {
  name: "Payment",
  components: {
    FinanceConfirmDialog,
    CheckAmountDialog,
    editableCell,
    AddPaymentDialog,
  },
  data() {
    return {
      loading: false,
      total: 0,
      tableData: [],
      tableHeight: 200, // 表格高度
      isSeniorFlg: false, // 是否展开高级搜索
      queryParams: {
        current: 1,
        size: 10,
        cusIds: [],
        receiveAccountIds: '',
        managerType: '1',
        userIds: [], // 财务,bd,bs
        handlerType: '1',
        handlerIds: [], // 创建人，审核人，核对人，修改人
        timeType: '1',
        startTime: '',
        endTime: '',
        keywordType: '1',
        keyword: '', // 备注内容
        status:'1',
        paymentId: '',
      },
      multipleSelection: [], // 多选
      cloneQueryParams: {}, // 添加：保存初始查询参数
      // 客户列表
      merchantOptions: [],
      // 收款账号列表（待接口）
      accountOptions: [],
      // 人员1类型选项
      selectFinanceTypes: [
        { label: '财务', command: '1' },
        { label: 'BD', command: '2' },
        { label: 'BS', command: '3' },
      ],
      // 人员2类型选项
      selectUserTypes: [
        { label: '创建人', command: '1' },
        { label: '修改人', command: '2' },
        { label: '核对人', command: '3' },
        { label: '审核人', command: '4' }
      ],
      // 时间类型选项
      selectTimeTypes: [
        { label: '创建时间', command: '1' },
        { label: '修改时间', command: '2' },
        { label: '核对时间', command: '3' },
        { label: '审核时间', command: '4' }
      ],
      // 备注类型选项
      selectRemarkTypes: [
        { label: 'BS备注', command: '1' },
        { label: '财务备注', command: '2' },
        { label: '出纳备注', command: '3' },
        { label: '发货标准备注', command: '4' }
      ],
      // 显示的标签
      labelObj: {
        managerType: '财务',
        handlerType: '创建人',
        timeType: '创建时间',
        keywordType: 'BS备注'
      },
      // 人员选项（根据类型动态变化）
      cwListOption: [], // 财务人员
      bdListOption: [], // BD人员
      bsListOption: [], // BS人员
      selectUserOptions2: [], // 人员2选项
       // 添加：时间选择器配置
      startPickerOptions: {
        disabledDate: time => {
          if (!this.queryParams.endTime) {
            return false;
          }
          const endOfDay = new Date(this.queryParams.endTime);
          endOfDay.setHours(0, 0, 0, 0);
          const selectedDay = new Date(time);
          selectedDay.setHours(0, 0, 0, 0);
          return selectedDay > endOfDay;
        }
      },
      endPickerOptions: {
        disabledDate: time => {
          if (!this.queryParams.startTime) {
            return false;
          }
          const startOfDay = new Date(this.queryParams.startTime);
          startOfDay.setHours(0, 0, 0, 0);
          const selectedDay = new Date(time);
          selectedDay.setHours(0, 0, 0, 0);
          return selectedDay < startOfDay;
        }
      },
      exportLoading: false, // 导出loading
      // 财务确认弹窗
      financeConfirmDialogData: {
        show: false,
        confirmParams: null,
        type: '',
      },
      // 出纳确认弹窗
      checkAmountDialogData:{
        show: false,
        checkParams: null,
        type: '',
      },
      // 新增编辑payment弹窗
      addPaymentDialogData: {
        show: false,
        editData: null
      },
      currencySymbols: currencySymbolObj(),
      // 凭证预览：key 为行索引，value 为转换后的图片 URL 数组
      voucherPreviewMap: {},
      // 凭证加载中状态：key 为行索引
      voucherLoadingMap: {},
    };
  },
  computed: {
    // 根据选中的人员类型返回对应的人员列表
    currentUserOptions() {
      const typeMap = {
        '1': this.cwListOption,      // 财务
        '2': this.bdListOption,       // BD
        '3': this.bsListOption,       // BS
      };
      return typeMap[this.queryParams.managerType] || [];
    }
  },
  async created() {
    await Promise.allSettled([
      this.getMerchantList(),
      this.getUserList(),
      this.getAccountList(),
      this.getList()
    ]);
    // 保存初始查询参数的副本
    this.cloneQueryParams = this._.cloneDeep(this.queryParams);
    this.calculateTableHeight();
    this.applyPaymentJumpQuery(this.$route.query);
  },
  mounted() {
    this.calculateTableHeight();
    window.onresize = () => {
      this.calculateTableHeight();
    };
  },
  activated() {
    const query = this.$route.query || {};
    if (query.cuCode || query.cusCode || query.cusId) {
      this.applyPaymentJumpQuery(query);
    }
  },
  watch: {
    '$route.query': {
      handler(query) {
        if (this.$route.path !== '/Bill/Payment') return;
        const { cusId, cusCode, cuCode, status, jumpTs } = query || {};
        if (!cusId && !cusCode && !cuCode && status === undefined && !jumpTs) return;
        this.applyPaymentJumpQuery(query);
      },
      deep: true,
    },
    '$route.query.paymentId': {
      handler(newPaymentId) {
        if (newPaymentId) {
          this.isSeniorFlg = true;
          this.calculateTableHeight();
          this.queryParams.paymentId = newPaymentId;
          this.handleClick('all');
          this.$router.replace({
            query: {},
          });
        }
      },
      immediate: true,
    },
  },
  methods: {
    // 登记页跳转：应用客户与状态筛选（页签已打开时也会通过 route watch 触发）
    applyPaymentJumpQuery(query = {}) {
      const { cusId, cusCode, cuCode, status } = query;
      const code = cusCode || cuCode;
      let matchedId = null;
      if (cusId && this.merchantOptions.length) {
        const merchant = this.merchantOptions.find(
          item => String(item.id) === String(cusId)
        );
        if (merchant) matchedId = merchant.id;
      }
      if (!matchedId && code && this.merchantOptions.length) {
        const merchant = this.merchantOptions.find(item => item.cusCode === code);
        if (merchant) matchedId = merchant.id;
      }
      if (status !== undefined && status !== null && status !== '') {
        this.queryParams.status = String(status);
      }
      if (matchedId !== null) {
        this.queryParams.cusIds = [matchedId];
        this.$nextTick(() => {
          this.handleQuery();
          this.$router.replace({ query: {} }).catch(() => {});
        });
      }
    },
    // 查询列表
    getList() {
      const params = { ...this.queryParams };
      for (const key in params) {
        if (params[key] === "") {
          delete params[key];
        }
      };
      this.loading = true;
      // 列表刷新时清空凭证缓存，避免旧数据错位
      this.voucherPreviewMap = {};
      this.voucherLoadingMap = {};
      paymentPageApi(params).then(res => {
        this.tableData = res.data.records || [];
        this.total = parseInt(res.data.total);
        this.loading = false;
      }).catch(() => {
        this.loading = false;
      });
    },

    // 搜索
    handleQuery() {
      this.queryParams.current = 1;
      this.getList();
    },
    // 重置
    resetQuery() {
      this.queryParams = this._.cloneDeep(this.cloneQueryParams);
      this.queryParams.status = '1';
      this.queryParams.paymentId = '';
      this.labelObj.managerType = '财务';
      this.labelObj.handlerType = '创建人';
      this.labelObj.timeType = '创建时间';
      this.labelObj.keywordType = 'BS备注';
      this.handleQuery();
    },
    // 列表勾选
    handleSelectionChange(data) {
      this.multipleSelection = data.map(item => item.id);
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
        this.tableHeight = `calc(100vh - ${275 + hnum}px)`;
        this.$refs.mainTableRef.doLayout();
      });
    },
    // 列表切换
    handleClick(tab) {
      // this.queryParams.status = tab._props.name;
      if (typeof tab === 'string') {
        this.queryParams.status = tab;
      } else {
        this.queryParams.status = tab._props.name;
      };
      this.handleQuery();
    },
    // 获取客户列表
    getMerchantList() {
      return getCustomerList().then(res => {
        this.merchantOptions = res.data || [];
      });
    },

    // 获取人员列表
    getUserList() {
      // 获取财务人员
      getManageUsersByTypeApi({ manType: '4' }).then(res => {
        this.cwListOption = res.data || [];
      });

      // // 获取BD人员
      getManageUsersByTypeApi({ manType:'0' }).then(res => {
        this.bdListOption = res.data || [];
      });

      // // 获取BS人员
      getManageUsersByTypeApi({ manType: '1'}).then(res => {
        this.bsListOption = res.data || [];
      });

      // 获取创建人等其他人员
      listUser().then(res => {
        this.selectUserOptions2 = res.rows || [];
      });
    },

    // 获取收款账号列表（待接口）
    getAccountList() {
      getPayAccountListApi().then(res => {
        this.accountOptions = res.data || [];
      });
    },

    // 下拉切换
    handleCommand(command, p1) {
      this.labelObj[p1] = command.label;
      this.queryParams[p1] = command.command;

      // 如果是切换人员类型，清空已选人员
      if (p1 === 'managerType') {
        this.queryParams.userIds = [];
      }
      // this.handleQuery();
    },

    // 获取状态标签类型
    getStatusType(status) {
      const typeMap = {
        1: 'danger',  // 待财务确认 - 红色
        2: 'success',   // 已完成 - 绿色
        3: 'info'   // 已取消 -灰色
      };
      return typeMap[status] || '';
    },

    // 获取状态文本
    getStatusText(status) {
      const textMap = {
        1: '待财务确认',
        2: '已完成',
        3: '已取消'
      };
      return textMap[status] || '未知状态';
    },
    // 导出
    exportPayment() {
      const params = { ...this.queryParams };
      for (const key in params) {
        if (params[key] == "") {
          delete params[key];
        }
      }
      const excludeFields = [
        "current",
        "size",
        "managerType",
        "handlerType",
        "timeType",
        "keywordType",
        "status",
      ];
      const result = this.checkRequiredFields(params, excludeFields);
      if (this.multipleSelection.length == 0 && !result) {
        this.$message.warning("请选择要导出的数据");
      } else {
        this.exportLoading = true;
        const exportParams =
          this.multipleSelection == ""
            ? params
            : { ids: this.multipleSelection };
        const that = this;
        paymentExportApi(exportParams)
          .then(res => {
            that.exportFile(res, "payment.xlsx", "application/vnd.ms-excel");
          })
          .finally(() => {
            that.exportLoading = false;
          });
      }
    },
    // 财务确认
    confirmPayment(){
      const params = { ...this.queryParams };
      for (const key in params) {
        if (params[key] == "") {
          delete params[key];
        }
      }
      const excludeFields = [
        "current",
        "size",
        "managerType",
        "handlerType",
        "timeType",
        "keywordType",
        "status",
      ];
      const result = this.checkRequiredFields(params, excludeFields);
      if (this.multipleSelection.length == 0 && !result) {
        this.$message.warning("请选择要确认的数据");
      } else {
        const confirmParams =
          this.multipleSelection == ""
            ? params
            : { ids: this.multipleSelection };
         this.financeConfirmDialogData.type =
          this.multipleSelection == "" ? '2' : '1';
        const that = this;
        that.financeConfirmDialogData.confirmParams = confirmParams;
        that.financeConfirmDialogData.show = true;
      }
    },
    // 核对金额
    checkPayment(){
      const params = { ...this.queryParams };
      for (const key in params) {
        if (params[key] == "") {
          delete params[key];
        }
      }
      const excludeFields = [
        "current",
        "size",
        "managerType",
        "handlerType",
        "timeType",
        "keywordType",
        "status",
      ];
      const result = this.checkRequiredFields(params, excludeFields);
      if (this.multipleSelection.length == 0 && !result) {
        this.$message.warning("请选择要核对的数据");
      } else {
        const checkParams =
          this.multipleSelection == ""
            ? params
            : { ids: this.multipleSelection };
         this.checkAmountDialogData.type =
          this.multipleSelection == "" ? '2' : '1';
        const that = this;
        that.checkAmountDialogData.checkParams = checkParams;
        that.checkAmountDialogData.show = true;
        console.log(that.checkAmountDialogData,'88888888');

      };


    },
    // 确认
    confirmHandle(data){
      this.financeConfirmDialogData.confirmParams = data;
      this.financeConfirmDialogData.type = '3';
      this.financeConfirmDialogData.show = true;
    },
    // 核对一致
    checkSameHandle(row){
      const params = {
        ids:[row.id],
        cashierStatus: 1,
        cashierRemark: 'recceived',
      };
      this.$confirm("请确定要标记为核对一致吗?", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      }).then(() => {
        cashierConfirmApi(params).then(res => {
          this.$message.success("核对一致成功");
          this.getList();
        });
      });
    },
    // 核对不一致
    checkDiffHandle(row){
      this.checkAmountDialogData.type = '3';
      this.checkAmountDialogData.checkParams = row;
      this.checkAmountDialogData.show = true;
    },
    // 删除
    cancelHandle(row){
      this.$confirm("是否确认删除该条数据?", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      }).then(() => {
        paymentDeleteApi(row.id).then(res => {
          this.$message.success("删除成功");
          this.handleQuery();
        });
      });
    },
    // 将单个 PDF URL 的第一页渲染为 base64 图片
    async convertPdfToImage(pdfUrl) {
      const loadingTask = pdfjsLib.getDocument({ url: pdfUrl, withCredentials: false });
      const pdf = await loadingTask.promise;
      const page = await pdf.getPage(1);
      const viewport = page.getViewport({ scale: 2.0 });
      const canvas = document.createElement('canvas');
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      const ctx = canvas.getContext('2d');
      await page.render({ canvasContext: ctx, viewport }).promise;
      return canvas.toDataURL('image/png');
    },

    // 转账凭证查看：PDF 地址自动转为图片后预览
    async viewVoucher(urls, rowId) {
      if (!urls || urls.length === 0) {
        this.$message.warning('暂无凭证图片');
        return;
      }

      // 若已转换过，直接打开预览
      if (this.voucherPreviewMap[rowId]) {
        this.$nextTick(() => {
          const imageRef = this.$refs[`voucherImage_${rowId}`];
          if (imageRef) {
            const imageComponent = Array.isArray(imageRef) ? imageRef[0] : imageRef;
            imageComponent.clickHandler();
          }
        });
        return;
      }

      // 标记加载中
      this.$set(this.voucherLoadingMap, rowId, true);

      try {
        const convertedUrls = await Promise.all(
          urls.map(async (url) => {
            if (url && /\.pdf(\?.*)?$/i.test(url)) {
              try {
                return await this.convertPdfToImage(url);
              } catch (e) {
                console.error('PDF 转图片失败:', url, e);
                return url;
              }
            }
            return url;
          })
        );

        this.$set(this.voucherPreviewMap, rowId, convertedUrls);

        // 等待 el-image 渲染后再触发预览
        this.$nextTick(() => {
          const imageRef = this.$refs[`voucherImage_${rowId}`];
          if (imageRef) {
            const imageComponent = Array.isArray(imageRef) ? imageRef[0] : imageRef;
            imageComponent.clickHandler();
          }
        });
      } catch (e) {
        console.error('凭证预览失败:', e);
        this.$message.error('凭证预览失败，请稍后重试');
      } finally {
        this.$set(this.voucherLoadingMap, rowId, false);
      }
    },
    // 下载发票
    downInvoice(invoiceUrls){
      if (!invoiceUrls || invoiceUrls.length === 0) {
        this.$message.warning('暂无发票可下载');
        return;
      }
      const validUrls = invoiceUrls.filter(url => url && url.trim());
      // 如果只有一个发票，直接下载
      if (validUrls.length === 1) {
        this.downloadFile(validUrls[0]);
        return;
      }
      // 如果有多个发票，打包成 ZIP 下载
      this.downloadAsZip(validUrls);
    },
    // 单个文件下载
    downloadFile(url) {
      const fileName = this.getFileName(url);
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName;
      link.target = '_blank';

      fetch(url)
        .then(res => {
          if (!res.ok) throw new Error('下载失败');
          return res.blob();
        })
        .then(blob => {
          const blobUrl = window.URL.createObjectURL(blob);
          link.href = blobUrl;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          window.URL.revokeObjectURL(blobUrl);
          this.$message.success('下载成功');
        })
        .catch(err => {
          console.error('下载失败:', err);
          // window.open(url, '_blank');
        });
    },
    // 打包下载
    downloadAsZip(urls) {
      const loading = this.$loading({ lock: true, text: '正在打包下载...' });
      const zip = new JSZip();
      // const folder = zip.folder('发票文件');

      // const tasks = urls.map(url =>
      //   fetch(url)
      //     .then(res => res.blob())
      //     .then(blob => folder.file(this.getFileName(url), blob))
      //     .catch(err => console.error('下载失败:', url, err))
      // );

      const tasks = urls.map(url =>
        fetch(url)
          .then(res => res.blob())
          .then(blob => {
            const fileName = this.getFileName(url);
            zip.file(fileName, blob);
          })
          .catch(err => console.error('下载失败:', url, err))
      );

      Promise.all(tasks)
        .then(() => zip.generateAsync({ type: 'blob' }))
        .then(content => {
          saveAs(content, `发票文件.zip`);
          loading.close();
          this.$message.success('下载成功');
        })
        .catch(err => {
          loading.close();
          this.$message.error('下载失败');
        });
    },
    // 提取文件名
    getFileName(url) {
      try {
        let name = url.split('/').pop();
        name = decodeURIComponent(name);
        name = name.replace(/^\d+_/, '');
        return name;
      } catch {
        return `文件_${Date.now()}`;
      }
    },

    // 充值金额双击可编辑
    handleChBlur(info, rowItem) {
      rowItem.rechargeAmount = info;
      if (info === '--' || info === '' || info === null || info === undefined) {
        rowItem.rechargeAmount = null;
      }
      editInfoApi(rowItem)
        .then(res => {
          this.$message.success("数据更新成功");
          this.getList();
        })
        .catch(err => {
          this.$message.error(JSON.stringify(err));
        });
    },
    // 手续费
    handleChBlur1(info, rowItem){
      rowItem.feeAmount = info;
      if (info === '--' || info === '' || info === null || info === undefined) {
        rowItem.feeAmount = null;
      }
      editInfoApi(rowItem)
        .then(res => {
          this.$message.success("数据更新成功");
          this.getList();
        })
        .catch(err => {
          this.$message.error(JSON.stringify(err));
        });
    },
    // bs备注
    handleChBlur2(info, rowItem){
      rowItem.bsRemark = info;
      editInfoApi(rowItem)
        .then(res => {
          this.$message.success("数据更新成功");
          this.getList();
        })
        .catch(err => {
          this.$message.error(JSON.stringify(err));
        });
    },
    // 财务备注
    handleChBlur3(info, rowItem){
      rowItem.financeRemark = info;
      editInfoApi(rowItem)
        .then(res => {
          this.$message.success("数据更新成功");
          this.getList();
        })
        .catch(err => {
          this.$message.error(JSON.stringify(err));
        });
    },
    // 出纳备注
    handleChBlur4(info, rowItem){
      rowItem.cashierRemark = info;
      editInfoApi(rowItem)
        .then(res => {
          this.$message.success("数据更新成功");
          this.getList();
        })
        .catch(err => {
          this.$message.error(JSON.stringify(err));
        });
    },
    // 发货标准备注
    handleChBlur5(info, rowItem){
      rowItem.shipStandardRemark = info;
      editInfoApi(rowItem)
      .then(res => {
        this.$message.success("数据更新成功");
        this.getList();
      })
      .catch(err => {
        this.$message.error(JSON.stringify(err));
      });
    },
    // 新增payment
    addPayment() {
      this.addPaymentDialogData.editData = null;
      this.addPaymentDialogData.show = true;
    },
    // 编辑payment
    editPayment(row) {
      detailPaymentApi(row.id).then(res => {
        if (res.data) {
          this.addPaymentDialogData.editData = res.data;
          this.addPaymentDialogData.show = true;
        } else {
          this.addPaymentDialogData.show = false;
        }
      });
    },
    // 根绝币种获取币种符号
    getCurrencySymbol(currency) {
      if (!currency) return '$';  // 默认返回美元符号
      return this.currencySymbols[currency] || currency;  // 找不到就返回原币种代码
    },
  }
};
</script>

<style scoped lang="scss">
.formbox {
  ::v-deep .el-form-item {
    margin-bottom: 10px;
  }
}

.el-dropdown-link {
  cursor: pointer;
  color: #606266;
  font-size: 14px;
  display: flex;
  align-items: center;
}

.display-flex {
  display: flex;
  align-items: center;
}

.el-dropdown-link {
  cursor: pointer;
  font-size: 14px;
  color: #606266;
  font-weight: 700;
  display: inline-block;
  text-align: right;
}

.newTagClass{
  width: 24px;
  height: 24px;
  position: absolute;
  top: 0;
  right: 0;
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

::v-deep  .el-table__cell{
  padding: 6px 0;
}
</style>
