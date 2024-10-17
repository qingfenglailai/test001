<template>
  <div>
    佣金结算明细
  </div>
  <!-- <div style="margin-top: 6px;">
    <el-form :model="queryParams" ref="queryForm" :inline="true" label-width="80px">
      <el-form-item label="客户" prop="cusIds">
        <el-select v-model="queryParams.cusIds" placeholder="请选择客户" clearable multiple filterable size="small" >
          <el-option
            v-for="item in merchantOptions"
            :key="item.id"
            :label="item.cusCode"
            :value="item.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="转介绍客户" prop="hhh" label-width="90px">
        <el-select v-model="queryParams.hhh" placeholder="请选择客户" clearable multiple filterable size="small" >
          <el-option
            v-for="item in merchantOptions"
            :key="item.id"
            :label="item.cusCode"
            :value="item.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="创建时间" prop="hhh">
        <el-date-picker
          v-model="dateRange"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          value-format="yyyy-MM-dd"
          size="small"
          style="width: 240px"
        />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>
    <div style="margin: 0 0 10px 0;">
      <el-button type="primary" plain  size="mini" @click="generateBill">生成账单</el-button>
      <el-button type="primary" plain  size="mini" @click="markInvalidHandle(multipleSelection)">标记无效</el-button>
      <el-button type="primary" plain  size="mini" @click="exportBill">导出</el-button>
    </div>
    <el-tabs v-model="activeName" @tab-click="handleClick">
      <el-tab-pane label="全部" name=""></el-tab-pane>
      <el-tab-pane label="已结算" name="1"></el-tab-pane>
      <el-tab-pane label="已完结" name="2"> </el-tab-pane>
      <el-tab-pane label="无效" name="3"></el-tab-pane>
    </el-tabs>
    <el-table 
      v-loading="loading" 
      :data="tableData" 
      ref="mainTableRef"
      max-height="700px"
      @selection-change="handleSelectionChange"
      >
      <el-table-column type="selection"  fixed="left" width="55"></el-table-column>
      <el-table-column label="客户"  align="center" prop="cusCode" width="120" :show-overflow-tooltip="true"/>
      <el-table-column label="转介绍客户"  align="center" prop="hhh" width="120" :show-overflow-tooltip="true"/>
      <el-table-column label="币种"  align="center" prop="hhh" width="120" :show-overflow-tooltip="true"/>
      <el-table-column label="消费金额" align="center" width="220">
        <template slot-scope="{ row }">
        
        </template> 
      </el-table-column>
      <el-table-column label="佣金算法" align="center" width="220">
        <template slot-scope="{ row }">
        
        </template> 
      </el-table-column>
      <el-table-column label="佣金" align="center" width="220">
        <template slot-scope="{ row }">
        
        </template> 
      </el-table-column>
      <el-table-column label="创建时间" align="center" prop="hhh" width="220" :show-overflow-tooltip="true"/>
      <el-table-column label="状态"  align="center" prop="status"/>
      <el-table-column label="账单批次号"  align="center" prop="hhh" width="180" :show-overflow-tooltip="true"/>
      <el-table-column label="对账财务"  align="center" prop="hhh" width="120" :show-overflow-tooltip="true"/>
      <el-table-column label="账单生成时间" align="center" prop="hhh" width="220" :show-overflow-tooltip="true"/>
      <el-table-column fixed="right" label="操作" align="center" width="200" class-name="small-padding fixed-width">
        <template slot-scope="scope">
          <el-button v-show="!scope.row.isAbandon && !scope.row.billed" size="mini" type="text" @click="markInvalidHandle(scope.row.id)">标记无效</el-button>
          <el-button v-show="scope.row.isAbandon" size="mini" type="text" @click="activateSettlementHandle(scope.row.id)">激活结算</el-button>
        </template> 
      </el-table-column>
    </el-table>
    <pagination
      v-show="total>0"
      :total="total"
      :page.sync="queryParams.current"
      :limit.sync="queryParams.size"
      @pagination="getList"
    />
  </div> -->
</template>

<script>
import { listMerchantApi } from "@/api/pub/pubApi"

export default {
    data () {
        return {
          loading: false,
          total: 1,
          queryParams: {
            current: 1,
            size: 10,
            status: ''
          },
          activeName: '',
          cloneQueryParams: {},
          multipleSelection:[],
          dateRange: [],
          merchantOptions: [],
          tableData:[
            {cusCode: '1号选手', id: 1},
            {cusCode: '2号选手', id: 2},
            {cusCode: '2号选手', id: 3},
          ],
        }
    },
    methods: {
      getList(){
        const params = { ...this.queryParams }
        this.updateDateRange(params,'hhhTime','hhhTime1')
        for (const key in params) {
          if (params[key] == '') {
            delete params[key]
          }
        }
        console.log(params,'调用分页接口')
      },
      handleQuery() {
        this.queryParams.current = 1
        this.getList()
      },
      resetQuery() {
        this.resetForm("queryForm")
        this.dateRange = []
        this.queryParams.hhhTime = ''
        this.queryParams.hhhTime1 = ''
        this.queryParams =this._.cloneDeep(this.cloneQueryParams)
        this.handleQuery()
      },
      getMerchantOptions(){
        listMerchantApi().then(res => {
          this.merchantOptions = res.data
        })
      },
      handleClick(tab){
        this.queryParams.status = tab._props.name
        this.handleQuery()
      },
      handleSelectionChange(data){
        this.multipleSelection = data.map(item => item.id).join(',')
      },
      generateBill(){
        const params = { ...this.queryParams }
        this.updateDateRange(params,'hhhTime','hhhTime1')
        for (const key in params) {
          if (params[key] == '') {
            delete params[key]
          }
        }
        if(this.multipleSelection.length == 0){
          this.$message.warning('请选择要生成账单的佣金')
        } else {
          const billParams = this.multipleSelection == '' ? params : {ids: this.multipleSelection.split(',')}
          // createBillApi(billParams).then(res => {
          //   this.createBillDialogData.billAns = res.data
          //   this.createBillDialogData.show = true
          // })
        }
      },
      markInvalidHandle(data){
        if(data.length == 0 || !data){
          this.$message.warning('请选择要标记无效的佣金')
          return
        }
        const that = this
        that.$confirm('请确认要把这些佣金结算标记为无效吗?', {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning"
        }) .then(function() {
          // abandonBillApi(data).then(res => {
          //   that.$message.success('标记无效成功！')
          //   that.handleQuery()
          // })
        })
      },
      activateSettlementHandle(data){
        const that = this
        that.$confirm('是否确认将所选佣金激活结算?', {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning"
        }) .then(function() {
          // activeBillApi(data).then(res => {
          //   that.$message.success('激活成功！')
          //   that.handleQuery()
          // })
        })
      },
      exportBill(){
        const params = { ...this.queryParams }
        this.updateDateRange(params,'hhhTime','hhhTime1')
        for (const key in params) {
          if (params[key] == '') {
            delete params[key]
          }
        }
        if(this.multipleSelection.length == 0){
          this.$message.warning('请选择要导出的账单')
        } else {
          const exportParams = this.multipleSelection == '' ? params : {ids: this.multipleSelection.split(',')}
          const that = this
          that.$confirm('是否确认导出所选账单?', {
            confirmButtonText: "确定",
            cancelButtonText: "取消",
            type: "warning"
          }) .then(function() {
            // exportBillApi(exportParams).then(res => {
            //   that.exportFile(res, '账单.xlsx', 'application/vnd.ms-excel')
            //   that.resetQuery()
            // })
          })
        }
      },
     
    },
    mounted () {
      // this.getList()
      this.getMerchantOptions()
      this.cloneQueryParams = this._.cloneDeep(this.queryParams)
    },
    created () {
    },
}
</script>

<style lang="less" scoped>

</style>
