<template>
  <el-dialog
    :visible.sync="dialogVisible"
    width="600px"

    class="order-confirmation-dialog"
    custom-class="confirmation-dialog"
  >
    <img src="../../../../assets/images/img_ball.png" alt="" class="dlg-top-img">
    <div class="dlg-top">下单确认</div>
    <div class="dialog-content">

      <!-- 确认标题 -->
      <div class="confirmation-title">
        请确认是否1688下单?
      </div>

      <!-- 警告信息列表 -->
      <div class="warning-section" v-if="hasWarnings">
        <div class="warning-item">
          <div class="watning-1"><i class="el-icon-warning-outline warning-icon"></i> 系统检测到:</div>
          <div class="warning-text width100" style="margin-bottom: 5px;" :title="warningList">
            <span style="color: #E42222;font-weight: bold;">产品利润下降: </span>
            {{ warningList }}</div>
          <div class="warning-text width100" :title="warningList1">
            <span style="color: #E42222;font-weight: bold;">产品利润低于8%: </span>
            {{ warningList1 }}</div>
        </div>
      </div>
    </div>

    <!-- 底部按钮 -->
    <div slot="footer" class="dialog-footer">
      <el-button @click="handleCancel" round size="medium">取消</el-button>
      <el-button type="primary" @click="handleConfirm" round size="medium">确定</el-button>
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
      })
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
    background: #ffffff;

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
      padding: 20px 60px 30px;
      position: relative;
      overflow: unset !important;
    }

    .el-dialog__footer {
      padding: 0 20px 30px;
      text-align: center;
      border-top: none;
    }
  }
}

.dialog-content {
  .confirmation-title {
    text-align: center;
    font-size: 18px;
    font-weight: 500;
    color: #1890FF;
    margin-bottom: 15px;
  }

  .warning-section {
    width: 100%;
    box-sizing: border-box;
    padding: 0 50px;
    .watning-1{
      width: 100%;
      margin-bottom: 10px;
      color: #E42222;
      text-align: center;
    }
    .warning-item {
      display: flex;
      align-items: flex-start;
      margin-bottom: 16px;
     flex-wrap: wrap;
      &:last-child {
        margin-bottom: 0;
      }
    .warning-text{
      text-align: left;
      box-sizing: border-box;
      padding-left: 8px;
      display: -webkit-box;
      -webkit-line-clamp: 3;
      -webkit-box-orient: vertical;
      overflow: hidden;
      text-overflow: ellipsis;
    }
      .warning-icon {
        color: #E42222;
        font-size: 18px;
        margin-right: 3px;
        margin-top: 2px;
        flex-shrink: 0;
      }
    }
  }
}

.dialog-footer {
  .el-button {
    padding: 10px 45px;
    font-size: 14px;

    &:first-child {
      margin-right: 16px;
    }
  }
}
.dlg-top-img{
  width: 132px;
  height: 132px;
  position: absolute;
  left: calc(50% - 66px);
  top: -40px;
}
.dlg-top{
  width: 100%;
  text-align: center;
  color: #333;
  font-size: 16px;
  font-style: normal;
  font-weight: 500;
  margin-top: 113px;
  margin-bottom: 25px;
}
</style>
