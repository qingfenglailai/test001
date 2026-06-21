<!--账单明细批量修改-->
<template>
  <el-dialog
    :title="modelInfo.title"
    :visible="show"
    :before-close="handleCancel"
    :width="modelInfo.width"
  >
    <el-form
      ref="form"
      :model="formData"
      label-width="88px"
    >
      <el-form-item label="产品费:" prop="productCost">
        <el-input
          placeholder="请输入产品费"
          clearable
          class="no-spinner width100"
          @input="handleInput($event, 'productCost')"
          v-model="formData.productCost"
        ></el-input>
      </el-form-item>
      <el-form-item label="打包费:" prop="packingCost">
        <el-input
          placeholder="请输入打包费"
          class="no-spinner width100"
          clearable
          @input="handleInput($event, 'packingCost')"
          v-model="formData.packingCost"
        ></el-input>
      </el-form-item>
      <el-form-item label="定制费:" prop="customizedCost">
        <el-input
          placeholder="请输入定制费"
          class="no-spinner width100"
          @input="handleInput($event, 'customizedCost')"
          clearable
          v-model="formData.customizedCost"
        ></el-input>
      </el-form-item>
      <el-form-item label="超尺寸费:" prop="overSizeFee">
        <el-input
          placeholder="请输入超尺寸费"
          class="no-spinner width100"
          @input="handleInput($event, 'overSizeFee')"
          clearable
          v-model="formData.overSizeFee"
        ></el-input>
      </el-form-item>
      <el-form-item label="欧盟操作费:" prop="otherFee">
        <el-input
          placeholder="请输入欧盟操作费"
          class="no-spinner width100"
          @input="handleInput($event, 'otherFee')"
          clearable
          v-model="formData.otherFee"
        ></el-input>
      </el-form-item>
      <el-form-item label="税费:" prop="tax">
        <el-input
          placeholder="请输入税费"
          class="no-spinner width100"
          @input="handleInput($event, 'tax')"
          clearable
          v-model="formData.tax"
        ></el-input>
      </el-form-item>

      <el-form-item label="运费利率:" prop="shippingCostProfitRate">
        <el-input
          placeholder="请输入运费利率"
          class="no-spinner width100"
          clearable
          @input="handleInput($event, 'shippingCostProfitRate')"
          v-model="formData.shippingCostProfitRate"
        >
          <template slot="append">%</template>
        </el-input>
      </el-form-item>
      <el-form-item label="计费渠道:" prop="shippingMethodCalc">
        <el-select v-model="formData.shippingMethodCalc" clearable
                   filterable class="width100" placeholder="请选择计费渠道">
          <el-option
            v-for="item in shippingOptions"
            :key="item.id"
            :label="item.smNameCn + '(' + item.smCode + ')'"
            :value="item.smCode"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="操作费:" prop="operateCost">
        <el-input
          placeholder="请输入操作费"
          class="no-spinner width100"
          @input="handleInput($event, 'operateCost')"
          clearable
          v-model="formData.operateCost"
        ></el-input>
      </el-form-item>
      <el-form-item label="续件费:" prop="stepCost">
        <el-input
          placeholder="请输入续件费"
          class="no-spinner width100"
          @input="handleInput($event, 'stepCost')"
          clearable
          v-model="formData.stepCost"
        ></el-input>
      </el-form-item>

      <el-form-item label="附加费:" prop="additionalFee">
        <el-input
          placeholder="请输入附加费"
          class="no-spinner width100"
          @input="handleInput($event, 'additionalFee')"
          clearable
          v-model="formData.additionalFee"
        ></el-input>
      </el-form-item>

      <el-form-item label="汇率:" prop="shippingExchangeRate">
        <template #label>
          <span>汇率</span>
          <el-tooltip
            placement="top"
            content="修改汇率后，会重算税费和运费"
            >
            <i class="el-icon-question" style="cursor: pointer"></i>
          </el-tooltip>
        </template>
        <el-input
          placeholder="请输入汇率"
          class="no-spinner width100"
          clearable
          @input="handleInput($event, 'shippingExchangeRate')"
          v-model="formData.shippingExchangeRate"
        >
          <!-- <template slot="append">%</template> -->
        </el-input>
      </el-form-item>
    </el-form>
    <div slot="footer">
      <el-button  size="mini" @click="handleCancel">取消</el-button>
      <el-button type="primary" size="mini" @click="handleConfirm">确认</el-button>
    </div>
  </el-dialog>
</template>
<script>
import {
  listShippingMethodApi
} from "@/api/pub/pubApi";
import {batchUpdate} from "@/api/billManage/billDetails";
export default {
  name: "batchModify",
  props: {
    show:{
      type: Boolean,
      default: false
    },
    paramsInfo:{
      type: Object,
      default: null,
    }
  },

  data(){
    return {
      modelInfo:{
        title: '批量修改',
        width: '600px'
      },
      shippingOptions:[], // 发货方式list
      formData:{
        productCost: '', //产品费
        packingCost: '', //打包费
        customizedCost: '', //定制费
        overSizeFee: '', //超尺寸费
        euProcessCost: '', //欧盟操作费
        shippingCostProfitRate: '', //运费利率
        shippingMethodCalc: '', // 发货方式
        operateCost: '', //操作费
        stepCost: '', //续件费
        additionalFee: '', //附加费
        shippingExchangeRate: '', // 汇率
        tax: '', // 税费
      },
      rules:{
        productCost: [
          { required: true, message: "请输入产品费", trigger: "blur" },
        ],
        packingCost: [
          { required: true, message: "请输入打包费", trigger: "blur" },
        ],
      }
    }
  },
  watch: {
    show(val) {
      if (val) {
        this.getShipMethodOptions();
        Object.keys(this.formData).forEach(key => {
          this.formData[key] = '';
        })
      }
    },
  },
  methods:{
    // 获取渠道列表
    getShipMethodOptions(){
      listShippingMethodApi().then(res => {
        this.shippingOptions = res.data;
      })
    },
    handleInput(value, keys) {
      // 使用正则表达式检查输入是否为数字或小数点
      const regex = /^[0-9.]*$/;
      if (regex.test(value)) {
        this.formData[keys] = value;
      } else {
        this.formData[keys] = '';
      }
    },
    handleCancel(){
      this.$emit('handleClose', false)
    },
    handleConfirm(){
      if(this.paramsInfo){
        let params = {
          query: this.paramsInfo,
          ...this.formData
        }

        const paramsNews = JSON.parse(JSON.stringify(params));
        if (paramsNews.tax === '' || paramsNews.tax === null || paramsNews.tax === undefined) {
          paramsNews.tax = null;
        } else {
          paramsNews.tax = parseFloat(Number(paramsNews.tax).toFixed(2));
        }
        // 需要转number 类型
        // Object.keys(paramsNews).forEach(key => {
        //   const sty = ['customizedCost', 'packingCost', 'productCost', 'shippingCostProfitRate','tax'];
        //   if(sty.includes(key)){
        //     paramsNews[key] = Number(paramsNews[key]);
        //   }
        // })

        // 改为 - 空字符串传 null，有值才转 Number
        const numericFields = ['customizedCost', 'packingCost', 'productCost', 'shippingCostProfitRate',
                              'operateCost', 'stepCost', 'additionalFee', 'shippingExchangeRate', 'tax',
                              'overSizeFee', 'euProcessCost'];
        Object.keys(paramsNews).forEach(key => {
          if (numericFields.includes(key)) {
            const val = paramsNews[key];
            paramsNews[key] = (val === '' || val === null || val === undefined) ? null : Number(val);
          }
        })
        batchUpdate(paramsNews).then(res=>{
          this.$message.success('修改成功');
          this.$emit('handleClose', true)
        })
        // console.log(params, 'params');

      }
    },
  }
};
</script>

<style
  scoped
  lang="scss">

</style>
