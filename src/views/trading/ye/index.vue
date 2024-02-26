<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="商户邮箱" prop="email">
        <el-input v-model="queryParams.email" placeholder="请输入商户邮箱" clearable size="small"
          @keyup.enter.native="handleQuery" />
      </el-form-item>
      <el-form-item label="状态" prop="active">
        <el-select v-model="queryParams.active" placeholder="状态" clearable size="small">
          <el-option v-for="dict in statusOptions" :key="dict.dictValue" :label="dict.dictLabel"
            :value="dict.dictValue" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-table v-loading="loading" :data="noticeList" @selection-change="handleSelectionChange"
      :row-class-name="rowActive">
      <el-table-column label="序号" type="index" show-overflow-tooltip width="50" />
      <el-table-column label="邮箱(账户)" align="center" prop="email" width="200" :show-overflow-tooltip="true" />
      <el-table-column label="用户名" align="center" prop="name" width="200" :show-overflow-tooltip="true" />
      <el-table-column label="余额" align="center" prop="balance" width="100" />
      <el-table-column label="操作" fixed="right" align="center" class-name="small-padding fixed-width">
        <template slot-scope="scope">
          <el-button size="mini" type="text" icon="el-icon-view" @click="detail(scope.row)"
            v-hasPermi="['system:notice:edit']">查看详情</el-button>
          <el-button size="mini" type="text" icon="el-icon-plus" @click="handleUpdate(scope.row, true)"
            v-hasPermi="['system:notice:edit']">增加余额</el-button>
          <el-button size="mini" type="text" icon="el-icon-minus" @click="handleUpdate(scope.row, false)"
            v-hasPermi="['system:notice:remove']">扣减余额</el-button>
        </template>
      </el-table-column>
    </el-table>

    <pagination v-show="total > 0" :total="total" :page.sync="queryParams.current" :limit.sync="queryParams.size"
      @pagination="getList" />
    <el-dialog :title="title" :visible.sync="open" append-to-body width="80%" :close-on-click-modal="false">
      <div>
        <el-table v-loading="loading" :data="recordList" row-key="id" default-expand-all>
          <el-table-column prop="balance" label="金额($)" width="200"></el-table-column>
          <el-table-column label="类型" align="center" prop="status">
            <template slot-scope="scope">
              <span>{{ transType(scope.row)}}</span>
            </template>
          </el-table-column>
          <el-table-column label="操作时间" align="center" prop="gmtCreate">
            <template slot-scope="scope">
              <span>{{ parseTime(scope.row.gmtCreate) }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="adjustRemark" label="备注" width="200"></el-table-column>
        </el-table>
      </div>
      <div>
        <pagination v-show="recordTotal > 0" :total="recordTotal" :page.sync="recordQueryParams.current" :limit.sync="recordQueryParams.size"
          @pagination="recordPageGetList" />
      </div>
    </el-dialog>
    <el-dialog :title="title" :visible.sync="openConfirm" width="600px" append-to-body>
      <el-descriptions title="" :column="1">
        <el-descriptions-item label="商户" label-class-name="my-label" content-class-name="my-content">{{form.merchantName}}</el-descriptions-item>
        <el-descriptions-item label="金额($)">
          <el-input-number v-model="form.balance" :min="1" :max="1000000" label="金额"></el-input-number>
        </el-descriptions-item>
        <el-descriptions-item label="备注">
          <el-input v-model="form.adjustRemark" type="textarea" :rows="2"/>
        </el-descriptions-item>
        <el-descriptions-item label="验证码">
          <el-input v-model="form.vCode" style="width: 100px;float:left;"/>
          <span @click="createCode" id="spancode" style="width: 100px;float:left;">
                <SIdentify :identifyCode="code"></SIdentify>
              </span>
        </el-descriptions-item>
      </el-descriptions>
      <div slot="footer" class="dialog-footer">
        <el-button type="primary" @click="submitForm" :loading="formLoading">确 定</el-button>
        <el-button @click="cancelConfirm">取 消</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { listMerchant } from "@/api/business/merchant";
import { listTrading, getTrading, addTrading, addAdminChangeBalance } from "@/api/product/trading";

import Editor from '@/components/Editor';
import SIdentify  from "@/components/SIdentify";
export default {
  name: "MerchantAccess",
  components: {
    Editor,
    SIdentify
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
      },
      // 表单参数
      form: {},
      //店铺列表
      recordList: [],
      recordTotal: 0,
      recordQueryParams: {
        current: 1,
        size: 10,
        status: 1
      },
      recordLoading: true,
      openConfirm: false,
      code: '',
      type: 0,
      formLoading: false,
    };
  },
  created() {
    this.getList();
    this.getDicts("sys_merchant_active").then(response => {
      this.statusOptions = response.data;
    });
  },
  methods: {
    transType(row){
      // 0:充值 1:下单购买 2:退款 3: 余额提现 4:佣金提现 5:增加余额 6:扣减余额
      if (row.type == 0) {
        return '充值';
      } else if (row.type == 1) {
        return '下单购买';
      } else if (row.type == 2) {
        return '退款';
      } else if (row.type == 3) {
        return '余额提现';
      } else if (row.type == 4) {
        return '佣金提现';
      } else if (row.type == 5) {
        return '增加余额';
      } else if (row.type == 6) {
        return '扣减余额';
      }
    },
    submitForm: function () {
      if (this.code != this.form.vCode) {
        this.msgError('验证码不正确')
        return;
      }
      if (this.form.balance<=0) {
        this.msgError('金额不能小于1')
        return;
      }
      this.formLoading = true;
      addAdminChangeBalance({
        id: this.form.id,
        adjustRemark: this.form.adjustRemark,
        balance: this.form.balance,
        merchantId: this.form.merchantId,
        type: this.type,
        status: 1}).then(resp=>{
        this.getList();
        this.cancelConfirm();
        this.formLoading = false;
      })
    },
    handleUpdate(row, isAdd){
      this.openConfirm = true;
      this.title = isAdd? '增加余额':'扣减余额';
      this.type = isAdd? 5: 6;
      this.form.merchantName = row.name;
      this.form.merchantId = row.id;
      this.form.balance = 0;
      this.createCode();
    },
    cancelConfirm(){
      this.openConfirm = false;
      this.reset();
    },
    createCode() {
      let text = "";
      let possible = "0123456789";
      // 设置验证码长度，
      for( let i=0; i < 4; i++ ){
        text += possible.charAt(Math.floor(Math.random() * possible.length));
      }
      this.code = text
    },
    /** 查询列表 */
    getList() {
      this.loading = true;
      listMerchant(this.queryParams).then(response => {
        this.noticeList = response.data.records;
        this.total = parseInt(response.data.total);
        this.loading = false;
      });
    },
    recordPageGetList(){
      this.recordList = [];
      this.recordGetList(null);
    },
    recordGetList(merchantId){
      this.recordLoading = true;
      // if (this.recordQueryParams.date.length>0) {
      //  this.recordQueryParams.begin = this.recordQueryParams.date[0] + ' 00:00:00'
      //  this.recordQueryParams.end = this.recordQueryParams.date[1] + ' 23:59:59'
      // }
      if (merchantId != null) {
        this.recordQueryParams.merchantId = merchantId;
      }
      listTrading(this.recordQueryParams).then((response) => {
        this.recordList = response.data.records;
        this.recordTotal = parseInt(response.data.total);
        this.recordLoading = false;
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
        merchantName: '',
        merchantId: '',
        balance: 0,
        vCode: '',
        adjustRemark: ''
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
      this.single = selection.length != 1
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
        activeMerchant(id).then(() => {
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
        forbidMerchant(id).then(() => {
          this.$message({
            type: 'success',
            message: '禁用成功!'
          });
          this.getList();
        })
      })
    },
    detail(row) {
      this.open = true;
      this.title = `商户${row.name}的余额变更明细`;
      this.recordGetList(row.id)
    },
    rowActive({ row, rowIndex }) {
      if (!row.active) {
        return 'warning-row';
      }
      return '';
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
</style>