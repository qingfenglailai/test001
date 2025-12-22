<!--工单中心-->
<template>
  <div class="ticket-center">
    <!-- 顶部标签页 -->
    <el-tabs v-model="searchForm.queryType" class="ticket-tabs" @tab-click="handleTabsClick">
      <el-tab-pane label="全部" name="0">
        <template slot="label">
          全部
        </template>
      </el-tab-pane>
      <el-tab-pane label="待我处理" name="1">
        <template slot="label">
          待我处理
          <el-badge :value="countInfo.pendingForMe" class="tab-badge" type="danger" v-if="countInfo.pendingForMe > 0" />
        </template>
      </el-tab-pane>
      <el-tab-pane label="我发起的" name="2">
        <template slot="label">
          我发起的
          <el-badge :value="countInfo.createdByMe" class="tab-badge" type="danger" v-if="countInfo.createdByMe > 0" />
        </template>
      </el-tab-pane>
      <el-tab-pane label="抄送我的" name="3">
        <template slot="label">
          抄送我的
          <el-badge :value="countInfo.copiedToMe" class="tab-badge" type="danger" v-if="countInfo.copiedToMe > 0" />
        </template>
      </el-tab-pane>
    </el-tabs>

   <div ref="queryForm">
    <!-- 搜索栏 -->
    <div class="search-bar">
      <el-form
        :model="searchForm"
        ref="searchForm"

        label-width="80px"
        class="search-form"
      >
        <el-row :gutter="0">
          <el-col :span="6">
            <el-form-item label="工单分类" prop="category">
              <el-select v-model="searchForm.category" placeholder="工单分类" clearable
                         @change="handleSearch"
                         style="width: 100%" size="small">
                <el-option
                  v-for="(item, index) in categoryOptions" :key="index"
                  :label="item.dictLabel" :value="item.dictValue" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="工单状态" prop="status">
              <el-select v-model="searchForm.status" placeholder="工单状态" clearable style="width: 100%" size="small" @change="handleSearch">
                <el-option
                  v-for="(item, index) in statusOptions" :key="index"
                  :label="item.dictLabel" :value="item.dictValue" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="优先级" prop="priority">
              <el-select v-model="searchForm.priority" placeholder="优先级" clearable style="width: 100%" size="small" @change="handleSearch">
                <el-option
                  v-for="(item, index) in priorityOptions" :key="index"
                  :label="item.dictLabel" :value="item.dictValue" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="提醒类型" prop="promptType">
              <el-select v-model="searchForm.promptType" placeholder="请选择提醒类型" clearable style="width: 100%" size="small" @change="handleSearch">
                <el-option
                  v-for="(item, index) in promptTypeOptions" :key="index"
                  :label="item.dictLabel" :value="item.dictValue" />
              </el-select>
            </el-form-item>
          </el-col>
           <el-col :span="6">
             <el-form-item label="" prop="title" class="searchinput-group">
               <div class="search-input-group">
                 <el-dropdown @command="handleSearchTypeChange" trigger="click" class="search-dropdown" size="small">
                   <span type="primary" plain class="dropdown-button">
                     {{ searchTypeLabel }} <i class="el-icon-arrow-down el-icon--right"></i>
                   </span>
                   <el-dropdown-menu slot="dropdown">
                     <el-dropdown-item command="title" :class="{ 'active': searchForm.searchType === 'title' }">
                       <i class="el-icon-document"></i> 工单标题
                     </el-dropdown-item>
                     <el-dropdown-item command="ticketCode" :class="{ 'active': searchForm.searchType === 'ticketCode' }">
                       <i class="el-icon-tickets"></i> 工单ID
                     </el-dropdown-item>
                   </el-dropdown-menu>
                 </el-dropdown>
                 <el-input
                   v-if="searchForm.searchType === 'title'"
                   v-model="searchForm.title"
                   placeholder="请输入工单标题"
                   clearable
                   size="small"
                   @keyup.enter.native="handleSearch"
                   class="search-input"
                 />
                 <el-input
                   v-if="searchForm.searchType === 'ticketCode'"
                   v-model="searchForm.ticketCode"
                   placeholder="输入工单ID,回车键批量检索"
                   clearable
                   size="small"
                   @keyup.enter.native="handleMultSearch"
                   class="search-input"
                 />
               </div>
             </el-form-item>
           </el-col>
          <el-col :span="6">
            <el-form-item label="时间范围" prop="timeRange">
              <el-date-picker
                class="width100"
                size="small"
                v-model="searchForm.timeRange"
                type="datetimerange"
                :picker-options="pickerOptions"
                range-separator="至"
                start-placeholder="开始日期"
                end-placeholder="结束日期"
                :value-format="'yyyy-MM-dd HH:mm'"
                :format="'yyyy-MM-dd HH:mm'"
                align="right"
              @change="handleSearch">
              </el-date-picker>
            </el-form-item>
          </el-col>
          <el-col :span="4">
            <el-form-item label-width="0">
              <el-button size="small" type="primary" style="margin-left: 15px;" @click="handleSearch" icon="el-icon-search">筛选</el-button>
              <el-button size="small" @click="handleReset" icon="el-icon-refresh">重置</el-button>
            </el-form-item>
          </el-col>
        </el-row>

      </el-form>
    </div>
    <!-- 状态标签栏 -->
    <div class="status-tags">
      <div  v-for="statusTag in statusTags" class="status-tag"
            :key="statusTag.value">
        <el-tag
          :type="statusTag.type"
          @click="handleStatusChange(statusTag.value)"
          v-if="statusTag.includes.includes(searchForm.queryType)"
          :v-hasPermi="statusTag.haspermi"
        >
          {{ statusTag.label }}
        </el-tag>
      </div>

    </div>
  </div>
    <!-- 工单列表 -->
    <div class="ticket-table">
      <el-table
        ref="mainTableRef"
        :data="tableData"
        v-loading="loading"
        :height="tableHeight"
        @selection-change="handleSelectionChange"
        stripe
        border
      >
        <el-table-column type="selection" width="55" align="center" />

        <el-table-column prop="ticketCode" label="ID" width="150" align="center">
          <template slot-scope="scope">
            <el-link type="primary" @click="handleViewTicket(scope.row)" style="font-weight: unset;">
              {{ scope.row.ticketCode }}
            </el-link>
          </template>
        </el-table-column>

        <el-table-column prop="title" label="标题" width="300" show-overflow-tooltip>
          <template slot-scope="scope">
            <el-link type="primary" @click="handleViewTicket(scope.row)" style="font-weight: unset;">
              {{ scope.row.title }}
            </el-link>
          </template>
        </el-table-column>

        <el-table-column prop="category" label="工单分类" width="120" align="center">
          <template slot-scope="scope">
            <span>{{ getDictLabel(scope.row.category, categoryOptions) }}</span>
          </template>
        </el-table-column>

        <el-table-column prop="priority" label="优先级" width="100" align="center">
          <template slot-scope="scope">
            <el-tag :type="getPriorityType(scope.row.priority)" size="small">
              {{ getDictLabel(scope.row.priority, priorityOptions) }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column prop="status" label="状态" width="100" align="center">
          <template slot-scope="scope">
            <el-tag :type="getStatusType(scope.row.status)" size="small">
              {{ getDictLabel(scope.row.status, statusOptions) }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column prop="assigneeNameList" label="执行人"  align="center" show-overflow-tooltip>
          <template slot-scope="scope">
            <span v-if="scope.row.assigneeNameList && Array.isArray(scope.row.assigneeNameList)">{{ scope.row.assigneeNameList.join(',') }}</span>
          </template>
        </el-table-column>

        <el-table-column prop="dueTime" label="截止时间"  align="center">
          <template slot-scope="scope">
            <div v-if="scope.row.dueTime">
              {{ scope.row.dueTime }}
              <div class="time-status"
                   v-if="scope.row.prompt !== '正常'"
                   :class="getTimeStatusClass(scope.row.prompt)">
                {{ scope.row.prompt }}
              </div>
            </div>
            <span v-else>-</span>
          </template>
        </el-table-column>

        <el-table-column prop="gmtCreate" label="创建人/时间"  align="center">
          <template slot-scope="scope">
            <div>{{ scope.row.reporterName }}</div>
            <div class="create-time">{{ scope.row.gmtCreate }}</div>
          </template>
        </el-table-column>

        <el-table-column label="操作" width="251" align="center" fixed="right">
          <template slot-scope="scope">
            <el-button type="text" v-hasPermi="['ticket:list:detail']" @click="handleViewTicket(scope.row)">查看</el-button>
<!--            <el-button type="text" v-hasPermi="['ticket:list:edit']"-->
<!--                       v-if="userId === scope.row.reporterId && scope.row.status !== 4"-->
<!--                       @click="handleEditRows(scope.row)">编辑</el-button>-->
            <el-button type="text" v-hasPermi="['ticket:list:batch']"
                       v-if="scope.row.status === 4"
                       @click="handleRowsOption(scope.row, 'batch')">重开</el-button>
            <el-button type="text" v-hasPermi="['ticket:list:transfer']"
                       v-if="scope.row.status !== 4 && (userId === scope.row.reporterId || scope.row.assigneeIdList.includes(userId) || scope.row.watcherIdList.includes(userId))"
                       @click="handleRowsOption(scope.row, 'transfer')">转派</el-button>
            <el-button type="text" v-hasPermi="['ticket:list:close']"
                       v-if="userId === scope.row.reporterId && scope.row.status !== 4"
                       @click="handleRowsOption(scope.row, 'close')">关闭</el-button>
            <el-button type="text" v-hasPermi="['ticket:list:complete']"
                       v-if="(userId === scope.row.reporterId || scope.row.assigneeIdList.includes(userId)) && [1,2].includes(scope.row.status)"
                       @click="handleRowsOption(scope.row, 'complete')">完成</el-button>

          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-wrapper">
        <el-pagination
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
          :current-page="pagination.current"
          :page-sizes="[10, 20, 50, 100]"
          :page-size="pagination.size"
          layout="total, sizes, prev, pager, next, jumper"
          :total="pagination.total"
        />
      </div>
    </div>

    <MulSearchDialog
      mulTitle="批量查询"
      :show.sync="mulSearchDialogData.show"
      @save="saveMulSearch"
    ></MulSearchDialog>
    <!-- 创建工单弹框 -->
    <CreateTicketDialog
      v-model="showCreateDialog"
      @success="handleCreateSuccess"
    />

    <!--批量重开-->
    <BatchModel v-model="batchModalValue" :ticketIds="ticketIds" @success="handleBatchSuccess"></BatchModel>
<!--  // 转派  -->
    <transferModel v-model="transferModalValue" :ticketIds="ticketIds" @success="handleTransferSuccess"></transferModel>
     <!--完成 -->
    <ComplateModel v-model="complateModalValue" :ticketIds="ticketIds"
                    @success="handleComplateSuccess"></ComplateModel>
  </div>
</template>

<script>
import CreateTicketDialog from '@/views/ticketCenter/components/CreateTicketDialog.vue'
import BatchModel
  from "@/views/ticketCenter/components/BatchModel.vue";
import transferModel
  from "@/views/ticketCenter/components/TransferModel.vue";
import ComplateModel
  from "@/views/ticketCenter/components/ComplateModel.vue";
import {
  selectCount,
  ticketList,
  closeTicket
} from "@/api/ticketManage";
import MulSearchDialog
  from "@/views/billManage/billDetails/components/mulSearchDialog.vue";

export default {
  name: 'TicketIndex',
  components: {
    MulSearchDialog,
    CreateTicketDialog,
    BatchModel,
    transferModel,
    ComplateModel
  },
  data() {
    return {
      mulSearchDialogData:{
        show: false
      },
      tableHeight: 100,
      promptTypeOptions: [],// 提醒类型选项
      userId: this.$store.state.user.userInfo.userId, // 当前用户id
      executorOptions: [], // 执行人选项
      pickerOptions: {
        shortcuts: [{
          text: '最近一周',
          onClick(picker) {
            const end = new Date();
            const start = new Date();
            start.setTime(start.getTime() - 3600 * 1000 * 24 * 7);
            picker.$emit('pick', [start, end]);
          }
        }, {
          text: '最近一个月',
          onClick(picker) {
            const end = new Date();
            const start = new Date();
            start.setTime(start.getTime() - 3600 * 1000 * 24 * 30);
            picker.$emit('pick', [start, end]);
          }
        }, {
          text: '最近三个月',
          onClick(picker) {
            const end = new Date();
            const start = new Date();
            start.setTime(start.getTime() - 3600 * 1000 * 24 * 90);
            picker.$emit('pick', [start, end]);
          }
        }]
      },
      countInfo: {
        "copiedToMe": 0,
        "createdByMe": 0,
        "pendingForMe": 0,
        "total": 0
      },
      categoryOptions: [], // 分类选项
      priorityOptions: [], // 优先级选项
      statusOptions: [], // 状态选项

      // 当前激活的状态
      activeStatus: '',

      // 搜索表单
      searchForm: {
        promptType: '',
        queryType: '1',
        ticketCode: '',
        category: '',
        status: '',
        priority: '',
        searchType: 'title', // title 或 id
        title: '',
        timeRange: [],
        reporterName: '', // 创建人
        createTimeRange: [], // 创建时间范围
        stopTimeRange: [] // 截止时间范围
      },

      // 状态标签,includes: 指定哪些状态可以展示点击
      statusTags: [
        { label: '新建工单', value: 'new', type: 'primary', haspermi: ['ticket:list:add'], includes: ['0','1','2','3']},
        { label: '批量重开', value: 'batch', type: 'warning', haspermi: ['ticket:list:batch'], includes: ['0','1','2','3'] },
        { label: '批量转派', value: 'transfer', type: 'primary', haspermi: ['ticket:list:transfer'], includes: ['0','1','2','3'] },
        { label: '批量关闭', value: 'close', type: 'success', haspermi: ['ticket:list:close'],includes: ['2'] },
        { label: '批量完成', value: 'complete', type: 'success', haspermi: ['ticket:list:complete'], includes: ['1','2'] }
      ],

      // 表格数据
      tableData: [],

      // 选中的行
      selectedRows: [],
      ticketIds: [],
      // 加载状态
      loading: false,

      // 分页信息
      pagination: {
        current: 1,
        size: 10,
        total: 0
      },

      // 创建工单弹框显示状态
      showCreateDialog: false,

      // 工单详情相关
      showDetailView: false,
      currentTicketId: null,

      batchModalValue: false, // 重开
      transferModalValue: false, // 转派
      complateModalValue: false, // 完成

    }
  },
  activated() {
    this.$nextTick(()=>{
      this.resetPageHeight();
    })
  },
  computed: {
    // 搜索类型标签
    searchTypeLabel() {
      const labels = {
        title: '工单标题',
        ticketCode: '工单ID'
      }
      return labels[this.searchForm.searchType] || '工单标题'
    },

  },

  created() {
    this.getDictData();
  },
  mounted() {
    const urlParams = this.$route.query;
    if(urlParams.ticketCodeList){
      this.searchForm.searchType = 'ticketCode';
      this.searchForm.ticketCode = urlParams.ticketCodeList;
    }
    if(urlParams.queryTy){
      this.searchForm.queryType = urlParams.queryTy;
    }
    if(urlParams.promptType){
      this.searchForm.promptType = urlParams.promptType;
    }

    this.getTickets()
    this.resetPageHeight();
  },

  methods: {
    // 回车多选
    handleMultSearch(){
      this.mulSearchDialogData.show = true;
    },
    saveMulSearch(data){
      this.searchForm.ticketCode = data.replace(/[，\n]/g, ",");
      this.handleSearch();
      this.mulSearchDialogData.show = false;
    },
    // 高度计算
    resetPageHeight() {
      let _this = this;
      let t = setTimeout(() => {
        clearTimeout(t);
        let hnum = _this.$refs.queryForm.offsetHeight;
        _this.tableHeight = `calc(100vh - ${266 + hnum}px)`;
        _this.$refs.mainTableRef.doLayout();
      }, 300);
    },
    // tabs 状态切换
    handleTabsClick(info){
      this.searchForm.queryType = info.name;
      this.pagination.current = 1;
      this.getTickets();
    },

// 获取处理数量
    getProcessCount() {
      selectCount().then(res=>{
        Object.assign(this.countInfo, res.data)
      })
    },


    // 获取工单list
    getTickets() {
      let params = this.searchForm;
      params.current = this.pagination.current;
      params.size = this.pagination.size;
      // 工单ID改为数组
      if(params.ticketCode){
        params.ticketCodeList = params.ticketCode.split(',');
      }
      if(params.timeRange && params.timeRange.length > 0){
        params.startTimeBegin = params.timeRange[0];
        params.startTimeEnd = params.timeRange[1];
      }else {
        delete params.startTimeBegin;
        delete params.startTimeEnd;
      }
      ticketList(params).then(res=>{
        this.tableData = res.data.records;
        this.pagination.total = Number(res.data.total);
        this.getProcessCount(); // 重新查询数量统计
        this.resetPageHeight();
      })
    },

    // 处理搜索
    handleSearch() {
      this.pagination.current = 1;
      this.getTickets()
    },

    // 处理搜索类型变更
    handleSearchTypeChange(command) {
      this.searchForm.searchType = command
      // 清空搜索值，因为搜索类型变了
      this.searchForm.title = '';
      this.searchForm.ticketCode = '';
    },

    // 重置搜索
    handleReset() {
      // 使用 $refs 重置表单
      this.$refs.searchForm.resetFields()
      // 手动重置不在表单验证规则中的字段
      this.searchForm = {
        queryType: '0',
        category: '',
        status: '',
        priority: '',
        searchType: 'title',
        title: '',
        timeRange: [],
        reporterName: '',
        createTimeRange: [],
        stopTimeRange: []
      }
      this.pagination.current = 1;
      this.getTickets()
    },


    // 导出功能
    handleExport() {
      if (this.selectedRows.length === 0) {
        this.$message.warning('请先选择要导出的工单')
        return
      }

      this.$confirm(`确定要导出选中的 ${this.selectedRows.length} 条工单吗？`, '导出确认', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'info'
      }).then(() => {
        // 模拟导出功能
        this.$message.success('导出成功！')
        console.log('导出的工单:', this.selectedRows)

        // 实际项目中这里应该调用导出API
        // this.exportTickets(this.selectedRows)
      }).catch(() => {
        this.$message.info('已取消导出')
      })
    },

    // 处理状态变更
    handleStatusChange(status) {
      switch (status) {
        case 'new':
          this.activeStatus = 'new';
          this.handleCreateTicket();
          break
        case 'batch':
          if(this.selectedRows.length === 0){
            this.$message.warning('请先选择要处理的工单');
            return;
          }
          this.batchModalValue = true;
          break
        case 'transfer':
          if(this.selectedRows.length === 0){
            this.$message.warning('请先选择要处理的工单');
            return;
          }
          this.transferModalValue = true;
          break
        case 'complete':
          if(this.selectedRows.length === 0){
            this.$message.warning('请先选择要处理的工单');
            return;
          }
          this.complateModalValue = true;
          break
        case 'close':
          if(this.selectedRows.length === 0){
            this.$message.warning('请先选择要处理的工单');
            return;
          }
          this.$confirm('请确认关闭这些工单吗?', '工单关闭确认', {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning'
          }).then(() => {
            closeTicket({
              ticketIdList: this.ticketIds
            }).then(res=>{
              this.$message.success('关闭成功');
              this.getTickets();
            })
          }).catch(() => {
            this.$message({
              type: 'info',
              message: '已取消操作'
            });
          });
          break
        default:
          return;
      }
    },

    // 处理选择变更
    handleSelectionChange(selection) {
      this.selectedRows = selection;
      this.ticketIds = selection.map(item => item.id);
    },

    // 查看工单
    handleViewTicket(row) {
      let types = 'detail';
      // 当前用户是创建者 或者 是处理人都需要 编辑
      if(( this.userId === row.reporterId || row.assigneeIdList.includes(this.userId) ) && row.status !== 4){
          types = 'edit';
      }
      this.$router.push({
        path: '/ticketCenter/ticketdetail',
        query: {
          id: row.id, type: types
        }
      })
    },



    // 关闭工单
    handleCloseTicket(row) {
      this.$confirm('确定要关闭这个工单吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        console.log('关闭工单:', row)
        this.$message.success('工单已关闭')
        this.getTickets()
      })
    },

    // 删除工单
    handleDeleteTicket(row) {
      this.$confirm('确定要删除这个工单吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        console.log('删除工单:', row)
        this.$message.success('工单已删除')
        this.getTickets()
      })
    },

    // 分页大小变更
    handleSizeChange(val) {
      this.pagination.size = val
      this.getTickets()
    },

    // 当前页变更
    handleCurrentChange(val) {
      this.pagination.current = val
      this.getTickets()
    },



    // 获取优先级类型
    getPriorityType(priority) {
      const types = {
        4: 'info',
        3: 'info',
        2: 'warning',
        1: 'danger',
        0: 'danger'
      }
      return types[priority] || 'info'
    },



    // 获取状态类型
    getStatusType(status) {
      const types = {
       1: 'warning',
       2: 'warning',
       3: 'primary',
       4: 'info',
       5: 'danger',
      }
      return types[status] || 'info'
    },


    // 获取时间状态样式类
    getTimeStatusClass(prompt) {
      return {
        'overdue': prompt === '已逾期',
        'warning': prompt === '即将到期',
      }
    },

    // 编辑
    handleEditRows(row) {
      this.$router.push({
        path: '/ticketCenter/ticketdetail',
        query: {
          id: row.id, type: 'edit'
        }
      })
    },

    //表格行操作
    handleRowsOption(row, type){
      this.ticketIds = [row.id];
      switch (type) {
        case "batch":
          this.batchModalValue = true;
          break;
        case "transfer":
          this.transferModalValue = true;
          break;
        case "complete":
          this.complateModalValue = true;
          break;
        case "close":
          this.$confirm(`请确认关闭 ${row.ticketCode} 此工单吗?`, '工单关闭确认', {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning'
          }).then(() => {
            closeTicket({
              ticketIdList: [row.id]
            }).then(res=>{
              this.$message.success('关闭成功');
              this.getTickets();
            })
          }).catch(() => {
            this.$message({
              type: 'info',
              message: '已取消操作'
            });
          })
          break;
        default:
          return;
      }
    },

    // 处理创建工单
    handleCreateTicket() {
      this.showCreateDialog = true
    },

    // 处理创建工单成功
    handleCreateSuccess(ticketData) {
      // 刷新工单列表
      this.getTickets()

      // 显示成功消息
      this.$message({
        message: '工单创建成功！',
        type: 'success',
        duration: 3000
      })

      // 可以选择跳转到新创建的工单详情页
      // this.$router.push(`/ticket/${ticketData.id}`)
    },
    // 处理重开工单
    handleBatchSuccess(ticketData) {
      // 刷新工单列表
      this.getTickets()
      // 显示成功消息
      this.$message({
        message: '工单重开成功！',
        type: 'success',
        duration: 3000
      })
    },
    // 处理转派工单
    handleTransferSuccess(ticketData) {
      // 刷新工单列表
      this.getTickets()
      // 显示成功消息
      this.$message({
        message: '工单转派成功！',
        type: 'success',
        duration: 3000
      })
    },
    // 完成工单
    handleComplateSuccess(ticketData) {
      // 刷新工单列表
      this.getTickets()
      // 显示成功消息
      this.$message({
        message: '工单处理成功！',
        type: 'success',
        duration: 3000
      })
    },

    // 处理工单详情关闭
    handleDetailClose() {
      this.showDetailView = false
      this.currentTicketId = null
    },

    // 处理工单状态变更
    handleTicketStatusChanged(ticketData) {
      // 更新列表中的工单状态
      const index = this.tableData.findIndex(item => item.id === ticketData.id)
      if (index !== -1) {
        this.tableData[index].status = ticketData.status
      }

      // 刷新数据
      this.getTickets()
    },


    // 获取状态数据
    getDictData(){
      // 优先级
      this.getDicts('ticket_priority').then(res=>{
        this.priorityOptions = res.data || [];
      })
      // 状态
      this.getDicts('ticket_status').then(res=>{
        this.statusOptions = res.data || [];
      })
      // 分类
      this.getDicts('ticket_type').then(res=> {
        this.categoryOptions = res.data || [];
      })
      // 提醒类型
      this.getDicts('ticket_txlx').then(res=> {
        this.promptTypeOptions = res.data || [];
      })

    }

  }
}
</script>

<style scoped lang="scss">
.searchinput-group{
  ::v-deep .el-form-item__content{
    margin-left: 15px !important;
  }
}
.ticket-center {
  padding: 20px;

  .ticket-tabs {
    .tab-badge {
      margin-left: 1px;
      vertical-align: top;
    }
  }

  .search-bar {
    margin-bottom: 10px;
    border-radius: 4px;

    .search-form {
      .el-form-item {
        margin-bottom: 15px;
      }

      ::v-deep .el-form-item__label {
        font-weight: 400 !important;
        color: #606266;
      }

      .el-select, .el-input-group, .el-date-picker {
        width: 100%;
      }

      // 搜索输入组样式
      .search-input-group {
        display: flex;
        align-items: center;

        .search-dropdown {
          margin-right: 8px;

          .dropdown-button {
            height: 40px;
            min-width: 100px;
            border-top-right-radius: 0;
            border-bottom-right-radius: 0;
            border-right: none;

            &:hover {
              border-color: #409eff;
              color: #409eff;
            }
          }
        }

        .search-input {
          flex: 1;
          margin-left: 5px;
          ::v-deep .el-input__inner {
            border-top-left-radius: 0;
            border-bottom-left-radius: 0;
            &:focus {
              border-color: #409eff;
            }
          }
        }
      }

      // 按钮组样式
      .el-button {
        margin-right: 10px;

        &:last-child {
          margin-right: 0;
        }
      }

      // 高级搜索切换按钮
      .el-button--text {
        color: #409eff;
        font-size: 13px;

        &:hover {
          color: #66b1ff;
        }
      }
    }

    // 高级搜索区域动画
    .el-row {
      transition: all 0.3s ease;
    }
  }


  .status-tags {
    margin-bottom: 10px;
    display: flex;
    .status-tag {
      margin-right: 10px;
      margin-bottom: 10px;
      cursor: pointer;
      position: relative;

      &.active {
        background-color: #409eff;
        color: white;
      }

      .el-badge {
        margin-left: 5px;
      }
    }
  }

  .ticket-table {
    .el-table {
      margin-bottom: 20px;
    }

    .create-time {
      margin-top: 2px;
    }

    .time-status {
      font-size: 12px;
      margin-top: 2px;

      &.overdue {
        color: #f56c6c;
      }

      &.warning {
        color: #e6a23c;
      }

      &.normal {
        color: #67c23a;
      }
    }

    .pagination-wrapper {
      display: flex;
      justify-content: flex-end;
      margin-top: 20px;
    }
  }
}

// Element UI 样式覆盖
::v-deep .el-tabs__header {
  margin: 0 0 20px 0;
}

::v-deep .el-tabs__nav-wrap::after {
  height: 1px;
}

::v-deep .el-input-group__prepend {
  padding: 0 10px;
}

::v-deep .el-badge__content {
  font-size: 10px;
  padding: 0 4px;
  height: 16px;
  line-height: 16px;
}

// 下拉菜单样式
::v-deep .el-dropdown-menu__item {
  padding: 8px 16px;

  i {
    margin-right: 8px;
    color: #909399;
  }

  &.active {
    background-color: #ecf5ff;
    color: #409eff;

    i {
      color: #409eff;
    }
  }

  &:hover {
    background-color: #f5f7fa;
    color: #409eff;

    i {
      color: #409eff;
    }
  }
}

// 工单详情弹框样式
.ticket-detail-dialog {
  ::v-deep .el-dialog {
    margin-top: 5vh !important;
    margin-bottom: 5vh !important;
  }

  ::v-deep .el-dialog__body {
    padding: 0 !important;
    max-height: 80vh;
    overflow-y: auto;
  }

  ::v-deep .el-dialog__header {
    padding: 20px 20px 10px 20px;
    border-bottom: 1px solid #e4e7ed;
  }
}
</style>
