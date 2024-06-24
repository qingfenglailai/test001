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
      <el-form-item>
        <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-table v-loading="loading" :data="noticeList" @selection-change="handleSelectionChange">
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
      <el-table-column fixed="right" label="操作" align="center" class-name="small-padding fixed-width">
        <template slot-scope="scope">
          <el-button
            size="mini"
            type="text"
            icon="el-icon-view"
            @click="detail(scope.row)"
            v-hasPermi="['system:notice:edit']"
          >商铺列表</el-button>
          <el-button v-if="!scope.row.active"
            size="mini"
            type="text"
            icon="el-icon-unlock"
            @click="handleActive(scope.row)"
            v-hasPermi="['system:notice:edit']"
          >启用</el-button>
          <el-button v-if="scope.row.active"
            size="mini"
            type="text"
            icon="el-icon-lock"
            @click="handleInActive(scope.row)"
            v-hasPermi="['system:notice:remove']"
          >禁用</el-button>
        </template>
      </el-table-column>
    </el-table>
    <!-- 启动确认框 -->
    <el-dialog 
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
    </el-dialog>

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
          <el-table-column label="店铺名称" align="center" prop="name" width="100" />
          <el-table-column label="店铺地址" align="center" prop="url" width="200" :show-overflow-tooltip="true">
            <template slot-scope="scope">
              <el-link :href="scope.row.url" target="_blank">{{scope.row.url}}</el-link>
            </template>
          </el-table-column>
          <el-table-column label="来源" align="center" prop="source" width="100" />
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
  </div>
</template>

<script>
import { listMerchant, getMerchant, activeMerchant, forbidMerchant } from "@/api/business/merchant";
import { listByMerchantId } from "@/api/business/store";

import Editor from '@/components/Editor';

export default {
  name: "MerchantAccess",
  components: {
    Editor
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
      // 查询参数
      queryParams: {
        current: 1,
        size: 10,
        email: undefined,
        active: 0
      },
      // 表单参数
      form: {},
      //店铺列表
      storeList: [],
      confirmEnabel: false, //启用客户代码弹窗
      customEnabelForm: {
        merchantCode: '',
        enableId:''// 启用当前id
      },
      customEnabelFormRules: {
        merchantCode: [
            { required: true, message: '请填写客户代码', trigger: 'change' }
          ],
      },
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
      // const id = row.id
      // this.$confirm('确认激活当前商户账户吗?', '提示', {
      //     confirmButtonText: '确定',
      //     cancelButtonText: '取消',
      //     type: 'warning'
      //   }).then(() => {
      //     activeMerchant(id).then(()=>{
      //       this.$message({
      //       type: 'success',
      //       message: '激活成功!'
      //     });
      //     this.getList();
      //     })
      //   })
      this.confirmEnabel = true
      this.customEnabelForm.enableId = row.id
    },
    // 商户激活操作更新增加客户代码
    confirmEnabelHandle(customEnabelFormRef) {
      this.$refs[customEnabelFormRef].validate((valid) => {
          if (valid) {
            activeMerchant(this.customEnabelForm).then(()=>{
              this.$message({
              type: 'success',
              message: '激活成功!'
            })
            this.getList()
            // this.$refs[customEnabelFormRef].resetFields()
            this.confirmEnabel = false
            //  this.customEnabelForm.merchantCode = ''
            })
          } else {
            console.log('error submit!!');
            return false;
          }
        })
      },
      handleClose(){
        this.confirmEnabel = false
        this.$refs.customEnabelFormRef.resetFields()
        this.customEnabelForm.merchantCode = ''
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
      }
  }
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