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
      <!-- <el-form-item label="类型" prop="type">
        <el-select v-model="queryParams.type" placeholder="请选择">
            <el-option
              v-for="item in typeOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value">
            </el-option>
        </el-select>
      </el-form-item> -->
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
        width="260"
      ></el-table-column>
      <el-table-column
        prop="refNo"
        label="订单号"
        width="260"
      ></el-table-column>
      <!-- <el-table-column
        prop="refNo"
        label="关联订单"
        width="200"
      ></el-table-column> -->
      <el-table-column
        prop="balance"
        label="金额"
        width="200"
      ></el-table-column>
       <el-table-column
        label="类型"
        align="center"
        prop="type"
      >
        <template slot-scope="scope">
          <span>{{ transType(scope.row.type) }}</span>
        </template>
      </el-table-column>
      <el-table-column
        label="状态"
        align="center"
        prop="status"
      >
        <template slot-scope="scope">
          <span>{{ transStatus(scope.row.status) }}</span>
        </template>
      </el-table-column>
      <el-table-column
        label="创建时间"
        align="center"
        prop="gmtCreate"
      >
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.gmtCreate) }}</span>
        </template>
      </el-table-column>
       <el-table-column label="操作" align="center" class-name="small-padding fixed-width">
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

    <!-- 添加或修改基础规格对话框 -->
    <el-dialog :title="title" :visible.sync="open" width="600px" append-to-body>
      <el-form ref="form" :model="form" :rules="rules" label-width="80px">
        <el-row>
          <el-col :span="24">
            <el-form-item label="规格名称" prop="name">
              <el-input v-model="form.name" placeholder="请输入基础规格名称" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="24">
            <el-form-item label="规格" prop="rule">
              <div>
                <el-tag
                  :key="tag"
                  v-for="tag in dynamicTags"
                  closable
                  :disable-transitions="false"
                  @close="handleClose(tag)"
                >
                  {{ tag }}
                </el-tag>
                <el-input
                  class="input-new-tag"
                  v-if="inputVisible"
                  v-model="inputValue"
                  ref="saveTagInput"
                  size="small"
                  @keyup.enter.native="handleInputConfirm"
                  @blur="handleInputConfirm"
                >
                </el-input>
                <el-button
                  v-else
                  class="button-new-tag"
                  size="small"
                  @click="showInput"
                  >+ New Tag</el-button
                >
              </div>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button type="primary" @click="submitForm">确 定</el-button>
        <el-button @click="cancel">取 消</el-button>
      </div>
    </el-dialog>
    <merchant-dialog :merchantDialogVisible="isShowM" v-on:listenMerchantDialog="receiveFromMerchantDialog" @closeDialog="closeMerchant"/>
    <order-detail-dialog :orderDetailDialogVisible="isShow" :pid="pid" :detailType ="type" @closeDialog="close"/>
  </div>
</template>

<script>
import { listTrading } from "@/api/product/trading";
import MerchantDialog from '../../business/order/MerchantDialog';
import OrderDetailDialog from '@/views/business/order/OrderDetailDialog';
export default {
  name: "Rule",
  components: {
    MerchantDialog,
    OrderDetailDialog
  },
  data() {
    return {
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
      // 状态数据字典
      statusOptions: [],
      // 查询参数
      queryParams: {
        merchantId: undefined,
        merchantName: undefined,
        status: undefined,
        date: [],
        type: 1,
        status: undefined
      },
      dynamicTags: [],
      inputVisible: false,
      inputValue: '',
      // 表单参数
      form: {},
      // 表单校验
      rules: {
        name: [
          { required: true, message: "基础规格名称不能为空", trigger: "blur" },
        ],
        orderNum: [
          { required: true, message: "显示排序不能为空", trigger: "blur" },
        ],
      },
      isShow: false,
      isShowM: false,
      type: false,
      pid: 0,
      typeOptions: [{
          value: '0',
          label: '充值'
        }, {
          value: '1',
          label: '下单购买'
        }, {
          value: '2',
          label: '退款'
        }, {
          value: '3',
          label: '余额提现'
        }, {
          value: '4',
          label: '佣金提现'
        }],
    };
  },
  created() {
    this.getList();
    this.getDicts("sys_normal_disable").then((response) => {
      this.statusOptions = response.data;
    });
  },
  methods: {
    orderDetail(data) {
        this.pid = data.id
        this.isShow = true
        this.type = true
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
          return '已付款';
          break;
        case 2:
          return '审核未通过';
          break;
        default:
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
    // 表单重置
    reset() {
      this.form = {
        id: undefined,
        name: undefined,
      };
      this.dynamicTags = []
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
    handleAdd(row) {
      this.reset();
      if (row != undefined) {
        this.form.parentId = row.id;
      }
      this.open = true;
      this.title = "添加基础规格";
    },
    /** 修改按钮操作 */
    handleUpdate(row) {
      this.reset();
      getRule(row.id).then((response) => {
        this.form = response.data;
        var rl = response.data.rule.split(',')
        rl.forEach(el => {
          if (el!=null && el!='') {
            this.dynamicTags.push(el)            
          }
        });
        this.open = true;
        this.title = "修改基础规格";
      });
    },
    /** 提交按钮 */
    submitForm: function () {
      this.$refs["form"].validate((valid) => {
        if (valid) {
          var len = this.dynamicTags.length;
          if (len==0) {
            this.msgError('规格不能为空')
            return;
          }
          this.form.rule = this.dynamicTags.join(',')
          if (this.form.id != undefined) {
            updateRule(this.form).then((response) => {
              this.msgSuccess("修改成功");
              this.open = false;
              this.getList();
            });
          } else {
            addRule(this.form).then((response) => {
              this.msgSuccess("新增成功");
              this.open = false;
              this.getList();
            });
          }
        }
      });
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