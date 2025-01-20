<template>
  <div class="app-container">
    <el-row :gutter="10">
      <el-col :span="6">
        <!-- <el-calendar v-model="queryParams.opDate" @click="handleDateSelect(data)">

        </el-calendar> -->
        <el-calendar v-model="queryParams.opDate">
          <template slot="dateCell" slot-scope="{ data }">
            <p
              :class="data.isSelected ? 'is-selected' : ''"
              @click="handleDateSelect(data)"
            >
              {{ data.day.split("-").slice(1).join("-") }}
            </p>
          </template>
        </el-calendar>
      </el-col>
      <el-col :span="18">
        <el-form
          :model="queryParams"
          ref="queryFormRef"
          :inline="true"
          label-width="60px"
        >
          <el-form-item label="客户" prop="cusCode">
            <el-select
              v-model="queryParams.cusCode"
              placeholder="请选择客户"
              clearable
              multiple
              collapse-tags
              filterable
              size="small"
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
                v-model="queryParams.occurDateTimeStart"
                style="width: 180px"
                size="small"
                placeholder="开始时间"
                value-format="yyyy-MM-dd HH:mm:ss"
                type="datetime"
              ></el-date-picker>
              <span style="box-sizing: border-box; margin: 0 6px">-</span>
              <el-date-picker
                v-model="queryParams.occurDateTimeEnd"
                style="width: 180px"
                size="small"
                placeholder="结束时间"
                value-format="yyyy-MM-dd HH:mm:ss"
                type="datetime"
              ></el-date-picker>
            </div>
          </el-form-item>
          <el-form-item label="备注" prop="">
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
          </el-form-item>
        </el-form>
        <el-button
          size="mini"
          type="primary"
          plain
          style="margin: 0 0 10px 20px"
          @click="addOrderData"
          >新增</el-button
        >
        <!-- 表格 -->
        <el-table
          v-loading="loading"
          :data="tableData"
          ref="mainTableRef"
          :height="tableHeight"
          highlight-selection-row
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
            :show-overflow-tooltip="true"
          >
            <template slot-scope="{ row }">
              <!-- <span>{{ row.cusCode }}</span> -->
              <editableCell
                :inputValue="row.cusCode"
                @hdBlur="handleChBlur1($event, row)"
              ></editableCell>
            </template>
          </el-table-column>
          <el-table-column
            label="订单"
            align="center"
            prop="cusCode"
            width="180"
            :show-overflow-tooltip="true"
          >
            <template slot-scope="{ row }">
              <span style="display: inline-block; min-width: 90px"
                >订单数: {{ row.number }}
              </span>
              <span>
                <i
                  style="margin: 0 6px; cursor: pointer; color: #409eff"
                  class="el-icon-edit-outline"
                  @click="editOrder(row)"
                ></i>
                <i
                  style="cursor: pointer; color: #409eff"
                  class="el-icon-document-copy"
                ></i>
              </span>
            </template>
          </el-table-column>
          <el-table-column
            label="售后"
            align="center"
            prop="cusCode"
            min-width="140"
            :show-overflow-tooltip="true"
          >
            <template slot-scope="{ row }">
              <el-link type="primary">售后数量: {{ row.afterNum }}</el-link>
            </template>
          </el-table-column>
          <el-table-column
            label="备注1"
            align="center"
            prop="remark1"
            :show-overflow-tooltip="true"
          />
          <el-table-column
            label="备注2"
            align="center"
            prop="remark2"
            :show-overflow-tooltip="true"
          />
          <el-table-column
            label="系统结算情况"
            align="center"
            prop="balanceStatus"
            width="130"
            :show-overflow-tooltip="true"
          >
            <template slot-scope="{ row }">
              {{ row.balanceStatus == "0" ? "结算中" : "已完成" }}
            </template>
          </el-table-column>
          <el-table-column
            label="操作组确认"
            align="center"
            prop="opConfirmFlag"
            :show-overflow-tooltip="true"
          >
            <template slot-scope="{ row }">
              <el-checkbox
                v-model="row.sure1"
                @change="oprateConfirm(row)"
              ></el-checkbox>
            </template>
          </el-table-column>
          <el-table-column
            label="财务组确认"
            align="center"
            prop="financeConfirmFlag"
            :show-overflow-tooltip="true"
          >
            <template slot-scope="{ row }">
              <el-checkbox
                v-model="row.hhh"
                @change="accountConfirm(row)"
              ></el-checkbox>
            </template>
          </el-table-column>

          <el-table-column
            label="操作"
            align="center"
            prop="cusCode"
            :show-overflow-tooltip="true"
          >
            <template slot-scope="{ row, $index }">
              <el-link
                style="margin-right: 8px"
                type="primary"
                :underline="false"
                @click="saveOrderData(row, $index)"
                >保存</el-link
              >
              <el-link
                :underline="false"
                type="primary"
                @click="deleteOrderData(row, $index)"
                >删除</el-link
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
      </el-col>
    </el-row>
    <!-- 訂單編輯框 -->
    <MulSearchDialog
      mulTitle="待出账订单"
      ref="waitBillOrderDialogRefs"
      :show.sync="waitBillOrderDialogData.show"
      @save="saveWaitBillOrder"
    ></MulSearchDialog>
  </div>
</template>

<script>
import { listMerchantApi } from "@/api/pub/pubApi";
import {
  listOperateRegistrationApi,
  saveOrderDataApi,
  financeConfirmApi,
  opConfirmApi,
  syncSaleOrderNumApi
} from "@/api/registration/registrationOrder";
import moment from "moment";
import MulSearchDialog from "@/views/billManage/billDetails/components/mulSearchDialog.vue";
import editableCell from "@/components/PageComponents/editableCell.vue";
export default {
  name: "RegistrationOrder",
  components: { MulSearchDialog, editableCell },
  props: {},
  data() {
    return {
      total: 0,
      pageSizes: [10, 20, 30, 50, 100],
      loading: false,
      queryParams: {
        opDate: moment(new Date().getTime()).format("YYYY-MM-DD"),
        current: 1,
        size: 12,
        cusCode: "",
        dtBegin: "",
        dtEnd: "",
        remark: ""
      },
      cloneQueryParams: {},
      merchantOptions: [],
      tableData: [
        {
          id: 1,
          cusCode: "S9088",
          data: "2015-12-11",
          number: 128883,
          afterNum: 10
        },
        { id: 2, cusCode: "S9088", data: "2015-12-11", number: 55 },
        { id: 3, cusCode: "S9088", data: "2015-12-11", afterNum: 32 },
        { id: 4, cusCode: "S9088", data: "2015-12-11" },
        { id: 5, cusCode: "S9088", data: "2015-12-11" }
      ],
      tableHeight: 600,
      waitBillOrderDialogData: {
        show: false
      }
    };
  },
  methods: {
    getList() {
      this.loading = true;
      if(this.queryParams.opDate !=null){
        this.queryParams.opDate = moment(
          new Date(this.queryParams.opDate).getTime()
        ).format("YYYY-MM-DD");
      }
      console.log(this.queryParams, "查询参数");
      listOperateRegistrationApi(this.queryParams).then(res => {
        this.tableData = res.data.records;
        this.tableData = res.data.records.map(item => {
          return {
            ...item,
            opDate: moment(item.opDate).format("YYYY-MM-DD")
          };
        });
        this.total = Number(res.data.total);
        this.loading = false;
      });
    },
    handleQuery() {
      this.queryParams.current = 1;
      this.getList();
    },
    resetQuery() {
      this.queryParams = this._.cloneDeep(this.cloneQueryParams);
      this.handleQuery();
      console.log(this.queryParams, "重置");
    },
    // 获取商户列表
    getMerchantOptions() {
      listMerchantApi().then(res => {
        this.merchantOptions = res.data;
      });
    },
    // 日期點擊事件
    handleDateSelect(day) {
      // this.queryParams.opDate = day.day;
      // console.log(this.queryParams.opDate, "日期点击");
    },
    // 新增數據
    addOrderData() {
      if(this.queryParams.opDate !=null){
        this.queryParams.opDate = moment(
          new Date(this.queryParams.opDate).getTime()
        ).format("YYYY-MM-DD");
      }
      console.log(this.queryParams.opDate, "新增");
      this.tableData.unshift({
        // opDate: moment(this.queryParams.opDate.getTime()).format("YYYY-MM-DD"),
        opDate: this.queryParams.opDate
      });
    },
    // 刪除
    deleteOrderData(row, index) {
      if (row.id) {
        console.log("掉接口刪除");
      } else {
        this.tableData.splice(index, 1);
      }
    },
    // 操作組確認
    oprateConfirm(data) {
      console.log(data, "操作組確認");
    },
    // 財務確認
    accountConfirm(data) {
      console.log(data, "財務確認");
    },
    editOrder(data) {
      this.waitBillOrderDialogData.show = true;
      console.log(data, "编辑数据");
    },
    // 订单编辑确认
    saveWaitBillOrder(data) {
      console.log(data, "吃什么呢");
      this.orderNos = data.replace(/[，\n]/g, ",").split(",");
      this.$message.warning("需要些时间，耐心等待");

      //   this.waitBillOrderDialogData.show = false;
      //   this.orderNos = "";
      //   this.$refs.waitBillOrderDialogRefs.closeLoading();
    },
    // 表格编辑客户
    handleChBlur1(info, rowItem){
      console.log(rowItem, "表格编辑客户");
      
    },
  },
  mounted() {
    this.getList();
    this.getMerchantOptions();
    this.cloneQueryParams = this._.cloneDeep(this.queryParams);
  }
};
</script>

<style lang="scss" scoped></style>
