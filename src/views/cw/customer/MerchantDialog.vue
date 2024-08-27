<template>
  <div class="app-container">
    <el-dialog
            ref="merchantDialogRef"
            :visible.sync="merchantDialogVisible"
            :before-close="handleClose"
            width="950px"
            title="关联商户"
            @opened="openDialog">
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
        <el-form-item style="margin-bottom:0;display:none;">
           <el-input></el-input>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
          <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
        </el-form-item>
      </el-form>

      <el-table v-loading="loading" :data="noticeList"  ref="tb" @row-click="handleSelectionChange" :row-style="getRowStyle">
        <!-- <el-table-column
          type="selection"
          width="55">
        </el-table-column> -->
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
        <el-table-column label="电话" align="center" prop="phone" width="150" />
        <el-table-column label="WhatsApp" align="center" prop="whatsapp" width="150" />
        <el-table-column label="联系邮箱" align="center" prop="contactEmail" min-width="100" />
        <el-table-column label="操作" fixed="right" align="center" class-name="small-padding fixed-width" min-width="100">
        <template slot-scope="scope">
              <el-button v-if="scope.row.customerId == customerId" 
              class="Btn" size="mini" @click.native.stop="cancelMerchant(scope)" type="text" slot="reference">取消关联</el-button>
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
      <!-- <div slot="footer" class="dialog-footer">
        <el-button type="primary" @click="getSel">确 定</el-button>
        <el-button @click="handleClose">取 消</el-button>
      </div> -->

    </el-dialog>
  </div>
</template>

<script>
import { listMerchant, getMerchant, activeMerchant, forbidMerchant } from "@/api/business/merchant";
import { customerMerchantGetList,cancelBindMerchant } from "@/api/cw/customer.js";
import { listByMerchantId } from "@/api/business/store";

export default {
  name: "MerchantDialog",
  props:{
    merchantDialogVisible:{
      type: Boolean,
      default: false
    },
    customerId: {
      type: String,
      default: ''
    },
    merchantId:{
      type: String,
      default: ''
    }
  },
  components: {
  },
  data() {
    return {
      isShow: this.merchantDialogVisible,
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
      // 查询参数
      queryParams: {
        current: 1,
        size: 10,
        email: undefined,
        active: undefined
      },
      // 表单参数
      form: {},
      //店铺列表
      storeList: []
    };
  },
  created() {
    this.getList();
    this.getDicts("sys_merchant_active").then(response => {
      this.statusOptions = response.data;
    });
  },
  methods: {
    getRowStyle({ row }) {
      // 根据条件设置行样式
      if (row.customerId != null && row.customerId != 0 && row.id != this.merchantId && row.customerId != this.customerId) {
        return { 
          backgroundColor: '#f5f5f5', // 设置灰色背景
          cursor: 'not-allowed', // 设置禁止点击的光标样式
          'pointer-events': 'none' // 禁止鼠标点击事件
        }; // 设置灰色背景
      }
      return {};
    },
    cancelMerchant(scope){
      this.$confirm('确认取消关联当前商户吗?', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          cancelBindMerchant(this.customerId, scope.row.id).then(response => {
            this.$message.success("取消关联成功");
            this.getList();
            this.$emit('listenMerchantDialog','cancel')
            this.handleClose()
          });
          });
    },
    handleSelectionChange(val){
      // if(val.length > 1){
      //   this.$refs.tb.clearSelection()
      //   this.$refs.tb.toggleRowSelection(val.pop())
      // }else{
      //   this.chek = val;
      // }  
      if (val.customerId == this.customerId) {
        return;
      }
      if (val.customerId != null && val.customerId != 0) {
        this.$notify.info('当前商户已绑定，请选择其他商户')
        return;
      }
      this.$confirm('确认关联当前商户吗?', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          this.$emit('listenMerchantDialog',val)
          this.handleClose()
        });
    },
    onSelectAll () {
      this.$refs.tb.clearSelection()
    },
    getSel(){
      const _selectData = this.$refs.tb.selection
      console.log(_selectData);
      if (_selectData.length==0) {
        this.$notify.info('请选择商户')
        return false;
      }
      //todo:ddd
      this.$emit('listenMerchantDialog',_selectData[0])
      // this.handleClose()
    },
    openDialog(){
      this.getList()
    },
    /** 查询列表 */
    getList() {
      this.loading = true;
      this.queryParams.customerId = this.customerId;
      customerMerchantGetList(this.queryParams).then(response => {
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
      console.log(123)
      this.queryParams.current = 1;
      this.queryParams.customerId = this.customerId;
      this.getList();
    },
    /** 重置按钮操作 */
    resetQuery() {
      this.resetForm("queryForm");
      this.handleQuery();
    },
    // 多选框选中数据
    // handleSelectionChange(selection) {
    //   this.ids = selection.map(item => item.noticeId)
    //   this.single = selection.length!=1
    //   this.multiple = !selection.length
    // },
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
    handleClose(){
        this.$emit('closeDialog')
    },
  }
};
</script>

<style scoped="scoped">
 ::v-deep .el-table tbody tr:hover > td {
    background-color: #eef3fd !important;
    /* color: #FFFFFF; */
    cursor: pointer;
 }
  .more_btn thead .el-table-column--selection .cell{
    display: none;
  }
  .el-table .warning-row {
    background: oldlace;
  }

  .el-table .success-row {
    background: #f0f9eb;
  }
</style>