<template>
  <el-dialog
    :visible="show"
    width="480px"
    append-to-body
    :close-on-click-modal="false"
    :before-close="handleClose"
    custom-class="withdraw-audit-dialog"
  >
    <template slot="title">
      <span class="withdraw-audit-dialog__title">
        <i class="el-icon-s-claim"></i>
        审核提现申请
      </span>
    </template>

    <div class="withdraw-audit-dialog__info-card">
      <div class="withdraw-audit-dialog__info-item">
        <span class="withdraw-audit-dialog__label">客户</span>
        <span class="withdraw-audit-dialog__value">{{ row.cusCode || '-' }}</span>
      </div>
      <div class="withdraw-audit-dialog__info-item">
        <span class="withdraw-audit-dialog__label">提现金额</span>
        <span class="withdraw-audit-dialog__value withdraw-audit-dialog__amount">
          {{ formatAmount(row.settlementAmount, row.currencySymbol) }}
        </span>
      </div>
      <div class="withdraw-audit-dialog__info-item">
        <span class="withdraw-audit-dialog__label">收款信息</span>
        <span class="withdraw-audit-dialog__value withdraw-audit-dialog__account">
          {{ row.accountInformation || '-' }}
        </span>
      </div>
    </div>

    <div class="withdraw-audit-dialog__reject-box">
      <div class="withdraw-audit-dialog__reject-label">
        <span>拒绝原因 (仅拒绝时填写)</span>
        <el-tooltip
          content="该字段会显示在商户端给客户查看，请使用英文填写拒绝原因"
          placement="top"
        >
          <i class="el-icon-question withdraw-audit-dialog__reject-tip"></i>
        </el-tooltip>
      </div>
      <el-input
        v-model="formData.rejectReason"
        type="textarea"
        :rows="3"
        maxlength="200"
        show-word-limit
        placeholder="请使用英文填写，该原因将直接展示给商户"
      />
    </div>

    <div slot="footer" class="withdraw-audit-dialog__footer">
      <el-button
        plain
        size="mini"
        icon="el-icon-circle-close"
        :loading="saveLoading && actionType === 'reject'"
        :disabled="saveLoading"
        @click="handleReject"
      >拒绝</el-button>
      <el-button
        type="primary"
        size="mini"
        icon="el-icon-circle-check"
        :loading="saveLoading && actionType === 'approve'"
        :disabled="saveLoading"
        @click="handleApprove"
      >同意</el-button>
    </div>
  </el-dialog>
</template>

<script>
import { formatMoney } from "@/utils/formatMoney";
import {
  withdrawApproveApi,
  withdrawRejectApi
} from "@/api/commissionManage/withdrawApplication";

// 允许英文、数字及常见英文标点（拒绝原因会展示给商户）
const ENGLISH_REJECT_REASON_REG = /^[A-Za-z0-9\s.,!?'"\-():;\r\n]+$/;

export default {
  name: "AuditWithdrawDialog",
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
      saveLoading: false,
      actionType: "",
      formData: {
        rejectReason: ""
      }
    };
  },
  watch: {
    show(val) {
      if (!val) {
        this.resetForm();
      }
    }
  },
  methods: {
    formatAmount(amount, symbol) {
      const prefix = symbol || "";
      return `${prefix}${formatMoney(amount)}`;
    },
    handleApprove() {
      if (!this.row.id || this.saveLoading) return;
      this.actionType = "approve";
      this.saveLoading = true;
      withdrawApproveApi(this.row.id)
        .then(() => {
          this.$message.success("审核通过");
          this.$emit("update:show", false);
          this.$emit("success");
        })
        .finally(() => {
          this.saveLoading = false;
          this.actionType = "";
        });
    },
    handleReject() {
      const reason = (this.formData.rejectReason || "").trim();
      if (!reason) {
        this.$message.warning("拒绝时请填写拒绝原因");
        return;
      }
      if (!ENGLISH_REJECT_REASON_REG.test(reason)) {
        this.$message.warning("拒绝原因请使用英文填写");
        return;
      }
      if (!this.row.id || this.saveLoading) return;
      this.actionType = "reject";
      this.saveLoading = true;
      withdrawRejectApi({
        id: this.row.id,
        rejectReason: reason
      })
        .then(() => {
          this.$message.success("已拒绝该提现申请");
          this.$emit("update:show", false);
          this.$emit("success");
        })
        .finally(() => {
          this.saveLoading = false;
          this.actionType = "";
        });
    },
    handleClose() {
      if (this.saveLoading) return;
      this.$emit("update:show", false);
    },
    resetForm() {
      this.formData = {
        rejectReason: ""
      };
      this.saveLoading = false;
      this.actionType = "";
    }
  }
};
</script>

<style lang="scss">
.withdraw-audit-dialog {
  border-radius: 8px;

  .el-dialog__header {
    padding: 20px 24px 12px;
    border-bottom: none;
  }

  .el-dialog__body {
    padding: 0 24px 8px;
  }

  .el-dialog__footer {
    padding: 12px 24px 20px;
    border-top: 1px solid #ebeef5;
  }

  .withdraw-audit-dialog__title {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    font-size: 16px;
    font-weight: 600;
    color: #303133;

    .el-icon-s-claim {
      font-size: 18px;
      color: #303133;
    }
  }

  .withdraw-audit-dialog__info-card {
    background: #f5f7fa;
    border-radius: 8px;
    padding: 16px 18px;
  }

  .withdraw-audit-dialog__info-item {
    display: flex;
    align-items: flex-start;
    line-height: 22px;

    & + .withdraw-audit-dialog__info-item {
      margin-top: 12px;
    }
  }

  .withdraw-audit-dialog__label {
    flex-shrink: 0;
    width: 72px;
    color: #909399;
    font-size: 14px;
  }

  .withdraw-audit-dialog__value {
    flex: 1;
    color: #303133;
    font-size: 14px;
    word-break: break-all;
  }

  .withdraw-audit-dialog__amount {
    font-weight: 700;
    font-size: 16px;
  }

  .withdraw-audit-dialog__reject-box {
    margin-top: 18px;
  }

  .withdraw-audit-dialog__reject-label {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    margin-bottom: 8px;
    color: #606266;
    font-size: 14px;
  }

  .withdraw-audit-dialog__reject-tip {
    cursor: pointer;
    color: #909399;
    font-size: 14px;

    &:hover {
      color: #606266;
    }
  }

  .withdraw-audit-dialog__footer {
    text-align: right;

    .el-button + .el-button {
      margin-left: 12px;
    }
  }
}
</style>
