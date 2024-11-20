<!-- 'FinancialInventory',-->
<template>
<div class="app-container">
<el-form :model="queryParams" ref="queryForm" :inline="true" label-width="68px">
  <el-form-item label="客户" prop="dictName">
    <el-input
      v-model="queryParams.dictName"
      placeholder="请输入字典名称"
      clearable
      size="small"
      style="width: 240px"
      @keyup.enter.native="handleQuery"
    />
  </el-form-item>
  <el-form-item label="商品SKU" prop="dictType">
    <el-input
      v-model="queryParams.dictType"
      placeholder="请输入字典类型"
      clearable
      size="small"
      style="width: 240px"
      @keyup.enter.native="handleQuery"
    />
  </el-form-item>
  <el-form-item label="账单日期">
    <el-date-picker
      v-model="dateRange"
      size="small"
      style="width: 240px"
      value-format="yyyy-MM-dd"
      type="daterange"
      range-separator="-"
      start-placeholder="开始日期"
      end-placeholder="结束日期"
    ></el-date-picker>
  </el-form-item>
  <el-form-item>
    <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
    <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
  </el-form-item>
</el-form>

<el-row :gutter="10" class="mb8">
  <el-col :span="1.5">
    <el-button
      type="primary"
      size="mini"
      @click="handleAdd"
      v-hasPermi="['system:dict:add']"
    >重算财务库存</el-button>
  </el-col>
  <el-col :span="1.5">
    <el-button
      type="primary"
      plain
      size="mini"
      @click="handleExport"
    >导出</el-button>
  </el-col>
</el-row>

<el-table v-loading="loading" :data="typeList" >
  <el-table-column type="selection" width="55" align="center" />
  <el-table-column label="账单日期" align="center" prop="dictId" />
  <el-table-column label="客户" align="center" prop="dictName" :show-overflow-tooltip="true" />
  <el-table-column label="SKU编码" align="center" :show-overflow-tooltip="true">
    <template slot-scope="scope">
      <router-link :to="'/dict/type/data/' + scope.row.dictId" class="link-type">
        <span>{{ scope.row.dictType }}</span>
      </router-link>
    </template>
  </el-table-column>
  <el-table-column label="期初库存" align="center" prop="status"  />
  <el-table-column label="发货库存" align="center" prop="remark" :show-overflow-tooltip="true" />
  <el-table-column label="采购入库" align="center" prop="createTime" width="180">
    <template slot-scope="scope">
      <span>{{ parseTime(scope.row.createTime) }}</span>
    </template>
  </el-table-column>
  <el-table-column label="采购中止来货" align="center" prop="createTime" width="180">
    <template slot-scope="scope">
      <span>{{ parseTime(scope.row.createTime) }}</span>
    </template>
  </el-table-column>
  <el-table-column label="售后库存" align="center" prop="status"  />
  <el-table-column label="期末库存" align="center" prop="status"  />
  <el-table-column label="数据生成时间" align="center" prop="status"  />
</el-table>

<pagination
  v-show="total>0"
  :total="total"
  :page.sync="queryParams.pageNum"
  :limit.sync="queryParams.pageSize"
  @pagination="getList"
/>
</div>
</template>

<script>
export default {
  name: "Dict",
  data() {
    return {
      // 遮罩层
      loading: false,
      // 总条数
      total: 0,
      // 字典表格数据
      typeList: [],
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
        pageNum: 1,
        pageSize: 10,

      },
    };
  },
  created() {
    this.$message.warning('当前页面正在开发中...')
  },
  methods: {
    /** 查询列表 */
    getList() {
      this.loading = false;
    },

    // 取消按钮
    cancel() {
      // this.open = false;
      // this.reset();
    },
    // 表单重置
    reset() {

    },
    /** 搜索按钮操作 */
    handleQuery() {
      // this.queryParams.pageNum = 1;
      // this.getList();
    },
    /** 重置按钮操作 */
    resetQuery() {
      // this.dateRange = [];
      // this.resetForm("queryForm");
      // this.handleQuery();
    },
    /** 新增按钮操作 */
    handleAdd() {
      // this.reset();
      // this.open = true;
      // this.title = "添加字典类型";
    },
    /** 导出按钮操作 */
    handleExport() {

    },
  }
};
</script>

<style lang="scss" scoped>

</style>
