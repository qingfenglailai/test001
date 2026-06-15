<template>
  <el-dialog
    title="详情信息"
    :visible="show"
    :before-close="handleClose"
    width="600px"
    append-to-body
  >
    <el-tabs v-model="activeTab" @tab-click="onTabClick">
      <el-tab-pane label="单号" name="logisticsNo" />
      <el-tab-pane label="SKU详情" name="sku" />
      <el-tab-pane label="重量详情" name="weight" />
      <el-tab-pane label="物流成本明细" name="logistics" />
    </el-tabs>

    <div v-loading="loading" style="min-height:120px;">
      <!-- 单号 -->
      <el-table v-if="activeTab === 'logisticsNo'" :data="logisticsNoList" border size="mini">
        <el-table-column prop="label" label="" width="100" />
        <el-table-column prop="value" label="" />
      </el-table>

      <!-- SKU详情 -->
      <el-table v-if="activeTab === 'sku'" :data="skuList" border size="mini">
        <el-table-column prop="type" label="类型" width="100" />
        <el-table-column prop="sku" label="SKU" />
        <el-table-column prop="quantity" label="数量" width="80" align="center" />
      </el-table>

      <!-- 重量详情 -->
      <el-table v-if="activeTab === 'weight'" :data="weightList" border size="mini">
        <el-table-column prop="label" label="重量详情" width="140" />
        <el-table-column prop="value" label="" />
      </el-table>

      <!-- 物流成本明细 -->
      <el-table v-if="activeTab === 'logistics'" :data="logisticsList" border size="mini">
        <el-table-column prop="label" label="" width="140" />
        <el-table-column prop="value" label="" />
      </el-table>
    </div>

    <div slot="footer">
      <el-button type="primary" size="mini" @click="handleClose">确 定</el-button>
    </div>
  </el-dialog>
</template>

<script>
import {
  billSummaryLogisticsNoDetailApi,
  billSummarySkuDetailApi,
  billSummaryWeightDetailApi,
  billSummaryLogisticsDetailApi
} from "@/api/billManage/billSummary";

export default {
  name: "OrderInfoDialog",
  props: {
    show: {
      type: Boolean,
      default: false
    },
    row: {
      type: Object,
      default: () => ({})
    },
    initialTab: {
      type: String,
      default: "logisticsNo"
    }
  },
  data() {
    return {
      activeTab: "logisticsNo",
      loading: false,
      detail: {}
    };
  },
  computed: {
    logisticsNoList() {
      const d = this.detail;
      return [
        { label: "跟踪号", value: d.trackNo || "-" },
        { label: "头程", value: d.firstTrackingNo || "-" },
        { label: "尾程", value: d.lastTrackingNo || "-" }
      ];
    },
    skuList() {
      const d = this.detail;
      const rows = [];
      if (d.stockSkus) {
        const items = Array.isArray(d.stockSkus) ? d.stockSkus : [d.stockSkus];
        items.forEach(item => {
          rows.push({ type: "系统SKU", sku: item.sku || "-", quantity: item.quantity ?? "-" });
        });
      }
      if (d.platSkus) {
        const items = Array.isArray(d.platSkus) ? d.platSkus : [d.platSkus];
        items.forEach(item => {
          rows.push({ type: "平台SKU", sku: item.sku || "-", quantity: item.quantity ?? "-" });
        });
      }
      return rows.length ? rows : [{ type: "-", sku: "-", quantity: "-" }];
    },
    weightList() {
      const d = this.detail;
      return [
        { label: "账单重量", value: d.billWeight ?? "-" },
        { label: "物流实重", value: d.logisticsActualWeight ?? "-" },
        { label: "材积重", value: d.volumeWeight ?? "-" },
        { label: "物流计费重", value: d.logisticsChargeWeight ?? "-" },
        { label: "重量差异", value: d.weightDiff ?? "-" }
      ];
    },
    logisticsList() {
      const d = this.detail;
      return [
        { label: "物流总成本", value: d.logisticsTotalCost ?? "-" },
        { label: "物流运费", value: d.logisticsShippingFee ?? "-" },
        { label: "挂号费", value: d.registrationFee ?? "-" },
        { label: "偏远费", value: d.remoteAreaFee ?? "-" },
        { label: "税费", value: d.taxFee ?? "-" },
        { label: "超尺寸费", value: d.oversizeFee ?? "-" },
        { label: "其他", value: d.otherFee ?? "-" }
      ];
    }
  },
  watch: {
    show(v) {
      if (v) {
        this.activeTab = this.initialTab;
        this.fetchData();
      }
    }
  },
  methods: {
    onTabClick() {
      this.fetchData();
    },
    fetchData() {
      const id = this.row && this.row.id;
      if (!id) return;
      this.loading = true;
      this.detail = {};
      const apiMap = {
        logisticsNo: () => billSummaryLogisticsNoDetailApi(id),
        sku: () => billSummarySkuDetailApi(id),
        weight: () => billSummaryWeightDetailApi(id),
        logistics: () => billSummaryLogisticsDetailApi(id)
      };
      const apiFn = apiMap[this.activeTab];
      if (!apiFn) { this.loading = false; return; }
      apiFn()
        .then(res => {
          this.detail = (res && res.data) || {};
        })
        .catch(() => {
          this.detail = {};
        })
        .finally(() => {
          this.loading = false;
        });
    },
    handleClose() {
      this.$emit("update:show", false);
    }
  }
};
</script>
