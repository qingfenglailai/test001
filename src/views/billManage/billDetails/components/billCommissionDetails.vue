<template>
  <!-- <div>
    佣金结算明细
  </div> -->
  <div style="margin-top: 6px">
    <el-form
      :model="queryParams"
      ref="queryForm"
      :inline="true"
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
      <el-form-item label="对账财务" label-width="80px">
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
      <el-form-item label="账单批次号" label-width="90px">
        <el-input sizi="small" v-model="queryParams.billGroupNo" placeholder="请输入账单批次号" @keyup.enter.native="handleQuery" />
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
      :data="tableData"
      ref="mainTableRef"
      class="pagination-margin-bottom billcolumnhead-self"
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
              @change="edit(row)"
            ></el-input>
            <span v-else>{{ row.consumptionAmount }} </span>
            <span style="margin-left: 6px">{{ row.currency }} </span>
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
                @change="edit(row)"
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
import { handleTableLRMove } from "@/utils/index";

export default {
  data() {
    return {
      loading: false,
      total: 1,
      queryParams: {
        current: 1,
        size: 10,
        status: "",
        cusIds: "",
        cusIdFroms: "",
        dateTimeType: "", // 1:创建时间 2账单时间，3 账单生成时间
        billGroupNo: ''
      },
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
    },
    resetQuery() {
      this.dateRange = [];
      this.queryParams.dateStart = "";
      this.queryParams.dateEnd = "";
      this.labelObj.dateTimeType = "创建时间";
      this.queryParams = this._.cloneDeep(this.cloneQueryParams);
      this.handleQuery();
    },
    getMerchantOptions() {
      listMerchantApi().then(res => {
        this.merchantOptions = res.data;
      });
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
        // const propertiesToCheck = ['commissionAmount', 'consumptionAmount', 'exchangeRate'];
        // for (const prop of propertiesToCheck) {
        //   if (!row[prop] || row[prop].trim() === '') {
        //     this.$message.warning(`编辑内容不能为空`);
        //     return;
        //   }
        // };
        modifyCommissionApi(row).then(res => {
          this.$message.success("更新成功");
          this.handleQuery();
        });
        this.$set(row, "isEditing", false);
      } else {
        this.$set(row, "isEditing", true);
      }
    },
    // 页面监听滚动事件
    // handleBoxScroll() {
    //   let boxMenuWidth = document.querySelector(".sidemenu-box").scrollWidth; // 右侧菜单宽度
    //   let boxOffsetTop = this.$refs.mainTableRef
    //     ? this.$refs.mainTableRef.$el.getBoundingClientRect().top
    //     : 0; //实时距离顶部距离
    //   let dmsTableHeadColumn = document.querySelector(
    //     ".billcolumnhead-self .el-table__header-wrapper"
    //   ); // 获取基础表格head内容
    //   let table_width = dmsTableHeadColumn ? dmsTableHeadColumn.offsetWidth : 0; // 获取表格width 宽度
    //   let dmsTableHeadColumn2 = document.querySelector(
    //     ".billcolumnhead-self .el-table__fixed .el-table__fixed-header-wrapper"
    //   ); // 获取左侧三个fixed表格头部
    //   let dmsTableBody2 = document.querySelector(
    //     ".billcolumnhead-self .el-table__fixed .el-table__fixed-body-wrapper"
    //   ); // 获取左侧三个fixed表格主体
    //   let dmsTableHeadColumn2Cell = document.querySelector(
    //     ".billcolumnhead-self .el-table__fixed .el-table__fixed-header-wrapper tr"
    //   ); // 获取左侧三个fixed表格头部 tr

    //   let dmsTableHeadColumn2Right = document.querySelector(
    //     ".billcolumnhead-self .el-table__fixed-right .el-table__fixed-header-wrapper"
    //   ); // 获取左侧三个fixed表格头部
    //   let dmsTableBody2Right = document.querySelector(
    //     ".billcolumnhead-self .el-table__fixed-right .el-table__fixed-body-wrapper"
    //   ); // 获取左侧三个fixed表格主体
    //   let dmsTableHeadColumn2CellRight = document.querySelector(
    //     ".billcolumnhead-self .el-table__fixed-right .el-table__fixed-header-wrapper tr"
    //   ); // 获取左侧三个fixed表格头部

    //   if (boxOffsetTop <= 100 && dmsTableHeadColumn) {
    //     this.$refs.boxCeilingRef.style.left = boxMenuWidth + 20 + "px";
    //     this.$refs.boxCeilingRef.classList.add("boxCeiling-fixed");
    //     dmsTableHeadColumn &&
    //       dmsTableHeadColumn.classList.add("tableHeadColumn-fixed");
    //     dmsTableHeadColumn.style.width = table_width + "px";
    //     //左侧定位元素
    //     dmsTableBody2 && dmsTableBody2.classList.add("dmsTableBody2-fiexd");
    //     dmsTableHeadColumn2 &&
    //       dmsTableHeadColumn2.classList.add("tableHeadColumn-fixed2-zdex10000");
    //     dmsTableHeadColumn2.style.left = boxMenuWidth + 20 + "px";
    //     dmsTableHeadColumn2Cell.childNodes.forEach(item => {
    //       item.classList.forEach(items => {
    //         if (items === "is-hidden") {
    //           item.style.visibility = "hidden";
    //         }
    //       });
    //     });

    //     // 右侧定位元素
    //     dmsTableBody2Right &&
    //       dmsTableBody2Right.classList.add("dmsTableBody2-fiexd");
    //     dmsTableHeadColumn2Right &&
    //       dmsTableHeadColumn2Right.classList.add("tableHeadColumn-fixed2");
    //     dmsTableHeadColumn2Right.style.right = 20 + "px";
    //     dmsTableHeadColumn2CellRight.childNodes.forEach(item => {
    //       item.classList.forEach(items => {
    //         if (items === "is-hidden") {
    //           item.style.visibility = "hidden";
    //         }
    //       });
    //     });
    //   } else {
    //     this.$refs.boxCeilingRef.classList.remove("boxCeiling-fixed");
    //     dmsTableHeadColumn &&
    //       dmsTableHeadColumn.classList.remove("tableHeadColumn-fixed");
    //     dmsTableHeadColumn2 &&
    //       dmsTableHeadColumn2.classList.remove(
    //         "tableHeadColumn-fixed2-zdex10000"
    //       );
    //     dmsTableBody2 && dmsTableBody2.classList.remove("dmsTableBody2-fiexd");
    //     dmsTableHeadColumn2Right &&
    //       dmsTableHeadColumn2Right.classList.remove("tableHeadColumn-fixed2");
    //     dmsTableBody2Right &&
    //       dmsTableBody2Right.classList.remove("dmsTableBody2-fiexd");
    //     if (dmsTableHeadColumn2 || dmsTableHeadColumn2Right) {
    //       dmsTableHeadColumn2.style.left = 0;
    //       dmsTableHeadColumn2Right.style.right = 0;
    //     }
    //   }
    // }
  },
  mounted() {
    this.getList();
    this.getBillByOptions()
    this.getMerchantOptions();
    this.cloneQueryParams = this._.cloneDeep(this.queryParams);
    // this.handleBoxScroll();
    // window.addEventListener("scroll", this.handleBoxScroll);
    handleTableLRMove(this.$refs.mainTableRef);
  },
  destroyed() {
    // window.removeEventListener("scroll", this.handleBoxScroll);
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
