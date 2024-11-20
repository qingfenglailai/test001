<template>
  <div class="">
    <el-form
      :model="queryParams"
      ref="queryForm"
      :inline="true"
      label-width="90px"
    >
      <el-form-item label="账单批次号">
        <el-input
          size="mini"
          v-model="queryParams.hhh2"
          placeholder="请输入账单批次号"
          clearable
          @keyup.enter.native="handleQuery"
        ></el-input>
      </el-form-item>
      <el-form-item label="客户" label-width="70px" prop="cusIds">
        <el-select
          v-model="queryParams.cusIds"
          placeholder="请选择客户"
          clearable
          multiple
          filterable
          size="small"
        >
          <el-option
            v-for="item in merchantOptions"
            :key="item.id"
            :label="item.cusCode"
            :value="item.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="账单类型" prop="hhh">
        <el-select
          v-model="queryParams.hhh"
          placeholder="请选择类型"
          multiple
          clearable
          filterable
          size="small"
        >
          <el-option lable="类型1" value="1"></el-option>
          <el-option lable="类型1" value="2"></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="账单时间" prop="hhh">
        <el-date-picker
          v-model="queryParams.hhh1"
          style="width: 180px"
          size="small"
          placeholder="开始时间"
          value-format="yyyy-MM-dd HH:mm:ss"
          type="datetime"
        ></el-date-picker>
        <span style="box-sizing: border-box; margin: 0 6px">-</span>
        <el-date-picker
          v-model="queryParams.hhh1"
          style="width: 180px"
          size="small"
          placeholder="结束时间"
          value-format="yyyy-MM-dd HH:mm:ss"
          type="datetime"
        ></el-date-picker>
      </el-form-item>
      <el-form-item label="对账财务" prop="hhh">
        <el-select
          v-model="queryParams.hhh1"
          placeholder="请选择对账财务"
          multiple
          clearable
          filterable
          size="small"
        >
          <el-option lable="1" value="财务1 "></el-option>
          <el-option lable="2" value="财务2"></el-option>
        </el-select>
      </el-form-item>
      <el-form-item>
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
    <el-table
      v-loading="loading"
      :data="tableData"
      ref="tableRef"
      :height="tableHeight"
    > 
    <el-table-column
        label="客户"
        align="center"
        prop="hhh"
        width="120"
        :show-overflow-tooltip="true"
      />
    </el-table>
  </div>
</template>

<script>
import { listMerchantApi } from "@/api/pub/pubApi";

export default {
  name: "",
  data() {
    return {
      loading: false,
      total: 1,
      queryParams: {
        hhh: '',
        hhh2:'',
        current: 1,
        size: 10,
        cusIds: []
      },
      tableData: [],
      tableHeight: 100,
      merchantOptions: [],
      cloneQueryParams: {},
      multipleSelection: []
    };
  },
  methods: {
    getList() {},
    handleQuery() {
      this.queryParams.current = 1;
      this.getList();
    },
    resetQuery() {
      this.queryParams = this._.cloneDeep(this.cloneQueryParams);
    },
    getMerchantOptions() {
      listMerchantApi().then(res => {
        this.merchantOptions = res.data;
      });
    }
  },
  mounted() {
    this.getMerchantOptions();
    this.cloneQueryParams = this._.cloneDeep(this.queryParams);
    window.onresize = ()=>{
      // this.$nextTick(()=>{
      //   let hnum = this.$refs.queryForm.$el.offsetHeight;
      //   console.log(hnum,'hnum888');
        
      //   this.tableHeight = `calc(100vh - ${323 + hnum}px)`;
      //   this.$refs.tableRef.doLayout();
      // })
    }
  }
};
</script>

<style scoped></style>
