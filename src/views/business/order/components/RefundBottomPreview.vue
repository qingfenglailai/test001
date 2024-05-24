<template>
  <div>
    <div v-show="visible" class="fix_total_price">
      <div class="toptitle">退款详情</div>

      <div class="bottomPanel">
        <el-radio
          :disabled="refundCalcResult.calcOpt.customRefundOpt"
          class="bottom_radio"
          :value="!refundCalcResult.calcOpt.customRefundOpt"
          :label="true"
          >按需退款</el-radio
        >
        <el-checkbox
          :disabled="refundCalcResult.calcOpt.customRefundOpt"
          v-for="item in refundOptions"
          class="bottom_checkbox"
          :key="item.value"
          :value="refundCalcResult.calcOpt[item.value]"
          :label="item.value"
          style="display: block; padding-left: 15px"
        >
          <div class="check_label">
            <span class="prefix total"
              >{{ item.label }} $ {{ refundCalcResult[item.value] }}</span
            >
          </div>
        </el-checkbox>

        <el-radio
          :disabled="!refundCalcResult.calcOpt.customRefundOpt"
          class="bottom_radio"
          :value="refundCalcResult.calcOpt.customRefundOpt"
          :label="true"
          >自定义退款
        </el-radio>
        <div class="custom_item">
          <span class="label">金额:</span>
          <span v-if="refundCalcResult.calcOpt.customRefundOpt" class="value">
            ${{ refundCalcResult.refundNum }}
          </span>
          <span v-else class="disable_value">
            $ 0
          </span>
          <!-- <el-input
            v-else
            :value="0"
            :disabled="true"
            size="mini"
            style="width: 160px"
            @input="(e) => formatValue(e)"
          /> -->
        </div>
        <div class="remark_item">
          <span class="label">退款备注:</span>
          <span>
            {{ refundCalcResult.refundRemark }}
          </span>
          <!-- <el-input
            :value="refundCalcResult.refundRemark"
            :disabled="true"
            type="textarea"
            :autosize="{ minRows: 1, maxRows: 2 }"
            placeholder="请输入备注"
          /> -->
        </div>

        <div class="line"></div>
        <div class="bottom_picker">
          <span class="label">退款金额: ${{ refundCalcResult.refundNum }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
const refundOptions = [
  { value: "ccPrdDeclaredPriceReal", label: "商品申报价" },
  { value: "ccSpWeightFee", label: "运费" },
  { value: "ccTotalPackingChargeReal", label: "打包费&定制费" },
  { value: "totalTax", label: "税费" }
];
export default {
  props: {
    refundCalcResult: {
      type: Object,
      default: () => {
        return {
          calcOpt: {
            ccPrdDeclaredPriceReal: false,
            ccSpWeightFee: false,
            ccTotalPackingChargeReal: false,
            customRefundOpt: true,
            totalTax: false
          },
          ccPayTotalFee: "0.00",
          ccPrdDeclaredPriceReal: "0.00",
          ccRefundOpt: 1,
          ccSpWeightFee: "0.00",
          ccTotalPackingChargeReal: "0.00",
          exception: "",
          id: "1760582272773394432",
          isFreeTax: true,
          refundNum: "0.00",
          refundRemark: "",
          totalTax: ""
        };
      }
    }
  },
  data() {
    return {
      refundOptions,
      visible: false
    };
  },

  methods: {
    async open() {
      this.visible = true;
    },
    handleClose() {
      this.visible = false;
    },
    valueStyle(color) {
      return {
        "font-size": "18px",
        // "font-size": "28px",
        color
      };
    }
  }
};
</script>

<style lang="scss" scoped>
// .confirmBtn{
//   margin-top: 0px;
//   margin-right: 70px;
// }

.bottom_radio {
  display: block;
  line-height: 36px;
  font-size: 24px;
}
.bottom_checkbox {
  display: block;
  padding-left: 10px;
  font-size: 20px;
  ::v-deep .check_label {
    font-size: 16px;
  }
}
.custom_item {
  display: flex;
  margin-left: 15px;
  align-items: center;
  .label {
    font-weight: 700;
    font-size: 14px;
    color: #606266;
    line-height: 36px;
    padding: 0 12px 0 0;
    white-space: nowrap;
  }
  .value {
    font-size: 16px;
    color: #1890ff;
  }
  .disable_value{
    font-size: 16px;
    color: #ccc;
  }
}
.remark_item {
  display: flex;
  align-items: center;
  .label {
    font-weight: 700;
    font-size: 14px;
    color: #606266;
    line-height: 36px;
    padding: 0 12px 0 0;
    white-space: nowrap;
  }
}
.bottom_picker {
  display: flex;
  align-items: center;
  justify-content: space-between;
  .label {
    font-size: 18px;
    color: #606266;
    line-height: 36px;
    padding: 0 12px 0 0;
    white-space: nowrap;
  }
}
.line {
  height: 1px;
  background-color: #eeeeee;
  margin: 8px 10px;
}
.toptitle {
  background-color: #f8f8f9;
  height: 30px;
  font-size: 15px;
  color: #666;
  text-align: center;
  line-height: 30px;
}

.fix_total_price {
  z-index: 11;
  border: #c4c4c4 1px solid;
  border-radius: 10px;
  overflow: hidden;
  position: fixed;
  height: 340px;
  width: 320px;
  background-color: #fff;
  bottom: 260px;
  left: calc(50vw + 610px);
}
.bottomPanel {
  //   text-align: center;
  margin: 0 20px;
}
.bottomBar {
  display: flex;
  justify-content: flex-end;
  margin: 10px 30px 10px 30px;

  .total {
    color: #444;
  }
  .balance {
    color: #dea12d;
  }
  .afterBalance {
    color: #444;
  }
  .bottom_title {
    // margin-top: 10px;
    margin-right: 20px;
    font-size: 14px;
    font-weight: 600;
    text-align: right;
    color: #999;
  }
  .prefix {
    font-size: 20px;
    font-family: Helvetica Neue, Helvetica, PingFang SC, Hiragino Sans GB,
      Microsoft YaHei, Arial, sans-serif;
  }
}
</style>
