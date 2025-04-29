<template>
  <el-form
    ref="form"
    class="section"
    :model="formData"
    :rules="rules"
    label-width="100px"
  >
    <div class="section-title">报价信息</div>
    <div class="section-content">
      <el-row :gutter="24">
        <el-col :span="12">
          <el-form-item label="采购属性" prop="purchaseType">
            <el-select v-model="formData.purchaseType" class="select" @change="handleCgPurType">
              <el-option value="O" label="按单采购"></el-option>
              <el-option value="P" label="备货"></el-option>
              <el-option value="S" label="客户自购"></el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="`国内直发打包费(${currency})`" prop="packageFee" label-width="150px">
            <InputNumber
              size="small"
              v-model="formData.packageFee"
            ></InputNumber>
          </el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item :label="`海外仓打包费(${currency})`" prop="packageFee" label-width="150px">
            <InputNumber
              size="small"
              v-model="formData.overseaWarehousePackageFee"
            ></InputNumber>
          </el-form-item>
        </el-col>

        <el-col :span="24">
          <el-form-item :label="`产品费(${currency})`" prop="productFee">
            <InputNumber
              size="small"
              v-model="formData.productFee"
              class="input"
              v-if="formData.purchaseType === 'O'"
            ></InputNumber>

            <div class="list" v-else-if="formData.purchaseType === 'P'">
              <div
                class="item"
                v-for="(item, index) in formData.offerProductFeeRelation"
                :key="index"
              >
                <InputNumber
                  class="money"
                  size="small"
                  placeholder="产品费"
                  v-model="item.productFee"
                >
                  <template slot="append"> {{ currency }} </template>
                </InputNumber>
                <el-select size="small" class="char" :value="0">
                  <el-option :value="0" label="<="></el-option>
                </el-select>
                <InputNumber
                  size="small"
                  placeholder="单次采购量"
                  class="num"
                  :numberType="'integer'"
                  v-model="item.purchaseQuantity"
                ></InputNumber>
                <el-button
                  type="primary"
                  icon="el-icon-plus"
                  circle
                  size="mini"
                  @click="addProductFee"
                  v-if="index === 0"
                ></el-button>
                <el-button
                  type="danger"
                  icon="el-icon-delete"
                  circle
                  size="mini"
                  @click="formData.offerProductFeeRelation.splice(index, 1)"
                  v-else
                ></el-button>
              </div>
            </div>
          </el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item :label="`定制费(${currency})`" prop="customizingFee">
            <InputNumber
              size="small"
              v-model="formData.customizingFee"
              class="input"
            ></InputNumber>
          </el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item label="运费利润">
            <div
              class="flex-wrap"
              v-for="(item, index) in formData.transFeeRate"
              :key="index"
            >
              <InputNumber
                v-model="item.rate"
                placeholder="请输入"
                size="small"
                type="number"
                style="width: 320px"
                :decimalLength="1"
              >
                <div
                  slot="prepend"
                  class="select-country"
                  @click="selectCountry(item, index)"
                >
                  {{ item.country || (index === 0 ? "默认" : "选择国家") }}
                </div>
                <div slot="append">%</div>
              </InputNumber>
              <el-button
                type="primary"
                icon="el-icon-plus"
                circle
                size="mini"
                @click="addTransFeeRate"
                v-if="index === 0"
              ></el-button>
              <el-button
                type="danger"
                icon="el-icon-delete"
                circle
                size="mini"
                @click="formData.transFeeRate.splice(index, 1)"
                v-else
              ></el-button>
            </div>
          </el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item label="可选发货方式">
            <div class="list">
              <div
                class="item"
                v-for="(item, index) in formData.shippingMethodRelation"
                :key="index"
              >
                <el-select
                  class="country-select"
                  v-model="item.toCountry"
                  size="small"
                  filterable clearable
                  multiple
                >
                  <el-option
                    :value="item.countryCode"
                    :label="item.countryNameCN"
                    v-for="(item, index) in countrys"
                    :key="index"
                  ></el-option>
                </el-select>
                <div class="sm-label">发货渠道</div>
                <el-cascader class="sm-select"
                             v-model="item.smCode"
                  placeholder="请选择发货渠道" :props="shippProps"
                  :options="shippingMethodList" clearable
                  filterable></el-cascader>

<!--                <el-select-->
<!--                  class="sm-select"-->
<!--                  v-model="item.smCode"-->
<!--                  filterable-->
<!--                  size="small"-->
<!--                >-->
<!--                  <el-option-->
<!--                    :value="item.spCode"-->
<!--                    :label="item.spName"-->
<!--                    v-for="item in shippingMethodList"-->
<!--                    :key="item.spCode"-->
<!--                  ></el-option>-->
<!--                </el-select>-->
                <el-button
                  type="primary"
                  icon="el-icon-plus"
                  circle
                  size="mini"
                  @click="addShippingMethodRelation"
                  v-if="index === 0"
                ></el-button>
                <el-button
                  type="danger"
                  icon="el-icon-delete"
                  circle
                  size="mini"
                  @click="formData.shippingMethodRelation.splice(index, 1)"
                  v-else
                ></el-button>
              </div>
            </div>
          </el-form-item>
        </el-col>
      </el-row>
    </div>
    <CountryDialog
      :show.sync="countryDialogData.show"
      :data="countryDialogData.data"
      type="radio"
      @save="saveCountry"
    ></CountryDialog>
  </el-form>
</template>
<script>
import CountryDialog from "@/components/CountryDialog/index.vue";
import editMixins from "../editMixins";
import {
  getListByScCode
} from "@/api/business/shippingMethod";
import { listCountry } from "@/api/product/country";
export default {
  name: "QuotationInfo",
  components: { CountryDialog },
  data() {
    return {
      rules: {},
      countryDialogData: {
        show: false,
        data: []
      },
      shippProps:{
        emitPath: false,
        value:'smCode',
        label:'smNameCn',
        children:'shippingMethodDOList'
      },
      shippingMethodList: [],
      countrys: []
    };
  },
  props: {
    currency: {
      type: String,
      default: "USD"
    }
  },
  mixins: [editMixins],
  created() {
    this.listShippingMethod();
    this.listCountry();
  },
  methods: {
    listCountry() {
      listCountry().then(res => {
        this.countrys = res.data;
      });
    },

    // 获取发货渠道列表 并组合为tree
    listShippingMethod() {
      // listShippingMethod().then(res => {
      //   this.shippingMethodList = res.data || [];
      // });
      getListByScCode().then(response => {
        // smCode，cmNameCn
        this.shippingMethodList = response.data || [];
      })


    },


    addShippingMethodRelation() {
      this.formData.shippingMethodRelation.push({
        smCode: "", //发货渠道编码
        toCountry: [] //发货国家
      });
    },
    addTransFeeRate() {
      this.formData.transFeeRate.push({
        country: "", //国家
        rate: "" //利润率
      });
    },
    addProductFee() {
      this.formData.offerProductFeeRelation.push({
        productFee: "",
        purchaseQuantity: ""
      });
    },
    selectCountry(res, index) {
      if (index === 0) {
        this.$message.warning("不可修改默认项");
        return;
      }
      this.currentTransFeeRate = res;
      this.countryDialogData = {
        show: true,
        data: res.country || ""
      };
    },
    saveCountry(res) {
      const countrys = this.formData.transFeeRate.map(v => v.country);
      if (countrys.includes(res.countryNameCN)) {
        return this.$message.error("已选择此国家，请勿重复！");
      }
      this.currentTransFeeRate.country = res.countryNameCN;
      this.currentTransFeeRate.countryCode = res.countryCode;
    },

    handleCgPurType(info){
      // 采购属性为客户自购S时, 清空下产品费
      if(info && info === "S"){
        this.formData.productFee = '';
      }
    },

  }
};
</script>
<style lang="scss" scoped>
.flex-wrap {
  margin-bottom: 10px;
}
.input {
  width: calc(50% - 62px);
}
.select-country {
  cursor: pointer;
}
.list {
  .item {
    width: 100%;
    display: flex;
    align-items: center;
    margin-bottom: 10px;
    &:last-of-type {
      margin-bottom: 0;
    }
    .money {
      flex: 3;
    }
    .char {
      margin: 0 8px;
      flex: 1;
    }
    .num {
      margin-right: 10px;
      flex: 2;
    }
    .sm-label {
      margin: 0 8px 0 20px;

      text-align: right;
    }
    .country-select {
      flex: 2;
    }
    .sm-select {
      flex: 2;
      margin-right: 10px;
    }
  }
}
</style>
