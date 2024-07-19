<template>
  <div class="app-container">
    <!-- 搜索区域 -->
    <el-form :model="queryParams" ref="queryForm" :inline="true" label-width="88px">
      <el-form-item label="客户" prop="test1">
        <el-select v-model="queryParams.test1" placeholder="请选择客户" clearable multiple filterable size="small" >
          <el-option
            v-for="item in merchantOptions"
            :key="item.value"
            :label="item.label"
            :value="item.label"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="" prop="test8" >
        <el-row>
          <el-col :span="8">
            <el-dropdown @command="handleCommand">
              <span class="el-dropdown-link">
               {{ queryParams.selectNumLabel }}<i class="el-icon-arrow-down el-icon--right"></i>
              </span>
              <el-dropdown-menu slot="dropdown">
                <el-dropdown-item 
                  v-for="item in selectNumTypes" 
                  :key="item.command" 
                  :command="item.command">
                  {{ item.label }}
                </el-dropdown-item>
              </el-dropdown-menu>
            </el-dropdown>
          </el-col>
          <el-col :span="16">
            <el-input
              v-model="queryParams.test8"
              placeholder="请输入对应单号"
              clearable
              size="small"
              @keyup.enter.native="handleQuery"
            />
          </el-col>
        </el-row>
      </el-form-item>
      <el-form-item label="店铺" prop="test3">
        <el-select v-model="queryParams.test3" placeholder="请选择店铺" clearable size="small" filterable multiple>
          <el-option
            v-for="item in storeOptions"
            :key="item.value"
            :label="item.label"
            :value="item.label"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="售后类型" prop="test2">
        <el-select v-model="queryParams.test2" placeholder="请选择售后类型" clearable size="small" filterable multiple>
          <el-option
            v-for="item in typeOptions"
            :key="item.value"
            :label="item.label"
            :value="item.label"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="审核备注" prop="test5">
        <el-input v-model="queryParams.test5" placeholder="请输入审核备注" clearable size="small" @keyup.enter.native="handleQuery"/>
      </el-form-item>
      <el-form-item label="售后原因" prop="test6">
        <el-select v-model="queryParams.test6" placeholder="请选择售后原因" clearable size="small" filterable multiple>
          <el-option
            v-for="item in reasonOptions"
            :key="item.value"
            :label="item.label"
            :value="item.label"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="责任部门" prop="test7">
        <el-select v-model="queryParams.test7" placeholder="请选择责任部门" clearable size="small" filterable>
          <el-option
            v-for="item in departmentOptions"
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
       <el-button type="primary" plain  size="mini" @click="addAfterSalesOrders()">新增售后单</el-button>
       <el-button type="primary" plain  size="mini" @click="mulConfirm()">批量确认</el-button>
       <el-button type="primary" plain  size="mini" @click="mulExamine()">批量审核</el-button>
       <el-button type="primary" plain  size="mini" @click="mulCancel()">批量作废</el-button>
       <el-button type="primary" plain  size="mini" @click="exportExcel()">导出</el-button>
     </div>
     <!--切换表格区 -->
     <el-tabs v-model="activeName" @tab-click="handleClick">
      <el-tab-pane label="全部" name=""></el-tab-pane>
      <el-tab-pane label="待确认" name="1"></el-tab-pane>
      <el-tab-pane label="待审核" name="2"></el-tab-pane>
      <el-tab-pane label="已完成" name="3"> </el-tab-pane>
      <el-tab-pane label="已作废" name="4"></el-tab-pane>
    </el-tabs>
    <!-- 列表区域 -->
    <el-table v-loading="loading" :data="afterSalesList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55"></el-table-column>
      <el-table-column label="序号" type="index" show-overflow-tooltip width="50"/>
      <el-table-column label="售后单号" align="center" prop="email" width="220" :show-overflow-tooltip="true"/>
      <el-table-column label="订单号 | 平台交易号" align="center" prop="phone" width="220" :show-overflow-tooltip="true">
        <template slot-scope="scope">
          <span style="color: #409EFF;" >{{ scope.row.id }}</span><br/>
          <span>{{ scope.row.email }}</span>
        </template>
      </el-table-column>
      <el-table-column label="客户 | 店铺" align="center" prop="whatsapp" width="160" >
        <template slot-scope="scope">
          <span>{{ scope.row.id }}</span><br/>
          <span style="color: #409EFF;" @click="">{{ scope.row.email }}</span>
        </template>
      </el-table-column>
      <el-table-column label="售后类型" align="center" prop="contactEmail" width="100" />
      <el-table-column label="原始物流信息" align="center" prop="address" width="150" :show-overflow-tooltip="true">
        <template slot-scope="scope">
          <span>{{ scope.row.id }}</span><br/>
          <span style="color: #409EFF;cursor: pointer;text-decoration: underline;" @click="toTrack(scope.row.email)">{{ scope.row.email }}</span>
        </template>
      </el-table-column>
      <el-table-column label="售后原因" align="center" prop="zipCode" width="100" />
      <el-table-column label="责任部门" align="center" prop="zipCode" width="100" />
      <el-table-column label="售后备注" align="center" prop="zipCode" width="200" />
      <el-table-column label="财务审核备注" align="center" prop="zipCode" width="120" />
      <el-table-column label="状态" align="center" prop="zipCode" width="100" >
        <template slot-scope="scope">
          <span v-if="scope.row.statue == '1'" style="color: #409EFF;">待确认</span>
          <span v-if="scope.row.statue == '2'" style="color: #67c23a;">待审核</span>
          <span v-if="scope.row.statue == '3'" >已完成</span>
          <span v-if="scope.row.statue == '4'" style="color: #f56c6c;">已作废</span>
        </template>
      </el-table-column>
      <el-table-column label="登记人|登记时间" align="center" width="160" >
        <template  slot-scope="scope">
          <span>{{ scope.row.id }}</span><br/>
          <span>{{ scope.row.email }}</span>
        </template>
      </el-table-column>
      <el-table-column label="修改人|修改时间" align="center" width="160" >
        <template  slot-scope="scope">
          <span>{{ scope.row.id }}</span><br/>
          <span>{{ scope.row.email }}</span>
        </template>
      </el-table-column>
      <el-table-column label="补发重发订单|物流信息" align="center"  width="160">
        <template slot-scope="scope">
          <span>{{ scope.row.id }}</span><br/>
          <span style="color: #409EFF;cursor: pointer;text-decoration: underline;" @click="toTrack(scope.row.email)">{{ scope.row.email }}</span>
        </template>
      </el-table-column>
      <el-table-column label="来源" align="center" prop="zipCode" width="160" />
      <el-table-column fixed="right" label="操作" align="center" width="200" class-name="small-padding fixed-width">
        <template slot-scope="scope">
          <el-button size="mini" type="text" @click="toDetail(scope.row)">详情</el-button>
          <el-button v-show="scope.row.statue == '1'" size="mini" type="text" @click="singleCancel(scope.row)">作废</el-button>
          <el-button v-show="scope.row.statue == '1'" size="mini" type="text"  @click="singleConfirm(scope.row)">确认</el-button>
          <el-button v-show="scope.row.statue == '2'" size="mini" type="text" @click="singleExamine(scope.row)">审核</el-button>
        </template>
      </el-table-column>
    </el-table>
    <!-- 分页 -->
    <pagination
      v-show="total>0"
      :total="total"
      :page.sync="queryParams.pageNum"
      :limit.sync="queryParams.pageSize"
      @pagination="getList"
    />
    <!-- 批量确认弹窗 -->
    <el-dialog
      :visible.sync="mulConfirmVisible"
      width="60%">
      <template slot="title">
        <span style="font-size: 16px;">批量确认</span>
      </template>
      <div>
        <el-table
          :data="mulConfirmTableData"
          style="width: 100%">
          <el-table-column prop="date" label="平台交易号" width="280"></el-table-column>
          <el-table-column prop="date" label="日期"  ></el-table-column>
        </el-table>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button @click="mulConfirmVisible = false" size="small">取 消</el-button>
        <el-button type="primary" @click="mulConfirmConfirm" size="small">确 定</el-button>
      </span>
    </el-dialog>
    <!-- 单个确认弹窗 -->
    <el-dialog
      :visible.sync="singleConfirmVisible"
      width="30%">
      <template slot="title">
        <span style="font-size: 16px;">退款单-确认</span>
      </template>
      <span style="font-size: 14px;text-align: center;">
        <i style="margin-right: 10px;color: #E6A23C;font-size: 24px;vertical-align: middle;" class="el-icon-warning"></i>
        确认后会自动创建补发订单，请确认是否需要继续操作
      </span>
      <span slot="footer" class="dialog-footer">
        <el-button @click="singleConfirmVisible = false" size="small">取 消</el-button>
        <el-button type="primary" @click="singleCancelConfirm" size="small">确 定</el-button>
      </span>
    </el-dialog>
    <!-- 批量作废弹窗 -->
    <el-dialog
    :visible.sync="mulCancelVisible"
    width="25%">
    <template slot="title">
      <span style="font-size: 16px;">退款单-作废</span>
    </template>
    <span style="font-size: 14px;text-align: center;">
      <i style="margin-right: 10px;color: #E6A23C;font-size: 24px;vertical-align: middle;" class="el-icon-warning"></i>
      确认要作废么
    </span>
    <span slot="footer" class="dialog-footer">
      <el-button @click="mulCancelVisible = false" size="small">取 消</el-button>
      <el-button type="primary" @click="mulCancelConfirm" size="small">确 定</el-button>
    </span>
  </el-dialog>
    <!-- 批量审核弹窗 -->
    <el-dialog
      :visible.sync="mulExamineVisible"
      width="30%"
      class="mulExamineDialog">
    <template slot="title">
      <span style="font-size: 16px;">售后审核</span>
    </template>
    <div class="examineCon">
      <el-form :model="examineConForm" label-width="80px">
        <el-form-item label="审核备注:" prop="desc">
          <el-input type="textarea" placeholder="请输入审核备注" :autosize="{ minRows: 6}" v-model="examineConForm.desc"></el-input>
        </el-form-item>
      </el-form>
    </div>
    <span slot="footer" class="dialog-footer">
      <el-button @click="mulExamineVisible = false" size="small">取 消</el-button>
      <el-button type="primary" @click="mulExamineConfirm" size="small">确认</el-button>
    </span>
  </el-dialog>
  </div>
</template>

<script>
import { listAfterSales } from "@/api/afterSalesManage/afterSales";

export default {
    data () {
      return {
        loading: false, // 加载
        total: 0, // 总条数
        queryParams: { // 查询参数
          pageNum: 1,
          pageSize: 10,
          test1: '',
          test2: '',
          selectNumLabel: '平台交易单号',// 搜索选择单号类型
        },
        // 搜索选择客户下拉数据
        merchantOptions: [],
        selectNumTypes:[
          { label: '平台交易单号', command: '1'},
          { label: '订单号', command: '2' },
          { label: '售后单号', command: '3' },
          { label: '原始物流单号', command: '4'},
          { label: '新物流单号', command: '5'},
        ], // 搜索选择单号类型下拉数据
        typeOptions: [
          { value: '1',label: 'Refund'},
          { value: '2',label: 'Redelivery'},
          { value: '3',label: 'Return'},
          { value: '4',label: 'Resend'},
          { value: '5',label: 'Redo'},
        ], // 售后类型
        storeOptions:[], // 店铺列表下拉数据
        departmentOptions:[
          { value: '1',label: '采购'},
          { value: '2',label: '业务助理'},
          { value: '3',label: '业务'},
          { value: '4',label: '订单'},
          { value: '5',label: '杭州仓-质检'},
          { value: '6',label: '杭州仓-打包'},
          { value: '7',label: '东莞仓-质检'},
          { value: '8',label: '东莞仓-打包'},
        ], // 责任部门列表下拉数据
        reasonOptions: [
          { value: '质量问题',label: '质量问题'},
          { value: '产品破损',label: '产品破损'},
          { value: '缺少配件',label: '缺少配件'},
          { value: ' 少发',label: ' 少发'},
          { value: '多发',label: '多发'},
          { value: '错发',label: '错发'},
          { value: '包裹破损',label: '包裹破损'},
          { value: '丢件',label: '丢件'},
          { value: '修改订单',label: '修改订单'},
          { value: '物流退回重新发货',label: '物流退回重新发货'},
          { value: '客户取消订单',label: '客户取消订单'}
        ], // 售后原因列表下拉数据
        dateRange1: [], // 登记时间
        dateRange2: [], // 确认时间
        activeName:'', // tab切换
        afterSalesList: [
          {id: '1',email: 'ytdter454365464',statue: '1'},
          {id: '2',email: 'ytdter454365464',statue: '2'},
          {id: '3',email: 'ytdter454365464',statue: '4'},
          {id: '4',email: 'ytdter454365464',statue: '3'},
        ], // 售后列表数据
        multipleSelection: [], // 多选数据
        mulCancelVisible: false, // 批量作废弹窗
        mulExamineVisible: false, // 批量审核弹窗
        mulConfirmVisible: false, // 批量确认弹窗
        singleConfirmVisible: false, // 单确认弹窗
        mulConfirmTableData: [], // 批量确认弹窗表格数据
        examineConForm: {
          desc: ''
        },
        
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
      // 搜索选择单号类型
      handleCommand(command){
        const selectedItem = this.selectNumTypes.find(item => item.command === command);
        if (selectedItem) {
          this.queryParams.selectNumLabel = selectedItem.label;
        }
        console.log(this.queryParams.selectNumLabel)
      },
      // 搜索按钮操作
      handleQuery() {
        this.queryParams.pageNum = 1;
        this.getList();
      },
      // 重置
      resetQuery() {
        this.resetForm("queryForm");
        this.handleQuery();
      },
      // tab切换表格
      handleClick(tab) {
        console.log(tab._props.name)
      },
      // 多选
      handleSelectionChange(selection) {
        this.multipleSelection =  selection.map(item => item.id)
        console.log(this.multipleSelection.join(','))
      },
      // 新增售后单
      addAfterSalesOrders(){
        console.log('新增售后单')
      },
      //批量确认
      mulConfirm(){
        if (this.multipleSelection.length == 0) {
          this.$message({
            message: '请选择要确认的售后单',
            type: 'warning'
          });
        } else {
          this.mulConfirmVisible = true
        }
      },
      // 批量确认确认
      mulConfirmConfirm(){},
      // 单个审核
      //批量审核
      mulExamine(){
        if (this.multipleSelection.length == 0) {
          this.$message({
            message: '请选择要审核的售后单',
            type: 'warning'
          });
        } else {
          this.mulExamineVisible = true
        }
      },
      // 批量审核确认
      mulExamineConfirm(){
      },
      //批量作废
      mulCancel(){
        if (this.multipleSelection.length == 0) {
          this.$message({
            message: '请选择要作废的售后单',
            type: 'warning'
          });
        } else {
          this.mulCancelVisible = true
        }
      },
      // 批量作废确认
      mulCancelConfirm(){
        console.log('批量作废确认')
        this.mulCancelVisible = false
      },
      //导出
      exportExcel(){

      },
      // 单个审核
      singleExamine(id){
        console.log(id,'审核的id')
        this.mulExamineVisible = true
      },
      // 单个作废
      singleCancel(id){
        console.log(id,'作废的id')
        this.mulCancelVisible = true
      },
      // 单个确认
      singleConfirm(id){
        console.log(id,'确认id')
        this.singleConfirmVisible = true
      },
      // 单个确认确认
      singleCancelConfirm(){
        this.singleConfirmVisible = false
      },
      // 详情
      toDetail(){
        console.log('详情')
      },
      // 列表单号跳转到17track
      toTrack(trackNum) {
        window.open(`https://www.17track.net/zh-cn/track?nums=${trackNum}`);
      },
    },
    mounted () {
    },
    created () {
    },
}
</script>

<style lang="scss" scoped>
.el-dropdown-link{
  cursor: pointer;
  font-size: 14px;
  color: #606266;
  font-weight: 700;
  width: 103px;
  display: inline-block;
  text-align: right;
}
.mulExamineDialog ::v-deep.el-dialog__body{
  padding-bottom: 0;
}
.mulExamineDialog ::v-deep .el-color-picker__icon, .el-input, .el-textarea{
  width: 95%;
}
</style>
