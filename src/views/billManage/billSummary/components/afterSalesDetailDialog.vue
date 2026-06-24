<template>
  <el-dialog
    title="售后明细"
    :visible="show"
    :before-close="handleClose"
    width="480px"
    append-to-body
  >
    <el-table
      v-loading="loading"
      :data="tableData"
      border
      size="small"
      max-height="360"
      style="width: 100%"
    >
      <el-table-column prop="orderNo" label="订单" align="center" />
      <el-table-column prop="afterSaleType" label="售后类型" align="center" />
    </el-table>
    <div slot="footer">
      <el-button type="primary" size="mini" @click="goAfterSaleDetail">售后明细</el-button>
      <el-button type="default" size="mini" @click="handleClose">Close</el-button>
    </div>
  </el-dialog>
</template>

<script>
import { billSummaryAfterSaleDetailApi } from "@/api/billManage/billSummary";

export default {
  name: "AfterSalesDetailDialog",
  props: {
    show: {
      type: Boolean,
      default: false
    },
    row: {
      type: Object,
      default: () => ({})
    }
  },
  data() {
    return {
      loading: false,
      tableData: []
    };
  },
  watch: {
    show(v) {
      if (v && this.row && this.row.id) {
        this.fetchData(this.row.id);
      }
    }
  },
  methods: {
    fetchData(id) {
      this.loading = true;
      this.tableData = [];
      billSummaryAfterSaleDetailApi(id)
        .then(res => {
          const items = (res && res.data && res.data.items) || (res && res.items) || [];
          this.tableData = Array.isArray(items) ? items : [];
        })
        .catch(() => {
          this.tableData = [];
        })
        .finally(() => {
          this.loading = false;
        });
    },
    goAfterSaleDetail() {
      this.$emit("go-detail", { row: this.row, items: this.tableData });
    },
    handleClose() {
      this.$emit("update:show", false);
    }
  }
};
</script>
