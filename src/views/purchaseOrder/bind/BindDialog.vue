<template>
  <div class="checkDialog">
    <el-dialog
      :title="title"
      width="500px"
      top="30vh"
      :visible.sync="dialogVisible"
      :before-close="handleClose"
    >
      <el-form
        :rules="addRules"
        :model="formDate"
        ref="queryForm"
        label-width="110px"
      >
        <el-form-item style="width:400px" label="商户:" prop="merchantName">
          <el-input
            v-model="formDate.merchantName"
            placeholder="请选择商户"
            clearable
            @focus="isShowM = true"
            @clear="clearMerchant"
          />
        </el-form-item>
        <el-form-item label="易仓产品sku:" prop="ecPrdSku">
          <el-input
            style="width:290px"
            v-model="formDate.ecPrdSku"
            placeholder="请输入易仓产品sku"
          />
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="handleClose">取 消</el-button>
        <el-button type="primary" @click="submitForm">确认</el-button>
      </span>
    </el-dialog>

    <merchant-dialog
      :merchantDialogVisible="isShowM"
      v-on:listenMerchantDialog="receiveFromMerchantDialog"
      @closeDialog="isShowM = false"
    />
  </div>
</template>

<script>
import { addBind } from "@/api/purchaseOrder/bind.js";
import MerchantDialog from "@/views/business/order/MerchantDialog";

export default {
  components: {
    MerchantDialog
  },
  data() {
    return {
      title: "新增绑定关系",
      isShowM: false,
      dialogVisible: false,
      formDate: {
        merchantName: "",
        merchantId: "",
        ecPrdSku: ""
      },
      addRules: {
        merchantName: [
          { required: true, message: "商户不能为空", trigger: "blur" }
        ],
        ecPrdSku: [
          { required: true, message: "易仓sku不能为空", trigger: "blur" }
        ]
      },
    };
  },

  methods: {
    receiveFromMerchantDialog(query) {
      // console.log('query', query)
      this.formDate.merchantId = query.id;
      this.formDate.merchantName = query.name;
      this.$refs.queryForm.clearValidate();
    },
    clearMerchant() {
      this.formDate.merchantId = "";
      this.formDate.merchantName = "";
    },
    handleClose() {
      this.dialogVisible = false;
      this.$nextTick(() => {
        this.reset();
        this.$refs.queryForm.clearValidate();
      });
    },
    reset() {
      this.formDate = {
        merchantName: "",
        merchantId: "",
        ecPrdSku: ""
      };
    },
    open(row) {
      this.dialogVisible = true;
      if (row) {
        console.log(row);
      } else {
        this.title = "新增绑定关系";
      }
    },
    async submitForm() {
      const { ecPrdSku, merchantId } = this.formDate;
      try {
        await this.$refs.queryForm.validate();
        await addBind({
          ecPrdSku,
          merchantId
        });
        this.$message.success("新增成功");
        this.handleClose();
        this.$emit("init");
      } catch (error) {
        console.log(error);
      }
    }
  }
};
</script>

<style lang="scss" scoped></style>
