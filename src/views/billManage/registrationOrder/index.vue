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
        <!-- 查询表单 -->
        <el-form
          :model="queryParams"
          ref="queryFormRef"
          :inline="true"
          class="formbox-sty"
          label-width="82px"
        >
          <el-form-item label="客户" prop="cusCode">
            <el-select
              v-model="queryParams.cusCode"
              placeholder="请选择客户"
              clearable
              style="width: 180px"
              multiple
              collapse-tags
              filterable
              reserve-keyword
              size="small"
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
          <el-form-item label="日期" prop="">
            <div class="display-flex" style="margin-left: 3px">
              <el-date-picker
                v-model="queryParams.dtBegin"
                style="width: 180px"
                size="small"
                placeholder="开始时间"
                value-format="yyyy-MM-dd"
                type="date"
              ></el-date-picker>
              <span style="box-sizing: border-box; margin: 0 6px">-</span>
              <el-date-picker
                v-model="queryParams.dtEnd"
                style="width: 180px"
                size="small"
                placeholder="结束时间"
                value-format="yyyy-MM-dd"
                type="date"
                @change="handleQuery"
              ></el-date-picker>
            </div>
          </el-form-item>
          <el-form-item label="操作组确认">
            <el-select
              size="small"
              v-model="queryParams.opConfirmFlag"
              style="width: 180px"
              clearable
              placeholder="请选择"
              @change="handleQuery"
            >
              <el-option :value="true" label="是"></el-option>
              <el-option :value="false" label="否"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="财务组确认">
            <el-select
              size="small"
              style="width: 180px"
              v-model="queryParams.financeConfirmFlag"
              clearable
              placeholder="请选择"
              @change="handleQuery"
            >
              <el-option :value="true" label="是"></el-option>
              <el-option :value="false" label="否"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="创建人">
            <el-select
              size="small"
              style="width: 180px"
              v-model="queryParams.createIds"
              clearable
              filterable
              reserve-keyword
              collapse-tags
              multiple
              placeholder="请选择"
              @change="handleQuery"
            >
              <el-option
                v-for="(item, index) in creatNameListOption"
                :key="index"
                :value="item.userId"
                :label="item.nickName"
              ></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="财务">
            <el-select
              size="small"
              style="width: 180px"
              v-model="queryParams.cwIds"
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
          <el-form-item label="账单员" v-if="isSeniorFlg">
            <el-select
              size="small"
              style="width: 180px"
              v-model="queryParams.zdyIds"
              clearable
              filterable
              reserve-keyword
              collapse-tags
              placeholder="请选择"
              multiple
              @change="handleQuery"
            >
              <el-option
                v-for="(item, index) in creatNameListOption"
                :key="index"
                :value="item.userId"
                :label="item.nickName"
              ></el-option>
            </el-select>
          </el-form-item>

          <el-form-item label="业务开发" v-if="isSeniorFlg">
            <el-select
              size="small"
              style="width: 180px"
              v-model="queryParams.kfIds"
              clearable
              filterable
              reserve-keyword
              collapse-tags
              multiple
              placeholder="请选择"
              @change="handleQuery"
            >
              <el-option
                v-for="(item, index) in kfListOption"
                :key="index"
                :value="item.userId"
                :label="item.nickName"
              ></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="业务维护" v-if="isSeniorFlg">
            <el-select
              size="small"
              style="width: 180px"
              v-model="queryParams.ywIds"
              clearable
              filterable
              reserve-keyword
              collapse-tags
              multiple
              placeholder="请选择"
              @change="handleQuery"
            >
              <el-option
                v-for="(item, index) in ywListOption"
                :key="index"
                :value="item.userId"
                :label="item.nickName"
              ></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="排序方式" v-if="isSeniorFlg">
            <el-select
              size="small"
              style="width: 180px"
              v-model="queryParams.sortAsc"
              clearable
              placeholder="请选择"
              @change="handleQueryBySort"
            >
              <el-option :value="true" label="正序"></el-option>
              <el-option :value="false" label="倒序"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="备注" prop="remark" v-if="isSeniorFlg">
            <el-input
              style="width: 180px"
              size="small"
              placeholder="备注"
              clearable
              v-model="queryParams.remark"
              @keyup.enter.native="handleQuery"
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
            <el-button type="primary" size="mini" @click="handleToggleSenior">{{
              isSeniorFlg ? "收起高级检索" : "展开高级搜索"
            }}</el-button>
          </el-form-item>
        </el-form>
        <!--  v-hasPermi="['registration:button:add']" -->
        <div class="optionbox-btn">
          <el-button
            size="mini"
            type="primary"
            plain
            @click="addOrderData"
            v-if="isButtonFlg"
            >新增</el-button
          >
          <div class="spacer"></div> <!-- 占位元素 -->
          <span
            v-if="todoHintRedDot || todoHintFinanceDept"
            class="todo-hint-line"
            @click.stop="openFinanceOutboardPanel"
          >
            <span v-if="todoHintRedDot" class="todo-hint-dot"></span>
            <template v-if="todoHintFinanceDept">
              <span class="todo-hint-text">今日待办</span>
              <span class="todo-hint-count">{{ todoHintPendingBillCount }}</span>
            </template>
          </span>
          <span class="optionbox-btn-rd"
            >出账单量：
            <span class="optionbox-btn-rd2">{{ sumSaleNum }}</span></span
          >
        </div>
        <!-- 表格 -->
        <el-table
          v-loading="loading"
          :data="tableData"
          ref="mainTableRef"
          :height="tableHeight"
          :cell-class-name="'tablecell-box'"
          @sort-change="tableSortMethod"
        >
          <el-table-column
            label="日期"
            align="center"
            prop="opDate"
            width="110"
            :show-overflow-tooltip="true"
          />
          <el-table-column
            label="客户"
            align="center"
            prop="cusCode"
            width="110"
            sortable="custom"
            column-key="id"
            :show-overflow-tooltip="true"
            fixed
          >
            <template slot-scope="{ row }">
              <editableCell
                v-if="row.id"
                :readonly="!isButtonFlg"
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
              <p
                class="pd0-mg0 zdbz-title"
                @click="handleOpenRmerk(row)"
                v-if="row.billRemark"
              >
                账单备注
              </p>
              <!--payment 发货标准-->
              <el-tooltip class="item"
                          v-if="row.simpleShipStandardText"
                          :disabled="!row.shipStandardRemark"
                          effect="dark" :content="row.shipStandardRemark">
                <el-link type="primary" @click="handleJumpUrl(row)">{{ row.simpleShipStandardText }}</el-link>
              </el-tooltip>
            </template>
          </el-table-column>
          <el-table-column
            label="订单"
            align="center"
            prop="cusCode"
            width="160"
            :show-overflow-tooltip="true"
          >
            <template slot-scope="{ row }">
              <div>
                <span style="display: inline-block; min-width: 90px"
                  >订单数: {{ row.orderNum }}
                </span>
                <span
                  v-if="isButtonFlg"
                  style="display: inline-block; width: 40px"
                >
                  <i
                    style="margin: 0 6px; cursor: pointer; color: #409eff"
                    class="el-icon-edit-outline"
                    @click="editOrder(row)"
                  ></i>
                  <i
                    style="cursor: pointer; color: #409eff"
                    class="el-icon-document-copy"
                    @click="copyOrder(row.orders)"
                  ></i>
                </span>
              </div>
              <!-- <div>  后端还没对接
                <span style="display: inline-block; min-width: 90px; color: #f56c6c;"
                  >差异数: 0 {{ row.hhh }}
                </span>
                <span  v-if="isButtonFlg" style="display: inline-block;width: 40px;">
                  <i
                    style="margin: 0 0 0 6px;cursor: pointer; color: #409eff"
                    class="el-icon-document-copy"
                    @click="copyOrder(row.hh)"
                  ></i>
                </span>
              </div> -->
            </template>
          </el-table-column>
          <el-table-column
            align="center"
            prop="cusCode"
            min-width="150"
            :show-overflow-tooltip="true"
          >
            <template #header>
              <span class="tablehead-tit"
                >其他账单
                <el-tooltip class="item" effect="dark">
                  <div slot="content">
                    售后数：操作组确认时，当前客户待审核且有物流单号的售后条数<br />不开单数：操作组确认时，当前客户待入账的不开单条数
                  </div>
                  <i class="el-icon-question tablehead-tit-icon"></i>
                </el-tooltip>
              </span>
            </template>
            <template slot-scope="{ row }">
              <p
                class="pd0-mg0"
                v-if="row.afterSaleNum && row.afterSaleNum > 0"
              >
                <el-link type="primary" @click="toOrderDetial(row)">
                  <span v-show="row.id">售后数:</span>
                  {{ row.afterSaleNum }}</el-link
                >
              </p>
              <p
                class="pd0-mg0"
                v-if="
                  row.bkdWaitingCreditOrderNum &&
                  row.bkdWaitingCreditOrderNum > 0
                "
              >
                <el-link type="primary" @click="toBkOrderDetial(row)">
                  <span v-show="row.id">不开单:</span>
                  {{ row.bkdWaitingCreditOrderNum }}</el-link
                >
              </p>
              <p
                class="pd0-mg0"
                v-if="
                  row.cusFinanceUncheckedCount &&
                  row.cusFinanceUncheckedCount > 0
                "
              >
                <el-link type="primary" @click="handleJumpPaymentUrl(row)">
                  <span v-show="row.id">payment:</span>
                  {{ row.cusFinanceUncheckedCount }}</el-link
                >
              </p>
              <p class="pd0-mg0" v-if="row.commissionHint">
                <el-link type="primary" @click="toCommissionDetail(row)">
                  有返佣
                </el-link>
              </p>
            </template>
          </el-table-column>
          <el-table-column
            label="备注1"
            align="center"
            prop="remark1"
            min-width="160"
            :show-overflow-tooltip="true"
          >
            <template slot-scope="{ row }">
              <editableCell
                v-if="row.id"
                :readonly="!isButtonFlg"
                :inputValue="row.remark1"
                @hdBlur="handleChBlur1($event, row)"
              ></editableCell>
              <el-input v-else size="mini" v-model="row.remark1"></el-input>
            </template>
          </el-table-column>
          <el-table-column
            label="备注2"
            align="center"
            prop="remark2"
            min-width="160"
            :show-overflow-tooltip="true"
          >
            <template slot-scope="{ row }">
              <editableCell
                :inputValue="row.remark2"
                :readonly="!isButtonFlg"
                v-if="row.id"
                @hdBlur="handleChBlur2($event, row)"
              ></editableCell>
              <el-input
                v-else
                size="mini"
                v-model="row.remark2"
              ></el-input> </template
          ></el-table-column>
          <!-- <el-table-column
            label="结算状态"
            align="center"
            prop="balanceStatus"
            width="130"
          >
            <template slot-scope="{ row }">
              {{
                row.balanceStatus == ""
                  ? ""
                  : row.balanceStatus == "0"
                  ? "已下载"
                  : "已结算"
              }}
            </template>
          </el-table-column> -->
          <el-table-column
            label="订单下载"
            align="center"
            prop="balanceStatus"
            width="130"
            :show-overflow-tooltip="true"
          >
            <template slot-scope="{ row }">
              {{
                row.balanceStatus == ""
                  ? ""
                  : row.balanceStatus == "0"
                  ? "结算中"
                  : "已完成"
              }}
            </template>
          </el-table-column>
          <el-table-column
            label="操作组确认"
            align="center"
            min-width="120"
            prop="opConfirmFlag"
            :show-overflow-tooltip="true"
          >
            <template slot-scope="{ row }">
              <el-checkbox
                v-model="row.opConfirmFlag"
                :disabled="!isButtonFlg"
                @change="oprateConfirmHandle(row)"
              ></el-checkbox
              ><br />
              <span v-if="row.opConfirmDt">{{
                row.opConfirmDt.substring(5)
              }}</span>
            </template>
          </el-table-column>
          <el-table-column
            label="财务组确认"
            min-width="120"
            align="center"
            prop="financeConfirmFlag"
            :show-overflow-tooltip="true"
          >
            <template slot-scope="{ row }">
              <el-checkbox
                v-model="row.financeConfirmFlag"
                :disabled="!isButtonFlg"
                @change="accountConfirmHandle(row)"
              ></el-checkbox>
              <br />
              <span v-if="row.financeConfirmDt">{{
                row.financeConfirmDt.substring(5)
              }}</span>
            </template>
          </el-table-column>
          <el-table-column
            prop="gmtCreateName"
            label="创建人"
            align="center"
            min-width="110"
            show-overflow-tooltip
          ></el-table-column>
          <el-table-column
            prop="financeConfirmName"
            label="账单员"
            align="center"
            min-width="110"
            show-overflow-tooltip
          ></el-table-column>
          <el-table-column prop="cwList" label="财务" align="center" min-width="110" show-overflow-tooltip>
            <template slot-scope="{ row }">
              <span v-if="row.cwList">{{ row.cwList.join('、') }}</span>
<!--              <p-->
<!--                class="pd0-mg0 text-overhiden"-->
<!--                v-for="(item, index) in row.cwList"-->
<!--                :key="index"-->
<!--                :title="item"-->
<!--              >-->
<!--                {{ item }}-->
<!--              </p>-->
            </template>
          </el-table-column>
          <el-table-column prop="ywList" label="业务维护" align="center" min-width="110" show-overflow-tooltip>
            <template slot-scope="{ row }">
              <span v-if="row.ywList">{{ row.ywList.join('、') }}</span>
<!--              <p-->
<!--                class="pd0-mg0 text-overhiden"-->
<!--                v-for="(item, index) in row.ywList"-->
<!--                :key="index"-->
<!--                :title="item"-->
<!--              >-->
<!--                {{ item }}-->
<!--              </p>-->
            </template>
          </el-table-column>
          <el-table-column prop="kfList" label="业务开发" align="center" min-width="110" show-overflow-tooltip>
            <template slot-scope="{ row }">
              <span v-if="row.kfList">{{ row.kfList.join('、') }}</span>
<!--              <p-->
<!--                class="pd0-mg0 text-overhiden"-->
<!--                v-for="(item, index) in row.kfList"-->
<!--                :key="index"-->
<!--                :title="item"-->
<!--              >-->
<!--                {{ item }}-->
<!--              </p>-->
            </template>
          </el-table-column>
          <el-table-column
            label="操作"
            align="center"
            fixed="right"
            min-width="100"
            prop="cusCode"
          >
            <template slot-scope="{ row, $index }">
              <el-button
                style="margin-right: 8px"
                type="text"
                @click="saveOrderData(row, $index)"
                v-if="isButtonFlg"
                >保存</el-button
              >
              <el-button
                type="text"
                @click="deleteOrderData(row, $index)"
                v-if="isButtonFlg"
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
      </div>
    </div>
    <!-- <el-button
      style="position: absolute; left: 300px; top: calc(50% - 30px)";
        v-show="!isCalendarVisible || isCalendarVisible"
        @click="toggleCalendar"
        size="small"
        icon="el-icon-d-arrow-left"
        >8888</el-button
      > -->
    <!-- 订单编辑 -->
    <MulSearchDialog
      mulTitle="待出账订单"
      :dataObjF="waitBillOrderDialogData.orderData"
      ref="waitBillOrderDialogRefs"
      :show.sync="waitBillOrderDialogData.show"
      @save="saveWaitBillOrder"
    ></MulSearchDialog>
    <!-- 财务确认弹窗 -->
    <FinanceConfirmDialog
      :visible.sync="financeConfirmDialog.visible"
      :current-row="financeConfirmDialog.currentRow"
      :unconfirmed-data="financeConfirmDialog.unconfirmedData"
      @confirm-current="handleConfirmCurrent"
      @confirm-all="handleConfirmAll"
      @close="handleConfirmCancel"
    />
    <FloatingRobotDemo ref="financeOutboardPanel" />
  </div>
</template>

<script>
import { listMerchantApi } from "@/api/pub/pubApi";
import {
  listOperateRegistrationApi,
  saveOrderDataApi,
  financeConfirmApi,
  opConfirmApi,
  syncSaleOrderNumApi,
  deleteRegistrationApi,
  getRegistrationSumSaleNum,
  financeConfirmMulApi,
  checkNotFinanceConfirmedMonthlyApi,
  getTodoHintApi
} from "@/api/registration/registrationOrder";
import moment from "moment";
import MulSearchDialog from "@/views/billManage/billDetails/components/mulSearchDialog.vue";
import FinanceConfirmDialog from "./components/FinanceConfirmDialog.vue"; // 财务确认查询弹窗
import FloatingRobotDemo from "@/components/FloatingRobotDemo";
import editableCell from "@/components/PageComponents/editableCell.vue";
import store from "@/store";
import { listUser } from "@/api/system/user";
export default {
  name: "Registration",
  components: { MulSearchDialog, editableCell, FinanceConfirmDialog, FloatingRobotDemo },
  props: {},
  data() {
    return {
      isTransLR: true, // 是否日历伸缩
      caleOpDate: new Date(),
      isSeniorFlg: false, // 是否展开高级搜索
      total: 0,
      pageSizes: [100, 200, 300],
      loading: false,
      queryParams: {
        opDate: moment(new Date().getTime()).format("YYYY-MM-DD"),
        current: 1,
        size: 100,
        cusCode: "",
        dtBegin: "",
        dtEnd: "",
        remark: "",
        opConfirmFlag: "",
        financeConfirmFlag: "",
        kfIds: [], // 业务开发
        ywIds: [], // 业务维护
        cwIds: [], // 财务
        zdyIds: [], // 账单员
        createIds: [], // 创建人
        sortAsc: true // 是否正序 默认true,或者不传
      },
      cloneQueryParams: {},
      merchantOptions: [],
      creatNameListOption: [], // 创建人option
      financeConNameListOption: [], // 账单员option
      cwListOption: [], // 财务option
      ywListOption: [], // 业务维护option
      kfListOption: [], // 业务开发option
      tableData: [],
      tableDataNew: [],
      tableHeight: 600,
      waitBillOrderDialogData: {
        show: false,
        orderData: {}
      },
      rowData: {},
      isCalendarVisible: true,
      afterSaleOrders: "",
      sumSaleNum: 0, // 出账总量
      todoHintRedDot: false, // 接口 showRedDot：是否展示红点
      todoHintFinanceDept: false, // 接口 financeDept：是否展示「今日待办」+ 数量
      todoHintPendingBillCount: 0, // 今日待办单量
      todoHintTimer: null, // 红点轮询定时器
      // 财务确认弹窗数据
      financeConfirmDialog: {
        visible: false,
        currentRow: {},
        unconfirmedData: [],
      },
      iding: '', // 原始id
    };
  },
  computed: {
    calendarSpan() {
      return this.isCalendarVisible ? 6 : 0;
    },
    isButtonFlg() {
      const userInfo = store.state.user.userInfo;
      let isExit = false;
      if (userInfo.roles && userInfo.roles.length > 0) {
        for (let i = 0; i < userInfo.roles.length; i++) {
          let item = userInfo.roles[i];
          if (item.roleKey === "admin") {
            isExit = true;
            return isExit;
          }
          if (item.roleKey === "restbs") {
            isExit = true;
          }
        }

        return isExit;
      }
    }
  },
  methods: {
    getList() {
      this.loading = true;
      if (this.queryParams.opDate != null) {
        this.queryParams.opDate = moment(
          new Date(this.queryParams.opDate).getTime()
        ).format("YYYY-MM-DD");
      }
      // 从永久缓存中获取排序方式
      const sortMethods = localStorage.getItem("userSortMethod");
      if (!sortMethods) {
        this.queryParams.sortAsc = true;
      } else {
        this.queryParams.sortAsc = sortMethods === "ascending" ? true : false;
      }
      listOperateRegistrationApi(this.queryParams).then(res => {
        this.getSumcountByParams(this.queryParams);
        this.tableData = res.data.records;
        this.tableData = res.data.records.map(item => {
          return {
            ...item,
            opDate: moment(item.opDate).format("YYYY-MM-DD")
          };
        });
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
    // 获取商户列表
    getMerchantOptions() {
      listMerchantApi().then(res => {
        this.merchantOptions = res.data;
      });
    },
    // 日期點擊事件
    handleDateSelect(day) {
      this.queryParams.opDate = day.day;
      this.handleQuery();
    },
    // 新增數據
    addOrderData() {
      if (this.queryParams.opDate != null) {
        this.queryParams.opDate = moment(
          new Date(this.queryParams.opDate).getTime()
        ).format("YYYY-MM-DD");
      }
      this.tableData.unshift({
        opDate: this.queryParams.opDate,
        financeConfirmFlag: false,
        opConfirmFlag: false,
        balanceStatus: "",
        cusCode: "",
        orders: "",
        remark1: "",
        remark2: "",
        isSelecting: true // 新增行时默认显示下拉框
      });
    },
    handleDblClick(row) {
      row.isSelecting = true; // 双击时显示下拉框
    },
    handleSelectChange(row) {
      row.isSelecting = false; // 选择后隐藏下拉框
      this.handleChBlur(row.cusCode, row); // 调用保存逻辑
    },

    // 刪除
    deleteOrderData(row, index) {
      const _this = this;
      _this
        .$confirm("确定刪除该条数据?", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning"
        })
        .then(() => {
          if (row.id) {
            deleteRegistrationApi({ id: row.id }).then(res => {
              _this.$message.success("刪除成功");
              _this.getList();
            });
          } else {
            _this.tableData.splice(index, 1);
          }
        })
        .catch(() => {
          _this.$message.info("取消操作");
        });
    },
    // 操作組确认
    oprateConfirmHandle(data) {
      if (!data.id) {
        return this.$message.success("请先保存数据");
      } else {
        const params = {
          id: data.id,
          opConfirmFlag: data.opConfirmFlag,
          afterSaleNum: data.orderNum
        };
        opConfirmApi(params).then(res => {
          const result = res.data; //null:成功，1:已被操作，2:订单数已更新
          switch (result.type) {
            case 1:
              this.$message.warning("订单状态已经更新，请重新查询列表数据");
              break;
            case 2:
              this.$message.warning("订单数有更新，请重新查询列表数据");
              break;
            default:
              if (data.opConfirmFlag) {
                this.$message.success("订单已确认");
                syncSaleOrderNumApi({ id: params.id }).then(res => {
                  this.getList();
                });
              } else {
                this.$message.success("订单确认已取消");
                this.getList();
              }
              return;
          }
        });
      }
    },
    // 財務确认
    // accountConfirmHandle(data) {
    //   const params = {
    //     id: data.id,
    //     financeConfirmFlag: data.financeConfirmFlag,
    //     afterSaleNum: data.orderNum
    //   };
    //   financeConfirmApi(params).then(res => {
    //     const result = res.data; //null:成功，1:已被操作，2:订单数已更新
    //     switch (result.type) {
    //       case 1:
    //         this.$message.warning("订单状态已经更新，请重新查询列表数据");
    //         break;
    //       case 2:
    //         this.$message.warning("订单数有更新，请重新查询列表数据");
    //         break;
    //       default:
    //         if (data.financeConfirmFlag) {
    //           this.$message.success("财务已确认");
    //         } else {
    //           this.$message.success("财务确认已取消");
    //         }
    //         this.getList();
    //         return
    //     }

    //   });
    // },
    // ---------------------------财务确认新逻辑--------------------------------------
    async accountConfirmHandle(data) {
      this.iding  = data.id; // 存下操作id
      if (!data.financeConfirmFlag) {
        this.executeFinanceConfirm(data);
        return;
      }
      const checkResult = await checkNotFinanceConfirmedMonthlyApi({
        cusCode: data.cusCode,
        id: data.id
      });
      const unconfirmedData = checkResult.data || [];
      if (unconfirmedData.length > 0) {
        this.showFinanceConfirmDialog(data, unconfirmedData);
      } else {
        this.executeFinanceConfirm(data);
      }
    },
    // 显示财务确认弹窗并赋值
    showFinanceConfirmDialog(currentRow, unconfirmedData) {
      this.financeConfirmDialog.currentRow = currentRow;
      this.financeConfirmDialog.unconfirmedData = unconfirmedData;
      this.financeConfirmDialog.visible = true;
    },
    // 执行财务确认（单条确认）
    async executeFinanceConfirm(data) {
      const params = {
        id: data.id,
        financeConfirmFlag: data.financeConfirmFlag,
        afterSaleNum: data.orderNum
      };
      try {
        const res = await financeConfirmApi(params);
        const result = res.data; //null:成功，1:已被操作，2:订单数已更新
        switch (result.type) {
          case 1:
            this.$message.warning("订单状态已经更新，请重新查询列表数据");
            break;
          case 2:
            this.$message.warning("订单数有更新，请重新查询列表数据");
            break;
          default:
            if (data.financeConfirmFlag) {
              this.$message.success("财务已确认");
            } else {
              this.$message.success("财务确认已取消");
            }
            this.getList();
            return;
        }
      } catch (error) {
        console.error("财务确认失败:", error);
        this.$message.error("财务确认失败，请重试");
        throw error;
      }
    },
    // 仅确认当前 - 调用单条确认接口
    async handleConfirmCurrent(data) {
      try {
        await this.executeFinanceConfirm(data);
        this.financeConfirmDialog.visible = false;
      } catch (error) {
        console.error("确认失败:", error);
      }
    },
    // 全部确认 - 调用批量确认接口
    async handleConfirmAll({ currentRow, unconfirmedData }) {
      try {
        const confirmParams = {
          ids: [currentRow.id, ...unconfirmedData.map(item => item.id)], // 当前记录ID + 未确认记录ID数组
          financeConfirmFlag: true,
          afterSaleNum: currentRow.orderNum
        };
        // 调用批量确认接口
        await financeConfirmMulApi(confirmParams);
        this.$message.success("批量确认成功");
        this.financeConfirmDialog.visible = false;
        this.getList();
      } catch (error) {
        console.error("批量确认失败:", error);
        this.$message.error("批量确认失败，请重试");
      }
    },
    // 取消确认 - 直接关闭弹窗，不做任何处理
    handleConfirmCancel() {
      this.financeConfirmDialog.visible = false;
      const item = this.tableData.find(item => item.id === this.iding);
      if (item) {
          item.financeConfirmFlag = !item.financeConfirmFlag;
      }
    },

    // -------------------------------------------------------------------------

    editOrder(data) {
      this.waitBillOrderDialogData.show = true;
      if ("id" in data) {
        this.waitBillOrderDialogData.orderData = data;
      } else {
        this.waitBillOrderDialogData.orderData = {};
      }
      this.rowData = { ...data };
    },
    // 订单编辑确认
    saveWaitBillOrder(data) {
      // this.orderNos = data.replace(/[，\n]/g, ",").split(",");
      this.orderNos = [
        ...new Set(data.replace(/[，\n]/g, ",").split(",").filter(e=> e))
      ].join(",");
      this.rowData.orders = this.orderNos;
      this.$message.warning("订单提交需要些时间，耐心等待");
      if (!this.rowData.cusCode) {
        return this.$message.warning("客户不能为空");
      }
      saveOrderDataApi(this.rowData).then(res => {
        this.$message.success("订单提交成功");
        this.waitBillOrderDialogData.show = false;
        this.orderNos = "";
        this.$refs.waitBillOrderDialogRefs.closeLoading();
        this.getList();
      });
    },
    // 表格编辑客户
    handleChBlur(info, rowItem) {
      if (rowItem.id) {
        rowItem.cusCode = info;
        saveOrderDataApi(rowItem).then(res => {
          this.$message.success("客户修改成功");
          this.getList();
        });
      }
    },
    // 表格编辑备注1
    handleChBlur1(info, rowItem) {
      if (rowItem.id) {
        rowItem.remark1 = info;
        saveOrderDataApi(rowItem).then(res => {
          this.$message.success("备注1修改成功");
          this.getList();
        });
      }
    },
    // 表格编辑备注2
    handleChBlur2(info, rowItem) {
      if (rowItem.id) {
        rowItem.remark2 = info;
        saveOrderDataApi(rowItem).then(res => {
          this.$message.success("备注2修改成功");
          this.getList();
        });
      } else {
        rowItem.remark2 = info;
      }
    },
    // 新增保存数据
    saveOrderData(row, index) {
      saveOrderDataApi(row).then(res => {
        this.$message.success("保存成功");
        this.getList();
      });
    },
    // 售后跳转
    toOrderDetial(data) {
      this.afterSaleOrders = data.afterSaleOrders;
      if (data.afterSaleNum === 0) {
        return this.$message.warning("该订单暂无售后单");
      }
      if (data.afterSaleNum == null) {
        return this.$message.warning("请先订单确认");
      }
      this.$router.push({
        path: "/afterSalesManage/AfterSales",
        query: {
          // afterSaleOrders: this.afterSaleOrders,
          cusId: data.cusId,
          hasNewTrack: "1", //新物流单号是否存在，默认是
          status: "2" // 待审核
        }
      });
    },
    // 不开单跳转
    toBkOrderDetial(data) {
      if (data.bkdWaitingCreditOrderNum === 0) {
        return this.$message.warning("该订单暂无不开单");
      }
      if (data.bkdWaitingCreditOrderNum == null) {
        return this.$message.warning("请先订单确认");
      }
      this.$router.push({
        path: "/Bill/noBillingFee",
        query: {
          cusId: data.cusId,
          costStatus: 0
        }
      });
    },
    // 复制订单
    copyOrder(data) {
      const orderInfo = data;
      // const orderInfo = data.split(',').map(field => field.trim()).join('\n'); 复制出以换行符分割的字符串
      if (navigator && navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard
          .writeText(orderInfo)
          .then(() => {
            this.$message.success("复制成功");
          })
          .catch(err => {
            this.$message.error("复制失败: " + err);
          });
      } else {
        const textArea = document.createElement("textarea");
        textArea.value = orderInfo;
        document.body.appendChild(textArea);
        textArea.select();
        try {
          document.execCommand("copy");
          this.$message.success("复制成功");
        } catch (err) {
          this.$message.error("复制失败: " + err);
        } finally {
          document.body.removeChild(textArea);
        }
      }
    },
    // 获取按当前条件统计总量
    getSumcountByParams(params) {
      getRegistrationSumSaleNum(params).then(res => {
        this.sumSaleNum = res.data ? res.data : 0;
      });
    },
    // 获取操作登记今日待办提示（showRedDot=红点，financeDept=今日待办+数量）
    fetchTodoHint() {
      getTodoHintApi().then(res => {
        const data = (res && res.data) || {};
        this.todoHintRedDot = !!data.showRedDot;
        this.todoHintFinanceDept = !!data.financeDept;
        this.todoHintPendingBillCount = Number(data.pendingBillCount || 0);
      }).catch(() => {
        this.todoHintRedDot = false;
        this.todoHintFinanceDept = false;
        this.todoHintPendingBillCount = 0;
      });
    },
    openFinanceOutboardPanel() {
      const panel = this.$refs.financeOutboardPanel;
      if (panel && typeof panel.openPanel === "function") {
        panel.openPanel();
      }
    },
    // 高级检索按钮展开/收起
    handleToggleSenior() {
      this.isSeniorFlg = !this.isSeniorFlg;
      this.$nextTick(() => {
        this.layoutTableHeight();
      });
    },
    // 排序方法sortmethods
    handleQueryBySort(info) {
      localStorage.setItem("userSortMethod", info ? "ascending" : "descending");
      this.queryParams.sortAsc = info;
      this.handleQuery();
    },
    tableSortMethod({ column, prop, order }) {
      localStorage.setItem("userSortMethod", column.order);
      switch (column.order) {
        case "ascending": // 升序
          this.queryParams.sortAsc = true;
          this.handleQuery();
          break;
        case "descending": // 降序
          this.queryParams.sortAsc = false;
          this.handleQuery();
          break;
        default:
          return;
      }
    },
    // 日历切换
    toggleCalendar() {
      this.isCalendarVisible = !this.isCalendarVisible;
    },
    // 表格高度自适应
    layoutTableHeight() {
      let _this = this;
      let t = setTimeout(() => {
        clearTimeout(t);
        let hnum = _this.$refs.queryFormRef.$el.offsetHeight;
        _this.tableHeight = `calc(100vh - ${220 + hnum}px)`;
        _this.$refs.mainTableRef.doLayout();
      }, 400);
    },
    // 获取检索option数据
    getDictOptionData() {
      // 获取用户数据
      listUser({}).then(res => {
        // 财务deptId：106  业务开发： 204 业务维护 205
        this.creatNameListOption = res.rows || []; // 创建人
        this.financeConNameListOption = res.rows || []; // 账单员option
        this.cwListOption = res.rows || []; // 财务确认人
        this.ywListOption = res.rows || []; // 业务维护员
        this.kfListOption = res.rows || []; // 业务开发╬
        // if(res.rows && res.rows.length > 0){
        //   res.rows.forEach(item=>{
        //     if(item.deptId === '106'){
        //       this.cwListOption.push(item);
        //     }
        //     if(item.deptId === '204'){
        //       this.kfListOption.push(item)
        //     }
        //     if(item.deptId === '205'){
        //       this.ywListOption.push(item)
        //     }
        //   })
        //
        // }
      });
    },
    // 账单备注
    handleOpenRmerk(item) {
      this.$notify({
        title: `${item.cusCode}`,
        message: `${item.billRemark}`,
        customClass: "notibox-content",
        duration: 0
      });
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
          this.queryParams.opDate = _this.parseTime(
            _this.caleOpDate,
            "{y}-{m}-{d}"
          );
          this.handleQuery();
        });
        // 点击下个月
      });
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
    // payment 增加跳转
    handleJumpUrl(row){
      this.$router.push({
        path:'/Bill/Payment',
        query:{id: row.id, cusCode: row.cusCode, paymentId: row.paymentId}
      })
    },
    handleJumpPaymentUrl(row) {
      const paymentPath = '/Bill/Payment';
      const query = { cuCode: row.cusCode, cusId: row.cusId, status: '1' };
      const isOpen = this.$store.state.tagsView.visitedViews.some(
        v => v.path === paymentPath
      );
      if (isOpen) {
        this.$store
          .dispatch('tagsView/delView', { path: paymentPath, name: 'Payment' })
          .then(() => {
            this.$nextTick(() => {
              this.$router.push({ path: paymentPath, query });
            });
          });
      } else {
        this.$router.push({ path: paymentPath, query });
      }
    },
    // 跳转结算明细-佣金，筛选已结算数据
    toCommissionDetail(row) {
      this.$router.push({
        path: '/Bill/BillDetails',
        query: {
          tab: 'Commission',
          cusId: row.cusId,
          status: '1',
        },
      });
    },
  },
  mounted() {
    this.handleChangeLR();
    this.handleCureChange();
    this.getDictOptionData();
    this.getList();
    this.fetchTodoHint();
    this.todoHintTimer = setInterval(() => {
      this.fetchTodoHint();
    }, 10000);
    this.getMerchantOptions();
    this.cloneQueryParams = this._.cloneDeep(this.queryParams);
    window.onresize = () => {
      this.layoutTableHeight();
    };
  },
  beforeDestroy() {
    if (this.todoHintTimer) {
      clearInterval(this.todoHintTimer);
      this.todoHintTimer = null;
    }
  }
};
</script>

<style lang="scss" scoped>
::v-deep .el-table .cell {
  line-height: 32px;
}
.calendar-day {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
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
    ::v-deep .el-calendar__header{
      padding: 12px 5px;
    }
    ::v-deep .el-calendar__title {
      font-size: 14px !important;
    }
    ::v-deep .el-calendar-table .el-calendar-day {
      height: 40px !important;
      padding: 0 !important;
      position: relative;
    }
    td{
      position: relative;
    }
  }
  .registbox-18 {
    width: calc(100% - 308px);
  }
}
.optionbox-btn {
  margin: 0 0 10px 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  .spacer{
    flex: 1;
  }
  .optionbox-btn-rd {
    font-size: 13px;
    flex-shrink: 0;
  }
  .optionbox-btn-rd2 {
    font-size: 14px;
    color: #f59a23;
    font-weight: bold;
  }
  .todo-hint-line {
    display: inline-flex;
    align-items: center;
    flex-shrink: 0;
    margin-right: 12px;
    cursor: pointer;
  }
  .todo-hint-text {
    color: #1890ff;
    font-size: 14px;
  }
  .todo-hint-count {
    color: #f59a23;
    font-size: 14px;
    font-weight: 700;
    margin-left: 6px;
  }
  .todo-hint-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: #f5222d;
    margin-right: 6px;
    box-shadow: 0 0 0 0 rgba(245, 34, 45, 0.55);
    animation: redDotBreath 1.8s ease-in-out infinite;
  }
}
.formbox-sty {
  .el-form-item {
    margin-bottom: 5px !important;
  }
}
.tablehead-tit {
  .tablehead-tit-icon {
    cursor: pointer;
  }
}

@keyframes redDotBreath {
  0% {
    opacity: 0.35;
    transform: scale(0.92);
    box-shadow: 0 0 0 0 rgba(245, 34, 45, 0.45);
  }
  50% {
    opacity: 1;
    transform: scale(1.08);
    box-shadow: 0 0 0 6px rgba(245, 34, 45, 0.08);
  }
  100% {
    opacity: 0.4;
    transform: scale(0.92);
    box-shadow: 0 0 0 0 rgba(245, 34, 45, 0.45);
  }
}
</style>
<style lang="scss">
.tablecell-box {
  padding: 2px 0 !important;
  .cell {
    line-height: 23px !important;
  }
}
.zdbz-title {
  font-size: 13px;
  color: #409eff;
  cursor: pointer;
}

.trsbox-btn {
  position: absolute;
  top: calc(50% - 30px);
  right: -10px;
  z-index: 999;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;

  .trs-icon {
    color: #ffffff;
    font-size: 22px;
  }
}
.trapezoid-icon {
  width: 16px;
  height: 60px;
  background: #cccccc;
  border-top-right-radius: 12px;
  border-bottom-right-radius: 12px;
  border-top-left-radius: 0;
  border-bottom-left-radius: 0;
}
.trapezoid-icon:hover {
  background: #66b1ff;
}
.text-overhiden {
  overflow: hidden !important;
  text-overflow: ellipsis !important;
  white-space: nowrap !important;
}
</style>
