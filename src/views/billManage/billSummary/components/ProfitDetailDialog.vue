<template>
  <el-dialog
    title="利润率详情"
    :visible="show"
    :before-close="handleClose"
    width="420px"
    append-to-body
  >
    <ul class="profit-list" v-loading="loading">
      <li class="profit-item" v-for="(item, idx) in items" :key="idx">
        <span class="profit-label">
          {{ item.label }}
          <el-tooltip v-if="item.tip" placement="top" effect="dark">
            <div slot="content" style="line-height:1.8;">
              <div>统计时间范围：{{ timeRangeText }}</div>
            </div>
            <i class="el-icon-question" style="color:#409EFF;cursor:pointer;margin-left:4px;"></i>
          </el-tooltip>
        </span>
        <span class="profit-value">{{ item.value }}</span>
      </li>
    </ul>
    <div slot="footer">
      <el-button type="default" size="mini" @click="handleClose">Close</el-button>
    </div>
  </el-dialog>
</template>

<script>
import { billSummaryProfitDetailApi } from "@/api/billManage/billSummary";

export default {
  name: "ProfitDetailDialog",
  props: {
    show: {
      type: Boolean,
      default: false
    },
    row: {
      type: Object,
      default: () => ({})
    },
    query: {
      type: Object,
      default: () => ({})
    }
  },
  data() {
    return {
      loading: false,
      detail: {}
    };
  },
  computed: {
    timeRangeText() {
      const q = this.query || {};
      if (q.dateType === 1 && q.billStartDate && q.billEndDate) {
        return `${q.billStartDate} ~ ${q.billEndDate}`;
      }
      const end = new Date();
      const start = new Date(end.getTime());
      start.setDate(start.getDate() - 7);
      const fmt = d => {
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, "0");
        const day = String(d.getDate()).padStart(2, "0");
        return `${y}-${m}-${day}`;
      };
      return `${fmt(start)} ~ ${fmt(end)}（最近7天）`;
    },
    items() {
      const d = this.detail;
      return [
        { label: "运费毛利率", value: this.fmtPercent(d.shippingCostProfitRate) },
        { label: "账单利润率", value: this.fmtPercent(d.billProfitRate) },
        { label: "一口价综合平均利润率", value: this.fmtPercent(d.fixedPriceAvgProfitRate) },
        { label: d.countryCode + "平均利润率", value: this.fmtPercent(d.countryAvgProfitRate) },
        { label: "指定条件平均利润率", value: this.fmtPercent(d.conditionAvgProfitRate), tip: true }
      ];
    }
  },
  watch: {
    show(v) {
      if (v && this.row && this.row.id) {
        this.fetchData();
      }
    }
  },
  methods: {
    fetchData() {
      this.loading = true;
      this.detail = {};
      const params = {
        orderId: this.row.id,
        query: this.query || {}
      };
      billSummaryProfitDetailApi(params)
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
    fmtPercent(v) {
      if (v === null || v === undefined || v === "") return "-";
      const n = Number(v);
      if (Number.isNaN(n)) return v;
      return `${n.toFixed(2)}%`;
    },
    handleClose() {
      this.$emit("update:show", false);
    }
  }
};
</script>

<style>
.profit-list {
  list-style: none;
  margin: 0;
  padding: 0;
  border: 1px solid #EBEEF5;
  border-radius: 4px;
  position: relative;
}
.profit-list::after {
  content: "";
  position: absolute;
  top: 0;
  bottom: 0;
  left: 60%;
  width: 1px;
  background-color: #EBEEF5;
}
.profit-item {
  display: flex;
  align-items: center;
  padding: 14px 16px;
  border-bottom: 1px solid #EBEEF5;
}
.profit-item:last-child {
  border-bottom: none;
}
.profit-label {
  flex: 1;
  font-size: 14px;
  color: #303133;
  display: flex;
  align-items: center;
}
.profit-value {
  width: 40%;
  font-size: 14px;
  font-weight: 500;
  color: #409EFF;
  text-align: center;
}
</style>
