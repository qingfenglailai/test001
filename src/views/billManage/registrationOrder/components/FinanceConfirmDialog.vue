<template>
  <el-dialog
    title="财务组确认"
    :visible.sync="visible"
    width="500px"
    :before-close="handleClose"
    :close-on-click-modal="false"
    custom-class="finance-confirm-dialog"
  >
    <div class="confirm-content">
      <div class="confirm-message">
        <i
          class="el-icon-warning"
          style="color: #e6a23c; margin-right: 8px;font-size: 20px;"
        ></i>
        <span>{{ confirmMessage }}</span>
      </div>
    </div>

    <span slot="footer" class="dialog-footer">
      <el-button size="small"  @click="handleClose">取 消</el-button>
      <el-button type="primary" size="small"  @click="handleConfirmCurrent"
        >仅确认当前</el-button
      >
      <el-button type="primary" size="small"  @click="handleConfirmAll">全部确定</el-button>
    </span>
  </el-dialog>
</template>
<script>
export default {
  name: "FinanceConfirmDialog",
  props: {
    // 控制弹窗显示/隐藏
    visible: {
      type: Boolean,
      default: false
    },
    // 当前行数据
    currentRow: {
      type: Object,
      default: () => ({})
    },
    // 财务未确认的数据列表
    unconfirmedData: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
    };
  },
  computed: {
    confirmMessage() {
      const dateString = this.formatDateListToString(this.unconfirmedData, 'opDate')
      return `${this.currentRow.cusCode}还有${dateString}财务未出账。请确认是否一起出账？`
    }
  },
  methods: {
    // 从列表数据中提取时间字段并拼接成指定格式
    formatDateListToString(dataList, dateField = "opDate") {
      if (!Array.isArray(dataList) || dataList.length === 0) {
        return "";
      }
      const formattedDates = dataList
        .map(item => {
          const dateValue = item[dateField];
          if (!dateValue) return "";
          return `【${dateValue}】`;
        }).filter(dateStr => dateStr !== ""); // 过滤掉空字符串
      return formattedDates.join("、");
    },
    // 关闭弹窗
    handleClose() {
      this.$emit('update:visible', false)
      this.$emit('close')
    },
    // 仅确认当前
    handleConfirmCurrent() {
      this.$emit('confirm-current', this.currentRow)
    },
    // 全部确认
    handleConfirmAll() {
      this.$emit('confirm-all', {
        currentRow: this.currentRow,
        unconfirmedData: this.unconfirmedData
      })
    }
  }
};
</script>
<style lang="scss" scoped>
</style>
