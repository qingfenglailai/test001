<template>
  <div>
    <div v-show="visible" class="fix_total_price" :style="{height:payStatus === 0?'300px':'230px'}">
      <div class="toptitle">
        {{payStatus !== 0?'订单结算详情':'订单结算'}}
      </div>
      <div class="bottomPanel">
        <div class="bottomBar">
          <div class="title">商户余额</div>
          <div>
            <el-statistic
              class="total"
              group-separator=","
              :value-style="valueStyle('#444')"
              :precision="2"
              :value="priceObj.balance"
            >
              <template #prefix><span class="prefix total">$</span></template>
            </el-statistic>
          </div>
        </div>
        <div class="line"></div>
        <div class="bottomBar">
          <div class="title">运费合计</div>
          <div>
            <el-statistic
              group-separator=","
              :value-style="valueStyle('#dea12d')"
              :precision="2"
              :value="priceObj.ccSpWeightFee"
            >
              <template #prefix><span class="prefix balance">$</span></template>
            </el-statistic>
          </div>
        </div>
        <div class="bottomBar">
          <div class="title">打包费&定制费合计</div>
          <div>
            <el-statistic
              group-separator=","
              :value-style="valueStyle('#dea12d')"
              :precision="2"
              :value="priceObj.ccTotalPackingChargeReal"
            >
              <template #prefix><span class="prefix balance">$</span></template>
            </el-statistic>
          </div>
        </div>
        <div class="bottomBar">
          <div class="title">税费合计</div>
          <div>
            <el-statistic
              group-separator=","
              :value-style="valueStyle('#dea12d')"
              :precision="2"
              :value="priceObj.totalTax"
            >
              <template #prefix><span class="prefix balance">$</span></template>
            </el-statistic>
          </div>
        </div>
        <div class="line"></div>

        <div class="bottomBar">
          <div class="title">合计</div>
          <div>
            <el-statistic
              group-separator=","
              :value-style="valueStyle('#dea12d')"
              :precision="2"
              :value="priceObj.ccPayTotalFee"
            >
              <template #prefix><span class="prefix balance">$</span></template>
            </el-statistic>
          </div>
        </div>
        <div class="line"></div>

        <div v-show="payStatus === 0" class="bottomBar">
          <div class="title">试算结余</div>
          <div>
            <el-statistic
              group-separator=","
              :value-style="valueStyle('#444')"
              :precision="2"
              :value="surplus"
            >
              <template #prefix
                ><span class="prefix afterBalance">$</span></template
              >
            </el-statistic>
          </div>
        </div>
        <el-button
          v-show="payStatus === 0"
          :disabled="surplus < 0"
          class="confirmBtn"
          @click="submitOrder"
          size="small"
          type="primary"
          >确认结算</el-button
        >
      </div>
    </div>
  </div>
</template>

<script>
export default {
  props: ["priceObj", "id", "payStatus"],
  data() {
    return {
      visible: false
    };
  },
  computed: {
    surplus() {
      return this.priceObj.balance - this.priceObj.ccPayTotalFee;
    }
  },
  methods: {
    submitOrder() {
      this.$emit("submitOrder");
    },
    open() {
      this.visible = true;
    },
    valueStyle(color) {
      return {
        "font-size": "20px",
        // "font-size": "28px",
        color
      };
    },
    
  }
};
</script>

<style lang="scss" scoped>
// .confirmBtn{
//   margin-top: 0px;
//   margin-right: 70px;
// }
.line {
  height: 1px;
  background-color: #eeeeee;
  margin: 0 10px;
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
  border: #c4c4c4 1px solid;
  border-radius: 10px;
  overflow: hidden;
  position: fixed;
  height: 300px;
  width: 320px;
  background-color: #fff;
  bottom: 20px;
  left: calc(50vw + 610px);
}
.bottomPanel {
  text-align: center;
  margin: 0 10px;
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
  .title {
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
