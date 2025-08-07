<template>
  <el-dialog
    title="生成一口价提示"
    :visible.sync="dialogVisible"
    width="600px"
    :before-close="handleCancel"
  >
    <div class="fixed-price-tip-content">
      <div v-for="(item, index) in tipData" :key="index" class="tip-item">
        <div class="tip-line">
          <div class="tip-field field1">
            <span class="label">客户:</span>
            <span class="value"> {{ item.cusCode || "--" }}</span>
          </div>
          <div class="tip-field field2">
            <span class="label">财务:</span>
            <span class="value"> {{ item.financeMan || "--" }}</span>
          </div>
          <div class="tip-field field3">
            <span class="label">生成一口价条数:</span>
            <span class="value"> {{ item.orderNum || "--" }}</span>
          </div>
        </div>
      </div>
    </div>
    <div class="confirm-question">是否确定生成一口价?</div>
    <span slot="footer" class="dialog-footer">
      <el-button size="mini" @click="handleCancel">取消</el-button>
      <el-button size="mini" type="primary" @click="handleConfirm"
        >确认</el-button
      >
    </span>
  </el-dialog>
</template>

<script>
export default {
  name: "FixedPriceTipDialog",
  props: {
    show: {
      type: Boolean,
      default: false
    },
    tipData: {
      type: Array,
      default: () => []
    }
  },
  computed: {
    dialogVisible: {
      get() {
        return this.show;
      },
      set(val) {
        this.$emit("update:show", val);
      }
    }
  },
  methods: {
    handleConfirm() {
      this.$emit("confirm");
    },
    handleCancel() {
      this.$emit("cancel");
    }
  }
};
</script>

<style lang="scss" scoped>
.fixed-price-tip-content {
  .tip-item {
    margin-bottom: 10px;
    .tip-line {
      display: flex;
      align-items: center;
      gap: 20px;
    }
    .tip-field {
      display: flex;
      align-items: center;
      .label{
        display: inline-block;
        margin-right: 6px;
      }
      .value{
        font-weight: 600;
        color:#E6A23C;
      }
    }
    // .field1{
    //     min-width: 100px;
    //   }
    // .field2{
    //   min-width: 160px;
    // }
  }
}

.confirm-question {
}
::v-deep .el-dialog__body {
  padding: 15px 30px !important;
}
</style>
