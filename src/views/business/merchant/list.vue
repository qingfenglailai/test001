<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="商户邮箱" prop="email">
        <el-input
          v-model="queryParams.email"
          placeholder="请输入商户邮箱"
          clearable
          size="small"
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="状态" prop="active">
        <el-select v-model="queryParams.active" placeholder="状态" clearable size="small">
          <el-option
            v-for="dict in statusOptions"
            :key="dict.dictValue"
            :label="dict.dictLabel"
            :value="dict.dictValue"
          />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>
    <div style="margin: 0 0  16px 0;">
      <el-button type="primary" size="mini" @click="addMerchant">新增商户</el-button>
      <el-button type="primary" size="mini" @click="syncJSTStore">同步聚水潭店铺</el-button>
    </div>
    <el-table v-loading="loading" :data="noticeList" @selection-change="handleSelectionChange" :row-class-name="rowActive">
      <el-table-column label="序号" type="index" show-overflow-tooltip width="50"/>
      <el-table-column
        label="邮箱(账户)"
        align="center"
        prop="email"
        width="200"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        label="用户名"
        align="center"
        prop="name"
        width="200"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        label="货币单位"
        align="center"
        prop="currencyCode"
        width="100"
      />
      <el-table-column label="电话" align="center" prop="phone" width="100" />
      <el-table-column label="WhatsApp" align="center" prop="whatsapp" width="100" />
      <el-table-column label="联系邮箱" align="center" prop="contactEmail" width="100" />
      <el-table-column label="地址" align="center" prop="address" width="100" :show-overflow-tooltip="true"/>
      <el-table-column label="邮政编码" align="center" prop="zipCode" width="100" />
      <el-table-column label="入驻时间" align="center" prop="gmtCreate" width="200">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.gmtCreate, '{y}-{m}-{d} {h}:{i}:{s}') }}</span>
        </template>
      </el-table-column>
      <el-table-column label="是否启用" align="center" prop="active" width="100">
        <template slot-scope="scope">
          <span>{{ scope.row.active?'启用':'禁用' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="启用时间" align="center" prop="activeTime" width="100">
        <template slot-scope="scope">
          <span>{{ (scope.row.activeTime == null || !scope.row.active) ? '暂未启用':parseTime(scope.row.activeTime, '{y}-{m}-{d} {h}:{i}:{s}') }}</span>
        </template>
      </el-table-column>
      <el-table-column label="操作" fixed="right" align="center" class-name="small-padding fixed-width">
        <template slot-scope="scope">
          <el-button
            size="mini"
            type="text"
            icon="el-icon-view"
            @click="detail(scope.row)"
          >商铺列表</el-button>
          <el-button v-if="!scope.row.active"
            size="mini"
            type="text"
            icon="el-icon-unlock"
            @click="handleActive(scope.row)"
          >启用</el-button>
          <el-button v-if="scope.row.active"
            size="mini"
            type="text"
            icon="el-icon-lock"
            @click="handleInActive(scope.row)"
          >禁用</el-button>
        </template>
      </el-table-column>
    </el-table>
    <!-- 启动确认框 -->
    <!-- <el-dialog
    :visible.sync="confirmEnabel"
    class="custom-dialog"
    @closed="handleClose"
    >
      <template v-slot:title>
        <i class="el-icon-warning" style="color: #E6A23C;font-size: 24px;vertical-align: middle;margin-right: 18xp;"></i> 确认激活当前账户么
      </template>
      <el-form :model="customEnabelForm" :rules="customEnabelFormRules" ref="customEnabelFormRef">
        <el-form-item prop="merchantCode">
          <el-input size="small" v-model="customEnabelForm.merchantCode" placeholder="请填写客户代码：" autocomplete="off" clearable></el-input>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button size="small" @click="confirmEnabel = false">取 消</el-button>
        <el-button size="small" type="primary" @click="confirmEnabelHandle('customEnabelFormRef')">确 定</el-button>
      </div>
    </el-dialog> -->


    <pagination
      v-show="total>0"
      :total="total"
      :page.sync="queryParams.current"
      :limit.sync="queryParams.size"
      @pagination="getList"
    />
    <el-dialog :title="title" :visible.sync="open" append-to-body width="95%" :close-on-click-modal="false">
      <div>
        <el-table v-loading="loading" :data="storeList">
          <el-table-column label="店铺名称" align="center" prop="name" width="100" />
          <el-table-column label="店铺地址" align="center" prop="url" width="200" :show-overflow-tooltip="true">
            <template slot-scope="scope">
              <el-link :href="scope.row.url" target="_blank">{{scope.row.url}}</el-link>
            </template>
          </el-table-column>
          <el-table-column label="来源" align="center" prop="source" width="100" />
          <el-table-column label="运单推送设置" align="center" prop="pushSet">
            <template slot-scope="scope">
              <el-select ref="pushSet" size="mini" v-model='scope.row.pushSet' @change="selectOne(scope.$index, scope.row)">
                <el-option key="0" :value="0" label="自动标记头程单号"></el-option>
                <el-option key="1" :value="1" label="自动标记尾程单号"></el-option>
                <el-option key="2" :value="2" label="不标记发货"></el-option>
              </el-select>
            </template>
          </el-table-column>
          <el-table-column label="标发邮件设置" align="center" prop="emailSet">
            <template slot-scope="scope">
              <el-select ref="emailSet" size="mini" v-model="scope.row.emailSet" clearable @change="selectEmailSet(scope.row)">
                <el-option key="0" :value="0" label="标发订单时不发送邮件"></el-option>
                <el-option key="1" :value="1" label="标发订单时发送邮件"></el-option>
              </el-select>
            </template>
          </el-table-column>
          <el-table-column label="订单下载&提交方式设置" align="center" prop="">
            <template slot-scope="scope">
              <el-select ref="orderAutoDowanload" size="mini" v-model="scope.row.orderAutoDowanload" clearable @change="orderAutoDowanload(scope.row)">
                <el-option key="0" :value="false" label="定时（每天早上2点和7点）"></el-option>
                <el-option key="1" :value="true" label="实时（有订单就下载并提交到erp）"></el-option>
              </el-select>
            </template>
          </el-table-column>
          <el-table-column label="是否推送定制信息"  align="center" prop="">
            <template slot="header" slot-scope="scope">
              <span>是否推送定制信息</span>
              <el-tooltip placement="top">
                <div slot="content">
                  需要按照json格式设置
                </div>
                <i
                class="el-icon-question"
                style="cursor: pointer;color: #909399;margin-left: 5px;"
                ></i>
              </el-tooltip>
            </template>
            <template slot-scope="scope">
              <el-checkbox v-model="scope.row.pushCustomizedInfo" @change="pushCustomizedInfoHandle(scope.row)"></el-checkbox>
              <el-link v-hasPermi="['business:merchant:config']" style="color: #409EFF;vertical-align: bottom;margin-left: 6px;" @click="openConfigDialog(scope.row)">配置</el-link>
            </template>
          </el-table-column>
          <el-table-column label="是否推送异常sku"  align="center" prop="">
            <template slot-scope="scope">
              <el-checkbox v-model="scope.row.pushExceptionSku" @change="pushExceptionSkuHandle(scope.row)"></el-checkbox>
            </template>
          </el-table-column>
          <el-table-column label="是否下载COD订单"  align="center" prop="">
            <template slot-scope="scope">
              <el-checkbox v-model="scope.row.isDownloadCod" @change="pushCodOrderHandle(scope.row)"></el-checkbox>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="200" align="center">
            <template slot-scope="scope">
              <el-button style="padding: 7px!important;"  type="primary" icon="el-icon-s-promotion" size="mini" @click="fulfill(scope.row.id)">标发</el-button>
              <el-button style="padding: 7px!important;" type="primary" icon="el-icon-download" size="mini" @click="downOrder(scope.row.id)">下载</el-button>
              <el-button style="padding: 7px!important;"  type="primary" icon="el-icon-upload2" size="mini" @click="subOrder(scope.row.id)">提交</el-button>
            </template>
          </el-table-column>
          <!-- <el-table-column label="是否启用" align="center" prop="enabled" width="100">
            <template slot-scope="scope">
              <span>{{ scope.row.enabled?'启用':'未启用' }}</span>
            </template>
          </el-table-column> -->
          <el-table-column label="入驻时间" align="center" prop="activeTime" width="200">
            <template slot-scope="scope">
              <span>{{ parseTime(scope.row.gmtCreate, '{y}-{m}-{d} {h}:{i}:{s}') }}</span>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </el-dialog>
    <!-- 新建商户弹窗 -->
    <newMerchantDialog
      :show.sync="newMerchantDialogData.show"
      @updateList="getList"
    >
    </newMerchantDialog>
    <!-- 配置定制信息弹窗 -->
    <configCustomInfoDialog
      :show.sync="configCustomInfoDialogData.show"
      :storeId= "configCustomInfoDialogData.storeId"
      :customizeConfigF = "configCustomInfoDialogData.customizeConfig"
      @config-updated="handleConfigUpdated"
    >
      
    </configCustomInfoDialog>
  </div>
</template>

<script>
import { listMerchant, getMerchant, activeMerchant, forbidMerchant, pushSet, emailSet,fulfillApi,downOrderApi,subOrderApi,syncJSTStoreApi,orderPushSetApi,orderDownloadSetApi, codOrderSetApi } from "@/api/business/merchant";
import { listByMerchantId } from "@/api/business/store";
// 组件
import newMerchantDialog from "./components/newMerchantDialog";
import configCustomInfoDialog from "./components/configCustomInfoDialog.vue";
import Editor from '@/components/Editor';

export default {
  name: "MerchantList",
  components: {
    Editor,
    newMerchantDialog,
    configCustomInfoDialog,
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
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      // 类型数据字典
      statusOptions: [],
      // 状态数据字典
      typeOptions: [],
      // 查询参数
      queryParams: {
        current: 1,
        size: 10,
        email: undefined,
        createBy: undefined,
        active: undefined
      },
      // 表单参数
      form: {},
      //店铺列表
      storeList: [],
      // confirmEnabel: false, //启用客户代码弹窗
      customEnabelForm: {
        merchantCode: '',
        enableId:''// 启用当前id
      },
      customEnabelFormRules: {
        merchantCode: [
            { required: true, message: '请填写客户代码', trigger: 'change' }
          ],
      },
      newMerchantDialogData:{
        show: false
      },
      configCustomInfoDialogData:{
        show: false,
        storeId:'',
        customizeConfig:'',
      }
    };
  },
  created() {
    this.getList();
    this.getDicts("sys_merchant_active").then(response => {
      this.statusOptions = response.data;
    });
  },
  methods: {
    /** 查询列表 */
    getList() {
      this.loading = true;
      listMerchant(this.queryParams).then(response => {
        this.noticeList = response.data.records;
        this.total = parseInt(response.data.total);
        this.loading = false;
      });
    },
    // 状态字典翻译
    statusFormat(row, column) {
      return this.selectDictLabel(this.statusOptions, row.status);
    },
    // 取消按钮
    cancel() {
      this.open = false;
      this.reset();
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
      // this.confirmEnabel = true
      // this.customEnabelForm.enableId = row.id
    },
    addMerchant(){
      this.newMerchantDialogData.show = true
    },
    // 同步聚水潭店铺
    syncJSTStore(){
      this.$message({type: 'success',message: '同步中，请稍后'})
      syncJSTStoreApi().then(res=>{
        this.$message({type: 'success',message: '同步成功'});
      })
    },
    // 商户激活操作更新增加客户代码
    // confirmEnabelHandle(customEnabelFormRef) {
    //   this.$refs[customEnabelFormRef].validate((valid) => {
    //       if (valid) {
    //         activeMerchant(this.customEnabelForm).then(()=>{
    //           this.$message({
    //           type: 'success',
    //           message: '激活成功!'
    //         })
    //         this.getList()
    //         this.confirmEnabel = false
    //         })
    //       } else {
    //         console.log('error submit!!');
    //         return false;
    //       }
    //     })
    //   },
    //   handleClose(){
    //     this.confirmEnabel = false
    //     this.$refs.customEnabelFormRef.resetFields()
    //     this.customEnabelForm.merchantCode = ''
    //   },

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
      this.storeList = []
      listByMerchantId(row.id).then((dt)=>{
        this.storeList = dt.data
      })
    },
    rowActive({row, rowIndex}) {
        if (!row.active) {
          return 'warning-row';
        }
        return '';
      },
    selectOne(index, row){
      console.log(index, row)
      pushSet({id:row.id,pushSet: row.pushSet}).then(dt=>{
        if (dt.code === 200) {
          this.$message({
            type: 'success',
            message: '设置成功!'
          })
        }else {
          this.$message({
            type: 'error',
            message: dt.msg
          })
        }
      })
    },
    selectEmailSet(row){
      emailSet({emailSet: row.emailSet,id: row.id}).then(res=>{
        if(res.code === 200){
          this.$message({
            type: 'success',
            message: '设置成功!'
          })
        }else {
          this.$message({
            type: 'error',
            message: res.msg
          })
        }
      })
    },
    // 标发
    fulfill(id){
      console.log(id)
      fulfillApi(id).then(res=>{
        if(res.code === 200){
          this.$message({
            type: 'success',
            message: '标发成功!'
          })
        }else {
          this.$message({
            type: 'error',
            message: res.msg
          })
        }
      })
    },
    // 下载订单
    downOrder(id){
      console.log('下载订单')
      downOrderApi(id).then(res=>{
        if(res.code === 200){
          this.$message({
            type: 'success',
            message: '下载成功!'
          })
        }else {
          this.$message({
            type: 'error',
            message: res.msg
          })
        }
      })
    },
    // 提交订单
    subOrder(id){
      console.log('提交订单')
      subOrderApi(id).then(res=>{
        if(res.code === 200){
          this.$message({
            type: 'success',
            message: '提交成功!'
          })
        }else {
          this.$message({
            type: 'error',
            message: res.msg
          })
        }
      })
    },
    // 订单下载及提交方式设置
    orderAutoDowanload(data){
      orderDownloadSetApi({orderAutoDowanload: data.orderAutoDowanload,id: data.id}).then(res=>{
        this.$message({ type: 'success',message: '设置成功!'})
      })
    },
    // 是否推送定制信息
    pushCustomizedInfoHandle(data){
      orderPushSetApi({pushCustomizedInfo: data.pushCustomizedInfo,id: data.id}).then(res=>{
        this.$message({ type: 'success',message: '设置成功!'})
      })
    },
    // 是否推送异常sku
    pushExceptionSkuHandle(data){
      orderPushSetApi({pushExceptionSku: data.pushExceptionSku,id: data.id}).then(res=>{
        this.$message({ type: 'success',message: '设置成功!'})
      })
    },
    // 是否下载COD订单
    pushCodOrderHandle(data){
      let params = {
        id: data.id,
        isDownloadCod: data.isDownloadCod
      };
      codOrderSetApi(params).then(res=>{
        this.$message({ type: 'success',message: '设置成功!'})
      })
    },
    // 配置定制信息
    openConfigDialog(data){
      this.configCustomInfoDialogData.show = true;
      this.configCustomInfoDialogData.storeId = data.id;
      this.configCustomInfoDialogData.customizeConfig = data.customizeConfig;
    },
    // 更新配置信息
    handleConfigUpdated(configData){
      const storeIndex = this.storeList.findIndex(store => store.id === configData.storeId);
      if (storeIndex !== -1) {
        this.$set(this.storeList, storeIndex, {
          ...this.storeList[storeIndex],
          customizeConfig: configData.customizeConfig
        });
      }
    }
  },
};
</script>

<style scoped="scoped">
  .el-table .warning-row {
    background: oldlace;
  }

  .el-table .success-row {
    background: #f0f9eb;
  }
  .custom-dialog {
    width: 800px;
    font-size: 14px;
    margin: 0 auto;
    border-radius: 10px;
    position: fixed;
    top: 0;
    right: 0;
    bottom: 0;
    left: 0;
    display: flex;
    justify-content: center;
    align-items: center; /* 垂直居中 */
  }
  /deep/ .custom-dialog .el-dialog__body{
    padding: 4px 20px;
  }
  /deep/ .custom-dialog .el-form-item{
    margin-bottom: 0;
  }
</style>
