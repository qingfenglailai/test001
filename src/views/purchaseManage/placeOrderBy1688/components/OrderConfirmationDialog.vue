<template>
  <el-dialog
    :visible.sync="dialogVisible"
    width="740px"

    class="order-confirmation-dialog"
    custom-class="confirmation-dialog"
    :show-close="false"
  >
    <div class="dialog-close-btn" @click="handleCancel">
      <i class="el-icon-close"></i>
    </div>
    <img src="../../../../assets/images/img_ball.png" alt="" class="dlg-top-img">
    <div class="dlg-top"></div>
    <div class="dialog-content">

      <!-- 确认标题 -->
      <div class="confirmation-title">
        请确认是否1688下单?
      </div>

      <!-- 警告信息列表 -->
      <div class="warning-section" v-if="hasWarnings">
        <div class="warning-card" v-if="profitDownProducts.length > 0">
          <div class="warning-tag">产品利润下降</div>
          <div class="warning-box">
            <div class="warning-text" :title="warningList">{{ warningList }}</div>
          </div>
        </div>
        <div class="warning-card" v-if="lowProfitProducts.length > 0">
          <div class="warning-tag">产品利润低于8%</div>
          <div class="warning-box">
            <div class="warning-text" :title="warningList1">{{ warningList1 }}</div>
          </div>
        </div>
      </div>
    </div>

    <!-- 底部按钮 -->
    <div slot="footer" class="dialog-footer">
      <el-button type="primary" @click="handleConfirm" round size="medium">确定</el-button>
      <el-button @click="handleCancel" round size="medium">取消</el-button>
    </div>
  </el-dialog>
</template>

<script>
import {
  createOrder,
  skuProfitRateCCXheck
} from "@/api/placeOrdApi/index.js";
export default {
  name: 'OrderConfirmationDialog',
  props: {
    visible: {
      type: Boolean,
      default: false
    },
    // 是否批量下单
    isByMores: {
      type: Boolean,
      default: false
    },
    ids: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      dialogVisible: false,
      warningList: '', // 下降
      warningList1: '', // 低于8%
      profitDownProducts: [],
      lowProfitProducts: [],
    }
  },
  computed: {
    /**
     * 是否有警告信息
     */
    hasWarnings() {
      return this.profitDownProducts.length > 0 || this.lowProfitProducts.length > 0;
    }
  },
  watch: {
    visible: {
      handler(val) {
        this.dialogVisible = val;
        if(val){
          this.checkSkuProfitRate();
        }
      },
      immediate: true
    },
    dialogVisible(val) {
      this.$emit('update:visible', val);
    }
  },
  methods: {

    //检查当前下单的 sku的利润率
    checkSkuProfitRate() {
      if(!this.ids || this.ids.length === 0){
        this.$message.warning('请先选择商品');
        return
      }
      let params = this.ids;
      skuProfitRateCCXheck(params).then(res=>{
       this.profitDownProducts = res.data.skusProfitRateDown;
       this.lowProfitProducts = res.data.skusProfitRateLess8;

        // 处理利润下降的商品
        if (this.profitDownProducts && this.profitDownProducts.length > 0) {
          const productCodes = this.profitDownProducts.join('、');
          this.warningList = `${productCodes}`;
        }

        // 处理利润低于8%的商品
        if (this.lowProfitProducts && this.lowProfitProducts.length > 0) {
          const productCodes = this.lowProfitProducts.join('、');
          this.warningList1 =(`${productCodes}`);
        }
      }).catch(() => {
        this.clearWarnings();
      })
    },
    clearWarnings() {
      this.profitDownProducts = [];
      this.lowProfitProducts = [];
      this.warningList = '';
      this.warningList1 = '';
    },

    /**
     * 取消操作
     */
    handleCancel() {
      this.dialogVisible = false;
      this.$emit('cancel');
    },

    /**
     * 确认下单
     */
    handleConfirm() {
      this.dialogVisible = false;
      this.$emit('confirm', this.isByMores);

    }
  }
};
</script>

<style scoped lang="scss">
.order-confirmation-dialog {
  ::v-deep .el-dialog {
    border-radius: 30px;
    background: linear-gradient(
      120deg,
      #f7fbff 0%,
      #f4f9ff 38%,
      #edf5ff 72%,
      #e8f2ff 100%
    );
    position: relative;

    // 右上角蓝色渐变高光（不裁切铃铛：不用 overflow hidden，而是只裁切这一层）
    &::before {
      content: "";
      position: absolute;
      inset: 0;
      border-radius: inherit;
      background: radial-gradient(
        560px 460px at 90% 12%,
        rgba(64, 158, 255, 0.46) 0%,
        rgba(64, 158, 255, 0.22) 42%,
        rgba(64, 158, 255, 0) 74%
      );
      clip-path: inset(0 round 30px);
      pointer-events: none;
      z-index: 0;
    }

    .el-dialog__header {
      padding: 24px 20px 16px;
      text-align: center;
      border-bottom: none;
      display: none;
      .el-dialog__title {
        font-size: 16px;
        font-weight: 500;
        color: #303133;
      }

      .el-dialog__close {
        font-size: 20px;
        color: #909399;

        &:hover {
          color: #409eff;
        }
      }
    }

    .el-dialog__body {
      padding: 20px 56px 23px;
      position: relative;
      overflow: unset !important;
      z-index: 1;
    }

    .el-dialog__footer {
      padding: 0 20px 28px;
      text-align: center;
      border-top: none;
    }
  }
}

.dialog-content {
  display: flex;
  flex-direction: column;
  align-items: center;

  .confirmation-title {
    text-align: center;
    font-size: 20px;
    font-weight: 500;
    color: #070404;
    margin-bottom: 16px;
  }

  .warning-section {
    width: 100%;
    box-sizing: border-box;
    padding: 0;
  }

  .warning-card {
    position: relative;
    margin-bottom: 24px;
    width: 100%;
    max-width: 560px;
    margin-left: auto;
    margin-right: auto;

    &:last-child {
      margin-bottom: 0;
    }
  }

  .warning-tag {
    width: 200px;
    height: 40px;
    line-height: 40px;
    background: #f5222d;
    border-radius: 20px;
    color: #fff;
    font-size: 16px;
    font-weight: 600;
    text-align: center;
    margin: 0 auto -12px;
    position: relative;
    z-index: 2;
  }

  .warning-box {
    border: 1px solid #d7dbe3;
    border-radius: 10px;
    min-height: 88px;
    max-height: 232px; /* 超过则内部滚动 */
    background: #fff;
    padding: 24px 20px 14px;
    display: flex;
    align-items: flex-start;
    justify-content: center;
    overflow: auto;

    .warning-text {
      width: 100%;
      color: #666;
      font-size: 14px;
      line-height: 1.7;
      text-align: center;
      white-space: normal;
      word-break: break-word;
    }
  }
}

.dialog-footer {
  .el-button {
    padding: 9px 40px;
    font-size: 14px;

    &:first-child {
      margin-right: 10px;
    }
  }
}
.dlg-top-img{
  width: 132px;
  height: 132px;
  position: absolute;
  left: calc(50% - 66px);
  top: -40px;
  z-index: 2;
  pointer-events: none;
}
.dlg-top{
  width: 100%;
  text-align: center;
  color: #333;
  font-size: 16px;
  font-style: normal;
  font-weight: 500;
  margin-top: 100px;
  margin-bottom: 22px;
}

.dialog-close-btn {
  position: absolute;
  right: -48px;
  top: 6px;
  width: 38px;
  height: 38px;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.08);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #1890ff;
  font-size: 22px;
  cursor: pointer;
  z-index: 10;
}
</style>
