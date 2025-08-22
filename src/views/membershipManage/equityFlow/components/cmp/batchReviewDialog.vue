<template>
  <el-dialog
    :title="dialogTitle"
    :visible="visible"
    :before-close="handleCancel"
    width="500px"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    custom-class="batch-review-dialog"
  >
    <div class="batch-review-content">
      <div class="customer-info">
        <div class="info-item">
          <span class="label">客户:</span>
          <span class="value highlight">{{ customerCount }} </span> <span v-show="reviewType == 'batch'">个</span> 
        </div>
        <div class="info-item">
          <span class="label">返点总金额:</span>
          <span class="value highlight">{{ totalAmount }}</span> USD !
        </div>
        <div class="info-item" v-show="detailData.id">
          <span class="label">返点详情:</span>
          <div v-show="detailData.firstPointItemId">
            <span class="value1 highlight">{{detailData.firstPointTime}} </span> 返 <span class="value1 highlight">{{detailData.firstPoint}}</span>USD
          </div>
          <div v-show="detailData.lastPointItemId">
            <span class="value1 highlight">{{detailData.lastPointTime}} </span> 返 <span class="value1 highlight">{{detailData.lastPoint}}</span>USD
          </div>
        </div>
      </div>
      <div class="reminder-section">
        <p>提醒:</p>
        <p>1.认真核对客户的返点金额</p>
        <p>2.审核后我们将按照时间准时给用户账户充值</p>
      </div>
      <div class="description-section">
        <el-form
          ref="formTextareaRef"
          :model="form"
          label-width="80px"
          label-position="top"
        >
          <el-form-item label="说明">
            <el-input
              v-model="form.description"
              type="textarea"
              :rows="4"
              placeholder="请输入审核说明..."
              maxlength="1000"
              show-word-limit
            />
          </el-form-item>
        </el-form>
      </div>
    </div>

    <!-- 操作按钮 -->
    <div slot="footer">
      <el-button @click="handleCancel" size="mini">取消</el-button>
      <el-button type="primary" @click="handleApprove" size="mini"
        >审核通过</el-button
      >
      <el-button type="info" @click="handleCancelIssuance" size="mini"
        >取消发放</el-button
      >
    </div>
  </el-dialog>
</template>

<script>
export default {
  name: "BatchReviewDialog",
  props: {
    visible: {
      type: Boolean,
      default: false
    },
    customerCount: {
      type: [String, Number],
      default: 0
    },
    totalAmount: {
      type: [String, Number],
      default: 0
    },
    detailData: {
      type: Object,  // 改为 Object 类型
      default: () => ({})  // 返回一个空对象
    },
    reviewType: {
      type: String,
      default: 'batch',
      validator: value => ['single', 'batch'].includes(value)
    },
  },
  data() {
    return {
      form: {
        description: ""
      }
    };
  },
  computed: {
    dialogTitle() {
      return this.reviewType === 'single' ? '财务审核' : '批量审核';
    }
  },
  methods: {
    // 取消操作
    handleCancel() {
      // this.$emit("cancel");
      this.$emit("update:visible", false);
      this.resetForm();
    },
    // 审核通过
    handleApprove() {
      //   if (!this.form.description.trim()) {
      //     this.$message.warning("请输入审核说明");
      //     return;
      //   }
      const params = {
        description: this.form.description,
        reviewType: this.reviewType,
        operationType: 'approve'
      }
      if (this.reviewType === 'single') {
        params.id = this.detailData.id;
      }
      this.$emit("approve",params);
      this.resetForm();
    },

    // 取消发放
    handleCancelIssuance() {
      const params = {
        description: this.form.description,
        reviewType: this.reviewType,
        operationType: 'cancel'
      }
      if (this.reviewType === 'single') {
        params.id = this.detailData.id;
      }
      this.$emit("cancel-distribution", params);
      this.resetForm();
    },

    // 重置表单
    resetForm() {
      this.form.description = "";
    }
  },
  watch: {
    visible(newVal) {
      if (!newVal) {
        this.resetForm();
      }
    }
  }
};
</script>
<style lang="scss" scoped>
.batch-review-dialog {
  .batch-review-content {
    padding: 20px 0;
  }
  .customer-info {
    background: #f8f9fa;
    border-radius: 8px;
    padding: 20px 16px;
    margin-bottom: 20px;
    .info-item {
      margin-bottom: 8px;
      &:last-child {
        margin-bottom: 0;
      }
      .label {
        margin-right: 6px;
      }
      .value {
        &.highlight {
          color: #e6a23c;
          font-weight: 600;
          font-size: 16px;
          margin-right: 6px;
        }
      }
      // .value1 {
      //   &.highlight {
      //     color: #e6a23c;
      //     font-weight: 600;
      //     font-size: 14px;
      //     margin-right: 6px;
      //   }
      // }

    }
  }
  .reminder-section {
    margin-bottom: 20px;
    color: #f56c6c;
    p {
      margin: 4px 0;
    }
  }
}
// 全局样式覆盖
::v-deep .batch-review-dialog {
  .el-dialog__body {
    padding: 0 20px;
  }
  .el-form-item--medium .el-form-item__label {
    line-height: 20px;
  }
}
</style>
