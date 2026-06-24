<template>
  <el-dialog :title="'批量修改报价信息'" :visible="show" append-to-body :before-close="close" width="900px">
    <el-form ref="form" :model="formData" :rules="rules" label-width="100px">
      <el-form-item label="产品费" prop="productCost">
        <el-input v-model.trim="formData.productCost" type="number" size="small" placeholder="请输入产品费"></el-input>
      </el-form-item>
      <el-form-item label="打包费" prop="packingCost">
        <el-input v-model.trim="formData.packingCost"  type="number" size="small" placeholder="请输入打包费"></el-input>
      </el-form-item>
      <el-form-item label="定制费" prop="customizedCost">
        <el-input v-model.trim="formData.customizedCost"  type="number" size="small" placeholder="请输入定制费"></el-input>
      </el-form-item>
      <el-form-item label="超尺寸费" prop="overSizeFee">
        <el-input v-model.trim="formData.overSizeFee"  type="number" size="small" placeholder="请输入超尺寸费"></el-input>
      </el-form-item>
      <el-form-item label="欧盟操作费" prop="otherFee">
        <el-input v-model.trim="formData.otherFee"  type="number" size="small" placeholder="请输入欧盟操作费"></el-input>
      </el-form-item>
      <el-form-item label="税费" prop="tax">
        <el-input v-model.trim="formData.tax" type="number" size="small" placeholder="请输入税费"></el-input>
      </el-form-item>


      <el-form-item label="操作费" prop="operateCost">
        <el-input v-model.trim="formData.operateCost"  type="number" size="small" placeholder="请输入操作费"></el-input>
      </el-form-item>
      <el-form-item label="续件费" prop="stepCost">
        <el-input v-model.trim="formData.stepCost"  type="number" size="small" placeholder="请输入续件费"></el-input>
      </el-form-item>
      <el-form-item label="运费利率" prop="shippingCostProfit">
        <el-input v-model.trim="formData.shippingCostProfit" type="number" size="small" placeholder="请输入运费利率">
          <template slot="append">%</template>
        </el-input>
      </el-form-item>
      <el-form-item label="发货方式" prop="smCode">
          <el-select v-model="formData.smCode" placeholder="请选择发货方式" clearable class="inpsele-search-width" filterable size="small" >
            <el-option
              v-for="item in shipMethodOptions"
              :key="item.smCode"
              :label="item.smNameCn + '(' + item.smCode + ')'"
              :value="item.smCode"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="更新为最新运费模板" prop="chkUpdateTpl" label-width="170px">
          <el-checkbox v-model="formData.chkUpdateTpl">是</el-checkbox>
      </el-form-item>
    </el-form>
    <div slot="footer">
      <el-button type="default" size="mini" @click="close">取消</el-button>
      <el-button type="primary" size="mini" @click="save" :loading="saveLoading">确认</el-button>
    </div>
  </el-dialog>
</template>
<script>
import { systemFixedPriceBatchUpdate } from "@/api/billManage/fixedPrice";
import { listShippingMethodApi } from "@/api/pub/pubApi"
import InputNumber from "@/components/InputNumber";
import _ from "lodash";

export default {
  name: "ChangeFeeBatchDlg",
  components: { InputNumber },
  props: {
    show: Boolean,
    data: Object,
    idList: Array,
    searchCondition: Object,
    type: {
      type: String,
      default: "add"
    }
  },
  data() {
    return {
      shipMethodOptions:[], // 发货方式
      formData: {
        productCost: "",
        packingCost: "",
        customizedCost: "",
        overSizeFee: "", // 超尺寸费
        otherFee: "", // 欧盟操作费
        shippingCostProfit: "",
        smCode: '',
        chkUpdateTpl: false,
        operateCost: '', // 操作费
        stepCost: '', // 续件费
        tax: '', // 税费
      },
      cloneFormData: null,
      rules: {
        // productCost: [
        //   { required: true, message: "请填写金额", trigger: "blur" },
        //   { validator: this.validatePassCostFee, trigger: "change" }
        // ],
        // packingCost: [
        //   { required: true, message: "请填写金额", trigger: "blur" },
        //   { validator: this.validatePassCostFee, trigger: "change" }
        // ],
        // customizedCost: [
        //   { required: true, message: "请填写金额", trigger: "blur" },
        //   { validator: this.validatePassCostFee, trigger: "change" }
        // ],
        // shippingCostProfit: [
        //   { required: true, message: "请填写利率", trigger: "blur" },
        //   { validator: this.validatePassCostFee, trigger: "change" }
        // ]
      },
      saveLoading: false,
      currencyList: [],
      maxHeight: 400
    };
  },
  watch: {
    show(val) {
      if (val) {
        this.$refs['form'].resetFields();
        if (this.type === "edit") {
          this.formData = {
            ...this.formData,
            ...this.data
          };
        }
      } else {
        this.reset();
      }
    }
  },
  created() {
    this.cloneFormData = _.cloneDeep(this.formData);
    this.getShipMethodOptions();
  },
  mounted() { },
  methods: {
    // 获取渠道列表
    getShipMethodOptions(){
        listShippingMethodApi().then(res => {
          this.shipMethodOptions = res.data;
        })
      },
    reset() {
      this.formData = _.cloneDeep(this.cloneFormData);
    },
    validatePassCostFee(rule, value, callback) {
      if (value === "") {
        callback(new Error("请输入金额"));
      } else if (value <= 0) {
        callback(new Error("金额需大于0!"));
      } else {
        callback();
      }
    },

    save() {
      // console.log(this.idList)
      this.$refs["form"].validate(valid => {
        if (!valid) {
          return;
        }
        const {
          id,
          productCost,
          packingCost,
          customizedCost,
          overSizeFee, // 超尺寸费
          otherFee, // 欧盟操作费
          operateCost, // 操作费
          stepCost, // 续件费
          tax, // 税费
          shippingCostProfit,
          smCode,
          chkUpdateTpl
        } = this.formData;
        if(productCost === "" && packingCost === ""
          && customizedCost === "" && overSizeFee === "" && otherFee === "" && operateCost === "" && stepCost === "" && shippingCostProfit === "" && tax === ""
          && smCode === "" && !chkUpdateTpl){
          this.$message.error("请至少输入一项修改信息！");
          return;
        }

        let params = {
          productCost,
          packingCost,
          customizedCost,
          overSizeFee, // 超尺寸费
          otherFee, // 欧盟操作费
          operateCost, // 操作费
          stepCost, // 续件费
          shippingCostProfit,
          ids: this.idList,
          smCode,
          chkUpdateTpl,
          query: this.searchCondition,
          tax: tax !== '' ? parseFloat(Number(tax).toFixed(2)) : '',
        };

        // 发送请求
        this.saveLoading = true;
        systemFixedPriceBatchUpdate(params)
          .then(() => {
            this.$message.success("保存成功！");
            this.close();
            this.$emit("save");
          })
          .finally(() => {
            this.saveLoading = false;
          });
      });
    },
    close() {
      this.$emit("update:show", false);
    }
  }
};
</script>
<style lang="scss" scoped>
.section {
  margin-bottom: 40px;

  &.baseinfo {
    width: 600px;
  }

  .section-title {
    font-size: 16px;
    line-height: 40px;
    font-weight: bold;
    display: flex;
    align-items: center;
    margin-bottom: 15px;

    &::before {
      content: "";
      display: block;
      width: 4px;
      height: 16px;
      background: #409eff;
      border-radius: 1px;
      margin-right: 10px;
      margin-top: -2px;
    }
  }

  .btns-bar {
    margin-bottom: 10px;
  }
}

.product-img {
  width: 110px;
  height: 100px;
}

.flex-wrap {
  display: flex;
  align-items: center;
  gap: 20px;
}

.select {
  width: 100%;
}
::v-deep .inpsele-search-width {
  width: 100%;
}
</style>
