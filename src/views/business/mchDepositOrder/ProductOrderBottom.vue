<template>
  <div>
    <div class="bottomPanel">
      <div class="bottomBar">
        <div class="title">合计</div>
        <div>
          <el-statistic
            class="total"
            group-separator=","
            :value-style="valueStyle('#dea12d')"
            :precision="2"
            :value="total"
          >
            <template #prefix><span class="prefix total">$</span></template>
          </el-statistic>
        </div>
      </div>
      <div class="bottomBar">
        <div class="title">余额</div>
        <div>
          <el-statistic
            group-separator=","
            :value-style="valueStyle('#444')"
            :precision="2"
            :value="balance"
          >
            <template #prefix><span class="prefix balance">$</span></template>
          </el-statistic>
        </div>
      </div>
      <div class="bottomBar">
        <div class="title">试算结余</div>
        <div>
          <el-statistic
            group-separator=","
            :value-style="valueStyle('#d50a08')"
            :precision="2"
            :value="(balance * 100 - total * 100) / 100"
          >
            <template #prefix
              ><span class="prefix afterBalance">$</span></template
            >
          </el-statistic>
        </div>
      </div>
      <el-button @click="$emit('addProductOpen')" type="primary"
        >继续添加商品</el-button
      >
    </div>
  </div>
</template>

<script>
export default {
  props: {
    total: {
      type: Number,
      default: 0
    },
    balance: {
      type: Number,
      default: 0
    }
  },
  methods: {
    valueStyle(color) {
      return {
        "font-size": "30px",
        color
      };
    }
  }
};
</script>

<style lang="scss" scoped>
.bottomPanel {
  text-align: right;
}
.bottomBar {
  display: flex;
  justify-content: flex-end;
  margin-top: 10px;
  margin-bottom: 10px;
  .total {
    color: #dea12d;
  }
  .balance {
    color: #444;
  }
  .afterBalance {
    color: #d50a08;
  }
  .title {
    margin-top: 10px;
    margin-right: 20px;
    font-size: 16px;
    font-weight: 600;
    text-align: right;
  }
  .prefix {
    font-size: 30px;
    font-family: Helvetica Neue, Helvetica, PingFang SC, Hiragino Sans GB,
      Microsoft YaHei, Arial, sans-serif;
  }
}
</style>
