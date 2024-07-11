<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" :inline="true" label-width="88px">
      <el-form-item label="客户" prop="test1">
        <el-input
          v-model="queryParams.test1"
          placeholder="请输入"
          clearable
          size="small"
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="平台交易号" prop="test8" >
        <el-input
          v-model="queryParams.test8"
          placeholder="请输入"
          clearable
          size="small"
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="店铺" prop="test3">
        <el-select v-model="queryParams.test3" placeholder="店铺" clearable size="small">
          <el-option
            v-for="item in storeOptions"
            :key="item.value"
            :label="item.label"
            :value="item.label"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="售后类型" prop="test2">
        <el-select v-model="queryParams.test2" placeholder="售后类型" clearable size="small">
          <el-option
            v-for="item in typeOptions"
            :key="item.value"
            :label="item.label"
            :value="item.label"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="审核备注" prop="test5">
        <el-input v-model="queryParams.test5" placeholder="请输入" clearable size="small" @keyup.enter.native="handleQuery"/>
      </el-form-item>
      <el-form-item label="售后原因" prop="test6">
        <el-select v-model="queryParams.test6" placeholder="售后类型" clearable size="small">
          <el-option
            v-for="item in typeOptions"
            :key="item.value"
            :label="item.label"
            :value="item.label"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="责任部门" prop="test7">
        <el-select v-model="queryParams.test7" placeholder="售后类型" clearable size="small">
          <el-option
            v-for="item in typeOptions"
            :key="item.value"
            :label="item.label"
            :value="item.label"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="登记时间">
        <el-date-picker
          v-model="dateRange1"
          size="small"
          style="width: 240px"
          value-format="yyyy-MM-dd"
          type="daterange"
          range-separator="-"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
        ></el-date-picker>
      </el-form-item>
      <el-form-item label="确认时间">
        <el-date-picker
          v-model="dateRange2"
          size="small"
          style="width: 240px"
          value-format="yyyy-MM-dd"
          type="daterange"
          range-separator="-"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
        ></el-date-picker>
      </el-form-item>

      <el-form-item>
        <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>
    <!-- 操作按钮 -->
     <div style="margin: 10px 0 30px 0;">
       <el-button type="primary" plain  size="mini">新增退款单</el-button>
       <el-button type="primary" plain  size="mini">批量确认</el-button>
       <el-button type="primary" plain  size="mini">批量审核</el-button>
       <el-button type="primary" plain  size="mini">批量作废</el-button>
       <el-button type="primary" plain  size="mini">导出</el-button>
     </div>
     <!--切换表格区 -->
     <el-tabs v-model="activeName" @tab-click="handleClick">
      <el-tab-pane label="全部" name="first"></el-tab-pane>
      <el-tab-pane label="待确认" name="second"></el-tab-pane>
      <el-tab-pane label="待审核" name="third"></el-tab-pane>
      <el-tab-pane label="已完成" name="fourth"> </el-tab-pane>
      <el-tab-pane label="已作废" name="five"></el-tab-pane>
    </el-tabs>
    <!-- 列表区域 -->
    <el-table v-loading="loading" :data="afterSalesList" @selection-change="handleSelectionChange">
      <el-table-column label="序号" type="index" show-overflow-tooltip width="50"/>
      <el-table-column fixed="left" label="操作" align="center" class-name="small-padding fixed-width">
        <template slot-scope="scope">
          <el-button size="mini" type="text">详情</el-button>
          <el-button size="mini" type="text">作废</el-button>
          <el-button size="mini" type="text">确认</el-button>
          <el-button size="mini" type="text">审核</el-button>
        </template>
      </el-table-column>
      <el-table-column  fixed="left" label="售后单号 | 平台退款单号" align="center" prop="email" width="250" :show-overflow-tooltip="true"/>
      <el-table-column fixed="left" label="订单号 | 平台交易号" align="center" prop="phone" width="250" :show-overflow-tooltip="true" />
      <el-table-column label="客户 | 店铺" align="center" prop="whatsapp" width="100" />
      <el-table-column label="售后类型" align="center" prop="contactEmail" width="100" />
      <el-table-column label="原始物流信息" align="center" prop="address" width="150" :show-overflow-tooltip="true"/>
      <el-table-column label="售后原因" align="center" prop="zipCode" width="100" />
      <el-table-column label="责任部门" align="center" prop="zipCode" width="100" />
      <el-table-column label="售后备注" align="center" prop="zipCode" width="200" />
      <el-table-column label="财务审核备注" align="center" prop="zipCode" width="100" />
      <el-table-column label="状态" align="center" prop="zipCode" width="100" />
      <el-table-column label="登记人|登记时间" align="center" prop="zipCode" width="120" />
      <el-table-column label="修改人|修改时间" align="center" prop="zipCode" width="120" />
      <el-table-column label="补发重发订单|物流信息" align="center" prop="zipCode" width="150" />
    </el-table>
  </div>
</template>

<script>
import { listAfterSales } from "@/api/afterSalesManage/afterSales";

export default {
    data () {
      return {
        loading: false, // 加载
        queryParams: { // 查询参数
          pageNum: 1,
          pageSize: 10,
          test1: '',
          test2: ''
        },
        typeOptions: [], // 售后类型
        storeOptions:[], // 店铺列表下来数据
        afterSalesList: '', // 售后列表
        dateRange1: [], // 登记时间
        dateRange2: [], // 确认时间
        activeName:'first', // tab切换
        afterSalesList: [], // 售后列表数据
        
      }
    },
    methods: {
      // 查询售后列表
      getList() {
        // console.log('暂时还没有调用接口')
        // this.queryParams.beginTime = this.dateRange1[0]
        this.queryParams = this.addDateRange(this.queryParams, this.dateRange1,'test1')
        console.log(this.queryParams, '1')
        this.queryParams = this.addDateRange(this.queryParams, this.dateRange2,'test2')
        console.log(this.queryParams, '2')
       
        this.loading = true;
        // listAfterSales(this.queryParams).then(response => {
        //   this.afterSalesList = response.rows;
        //   this.total = parseInt(response.total);
        //   this.loading = false;
        // });
      },
      // 搜索按钮操作
      handleQuery() {
        this.queryParams.pageNum = 1;
        this.getList();
      },
      // 
      resetQuery() {
        this.resetForm("queryForm");
        this.handleQuery();
      },
      // tab切换表格
      handleClick(tab) {
        console.log(tab._props.name)
      },
      // 多选
      handleSelectionChange(selection) {}
    },
    mounted () {
    },
    created () {
    },
}
</script>

<style lang="scss" scoped>

</style>
