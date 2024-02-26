<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="关键字" prop="keyword">
        <el-input
          v-model="queryParams.keyword"
          placeholder="请输入单号"
          clearable
          size="small"
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="商户" prop="merchantName">
        <el-input
          v-model="queryParams.merchantName"
          placeholder="请选择商户"
          clearable
          size="small"
          @focus="clkShowM"
          @clear="clearMerchant"
        />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>
    <el-row :gutter="10" class="mb8">
      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>
    <el-table v-loading="loading" :data="noticeList" :row-class-name="rowActive">
      <el-table-column label="序号" fixed="left" type="index" show-overflow-tooltip width="50"/>
      <el-table-column label="商户名"  align="center" prop="merchantName"/>
      <el-table-column label="订单号"  align="center" prop="orderNo" width="200"/>
      <el-table-column label="来源单号"  align="center" prop="outerOrderNo"/>
      <el-table-column label="卖家"  align="center" prop="storeName"/>
      <el-table-column label="跟踪号"  align="center" prop="trackNo" width="200"/>
      <el-table-column label="状态"  align="center" prop="lastStatus"/>
      <el-table-column label="同步时间"  align="center" prop="lastSyncTime" width="200"/>
      <el-table-column label="操作" fixed="right" align="center">
        <template slot-scope="scope">
          <el-button
            size="mini" 
            type="text"
            icon="el-icon-edit"
            @click="detail(scope.row)"
          >详情</el-button>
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
    <el-dialog :title="title" :visible.sync="open" append-to-body width="80%">
      <el-form ref="form" :model="form" label-width="80px">
        <el-row>
          <el-col :span="8">
            <el-form-item label="商户名" label-width="200">
              <span>{{form.merchantName}}</span>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="卖家" label-width="200">
              <span>{{form.storeName}}</span>
            </el-form-item>
          </el-col>
          <el-col :span="8">
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="8">
            <el-form-item label="订单号" label-width="200">
              <span>{{form.orderNo}}</span>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="来源单号" label-width="200">
              <span>{{form.outerOrderNo}}</span>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="跟踪号" label-width="200">
              <span>{{form.trackNo}}</span>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <el-table v-loading="loading" :data="secondList" :row-class-name="rowActive">
        <el-table-column label="序号" fixed="left" type="index" show-overflow-tooltip width="50"/>
        <el-table-column label="同步时间" align="center" prop="syncTime"/>
        <el-table-column label="状态" align="center" prop="status"/>
      </el-table>
    </el-dialog>
    <merchant-dialog :merchantDialogVisible="isShowM" v-on:listenMerchantDialog="receiveFromMerchantDialog" @closeDialog="closeMerchant"/>
  </div>
</template>

<script>
import { listSyncRecord, detailSyncRecord } from "@/api/business/syncRecord";
import MerchantDialog from '../order/MerchantDialog';
export default {
  name: "SyncRecord",
  components: {
    MerchantDialog
  },
  data() {
    return {
      // 遮罩层
      loading: true,
      // 选中数组
      ids: [],
      // 非单个禁用
      single: true,
      // 非多个禁用
      multiple: true,
      // 显示搜索条件
      showSearch: true,
      // 总条数
      total: 0,
      // 表格数据
      noticeList: [],
      secondList: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      // 查询参数
      queryParams: {
        current: 1,
        size: 10,
        keyword: undefined,
        merchantId: '',
        merchantName: ''
      },
      // 表单参数
      form: {},
      isShowM: false,
    };
  },
  created() {
    this.getList();
  },
  methods: {
    /** 查询列表 */
    getList() {
      this.loading = true;
      listSyncRecord(this.queryParams).then(response => {
        this.noticeList = response.data.records;
        this.total = parseInt(response.data.total);
        this.loading = false;
      });
    },
    statusFormat(row, column) {
      return row.status == "1" ? "已同步" : "未同步";
    },
    // 表单重置
    reset() {
      this.resetForm("form");
    },
    /** 搜索按钮操作 */
    handleQuery() {
      this.queryParams.current = 1;
      this.getList();
    },
    /** 重置按钮操作 */
    resetQuery() {
      this.resetForm("queryForm");
      this.handleQuery();
    },
    detail(row){
      this.open = true;
      this.title = `同步记录-${row.orderNo}`;
      this.form = row;
      this.secondList = row.details;
      // detailSyncRecord(row.spCode).then(dt=>{
      //   this.secondList = dt.data
      // })
    },
    rowActive({row, rowIndex}) {
        if (!row.active) {
          return 'warning-row';
        }
        return '';
      },
    receiveFromMerchantDialog(query){
      // console.log('query', query)
      this.queryParams.merchantId = query.id
      this.queryParams.merchantName = query.name
    },
    clearMerchant(){
      this.queryParams.merchantId=''
      this.queryParams.merchantName=''
    },
    closeMerchant(){
      this.isShowM = false
    },
    clkShowM(){
      this.isShowM = true
      console.log(11)
    },
  }
};
</script>