<template>
  <div class="checkDialog">
    <el-dialog
      append-to-body
      :title="title"
      width="450px"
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
        <!-- <el-form-item style="width: 350px" label="商户:" prop="merchantName">
          <el-input
            style="width: 220px"
            v-model="formDate.merchantName"
            placeholder="请选择商户"
            clearable
            size="small"
            :disabled="isEdit"
            @focus="isShowM = true"
            @clear="clearMerchant"
          />
        </el-form-item> -->
        <el-form-item label="易仓产品sku:" prop="productSku">
          <el-input
            style="width: 220px"
            v-model="formDate.productSku"
            placeholder="请选择产品"
            clearable
            size="small"
            :disabled="isEdit"
            @focus="addProductOpen"
            @clear="clearSkuRltId"
          />
        </el-form-item>

        <el-form-item :label="`${label}:`" prop="billInventory">
          <el-input
            style="width: 220px"
            v-model="formDate.billInventory"
            :placeholder="`请输入${label}`"
          />
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="handleClose">取 消</el-button>
        <el-button type="primary" @click="submitForm">确认</el-button>
      </span>
    </el-dialog>

    <ProductDialog
      :merchantId="formDate.merchantId"
      @addProduct="receiveFromProductDialog"
      ref="ProductDialog"
    ></ProductDialog>

    <merchant-dialog
      :merchantDialogVisible="isShowM"
      v-on:listenMerchantDialog="receiveFromMerchantDialog"
      @closeDialog="isShowM = false"
    />
  </div>
</template>

<script>
import {
  addInventoryBill,
  reduceInventoryBill,
  initInventoryBill
} from "@/api/business/inventory.js";
import MerchantDialog from "@/views/business/order/MerchantDialog";
import ProductDialog from "@/views/freight/profit/ProductDialog.vue";

export default {
  components: {
    MerchantDialog,
    ProductDialog
  },
  data() {
    return {
      type: 1,
      title: "初始化sku库存",
      label: "初始化数量",
      isShowM: false,
      isEdit: false,
      dialogVisible: false,
      formDate: {
        productSku: "",
        billInventory: ""
      },
      editRules: {
        // merchantName: [
        //   { required: true, message: "商户不能为空", trigger: "change" }
        // ],
        productSku: [
          { required: true, message: "sku不能为空", trigger: "change" }
        ],
        billInventory: [
          { required: true, message: "初始化库存数量不能为空", trigger: "blur" }
        ]
      }
    };
  },

  methods: {
    addProductOpen() {
      this.$refs.ProductDialog.open();
    },
    receiveFromProductDialog(query) {
      this.formDate.mchEcSkuRltId = query.id;
      this.formDate.productSku = query.productSku;
      this.$refs.editForm.clearValidate();
    },
    receiveFromMerchantDialog(query) {
      this.formDate.merchantId = query.id;
      this.formDate.merchantName = query.name;
      this.$refs.editForm.clearValidate();
    },
    clearSkuRltId() {
      this.formDate.mchEcSkuRltId = "";
      this.formDate.productSku = "";
    },
    clearMerchant() {
      this.formDate.merchantId = "";
      this.formDate.merchantName = "";
    },
    handleClose() {
      this.reset();
      this.dialogVisible = false;
    },
    reset() {
      this.formDate = {
        billInventory: "",
        productSku: ""
      };
      this.$nextTick(() => {
        this.$refs.editForm.clearValidate();
      });
    },
    open(type) {
      this.reset();
      this.type = type;
      switch (type) {
        case 1:
          this.title = "初始化sku库存";
          this.label = "初始化数量";
          break;
        case 2:
          this.title = "手动增加sku库存";
          this.label = "增加数量";
          break;
        case 3:
          this.title = "手动减扣库存";
          this.label = "减扣数量";
          break;
        default:
          break;
      }
      this.dialogVisible = true;
    },
    async submitForm() {
      const { mchEcSkuRltId, billInventory } = this.formDate;
      try {
        await this.$refs.editForm.validate();
        console.log(mchEcSkuRltId, billInventory);
        switch (this.type) {
          case 1:
            this.title = "初始化sku库存";
            await initInventoryBill({
              mchEcSkuRltId: mchEcSkuRltId,
              billInventory: billInventory
            });
            this.$message.success("初始化成功");

            break;
          case 2:
            await addInventoryBill({
              mchEcSkuRltId: mchEcSkuRltId,
              billInventory: billInventory
            });
            this.$message.success("增加成功");
            break;
          case 3:
            await reduceInventoryBill({
              mchEcSkuRltId: mchEcSkuRltId,
              billInventory: billInventory
            });
            this.$message.success("扣减成功");
            break;
          default:
            break;
        }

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
