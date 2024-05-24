<template>
  <div class="checkDialog">
    <el-dialog
      append-to-body
      :title="title"
      width="450px"
      top="30vh"
      :visible.sync="dialogVisible"
      :before-close="handleClose"
      :close-on-click-modal="false"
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

        <el-form-item label="国家：" prop="countryCode">
          <el-select
            style="width: 220px"
            v-model="formDate.countryCode"
            placeholder="请选择国家"
            size="small"
            :disabled="isEdit"
            clearable
            filterable
          >
            <el-option
              v-for="item in countryList"
              :key="item.countryCode"
              :label="item.countryCode"
              :value="item.countryCode"
            >
              <span style="float: right; color: #8492a6; font-size: 13px">{{
                item.countryNameCN
              }}</span>
              <span style="float: left">{{ item.countryCode }}</span>
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="毛利率:" prop="profitRate">
          <el-input
            style="width: 220px"
            v-model="formDate.profitRate"
            placeholder="请输入毛利率"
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
import { profitSave } from "@/api/freight/profit.js";
import MerchantDialog from "@/views/business/order/MerchantDialog";
import ProductDialog from "./ProductDialog.vue";

export default {
  props: ["countryList"],
  components: {
    MerchantDialog,
    ProductDialog
  },
  data() {
    return {
      title: "",
      isShowM: false,
      isEdit: false,
      dialogVisible: false,
      formDate: {
        merchantId: "",
        merchantName: "",
        mchEcSkuRltId: "",
        productSku: "",
        countryCode: "",
        profitRate: ""
      },
      editRules: {
        // merchantName: [
        //   { required: true, message: "商户不能为空", trigger: "change" }
        // ],
        productSku: [
          { required: true, message: "sku不能为空", trigger: "change" }
        ],
        countryCode: [
          { required: true, message: "国家不能为空", trigger: "change" }
        ],
        profitRate: [
          { required: true, message: "毛利率不能为空", trigger: "blur" }
        ]
      },

      statusList: [
        { label: "活跃", value: "1" },
        { label: "不活跃", value: "0" }
      ]
    };
  },

  methods: {
    addProductOpen() {
      // if (this.formDate.merchantId) {
        this.$refs.ProductDialog.open();
      // } else {
      //   this.$message.info("请先选择商户");
      // }
    },
    receiveFromProductDialog(query) {
      this.formDate.mchEcSkuRltId = query.id;
      this.formDate.productSku = query.productSku;
      // console.log(this.formDate, query);
      this.$refs.editForm.clearValidate();
    },
    receiveFromMerchantDialog(query) {
      // console.log('query', query)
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
        merchantId: "",
        merchantName: "",
        mchEcSkuRltId: "",
        productSku: "",
        countryCode: "",
        profitRate: ""
      };
      this.$nextTick(() => {
        this.$refs.editForm.clearValidate();
      });
    },
    open(row) {
      // console.log(row);
      this.reset();
      this.dialogVisible = true;

      if (row) {
        this.isEdit = true;
        this.title = "编辑sku运费毛利率";
        // console.log(row);
        const {
          mchEcSkuRltId,
          profit,
          merchantId,
          merchantName,
          productSku,
          countryCode
        } = row;
        this.formDate.mchEcSkuRltId = mchEcSkuRltId;
        this.formDate.merchantId = merchantId;
        this.formDate.productSku = productSku;
        this.formDate.merchantName = merchantName;
        this.formDate.countryCode = countryCode;
        this.formDate.profitRate = profit;
      } else {
        this.isEdit = false;
        this.title = "新增sku运费毛利率";
      }
    },
    async submitForm() {
      const { countryCode, mchEcSkuRltId, profitRate } = this.formDate;
      try {
        await this.$refs.editForm.validate();
        await profitSave({
          countryCode,
          mchEcSkuRltId: mchEcSkuRltId,
          profitRate: profitRate
        });
        if (this.isEdit) {
          this.$message.success("编辑成功");
        } else {
          this.$message.success("添加成功");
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
