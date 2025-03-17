<!--批量修改报价单列表-->
<template>
  <el-dialog
    :title="title"
    :visible="show"
    append-to-body
    :before-close="handleClose"
    :width="width"
  >
    <el-form
      ref="form"
      :model="formData"
      :rules="rules"
      label-width="100px"
      class="formbox"
      v-loading="saveLoading"
    >
      <el-form-item label="产品费">
        <el-input
          type="number"
          class="no-spinner"
          v-model.number="formData.productFee"
        ></el-input>
      </el-form-item>
      <el-form-item label="产品利润率">
        <el-input
          type="number"
          class="no-spinner"
          v-model.number="formData.productFeeProfitRate"
        >
          <template slot="append">%</template>
        </el-input>
      </el-form-item>
      <el-form-item label="打包费">
        <el-input
          type="number"
          class="no-spinner"
          v-model.number="formData.packingFee"
        ></el-input>
      </el-form-item>
      <el-form-item label="打包方式">
        <el-select
          v-model="formData.packingMethod"
          class="width100"
          clearable
          placeholder="请选择"
        >
          <el-option
            v-for="item in packingMethodOption"
            :key="item.dictValue"
            :label="item.dictLabel"
            :value="item.dictValue"
          >
          </el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="定制费">
        <el-input
          type="number"
          class="no-spinner"
          v-model.number="formData.customizeFee"
        ></el-input>
      </el-form-item>
      <el-form-item label="税费">
        <el-input
          type="number"
          class="no-spinner"
          v-model.number="formData.tax"
        ></el-input>
      </el-form-item>
      <el-form-item label="申报金额">
        <el-input
          type="number"
          class="no-spinner"
          v-model.number="formData.declaredPrice"
        ></el-input>
      </el-form-item>
      <el-form-item label="运费利润率">
        <el-input
          type="number"
          class="no-spinner"
          v-model.number="formData.ratehhhhh"
        >
          <template slot="append">%</template>
        </el-input>
      </el-form-item>
      <el-form-item label="发货方式">
        <el-select
          v-model="formData.shippingChannel"
          class="width100"
          clearable
          placeholder="请选择发货方式"
        >
          <el-option
            v-for="item in shippingChannelOption"
            :key="item.id"
            :label="item.smNameCn + '(' + item.smCode + ')'"
            :value="item.smCode"
          >
          </el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="发货时效">
        <el-input
          type="number"
          class="no-spinner"
          v-model.number="formData.shippingTimeliness"
        >
          <template slot="append">小时（h）</template>
        </el-input>
      </el-form-item>
    </el-form>
    <div slot="footer">
      <el-button type="default" size="mini" @click="handleClose"
        >取消</el-button
      >
      <el-button type="primary" size="mini" @click="handleSave">确认</el-button>
    </div>
  </el-dialog>
</template>
<script>
import { listShippingMethodApi } from "@/api/pub/pubApi";

export default {
  name: "multipleUpdateTable",
  props: {
    show: {
      type: Boolean,
      default: false
    },
    type: {
      type: String,
      default: "add"
    },
    data: Array,
    title: {
      type: String,
      default: "批量修改"
    },
    width: {
      type: String,
      default: "600px"
    }
  },
  data() {
    return {
      saveLoading: false,
      formData: {
        productFee: "", // 产品费
        productFeeProfitRate: "", // 产品利润率
        packingFee: "", // 包装费
        customizeFee: "", // 定制费
        packingMethod: "", // 打包方式
        tax: "", // 税费
        declaredPrice: "", // 申报金额
        ratehhhhh: "", // 运费利润率
        shippingChannel: "", // 发货方式
        shippingTimeliness: "" // 发货时效
      },
      rules: {},
      packingMethodOption: [], // 打包方式option
      shippingChannelOption: [] // 发货方式option
    };
  },
  watch: {
    show(val) {
      if (!val) {
        this.resetModelForm();
      } else {
        this.getPackingMethod(); // 获取打包方式字典
        this.getShipMethodOptions(); // 获取发货方式
      }
    }
  },
  methods: {
    handleSave() {
      this.saveLoading = true;
      this.$emit("save", this.formData);
    },
    handleClose() {
      this.$emit("update:show", false);
      this.resetModelForm();
    },
    resetModelForm() {
      this.saveLoading = false;
      Object.keys(this.formData).forEach(e => {
        this.formData[e] = "";
      });
    },
    // 获取打包方式字典
    getPackingMethod() {
      if (!this.packingMethodOption.length) {
        this.getDicts("packing_method").then(res => {
          this.packingMethodOption = res.data;
        });
      }
    },
    // 获取发货方式列表
    getShipMethodOptions() {
      listShippingMethodApi().then(res => {
        this.shippingChannelOption = res.data;
      });
    }
  }
};
</script>

<style scoped lang="scss">
.formbox {
  width: 90%;
}
</style>
