<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="订单号类型" prop="status" v-show="false">
        <el-select style="width:150px" clearable size="small" v-model="queryParams.keywordIdx" placeholder="请选择">
            <el-option
              v-for="item in typeOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value">
            </el-option>
        </el-select>
      </el-form-item>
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
    <div style="margin: -10px 0 10px 0">
      <el-button
        type="primary"
        size="mini"
        plain
        icon="el-icon-upload2"
        v-hasPermi="['business:order:importCrossborderLogistics']"
        @click="crossborderLogisticsImportVisible = true"
      >导入/更新物流信息</el-button>
    </div>

    <el-table v-loading="loading" :data="noticeList" @selection-change="handleSelectionChange" :row-class-name="rowActive">
      <el-table-column label="序号" type="index" show-overflow-tooltip width="50"/>
      <el-table-column label="商户名" align="center" prop="merchantName"  />
      <el-table-column label="订单号" align="center" prop="orderNo"  width="200"/>
      <el-table-column label="来源单号" align="center" prop="outerOrderNo"  width="200"/>
      <el-table-column label="易仓单号" align="center" prop="innerOrderNo"  width="200"/>
      <el-table-column label="卖家" align="center" prop="sellerName"  />
      <el-table-column label="结算金额" align="center" prop="ccPayTotalFee"  />
      <el-table-column label="货币" align="center" prop="currency"  />
      <el-table-column label="国家" align="center" prop="country"  />
      <!-- <el-table-column label="海运仓库" align="center" prop="shippingWarehouse"  /> -->
      <el-table-column label="追踪号码" align="center" prop="trackNo"  />
      <!-- <el-table-column label="销售助理" align="center" prop="assistantSalesperson"  /> -->
      <el-table-column label="交易时间" align="center" prop="created" width="200">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.transactionTime, '{y}-{m}-{d} {h}:{i}:{s}') }}</span>
        </template>
      </el-table-column>
      <!-- <el-table-column  label="结算状态" align="center" prop='payStatus'>
        <template slot-scope="scope">
          :type="scope.row.payStatus ? 'success':'primary'"
          <el-tag >{{scope.row.payStatus ? '已结算':'未结算'}}</el-tag>
        </template>
      </el-table-column> -->
      <el-table-column width="200" label="操作" fixed="right" align="center" class-name="small-padding fixed-width">
        <template slot-scope="scope">
          <el-button
            size="mini"
            type="text"
            icon="el-icon-view"
            @click="orderDetail(scope.row)"
          >详情</el-button>
          <!-- <el-button
            v-if="scope.row.payStatus===0"
            size="mini"
            type="text"
            icon="el-icon-document-checked"
            @click="orderSettlement(scope.row,'submit')"
          >订单结算</el-button>
          <el-button
            v-if="scope.row.payStatus===1 || scope.row.payStatus===2"
            size="mini"
            type="text"
            icon="el-icon-view"
            @click="orderSettlement(scope.row,'preview')"
          >结算详情</el-button>
          <el-button
            v-if="scope.row.payStatus===1"
            class="deductBtn"
            size="mini"
            type="text"
            icon="el-icon-remove-outline"
            @click="orderSettlement(scope.row,'refund')"
          >退款</el-button>
          <el-button
            v-if="scope.row.payStatus===2"
            class="deductBtn"
            size="mini"
            type="text"
            icon="el-icon-view"
            @click="orderSettlement(scope.row,'refundpreview')"
          >退款详情</el-button> -->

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
    <el-dialog :title="title" :visible.sync="open" append-to-body>
      <div>
        <el-table v-loading="loading" :data="storeList">
          <el-table-column label="店铺名称" align="center" prop="name"  />
          <el-table-column label="店铺地址" align="center" prop="url" width="200" :show-overflow-tooltip="true">
            <template slot-scope="scope">
              <el-link :href="scope.row.url" target="_blank">{{scope.row.url}}</el-link>
            </template>
          </el-table-column>
          <el-table-column label="来源" align="center" prop="source"  />
          <el-table-column label="是否启用" align="center" prop="enabled" >
            <template slot-scope="scope">
              <span>{{ scope.row.enabled?'启用':'未启用' }}</span>
            </template>
          </el-table-column>
          <el-table-column label="入驻时间" align="center" prop="activeTime" >
            <template slot-scope="scope">
              <span>{{ parseTime(scope.row.gmtCreate, '{y}-{m}-{d} {h}:{i}:{s}') }}</span>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </el-dialog>
    <order-detail-dialog :orderDetailDialogVisible="isShow" :pid="pid" :detailType ="type" @closeDialog="close"/>
    <OrderSettlement @init='handleQuery' ref="OrderSettlement"/>
    <merchant-dialog :merchantDialogVisible="isShowM" v-on:listenMerchantDialog="receiveFromMerchantDialog" @closeDialog="closeMerchant"/>
    <crossborder-logistics-import-dialog
      :show.sync="crossborderLogisticsImportVisible"
      @import-success="getList"
    />
  </div>
</template>

<script>
import { listOrder } from "@/api/business/order";

// import Editor from '@/components/Editor';
import OrderDetailDialog from './OrderDetailDialog';
// import OrderSettlement from "./components/OrderSettlement.vue";
import OrderSettlement from "./components/OrderSettlementDialog.vue";
import MerchantDialog from './MerchantDialog';
import CrossborderLogisticsImportDialog from "./components/CrossborderLogisticsImportDialog.vue";

export default {
  name: "SubmitOrder",
  components: {
    OrderSettlement,
    // Editor,
    OrderDetailDialog,
    MerchantDialog,
    CrossborderLogisticsImportDialog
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
        keywordIdx:undefined,
        keyword: undefined,
        status: 'SUBMITTED',
        merchantId: this.$store.getters.merchantId || '',
        merchantName: this.$store.getters.merchantName || '',
        source:'0'
      },
      typeOptions: [{
        value: '0',
        label: 'shopify订单'
      }, {
        value: '1',
        label: '易仓订单'
      }, {
        value: '2',
        label: '平台订单'
      }],
      // 表单参数
      form: {},
      //店铺列表
      storeList: [],
      isShow: false,
      isShowM: false,
      type: false,
      pid: 0,
      sourceOptions:[], // 来源选项
      crossborderLogisticsImportVisible: false
    };
  },
  created() {
    this.getDictOptionData();
    if (this.$store.getters.merchantId) {
      this.getList();
    };

  },
  methods: {
    orderSettlement(item,type){
      this.$refs.OrderSettlement.open(item,type)
    },
    /** 查询列表 */
    getList() {
      this.loading = true;
      if (this.queryParams.merchantName=='') {
        this.queryParams.merchantId = ''
      }
      //处理订单类型
      if(this.queryParams.keyword){
        this.queryParams.keywordIdx = 0
          if(this.queryParams.keyword.length == 16){
              this.queryParams.keywordIdx = 1
          }else if(this.queryParams.keyword.length == 19){
             this.queryParams.keywordIdx = 2
          }

      }
      listOrder({...this.queryParams,...{merchantName:undefined}}).then(response => {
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
      this.ids = selection.map(item => item.noticeId)
      this.single = selection.length!=1
      this.multiple = !selection.length
    },
    /** 激活按钮操作 */
    // handleActive(row) {
    //   const id = row.id
    //   this.$confirm('确认激活当前商户账户吗?', '提示', {
    //       confirmButtonText: '确定',
    //       cancelButtonText: '取消',
    //       type: 'warning'
    //     }).then(() => {
    //       activeMerchant(id).then(()=>{
    //         this.$message({
    //         type: 'success',
    //         message: '激活成功!'
    //       });
    //       this.getList();
    //       })
    //     })
    // },
    /**
     * 禁用
     */
    // handleInActive(row) {
    //   const id = row.id
    //   this.$confirm('确认禁用当前商户账户吗?', '提示', {
    //       confirmButtonText: '确定',
    //       cancelButtonText: '取消',
    //       type: 'warning'
    //     }).then(() => {
    //       forbidMerchant(id).then(()=>{
    //         this.$message({
    //         type: 'success',
    //         message: '禁用成功!'
    //       });
    //       this.getList();
    //       })
    //     })
    // },
    detail(row){
      this.open = true;
      this.title = `商户${row.name}的所有店铺`;
    },
    receiveFromMerchantDialog(query){
      this.$store.dispatch('merchant/settingMerchant', query)
      // console.log('query', query)
      this.queryParams.merchantId = query.id
      this.queryParams.merchantName = query.name
    },
    clearMerchant(){
      this.$store.dispatch('merchant/settingMerchant', {id:'',name:''})
      this.queryParams.merchantId=''
      this.queryParams.merchantName=''
    },
    rowActive({row}) {
        if (!row.active) {
          return 'warning-row';
        }
        return '';
      },
    // 字典数据
    getDictOptionData() {
      this.getDicts("merchant_source_type").then(res => {
        this.sourceOptions = res.data || [];
      });
    },
  }
};
</script>
<style lang="scss" scoped>
.deductBtn {
  color: #19a875 !important;
}
</style>
