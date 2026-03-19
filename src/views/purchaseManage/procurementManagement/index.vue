<!--采购单管理-->
<template>
  <div class="app-container procurement-management">
    <!-- 顶部警告提示 -->
    <el-alert
      v-if="titleInfo"
      :title="titleInfo"
      type="warning"
      :closable="false"
      class="top-alert"
    />

    <!-- 搜索表单区域 -->
    <el-form
      :model="queryParams"
      ref="queryForm"
      :inline="true"
      class="search-form"
      @submit.native.prevent
    >
      <div class="search-row">
        <!-- 动态label：采购单号/1688订单号/物流单号 -->
        <el-form-item prop="query1List">
          <template slot="label">
            <el-dropdown trigger="click" @command="handleOrderTypeChange" class="dropdown-label">
              <span class="el-dropdown-link">
                {{ currentOrderTypeLabel }}<i class="el-icon-arrow-down el-icon--right"></i>
              </span>
              <el-dropdown-menu slot="dropdown">
                <el-dropdown-item
                  v-for="item in orderTypeOptions"
                  :key="item.value"
                  :command="item.value"
                >
                  {{ item.label }}
                </el-dropdown-item>
              </el-dropdown-menu>
            </el-dropdown>
          </template>
          <el-input
            v-model="queryParams.query1List"
            placeholder="回车Enter批量搜索"
            clearable
            size="small"
            style="width: 180px"
            @keyup.enter.native="mulHandleQuery(queryParams.query1List,'query1List')"
          />
        </el-form-item>

        <!-- 客户 -->
        <el-form-item label="客户" prop="cusCodeList">
          <el-select
            v-model="queryParams.cusCodeList"
            placeholder="请选择"
            clearable
            filterable
            multiple
            collapse-tags
            size="small"
            style="width: 200px"
            @change="handleQuery"
          >
            <el-option
              v-for="item in customerOptions"
              :key="item.id"
              :label="item.cusCode"
              :value="item.cusCode"
            />
          </el-select>
        </el-form-item>

        <!-- 采购员 -->
        <el-form-item label="采购员" prop="purchaseList">
          <el-select
            v-model="queryParams.purchaseList"
            placeholder="请选择创建人"
            clearable
            filterable
            size="small"
            style="width: 200px"
            @change="handleQuery"
          >
            <el-option
              v-for="item in buyerOptions"
              :key="item.userId"
              :label="item.nickName"
              :value="item.nickName"
            />
          </el-select>
        </el-form-item>

        <!-- 动态label：采购备注/1688备注 -->
        <el-form-item prop="query2List">
          <template slot="label">
            <el-dropdown trigger="click" @command="handleRemarkTypeChange" class="dropdown-label">
              <span class="el-dropdown-link">
                {{ currentRemarkTypeLabel }}<i class="el-icon-arrow-down el-icon--right"></i>
              </span>
              <el-dropdown-menu slot="dropdown">
                <el-dropdown-item
                  v-for="item in remarkTypeOptions"
                  :key="item.value"
                  :command="item.value"
                >
                  {{ item.label }}
                </el-dropdown-item>
              </el-dropdown-menu>
            </el-dropdown>
          </template>
          <el-input
            v-model="queryParams.query2List"
            placeholder="请输入关键词搜索"
            clearable
            size="small"
            style="width: 200px"
            @keyup.enter.native="handleQuery"
          />
        </el-form-item>

        <!-- 采购时间 -->
        <el-form-item label="采购时间" prop="dateRange">
          <el-date-picker
            v-model="queryParams.dateRange"
            type="datetimerange"
            range-separator="~"
            start-placeholder="请选择日期"
            end-placeholder="请选择日期"
            value-format="yyyy-MM-dd"
            size="small"
            style="width: 300px"
            @change="handleQuery"
          />
        </el-form-item>

        <!-- 搜索按钮 -->
        <el-form-item>
          <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">
            搜索
          </el-button>
          <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">
            重置
          </el-button>
        </el-form-item>
      </div>
    </el-form>

    <!-- 操作按钮区域 -->
    <div class="action-buttons">
      <el-button type="primary" size="small" @click="handlePullJST">
        拉取JST采购单
      </el-button>
      <el-button type="success" size="small" @click="handle1688Order">
        1688下单
      </el-button>
      <el-button type="warning"
                 :loading="downloading"
                 size="small" @click="handleExport">
        导出
      </el-button>
    </div>

    <!-- 状态标签切换 -->
    <div class="tabs-container">
      <span
        v-for="tab in statusTabs"
        :key="tab.dictValue"
        :class="['tab-item', { active: activeTab === tab.dictValue }]"
        @click="handleTabChange(tab.dictValue)"
      >
        {{ tab.dictLabel }}
      </span>
    </div>

    <!-- 数据表格 -->
    <el-table
      v-loading="loading"
      :data="tableData"
      border
      ref="tableRef"
      :height="tableHeight"
      :header-cell-style="{ background: '#f5f7fa', color: '#333' }"
      class="data-table"
      highlight-current-row
      :row-key="getRowKey"
      @current-change="handleCurrentChange"
    >
      <!-- 复选框 -->
      <el-table-column width="50" align="center" fixed="left">
        <template slot-scope="scope">
          <el-checkbox
            v-model="scope.row.checked"
            @change="handleCheckboxChange(scope.row)"
          />
        </template>
      </el-table-column>

      <el-table-column prop="cusCode" label="客户" width="100" align="center" show-overflow-tooltip>
        <template slot-scope="scope">
          {{ scope.row.cusCode }}
        </template>
      </el-table-column>

      <el-table-column prop="purchaseOrderNo" label="采购单号" width="150" align="center" show-overflow-tooltip>
        <template slot-scope="scope">
          <span
            style="color: #409EFF; cursor: pointer;"
            @click="handleViewDetail(scope.row)">{{  scope.row.purchaseOrderNo }}</span>
        </template>
      </el-table-column>

      <el-table-column prop="labelList" label="标记多标签" width="120" align="center" show-overflow-tooltip >
        <template slot-scope="scope">
          <span v-if="scope.row.labelList && scope.row.labelList.length > 0">{{ scope.row.labelList.join(',') }}</span>
        </template>
      </el-table-column>

      <el-table-column prop="totalItemQty" label="总商品数量" width="130" align="center" show-overflow-tooltip />

      <el-table-column prop="internalRemark" label="采购备注（内部）" min-width="150" align="center" show-overflow-tooltip />

      <el-table-column prop="status" label="状态" width="100" align="center">
        <template slot-scope="scope">
          <el-tag :type="getStatusType(scope.row.status)" size="mini">
            {{ getDictLabel(scope.row.status, procureManageTypeOptions) }}
          </el-tag>
        </template>
      </el-table-column>

      <el-table-column prop="purchaser" label="采购员" width="100" align="center" show-overflow-tooltip />

      <el-table-column prop="purchaseTime" label="采购时间" width="160" align="center" show-overflow-tooltip />

      <el-table-column prop="address" label="地址" min-width="150" align="center" show-overflow-tooltip />

      <el-table-column label="操作" width="180" align="center" fixed="right">
        <template slot-scope="scope">
          <el-link type="primary" size="small"
                   v-if="scope.row.status === '1'"
                   @click="handleOrder1688(scope.row)">
            1688下单
          </el-link>
          <el-link
            v-if="scope.row.status === '1'"
            type="danger"
            size="small"
            @click="handleInvalidate(scope.row)"
            style="margin-left: 10px"
          >
            作废
          </el-link>
          <el-link
            v-if="scope.row.status === '2'"
            type="success"
            size="small"
            @click="handleActivate(scope.row)"
            style="margin-left: 10px"
          >
            激活
          </el-link>
        </template>
      </el-table-column>
    </el-table>

    <!-- 分页组件 -->
    <div class="paginationbox1">
      <pagination
        v-show="total > 0"
        :total="total"
        :page.sync="queryParams.current"
        :limit.sync="queryParams.size"
        @pagination="getList"
      />
    </div>

    <!-- 采购单详情组件 -->
    <procurement-detail
      :show.sync="detailDrawer.visible"
      :childObjDict="childObjDict"
      :procurement-id="detailDrawer.procurementId"
      :orderId="detailDrawer.orderId"
    />

    <!-- 拉取JST采购单弹框 -->
    <pull-jst-dialog
      :show.sync="pullJstDialog.visible"
      @confirm="handlePullJstConfirm"
    />

    <!-- 批量查询订单 -->
    <MulSearchDialog
      mulTitle="批量查询"
      :show.sync="mulSearchDialogData.show"
      labelText="请输入对应查询内容"
      tipText="提示：每行一个查询内容,换行输入或者逗号分隔多个内容"
      @save="saveMulSearch"
    ></MulSearchDialog>
  </div>
</template>

<script>
/**
 * 采购单管理页面
 * 功能：采购单的查询、管理、导出
 */
import { listMerchantApi } from '@/api/pub/pubApi';
import { listUser } from '@/api/system/user';
import ProcurementDetail from './components/procurementDetail.vue';
import PullJstDialog from './components/pullJstDialog.vue';
import {
  getProcurementListApi,
  exportProcurementApi,
  pullJstProcurementApi,
  updateProcurementStatusApi,
  check1688AccountApi
} from '@/api/purchaseManage/procurementManagement';
import MulSearchDialog
  from "@/views/billManage/billDetails/components/mulSearchDialog.vue";
import {createExportTask} from '@/api/system/downloadHub'
export default {
  name: 'ProcurementManagement',

  components: {
    MulSearchDialog,
    ProcurementDetail,
    PullJstDialog
  },

  data() {
    return {
      mulSearchDialogData: {
        show: false
      },
      downloading: false, // 导出状态
      titleInfo: '', //页面通知
      childObjDict:{
        'status': []
      },
      // ==================== 表格高度 ====================
      tableHeight: 0,

      // ==================== 加载状态 ====================
      loading: false,

      // ==================== 表格数据 ====================
      tableData: [],
      total: 0,
      selectedRows: [],  // 当前选中的行数组

      // ==================== 详情抽屉 ====================
      detailDrawer: {
        visible: false,
        procurementId: null,
        orderId: ''
      },

      // ==================== 拉取JST弹框 ====================
      pullJstDialog: {
        visible: false
      },

      // ==================== 查询参数 ====================
      queryParams: {
        current: 1,
        size: 20,
        query1Type: '1',  // 订单号类型
        query1List: '',                  // 订单号值
        cusCodeList: [],                    // 客户ID
        purchaseList: '',                  // 采购员ID
        query2Type: '1', // 备注类型
        query2List: '',                   // 备注值
        dateRange: [],                // 时间范围
        tableIdx: '1'           // 状态（对应tab）
      },

      // ==================== 下拉选项 ====================
      // 订单号类型选项
      orderTypeOptions: [
        { value: '1', label: '采购单号' },
        { value: '2', label: '1688订单号' },
        { value: '3', label: '物流单号' }
      ],

      // 备注类型选项
      remarkTypeOptions: [
        { value: '1', label: '采购备注' },
        { value: '2', label: '1688备注' }
      ],

      customerOptions: [],  // 客户选项
      buyerOptions: [],     // 采购员选项
      procureManageTypeOptions: [], // 采购单状态    // 采购员选项

      // ==================== 标签页配置 ====================
      activeTab: '1',
      statusTabs: []
    };
  },

  computed: {
    /**
     * 当前订单号类型label
     */
    currentOrderTypeLabel() {
      const item = this.orderTypeOptions.find(
        opt => opt.value === this.queryParams.query1Type
      );
      return item ? item.label : '采购单号';
    },

    /**
     * 当前备注类型label
     */
    currentRemarkTypeLabel() {
      const item = this.remarkTypeOptions.find(
        opt => opt.value === this.queryParams.query2Type
      );
      return item ? item.label : '采购备注';
    }
  },

  created() {
    this.handleCheck1688Account();
    this.initOptions();
    this.getDictData();
    // 根据地址栏参数，查询下单信息 purchaseOrderNo
    let paramsByUrl = this.$route.query;
    if(paramsByUrl.purchaseOrderNo){
      this.queryParams.query1Type = '1';
      this.queryParams.query1List = paramsByUrl.purchaseOrderNo;
      this.handleQuery();
    }else {
      this.getList();
    }
  },
  activated() {
    // 根据地址栏参数，查询下单信息 purchaseOrderNo
    let paramsByUrl = this.$route.query;
    if(paramsByUrl.purchaseOrderNo){
      this.queryParams.query1Type = '1';
      this.queryParams.query1List = paramsByUrl.purchaseOrderNo;
      this.handleQuery();
    }
  },

  mounted() {
    window.addEventListener('resize', this.resetTableHeight);
  },

  beforeDestroy() {
    window.removeEventListener('resize', this.resetTableHeight);
  },

  methods: {
    // ==================== 初始化相关 ====================
/**
 * 1688账号检查
 * **/
    handleCheck1688Account(){
      check1688AccountApi().then(res=>{
        this.titleInfo = res.data.join(',');
      })
},

    /**
     * 初始化下拉选项
     */
    async initOptions() {
      await this.getCustomerOptions();
      await this.getBuyerOptions();
    },

    /**
     * 获取客户选项
     */
    async getCustomerOptions() {
      try {
        const res = await listMerchantApi();
        this.customerOptions = res.data || [];
      } catch (error) {
        console.error('获取客户列表失败:', error);
      }
    },

    /**
     * 获取采购员选项
     */
    async getBuyerOptions() {
      try {
        const res = await listUser();
        this.buyerOptions = res.rows || [];
      } catch (error) {
        console.error('获取采购员列表失败:', error);
      }
    },

    /**
     * 获取字典列表数据
     */
     getDictData() {
      // TODO: 获取字典列表数据
      this.getDicts('procure_manage_type').then(res=>{
        this.procureManageTypeOptions = res.data || [];
        let obj = {dictLabel: '全部', dictValue: '3'};
        this.procureManageTypeOptions.push(obj);
        this.statusTabs = this.procureManageTypeOptions;
        this.childObjDict.status = this.procureManageTypeOptions;
      })
    },

    // ==================== 数据查询相关 ====================

    /**
     * 获取采购单列表
     */
    async getList() {
      this.loading = true;
      try {
        const res = await getProcurementListApi(this.buildQueryParams());
        this.tableData = res.data.records || [];
        this.tableData.forEach(e => {
          e.status = e.status + '';
          // 初始化复选框状态
          this.$set(e, 'checked', false);
        });
        this.total = Number(res.data.total) || 0;
        this.resetTableHeight();
      } catch (error) {
        console.error('获取采购单列表失败:', error);
        this.$message.error('获取列表数据失败');
      } finally {
        this.loading = false;
      }
    },

    /**
     * 构建查询参数
     */
    buildQueryParams() {
      const params = {
        ...this.queryParams
      };

      // 处理日期范围
      if (this.queryParams.dateRange && this.queryParams.dateRange.length === 2) {
        params.startTime = this.queryParams.dateRange[0];
        params.endTime = this.queryParams.dateRange[1];
      }
      return params;
    },

    /**
     * 搜索按钮操作
     */
    handleQuery() {
      this.queryParams.current = 1;
      this.getList();
    },

    /**
     * 重置按钮操作
     */
    resetQuery() {
      this.$refs.queryForm.resetFields();
      this.queryParams = {
        current: 1,
        size: 20,
        query1Type: '1',
        query1List: '',
        cusCodeList: [],
        purchaseList: '',
        query2Type: '1',
        query2List: '',
        dateRange: [],
        tableIdx: '1'
      };
      this.handleTabChange('1');
    },

    // ==================== 下拉切换相关 ====================

    /**
     * 订单号类型切换
     */
    handleOrderTypeChange(type) {
      this.queryParams.query1Type = type;
      this.queryParams.query1List = '';
    },

    /**
     * 备注类型切换
     */
    handleRemarkTypeChange(type) {
      this.queryParams.query2Type = type;
      this.queryParams.query2List = '';
    },

    // ==================== 标签页相关 ====================

    /**
     * 标签页切换
     */
    handleTabChange(tab) {
      this.activeTab = tab;
      this.queryParams.tableIdx = tab;
      this.queryParams.current = 1;
      this.clearSelection();
      this.getList();
    },

    // ==================== 表格相关 ====================

    /**
     * 获取行的唯一标识
     */
    getRowKey(row) {
      return row.id;
    },

    /**
     * 当前行变化事件
     */
    handleCurrentChange(currentRow) {
      // 保留此方法以兼容 el-table 的 current-change 事件
    },

    /**
     * 复选框变化（单选效果）
     */
    handleCheckboxChange(row) {
      if (row.checked) {
        // 选中该行时，先清除其他所有行的选中状态（实现单选效果）
        this.tableData.forEach(item => {
          if (item.id !== row.id) {
            this.$set(item, 'checked', false);
          }
        });
        // 更新选中数组，只保留当前行
        this.selectedRows = [row];
        // 高亮当前行
        this.$refs.tableRef.setCurrentRow(row);
      } else {
        // 取消选中该行
        this.selectedRows = [];
        // 清除高亮
        this.$refs.tableRef.setCurrentRow(null);
      }
    },

    /**
     * 清除选中
     */
    clearSelection() {
      // 清除所有选中状态
      this.tableData.forEach(row => {
        this.$set(row, 'checked', false);
      });
      this.selectedRows = [];
      this.$refs.tableRef.setCurrentRow(null);
    },

    /**
     * 获取状态类型
     */
    getStatusType(status) {
      const typeMap = {
        '1': 'success',
        '2': 'info',
      };
      return typeMap[status] || 'info';
    },

    // ==================== 操作按钮相关 ====================

    /**
     * 拉取JST采购单
     */
    handlePullJST() {
      this.pullJstDialog.visible = true;
    },

    /**
     * 确认拉取JST采购单
     */
    async handlePullJstConfirm(orderNumbers) {
      try {
        this.loading = true;
        await pullJstProcurementApi(orderNumbers);
        this.$message.success('拉取成功');
        this.getList();
      } catch (error) {
        console.error('拉取JST采购单失败:', error);
        this.$message.error('拉取失败');
      } finally {
        this.loading = false;
      }
    },

    /**
     * 1688下单
     */
    handle1688Order() {
      if (!this.selectedRows || this.selectedRows.length === 0) {
        return this.$message.warning('请先选择采购单');
      }
      // 使用第一个选中的行
      const selectedRow = this.selectedRows[0];
      this.$router.push({
        path: '/purchaseNew/placeorder1688',
        query: {
          purchaseOrderNo: selectedRow.purchaseOrderNo
        }
      })
    },

    /**
     * 导出
     */
    async handleExportOld() {
      const queryParamsFlg = this.validateSearchConditions();
      const tableIdxFlg = this.selectedRows.length > 0 ? true : false;
      if(!queryParamsFlg && !tableIdxFlg){
        return this.$message.warning('请先选择采购单或输入检索条件');
      }
      try {
        this.downloading = true;
        const params = this.buildQueryParams();
        if(this.selectedRows.length > 0){
          params.idList = this.selectedRows.map(row => row.id);
        }

        const res = await exportProcurementApi(params);

        const blob = new Blob([res], { type: 'application/vnd.ms-excel' });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `采购单列表_${new Date().getTime()}.xlsx`;
        link.click();
        window.URL.revokeObjectURL(url);
        this.downloading = false;
        this.$message.success('导出成功');
      } catch (error) {
        console.error('导出失败:', error);
        this.$message.error('导出失败');
      }
    },
    /**
     * 按下载任务导出 (暂时不用)
     * **/
    async handleExport() {
      const queryParamsFlg = this.validateSearchConditions();
      const tableIdxFlg = this.selectedRows.length > 0 ? true : false;
      if(!queryParamsFlg && !tableIdxFlg){
        return this.$message.warning('请先选择采购单或输入检索条件');
      }
      try {
        this.downloading = true;
        const paramsByQuery = this.buildQueryParams();
        if(this.selectedRows.length > 0){
          paramsByQuery.idList = this.selectedRows.map(row => row.id);
        }
        const params = {
          // taskName: 'test_purchase_order',
          bizCode: 'purchase_order',
          requestParams: paramsByQuery
        };
        const res = await createExportTask(params);
        this.downloading = false;
        if(res.success){
          this.$message.success('导出任务创建成功,稍后可在下载中心查看');
        }else {
          this.$message.error('导出任务创建失败');
        }
      } catch (error) {
        console.error('导出失败:', error);
        this.$message.error('导出任务创建失败');
      }
    },

    /**
     * 查看详情
     */
    handleViewDetail(row) {
      this.$refs.tableRef.setCurrentRow(row);
      this.detailDrawer.procurementId = row.id;
      this.detailDrawer.orderId = row.purchaseOrderNo;
      this.detailDrawer.visible = true;
    },

    /**
     * 1688下单操作
     */
    handleOrder1688(row) {
      this.$refs.tableRef.setCurrentRow(row);
      this.$router.push({
        path: '/purchaseNew/placeorder1688',
        query:{
          purchaseOrderNo: row.purchaseOrderNo
        }
      })
    },

    /**
     * 作废操作
     */
    handleInvalidate(row) {
      // 设置高亮
      this.$refs.tableRef.setCurrentRow(row);

      this.$confirm('确定要作废该采购单吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(async () => {
          try {
            await updateProcurementStatusApi({ id: row.id, status: 2 });
            this.$message.success('作废成功');
            this.clearSelection();
            this.getList();
          } catch (error) {
            console.error('作废失败:', error);
            this.$message.error('作废失败');
            this.clearSelection();
          }
        })
        .catch(() => {
          // 取消操作，清除高亮
          this.clearSelection();
        });
    },

    /**
     * 激活操作
     */
    handleActivate(row) {
      // 设置高亮
      this.$refs.tableRef.setCurrentRow(row);

      this.$confirm('确定要激活该采购单吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(async () => {
          try {
            await updateProcurementStatusApi({ id: row.id, status: 1 });
            this.$message.success('激活成功');
            this.clearSelection();
            this.getList();
          } catch (error) {
            console.error('激活失败:', error);
            this.$message.error('激活失败');
            this.clearSelection();
          }
        })
        .catch(() => {
          // 取消操作，清除高亮
          this.clearSelection();
        });
    },

    /**单号批量搜索**/
    mulHandleQuery(data,type) {
      if(!data){
        this.mulType = type;
        this.mulSearchDialogData.show = true;
      } else {
        this.handleQuery();
      }
    },
    // 批量查询
    saveMulSearch(data) {
      this.queryParams.query1List = data.replace(/[，\n]/g, ",");
      this.handleQuery();
      this.mulSearchDialogData.show = false;
    },
    // ==================== 表格高度自适应 ====================
    /**
     * 重置表格高度
     */
    resetTableHeight() {
      this.$nextTick(() => {
        const alertHeight = document.querySelector('.top-alert')?.clientHeight || 0;
        const formHeight = document.querySelector('.search-form')?.clientHeight || 0;
        const actionHeight = document.querySelector('.action-buttons')?.clientHeight || 0;
        const tabsHeight = document.querySelector('.tabs-container')?.clientHeight || 0;
        const paginationHeight = document.querySelector('.paginationbox1')?.clientHeight || 0;
        const totalHeight = alertHeight + formHeight + actionHeight + tabsHeight + paginationHeight + 245;
        this.tableHeight = `calc(100vh - ${totalHeight}px)`;

        if (this.$refs.tableRef) {
          this.$refs.tableRef.doLayout();
        }
      });
    },
    /**
     * 验证搜索条件是否有输入内容
     * **/
    validateSearchConditions() {
      const keyList = ['cusCodeList', 'dateRange', 'purchaseList', 'query1List', 'query2List'];
      if(this.queryParams.dateRange === null){
        this.$set(this.queryParams, 'dateRange', []);
      }
      for (let i = 0; i < keyList.length; i++) {
        let key = keyList[i];
        // 根据 this.queryParams[key] 值得到的是数组还是字符串自动区分, 数据时候等于0 为空, 字符串时空字符 表示false
        if(Array.isArray(this.queryParams[key]) && this.queryParams[key].length > 0){
          return true;
        }
        if(typeof this.queryParams[key] === 'string' && this.queryParams[key]){
          return true;
        }
      }
      return false;
    },
  }
};
</script>

<style scoped lang="scss">
.procurement-management {
  padding: 15px;
  background-color: #fff;

  /* 顶部警告样式 */
  .top-alert {
    margin-bottom: 15px;
  }

  /* 搜索表单样式 */
  .search-form {
    margin-bottom: 15px;

    .search-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;

      .el-form-item {
        margin-bottom: 10px;
        margin-right: 15px;
      }
    }

    /* 下拉label样式 */
    .dropdown-label {
      .el-dropdown-link {
        cursor: pointer;
        color: #606266;
        font-size: 14px;

        &:hover {
          color: #409eff;
        }

        .el-icon--right {
          margin-left: 3px;
        }
      }
    }
  }

  /* 操作按钮区域 */
  .action-buttons {
    margin-bottom: 15px;

    .el-button {
      margin-right: 10px;
    }
  }

  /* 标签页样式 */
  .tabs-container {
    margin-bottom: 15px;
    border-bottom: 1px solid #e4e7ed;

    .tab-item {
      display: inline-block;
      padding: 8px 20px;
      cursor: pointer;
      color: #606266;
      font-size: 14px;
      transition: all 0.3s;
      border-bottom: 2px solid transparent;
      margin-bottom: -1px;

      &:hover {
        color: #409eff;
      }

      &.active {
        color: #409eff;
        border-bottom-color: #409eff;
      }
    }
  }

  /* 表格样式 */
  .data-table {
    ::v-deep .el-table__header th {
      background-color: #f5f7fa !important;
      font-weight: 600;
      color: #333;
    }

    /* 当前行高亮样式 */
    ::v-deep .el-table__body tr.current-row > td {
      background-color: #ecf5ff !important;
      color: #409eff;
    }

    /* 单选框样式 */
    ::v-deep .el-radio__label {
      display: none;
    }
  }

  /* 分页容器 */
  .paginationbox1 {
    margin-top: 15px;
  }
}
</style>
