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
        :rules="editRules"
        :model="formDate"
        ref="editForm"
        label-width="150px"
      >
        <el-form-item style="width:350px" label="商户:" prop="merchantName">
          {{ formDate.merchantName }}
        </el-form-item>
        <el-form-item label="易仓产品sku:" prop="ecPrdSku">
          {{ formDate.productSku }}
        </el-form-item>
        <el-form-item label="活跃状态:" prop="isActive">
          <el-select
            style="width:220px"
            v-model="formDate.isActive"
            placeholder="请选择"
          >
            <el-option
              v-for="item in statusList"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            >
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="sku打包费用:" prop="packingCharge">
          <el-input
            style="width:220px"
            v-model="formDate.packingCharge"
            placeholder="请输入sku打包费用"
          />
        </el-form-item>
        <el-form-item label="sku额外打包费用:" prop="packingChargeExtra">
          <el-input
            style="width:220px"
            v-model="formDate.packingChargeExtra"
            placeholder="请输入sku额外打包费用"
          />
        </el-form-item>
        <el-form-item label="申报价格:" prop="productDeclaredValue">
          <el-input
            style="width:220px"
            v-model="formDate.productDeclaredValue"
            placeholder="请输入申报价格"
          />
        </el-form-item>
        <el-form-item label="毛重(kg):" prop="productWeight">
          <el-input
            style="width:220px"
            v-model="formDate.productWeight"
            placeholder="请输入毛重"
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
import { editBind } from "@/api/purchaseOrder/bind.js";
import MerchantDialog from "@/views/business/order/MerchantDialog";

export default {
  components: {
    MerchantDialog
  },
  data() {
    return {
      title: "",
      isShowM: false,
      dialogVisible: false,
      formDate: {
        id: "",
        merchantName: "",
        merchantId: "",
        ecPrdSku: "",
        productDeclaredValue: "",
        productWeight: ""
      },
      editRules: {
        packingCharge: [
          { required: true, message: "打包费用不能为空", trigger: "blur" }
        ],
        productDeclaredValue: [
          { required: true, message: "申报价不能为空", trigger: "blur" }
        ],
        productWeight: [
          { required: true, message: "毛重不能为空", trigger: "blur" }
        ],
        isActive: [
          { required: true, message: "活跃状态不能为空", trigger: "change" }
        ],
        packingChargeExtra: [
          { required: true, message: "额外打包费用不能为空", trigger: "blur" }
        ]
      },

      statusList: [
        { label: "活跃", value: "1" },
        { label: "不活跃", value: "0" }
      ]
    };
  },

  methods: {
    receiveFromMerchantDialog(query) {
      // console.log('query', query)
      this.formDate.merchantId = query.id;
      this.formDate.merchantName = query.name;
      this.$refs.editForm.clearValidate();
    },
    clearMerchant() {
      this.formDate.merchantId = "";
      this.formDate.merchantName = "";
    },
    handleClose() {
      this.dialogVisible = false;
      this.$nextTick(() => {
        this.reset();
        this.$refs.editForm.clearValidate();
      });
    },
    reset() {
      this.formDate = {
        id: "",
        merchantName: "",
        merchantId: "",
        ecPrdSku: "",
        productDeclaredValue: "",
        productWeight: ""
      };
    },
    open(row) {
      this.dialogVisible = true;
      this.title = "编辑绑定关系";
      this.formDate = { ...row };
      if (this.formDate.isActive) {
        this.formDate.isActive = "1";
      } else {
        this.formDate.isActive = "0";
      }
      this.$nextTick(() => {
        this.$refs.editForm.clearValidate();
      });
    },
    async submitForm() {
      const {
        packingCharge,
        packingChargeExtra,
        id,
        isActive,
        productWeight,
        productDeclaredValue
      } = this.formDate;
      try {
        await this.$refs.editForm.validate();
        await editBind({
          packingCharge,
          packingChargeExtra,
          id,
          isActive,
          productWeight,
          productDeclaredValue
        });
        this.$message.success("编辑成功");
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
