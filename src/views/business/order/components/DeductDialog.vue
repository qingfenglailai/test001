<template>
  <div class="checkDialog">
    <el-dialog
      title="退费"
      width="450px"
      top="30vh"
      :visible.sync="dialogVisible"
      :before-close="handleClose"
    >
      <el-form :model="formDate" ref="queryForm" label-width="100px">
        <el-form-item label="商户名:" prop="merchantName">
          <div class="itemValue">
            {{ formDate.merchantName }}
          </div>
        </el-form-item>
        <!-- <el-form-item label="商户余额:" prop="balance">
          <div class="itemValue balance">${{ formDate.balance }}</div>
        </el-form-item> -->
        <el-form-item label="订单编号:" prop="orderId">
          <div class="itemValue">
            {{ orderId }}
          </div>
        </el-form-item>
        <el-form-item label="退款金额:" prop="amount">
          <div class="vCode">
            <el-input style="width:160px" v-model="formDate.amount" />
            <!-- <div class="text">扣除后剩余 <span>${{ remain }}</span> 待收</div> -->
          </div>
        </el-form-item>
        <el-form-item label="验证码:" prop="vCode">
          <div class="vCode">
            <el-input style="width:160px" v-model="formDate.vCode" />
            <span @click="createCode">
              <SIdentify :identifyCode="code"></SIdentify>
            </span>
          </div>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="dialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="submitForm">确认</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import SIdentify from "@/components/SIdentify";
import { payOrder } from "@/api/product/orderproduct.js";
import { getMerchantDetail } from "@/api/business/merchant.js";

export default {
  components: {
    SIdentify
  },
  computed: {
    // remain() {
    //   return (
    //     (this.unpaidBalance * 10000 - this.formDate.amount * 10000) / 10000
    //   );
    // }
  },
  data() {
    return {
      dialogVisible: false,
      code: "",
      orderId: "",
      unpaidBalance: "",
      formDate: {
        merchantName: "",
        merchantId: "",
        balance: "9999",
        amount: "0",
        vCode: ""
      }
    };
  },
  created() {
    this.createCode();
  },
  methods: {
    createCode() {
      let text = "";
      let possible = "0123456789";
      // 设置验证码长度，
      for (let i = 0; i < 4; i++) {
        text += possible.charAt(Math.floor(Math.random() * possible.length));
      }
      this.code = text;
    },
    handleClose() {
      this.orderId = "";
      this.id = "";
      this.dialogVisible = false;
    },
    async open(row) {
      console.log(row);
      console.log(row.unpaidBalance);
      const { id, orderNo, merchantId, merchantName, unpaidBalance } = row;
      this.id = id;
      this.formDate.merchantName = merchantName;
      this.unpaidBalance = unpaidBalance;
      this.formDate.amount = unpaidBalance;
      const { data } = await getMerchantDetail(merchantId);
      const { balance } = data;
      this.formDate.balance = balance;
      this.orderId = orderNo;
      this.dialogVisible = true;
    },
    async submitForm() {
      // try {
      if (this.orderId) {
        await payOrder({
          amount: Number(this.formDate.amount),
          id: this.id
        });
        this.$message.success("提交成功");
      }
      this.dialogVisible = false;
      this.$emit("init");
      // } catch (error) {
      //   this.$message.error("提交失败");
      // }
    }
  }
};
</script>

<style lang="scss" scoped>
.vCode {
  display: flex;
  justify-content: space-between;
}
.text {
  // line-height: 36px;
  font-size: 14px;
  color: #666;
   margin-top: 5px;
  margin-left: 8px;
  span{
    font-size: 18px;
  }
}
.itemValue {
  font-size: 18px;
  //   font-weight: 700;
  color: #333;
}
.balance {
  font-weight: 700;
}
</style>
