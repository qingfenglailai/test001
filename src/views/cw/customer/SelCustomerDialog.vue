<template>
  <div class="app-container">
    <el-dialog ref="tagRef" title="选择客户" :visible.sync="visible" :before-close="handleClose" width="70%" @opened="openDialog">
      <el-form :model="queryParams" ref="queryForm" :inline="true" v-show="showSearch">
      <el-form-item label="客户昵称" prop="nickName">
        <el-input v-model="queryParams.nickName" placeholder="请输入客户昵称" clearable size="small"/>
      </el-form-item>
      <el-form-item label="客户代码" prop="cusCode">
        <el-input v-model="queryParams.cusCode" placeholder="请输入客户代码" clearable size="small" />
      </el-form-item>
      <!-- <el-form-item label="商户邮箱" prop="merchantEmail">
        <el-input v-model="queryParams.merchantEmail" placeholder="请输入商户邮箱" clearable size="small" />
      </el-form-item> -->

      <el-form-item>
        <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-table v-loading="loading" :data="customerList" @selection-change="handleSelectionChange">
      <el-table-column label="序号" type="index" show-overflow-tooltip width="50" />
      <el-table-column type="selection" width="55"></el-table-column>
      <el-table-column label="客户昵称" align="center" prop="cusNickName" min-width="100" />
      <el-table-column label="客户代码" align="center" prop="cusCode" min-width="200" />
      <!-- <el-table-column label="商户邮箱" align="center" prop="merchantEmail" min-width="200" /> -->
      <el-table-column label="状态" align="center" prop="status" min-width="200">
        <template slot-scope="scope">
          <span>{{ parseDict(statusList, scope.row.status) }}</span>
        </template>
      </el-table-column>
      <el-table-column label="客户等级" align="center" prop="level" width="150">
        <template slot-scope="scope">
          <span>{{ parseDict(levelList, scope.row.level) }}</span>
        </template>
      </el-table-column>
      <el-table-column label="来源" align="center" prop="source" width="150" />
    </el-table>

    <pagination v-show="total > 0" :total="total" :page.sync="queryParams.current" :limit.sync="queryParams.size"
      @pagination="getList" />
      <div style="clear: both;"></div>
      <div slot="footer" class="dialog-footer">
        <el-button type="primary" @click="getSel">确 定</el-button>
        <el-button @click="handleClose">取 消</el-button>
      </div>

    </el-dialog>
  </div>
</template>

<script>
import {
  customerGetList
} from "@/api/cw/customer.js";

export default {
  name: "SelCustomerDialog",
  props: {
    visible: {
      type: Boolean,
      default: false
    },
    currentId: {
      type: String,
      default: '0'
    },
    sels: {
      type: Array,
      default: []
    }
  },
  components: {
  },
  data() {
    return {
      isShow: this.visible,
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
      customerList: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      // 查询参数
      queryParams: {
        current: 1,
        size: 10
      },
      // 表单参数
      form: {tagName: ''},
      multipleSelection: [],
      levelList: [
        { 'id': 0, 'name': '新客户' },
        { 'id': 1, 'name': '一星' },
        { 'id': 2, 'name': '二星' },
        { 'id': 3, 'name': '三星' }
      ],
      editLevelList: [
        { 'id': 1, 'name': '一星' },
        { 'id': 2, 'name': '二星' },
        { 'id': 3, 'name': '三星' }
      ],
      statusList: [
        { 'id': 0, 'name': '跟进中' },
        { 'id': 1, 'name': '合作中' },
        { 'id': 2, 'name': '合作终止' },
      ],
      activeList: [
        { 'id': -1, 'name': '未关联' },
        { 'id': 0, 'name': '启用' },
        { 'id': 1, 'name': '禁用' },
      ],
    };
  },
  created() {
    this.getList();
  },
  methods: {
    onSelectAll() {
      this.$refs.tb.clearSelection()
    },
    getSel() {
      var arr = this.multipleSelection;
      if (arr.length == 0) {
        this.$notify.info('请选择客户')
        return false;
      }
      this.$emit('listenCustomerChoise', arr)
    },
    openDialog() {
      this.getList()
    },
    parseDict(dict, value, defaultVale) {
      for (let i = 0; i < dict.length; i++) {
        const el = dict[i];
        if (el.id == value) {
          return el.name;
        }
      }
      return defaultVale;
    },
    /** 查询列表 */
    async getList() {
      this.loading = true;
      this.queryParams.currentId = this.currentId;
      this.queryParams.belongFilter = true;
      const { data } = await customerGetList(this.queryParams);
      this.customerList = data.records.map((item) => {
        item.edit = false;
        return item;
      });
      console.log(this.customerList);
      this.total = parseInt(data.total);
      this.loading = false;
    },
    // 取消按钮
    cancel() {
      this.open = false;
      this.reset();
    },
    // 表单重置
    reset() {
      this.form = {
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
    handleSelectionChange(val) {
      this.multipleSelection = val;
    },
    handleClose() {
      this.$emit('closeDialog')
    },
  }
};
</script>

<style scoped="scoped">
::v-deep .el-table tbody tr:hover>td {
  background-color: #eef3fd !important;
  /* color: #FFFFFF; */
  cursor: pointer;
}

.more_btn thead .el-table-column--selection .cell {
  display: none;
}

.el-table .warning-row {
  background: oldlace;
}

.el-table .success-row {
  background: #f0f9eb;
}
.chk{
  display: block;
  width: 200px;
  float: left;
}
</style>