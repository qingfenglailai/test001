<template>
  <!-- <div>
    佣金结算明细
  </div> -->
  <div style="margin-top: 6px">
    <el-form
      :model="queryParams"
      ref="queryForm"
      :inline="true"
      class="formbox-sty"
      label-width="80px"
    >
      <el-form-item label="客户" prop="cusIds" label-width="50px">
        <el-select
          v-model="queryParams.cusIds"
          placeholder="请选择客户"
          clearable
          collapse-tags
          multiple
          filterable
          size="small"
          reserve-keyword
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
      <el-form-item label="转介绍客户" prop="cusIdFroms" label-width="90px">
        <el-select
          v-model="queryParams.cusIdFroms"
          placeholder="请选择客户"
          clearable
          collapse-tags
          multiple
          filterable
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
      <el-form-item>
        <el-row>
          <el-col :span="8">
            <el-dropdown
              @command="
                (cmd, ...args) => this.handleCommand(cmd, 'dateTimeType')
              "
            >
              <span class="el-dropdown-link">
                {{ labelObj.dateTimeType
                }}<i class="el-icon-arrow-down el-icon--right"></i>
              </span>
              <el-dropdown-menu slot="dropdown">
                <el-dropdown-item
                  v-for="item in selectTimeTypes"
                  :key="item.command"
                  :command="item"
                >
                  {{ item.label }}
                </el-dropdown-item>
              </el-dropdown-menu>
            </el-dropdown>
          </el-col>
          <el-col :span="16">
            <el-date-picker
              v-model="dateRange"
              size="small"
              style="width: 230px"
              value-format="yyyy-MM-dd"
              type="daterange"
              range-separator="-"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              @change="handleQuery"
            ></el-date-picker>
          </el-col>
        </el-row>
      </el-form-item>
      <el-form-item label="对账财务" label-width="80px" v-if="isSeniorFlg">
        <el-select
          size="small"
          v-model="queryParams.billBy"
          filterable
          class="inpsele-search-width"
          collapse-tags
          multiple
          clearable
          @change="handleQuery"
        >
          <el-option
            v-for="item in billByOptions"
            :key="item.userId"
            :label="item.nickName"
            :value="item.nickName"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="账单批次号" label-width="90px" v-if="isSeniorFlg">
        <el-input sizi="small" v-model="queryParams.billGroupNo" placeholder="请输入账单批次号" @keyup.enter.native="handleQuery" />
      </el-form-item>
      <el-form-item label="返佣类型" label-width="80px" v-if="isSeniorFlg">
        <el-select
          v-model="queryParams.rebateType"
          clearable
          placeholder="全部"
          size="small"
          class="inpsele-search-width"
          @change="handleQuery"
        >
          <el-option
            v-for="item in rebateTypeOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item style="margin-right: 0;">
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
    <div ref="boxCeilingRef">
      <div style="margin: 0 0 10px 0">
        <el-button type="primary" plain size="mini" @click="generateBill"
          >生成账单</el-button
        >
        <el-button
          type="primary"
          plain
          size="mini"
          @click="markInvalidHandle(multipleSelection)"
          >标记无效</el-button
        >
        <el-button type="primary" plain size="mini" @click="exportBill"
          >导出</el-button
        >
      </div>
      <el-tabs v-model="activeName" @tab-click="handleClick">
        <el-tab-pane label="全部" name=""></el-tab-pane>
        <el-tab-pane label="已结算" name="1"></el-tab-pane>
        <el-tab-pane label="已完结" name="2"> </el-tab-pane>
        <el-tab-pane label="无效" name="3"></el-tab-pane>
      </el-tabs>
    </div>

    <el-table
      v-loading="loading"
      :data="tableData" :height="tableHeight"
      ref="mainTableRef"
      class="billcolumnhead-self"
      @selection-change="handleSelectionChange"
    >
      <el-table-column
        type="selection"
        fixed="left"
        width="55"
      ></el-table-column>
      <el-table-column
        label="客户"
        align="center"
        prop="cusCode"
        width="150"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        label="转介绍客户"
        align="center"
        prop="cusCodeFrom"
        width="150"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        label="返佣类型"
        align="center"
        prop="rebateTypeDes"
        width="120"
        :show-overflow-tooltip="true"
      >
        <template slot-scope="{ row }">
          {{ getRebateTypeLabel(row) }}
        </template>
      </el-table-column>
      <el-table-column
        label="币种"
        align="center"
        prop="currency"
        width="120"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        label="消费金额"
        align="center"
        width="160"
        prop="consumptionAmount"
      >
        <template slot-scope="{ row }">
          <div style="display: flex; justify-content: center">
            <el-input
              style="width: 80px"
              size="mini"
              type="number"
              class="no-spinner"
              v-if="row.isEditing && row.belongMethod == '0'"
              v-model="row.consumptionAmount"
            ></el-input>
            <span v-else>{{ row.consumptionAmount }} </span>
            <span style="margin-left: 6px">{{ row.consumptionCurrency }} </span>
          </div>
        </template>
      </el-table-column>
      <el-table-column
        label="消费笔数"
        align="center"
        width="160"
        prop="consumptionAmount"
      >
        <template slot-scope="{ row }">
          <div style="display: flex; justify-content: center">
            <span v-if="row.isEditing && row.belongMethod == '1'">
              <el-input
                style="width: 80px"
                size="mini"
                type="number"
                class="no-spinner"
                v-model="row.orderCount"
              ></el-input>
            </span>
            <span v-else> {{ row.orderCount }} </span>
          </div>
        </template>
      </el-table-column>
      <el-table-column
        label="佣金算法"
        align="center"
        width="180"
        prop="belongMethodDes"
      >
      </el-table-column>
      <el-table-column
        label="佣金"
        align="center"
        width="160"
        prop="commissionAmount"
      >
        <template slot-scope="{ row }">
          <div v-if="row.isEditing">
            <el-input
              style="width: 80px; margin-bottom: 6px"
              size="mini"
              type="number"
              class="no-spinner"
              v-model="row.commissionAmount"
            ></el-input
            ><br />
            汇率:
            <el-input
              style="width: 80px"
              size="mini"
              type="number"
              class="no-spinner"
              v-model="row.exchangeRate"
            ></el-input>
          </div>
          <div v-else>
            <span>{{ row.commissionAmount }}</span
            ><br />
            <span>汇率: {{ row.exchangeRate }}</span>
          </div>
        </template>
      </el-table-column>
      <el-table-column
        label="创建时间"
        align="center"
        prop="createAt"
        width="220"
        :show-overflow-tooltip="true"
      />
      <el-table-column label="状态" align="center" prop="status" />
      <el-table-column
        label="账单批次号"
        align="center"
        prop="billGroupNo"
        width="180"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        label="对账财务"
        align="center"
        prop="billBy"
        width="120"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        label="账单生成时间"
        align="center"
        prop="billAt"
        width="220"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        fixed="right"
        label="操作"
        align="center"
        width="200"
        class-name="small-padding fixed-width"
      >
        <template slot-scope="{ row }">
          <el-button
            v-show="row.status == '已结算'"
            size="mini"
            type="text"
            @click="edit(row)"
            >{{ row.isEditing ? "保存" : "编辑" }}</el-button
          >
          <el-button
            v-show="row.status == '已结算'"
            size="mini"
            type="text"
            @click="markInvalidHandle(row.id)"
            >标记无效</el-button
          >
          <el-button
            v-show="row.status == '无效'"
            size="mini"
            type="text"
            @click="activateSettlementHandle(row.id)"
            >激活结算</el-button
          >
        </template>
      </el-table-column>
    </el-table>
    <div class="width100 fixpagenation">
      <pagination
        v-show="total > 0"
        :total="total"
        :page.sync="queryParams.current"
        :limit.sync="queryParams.size"
        @pagination="getList"
      />
    </div>
  </div>
</template>

<script>
import {getCustomerListInit} from "@/api/system/customer.js"
import { listMerchantApi } from "@/api/pub/pubApi";
import { listUser } from "@/api/system/user";
import {
  billCommissionApi,
  abandonCommissionApi,
  activeCommissionApi,
  exportCommissionApi,
  modifyCommissionApi,
  createCommissionApi
} from "@/api/billManage/billCommission";

export default {
  data() {
    return {
      tableHeight: 100,
      loading: false,
      isSeniorFlg: false,
      total: 1,
      queryParams: {
        current: 1,
        size: 10,
        status: "",
        cusIds: "",
        cusIdFroms: "",
        dateTimeType: "", // 1:创建时间 2账单时间，3 账单生成时间
        billGroupNo: '',
        rebateType: ''
      },
      rebateTypeOptions: [
        { label: "充值补返", value: "1" },
        { label: "消费返佣", value: "2" }
      ],
      activeName: "",
      billByOptions:[],
      cloneQueryParams: {},
      multipleSelection: [],
      dateRange: [],
      merchantOptions: [],
      tableData: [],
      selectTimeTypes: [
        { label: "创建时间", command: "1" },
        { label: "账单时间", command: "2" },
        { label: "账单生成时间", command: "3" }
      ],
      labelObj: {
        dateTimeType: "创建时间"
      }
    };
  },
  methods: {
    getList() {
      const params = { ...this.queryParams };
      this.updateDateRange(params, "dateStart", "dateEnd");
      for (const key in params) {
        if (params[key] == "") {
          delete params[key];
        }
      }
      billCommissionApi(params).then(res => {
        this.tableData = res.data.records;
        this.total = parseInt(res.data.total);
        this.tableData = this.tableData.map(obj => ({
          ...obj,
          isEditing: false
        }));
      });
    },
    handleQuery() {
      this.queryParams.current = 1;
      this.getList();
      this.resetPageHeight();
    },
    resetQuery() {
      this.dateRange = [];
      this.queryParams.dateStart = "";
      this.queryParams.dateEnd = "";
      this.labelObj.dateTimeType = "创建时间";
      this.queryParams = this._.cloneDeep(this.cloneQueryParams);
      this.handleQuery();
      this.resetPageHeight();
    },
    getMerchantOptions() {
      // listMerchantApi().then(res => {
      //   this.merchantOptions = res.data;
      // });
      this.merchantOptions = getCustomerListInit();
    },
    getBillByOptions() {
      listUser().then(response => {
          this.billByOptions = response.rows;
        }
      );
    },
    handleClick(tab) {
      this.queryParams.status = tab._props.name;
      this.handleQuery();
    },
    handleCommand(command, p1) {
      this.labelObj[p1] = command.label;
      this.queryParams[p1] = command.command;
    },
    // hhh 未对接
    getRebateTypeLabel(row) {
      if (row.rebateTypeDes) {
        return row.rebateTypeDes;
      }
      const item = this.rebateTypeOptions.find(
        opt => String(opt.value) === String(row.rebateType)
      );
      return item ? item.label : row.rebateType || "";
    },
    handleSelectionChange(data) {
      this.multipleSelection = data.map(item => item.id).join(",");
    },
    generateBill() {
      const params = { ...this.queryParams };
      this.updateDateRange(params, "dateStart", "dateEnd");
      for (const key in params) {
        if (params[key] == "") {
          delete params[key];
        }
      }
      const excludeFields = ["current", "size", "dateTimeType"];
      const result = this.checkRequiredFields(params, excludeFields);
      if (this.multipleSelection.length == 0 && !result) {
        this.$message.warning("请选择要生成账单的佣金");
      } else {
        const billParams =
          this.multipleSelection == ""
            ? params
            : { ids: this.multipleSelection.split(",") };
        createCommissionApi(billParams).then(res => {
          this.createBillDialogData.billAns = res.data;
          this.createBillDialogData.show = true;
        });
      }
    },
    markInvalidHandle(data) {
      if (data.length == 0 || !data) {
        this.$message.warning("请选择要标记无效的佣金");
        return;
      }
      const that = this;
      that
        .$confirm("请确认要把这些佣金结算标记为无效吗?", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning"
        })
        .then(function () {
          abandonCommissionApi(data).then(res => {
            that.$message.success("标记无效成功！");
            that.handleQuery();
          });
        });
    },
    activateSettlementHandle(data) {
      const that = this;
      that
        .$confirm("是否确认将所选佣金激活结算?", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning"
        })
        .then(function () {
          activeCommissionApi(data).then(res => {
            that.$message.success("激活成功！");
            that.handleQuery();
          });
        });
    },
    exportBill() {
      const params = { ...this.queryParams };
      this.updateDateRange(params, "dateStart", "dateEnd");
      for (const key in params) {
        if (params[key] == "") {
          delete params[key];
        }
      }
      const excludeFields = ["current", "size", "dateTimeType"];
      const result = this.checkRequiredFields(params, excludeFields);
      if (this.multipleSelection.length == 0 && !result) {
        this.$message.warning("请选择要导出的账单");
      } else {
        const exportParams =
          this.multipleSelection == ""
            ? params
            : { ids: this.multipleSelection.split(",") };
        const that = this;
        that
          .$confirm("是否确认导出所选账单?", {
            confirmButtonText: "确定",
            cancelButtonText: "取消",
            type: "warning"
          })
          .then(function () {
            exportCommissionApi(exportParams).then(res => {
              that.exportFile(res, "账单.xlsx", "application/vnd.ms-excel");
              that.resetQuery();
            });
          });
      }
    },
    edit(row) {
      if (row.isEditing) {
        modifyCommissionApi(row).then(res => {
          this.$message.success("更新成功");
          this.handleQuery();
        });
        this.$set(row, "isEditing", false);
      } else {
        this.$set(row, "isEditing", true);
      }
    },
    resetPageHeight(){
      let _this = this;
      let t = setTimeout(()=>{
        clearTimeout(t);
      _this.$nextTick(()=>{
        let hnum = _this.$refs.queryForm.$el.offsetHeight;
        _this.tableHeight = `calc(100vh - ${323 + hnum}px)`;
        _this.$refs.mainTableRef.doLayout();
      })
      }, 300)
    },
    handleToggleSenior() {
      this.isSeniorFlg = !this.isSeniorFlg;
      this.resetPageHeight();
    },
    // 操作登记跳转：应用客户与已结算筛选
    applyCommissionJumpQuery(query = {}) {
      const { cusId, status } = query;
      if (cusId) {
        this.queryParams.cusIds = [cusId];
      }
      if (status !== undefined && status !== null && status !== '') {
        this.queryParams.status = String(status);
        this.activeName = String(status);
      }
      this.$nextTick(() => {
        this.handleQuery();
        this.$router.replace({ query: {} }).catch(() => {});
      });
    },
  },
  watch: {
    '$route.query': {
      handler(query) {
        if (query.cusId || query.status) {
          this.applyCommissionJumpQuery(query);
        }
      },
      deep: true,
    },
  },
  activated() {
    const query = this.$route.query || {};
    if (query.cusId || query.status) {
      this.applyCommissionJumpQuery(query);
    }
  },
  mounted() {
    this.getBillByOptions();
    this.getMerchantOptions();
    this.cloneQueryParams = this._.cloneDeep(this.queryParams);
    this.resetPageHeight();
    const query = this.$route.query || {};
    if (query.cusId || query.status) {
      this.applyCommissionJumpQuery(query);
    } else {
      this.getList();
    }
  },
  destroyed() {

  },
  created() {}
};
</script>

<style lang="scss" scoped>
.el-dropdown-link {
  cursor: pointer;
  font-size: 14px;
  color: #606266;
  font-weight: 700;
  width: 110px;
  display: inline-block;
  text-align: right;
}
.no-spinner ::v-deep.el-input__inner::-webkit-inner-spin-button,
.no-spinner ::v-deep.el-input__inner::-webkit-outer-spin-button {
  -webkit-appearance: none !important;
  margin: 0 !important;
}
</style>
