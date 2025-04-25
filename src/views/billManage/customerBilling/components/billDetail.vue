<template>
  <div class="">
    <el-form
      :model="queryParams"
      ref="queryForm"
      :inline="true"
      label-width="90px"
    >
      <el-form-item label="账单批次号">
        <el-input
          size="mini"
          v-model="queryParams.billGroupNo"
          placeholder="请输入账单批次号"
          clearable
          @keyup.enter.native="handleQuery"
        ></el-input>
      </el-form-item>
      <el-form-item label="客户" label-width="50px" prop="cusIds">
        <el-select
          v-model="queryParams.cusIds"
          placeholder="请选择客户"
          clearable
          multiple
          filterable
          collapse-tags
          size="small"
        >
          <el-option
            v-for="item in merchantOptions"
            :key="item.id"
            :label="item.cusCode"
            :value="item.id"
          ></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="账单类型" label-width="75px" prop="billTypes">
        <el-select
          v-model="queryParams.billTypes"
          placeholder="请选择类型"
          multiple
          clearable
          filterable
          collapse-tags
          size="small"
        >
          <el-option
            v-for="item in billTypeOptions"
            :key="item.dictValue"
            :label="item.dictLabel"
            :value="item.dictValue"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="账单时间" label-width="75px">
        <el-date-picker
          v-model="queryParams.billAtStart"
          style="width: 180px"
          size="small"
          placeholder="开始时间"
          value-format="yyyy-MM-dd HH:mm:ss"
          type="datetime"
        ></el-date-picker>
        <span style="box-sizing: border-box; margin: 0 6px">-</span>
        <el-date-picker
          v-model="queryParams.billAtEnd"
          style="width: 180px"
          size="small"
          placeholder="结束时间"
          value-format="yyyy-MM-dd HH:mm:ss"
          type="datetime"
        ></el-date-picker>
      </el-form-item>
      <el-form-item label="对账财务" label-width="75px">
        <el-select
          size="small"
          v-model="queryParams.billBy"
          filterable
          class="inpsele-search-width"
          collapse-tags
          multiple
          clearable
        >
          <el-option
            v-for="item in billByOptions"
            :key="item.userId"
            :label="item.nickName"
            :value="item.nickName"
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
      </el-form-item>
    </el-form>
    <el-table v-loading="loading" :data="tableData" ref="tableRef" :height="calcHeight">
      <el-table-column
        label="账单批次号"
        align="center"
        prop="billGroupNo"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        label="账单时间"
        align="center"
        prop="billDate"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        label="客户"
        align="center"
        prop="cusCode"
        width="120"
        collapsable
        :show-overflow-tooltip="true"
      />
      <el-table-column
        label="账单类型"
        align="center"
        prop="billType"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        label="账单明细数"
        align="center"
        prop="totalCount"
        :show-overflow-tooltip="true"
      >
        <template slot-scope="{ row }">
          <el-button
            type="text"
            size="mini"
            style="text-decoration: underline"
            @click="lookDetail(row.billGroupNo)"
            >{{ row.totalCount }}</el-button
          >
        </template>
      </el-table-column>
      <el-table-column
        label="账单币种"
        align="center"
        prop="currency"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        label="账单总金额"
        align="center"
        prop="billAmount"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        label="产品费"
        align="center"
        prop="productCost"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        label="运费"
        align="center"
        prop="shippingCost"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        label="对账财务"
        align="center"
        prop="billBy"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        label="财务生成时间"
        align="center"
        prop="billAt"
        width="160"
        :show-overflow-tooltip="true"
      />
      <el-table-column label="状态" align="center" prop="status">
        <template slot-scope="{ row }">
          {{ filterStatus(row.status) }}
        </template>
      </el-table-column>
      <el-table-column label="操作" align="center" width="200">
        <template slot-scope="{ row }">
          <el-button
            type="text"
            size="mini"
            @click="lookDetail(row.billGroupNo)"
            >查看明细</el-button
          >
          <el-button
            v-if="row.status == 0"
            type="text"
            size="mini"
            @click="confirm(row.id)"
            >确认</el-button
          >
          <!-- <el-button v-if="row.status == 1" type="text" size="mini" disabled
              >已确认</el-button
            >
            <el-button v-if="row.status == 2" type="text" size="mini" disabled
              >已取消
            </el-button> -->
          <el-button
            v-if="row.status == 0"
            type="text"
            size="mini"
            @click="cancel(row.id)"
            >取消
          </el-button>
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
  listDetailApi,
  confirmBillDetail,
  cancelBillDetail
} from "@/api/billManage/customerBilling";

export default {
  name: "",
  data() {
    return {
      loading: false,
      total: 1,
      calcHeight: 400, //表格高度
      queryParams: {
        billTypes: "",
        current: 1,
        size: 10,
        cusIds: []
      },
      billByOptions: [],
      tableData: [],
      tableHeight: 120,
      merchantOptions: [],
      cloneQueryParams: {},
      multipleSelection: [],
      billTypeOptions: [
        { id: 1, name: "Send" },
        { id: 2, name: "aftersale-refund" }
      ]
    };
  },
  computed: {
    // filterStatus(val) {
    //   switch (val) {
    //     case 0:
    //       return "待确认";
    //     case 1:
    //       return "已确认";
    //     case 2:
    //       return "已取消";
    //     default:
    //       break;
    //   }
    // }
  },
  methods: {
    getList() {
      const params = { ...this.queryParams };
      for (const key in params) {
        if (params[key] == "") {
          delete params[key];
        }
      }
      this.loading = true;
      listDetailApi(params).then(res => {
        this.tableData = res.data.records;
        this.total = parseInt(res.data.total);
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
    },
    // 获取对账财务列表
    getBillByOptions() {
      listUser().then(response => {
        this.billByOptions = response.rows;
      });
    },
    // 获取客户列表
    getMerchantOptions() {
      listMerchantApi().then(res => {
        this.merchantOptions = res.data;
      });
    },
    lookDetail(No) {
      this.$router.push({
        path: "/Bill/BillDetails",
        query: { No }
      });
    },
    confirm(id) {
      this.$confirm("是否确认确认该账单?", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      }).then(() => {
        confirmBillDetail(id).then(res => {
          this.$message.success("确认成功");
          this.getList();
        });
      });
    },
    cancel(id) {
      this.$confirm("是否确认取消该账单?", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      }).then(() => {
        cancelBillDetail(id).then(res => {
          this.$message.success("取消成功");
          this.getList();
        });
      });
    },
    // 获取账单类型字典
    getBillTypeDicts() {
      this.getDicts("bill_type").then(res => {
        this.billTypeOptions = res.data;
      });
    },
    filterStatus(val) {
      switch (val) {
        case 0:
          return "待确认";
        case 1:
          return "已确认";
        case 2:
          return "已取消";
        default:
          break;
      }
    },
    calcHeightCalc() {
      this.$nextTick(() => {
        let formHeight = this.$refs.queryForm.$el.offsetHeight;
        this.calcHeight = `calc(100vh - ${222 + formHeight}px)`;
        this.$refs.tableRef.doLayout();
      });
    }
  },
  mounted() {
    this.cloneQueryParams = this._.cloneDeep(this.queryParams);
    this.getMerchantOptions();
    this.getBillTypeDicts();
    this.getList();
    this.getBillByOptions();
    this.calcHeightCalc();
    window.onresize = () => {
      this.calcHeightCalc();
    };
  }
};
</script>

<style scoped></style>
