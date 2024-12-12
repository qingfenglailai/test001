<template>
  <div class="">
    <el-form
      :model="queryParams"
      ref="queryForm"
      :inline="true"
      label-width="80px"
    >
      <el-form-item label="客户" prop="cusIds">
        <el-select
          v-model="queryParams.cusIds"
          placeholder="请选择客户"
          clearable
          multiple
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
      <el-form-item label="账单时间">
        <el-date-picker
          v-model="queryParams.hhh"
          style="width: 180px"
          size="small"
          placeholder="开始时间"
          value-format="yyyy-MM-dd HH:mm:ss"
          type="datetime"
        ></el-date-picker>
        <span style="box-sizing: border-box; margin: 0 6px">-</span>
        <el-date-picker
          v-model="queryParams.hhh1"
          style="width: 180px"
          size="small"
          placeholder="结束时间"
          value-format="yyyy-MM-dd HH:mm:ss"
          type="datetime"
        ></el-date-picker>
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
    <div style="margin: 0 0 10px 0">
      <el-button type="primary" plain size="mini" @click="exportBill"
        >导出</el-button
      >
    </div>
    <el-table
      v-loading="loading"
      :data="tableData"
      ref="tableRef"
      :height="calcHeight"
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
        prop="hhh"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        label="客户"
        align="center"
        prop="cusCode"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        label="币种"
        align="center"
        prop="hhh"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        label="期初余额"
        align="center"
        prop="hhh"
        :show-overflow-tooltip="true"
      >
        <template slot-scope="{ row }">
          <editableCell
            :size="'mini'"
            :inputValue="row.hhh"
            @hdBlur="handleChBlur($event, row)"
          >
          </editableCell>
        </template>
      </el-table-column>
      <el-table-column
        label="发货金额"
        align="center"
        prop="hhh"
        :show-overflow-tooltip="true"
      >
        <template slot-scope="{ row }"> -{{ row.hhh }} </template>
      </el-table-column>
      <el-table-column
        label="其他金额"
        align="center"
        prop="hhh"
        :show-overflow-tooltip="true"
      >
        <template slot-scope="{ row }"> -{{ row.hhh }} </template>
      </el-table-column>
      <el-table-column
        label="退款余额"
        align="center"
        prop="hhh"
        :show-overflow-tooltip="true"
      >
        <template slot-scope="{ row }">
          <span style="color: rgb(103, 194, 58)">+</span>{{ row.hhh }}
        </template>
      </el-table-column>
      <el-table-column
        label="佣金"
        align="center"
        prop="hhh"
        :show-overflow-tooltip="true"
      >
        <template slot-scope="{ row }">
          <span style="color: rgb(103, 194, 58)">+</span>{{ row.hhh }}
        </template>
      </el-table-column>
      <el-table-column
        label="期末余额"
        align="center"
        prop="hhh"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        fixed="right"
        label="操作"
        align="center"
        width="200"
        class-name="small-padding fixed-width"
      >
        <template slot-scope="row">
          <el-popover trigger="click">
            <el-table :data="gridTableData" align="center" max-height="300px">
              <el-table-column
                width="70"
                property="date"
                label="店铺"
                :show-overflow-tooltip="true"
              ></el-table-column>
              <el-table-column
                align="center"
                width="100"
                property="name"
                label="账单时间"
              ></el-table-column>
              <el-table-column
                property="address"
                label="客户代码"
                align="center"
              ></el-table-column>
              <el-table-column
                property="address"
                label="币种"
                align="center"
              ></el-table-column>
              <el-table-column
                property="address"
                label="发货金额"
                align="center"
              >
                <template slot-scope="{ row }"> - {{ row.hhh }} </template>
              </el-table-column>
              <el-table-column
                property="address"
                label="退款余额"
                align="center"
              >
               <template slot-scope="{ row }"><span style="color: rgb(103, 194, 58)">+</span> {{ row.hhh }} </template>
              </el-table-column>
            </el-table>
            <el-button
              slot="reference"
              size="mini"
              type="text"
              @click="storeDetail(row)"
              >店铺明细</el-button
            >
          </el-popover>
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
import {
  listSummaryApi,
  exportSummaryApi,
  updateInitialBalanceApi,
  getStoreDetailApi
} from "@/api/billManage/customerBilling";
import EditableCell from "@/components/PageComponents/editableCell";

export default {
  name: "",
  props: {},
  components: { EditableCell },
  data() {
    return {
      loading: false,
      total: 1,
      calcHeight: 400, // 表格高度
      queryParams: {
        current: 1,
        size: 10,
        cusIds: ""
      },
      tableData: [
        {
          hhh: 1111
        },
        {
          hhh: 1111
        },
        {
          hhh: 1111
        },
        {
          hhh: 1111
        },
        {
          hhh: 1111
        },
        {
          hhh: 1111
        },
        {
          hhh: 1111
        },
        {
          hhh: 1111
        },
        {
          hhh: 1111
        },
        {
          hhh: 1111
        },
        {
          hhh: 1111
        },
        {
          hhh: 1111
        },
        {
          hhh: 1111
        },
        {
          hhh: 1111
        },
        {
          hhh: 1111
        },
        {
          hhh: 1111
        },
        {
          hhh: 1111
        },
        {
          hhh: 1111
        },
        {
          hhh: 1111
        },
      ],
      gridTableData: [
        {
          date: "ceshi ",
          name: "2017-10-07",
          address: "E119",
          hhh: 90
        },
        {
          date: "ceshi",
          name: "2017-10-07",
          address: "E119",
          hhh: 90
        },
        {
          date: "ceshi",
          name: "2017-10-09",
          address: "E1188",
          hhh: 100
        }
      ],
      dateRange: [],
      merchantOptions: [], // 商户列表
      cloneQueryParams: {},
      multipleSelection: []
    };
  },

  methods: {
    getList() {
      const params = { ...this.queryParams };
      this.updateDateRange(params, "hhh", "hhh1");
      for (const key in params) {
        if (params[key] == "") {
          delete params[key];
        }
      }
      console.log(params, "查询参数");
      // this.loading = true;
      //   listSummaryApi(params).then((res) => {
      //     this.tableData = res.data.records;
      //     this.total = parseInt(res.data.total);
      // this.loading = false;
      //   })
    },
    handleQuery() {
      this.queryParams.current = 1;
      this.getList();
    },
    resetQuery() {
      this.dateRange = [];
      this.queryParams.hhh = "";
      this.queryParams.hhh1 = "";
      this.queryParams = this._.cloneDeep(this.cloneQueryParams);
      this.handleQuery();
    },
    getMerchantOptions() {
      listMerchantApi().then(res => {
        this.merchantOptions = res.data;
      });
    },
    handleSelectionChange(data) {
      this.multipleSelection = data.map(item => item.id).join(",");
    },
    exportBill() {
      const params = { ...this.queryParams };
      this.updateDateRange(params, "hhh", "hhh1");
      for (const key in params) {
        if (params[key] == "") {
          delete params[key];
        }
      }
      const excludeFields = ["current", "size"];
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
          .$confirm("是否确认导出所选的汇总账单?", {
            confirmButtonText: "确定",
            cancelButtonText: "取消",
            type: "warning"
          })
          .then(function () {
            exportSummaryApi(exportParams).then(res => {
              that.exportFile(res, "账单.xlsx", "application/vnd.ms-excel");
              that.resetQuery();
            });
          });
      }
    },
    storeDetail(data) {
      // getStoreDetailApi(data.id).then(res => {
      //   console.log(res, "店铺明细");
      //   this.gridTableData = res.data;
      // });
    },
    handleChBlur(val, item) {
      let params = {
        id: item.id,
        initialBalance: val
      };
      // updateInitialBalanceApi(params).then(res=>{
      //   this.$message.success("期初余额更新成功");
      //   this.handleQuery();
      // })
    },
    calcHeightCalc() {
      this.$nextTick(() => {
        let formHeight = this.$refs.queryForm.$el.offsetHeight;
        console.log(formHeight,131221);
        this.calcHeight = `calc(100vh - ${260 + formHeight}px)`;
        this.$refs.tableRef.doLayout();
      });
    }
  },
  mounted() {
    this.getMerchantOptions();
    this.cloneQueryParams = this._.cloneDeep(this.queryParams);
    this.calcHeightCalc()
    window.onresize = () => {
      this.calcHeightCalc();
    };
  }
};
</script>

<style scoped></style>
