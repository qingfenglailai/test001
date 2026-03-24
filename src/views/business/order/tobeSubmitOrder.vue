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
      <el-form-item label="Order ID" prop="orderIds" label-width="70px">
        <el-input
          v-model="queryParams.orderIds"
          placeholder="回车批量搜索Order ID"
          clearable
          size="small"
          style="width: 210px"
          @keyup.enter.native="mulHandleQuery(queryParams.orderIds)"
        ></el-input>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
        <!-- <el-button type="primary" size="mini" @click="handleToggleSenior">{{
          isSeniorFlg ? "收起高级检索" : "展开高级搜索"
        }}</el-button> -->
      </el-form-item>
    </el-form>
    <!-- 批量提交聚水潭 -->
    <div style="margin: -10px 0 10px 0">
      <el-button type="primary" size="mini" plain  @click="subJST"  :loading="submitLoading" v-hasPermi="['business:orderTobeSub:subJST']"
      :disabled="submitLoading">提交聚水潭</el-button>
      <el-button type="primary" size="mini" plain  @click="cancelHandle"  :loading="cancelLoading" v-hasPermi="['business:orderTobeSub:cancel']"
      :disabled="cancelLoading">作废</el-button>
      <el-button type="primary" size="mini" plain @click="openRedownloadDialog" v-hasPermi="['system:order:redownload']">重下并提交</el-button>
    </div>
    <!-- 自动合单规则 -->
    <!-- <div class="autoMergeStyle">
      <el-button size="small" type="text" style="float: right;margin-bottom: 10px;" @click="autoMergeHandle()">自动合单规则</el-button>
      <el-dialog
        :visible.sync="autoMergeVisible"
        title="自动合单规则"
        :close-on-click-modal="false"
        width="30%">
        <div style="margin: -10px 20px 0 20px;">
          <p style="color:darkgoldenrod;">启用后，同一客户，同一店铺，同一地址满足条件的订单将自动合并后再推送到马帮TMS，合单规则的条件为“或”的关系。</p>
          <el-checkbox v-model="autoMergeParams.enabledFlag">启用</el-checkbox>
          <p>默认所有客户在手动推送和自动推送时会按照合单条件自动合单</p>
          <p>排除客户</p>
          <el-select v-model="autoMergeParams.mergeExceptMerchantIds" multiple clearable filterable  style="width: 100%;">
            <el-option
              v-for="item in merchantOptions"
              :key="item.id"
              :label="item.name"
              :value="item.id">
            </el-option>
          </el-select>
          <p>排除店铺</p>
          <el-select v-model="autoMergeParams.mergeExceptStoretIds" multiple clearable filterable style="width: 100%;">
            <el-option
              v-for="item in storeOptions"
              :key="item.id"
              :label="item.name"
              :value="item.id">
            </el-option>
          </el-select>
          <p>排除包含商品（库存SKU）</p>
          <el-input
            type="textarea"
            rows="6"
            v-model="autoMergeParams.exceptSku">
          </el-input>
        </div>

        <span slot="footer" class="dialog-footer">
          <el-button size="small" @click="autoMergeVisible = false">取 消</el-button>
          <el-button type="primary"  size="small" @click="autoMergeConfirm()">确 定</el-button>
        </span>
      </el-dialog>
    </div> -->
    <el-table ref="mainTableRef"  :height="tableHeight" v-loading="loading" :data="noticeList" @selection-change="handleSelectionChange" :row-class-name="rowActive">
      <el-table-column type="selection" width="55"></el-table-column>
      <el-table-column label="序号" type="index" show-overflow-tooltip width="50"/>
      <el-table-column label="商户名" align="center" prop="merchantName"  />
      <el-table-column label="订单号" align="center" prop="orderNo"  width="200"/>
      <el-table-column label="来源单号" align="center" prop="outerOrderNo"  width="200"/>
      <el-table-column label="易仓单号" align="center" prop="innerOrderNo"  width="200"/>
      <el-table-column label="卖家" align="center" prop="sellerName" width="110" :show-overflow-tooltip="true"/>
      <el-table-column label="总价" align="center" prop="totalPrice"  />
      <el-table-column label="货币" align="center" prop="currency"  />
      <el-table-column label="国家"  align="center" prop="country" width="120" :show-overflow-tooltip="true"/>
      <!-- <el-table-column label="海运仓库" align="center" prop="shippingWarehouse"  /> -->
      <el-table-column label="追踪号码" align="center" prop="trackNo"  />
      <!-- <el-table-column label="销售助理" align="center" prop="assistantSalesperson"  /> -->
      <el-table-column label="交易时间" align="center" prop="created" width="200">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.transactionTime, '{y}-{m}-{d} {h}:{i}:{s}') }}</span>
        </template>
      </el-table-column>
      <el-table-column label="操作" fixed="right" align="center" class-name="small-padding fixed-width">
        <template slot-scope="scope">
          <el-button
            size="mini"
            type="text"
            icon="el-icon-view"
            @click="orderDetail(scope.row)"
          >详情</el-button>
        </template>
      </el-table-column>
    </el-table>

     <!-- 分页 -->
     <div>
      <pagination
        v-show="total>0"
        :total="total"
        :page.sync="queryParams.current"
        :page-sizes="pageSizes"
        :limit.sync="queryParams.size"
        @pagination="getList"
      />
     </div>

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
    <merchant-dialog :merchantDialogVisible="isShowM" v-on:listenMerchantDialog="receiveFromMerchantDialog" @closeDialog="closeMerchant"/>
    <sub-result-dialog
     :visible.sync="subResultDialogData.show"
     :resultData="subResultDialogData.resultData"
    >

    </sub-result-dialog>
    <!-- 批量查询订单 -->
    <MulSearchDialog
      mulTitle="批量查询"
      :show.sync="mulSearchDialogData.show"
      labelText="请输入对应查询内容"
      tipText="提示：每行一个查询内容,换行输入或者逗号分隔多个内容"
      @save="saveMulSearch"
    ></MulSearchDialog>
    <el-dialog
      title="重下并提交"
      :visible.sync="redownloadDialogVisible"
      :close-on-click-modal="false"
      width="620px"
      append-to-body
    >
      <el-form label-width="100px">
        <el-form-item label="店铺" required>
          <el-select
            v-model="redownloadForm.storeId"
            placeholder="请选择店铺"
            size="small"
            filterable
            clearable
            style="width: 100%;"
          >
            <el-option
              v-for="item in storeOptions"
              :key="item.id"
              :label="item.codeName || item.name"
              :value="item.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="店铺单号" required>
          <el-input
            v-model="redownloadForm.outerOrderNoText"
            type="textarea"
            :rows="8"
            placeholder="请输入店铺单号，支持逗号、空格、换行分隔"
          />
        </el-form-item>
        <el-form-item label="是否提交" required>
          <el-radio-group v-model="redownloadForm.submit" class="submit-choice-group">
            <el-radio-button :label="true">
              <span class="submit-choice-text">是</span>
            </el-radio-button>
            <el-radio-button :label="false">
              <span class="submit-choice-text">否</span>
            </el-radio-button>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button size="mini" @click="closeRedownloadDialog">取消</el-button>
        <el-button type="primary" size="mini" :loading="redownloadLoading" @click="submitRedownload">确定</el-button>
      </span>
    </el-dialog>

  </div>
</template>

<script>
import { listOrder,autoMergeInfoApi,updateAutoMergeInfoApi,subJSTOrderApi,invalidateOrderApi } from "@/api/business/order";
import { listOrder,autoMergeInfoApi,updateAutoMergeInfoApi,subJSTOrderApi,redownloadOrderByOuterOrderNoApi } from "@/api/business/order";
import { listMerchant } from '@/api/business/merchant';
import { listMerchantApi, listStoreApi } from "@/api/pub/pubApi";
import Editor from '@/components/Editor';
import OrderDetailDialog from './OrderDetailDialog';
import MerchantDialog from './MerchantDialog';
import SubResultDialog from "./components/subResultDialog.vue";
import MulSearchDialog from "../../billManage/billDetails/components/mulSearchDialog.vue";
import { result } from "lodash";

export default {
  name: "ToBeSubmitOrder",
  components: {
    Editor,
    OrderDetailDialog,
    MerchantDialog,
    SubResultDialog,
    MulSearchDialog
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
      pageSizes: [100, 200, 300],
      // 表格数据
      noticeList: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      // 查询参数
      queryParams: {
        current: 1,
        size: 100,
        keyword: undefined,
        status: 'TO_BE_SUBMITTED',
        merchantId: this.$store.getters.merchantId || '',
        merchantName: this.$store.getters.merchantName || '',
        source:'0',
        orderIds: '', // order ID
      },
      cloneQueryParams: {},
      // 表单参数
      form: {},
      //店铺列表
      storeList: [],
      isShow: false,
      isShowM: false,
      type: false,
      pid: 0,
      autoMergeVisible: false, // 自动合单规则弹窗
      autoMergeParams:{
        enabledFlag: false, // 是否启用自动合单
        mergeExceptStoretIds: [], // 选择的排除商户
        mergeExceptMerchantIds: [], // 选择的排除店铺
        exceptSku: '', // 排除sku
      },
      merchantOptions: [], // 商户下拉列表
      storeOptions: [], // 店铺下拉列表
      multipleSelection: [], // 多选选中的数据
      subResultDialogData: {
        show: false,
        resultData:{
          failedDetails:[
          ],
          failedNum: 0,
          successNum: 0,
        }
      }, // 提交订单结果弹窗数据
      submitLoading: false, // 提交聚水潭loading
      sourceOptions:[], // 来源选项
      redownloadDialogVisible: false, // 重下并提交弹窗
      redownloadLoading: false, // 重下并提交loading
      redownloadForm: {
        storeId: '',
        outerOrderNoText: '',
        submit: false
      },
      mulSearchDialogData: {
        show: false
      },
      cancelLoading: false, // 作废Loading
      isSeniorFlg: true, // 是否展开高级搜索
      tableHeight: 600, // 表格高度
    };
  },
  created() {
    this.getStoreOptions();
    this.getMerchantOptions();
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
      this.queryParams = this._.cloneDeep(this.cloneQueryParams);
      this.queryParams.merchantId ='';
      this.queryParams.merchantName ='';
      this.handleQuery();
    },
    // 多选框选中数据
    handleSelectionChange(selection) {
      this.ids = selection.map(item => item.noticeId);
      this.single = selection.length!=1;
      this.multiple = !selection.length;
      this.multipleSelection = selection.map(item => item.id);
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
    // 获取店铺列表
    getStoreOptions(){
      listStoreApi().then(res => {
        this.storeOptions = res.data
      })
    },
    // 获取商户列表
    getMerchantOptions(){
      listMerchantApi().then(res => {
        this.merchantOptions = res.data
      })
    },
    // 打开自动合并订单规则弹窗按钮
    // autoMergeHandle(){
    //   this.autoMergeVisible = true
    //   autoMergeInfoApi().then((res)=>{
    //     this.autoMergeParams = res.data
    //   })
    // },
    // 确认自动合并
    autoMergeConfirm(){
      // console.log(this.autoMergeParams,'合并参数')
      updateAutoMergeInfoApi(this.autoMergeParams).then(()=>{
        this.$message({
          type: 'success',
          message: '自动合并成功!'
        });
        this.autoMergeVisible = false
      })
    },
    // 提交聚水潭
    subJST(){
      if(this.multipleSelection.length == 0){
        this.$message.warning('请勾选订单再提交')
      } else {
        const params = {
          orderIds: this.multipleSelection
        }
        this.submitLoading = true;
        // this.$message.warning('正在提交，请稍后...')
        subJSTOrderApi(params).then((res)=>{
          this.subResultDialogData.show = true;
          this.$set(this.subResultDialogData, 'resultData', {...res.data});
        }).finally(()=>{
          this.submitLoading = false;
          this.handleQuery();
        })
      }
    },
    // 打开重下并提交弹窗
    openRedownloadDialog() {
      this.redownloadDialogVisible = true;
    },
    // 关闭重下并提交弹窗
    closeRedownloadDialog() {
      this.redownloadDialogVisible = false;
      this.redownloadForm = {
        storeId: '',
        outerOrderNoText: '',
        submit: false
      };
    },
    // 提交重下并提交
    submitRedownload() {
      const storeId = this.redownloadForm.storeId;
      const outerOrderNoList = (this.redownloadForm.outerOrderNoText || '')
        .split(/[,，\n\s]+/)
        .map(item => item.trim())
        .filter(item => item);

      if (!storeId) {
        this.$message.warning('请选择店铺');
        return;
      }
      if (outerOrderNoList.length === 0) {
        this.$message.warning('请输入店铺单号');
        return;
      }

      const formData = new FormData();
      formData.append('storeId', storeId);
      outerOrderNoList.forEach(orderNo => {
        formData.append('outerOrderNoList', orderNo);
      });
      formData.append('submit', this.redownloadForm.submit);

      this.redownloadLoading = true;
      redownloadOrderByOuterOrderNoApi(formData).then(() => {
        this.$message.success('操作成功');
        this.closeRedownloadDialog();
      }).finally(() => {
        this.redownloadLoading = false;
      });
    },
    // 获取字典信息
    getDictOptionData() {
      this.getDicts("merchant_source_type").then(res => {
        this.sourceOptions = res.data || [];
      });
    },
    // 批量查询
    mulHandleQuery(data) {
      if (!data) {
        this.mulSearchDialogData.show = true;
      } else {
        this.handleQuery();
      }
    },
    // 批量弹窗保存
    saveMulSearch(data) {
      this.queryParams.orderIds = data.replace(/[，\n]/g, ",");
      this.handleQuery();
      this.mulSearchDialogData.show = false;
    },
    // 作废
    cancelHandle(){
      if(this.multipleSelection.length == 0){
        this.$message.warning('请勾选订单再作废');
      } else {
        this.$confirm("确认要作废吗？作废后这笔订单我们将不会进行更新和推送到erp", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      }).then(() => {

        const params = {
          ids:this.multipleSelection,
        };
        this.cancelLoading = true;
        invalidateOrderApi(params).then(res=>{
          this.$message.success('作废成功');
          this.getList();
        }).finally(()=>{
          this.cancelLoading = false;
        });
      });
      }
    },
     // 计算表格高度
     calculateTableHeight() {
      this.$nextTick(() => {
        let hnum = this.$refs.queryForm?.$el?.offsetHeight || 0;
        this.tableHeight = `calc(100vh - ${214 + hnum}px)`;
        this.$refs.mainTableRef?.doLayout();
      });
    },
     // 高级检索按钮展开/收起
    //  handleToggleSenior() {
    //   this.isSeniorFlg = !this.isSeniorFlg;
    //   this.calculateTableHeight();
    // },
  },

  mounted() {
    this.cloneQueryParams = this._.cloneDeep(this.queryParams);
    this.calculateTableHeight();
    window.onresize = () => {
      this.calculateTableHeight();
    };
  },
};
</script>
<style lang="scss" scoped>
.autoMergeStyle {
  ::v-deep .el-select__tags {
    max-height: 100px!important;
    overflow-y: auto;
  }
  ::v-deep .el-tag {
    margin-right: 5px;
    margin-bottom: 5px;
  }
  ::v-deep .el-select__tags::-webkit-scrollbar {
    width: 4px;
  }
  ::v-deep .el-select__tags::-webkit-scrollbar-track {
    background-color: #f1f1f1;
  }
  ::v-deep .el-select__tags::-webkit-scrollbar-thumb {
    background-color: #888;
  }
  ::v-deep .el-select__tags::-webkit-scrollbar-thumb:hover {
    background-color: #555;
  }

}

.submit-choice-group {
  width: 150px;
  display: flex;
}

::v-deep .submit-choice-group .el-radio-button {
  flex: 1;
}

::v-deep .submit-choice-group .el-radio-button__inner {
  width: 100%;
  height: 28px;
  line-height: 26px;
  border-radius: 0;
  border: 1px solid #dcdfe6;
  background: #f7f9fc;
  color: #606266;
  transition: all 0.2s ease;
  padding: 0 10px;
  font-size: 11px;
}

::v-deep .submit-choice-group .el-radio-button:first-child .el-radio-button__inner {
  border-top-right-radius: 0;
  border-bottom-right-radius: 0;
  margin-right: 4px;
}

::v-deep .submit-choice-group .el-radio-button:last-child .el-radio-button__inner {
  border-top-left-radius: 0;
  border-bottom-left-radius: 0;
}

::v-deep .submit-choice-group .el-radio-button__orig-radio:checked + .el-radio-button__inner {
  background: linear-gradient(135deg, #409eff 0%, #66b1ff 100%);
  border-color: #409eff;
  color: #fff;
  box-shadow: 0 6px 16px rgba(64, 158, 255, 0.25);
}

.submit-choice-text {
  font-weight: 500;
}

</style>
