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
          class="no-spinner"
          clearable
          @input="handleInput($event, 'productFee')"
          v-model="formData.productFee"
        ></el-input>
      </el-form-item>
      <el-form-item label="产品利润率">
        <el-input
          class="no-spinner"
          clearable
          @input="handleInput($event, 'productFeeProfitRate')"
          v-model="formData.productFeeProfitRate"
        >
          <template slot="append">%</template>
        </el-input>
      </el-form-item>

      <el-form-item label="操作费">
        <el-input
          clearable
          @input="handleInput($event, 'operateCost')"
          v-model="formData.operateCost"
        ></el-input>
      </el-form-item>
      <el-form-item label="续件费">
        <el-input
          clearable
          @input="handleInput($event, 'stepCost')"
          v-model="formData.stepCost"
        ></el-input>
      </el-form-item>

      <el-form-item label="打包费">
        <el-input
          class="no-spinner"
          clearable
          @input="handleInput($event, 'packingFee')"
          v-model="formData.packingFee"
        ></el-input>
      </el-form-item>
      <!-- <el-form-item label="打包方式">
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
      </el-form-item> -->
      <el-form-item label="定制费">
        <el-input
          class="no-spinner"
          clearable
          @input="handleInput($event, 'customizeFee')"
          v-model="formData.customizeFee"
        ></el-input>
      </el-form-item>
      <el-form-item label="超尺寸费">
        <el-input
          class="no-spinner"
          clearable
          @input="handleInput($event, 'overSizeFee')"
          v-model="formData.overSizeFee"
        ></el-input>
      </el-form-item>
      <el-form-item label="欧盟操作费">
        <el-input
          class="no-spinner"
          clearable
          @input="handleInput($event, 'euProcessCost')"
          v-model="formData.euProcessCost"
        ></el-input>
      </el-form-item>
      <el-form-item label="税费">
        <el-input
          class="no-spinner"
          clearable
          @input="handleInput($event, 'tax')"
          v-model="formData.tax"
        ></el-input>
      </el-form-item>
      <el-form-item label="汇率">
        <template #label>
            汇率
            <el-tooltip
              content="修改汇率后，会重算运费"
              placement="top"
            >
              <i
                class="el-icon-question"
                style="cursor: pointer"
              ></i>
            </el-tooltip>
        </template>

        <el-input
          class="no-spinner"
          clearable
          @input="handleInput($event, 'shippingExchangeRate')"
          v-model="formData.shippingExchangeRate"
        >
          <!-- <template slot="append">%</template> -->
        </el-input>
      </el-form-item>
      <!-- <el-form-item label="申报金额">
        <el-input
          class="no-spinner"
          clearable
          @input="handleInput($event, 'declaredPrice')"
          v-model="formData.declaredPrice"
        ></el-input>
      </el-form-item> -->
      <el-form-item label="运费利润率">
        <el-input
          class="no-spinner"
          clearable
          @input="handleInput($event, 'shippingFeeProfitRate')"
          v-model="formData.shippingFeeProfitRate"
        >
          <template slot="append">%</template>
        </el-input>
      </el-form-item>
      <el-form-item label="发货方式">
        <el-select
          v-model="formData.shippingChannel"
          class="width100"
          clearable
          filterable
          placeholder="请选择发货方式"
          @change="handleShippingChannel"
          @clear="handleShippingChannelClear"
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
        <!--@input="handleInput($event, 'shippingTimeliness')"-->
        <el-input
          class="no-spinner"
          clearable
          v-model="formData.shippingTimeliness"
        >
          <template slot="append"> workdays</template>
        </el-input>
      </el-form-item>
      <el-form-item label="更新为最新运费模板" label-width="170px">
        <el-checkbox v-model="formData.updateLatestShipTpl">是</el-checkbox>
      </el-form-item>
    </el-form>
    <div slot="footer">
      <el-button type="default" size="mini" @click="handleClose"
        >取消</el-button
      >
      <el-button type="primary" size="mini" :loading="sureLoading"
      :disabled="sureLoading" @click="handleSave">{{sureLoading ?'修改中':'确认'}}</el-button>
    </div>
  </el-dialog>
</template>
<script>
import {listAllDefaultChannel, getShippingTimeliness} from "@/api/business/shippingMethod"
// import { batchUpdate } from "@/api/productsLib/quotation";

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
    },
    sureLoading: {
      type: Boolean,
      default: false
    },
  },
  data() {
    return {
      saveLoading: false,
      formData: {
        productFee: "", // 产品费
        productFeeProfitRate: "", // 产品利润率
        packingFee: "", // 包装费
        customizeFee: "", // 定制费
        overSizeFee: "", // 超尺寸费
        euProcessCost: "", // 欧盟操作费
        // packingMethod: "", // 打包方式
        tax: "", // 税费
        declaredPrice: "", // 申报金额
        shippingFeeProfitRate: "", // 运费利润率
        shippingChannel: "", // 发货方式
        shippingTimeliness: "", // 发货时效
        stepCost: "", // 续件费
        operateCost:"", // 操作费
        updateLatestShipTpl: false, // 是否更新为最新运费模板
        shippingExchangeRate: "", // 汇率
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
      if (this.sureLoading) {
        return;
      }
      let params = { ...this.formData };
      // if(params.shippingTimeliness){
      //   params.shippingTimeliness = params.shippingTimeliness + 'workdays';
      // }
      this.$emit("saveUpdate", params);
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
      listAllDefaultChannel().then(res => {
        this.shippingChannelOption = res.data;
      });
    },
    handleInput(value, keys) {
      const regex = /^[0-9.]*$/;
      if (regex.test(value)) {
        this.formData[keys] = value;
      } else {
        this.formData[keys] = "";
      }
    },
    // 发货方式change
    async handleShippingChannel(val){
      if(val){
        const shipTimes = await getShippingTimeliness({smCode: val});
        if(shipTimes.data && shipTimes.code === 200){
          this.formData.shippingTimeliness = shipTimes.data;
        }
      }
    },
    handleShippingChannelClear(){
      this.formData.shippingTimeliness = "";
    },
  }
};
</script>

<style scoped lang="scss">
.formbox {
  width: 90%;
}
</style>
