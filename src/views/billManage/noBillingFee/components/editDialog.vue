<template>
  <el-dialog
    :title="title"
    :visible="show"
    append-to-body
    :before-close="close"
    v-loading="formLoad"
    :close-on-click-modal="false"
    width="1200px"
  >
    <el-form ref="form" :model="formData" :rules="rules" label-width="100px">
      <div class="section baseinfo">
        <div class="section-title">基础信息</div>
        <div class="section-content">
          <div style="position: relative">
            <el-form-item label="客户" prop="cusId">
              <el-select
                class="select"
                size="small"
                v-model="formData.cusId"
                placeholder="请选择客户"
                filterable
                clearable
                :disabled="isDetail"
                @change="changeCus"
                @clear="handleClearCus"
              >
                <el-option
                  :label="item.cusCode"
                  :value="item.id"
                  v-for="item in customerList"
                  :key="item.id"
                ></el-option>
              </el-select>
            </el-form-item>
            <span
              style="
                position: absolute;
                right: -160px;
                top: 8px;
                color: #e6a23c;
              "
              >无客户请选择yangping</span
            >
          </div>
          <el-form-item
            label="店铺"
            prop="storeId"
            v-show="formData.costType !== 0"
          >
            <el-select
              class="select"
              size="small"
              v-model="formData.storeId"
              placeholder="请选择店铺"
              filterable
              :disabled="isDetail"
              clearable
              @change="changeStore"
            >
              <el-option
                :label="item.codeName"
                :value="item.id"
                v-for="item in storeList"
                :key="item.id"
              ></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="费用类型" prop="costType">
            <el-radio-group v-model="formData.costType" :disabled="isDetail"  @change="handleCostTypeChange">
              <el-radio :label="0">其他费用</el-radio>
              <el-radio :label="1">样品单</el-radio>
              <el-radio :label="2">手工订单</el-radio>
            </el-radio-group>
          </el-form-item>
          <el-form-item
            label="费用名称"
            prop="costName"
            v-show="formData.costType === 0"
          >
            <el-input
              v-model.trim="formData.costName"
              size="small"
              :readonly="isDetail"
              placeholder="请输入英文费用名称"
            ></el-input>
          </el-form-item>
          <el-form-item
            label="数量"
            prop="quantity"
            v-show="formData.costType === 0"
          >
            <el-input
              v-model.trim="formData.quantity"
              size="small"
              :readonly="isDetail"
              placeholder="请填写数量"
            ></el-input>
          </el-form-item>
          <el-form-item
            label="收款金额"
            prop="costFee"
            v-show="formData.costType === 0"
          >
            <div class="flex-wrap">
              <InputNumber
                v-model="formData.costFee"
                size="small"
                placeholder="请输入收款金额"
                :disabled="isDetail ? true : formData.costType !== 0"
              ></InputNumber>
              <el-select
                size="small"
                v-model="formData.costCurrency"
                :disabled="isDetail"
              >
                <el-option
                  v-for="item in currencyList"
                  :value="item"
                  :label="item"
                  :key="item"
                ></el-option>
              </el-select>
            </div>
          </el-form-item>
          <div class="flex-wrap" v-show="formData.costType !== 0">
            <el-col :span="16">
              <el-form-item label="发货仓库" prop="shippingWarehouseId">
                <el-select
                  class="select"
                  size="small"
                  v-model="formData.shippingWarehouseId"
                  placeholder="请选择发货仓库"
                  filterable
                  :disabled="isDetail"
                  clearable
                  @change="changeWarehouse"
                >
                  <el-option
                    :label="item.wmsName"
                    :value="item.wmsId"
                    v-for="item in warehouseList"
                    :key="item.wmsId"
                  ></el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="币种" label-width="40px" prop="costCurrency">
                <el-select
                  size="small"
                  v-model="formData.costCurrency"
                  placeholder="请选择"
                  :disabled="isDetail"
                >
                  <el-option
                    v-for="item in currencyList"
                    :value="item"
                    :label="item"
                    :key="item"
                  ></el-option>
                </el-select>
              </el-form-item>
            </el-col>
          </div>
          <el-form-item
            label="线上单号"
            prop="onlineOrderNumber"
            v-show="formData.costType !== 0"
          >
            <el-input
              v-model.trim="formData.onlineOrderNumber"
              placeholder="请输入线上单号"
              size="small"
              :readonly="isDetail"
              clearable
            ></el-input>
          </el-form-item>
          <el-form-item label="备注" prop="remark">
            <el-input
              v-model="formData.remark"
              placeholder="请输入"
              type="textarea"
              :readonly="isDetail"
              :rows="5"
            ></el-input>
          </el-form-item>
        </div>
      </div>
      <div class="section orderDetail" v-if="formData.costType !== 0">
        <div class="section-title">订单详情</div>
        <div class="section-content">
          <el-form-item label="收货人姓名" prop="fullName">
            <el-input
              v-model.trim="formData.bkdOrderDetailCommand.fullName"
              size="small"
              placeholder="请输入"
              :readonly="isDetail"
              clearable
            ></el-input>
          </el-form-item>
          <div class="flex-wrap">
            <el-col :span="12">
              <el-form-item label="手机" prop="mobilePhone">
                <el-input
                  v-model.trim="formData.bkdOrderDetailCommand.mobilePhone"
                  size="small"
                  :readonly="isDetail"
                  placeholder="请输入"
                  clearable
                ></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="固话" label-width="70px" prop="phone">
                <el-input
                  v-model.trim="formData.bkdOrderDetailCommand.phone"
                  size="small"
                  :readonly="isDetail"
                  placeholder="请输入"
                  clearable
                ></el-input>
              </el-form-item>
            </el-col>
          </div>
          <div class="flex-wrap">
            <el-col :span="12">
              <el-form-item label="邮编" prop="postCode">
                <el-input
                  v-model.trim="formData.bkdOrderDetailCommand.postCode"
                  size="small"
                  :readonly="isDetail"
                  placeholder="请输入"
                  clearable
                ></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item
                label="收货邮箱"
                label-width="70px"
                prop="receiverEmail"
              >
                <el-input
                  v-model.trim="formData.bkdOrderDetailCommand.receiverEmail"
                  size="small"
                  :readonly="isDetail"
                  placeholder="请输入"
                  clearable
                ></el-input>
              </el-form-item>
            </el-col>
          </div>
          <div class="flex-wrap">
            <el-col :span="8">
              <el-form-item label="国家" prop="country">
                <el-select
                  v-model="formData.bkdOrderDetailCommand.country"
                  placeholder="请选择国家"
                  size="small"
                  :disabled="isDetail"
                  :filter-method="countryDataFilter"
                  clearable
                  collapse-tags
                  filterable
                  @change="handleChangeCountry"
                >
                  <el-option
                    v-for="item in bindCountryList"
                    :key="item.countryCode"
                    :label="item.countryCode"
                    :value="item.countryCode"
                  >
                    <span
                      style="float: right; color: #8492a6; font-size: 13px"
                      >{{ item.countryNameCN }}</span
                    >
                    <span style="float: left">{{ item.countryCode }}</span>
                  </el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="6">
              <el-form-item label="省份" label-width="40px" prop="province">
                <el-input
                  v-model.trim="formData.bkdOrderDetailCommand.province"
                  size="small"
                  :readonly="isDetail"
                  placeholder="请输入"
                  clearable
                  @blur="checkVerifyAddress('province')"

                  class="molg-box"
                  :class="{'molg-box-active': visibelFlgs.provinceVisible !== 'null'}"
                >
                  <template #append v-if="visibelFlgs.provinceVisible !== 'null'">
                    <i class="el-icon-loading iconsloading" v-if="visibelFlgs.provinceVisible === 'loading'"></i>
                    <i class="el-icon-success icons1" v-if="visibelFlgs.provinceVisible && visibelFlgs.provinceVisible !== 'loading'"></i>
                    <el-popover
                      v-if="!visibelFlgs.provinceVisible"
                      placement="top-start"
                      title="错误信息"
                      width="200"
                      trigger="hover"
                      >
                      <p class="molg-box-p" v-for="(item, index) in visibelFlgs.provinceErrList" :key="index">{{index + 1}}: {{ item }}</p>
                      <i class="el-icon-warning icons2" slot="reference"></i>
                    </el-popover>
                  </template>
                </el-input>
              </el-form-item>
            </el-col>
            <el-col :span="6">
              <el-form-item label="城市" label-width="40px" prop="city">
                <el-input
                  v-model.trim="formData.bkdOrderDetailCommand.city"
                  size="small"
                  :readonly="isDetail"
                  placeholder="请输入"
                  clearable
                  @blur="checkVerifyAddress('city')"

                  class="molg-box"
                  :class="{'molg-box-active': visibelFlgs.cityVisible !== 'null'}"
                >
                  <template #append v-if="visibelFlgs.cityVisible !== 'null'">
                    <i class="el-icon-loading iconsloading" v-if="visibelFlgs.cityVisible === 'loading'"></i>
                    <i class="el-icon-success icons1" v-if="visibelFlgs.cityVisible && visibelFlgs.cityVisible !== 'loading'"></i>
                    <el-popover
                      v-if="!visibelFlgs.cityVisible"
                      placement="top-start"
                      title="错误信息"
                      width="200"
                      trigger="hover"
                    >
                      <p class="molg-box-p" v-for="(item, index) in visibelFlgs.cityErrList" :key="index">{{index + 1}}: {{ item }}</p>
                      <i class="el-icon-warning icons2" slot="reference"></i>
                    </el-popover>
                  </template>
                </el-input>
              </el-form-item>
            </el-col>
            <el-col :span="6">
              <el-form-item label="区县" label-width="40px" prop="district">
                <el-input
                  v-model.trim="formData.bkdOrderDetailCommand.district"
                  size="small"
                  :readonly="isDetail"
                  placeholder="请输入"
                  clearable
                  @blur="checkVerifyAddress('district')"

                  class="molg-box"
                  :class="{'molg-box-active': visibelFlgs.districtVisible !== 'null'}"
                >
                  <template #append v-if="visibelFlgs.districtVisible !== 'null'">
                    <i class="el-icon-loading iconsloading" v-if="visibelFlgs.districtVisible === 'loading'"></i>
                    <i class="el-icon-success icons1" v-if="visibelFlgs.districtVisible && visibelFlgs.districtVisible !== 'loading'"></i>
                    <el-popover
                      v-if="!visibelFlgs.districtVisible"
                      placement="top-start"
                      title="错误信息"
                      width="200"
                      trigger="hover"
                    >
                      <p class="molg-box-p" v-for="(item, index) in visibelFlgs.districtErrList" :key="index">{{index + 1}}: {{ item }}</p>
                      <i class="el-icon-warning icons2" slot="reference"></i>
                    </el-popover>
                  </template>
                </el-input>
              </el-form-item>
            </el-col>
          </div>
          <el-form-item label="地址" prop="adress">
            <el-input
              v-model.trim="formData.bkdOrderDetailCommand.adress"
              placeholder="请输入"
              type="textarea"
              :readonly="isDetail"
              :rows="3"
              clearable
              @blur="checkVerifyAddress('adress')"
            >
            </el-input>
          </el-form-item>
          <!-- AI 提示-->
          <div class="warnbox-1" v-if="isShowWarning">提示: AI也可能会犯错。请核查重要信息</div>
          <div class="molg-box molg-box-2s" v-if="visibelFlgs.adressVisible !== 'null'">
            <div class="molg-box-success" v-if="visibelFlgs.adressVisible === 'loading'">
              <i class="el-icon-loading iconsloading"></i> AI地址验证中...
            </div>
            <div class="molg-box-success" v-if="visibelFlgs.adressVisible && visibelFlgs.adressVisible !== 'loading'">
              <i class="el-icon-success icons"></i> AI地址验证通过
            </div>
            <div class="molg-box-err" v-if="visibelFlgs.adressVisible === false">
              <i class="el-icon-warning icons"></i>
              <div class="molgbox-err-right">
                <ul class="width100 molgboxerr-right-ul">
                  <li class="width100" v-for="(item, index) in visibelFlgs.adressErrList" :key="index">{{ item }}</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="section" v-if="formData.costType !== 0">
        <div class="section-title">样品明细</div>
        <div class="section-content">
          <div class="btns-bar" v-if="!isDetail">
            <el-button type="primary" size="mini" @click="add" plain
              >添加样品</el-button
            >
          </div>
          <el-table
            :data="formData.detail"
            show-summary
            :summary-method="getSummaries"
          >
            <el-table-column
              label="序号"
              type="index"
              show-overflow-tooltip
              width="50"
            />

            <el-table-column
              label="SKU编码"
              prop="sku"
              align="center"
              min-width="150"
              :show-overflow-tooltip="true"
            >
            <template slot="header">
              <span style="color: #F56C6C; margin-right: 4px">*</span>
              <span>SKU编码</span>
            </template>
              <template slot-scope="{ row }">
                <el-input
                  size="small"
                  :readonly="isDetail"
                  placeholder="请输入"
                  v-model.trim="row.sku"
                ></el-input>
              </template>
            </el-table-column>
            <el-table-column
              label="样品名称"
              prop="demoName"
              align="center"
              min-width="150"
              :show-overflow-tooltip="true"
            >
              <template slot-scope="{ row }">
                <el-input
                  size="small"
                  :readonly="isDetail"
                  placeholder="请输入英文名称"
                  v-model.trim="row.demoName"
                ></el-input>
              </template>
            </el-table-column>
            <el-table-column
              label="数量"
              align="center"
              prop="demoNum"
              min-width="120"
              :show-overflow-tooltip="true"
            >
            <template slot="header">
              <span style="color: #F56C6C; margin-right: 4px">*</span>
              <span>数量</span>
            </template>
              <template slot-scope="{ row }">
                <InputNumber
                  :min="0"
                  :decimalLength="0"
                  :disabled="isDetail"
                  v-model="row.demoNum"
                ></InputNumber>
              </template>
            </el-table-column>
            <el-table-column
              label="单价"
              align="center"
              prop="demoPrice"
              min-width="120"
              :show-overflow-tooltip="true"
            >
              <template slot-scope="{ row }">
                <InputNumber
                  :min="0"
                  v-model="row.demoPrice"
                  :disabled="isDetail"
                ></InputNumber>
              </template>
            </el-table-column>

            <el-table-column
              label="总金额"
              prop="amount"
              align="center"
              min-width="120"
              :show-overflow-tooltip="true"
            >
              <template slot-scope="{ row }">
                {{ (row.demoNum * row.demoPrice).toFixed(2) }}
              </template>
            </el-table-column>
            <el-table-column
              label="总重量"
              prop="sumProductWeight"
              align="center"
              min-width="120"
              :show-overflow-tooltip="true"
            >
              <template slot-scope="{ row }">
                <InputNumber
                  :decimalLength="3"
                  :disabled="isDetail"
                  v-model="row.sumProductWeight"
                ></InputNumber>
              </template>
            </el-table-column>
            <el-table-column
              label="申报金额"
              prop="declaredPrice"
              align="center"
              min-width="120"
              :show-overflow-tooltip="true"
            >
              <template slot-scope="{ row }">
                <el-input
                  size="small"
                  placeholder="请输入"
                  :readonly="isDetail"
                  v-model.trim="row.declaredPrice"
                ></el-input>
              </template>
            </el-table-column>
            <el-table-column
              label="长(cm)"
              prop="length"
              align="center"
              min-width="120"
              :show-overflow-tooltip="true"
            >
              <template slot-scope="{ row }">
                <InputNumber
                  :decimalLength="2"
                  :disabled="isDetail"
                  v-model="row.length"
                ></InputNumber>
              </template>
            </el-table-column>
            <el-table-column
              label="宽(cm)"
              prop="width"
              align="center"
              min-width="120"
              :show-overflow-tooltip="true"
            >
              <template slot-scope="{ row }">
                <InputNumber
                  :decimalLength="2"
                  :disabled="isDetail"
                  v-model="row.width"
                ></InputNumber>
              </template>
            </el-table-column>
            <el-table-column
              label="高(cm)"
              prop="height"
              align="center"
              min-width="120"
              :show-overflow-tooltip="true"
            >
              <template slot-scope="{ row }">
                <InputNumber
                  :decimalLength="2"
                  :disabled="isDetail"
                  v-model="row.height"
                ></InputNumber>
              </template>
            </el-table-column>

            <el-table-column
              fixed="right"
              label="操作"
              align="center"
              width="120px"
              class-name="small-padding fixed-width"
            >
              <template slot-scope="scope">
                <el-button
                  size="mini"
                  type="text"
                  icon="el-icon-delete"
                  :disabled="isDetail"
                  @click="remove(scope.$index)"
                  >删除</el-button
                >
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>
    </el-form>
    <div slot="footer">
      <el-button type="default" size="mini" @click="close">{{
        isDetail ? "关闭" : "取消"
      }}</el-button>
      <el-button
        type="primary"
        size="mini"
        @click="save"
        v-if="!isDetail"
        :loading="saveLoading"
        >确认</el-button
      >
    </div>
  </el-dialog>
</template>
<script>
import { listDistinctCode } from "@/api/system/customer";
import {
  systemBkdUpdate,
  systemBkdAdd,
  getStoreByCustomerIdApi,
  getCurrencyByStoreIdApi,
  getDefaultCurrencyByCusApi,
  systemBkdDetail,
  verifyAddressApi
} from "@/api/billManage/noBillingFee";
import { listCountry } from "@/api/product/country";
import InputNumber from "@/components/InputNumber";
import _ from "lodash";

export default {
  name: "EditDialog",
  components: { InputNumber },
  props: {
    show: Boolean,
    data: Object,
    customerList: Array,
    warehouseList: Array,
    type: {
      type: String,
      default: "add"
    },
    title: {
      type: String,
      default: "新增不开单费用"
    }
  },
  data() {
    return {
      visibelFlgs: {
        provinceVisible: 'null', // 省
        cityVisible: 'null', // 市
        districtVisible: 'null', // 区
        adressVisible: 'null', // 详细地址
        provinceErrList: [],
        cityErrList: [],
        districtErrList: [],
        adressErrList: [],
      },
      formLoad: false,
      formData: {
        costCurrency: "",
        costFee: "",
        costName: "",
        quantity:"",
        costType: 0,
        cusId: "",
        storeId: "",
        shippingWarehouseId: "",
        onlineOrderNumber: "",
        detail: [
          {
            demoName: "",
            demoNum: "",
            demoPrice: "",
            height: "",
            width: "",
            length: "",
            sumProductWeight: "",
            sku: "SAMPLE",
            declaredPrice: ""
          }
        ],
        bkdOrderDetailCommand: {
          adress: "",
          city: "",
          country: "",
          district: "",
          fullName: "",
          mobilePhone: "",
          phone: "",
          postCode: "",
          province: "",
          receiverEmail: ""
        },
        remark: ""
      },
      rules: {
        cusId: [{ required: true, message: "请选择客户", trigger: "change" }],
        // costName: [
        //   { required: true, message: "请填写费用名称", trigger: "blur" },
        //   { max: 100, message: "最大字符限制：100", trigger: "blur" }
        // ],
        // costFee: [
        //   { required: true, message: "请填写金额", trigger: "blur" },

        //   { validator: this.validatePassCostFee, trigger: "change" }
        // ]
        costName: [
          {
            required: true,
            validator: (rule, value, callback) => {
              if (this.formData.costType === 0) {
                if (!value) {
                  callback(new Error("请填写费用名称"));
                } else if (value.length > 100) {
                  callback(new Error("最大字符限制：100"));
                } else {
                  callback();
                }
              } else {
                callback();
              }
            },
            trigger: "blur"
          }
        ],
        quantity: [
          {
            required: true,
            validator: (rule, value, callback) => {
              if (this.formData.costType === 0) {
                if (!value) {
                  callback(new Error("请填写数量"));
                } else if (!Number.isInteger(Number(value)) || Number(value) <= 0) {
                  callback(new Error("请填写整数"));
                } else {
                  callback();
                }
              } else {
                callback();
              }
            },
            trigger: "blur"
          }
        ],
        costFee: [
          {
            required: true,
            validator: (rule, value, callback) => {
              if (this.formData.costType === 0) {
                if (!value && value !== 0) {
                  callback(new Error("请填写金额"));
                } else if (!this.formData.costCurrency) {
                  callback(new Error("请选择币种!"));
                } else {
                  callback();
                }
              } else {
                callback();
              }
            },
            trigger: "change"
          }
        ]
      },
      saveLoading: false,
      currencyList: [],
      maxHeight: 400,
      storeList: [], // 商家对应的店铺列表
      bindCountryList: [], // 过滤国家列表
      countryList: [], // 国家列表
      defaultCurrencyByCustomer: "" // 新增字段，用于保存客户的默认币种
    };
  },
  watch: {
    show: {
      handler(val) {
        if (val) {
          this.formLoad = false;
          this.saveLoading = false;
          if (this.type === "edit" || this.type === "detail") {
            this.getDetailById(this.data);
            this.changeCus(this.data.cusId);
          } else {
            this.reset();
          }
          this.checkClearAddress('isAll');
        }
      },
      deep: true,
      immediate: true
    },
    "formData.bkdOrderDetailCommand.adress":{
      handler(newInfo, oldIndex){
        if(!newInfo){
          this.checkClearAddress('address');
        }
      },
      deep: true,
    },
    "formData.bkdOrderDetailCommand.province":{
      handler(newInfo, oldIndex){
        if(!newInfo){
          this.checkClearAddress('province');
        }
      },
      deep: true,
    },
    "formData.bkdOrderDetailCommand.city":{
      handler(newInfo, oldIndex){
        if(!newInfo){
          this.checkClearAddress('city');
        }
      },
      deep: true,
    },
    "formData.bkdOrderDetailCommand.district":{
      handler(newInfo, oldIndex){
        if(!newInfo){
          this.checkClearAddress('district');
        }
      },
      deep: true,
    },
  },
  computed: {
    isDetail() {
      let flag = false;
      if (this.type === "detail") {
        flag = true;
      }
      return flag;
    },
    // 是否展示AI提示
    isShowWarning(){
      let isflg = false;
      if(this.visibelFlgs.provinceVisible !== 'null' || this.visibelFlgs.cityVisible !== 'null' || this.visibelFlgs.districtVisible !== 'null' || this.visibelFlgs.adressVisible !== 'null'){
        isflg = true;
      }
      if(this.visibelFlgs.provinceVisible === 'null' && this.visibelFlgs.cityVisible === 'null' && this.visibelFlgs.districtVisible === 'null' && this.visibelFlgs.adressVisible === 'null'){
        isflg = false;
      }
      return isflg;
    }
  },
  created() {
    this.listDistinctCode();
    this.getCountry();
  },
  methods: {
    reset() {
      this.$nextTick(() => {
        this.$refs.form.resetFields();
        Object.assign(this.formData, {
          costCurrency: "",
          costFee: "",
          costName: "",
          quantity: "",
          costType: 0,
          cusId: "",
          storeId: "",
          shippingWarehouseId: "",
          onlineOrderNumber: "",
          detail: [
            {
              demoName: "",
              demoNum: "",
              demoPrice: "",
              height: "",
              width: "",
              length: "",
              sumProductWeight: "",
              sku: "SAMPLE",
              declaredPrice: ""
            }
          ],
          bkdOrderDetailCommand: {
            adress: "",
            city: "",
            country: "",
            district: "",
            fullName: "",
            mobilePhone: "",
            phone: "",
            postCode: "",
            province: "",
            receiverEmail: ""
          },
          remark: ""
        });
      });
    },
    // 获取详情
    getDetailById(obj) {
      this.formLoad = true;
      systemBkdDetail(obj.id).then(res => {
        this.formLoad = false;
        if (!res.data.bkdOrderDetailCommand) {
          res.data.bkdOrderDetailCommand = {
            adress: "",
            city: "",
            country: "",
            district: "",
            fullName: "",
            mobilePhone: "",
            phone: "",
            postCode: "",
            province: "",
            receiverEmail: ""
          }
        }
        Object.assign(this.formData, res.data);
      }).catch(err=>{
        this.formLoad = false;
      });
    },
    getSummaries(param) {
      const { columns, data } = param;
      const sums = [];
      let nums = 0;
      let totals = 0;
      let demoPrices = 0;
      let productWeights = 0;
      data.forEach(v => {
        nums += v.demoNum * 1;
        demoPrices += v.demoPrice * 1;
        productWeights += v.sumProductWeight * 1;
        totals += v.demoNum * v.demoPrice;
      });
      sums[0] = "合计";
      sums[3] = nums;
      sums[4] = demoPrices.toFixed(2);
      sums[5] = totals.toFixed(2);
      sums[6] = productWeights.toFixed(3);
      // this.formData.costFee = totals.toFixed(2);
      this.formData.amount = totals.toFixed(2);
      return sums;
    },
    validatePassCostFee(rule, value, callback) {
      if (value === "") {
        callback(new Error("请输入收款金额"));
      } else if (value <= 0) {
        callback(new Error("金额需大于0!"));
      } else if (!this.formData.costCurrency) {
        callback(new Error("请选择币种!"));
      } else {
        callback();
      }
    },
    add() {
      let sku = "SAMPLE";
      const warehouseId = this.formData.shippingWarehouseId;
      if (warehouseId) {
        if ([14563783, 14563803].includes(warehouseId)) {
          sku = "SAMPLE-HZ";
        } else if ([14564094].includes(warehouseId)) {
          sku = "SAMPLE-DG";
        } else {
          sku = "SAMPLE";
        }
      }
      this.formData.detail.push({
        demoName: "",
        demoNum: "",
        demoPrice: "",
        height: "",
        width: "",
        length: "",
        sumProductWeight: "",
        sku: sku
      });
    },
    listDistinctCode() {
      listDistinctCode().then(res => {
        this.currencyList = res.data;
      });
    },
    // 选择客户获取对应的绑定店铺列表,
    changeCus(data) {
      if (!data) {
        return;
      }
      const params = {
        customerId: data
      };
      if([1,2].includes(this.formData.costType)){
        this.storeList = [];
        getStoreByCustomerIdApi(params).then(res => {
          this.formData.storeId = "";
          this.storeList = res.data;
        }).catch(err=>{
          this.storeList = [];
        });
        getDefaultCurrencyByCusApi(params).then(res => {
          this.formData.costCurrency = res.data;
          this.defaultCurrencyByCustomer = res.data;
        });
      }
    },
    // 选择客户清空
    handleClearCus(){
      this.storeList = [];
      this.formData.storeId = "";
    },
    // 选择店铺获取对应的币种
    changeStore(data) {
      const params = {
        storeId: data
      };
      if (!params.storeId) {
        this.formData.costCurrency = this.defaultCurrencyByCustomer;
        return;
      }
      getCurrencyByStoreIdApi(params).then(res => {
        this.formData.costCurrency = res.data;
        if(res.data == ''){
          this.formData.costCurrency = this.defaultCurrencyByCustomer;
        }
      });
    },
    // 切换仓库获取sku默认值
    changeWarehouse(data) {
      let sku = "SAMPLE";
      if ([14563783, 14563803].includes(data)) {
        sku = "SAMPLE-HZ";
      } else if ([14564094].includes(data)) {
        sku = "SAMPLE-DG";
      } else {
        sku = "SAMPLE";
      }
      if (this.formData) {
        this.formData.detail.forEach((item, index) => {
          this.$set(this.formData.detail[index], "sku", sku);
        });
      }
    },
    // 切换费用类型
    handleCostTypeChange(data){
      console.log(data,'切换费用类型');
      this.formData.costType = data;
      this.formData.storeId = '';
        if (data === 1) {
          this.formData.remark = "样品单";
         this.formData.cusId && this.changeCus(this.formData.cusId);
        } else if (data === 2) {
          this.formData.remark = "手工订单";
          this.formData.cusId && this.changeCus(this.formData.cusId);
        } else {
          this.formData.remark = "";
        }
    },
    // 切换发货仓库
    remove(index) {
      if (this.formData.detail.length === 1) {
        this.$message.warning("至少保留一项信息");
        return;
      }
      this.$confirm("是否确认删除该条数据?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      }).then(() => {
        this.formData.detail.splice(index, 1);
      });
    },
    // 获取国家
    async getCountry() {
      const resp = await listCountry();
      this.countryList = resp.data;
      this.bindCountryList = resp.data;
    },
    //国家过滤
    countryDataFilter(val) {
      this.value = val;
      if (val) {
        this.bindCountryList = this.countryList.filter(item => {
          if (
            item.countryNameCN.indexOf(val) > -1 ||
            item.countryCode.toUpperCase().indexOf(val.toUpperCase()) > -1
          ) {
            return true;
          }
        });
      } else {
        this.bindCountryList = this.countryList;
      }
    },
    save() {
      this.$refs["form"].validate(valid => {
        if (!valid) {
          return;
        }
        const {
          id,
          costCurrency,
          costFee,
          costName,
          quantity,
          costType,
          cusId,
          detail,
          remark,
          storeId,
          bkdOrderDetailCommand,
          shippingWarehouseId,
          onlineOrderNumber
        } = this.formData;

        let params = {
          costCurrency,
          costFee,
          costName,
          quantity,
          costType,
          cusId,
          remark,
          storeId,
          shippingWarehouseId,
          onlineOrderNumber
        };
        if (costType !== 0) {
          // 验证detail
          const result = detail.every(v => {
            if (!(v.sku)) {
              this.$message.error("请填写Sku编码");
              return false;
            } else if(!v.demoNum){
              this.$message.error("请填写样品数量");
              return false;
            }
             else if (v.demoNum < 0 || v.demoPrice < 0) {
              this.$message.error("金额或数据不能为负数");
              return false;
            }
            return true;
          });
          if (!result) {
            return;
          }
          params.detail = detail;
          params.bkdOrderDetailCommand = bkdOrderDetailCommand;
        }
        let handler = this.type === "add" ? systemBkdAdd : systemBkdUpdate;
        if (this.type === "edit") {
          params.id = id;
        }
        // 发送请求
        this.saveLoading = true;
        handler(params)
          .then(() => {
            this.formLoad = false;
            this.saveLoading = false;
            this.$message.success("保存成功！");
            this.close();
            this.$emit("save");
          }).catch(err=>{
           this.formLoad = false;
           this.saveLoading = false;
        })
      });
    },
    close() {
      this.formLoad = false;
      this.saveLoading = false;
      this.reset();
      this.$emit("update:show", false);
    },
    // 省份 / 城市. 地址失焦检查真实性
    checkVerifyAddress(keys) {
      if(!this.formData.bkdOrderDetailCommand.country){
        this.$message.warning('请选择国家');
        return
      }
      // 阿联酋(AE) 国家拼接
      let countryObj = this.bindCountryList.find(item => item.countryCode === this.formData.bkdOrderDetailCommand.country);
      let params = {
        "country": `${countryObj.countryNameCN}`,
      };
      if(keys === 'adress'){
        params.hasAddress = true;
        params.address = this.formData.bkdOrderDetailCommand.adress || '';
        // 省市区有值时 需要放入
        if(this.formData.bkdOrderDetailCommand.province){
          params.province = this.formData.bkdOrderDetailCommand.province;
        }
        if(this.formData.bkdOrderDetailCommand.city){
          params.city = this.formData.bkdOrderDetailCommand.city;
        }
        if(this.formData.bkdOrderDetailCommand.district){
          params.district = this.formData.bkdOrderDetailCommand.district;
        }
      }else {
        delete params.hasAddress;
      }
      params[keys] = this.formData.bkdOrderDetailCommand[keys];
      params[keys] && (this.visibelFlgs[`${keys}Visible`] = 'loading');
      params[keys] && verifyAddressApi(params).then(res=>{
        this.visibelFlgs[`${keys}ErrList`] = res.data.data;
        this.visibelFlgs[`${keys}Visible`] = res.data.pass;
      }).catch(err=>{
        this.visibelFlgs[`${keys}Visible`] = false;
      })
    },
    // 省份 城市 地址清空
    checkClearAddress(keys){
      if(keys === 'isAll'){
        Object.assign(this.visibelFlgs,{
          provinceVisible: 'null', // 省
          cityVisible: 'null', // 市
          districtVisible: 'null', // 区
          adressVisible: 'null', // 详细地址
          provinceErrList: [],
          cityErrList: [],
          districtErrList: [],
          adressErrList: [],
        })
        return
      }
      this.visibelFlgs[`${keys}Visible`] = 'null';
      this.visibelFlgs[`${keys}ErrList`] = [];
    },
    // 国家change 检查下属的省市区和地址, 有值的需要开启校验
    handleChangeCountry(val){
      if(val){
        this.checkVerifyAddress('province');
        this.checkVerifyAddress('city');
        this.checkVerifyAddress('district');
        this.checkVerifyAddress('adress');
      }
    },
  },
};
</script>
<style lang="scss" scoped>
.section {
  margin-bottom: 40px;
  &.baseinfo {
    width: 700px;
    margin-top: -20px;
  }
  &.orderDetail {
    width: 900px;
    margin-top: -20px;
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
  gap: 15px;
}
.select {
  width: 100%;
}
.molg-box-active {
  ::v-deep .el-input__inner {
    border-right: none !important;
  }
}
.iconsloading{
  color: #409EFF;
  margin-right: 5px;
}
.molg-box{
  vertical-align: baseline !important;
  .molg-box-p{
    margin: 0 0 8px;
  }
  ::v-deep .el-input-group__append{
    padding: 0 !important;
    border-left: none !important;
  }
  .icons2{
    color: #FF5454;
    margin-right: 5px;
  }
  .icons1{
    color: #48BB64;
    margin-right: 5px;
  }

  .molg-box-success{
    .icons{
      color: #48BB64;
      margin-right: 5px;
    }
  }
  .molg-box-err{
    display: flex;
    .icons{
      margin-top: 3px;
      color: #FF5454;
      margin-right: 5px;
    }
    .molgbox-err-right{
      flex: 1;
    }
    .molgboxerr-right-ul{
      padding: 0;
      margin: 0;
      li{
        list-style: none;
      }
    }
  }
}
.molg-box-2s{
  box-sizing: border-box;
  padding-left: 100px;
}
.warnbox-1{
  font-size: 12px;
  color: #E6A23C;
  box-sizing: border-box;
  padding-left: 100px;
}
</style>
