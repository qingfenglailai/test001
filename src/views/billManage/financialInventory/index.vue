<!-- 'FinancialInventory',-->
<template>
<div class="app-container">
<el-form :model="queryParams" ref="queryForm" :inline="true" label-width="68px">
  <el-form-item label="客户" prop="cusId">
    <el-select
      v-model="queryParams.cusId"
      placeholder="请选择客户"
      clearable
      filterable
      class="inpsele-search-width"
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
  <el-form-item label="商品SKU" prop="skuCode">
    <el-input
      v-model="queryParams.skuCode"
      placeholder="回车批量搜索"
      clearable
      size="small"
      class="inpsele-search-width"
      @keyup.enter.native="handleMoreSearch(queryParams.skuCode)"
    />
  </el-form-item>
  <el-form-item label="账单日期">
    <div class="display-flex" style="margin-left: 3px;">
      <el-date-picker
        v-model="queryParams.startDate" class="rangedata-time-inputwidth"
        size="small" placeholder="开始时间"
        value-format="yyyy-MM-dd HH:mm:ss"
        type="datetime"
      ></el-date-picker>
      <span style="box-sizing: border-box;margin: 0 6px;">-</span>
      <el-date-picker
        v-model="queryParams.endDate" class="rangedata-time-inputwidth"
        size="small" placeholder="结束时间"
        value-format="yyyy-MM-dd HH:mm:ss"
        type="datetime"
      ></el-date-picker>
    </div>
  </el-form-item>
  <el-form-item>
    <el-button type="primary" icon="el-icon-search" size="mini" @click="search">搜索</el-button>
    <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
  </el-form-item>
</el-form>

<el-row :gutter="10" class="mb8">
  <el-col :span="1.5" style="display: none;">
    <el-button
      type="primary"
      size="mini"
    >重算财务库存</el-button>
  </el-col>
  <el-col :span="1.5">
    <el-button
      type="primary"
      plain
      size="mini"
      @click="handleExport"
    >导出数据</el-button>
  </el-col>
  <el-col :span="1.5">
    <el-button
      type="primary"
      plain
      size="mini"
      @click="handleInput"
    >导入数据</el-button>
  </el-col>
</el-row>

<el-table v-loading="loading" :data="tableDataList"
          :height="tableHeight"
          ref="mainTableRef">
  <el-table-column label="账单日期" align="center" show-overflow-tooltip prop="billDate" />
  <el-table-column label="客户" align="center" prop="customerCodeName" :show-overflow-tooltip="true" />
  <el-table-column label="SKU编码" align="center" show-overflow-tooltip>
    <template slot-scope="scope">
      <span>{{ scope.row.skuCode }}</span>
    </template>
  </el-table-column>
  <el-table-column label="期初库存" align="center" show-overflow-tooltip prop="openingSum"  >
    <template slot-scope="scope">
      <EditableCell :inputValue="scope.row.openingSum" @hdBlur="handleChBlur($event,scope.row)"></EditableCell>
    </template>
  </el-table-column>
  <el-table-column label="发货库存" align="center" prop="sendSum" :show-overflow-tooltip="true" />
  <el-table-column label="采购入库" align="center" show-overflow-tooltip prop="purchaseAddNumber" >
  </el-table-column>
  <el-table-column label="采购中止来货" show-overflow-tooltip align="center" prop="purchaseStopNumber" >
  </el-table-column>
  <el-table-column label="售后库存" show-overflow-tooltip align="center" prop="afterSaleNumber"  />
  <el-table-column label="期末库存" show-overflow-tooltip align="center" prop="endingSum"  />
  <el-table-column label="数据生成时间" show-overflow-tooltip align="center" prop="gmtCreate" width="200"  />
</el-table>

<pagination

  :total="total"
  :pageSizes="[10,30,50,100]"
  :page.sync="queryParams.current"
  :limit.sync="queryParams.size"
  @pagination="getList"
/>

  <el-dialog
    :title="modelDilogObject.title"
    :visible.sync="modelDilogObject.dialogVisible"
    :width="modelDilogObject.width"
    :before-close="handleModelDilogClose">
    <div class="batchbox-cont">
      <p class="batchbox-cont-p">请输入：</p>
      <el-input
        type="textarea" class="width100" ref="modelTextAreaRef"
        :autosize="{ minRows: 4, maxRows: 8}"
        placeholder="请输入内容"
        v-model="modelDilogObject.textareaValue">
      </el-input>
      <p class="batchbox-cont-p1">注意：每行一个SKU编码,换行输入或者逗号分隔多个SKU编码</p>
    </div>
    <span slot="footer" class="dialog-footer">
          <el-button size="small" @click="handleModelSubmit(false)">取 消</el-button>
          <el-button size="small" @click="handleModelSubmit(true)" type="primary" >确 定</el-button>
        </span>
  </el-dialog>

  <importInventoryReconciliation :show.sync="upQuationInfoObj.show"></importInventoryReconciliation>
</div>
</template>

<script>
import {
  listMerchantApi
} from "@/api/pub/pubApi";
import {getInventoryBillPage, inventoryBillOutPutPage, updateBillInputRecord} from "@/api/billManage/customerBilling";
import EditableCell from "@/components/PageComponents/editableCell.vue";
import importInventoryReconciliation
  from "@/views/billManage/financialInventory/components/ImportInventoryReconciliation.vue";

export default {
  name: "Dict",
  components:{
    EditableCell,
    importInventoryReconciliation
  },
  data() {
    return {
      upQuationInfoObj:{
        show: false
      }, // 导入库存对账模板弹框信息
      tableHeight: 100,
      // 遮罩层
      loading: false,
      // 总条数
      total: 0,
      // 字典表格数据
      tableDataList: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      // 状态数据字典
      statusOptions: [],
      // 日期范围
      dateRange: [],
      // 查询参数
      queryParams: {
        skuCode:'', // sku编码
        cusId: '', // 客户id
        startDate: '', // 开始日期
        endDate: '', // 结束日期
        current: 1,
        size: 30,

      },
      merchantOptions: [], // 客户列表
      modelDilogObject:{
        dialogVisible: false,
        width: '30%',
        title: '提示',
        textareaValue: ''
      },
    };
  },
  created() {
  this.getMerchantOptions();
  this.getList();
  },
  mounted(){
    let _this = this;
    this.tableHeightFnSize();
    // 动态根据当前屏幕大小计算表格
    window.onresize = ()=>{
      _this.tableHeightFnSize();
    }
  },
  methods: {
    /** 搜索按钮操作 */
    search(){
      this.queryParams.current = 1;
      this.getList();
    },
    getList() {
      getInventoryBillPage(this.queryParams).then(res=>{
        this.total = Number(res.data.total);
        this.tableDataList = res.data.records;
      })
    },
    /** 重置按钮操作 */
    resetQuery() {
      this.dateRange = [];
      this.queryParams.startDate = '';
      this.queryParams.endDate = '';
      this.resetForm("queryForm");
      this.getList();
    },
    /** 导出按钮操作 */
    handleExport() {
      let that = this;
      let params = JSON.parse(JSON.stringify(this.queryParams));
      params.current = 1;
      params.size = this.total;
      inventoryBillOutPutPage(params).then(res => {
        that.exportFile(res, "财务库存列表.xlsx", "application/vnd.ms-excel");
        // that.resetQuery();
      });
    },
    // 获取商户列表
    getMerchantOptions() {
      listMerchantApi().then(res => {
        this.merchantOptions = res.data;
      });
    },
    // 平台SKU等 初始为空时回车开启批量检索 否则正常检索
    handleMoreSearch(val){
      if(val){
        this.getList();
      }else{
        this.modelDilogObject.dialogVisible = true;
        this.modelDilogObject.textareaValue = '';
        this.$nextTick(()=>{
          this.$refs.modelTextAreaRef.focus();
        })
      }
    },
    // 期初库存修改
    handleChBlur(info, row){
      let params = {
        "billDate": row.billDate,
        "id": row.id,
        "openingSumAfter": info,
        "openingSumBefore": row.openingSum,
      }
      // 如果 openingSumAfter === openingSumBefore 则不修改
      if(params.openingSumAfter == params.openingSumBefore) return
      updateBillInputRecord(params).then(res=>{
        if(res.success){
          this.$message.success('修改成功');
          this.getList();
        }else {
          this.$message.error('修改失败');
        }
      }).catch(err=>{
        this.$message.error('修改失败:' + JSON.stringify(err));
      })
    },

    // 导入
    handleInput(){
      this.upQuationInfoObj.show = true;
    },

    // 批量检索弹框关闭
    handleModelDilogClose(){
      this.handleModelSubmit(false);
    },
    handleModelSubmit(flag){
      if(flag){
        if(!this.modelDilogObject.textareaValue){
          this.$message.warning('请输入内容...');
          return
        }
        let str = this.modelDilogObject.textareaValue.replace(/[，\n]/g, ',');
        this.queryParams.skuCode = str;
        this.modelDilogObject.dialogVisible = false;
      }else {
        this.modelDilogObject.dialogVisible = false;
        this.modelDilogObject.textareaValue = '';
      }
    },
    // 表格高度适配
    tableHeightFnSize(){
      this.$nextTick(()=>{
        let hnum = this.$refs.queryForm.$el.offsetHeight;
        this.tableHeight = `calc(100vh - ${223 + hnum}px)`;
        this.$refs.mainTableRef.doLayout();
      })
    }
  }
};
</script>

<style lang="scss" scoped>
.batchbox-cont{
  .batchbox-cont-p{
    margin: 0 0 8px;
    padding: 0;
  }
  .batchbox-cont-p1{
    color: #f56c6c;
    margin: 5px 0;
    padding: 0;
  }
}
</style>
