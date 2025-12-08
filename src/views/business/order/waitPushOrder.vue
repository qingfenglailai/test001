<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="单号" prop="keyword">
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
      <el-form-item label="运单" prop="shipMethod">
        <el-select size="mini" v-model='queryParams.shipMethod'>
          <el-option key="-1" :value="-1" label="全部"></el-option>
          <el-option key="0" :value="0" label="头程"></el-option>
          <el-option key="1" :value="1" label="头程空缺"></el-option>
          <el-option key="2" :value="2" label="尾程"></el-option>
          <el-option key="3" :value="3" label="尾程空缺"></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="来源" prop="source">
        <el-select v-model="queryParams.source" placeholder="请选择" size="small" @change="handleQuery">
          <el-option
            v-for="item in sourceOptions"
            :key="item.dictValue"
            :label="item.dictLabel"
            :value="item.dictValue">
          </el-option>
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>
    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="el-icon-upload2"
          size="mini"
          @click="handlePushAll"
        >推送所有运单</el-button>
        <el-button
          type="primary"
          plain
          icon="el-icon-upload2"
          size="mini"
          @click="handlePushSel"
        >推送选中运单</el-button>
      </el-col>
      <!-- <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar> -->
    </el-row>

    <el-table v-loading="loading" :data="noticeList" @selection-change="handleSelectionChange" :row-class-name="rowActive">
      <el-table-column type="selection" width="55"/>
      <el-table-column label="序号" type="index" show-overflow-tooltip width="50"/>
      <el-table-column label="商户名" align="center" prop="merchantName"  />
      <el-table-column label="订单号" align="center" prop="orderNo"  width="200"/>
      <el-table-column label="来源单号" align="center" prop="outerOrderNo"  width="200"/>
      <el-table-column label="易仓单号" align="center" prop="innerOrderNo"  width="200"/>
      <el-table-column label="头程单号" align="center" prop="trackNo" width="200"/>
      <el-table-column label="尾程单号" align="center" prop="trackNoEnd" width="200">
        <template slot-scope="scope">
          <span v-if="scope.row.isSet">
              <el-input maxlength="50" size="mini" placeholder="请输入" v-model="scope.row.trackNoEndTemp"></el-input>
              <el-button
                size="mini"
                type="text"
                icon="el-icon-check"
                @click="saveRow(scope.row)"
              >保存</el-button>
              <el-button
                size="mini"
                type="text"
                icon="el-icon-close"
                @click="cancelRow(scope.row)"
              >取消</el-button>
          </span>
          <span v-else>
            {{scope.row.trackNoEndTemp}}
            <el-button
                size="mini"
                type="text"
                icon="el-icon-edit-outline"
                @click="modifyRow(scope.row)"
              >修改</el-button>
          </span>
        </template>
      </el-table-column>
      <!-- <el-table-column label="交易时间" align="center" prop="created" width="200">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.transactionTime, '{y}-{m}-{d} {h}:{i}:{s}') }}</span>
        </template>
      </el-table-column> -->
      <el-table-column label="操作" fixed="right" align="center" width="120" class-name="small-padding fixed-width">
        <template slot-scope="scope">
          <el-button
            size="mini"
            type="text"
            icon="el-icon-upload2"
            @click="pushItem(scope.row)"
          >推送</el-button>
          <el-button
            size="mini"
            type="text"
            icon="el-icon-view"
            @click="orderDetail(scope.row)"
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
    <order-detail-dialog :orderDetailDialogVisible="isShow" :pid="pid" :detailType ="type" @closeDialog="close"/>
    <merchant-dialog :merchantDialogVisible="isShowM" v-on:listenMerchantDialog="receiveFromMerchantDialog" @closeDialog="closeMerchant"/>
  </div>
</template>

<script>
import { listOrder, saveTrackNoEnd, pushFulfillmentByIds, pushFulfillmentAll } from "@/api/business/order";
import Editor from '@/components/Editor';
import OrderDetailDialog from './OrderDetailDialog';
import MerchantDialog from './MerchantDialog';

export default {
  name: "WaitPushOrder",
  components: {
    Editor,
    OrderDetailDialog,
    MerchantDialog
  },
  data() {
    return {
      // 遮罩层
      loading: false,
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
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      // 查询参数
      queryParams: {
        current: 1,
        size: 10,
        keyword: undefined,
        status: '',
        pushSetFlag: true,
        shipMethod: -1,
        merchantId: this.$store.getters.merchantId || '',
        merchantName: this.$store.getters.merchantName || '',
        storeId: '',
        storeName: '',
        source:'SHOPIFY'
      },
      // 表单参数
      form: {},
      //店铺列表
      storeList: [],
      isShow: false,
      isShowM: false,
      type: false,
      pid: 0,
      sourceOptions:[], // 来源选项
    };
  },
  created() {
    this.getDictOptionData();
    if (this.$store.getters.merchantId) {
      this.getList();
    }
  },
  methods: {
    /** 查询列表 */
    getList() {
      this.loading = true;
      if (this.queryParams.merchantName=='') {
        this.queryParams.merchantId = ''
      }
      if(this.queryParams.keyword){
        this.queryParams.keywordIdx = 0
          if(this.queryParams.keyword.length == 16){
              this.queryParams.keywordIdx = 1
          }else if(this.queryParams.keyword.length == 19){
             this.queryParams.keywordIdx = 2
          }

      }
      listOrder({...this.queryParams,...{merchantName:undefined}}).then(response => {
        var ls = response.data.records
        if (ls.length>0) {
          ls.forEach(el => {
            el.isSet = false;
            el.trackNoEndTemp = el.trackNoEnd;
          });
        }
        this.noticeList = response.data.records;
        this.total = parseInt(response.data.total);
        this.loading = false;
      });
    },
    // 取消按钮
    cancel() {
      this.open = false;
      this.reset();
    },
    orderDetail(data) {
        this.pid = data.id
        console.log(this.pid)
        this.isShow = true
        this.type = true
    },
    close(){
        this.isShow = false
    },
    closeMerchant(){
      this.isShowM = false
    },
    clkShowM(){
      this.isShowM = true
      console.log(11)
    },
    // 表单重置
    reset() {
      this.form = {
        noticeId: undefined,
        noticeTitle: undefined,
        noticeType: undefined,
        noticeContent: undefined,
        status: "0"
      };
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
    // 多选框选中数据
    handleSelectionChange(selection) {
      this.ids = selection.map(item => item.id)
      // this.single = selection.length!=1
      // this.multiple = !selection.length
      // alert(this.ids)
    },
    /** 激活按钮操作 */
    handleActive(row) {
      const id = row.id
      this.$confirm('确认激活当前商户账户吗?', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          activeMerchant(id).then(()=>{
            this.$message({
            type: 'success',
            message: '激活成功!'
          });
          this.getList();
          })
        })
    },
    /**
     * 禁用
     */
    handleInActive(row) {
      const id = row.id
      this.$confirm('确认禁用当前商户账户吗?', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          forbidMerchant(id).then(()=>{
            this.$message({
            type: 'success',
            message: '禁用成功!'
          });
          this.getList();
          })
        })
    },
    detail(row){
      this.open = true;
      this.title = `商户${row.name}的所有店铺`;
    },
    receiveFromMerchantDialog(query){
      // console.log('query', query)
      this.$store.dispatch('merchant/settingMerchant', query)
      this.queryParams.merchantId = query.id
      this.queryParams.merchantName = query.name
    },
    clearMerchant(){
      this.$store.dispatch('merchant/settingMerchant', {id:'',name:''})
      this.queryParams.merchantId=''
      this.queryParams.merchantName=''
    },
    rowActive({row, rowIndex}) {
      if (!row.active) {
        return 'warning-row';
      }
      return '';
    },
    pushItem(row){
      // if (row.trackNoEnd == '' || row.trackNoEnd == null) {
      //     this.$message({
      //       type: 'warning',
      //       message: '当前无尾程单号!'
      //     });
      //     return;
      // }
      this.$confirm('确认推送当前运单吗?', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          let arr = []
          arr.push(row.id)
          pushFulfillmentByIds({ids: arr}).then(()=>{
            this.$message({
              type: 'success',
              message: '推送成功!'
            });
            this.getList();
          })
        });
    },
    handlePushAll(){
      this.$confirm('确认推送当前条件下的所有运单吗?', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          pushFulfillmentAll({query:this.queryParams}).then(()=>{
            this.$message({
              type: 'success',
              message: '推送成功!'
            });
            this.getList();
          })
        });
    },
    handlePushSel(){
      if (this.ids.length == 0) {
        this.$message({
            type: 'warning',
            message: '当前无选中项!'
          });
          return;
      }
      this.$confirm('确认推送所有选中运单吗?', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          pushFulfillmentByIds({ids:this.ids}).then(()=>{
            this.$message({
              type: 'success',
              message: '推送成功!'
            });
            this.getList();
          })
        })
    },
    modifyRow(row){
      row.isSet = true;
    },
    cancelRow(row){
      row.isSet = false;
      row.trackNoEndTemp = row.trackNoEnd;
    },
    saveRow(row){
      console.log(row)
      if (row.trackNoEndTemp==null || row.trackNoEndTemp == '') {
        this.$message({
          type: 'warning',
          message: '尾程单号不能为空!'
        });
        return;
      }
      //todo:save
      saveTrackNoEnd({id: row.id, trackNoEnd: row.trackNoEndTemp}).then(dt=>{
        if (dt.code == 200) {
          this.$message({
            type: 'success',
            message: '保存成功!'
          });
          row.trackNoEnd = row.trackNoEndTemp;
          this.cancelRow(row);
        }else{
          this.$message({
            type: 'error',
            message: dt.msg
          });
        }
      })
    },
    // 获取字典信息
    getDictOptionData() {
      this.getDicts("merchant_source_type").then(res => {
        this.sourceOptions = res.data || [];
      });
    },
  }
};
</script>
