<template>
  <div class="app-container">
    <el-form
      :model="queryParams"
      ref="queryForm"
      :inline="true"
      v-show="showSearch"
    >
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
      <el-form-item label="状态" prop="status">
        <el-select v-model="queryParams.status" placeholder="请选择">
            <el-option
              v-for="item in statusOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value">
            </el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="日期" prop="date">
         <el-date-picker
          v-model="queryParams.date"
          type="daterange"
          value-format="yyyy-MM-dd"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期">
        </el-date-picker>
      </el-form-item>
      <el-form-item>
        <el-button
          type="primary"
          icon="el-icon-search"
          size="mini"
          @click="handleQuery"
          >搜索</el-button
        >
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery"
          >重置</el-button
        >
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <right-toolbar
        :showSearch.sync="showSearch"
        @queryTable="getList"
      ></right-toolbar>
    </el-row>

    <el-table
      v-loading="loading"
      :data="cateList"
      row-key="id"
      default-expand-all
      :tree-props="{ children: 'children', hasChildren: 'hasChildren' }"
    >
      <el-table-column
        prop="merchantName"
        label="商户名"
        width="160"
      ></el-table-column>
      <el-table-column
        prop="balance"
        label="提现金额($)"
        width="200"
      ></el-table-column>
       <el-table-column
        label="状态"
        align="center"
        prop="status"
      >
        <template slot-scope="scope">
          <span>{{ parseStatus(scope.row.status) }}</span>
        </template>
      </el-table-column>
      <el-table-column
        label="类型"
        align="center"
        prop="status"
      >
        <template slot-scope="scope">
          <span>提现</span>
        </template>
      </el-table-column>
      <el-table-column
        label="提交时间"
        align="center"
        prop="gmtCreate"
      >
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.gmtCreate) }}</span>
        </template>
      </el-table-column>
      <el-table-column
        label="操作"
        align="center"
        class-name="small-padding fixed-width"
      >
        <template slot-scope="scope">
          <el-button
            size="mini"
            type="text"
            icon="el-icon-edit"
            @click="handleDetail(scope.row)"
            >详情</el-button
          >
          <el-button v-show="scope.row.status == 0"
            size="mini"
            type="text"
            icon="el-icon-edit"
            @click="handleUpdate(scope.row)"
            >确认提现</el-button
          >
        </template>
      </el-table-column>
    </el-table>

    <!-- 添加或修改基础规格对话框 -->
    <el-dialog :title="title" :visible.sync="open" width="600px" append-to-body>
      <el-descriptions title="" :column="1" border>
        <el-descriptions-item label="商户" label-class-name="my-label" content-class-name="my-content">{{form.merchantName}}</el-descriptions-item>
        <el-descriptions-item label="状态">{{parseStatus(form.status)}}</el-descriptions-item>
        <el-descriptions-item label="银行信息">
          <p>国家简码: <span style="font-weight: bold;">{{form.bank.countryId}}</span></p>
          <p>银行: <span style="font-weight: bold;">{{form.bank.bank}}</span></p>
          <p>swiftCode: <span style="font-weight: bold;">{{form.bank.swiftCode}}</span></p>
          <p>账户: <span style="font-weight: bold;">{{form.bank.account}}</span></p>
          <p>卡号: <span style="font-weight: bold;">{{form.bank.card}}</span></p>
        </el-descriptions-item>
        <el-descriptions-item label="提现金额($)">{{form.balance}}</el-descriptions-item>
        <el-descriptions-item label="提交时间">{{form.gmtCreate}}</el-descriptions-item>
        <el-descriptions-item label="备注">{{form.remark}}</el-descriptions-item>
        <el-descriptions-item label="审核备注">{{form.adjustRemark}}</el-descriptions-item>
        <el-descriptions-item label="审核时间">{{form.gmtAdjust}}</el-descriptions-item>
      </el-descriptions>
      <div slot="footer" class="dialog-footer">
        <!-- <el-button type="primary" @click="submitForm">确 定</el-button> -->
        <el-button @click="cancel">取 消</el-button>
      </div>
    </el-dialog>
    <el-dialog :title="title" :visible.sync="openConfirm" width="600px" append-to-body>
      <el-descriptions title="" :column="1" border>
        <el-descriptions-item label="商户" label-class-name="my-label" content-class-name="my-content">{{form.merchantName}}</el-descriptions-item>
        <el-descriptions-item label="银行信息">
          <p>国家简码: <span style="font-weight: bold;">{{form.bank.countryId}}</span></p>
          <p>银行: <span style="font-weight: bold;">{{form.bank.bank}}</span></p>
          <p>swiftCode: <span style="font-weight: bold;">{{form.bank.swiftCode}}</span></p>
          <p>账户: <span style="font-weight: bold;">{{form.bank.account}}</span></p>
          <p>卡号: <span style="font-weight: bold;">{{form.bank.card}}</span></p>
        </el-descriptions-item>
        <el-descriptions-item label="金额($)">{{form.balance}}</el-descriptions-item>
        <el-descriptions-item label="审核操作">
          <el-radio-group v-model="form.status" @change="handleChange">
          <el-radio :label="1">通过</el-radio>
          <el-radio :label="2">拒绝</el-radio>
        </el-radio-group>
        </el-descriptions-item>
        <el-descriptions-item label="审核备注">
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
        <el-button type="primary" @click="submitForm">确 定</el-button>
        <el-button @click="cancelConfirm">取 消</el-button>
      </div>
    </el-dialog>
    <merchant-dialog :merchantDialogVisible="isShowM" v-on:listenMerchantDialog="receiveFromMerchantDialog" @closeDialog="closeMerchant"/>
  </div>
</template>

<script>
import { listTrading, getTrading, adjustBalanceTx } from "@/api/product/trading";
import MerchantDialog from '../../business/order/MerchantDialog';
import SIdentify  from "@/components/SIdentify";

export default {
  name: "Rule",
  components: {
    MerchantDialog,
    SIdentify
  },
  data() {
    return {
      code: '',
      // 遮罩层
      loading: true,
      // 显示搜索条件
      showSearch: true,
      // 表格树数据
      cateList: [],
      // 基础规格树选项
      cateOptions: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      openConfirm: false,
      // 查询参数
      queryParams: {
        id: undefined,
        merchantId: undefined,
        merchantName: undefined,
        status: undefined,
        date: [],
        type: 2
      },
      dynamicTags: [],
      inputVisible: false,
      inputValue: '',
      // 表单参数
      form: {
        adjust: 1,
        bank: {},
      },
      // 表单校验
      rules: {
        name: [
          { required: true, message: "基础规格名称不能为空", trigger: "blur" },
        ],
        orderNum: [
          { required: true, message: "显示排序不能为空", trigger: "blur" },
        ],
      },
      isShowM: false,
      statusOptions: [{
          value: '0',
          label: '待审核'
        }, {
          value: '1',
          label: '审核通过'
        }, {
          value: '2',
          label: '审核拒绝'
        }],
    };
  },
  created() {
    this.getList();
  },
  methods: {
    createCode() {
      let text = "";
      let possible = "0123456789";
      // 设置验证码长度，
      for( let i=0; i < 4; i++ ){
        text += possible.charAt(Math.floor(Math.random() * possible.length));
      }
      this.code = text
    },
    transType(type){
      var rest = ''
      this.typeOptions.forEach(m=>{
        if (m.value == type) {
          rest = m;
          return;
        }
      })
      return rest.label;
    },
    transStatus(status){
      switch (status) {
        case 0:
          return '待审核';
          break;
        case 1:
          return '审核通过';
          break;
        case 2:
          return '审核未通过';
          break;
        default:
          break;
      }
    },
    parseStatus(status){
      switch (status) {
        case 0:
          return '待审核';
          break;
        case 1:
          return '审核通过';
          break;
        case 2:
          return '审核拒绝';
          break;
        default:
          return '';
          break;
      }
    },
    /** 查询基础规格列表 */
    getList() {
      this.loading = true;
      if (this.queryParams.date.length>0) {
       this.queryParams.begin = this.queryParams.date[0] + ' 00:00:00'
       this.queryParams.end = this.queryParams.date[1] + ' 23:59:59'
      }
      listTrading(this.queryParams).then((response) => {
        this.cateList = response.data.records;
        this.total = parseInt(response.data.total);
        this.loading = false;
      });
    },
    /** 转换基础规格数据结构 */
    normalizer(node) {
      // debugger;
      if (node.children && !node.children.length) {
        delete node.children;
      }
      return {
        id: node.id,
        label: node.name,
        children: node.children,
      };
    },
    // 字典状态字典翻译
    statusFormat(row, column) {
      return this.selectDictLabel(this.statusOptions, row.status);
    },
    // 取消按钮
    cancel() {
      this.open = false;
      this.reset();
    },
    cancelConfirm(){
      this.openConfirm = false;
      this.reset();
    },
    // 表单重置
    reset() {
      this.form = {
        adjust: 1,
        bank: {}
      };
      this.resetForm("form");
    },
    clkShowM(){
      this.isShowM = true
      console.log(11)
    },
    closeMerchant(){
      this.isShowM = false
    },
    clearMerchant(){
      this.queryParams.merchantId=''
      this.queryParams.merchantName=''
    },
    receiveFromMerchantDialog(query){
      // console.log('query', query)
      this.queryParams.merchantId = query.id
      this.queryParams.merchantName = query.name
    },
    /** 搜索按钮操作 */
    handleQuery() {
      this.getList();
    },
    /** 重置按钮操作 */
    resetQuery() {
      this.resetForm("queryForm");
      this.handleQuery();
    },
    /** 新增按钮操作 */
    handleDetail(row) {
      this.reset();
      // if (row != undefined) {
      //   this.form = row;
      // }
      getTrading(row.id).then(resp=>{
        this.form = resp.data;
        this.form.merchantName = row.merchantName;
      })
      this.open = true;
      this.title = "查看提现详情";
    },
    /** 修改按钮操作 */
    handleUpdate(row) {
      this.reset();
      this.openConfirm = true;
      this.title = "审核提现信息";
      // this.form = row;
      getTrading(row.id).then(resp=>{
        this.form = resp.data;
        this.form.status = 1;
        this.form.merchantName = row.merchantName;
      })
      this.createCode();
    },
    handleChange() {
      this.$forceUpdate()
    },
    /** 提交按钮 */
    submitForm: function () {
      if (this.code != this.form.vCode) {
        this.msgError('验证码不正确')
        return;
      }
      this.$confirm('确认当前操作吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        adjustBalanceTx({id: this.form.id,
          adjustRemark: this.form.adjustRemark,
          status: this.form.status}).then(resp=>{
            this.getList();
            this.openConfirm = false;
          })
      })
    },
    /** 删除按钮操作 */
    handleDelete(row) {
      this.$confirm('是否确认删除名称为"' + row.name + '"的数据项?', "警告", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(function () {
          return delRule(row.id);
        })
        .then(() => {
          this.getList();
          this.msgSuccess("删除成功");
        });
    },
    handleClose(tag) {
        this.dynamicTags.splice(this.dynamicTags.indexOf(tag), 1);
      },
      showInput() {
        this.inputVisible = true;
        this.$nextTick(_ => {
          this.$refs.saveTagInput.$refs.input.focus();
        });
      },

      handleInputConfirm() {
        let inputValue = this.inputValue;
        if (inputValue) {
          this.dynamicTags.push(inputValue);
        }
        this.inputVisible = false;
        this.inputValue = '';
      }
  },
};
</script>

<style>
  .el-tag + .el-tag {
    margin-left: 10px;
  }
  .button-new-tag {
    margin-left: 10px;
    height: 32px;
    line-height: 30px;
    padding-top: 0;
    padding-bottom: 0;
  }
  .input-new-tag {
    width: 90px;
    margin-left: 10px;
    vertical-align: bottom;
  }
</style>