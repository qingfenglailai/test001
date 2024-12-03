<template>
  <div>
    <el-form :model="searchParams" ref="queryForm" :inline="true">
      <el-form-item label="id">
        <el-input v-model="searchParams.id" placeholder="请输入id" size="small"></el-input>
      </el-form-item>
      <el-form-item label="客户">
        <el-select size="small" v-model="searchParams.cusIds" filterable multiple collapse-tags clearable>
          <el-option :value="item.id" :label="item.cusCode" v-for="item in customerList" :key="item.id"></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="SKU编码">
        <el-input v-model="searchParams.sku" placeholder="请输入SKU" size="small"></el-input>
      </el-form-item>
      <el-form-item label="国家" prop="countryCodes">
        <el-select v-model="searchParams.countryCodes" placeholder="请选择国家" size="small" :filter-method="countryDataFilter" clearable collapse-tags multiple filterable>
          <el-option v-for="item in bindCountryList" :key="item.countryCode" :label="item.countryCode"
            :value="item.countryCode">
            <span style="float: right; color: #8492a6; font-size: 13px">{{ item.countryNameCN }}</span>
            <span style="float: left">{{ item.countryCode }}</span>
          </el-option>
        </el-select>
      </el-form-item>
      <el-form-item class="custom-form-item" label="运费模板" prop="tplIds">
        <el-select v-model="searchParams.tplIds" clearable filterable multiple size="small" collapse-tags class="inpsele-search-width" placeholder="请选择模板">
          <el-option v-for="item in importTplList" :key="item.id" :label="item.name" :value="item.id">
          </el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="运费模板期限">
        <el-select size="small" v-model="searchParams.tplExpired" clearable>
          <el-option v-for="item in dtTypeOptions" :label="item.label" :value="item.value"
            :key="item.value"></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="商品种类">
        <el-select size="small" v-model="searchParams.skuTypeCount" clearable>
          <el-option v-for="item in productTypes" :label="item.label" :value="item.value"
            :key="item.value"></el-option>
        </el-select>
      </el-form-item>

      <el-form-item label="发货方式" prop="shippingMethod">
          <el-select v-model="searchParams.shippingMethods" placeholder="请选择发货方式" clearable multiple collapse-tags class="inpsele-search-width" filterable size="small" >
            <el-option
              v-for="item in shipMethodOptions"
              :key="item.id"
              :label="item.smNameCn + '(' + item.smCode + ')'"
              :value="item.smCode"
            />
          </el-select>
        </el-form-item>

      <el-form-item>
        <el-button type="primary" icon="el-icon-search" size="mini" @click="search">搜索</el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="reset">重置</el-button>
      </el-form-item>
    </el-form>
  </div>
</template>
<script>
import _ from "lodash";

import dayjs from "dayjs";
import { listCountry } from "@/api/product/country";
import { listShippingMethodApi } from "@/api/pub/pubApi"
import {
  shipTplV3GetAll
} from "@/api/freight/shippingv3.js";
export default {
  name: "Search",
  data() {
    return {
      searchParams: {
        id:null,
        cusIds: [],
        sku: '',
        countryCodes: [],
        tplExpired: null,
        dtEnd: "",
        dtBegin: "",
        shippingMethods: '',
      },
      shipMethodOptions:[], // 发货方式
      countryList: [],
      bindCountryList: [],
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
    };
  },
  props: {
    customerList: Array
  },
  created() {
    this.cloneSearchParams = _.cloneDeep(this.searchParams);
    this.getCountry();
    this.getAllTpl();
    this.getShipMethodOptions();
  },
  methods: {
    // 获取渠道列表
    getShipMethodOptions(){
        listShippingMethodApi().then(res => {
          this.shipMethodOptions = res.data;
        })
      },
    countryDataFilter(val) {
        this.value = val;
        if (val) { //val存在
          this.bindCountryList = this.countryList.filter((item) => {
            if (item.countryNameCN.indexOf(val)> -1 || item.countryCode.toUpperCase().indexOf(val.toUpperCase())>-1) {
              return true
            }
          })
        } else { //val为空时，还原数组
          this.bindCountryList = this.countryList;
        }
      },
    // 获取国家
    async getCountry() {
      const resp = await listCountry();
      this.countryList = resp.data;
      this.bindCountryList = resp.data;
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
      this.$emit("search", this.filterSearchParams(this.searchParams));
    },
    reset() {
      this.searchParams = _.cloneDeep(this.cloneSearchParams);
      this.search();
    }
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
</style>
