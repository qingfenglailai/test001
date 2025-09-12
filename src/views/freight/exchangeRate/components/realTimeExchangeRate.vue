<template>
    <div class="app-container">
        <!-- form -->
        <el-form :model="queryParams" ref="queryForm" :inline="true" label-width="100px">
            <el-form-item label="目标币种种类(code)" prop="currencyCode" label-width="140px">
                <el-input
                v-model="queryParams.currencyCode"
                placeholder="请输入"
                clearable
                size="small"
                class="inpsele-search-width"
                @keyup.enter.native="handleQuery(queryParams.currencyCode)"
                />
            </el-form-item>
            <el-form-item label="更新时间">
                <div class="display-flex" style="margin-left: 3px;">
                <el-date-picker
                    v-model="queryParams.updateTimeStart" class="rangedata-time-inputwidth"
                    size="small" placeholder="开始时间"
                    value-format="yyyy-MM-dd HH:mm:ss"
                    type="datetime"
                ></el-date-picker>
                <span style="box-sizing: border-box;margin: 0 6px;">-</span>
                <el-date-picker
                    v-model="queryParams.updateTimeEnd" class="rangedata-time-inputwidth"
                    size="small" placeholder="结束时间"
                    value-format="yyyy-MM-dd HH:mm:ss"
                    type="datetime"
                ></el-date-picker>
                </div>
            </el-form-item>
            <el-form-item>
                <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
                <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
            </el-form-item>
        </el-form>
        <!-- table -->
        <el-table v-loading="loading" :data="tableData"
           :max-height="660"
          ref="mainTableRef">
            <el-table-column label="货币种类" align="center" prop="currencyNameExpr" show-overflow-tooltip  />
            <el-table-column label="货币种类(code)" align="center" prop="currencyCodeExpr" :show-overflow-tooltip="true" />
            <el-table-column label="谷歌实时汇率" align="center" prop="exchangeRate" :show-overflow-tooltip="true" />
            <el-table-column label="汇率时间" align="center" prop="rateUpdateTime" :show-overflow-tooltip="true" />
            <el-table-column label="更新时间" align="center" prop="gmtModifiedStr" :show-overflow-tooltip="true" />
        </el-table>
        <pagination
            v-show="total>0"
            :total="total"
            :pageSizes="[30,50,100]"
            :page.sync="queryParams.current"
            :limit.sync="queryParams.size"
            @pagination="getList"
        />
    </div>
</template>

<script>
import { realTimeExchangeRateApi } from "@/api/freight/exchangeRate.js";
export default {
  name: 'realTimeExchangeRate',
  data() {
    return {
        total: 0,
        tableData: [],
        loading: false,
        tableHeight: 660,
        queryParams: {
            current: 1,
            size: 30,
            currencyCode: '',
            updateTimeStart: '',
            updateTimeEnd: ''
        },
        cloneQueryParams: {},
    }
  },
  mounted() {
    this.handleQuery();
    this.cloneQueryParams = this._.cloneDeep(this.queryParams);
  },
  methods: {
    getList(){
        const params = {...this.queryParams};
        for( const key in params) {
            if(params[key] === '') delete params[key];
        }
        realTimeExchangeRateApi(params).then(res=>{
            this.tableData = res.data.records;
            this.total = Number(res.data.total);
        })
    },
    handleQuery(){
        this.queryParams.current = 1;
        this.getList();
    },
    resetQuery() {
      this.queryParams = this._.cloneDeep(this.cloneQueryParams);
      this.handleQuery();
    }

  }
}
</script>
<style scoped lang="scss">

</style>