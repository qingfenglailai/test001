<template>
  <div>
    <el-form
      :model="searchParams"
      ref="queryForm"
      class="formbox"
      :inline="true"
      label-width="96px"
    >
      <el-form-item label="客户">
        <el-select
          size="small"
          v-model="searchParams.cusIds"
          filterable
          multiple
          collapse-tags
          clearable
          reserve-keyword
          @change="search"
        >
          <el-option
            :value="item.id"
            :label="item.cusCode"
            v-for="item in customerList"
            :key="item.id"
          ></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="商品信息">
        <el-input
          v-model="searchParams.sku"
          placeholder="回车批量搜索"
          clearable
          size="small"
          @keyup.enter.native="handleMoreSearch(searchParams.sku)"
        ></el-input>
      </el-form-item>
      <el-form-item label="国家" prop="countryCodes">
        <el-select
          ref="countrySelect"
          v-model="searchParams.countryCodes"
          placeholder="请选择国家"
          size="small"
          :filter-method="countryDataFilter"
          clearable
          collapse-tags
          multiple
          filterable
          @change="search"
          @keyup.enter.native="handleKeyEnter"
        >
          <el-option
            v-for="item in bindCountryList"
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
      <el-form-item label="发货方式" prop="shippingMethod">
        <el-select
          v-model="searchParams.shippingMethods"
          placeholder="请选择发货方式"
          clearable
          multiple
          collapse-tags
          filterable
          size="small"
          :filter-method="handleFilterByshippingMethods"
          reserve-keyword
          @change="search"
        >
          <!--            -->
          <div class="width100 contryallbox">
            <el-checkbox v-model="isAllCountry" @change="handleChekAllCountry"
            >全选</el-checkbox
            >
            <el-divider></el-divider>
          </div>
          <el-option
            v-for="item in isAllCountryData"
            :key="item.id"
            :label="item.smNameCn + '(' + item.smCode + ')'"
            :value="item.smCode"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="运费变化" prop="shipFeeChange" v-if="isSeniorFlg">
        <el-select
          v-model="searchParams.shipFeeChange"
          class="width100"
          placeholder="请选择"
          clearable
          size="small"
          @change="search"
        >
          <el-option
            v-for="item in shippingChangeOptions"
            :key="item.dictValue"
            :label="item.dictLabel"
            :value="item.dictValue"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="id" v-if="isSeniorFlg">
        <el-input
          clearable
          v-model="searchParams.id"
          placeholder="回车批量搜索"
          size="small"
          @keyup.enter.native="handleIdMoreSearch(searchParams.id)"
        ></el-input>
      </el-form-item>
      <el-form-item class="custom-form-item" label="运费模板" prop="tplIds" v-if="isSeniorFlg">
        <el-select
          v-model="searchParams.tplIds"
          clearable
          filterable
          multiple
          reserve-keyword
          size="small"
          collapse-tags
          placeholder="请选择模板"
          @change="search"
        >
          <el-option
            v-for="item in importTplList"
            :key="item.id"
            :label="item.name"
            :value="item.id"
          >
          </el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="运费模板期限" v-if="isSeniorFlg">
        <el-select
          size="small"
          v-model="searchParams.tplExpired"
          clearable
          @change="search"
        >
          <el-option
            v-for="item in dtTypeOptions"
            :label="item.label"
            :value="item.value"
            :key="item.value"
          ></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="商品种类" v-if="isSeniorFlg">
        <el-select
          size="small"
          v-model="searchParams.skuTypeCount"
          clearable
          @change="search"
        >
          <el-option
            v-for="item in productTypes"
            :label="item.label"
            :value="item.value"
            :key="item.value"
          ></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="重量" v-if="isSeniorFlg">
        <el-input
          clearable
          v-model="searchParams.weight"
          placeholder="请输入重量"
          size="small"
          @keyup.enter.native="search"
        ></el-input>
      </el-form-item>
      <el-form-item label="邮编" v-if="isSeniorFlg">
        <el-input
          clearable
          v-model="searchParams.zipArea"
          placeholder="请输入邮编"
          size="small"
          @keyup.enter.native="search"
        ></el-input>
      </el-form-item>
      <el-form-item label="来源" v-if="isSeniorFlg">
        <el-select
          v-model="searchParams.source"
          size="small"
          placeholder="请选择"
          clearable
          @change="search"
        >
          <el-option
            v-for="item in sourceSel"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          >
          </el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="Location" prop="type" v-if="isSeniorFlg">
        <el-select
          v-model="searchParams.location"
          class="width100"
          placeholder="请选择"
          clearable
          size="small"
          @change="search"
        >
          <el-option
            v-for="item in locationTypeOptions"
            :key="item.dictValue"
            :label="item.dictLabel"
            :value="item.dictValue"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="利润率区间" v-if="isSeniorFlg">
        <el-input
          size="small"
          clearable
          v-model="searchParams.profitMin"
          placeholder="利润率开始值"
          style="width: 180px"
          @keyup.enter.native="search"
        >
        </el-input>
        <span style="margin: 0 8px">~</span>
        <el-input
          size="small"
          clearable
          v-model="searchParams.profitMax"
          placeholder="利润率截止值"
          style="width: 180px"
          @keyup.enter.native="search"
        >
        </el-input>
        <span style="margin-left: 4px">%</span>
      </el-form-item>
      <el-form-item>
        <el-button
          type="primary"
          icon="el-icon-search"
          size="mini"
          @click="search"
          >搜索</el-button
        >
        <el-button icon="el-icon-refresh" size="mini" @click="reset"
          >重置</el-button
        >
        <el-button type="primary" size="mini" @click="handleToggleSenior">{{
            isSeniorFlg ? "收起高级检索" : "展开高级搜索"
          }}</el-button>
          <!-- <el-tooltip content="运费利润率小于等于5%或者大于50%" effect="dark" placement="top">
            <el-link class="abnormal-profit-rate" @click="searchFilter">异常利润</el-link>
          </el-tooltip> -->
      </el-form-item>
    </el-form>
    <el-dialog
      :title="modelDilogObject.title"
      :visible.sync="modelDilogObject.dialogVisible"
      :width="modelDilogObject.width"
      :before-close="handleModelDilogClose"
    >
      <div class="batchbox-cont">
        <p class="batchbox-cont-p">请输入：</p>
        <el-input
          type="textarea"
          class="width100"
          ref="modelTextAreaRef"
          :autosize="{ minRows: 4, maxRows: 8 }"
          placeholder="请输入内容"
          v-model="modelDilogObject.textareaValue"
        >
        </el-input>
        <p class="batchbox-cont-p1">
          注意：每行一个SKU编码,换行输入或者逗号分隔多个SKU编码
        </p>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button size="small" @click="handleModelSubmit(false)"
          >取 消</el-button
        >
        <el-button size="small" @click="handleModelSubmit(true)" type="primary"
          >确 定</el-button
        >
      </span>
    </el-dialog>
    <el-dialog
      :title="idModelDilogObject.title"
      :visible.sync="idModelDilogObject.dialogVisible"
      :width="idModelDilogObject.width"
      :before-close="handleIdModelDilogClose"
    >
      <div class="batchbox-cont">
        <p class="batchbox-cont-p">请输入：</p>
        <el-input
          type="textarea"
          class="width100"
          ref="idModelTextAreaRef"
          :autosize="{ minRows: 4, maxRows: 8 }"
          placeholder="请输入内容"
          v-model="idModelDilogObject.textareaValue"
        >
        </el-input>
        <p class="batchbox-cont-p1">
          注意：每行一个Id编码,换行输入或者逗号分隔多个Id
        </p>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button size="small" @click="handleIdModelSubmit(false)"
          >取 消</el-button
        >
        <el-button size="small" @click="handleIdModelSubmit(true)" type="primary"
          >确 定</el-button
        >
      </span>
    </el-dialog>
  </div>
</template>
<script>
import _ from "lodash";

import dayjs from "dayjs";
import { listCountry } from "@/api/product/country";
import { listShippingMethodApi } from "@/api/pub/pubApi";
import { shipTplV3GetAll } from "@/api/freight/shippingv3.js";
export default {
  name: "Search",
  data() {
    return {
      isSeniorFlg: false, // 是否展开高级搜索
      isAllCountry: false, // 是否全选国家
      isAllCountryData: [], // 全选国家数据 用于实现下拉的是否全选
      sourceSel: [
        {
          value: "0",
          label: "订单生成"
        },
        {
          value: "1",
          label: "导入"
        },
        {
          value: "2",
          label: "报价单"
        }
      ],
      modelDilogObject: {
        dialogVisible: false,
        width: "30%",
        title: "提示",
        textareaValue: ""
      },
      idModelDilogObject: {
        dialogVisible: false,
        width: "30%",
        title: "提示",
        textareaValue: ""
      },
      searchParams: {
        id: null,
        cusIds: [],
        sku: "",
        countryCodes: [],
        tplExpired: null,
        dtEnd: "",
        dtBegin: "",
        shippingMethods: "",
        source: null,
        profitMin: null,
        profitMax: null,
        zipArea: "",
        overProfit: false,
        shipFeeChange: '',
      },
      shipMethodOptions: [], // 发货方式
      countryList: [],
      bindCountryList: [],
      bindCountryListBase: [],
      costTypeOptions: [
        {
          label: "其他费用",
          value: 0
        },
        {
          label: "样品",
          value: 1
        }
      ],
      rangeDate: [],
      dtTypeOptions: [
        {
          label: "已过期",
          value: 0
        },
        {
          label: "未过期",
          value: 1
        }
      ],
      productTypes: [
        {
          label: "单品",
          value: 0
        },
        {
          label: "组合品",
          value: 1
        }
      ],
      cloneSearchParams: {},
      importTplList: [],
      locationTypeOptions: [], // location
      shippingChangeOptions: [], // shipping
    };
  },
  props: {
    customerList: Array,
  },

  created() {
    this.cloneSearchParams = _.cloneDeep(this.searchParams);
    this.getCountry();
    this.getAllTpl();
    this.getShipMethodOptions();
    this.getDictData()
  },
  methods: {
    handleKeyEnter(event){
      const resultString = event.target.value;
      // 按空格进行分割 并筛除空字符
      const resultArray = resultString.split(' ').filter(item => item.trim() !== '');
      const countryCodeArray = resultArray.map(item => item.toUpperCase()).filter(item => this.bindCountryListBase.some(option => option.countryCode === item));
      // 在加入formData.countryCode 前,先与formData.countryCode 进行比对, 只增加不同的值
      const newCountryCodeArray = countryCodeArray.filter(item => !this.searchParams.countryCodes.includes(item));
      this.searchParams.countryCodes = [...this.searchParams.countryCodes, ...newCountryCodeArray];
      this.search();
    },
    // 发货方式筛选
    handleFilterByshippingMethods(query) {
      if (query !== "") {
        this.isAllCountryData = this.shipMethodOptions.filter(item => {
          return (
            item.smNameCn.toLowerCase().includes(query.toLowerCase()) ||
            item.smCode.toLowerCase().includes(query.toLowerCase())
          );
        });
      } else {
        this.isAllCountryData = this.shipMethodOptions;
      }
    },
    //发货方式国家是否全选
    handleChekAllCountry(val) {
      if (val) {
        this.searchParams.shippingMethods = this.isAllCountryData.map(
          item => item.smCode
        );
      } else {
        this.searchParams.shippingMethods = [];
      }
    },

    handleMoreSearch(val) {
      if (val) {
        this.search();
      } else {
        this.modelDilogObject.dialogVisible = true;
        this.modelDilogObject.textareaValue = "";
        this.$nextTick(() => {
          this.$refs.modelTextAreaRef.focus();
        });
      }
    },
    handleIdMoreSearch(val) {
      if (val) {
        this.search();
      } else {
        this.idModelDilogObject.dialogVisible = true;
        this.idModelDilogObject.textareaValue = "";
        this.$nextTick(() => {
          this.$refs.idModelTextAreaRef.focus();
        });
      }
    },
    // 批量检索弹框关闭
    handleModelDilogClose() {
      this.handleModelSubmit(false);
    },
    handleModelSubmit(flag) {
      if (flag) {
        if (!this.modelDilogObject.textareaValue) {
          this.$message.warning("请输入内容...");
          return;
        }
        let str = this.modelDilogObject.textareaValue.replace(/[，\n]/g, ",");
        this.searchParams.sku = str;
        this.modelDilogObject.dialogVisible = false;
      } else {
        this.modelDilogObject.dialogVisible = false;
        this.modelDilogObject.textareaValue = "";
      }
    },
    handleIdModelDilogClose() {
      this.handleIdModelSubmit(false);
    },
    handleIdModelSubmit(flag) {
      if (flag) {
        if (!this.idModelDilogObject.textareaValue) {
          this.$message.warning("请输入内容...");
          return;
        }
        let str = this.idModelDilogObject.textareaValue.replace(/[，\n]/g, ",");
        this.searchParams.id = str;
        this.idModelDilogObject.dialogVisible = false;
      } else {
        this.idModelDilogObject.dialogVisible = false;
        this.idModelDilogObject.textareaValue = "";
      }
    },
    // 获取渠道列表
    getShipMethodOptions() {
      listShippingMethodApi().then(res => {
        this.shipMethodOptions = res.data;
        this.isAllCountryData = res.data;
      });
    },
    countryDataFilter(val) {
      this.value = val;
      if (val) {
        //val存在
        this.bindCountryList = this.countryList.filter(item => {
          if (
            item.countryNameCN.indexOf(val) > -1 ||
            item.countryCode.toUpperCase().indexOf(val.toUpperCase()) > -1
          ) {
            return true;
          }
        });
      } else {
        //val为空时，还原数组
        this.bindCountryList = this.countryList;
      }
    },
    // 获取国家
    async getCountry() {
      const resp = await listCountry();
      this.countryList = resp.data;
      this.bindCountryList = resp.data;
      this.bindCountryListBase = resp.data;
    },
    async getAllTpl() {
      shipTplV3GetAll().then(response => {
        this.importTplList = response.data;
      });
    },
    dateRangeChange(res) {
      if (!res) {
        this.searchParams.dtEnd = "";
        this.searchParams.dtBegin = "";
        return;
      }
      const [startDate, endDate] = res;

      this.searchParams.dtBegin = dayjs(startDate).format("YYYY-MM-DD");
      this.searchParams.dtEnd = dayjs(endDate).format("YYYY-MM-DD");
    },

    filterSearchParams(searchParams) {
      let result = {};
      Object.keys(searchParams).forEach(key => {
        let value = searchParams[key];
        // 过滤值为空或null的参数
        if (!(value === "" || value === null)) {
          result[key] = value;
        }
      });
      return result;
    },
    search() {
      this.searchParams.overProfit = false;
      this.$emit("search", this.filterSearchParams(this.searchParams));
    },
    searchFilter() {
      this.searchParams.overProfit = true;
      this.$emit("search", this.filterSearchParams(this.searchParams));
    },
    reset() {
      this.searchParams = _.cloneDeep(this.cloneSearchParams);
      this.search();
    },
    // 高级检索按钮展开/收起
    handleToggleSenior() {
      this.isSeniorFlg = !this.isSeniorFlg;
      this.$nextTick(() => {
       this.$emit('searchHeight', this.isSeniorFlg);
      });
    },
    // 获取location字典
    getDictData() {
      this.getDicts("location_type").then(res => {
        this.locationTypeOptions = res.data;
      });
      this.getDicts("shipping_change_type").then(res => {
        this.shippingChangeOptions = res.data;
      });
      
    },
    //国家搜索enter过滤
    // handleEnterSelect() {
    //   if (this.bindCountryList && this.bindCountryList.length > 0) {
    //     const firstCountryCode = this.bindCountryList[0].countryCode;
    //     if (!this.searchParams.countryCodes.includes(firstCountryCode)) {
    //       this.searchParams.countryCodes.push(firstCountryCode);
    //     }
    //     this.search();
    //     // this.$refs.countrySelect.blur();
    //     this.bindCountryList = [...this.countryList];
    //   }
    // }
  }
};
</script>

<style lang="scss" scoped>
.el-form-item__content .el-input-group {
  vertical-align: middle;
}

.el-form-item {
  margin-bottom: 15px;
}

.dt-type {
  margin-right: 8px;
  width: 100px;
}
.contryallbox {
  box-sizing: border-box;
  padding-left: 20px;
  ::v-deep .el-divider {
    margin: 8px 0 !important;
  }
}
</style>
