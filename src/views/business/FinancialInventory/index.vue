<!--财务库存-->
<template>
  <div class="app-container financial-inventory-container">
    <!-- 检索条件表单 -->
    <el-form
      ref="searchForm"
      :model="searchForm"
      label-width="80px"
      class="search-form"
    >
      <el-row>
        <el-col :span="4">
          <el-form-item label="客户">
            <el-select
              v-model="searchForm.cusId"
              placeholder="请选择客户"
              clearable
              filterable
              size="small"
              style="width: 100%"
            >
              <el-option
                v-for="item in customerOptions"
                :key="item.id"
                :label="item.cusCode"
                :value="item.id"
              />
            </el-select>
          </el-form-item>
        </el-col>

        <el-col :span="4">
          <el-form-item  label-width="120px">
            <!-- SKU 动态标签 -->
            <span slot="label">
              <el-dropdown @command="handleSkuLabelChange">
                <span class="dropdown-label">
                  {{ currentSkuLabel }}<i class="el-icon-arrow-down el-icon--right" />
                </span>
                <el-dropdown-menu slot="dropdown">
                  <el-dropdown-item
                    v-for="(item, index) in skuObjData" :key="index"
                    :command="item.code">{{ item.label }}</el-dropdown-item>
                </el-dropdown-menu>
              </el-dropdown>
            </span>
            <el-input
              v-model="searchForm.skuValue"
              placeholder="回车批量检索"
              clearable
              @keyup.enter.native="mulHandleQuery(searchForm.skuValue)"
              size="small"
            />
          </el-form-item>
        </el-col>

        <el-col :span="4">
          <el-form-item label="状态">
            <el-select
              v-model="searchForm.status"
              placeholder="请选择状态"
              clearable
              size="small"
              style="width: 100%"
            >
              <el-option
                v-for="(item, index) in statusOptions"
                :key="index"
                :label="item.dictLabel"
                :value="item.dictCode"
              />
            </el-select>
          </el-form-item>
        </el-col>

        <el-col :span="5">
          <el-form-item label="账单时间">
            <el-date-picker
              v-model="searchForm.billDate"
              type="daterange"
              range-separator="-"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              value-format="yyyy-MM-dd"
              style="width: 100%"
              size="small"
              :picker-options="pickerOptions"
            />
          </el-form-item>
        </el-col>

       <el-col :span="4">
          <el-form-item label="财务人员">
            <el-select
              v-model="searchForm.financialStaff"
              placeholder="请选择财务人员"
              clearable
              filterable
              size="small"
              style="width: 100%"
            >
              <el-option
                v-for="item in financialStaffOptions"
                :key="item.userId"
                :label="item.nickName"
                :value="item.userId"
              />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="2" class="search-buttons">
          <el-button type="primary" size="small" @click="handleSearch">
            搜索
          </el-button>
          <el-button size="small" @click="handleReset">
            重置
          </el-button>
        </el-col>
      </el-row>

    </el-form>

    <!-- 操作按钮区域 -->
    <div class="action-buttons">
      <el-button type="primary" size="small" @click="handleAddInventory">
        添加库存
      </el-button>
      <el-button type="success" size="small" @click="handleFinanceConfirm">
        财务确认
      </el-button>
      <el-button type="warning" size="small" @click="handleCancelConfirm">
        取消确认
      </el-button>
      <el-button type="danger" size="small" @click="handleDelete">
        删除
      </el-button>
      <el-button type="primary" size="small" @click="handleExport">
        导出
      </el-button>
    </div>
    <div class="acbtn-count">
      <span>合计：</span>
      <span class="acbtn-count-right">期初库存：{{ pageCount.initialInventory }}</span>
      <span class="acbtn-count-right">出库：{{ pageCount.shipmentConsumption }}</span>
      <span class="acbtn-count-right">入库：{{ pageCount.purchase }}</span>
      <span class="acbtn-count-right">其他：{{ pageCount.other }}</span>
      <span >期末库存：{{ pageCount.endingInventoryTotal }}</span>
    </div>

    <!-- 数据表格 -->
    <el-table
      ref="dataTable"
      :data="tableData"
      border
      :height="tableHeight"
      style="width: 100%"
      @selection-change="handleSelectionChange"
      v-loading="tableLoading"
    >
      <!-- 选择列 -->
      <el-table-column
        type="selection"
        width="50"
        align="center"
        fixed
      />

      <!-- 发货日期 -->
      <el-table-column
        prop="billDate"
        label="账单日期"
        width="120"
        align="center"
      />

      <!-- 客户 -->
      <el-table-column
        prop="cusCode"
        label="客户"
        width="120"
        align="center"
      />

      <!-- 系统图片 -->
      <el-table-column
        prop="sysImage"
        label="系统图片"
        width="100"
        align="center"
      >
        <template slot-scope="scope">
          <el-image
            v-if="scope.row.sysImage"
            :src="scope.row.sysImage"
            :preview-src-list="[scope.row.sysImage]"
            style="width: 50px; height: 50px"
          />
        </template>
      </el-table-column>

      <!-- 采购SKU -->
      <el-table-column
        prop="purchaseSku"
        label="系统SKU/款式编码"
        width="150"
        align="center"
      >
        <template slot-scope="scope">
         <span>{{ scope.row.sysSku }}</span>
          <br/>
         <span>{{ scope.row.styleCode }}</span>
        </template>
      </el-table-column>

      <!-- 系统商品名称 -->
      <el-table-column
        prop="sysProductName"
        label="系统商品名称"
        width="180"
        align="center"
      />

      <!-- 平台SKU（带查看更多） -->
      <el-table-column
        label="平台SKU"
        width="180"
        align="center"
      >
        <template slot-scope="scope">
          <el-popover
            placement="right"
            width="600"
            trigger="click"
            @show="handleShowPopover(scope.row)"
          >
            <!-- Popover 内容 -->
            <div class="sku-popover">
<!--              <div class="popover-title">查看更多</div>-->
              <el-table :data="scope.row.platformSkus" border>
                <el-table-column label="平台商品图片" width="120" align="center">
                  <template slot-scope="skuScope">
                    <el-image
                      v-if="skuScope.row.platformImageUrl"
                      :src="skuScope.row.platformImageUrl"
                      :preview-src-list="[skuScope.row.platformImageUrl]"
                      style="width: 50px; height: 50px"
                      fit="cover"
                    />
                  </template>
                </el-table-column>
                <el-table-column
                  prop="platformProductName"
                  label="平台商品名称"
                  align="center"
                  show-overflow-tooltip
                >
                  <template slot-scope="skuScope">
                    <el-link
                      v-if="skuScope.row.superUrl" type="primary"
                      class="text-overflow2"
                      target="_blank"
                      :href="skuScope.row.superUrl" >{{ skuScope.row.platformProductName }}</el-link>
                    <span v-else>{{ skuScope.row.platformProductName }}</span>
                  </template>
                </el-table-column>
                <el-table-column
                  prop="platformSku"
                  label="平台SKU"
                  align="center"
                  show-overflow-tooltip
                />
              </el-table>
            </div>
            <el-button slot="reference" type="text" size="small">
              查看更多
            </el-button>
          </el-popover>
        </template>
      </el-table-column>

      <el-table-column
        prop="platformProductName"
        label="平台商品名称"
        width="180"
        align="center"
      />
      <!-- 仓库 -->
      <el-table-column
        prop="warehouse"
        label="仓库"
        width="100"
        align="center"
      />

      <!-- 期初库存 -->
      <el-table-column
        prop="initialInventory"
        label="期初库存"
        width="100"
        align="center"
      >
        <template slot-scope="scope">
          <editableCell
            :editable="![1, 2, '1', '2'].includes(scope.row.status)"
            :readonly="[1, 2, '1', '2'].includes(scope.row.status)"
            :inputValue="scope.row.initialInventory + ''"
            @hdBlur="handleChBlur($event,scope.row, 'initialInventory')"
          ></editableCell>
        </template>
      </el-table-column>

      <!--出库 -->
      <el-table-column
        prop="shipmentConsumption"
        label="出库"
        width="120"
        align="center"
      >
        <template slot-scope="scope">
          <editableCell
            :editable="![1, 2, '1', '2'].includes(scope.row.status)"
            :readonly="[1, 2, '1', '2'].includes(scope.row.status)"
            :inputValue="scope.row.shipmentConsumption + ''"
            @hdBlur="handleChBlur($event,scope.row, 'shipmentConsumption')"
          ></editableCell>
        </template>
      </el-table-column>

      <!-- 入库 -->
      <el-table-column
        prop="purchase"
        label="入库"
        width="100"
        align="center"
      >

        <template slot-scope="scope">
          <editableCell
            :editable="![1, 2, '1', '2'].includes(scope.row.status)"
            :readonly="[1, 2, '1', '2'].includes(scope.row.status)"
            :inputValue="scope.row.purchase + ''"
            @hdBlur="handleChBlur($event,scope.row, 'purchase')"
          ></editableCell>
        </template>
      </el-table-column>

      <!-- 其他 -->
      <el-table-column
        prop="other"
        label="其他"
        width="100"
        align="center"
      >
        <template slot-scope="scope">
          <editableCell
            :editable="![1, 2, '1', '2'].includes(scope.row.status)"
            :readonly="[1, 2, '1', '2'].includes(scope.row.status)"
            :inputValue="scope.row.other + ''"
            @hdBlur="handleChBlur($event,scope.row, 'other')"
          ></editableCell>
        </template>
      </el-table-column>

      <!-- 期末库存 -->
      <el-table-column
        prop="endingInventory"
        label="期末库存"
        width="100"
        align="center"
      />

      <!--采购在途-->
      <el-table-column
        prop="stockInTransit"
        width="100"
        align="center"
      >
        <template #header>
          <span>采购在途
              <el-tooltip
                class="box-item"
                effect="dark"
                content="数据来自于聚水潭，5小时自动更新一次"
              >
                <i class="el-icon-question"></i>
             </el-tooltip>
          </span>
        </template>
      </el-table-column>

      <!-- 财务 -->
      <el-table-column
        prop="financePerson"
        label="财务"
        width="100"
        align="center"
      >
      </el-table-column>

      <!-- 创建总合日期 -->
      <el-table-column
        label="创建信息"
        width="180"
        align="center"
      >
        <template slot-scope="scope">
          <span>{{ scope.row.creator }}</span>
          <br/>
          <span>{{ scope.row.gmtCreate }}</span>
        </template>
      </el-table-column>

      <!-- 更新信息 -->
      <el-table-column
        label="更新信息"
        width="180"
        align="center"
      >
        <template slot-scope="scope">
          <span>{{ scope.row.updater }}</span>
          <br/>
          <span>{{ scope.row.gmtModified }}</span>
        </template>
      </el-table-column>
      <!-- 状态 -->
      <el-table-column
        prop="status"
        label="状态"
        width="100"
        align="center"
        fixed="right"
      >
        <template slot-scope="scope">
          <el-tag
            :type="statusTagColor[scope.row.status]"
            size="small"
          >
            {{ statusTagTXT[scope.row.status]}}
          </el-tag>
        </template>
      </el-table-column>
    </el-table>

    <!-- 分页 -->
    <div class="pagination-container">
      <el-pagination
        :current-page="pagination.currentPage"
        :page-sizes="[10, 20, 50, 100]"
        :page-size="pagination.pageSize"
        :total="pagination.total"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </div>

    <!-- 添加库存弹框 -->
    <modal-financial-inventory
      :dialog-visible.sync="addInventoryDialogVisible"
      @success="handleAddInventorySuccess"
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
import ModalFinancialInventory from './components/ModalFinancialInventory.vue'
import editableCell from '@/components/PageComponents/editableCell.vue'
import {
  getFinancialInventoryPageApi,
  exportFinancialInventoryApi,
  batchDeleteFinancialInventoryApi,
  batchConfirmFinancialInventoryApi,
  batchCancelConfirmFinancialInventoryApi,
  getPlatformSkuApi,
  updateInventoryApi
} from '@/api/business/financialInventory'
import MulSearchDialog
  from "@/views/billManage/billDetails/components/mulSearchDialog.vue";
import {
  listMerchantApi
} from "@/api/pub/pubApi";
import { listUser } from "@/api/system/user";

export default {
  name: 'FinancialInventory',
  components: {
    MulSearchDialog,
    ModalFinancialInventory,
    editableCell
  },
  data() {
    return {
      pageCount: {
        initialInventory: 0,
        shipmentConsumption: 0,
        purchase: 0,
        other: 0,
        endingInventoryTotal: 0,
      },
      tableLoading: false,
      statusTagColor:{
        0:'',
        1:'success',
        2:'info',
      }, //状态标签颜色
      statusTagTXT:{
        0:'未确认',
        1:'已确认',
      }, //状态标签颜色
      mulSearchDialogData: {
        show: false
      }, // 批量查询弹框
      // SKU 标签当前选中值
      currentSkuLabel: 'SKU',
      // 添加库存弹框显示状态
      addInventoryDialogVisible: false,
      skuObjData: [
        {code: '1', label: '系统SKU'},
        {code: '2', label: '款式编码'},
        {code: '3', label: '系统商品名称'},
      ],
      // 搜索表单
      searchForm: {
        cusId: '', // 客户
        skuType: '1', // SKU类型
        skuValue: '', // SKU值
        status: '', // 状态
        billDate: [], // 账单时间范围
        financialStaff: '' // 财务人员
      },
      // 日期选择器配置（开始时间不能大于结束时间）
      pickerOptions: {
        onPick: ({ maxDate, minDate }) => {
          this.selectDate = minDate.getTime()
          if (maxDate) {
            this.selectDate = ''
          }
        },
        disabledDate: (time) => {
          if (this.selectDate !== '') {
            const one = 90 * 24 * 3600 * 1000
            const minTime = this.selectDate - one
            const maxTime = this.selectDate + one
            return time.getTime() < minTime || time.getTime() > maxTime
          }
          return false
        }
      },
      selectDate: '',
      // 客户选项
      customerOptions: [],
      // 状态选项（状态码：0-未确认，1-已确认）
      statusOptions: [
        { dictCode: '0', dictLabel: '未确认' },
        { dictCode: '1', dictLabel: '已确认' }
      ],
      // 表格数据
      tableData: [],
      // 表格选中行
      selectedRows: [],
      // 表格高度
      tableHeight: 600,
      // 分页信息
      pagination: {
        currentPage: 1,
        pageSize: 20,
        total: 0
      },
      //财务人员option
      financialStaffOptions: [],
      // 仓库字典
      financiaWarehouse: []
    }
  },
  mounted() {
    // 初始化
    this.getDictData();
    this.getCustomerOptions();
    this.getFinanceOptions();
    this.initData()
    this.calculateTableHeight();
    // 监听窗口变化
    window.addEventListener('resize', this.calculateTableHeight)
  },
  beforeDestroy() {
    window.removeEventListener('resize', this.calculateTableHeight)
  },
  methods: {
    /**
     * 初始化数据
     */
    initData() {
      // 加载表格数据
      this.loadTableData()
    },

    /**
     * 加载表格数据
     */
    async loadTableData() {
      try {
        // 构建查询参数
        const params = this.buildSearchParams()

        // 添加分页参数
        params.size = this.pagination.pageSize
        params.current = this.pagination.currentPage

        // 调用分页查询接口
        this.tableLoading = true;
        this.tableData = [];
        await getFinancialInventoryPageApi(params).then(res=>{
          this.tableLoading = false;
          const tableDatas = res.data.pageResultInfo;
          this.tableData = tableDatas.records || [];
          this.pagination.total = Number(tableDatas.total) || 0;
          // 统计数量
          const rscountObj = res.data;
          this.pageCount.initialInventory = rscountObj.initialInventoryTotal || 0;
          this.pageCount.shipmentConsumption = rscountObj.shipmentConsumptionTotal || 0;
          this.pageCount.purchase = rscountObj.purchaseTotal || 0;
          this.pageCount.other = rscountObj.otherTotal || 0;
          this.pageCount.endingInventoryTotal = rscountObj.endingInventoryTotal || 0;
        }).catch(err=>{
          this.tableData = [];
          this.tableLoading = false;
          this.pagination.total = 0;
        })
      } catch (error) {
        console.error('加载数据失败:', error)
        this.$message.error('加载数据失败')
      }
    },

    /**
     * SKU 标签切换
     */
    handleSkuLabelChange(command) {
      this.currentSkuLabel = this.getDictLabel(command, this.skuObjData, 'code', 'label');
      this.searchForm.skuType = command;
      this.searchForm.skuValue = ''
    },

    /**
     * 搜索
     */
    handleSearch() {
      this.pagination.currentPage = 1
      this.loadTableData()
    },

    /**
     * 回车批量检索 弹框触发
     * **/
    mulHandleQuery(data){
      if (!data) {
        this.mulSearchDialogData.show = true;
      } else {
        this.handleSearch();
      }
    },
    /**
     * 回车批量检索 弹框确认
     * **/
    saveMulSearch(data){
      const strInfo = data.replace(/[，\n]/g, ",");
      this.searchForm.skuValue = strInfo.split(',').join(',');
      this.handleSearch();
      this.mulSearchDialogData.show = false;
      // this.$refs['orderForm'].validateField('code')
    },

    /**
     * 重置
     */
    handleReset() {
      this.$refs.searchForm.resetFields()
      this.currentSkuLabel = 'SKU'
      this.searchForm = {
        cusId: '',
        skuValue: '',
        skuType: '1',
        status: '',
        billDate: [],
        financialStaff: ''
      }
      this.pagination.currentPage = 1
      this.loadTableData()
    },

    /**
     * 添加库存
     */
    handleAddInventory() {
      this.addInventoryDialogVisible = true
    },

    /**
     * 添加库存成功回调
     */
    handleAddInventorySuccess(formData) {
      if (formData) {
        this.searchForm = {
          cusId: '',
          skuValue: '',
          skuType: '1',
          status: '',
          billDate: [],
          financialStaff: ''
        }
        this.searchForm.cusId = formData.cusId || ''
        this.searchForm.billDate = formData.billDate ? [formData.billDate, formData.billDate] : []
      }
      this.handleSearch()
    },

    /**
     * 删除
     */
    async handleDelete() {
      // 检查是否有检索条件
      const hasSearchCondition = this.checkSearchCondition()
      // 检查是否有表格勾选
      const hasSelectedRows = this.selectedRows.length > 0

      // 如果既没有检索条件也没有勾选数据，不允许操作
      if (!hasSearchCondition && !hasSelectedRows) {
        this.$message.warning('请先输入检索条件或勾选要确认的数据')
        return
      }
      this.$confirm('确定要删除选中的数据吗？', '提示', {
        type: 'warning'
      }).then(async () => {
        try {
          let params = {};
          // 如果有勾选数据，使用勾选的ID
          // 否则按检索条件查询所有符合条件的数据ID
          params = this.buildSearchParams();
          if (hasSelectedRows) {
            params.ids = this.selectedRows.map(row => row.id)
          }
          // 查询所有数据（不分页）
          params.size = this.pagination.pageSize;
          params.current = this.pagination.currentPage;
          const data = await batchDeleteFinancialInventoryApi(params)
          if (data && data.success) {
            this.$message.success('删除成功')
            this.loadTableData()
          } else {
            // this.$message.error(data.msg || '删除失败')
          }
        } catch (error) {
          console.error('删除失败:', error)
          // this.$message.error('删除失败')
        }
      }).catch(() => {})
    },

    /**
     * 财务确认
     */
    async handleFinanceConfirm() {
      // 检查是否有检索条件
      const hasSearchCondition = this.checkSearchCondition()
      // 检查是否有表格勾选
      const hasSelectedRows = this.selectedRows.length > 0

      // 如果既没有检索条件也没有勾选数据，不允许操作
      if (!hasSearchCondition && !hasSelectedRows) {
        this.$message.warning('请先输入检索条件或勾选要确认的数据')
        return
      }

      this.$confirm('确定要财务确认吗？', '提示', {
        type: 'warning'
      }).then(async () => {
        try {
          let params = {};
          // 如果有勾选数据，使用勾选的ID
            // 否则按检索条件查询所有符合条件的数据ID
            params = this.buildSearchParams();
          if (hasSelectedRows) {
            params.ids = this.selectedRows.map(row => row.id)
          }
            // 查询所有数据（不分页）
            params.size = this.pagination.pageSize;
            params.current = this.pagination.currentPage;


          const data = await batchConfirmFinancialInventoryApi(params)
          if (data && data.success) {
            this.$message.success('财务确认成功')
            this.loadTableData()
          } else {
            this.$message.error(data.msg || '财务确认失败')
          }
        } catch (error) {
          console.error('财务确认失败:', error)
          this.$message.error('财务确认失败')
        }
      }).catch(() => {})
    },

    /**
     * 取消确认
     */
    async handleCancelConfirm() {
      // 检查是否有检索条件
      const hasSearchCondition = this.checkSearchCondition()
      // 检查是否有表格勾选
      const hasSelectedRows = this.selectedRows.length > 0

      // 如果既没有检索条件也没有勾选数据，不允许操作
      if (!hasSearchCondition && !hasSelectedRows) {
        this.$message.warning('请先输入检索条件或勾选要取消确认的数据')
        return
      }

      this.$confirm('确定要取消确认吗？', '提示', {
        type: 'warning'
      }).then(async () => {
        try {
          let params = {};
          // 否则按检索条件查询所有符合条件的数据ID
          params = this.buildSearchParams();
          // 如果有勾选数据，使用勾选的ID
          if (hasSelectedRows) {
            params.ids = this.selectedRows.map(row => row.id)
          }
          // 查询所有数据（不分页）
          params.size = this.pagination.pageSize;
          params.current = this.pagination.currentPage;


          const  data  = await batchCancelConfirmFinancialInventoryApi(params)
          if (data && data.success) {
            this.$message.success('取消确认成功')
            this.loadTableData()
          } else {
            this.$message.error(data.msg || '取消确认失败')
          }
        } catch (error) {
          console.error('取消确认失败:', error)
          this.$message.error('取消确认失败')
        }
      }).catch(() => {})
    },

    /**
     * 导出
     */
    async handleExport() {
      // 检查是否有检索条件
      const hasSearchCondition = this.checkSearchCondition()
      // 检查是否有表格勾选
      const hasSelectedRows = this.selectedRows.length > 0

      // 如果既没有检索条件也没有勾选数据，不允许导出
      if (!hasSearchCondition && !hasSelectedRows) {
        this.$message.warning('请先输入检索条件或勾选要导出的数据')
        return
      }

      try {
        // 构建导出参数
        const params = this.buildSearchParams()

        // 添加分页参数
        params.size = this.pagination.pageSize
        params.current = this.pagination.currentPage

        // 如果有勾选数据，优先导出勾选的数据
        if (hasSelectedRows) {
          params.ids = this.selectedRows.map(row => row.id)
        }

        // 调用导出接口
        const data = await exportFinancialInventoryApi(params)
        if (data) {
          this.$message.success('导出成功')
          this.exportFile(data, '财务库存明细.xlsx', 'application/vnd.ms-excel')
        } else {
          this.$message.error(data.msg || '导出失败')
        }
      } catch (error) {
        console.error('导出失败:', error)
        this.$message.error('导出失败')
      }
    },

    /**
     * 检查是否有检索条件（不包括分页参数）
     */
    checkSearchCondition() {
      const { cusId, skuValue, status, billDate, financialStaff } = this.searchForm

      // 检查客户
      if (cusId) return true

      // 检查 SKU 值
      if (skuValue) return true

      // 检查状态
      if (status) return true

      // 检查账单日期
      if (billDate && billDate.length > 0) return true

      // 检查财务人员
      if (financialStaff) return true

      return false
    },

    /**
     * 构建搜索参数（不包括分页参数）
     */
    buildSearchParams() {
      const params = {}

      // 账单日期
      if (this.searchForm.billDate && this.searchForm.billDate.length === 2) {
        params.billDateStart = this.searchForm.billDate[0]
        params.billDateEnd = this.searchForm.billDate[1]
      }

      // 客户ID
      if (this.searchForm.cusId) {
        params.cusId = this.searchForm.cusId
      }

      // SKU相关字段
      if (this.searchForm.skuValue) {
        params.skuValue = this.searchForm.skuValue;
        params.skuType = this.searchForm.skuType;
      }

      // 状态
      if (this.searchForm.status) {
        params.status = this.searchForm.status
      }

      // 财务人员ID
      if (this.searchForm.financialStaff) {
        params.financePersonId = this.searchForm.financialStaff
      }

      return params
    },

    /**
     * 表格选择变化
     */
    handleSelectionChange(selection) {
      this.selectedRows = selection
    },

    /**
     * 分页大小变化
     */
    handleSizeChange(size) {
      this.pagination.pageSize = size
      this.loadTableData()
    },

    /**
     * 当前页变化
     */
    handleCurrentChange(page) {
      this.pagination.currentPage = page
      this.loadTableData()
    },

    /**
     * 计算表格高度
     */
    calculateTableHeight() {
      this.$nextTick(() => {
        const container = document.querySelector('.financial-inventory-container')
        if (!container) return

        const searchForm = container.querySelector('.search-form')
        const actionButtons = container.querySelector('.action-buttons')
        const pagination = container.querySelector('.pagination-container')

        const searchFormHeight = searchForm ? searchForm.offsetHeight : 0
        const actionButtonsHeight = actionButtons ? actionButtons.offsetHeight : 0
        const paginationHeight = pagination ? pagination.offsetHeight : 0

        // 计算表格高度 = 窗口高度 - 顶部导航 - 搜索表单 - 操作按钮 - 分页 - 边距
        const windowHeight = window.innerHeight
        const otherHeight = 120 + searchFormHeight + actionButtonsHeight + paginationHeight + 60
        this.tableHeight = windowHeight - otherHeight
      })
    },

    /**
     * 表格编辑修改方法
     * **/
    handleChBlur(info, row, key){
      if((info + '') === (row[key] + ''))return;
      if(!info){
        row[key] = '0';
        info = '0';
      }else {
        row[key] = info;
      }
      let params = {
        id: row.id
      };
      params[key] = info;
      updateInventoryApi(params).then(res=>{
        this.$message.success('修改成功');
        this.initData()
      })
    },
    /**
     * 获取客户选项
     */
   getCustomerOptions() {
      listMerchantApi().then(res => {
        this.customerOptions = res.data;
      });
    },
    /**
     * 获取财务
     * **/
    getFinanceOptions() {
      listUser({
        deptId: '106',
        pageNum: 1,
        pageSize: 1000
      }).then(res=>{
        this.financialStaffOptions = res.rows || [];
      })
    },
    /**
     * 平台SKU 查看更多
     * **/
    handleShowPopover(row){
      getPlatformSkuApi({id: row.id}).then(res=>{
        // row.platformSkus = res.data || [];
        if(res.data){
          this.$set(row, 'platformSkus', res.data)
        }
      }).catch(err=>{
        row.platformSkus = [];
      })
    },
    /**
     * 字典数据
     * **/
    getDictData() {
      this.getDicts('financia_warehouse').then(res=>{
        this.financiaWarehouse = res.data || [];
      })
    }

  }
}
</script>

<style scoped lang="scss">
.financial-inventory-container {
  background-color: #fff;
  // 搜索表单样式
  .search-form {
    background-color: #fff;
    border-radius: 4px;

    // SKU 下拉标签样式
    .dropdown-label {
      cursor: pointer;
      color: #606266;
      font-size: 14px;
      width: 105px;
      &:hover {
        color: #409eff;
      }
    }

    // 搜索按钮行
    .search-buttons {
      margin-left: 8px;
    }
  }

  // 操作按钮区域
  .action-buttons {
    background-color: #fff;
    padding: 6px 20px;
    border-radius: 4px;

  }
  .acbtn-count{
    width: 100%;
    text-align: right;
    font-size: 13px;
    color: #409EFF;
  }
  .acbtn-count-right{
    margin-right: 5px;
  }
  // 分页容器
  .pagination-container {
    background-color: #fff;
    padding: 20px;
    border-radius: 4px;
    margin-top: 20px;
    text-align: right;
  }

  // Popover 内容样式
  .sku-popover {
    .popover-title {
      font-size: 16px;
      font-weight: bold;
      margin-bottom: 10px;
      color: #303133;
    }
  }
}
</style>
