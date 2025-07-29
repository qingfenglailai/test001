<template>
  <div class="app-container">
    <div class="registbox">
      <div class="registbox-6">
        <el-calendar v-model="caleOpDate" v-show="isTransLR">
          <template slot="dateCell" slot-scope="{ data }">
            <p class="calendar-day" @click="handleDateSelect(data)">
              <span :class="data.isSelected ? 'is-selected' : ''">{{
                parseInt(data.day.split("-")[2], 10)
              }}</span>
            </p>
          </template>
        </el-calendar>
        <div class="trapezoid-icon trsbox-btn" @click="handleChangeLR">
          <i
            class="trs-icon"
            :class="isTransLR ? 'el-icon-arrow-left' : 'el-icon-arrow-right'"
          ></i>
        </div>
      </div>
      <div class="registbox-18">
        <el-form
          :model="queryParams"
          ref="queryFormRef"
          :inline="true"
          class="formbox-sty"
          label-width="75px"
        >
          <el-form-item label="客户" prop="cusCode">
            <el-select
              v-model="queryParams.cusCode"
              placeholder="请选择客户"
              clearable
              style="width: 200px"
              multiple
              collapse-tags
              filterable
              reserve-keyword
              size="small"
              @change="changeCus"
            >
              <el-option
                v-for="item in merchantOptions"
                :key="item.id"
                :label="item.cusCode"
                :value="item.id"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="店铺" prop="dp">
            <el-select
              v-model="queryParams.dp"
              placeholder="请选择店铺"
              clearable
              style="width: 200px"
              multiple
              collapse-tags
              filterable
              reserve-keyword
              size="small"
              @change="handleQuery"
            >
              <el-option
                v-for="item in storeOptions"
                :key="item.id"
                :label="item.codeName"
                :value="item.id"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="财务">
            <el-select
              size="small"
              style="width: 200px"
              v-model="queryParams.cw"
              clearable
              filterable
              reserve-keyword
              collapse-tags
              multiple
              placeholder="请选择"
              @change="handleQuery"
            >
              <el-option
                v-for="(item, index) in cwListOption"
                :key="index"
                :value="item.userId"
                :label="item.nickName"
              ></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="有无提示">
            <el-select
              size="small"
              style="width: 150px"
              v-model="queryParams.ywts"
              clearable
              placeholder="请选择"
              @change="handleQuery"
            >
              <el-option :value="true" label="有提示信息"></el-option>
              <el-option :value="false" label="无提示信息"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="账单状态">
            <el-select
              size="small"
              style="width: 150px"
              v-model="queryParams.zdzt"
              clearable
              placeholder="请选择"
              @change="handleQuery"
            >
              <el-option :value="true" label="已确认"></el-option>
              <el-option :value="false" label="未确认"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="期末金额">
            <el-input
              size="small"
              v-model="queryParams.qmye1"
              style="width: 100px"
            ></el-input>
            至
            <el-input
              size="small"
              v-model="queryParams.qmye2"
              style="width: 100px"
            ></el-input>
          </el-form-item>
          <el-form-item label="账单时间" prop="">
            <div class="display-flex" style="margin-left: 3px">
              <el-date-picker
                v-model="queryParams.zdsj1"
                style="width: 180px"
                size="small"
                placeholder="开始时间"
                value-format="yyyy-MM-dd"
                type="date"
              ></el-date-picker>
              <span style="box-sizing: border-box; margin: 0 6px">-</span>
              <el-date-picker
                v-model="queryParams.zdsj2"
                style="width: 180px"
                size="small"
                placeholder="结束时间"
                value-format="yyyy-MM-dd"
                type="date"
                @change="handleQuery"
              ></el-date-picker>
            </div>
          </el-form-item>
          <el-form-item style="margin-right: 0">
            <el-button
              type="primary"
              icon="el-icon-search"
              size="mini"
              @click="handleQuery"
              >搜索</el-button
            >
            <el-button icon="el-icon-refresh" size="mini" @click="resetQuery"
              >重置</el-button
            >
          </el-form-item>
        </el-form>
        <div style="margin-top: 20px;">
          <el-button  size="mini" type="primary" >新增</el-button>
          <el-button  size="mini" type="primary" >导出</el-button>
          <el-button  size="mini" type="primary" >添加Balnce</el-button>
          <el-button  size="mini" type="primary" >生成美元</el-button>
          <el-button  size="mini" type="primary" >确认账单</el-button>
          <el-button  size="mini" type="primary" >取消确认</el-button>
          <el-button  size="mini" type="primary" plain>CNY</el-button>
          <el-button  size="mini" type="primary" plain>USD</el-button>
          <el-button  size="mini" type="primary" plain>原币</el-button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { listMerchantApi, listStoreApi } from "@/api/pub/pubApi";
import { listByCustomerIds } from "@/api/business/store"; // 客户获取店铺
import { listUser } from "@/api/system/user";
import moment from "moment";
export default {
  name: "Performance",
  props: {},
  data() {
    return {
      isTransLR: true, // 是否日历伸缩
      caleOpDate: new Date(),
      isSeniorFlg: false, // 是否展开高级搜索
      total: 0,
      pageSizes: [100, 200, 300],
      loading: false,
      queryParams: {
        rl: moment(new Date().getTime()).format("YYYY-MM-DD"),
        current: 1,
        size: 100,
        cusCode: "",
        cw: "",
        dp: "",
        ywts: "",
        zdzt: "",
        zdsj1: "",
        zdsj2: "",
        qmye1: "",
        qmye2: ""
      },
      cloneQueryParams: {},
      merchantOptions: [], // 商户option
      storeOptions: [], // 店铺option
      cwListOption: [] // 财务option
    };
  },
  mounted() {
    this.handleCureChange();
    this.getMerchantOptions();
    this.getDictOptionData();
    this.getStoreOptions();
    this.cloneQueryParams = this._.cloneDeep(this.queryParams);
  },
  methods: {
    // 查询
    handleQuery() {},
    // 重置
    resetQuery() {
      this.queryParams = this._.cloneDeep(this.cloneQueryParams);
      this.handleQuery();
    },
    // 日历左右伸缩
    handleChangeLR() {
      this.isTransLR = !this.isTransLR;
      let doms = document.getElementsByClassName("registbox-6");
      let doms2 = document.getElementsByClassName("registbox-18");
      switch (this.isTransLR) {
        case true:
          doms[0].style.width = "308px";
          doms2[0].style.width = "calc(100% - 308px)";
          break;
        case false: // 收缩
          doms[0].style.width = "0px";
          doms2[0].style.width = "100%";
          break;
        default:
          return;
      }
    },
    // 日历-日期选择
    handleCureChange() {
      let _this = this;
      this.$nextTick(() => {
        // 点击上个月
        // 点击今天
        let currBtn = document.querySelector(
          ".el-calendar__button-group .el-button-group>button:nth-child(2)"
        );
        currBtn.addEventListener("click", () => {
          _this.caleOpDate = new Date();
          this.queryParams.rl = _this.parseTime(
            _this.caleOpDate,
            "{y}-{m}-{d}"
          );
          this.handleQuery();
        });
        // 点击下个月
      });
    },
    handleDateSelect(day) {
      this.queryParams.rl = day.day;
      this.handleQuery();
    },
    // 获取商户列表
    getMerchantOptions() {
      listMerchantApi().then(res => {
        this.merchantOptions = res.data;
      });
    },
    // 获取字典信息
    getDictOptionData() {
      listUser({}).then(res => {
        this.cwListOption = res.rows || []; // 财务
      });
    },
    // 获取店铺列表
    getStoreOptions() {
      listStoreApi().then(res => {
        this.storeOptions = res.data;
      });
    },
    changeCus(data) {
      this.queryParams.dp = "";
      //   listByCustomerIds({ cusIds: data }).then(res => {
      //     this.storeOptions = res.data || [];
      //   });
      this.handleQuery();
    }
  }
};
</script>

<style lang="scss" scoped>
.calendar-day {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100%;
  margin: 0 auto;
}
.is-selected {
  color: #fff;
  display: inline-block;
  width: 20px;
  height: 20px;
  border-radius: 100%;
  background-color: #1989fa;
  text-align: center;
  line-height: 20px;
  transition: background-color 0.7s ease;
}
.calendarDiv {
  transition: width 0.3s ease;
}
.registbox {
  width: 100%;
  display: flex;
  justify-content: space-between;
  .registbox-6 {
    position: relative;
    width: 308px;
    ::v-deep .el-calendar__title {
      font-size: 14px !important;
    }
    ::v-deep .el-calendar-table .el-calendar-day {
      height: 40px !important;
    }
  }
  .registbox-18 {
    width: calc(100% - 308px);
  }
}
</style>
