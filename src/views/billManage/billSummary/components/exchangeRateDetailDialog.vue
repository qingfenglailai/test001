<template>
  <el-dialog
    title="汇率明细"
    :visible="show"
    :before-close="handleClose"
    width="420px"
    append-to-body
  >
    <ul class="exchange-rate-list" v-loading="loading">
      <li class="exchange-rate-item" v-for="(item, idx) in items" :key="idx">
        <span class="exchange-rate-label">{{ item.label }}</span>
        <span class="exchange-rate-value" v-if="!item.person">{{ item.value }}</span>
        <span class="exchange-rate-value" v-else>
          <div class="exchange-rate-person">{{ item.person }}</div>
          <div>{{ item.value }}</div>
        </span>
      </li>
    </ul>
    <div slot="footer">
      <el-button type="primary" size="mini" @click="handleClose">Close</el-button>
    </div>
  </el-dialog>
</template>

<script>
import { billSummaryExchangeRateDetailApi } from "@/api/billManage/billSummary";

export default {
  name: "ExchangeRateDetailDialog",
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
      detail: {}
    };
  },
  computed: {
    items() {
      const d = this.detail;
      return [
        { label: "汇率代码", value: d.exchangeRateCode || "-" },
        { label: "汇率值", value: d.exchangeRateValue != null ? d.exchangeRateValue : "-" },
        { label: "生效范围", value: this.buildDateRange(d.startTime, d.endTime) },
        { label: "创建信息", person: d.createBy || "-", value: d.createTime || "-" },
        { label: "更新信息", person: d.updateBy || "-", value: d.updateTime || "-" }
      ];
    }
  },
  watch: {
    show(v) {
      if (v && this.row && this.row.id) {
        this.fetchData(this.row.id);
      }
    }
  },
  methods: {
    /** 调用接口获取汇率明细 */
    fetchData(id) {
      this.loading = true;
      this.detail = {};
      billSummaryExchangeRateDetailApi(id)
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
    /** 拼接生效范围日期 */
    buildDateRange(start, end) {
      if (!start && !end) return "-";
      const s = start ? start.substring(0, 10) : "";
      const e = end ? end.substring(0, 10) : "";
      return `${s} ~ ${e}`;
    },
    handleClose() {
      this.$emit("update:show", false);
    }
  }
};
</script>

<style>
.exchange-rate-list {
  list-style: none;
  margin: 0;
  padding: 0;
  border: 1px solid #EBEEF5;
  border-radius: 4px;
  position: relative;
}
.exchange-rate-list::after {
  content: "";
  position: absolute;
  top: 0;
  bottom: 0;
  left: 40%;
  width: 1px;
  background-color: #EBEEF5;
}
.exchange-rate-item {
  display: flex;
  align-items: center;
  padding: 14px 16px;
  border-bottom: 1px solid #EBEEF5;
}
.exchange-rate-item:last-child {
  border-bottom: none;
}
.exchange-rate-label {
  width: 40%;
  font-size: 14px;
  color: #909399;
}
.exchange-rate-value {
  flex: 1;
  font-size: 14px;
  font-weight: 500;
  color: #303133;
  text-align: center;
}
.exchange-rate-person {
  /* color: #E6A23C; */
}
</style>
