<template>
  <div>
    <div v-show="visible" class="fix_total_price">
      <div class="toptitle">
        退款申请
      </div>

      <div class="bottomPanel">
        <el-radio class="bottom_radio" v-model="refundRadio" label="1"
          >按需退款</el-radio
        >
        <el-checkbox-group v-model="refundChecked" @change="refundCaleFunc">
          <el-checkbox
            :disabled="refundRadio === '2'"
            v-for="item in refundOptions"
            class="bottom_checkbox"
            :key="item.value"
            style="display: block; padding-left: 15px"
            :label="item.value"
          >
            <div class="check_label">
              <span class="prefix total"
                >{{ item.label }} $ {{ refundObj[item.value] }}</span
              >
            </div>
          </el-checkbox>
        </el-checkbox-group>

        <el-radio class="bottom_radio" v-model="refundRadio" label="2"
          >自定义退款
        </el-radio>
        <div class="custom_item">
          <span class="label">金额:</span>
          <el-input
            v-model="customRefundNum"
            :disabled="refundRadio === '1'"
            size="mini"
            style="width:160px"
            @input="e => formatValue(e)"
          />
        </div>
        <div class="remark_item">
          <span class="label">退款备注:</span>
          <el-input
            v-model="refundRemark"
            type="textarea"
            :autosize="{ minRows: 1, maxRows: 2 }"
            placeholder="请输入备注"
          />
        </div>

        <div class="line"></div>
        <div class="bottom_picker">
          <span class="label"
            >退款金额: ${{
              refundRadio === "1" ? refundObj.refundNum : customRefundNum
            }}</span
          >
          <el-button
            class="confirmBtn"
            @click="submitRefund"
            size="small"
            type="primary"
            >确认退款</el-button
          >
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { refundCalc, refundOrder } from "@/api/business/order";
const refundOptions = [
  { value: "ccPrdDeclaredPriceReal", label: "商品申报价" },
  { value: "ccSpWeightFee", label: "运费" },
  { value: "ccTotalPackingChargeReal", label: "打包费&定制费" },
  { value: "totalTax", label: "税费" }
];
export default {
  props: ["id"],
  data() {
    return {
      refundRadio: "1",
      refundChecked: [],
      refundOptions,
      visible: false,
      refundObj: {
        ccPrdDeclaredPriceReal: "",
        ccSpWeightFee: "",
        ccTotalPackingChargeReal: "",
        totalTax: "",
        refundNum: ""
      },
      customRefundNum: "0",
      refundRemark: ""
    };
  },

  methods: {
    submitOrder() {
      this.$emit("submitOrder");
    },
    async refundCaleFunc() {
      // this.resetRefund();
      const { data } = await refundCalc({
        ...this.checkedArrToObj(
          this.refundOptions.map(item => item.value),
          this.refundChecked
        ),
        id: this.id
      });
      this.refundObj = data;
    },
    async open() {
      this.visible = true;
      this.refundChecked = [];
      this.refundObj = {
        ccPrdDeclaredPriceReal: "",
        ccSpWeightFee: "",
        ccTotalPackingChargeReal: "",
        totalTax: "",
        refundNum: ""
      };
      this.refundCaleFunc();
    },
    handleClose() {
      this.visible = false;
    },
    resetRefund() {
      this.refundObj = {
        ccPrdDeclaredPriceReal: "",
        ccSpWeightFee: "",
        ccTotalPackingChargeReal: "",
        totalTax: "",
        refundNum: ""
      };
    },
    submitRefund() {
      this.$confirm("是否确认退款?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消"
      })
        .then(async () => {
          // 退款
          let obj = {};
          if (this.refundRadio === "1") {
            obj = {
              ...this.checkedArrToObj(
                this.refundOptions.map(item => item.value),
                this.refundChecked
              ),
              id: this.id,
              refundRemark: this.refundRemark
            };
          } else {
            if (+this.customRefundNum <= 0 || this.customRefundNum == "") {
              this.$message.info("请输入有效的退款金额");
              return;
            }
            obj = {
              customRefundNum: +this.customRefundNum,
              customRefundOpt: true,
              id: this.id,
              refundRemark: this.refundRemark
            };
          }
          await refundOrder(obj);
          // console.log(obj);
          this.$message({
            type: "success",
            message: "退款成功!"
          });
          this.$emit("handleClose");
        })
        .catch(() => {
          this.$message({
            type: "info",
            message: "取消退款"
          });
          // this.handleClose();
        });
    },
    valueStyle(color) {
      return {
        "font-size": "18px",
        // "font-size": "28px",
        color
      };
    },
    formatValue(value) {
      let val = (value && value.split("")) || [];
      let sNum = val.toString(); //先转换成字符串类型
      if (sNum.indexOf(".") === 0) {
        //第一位就是 .
        sNum = "0" + sNum;
      }
      sNum = sNum.replace(/[^\d.]/g, ""); //清除“数字”和“.”以外的字符
      sNum = sNum.replace(/\.{2,}/g, "."); //只保留第一个. 清除多余的
      sNum = sNum
        .replace(".", "$#$")
        .replace(/\./g, "")
        .replace("$#$", ".");
      sNum = sNum.replace(/^(-)*(\d+)\.(\d\d).*$/, "$1$2.$3"); //只能输入两个小数
      //以上已经过滤，此处控制的是如果没有小数点，首位不能为类似于 01、02的金额
      if (sNum.indexOf(".") < 0 && sNum !== "") {
        sNum = parseFloat(sNum);
      }
      this.customRefundNum = sNum;
    },
    checkedArrToObj(keysAll, keysChecked) {
      const obj = keysAll.reduce((acc, key) => {
        acc[key] = false;
        return acc;
      }, {});

      const result = Object.keys(obj).reduce((newObj, key) => {
        newObj[key] = keysChecked.includes(key);
        return newObj;
      }, {});
      return result;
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
