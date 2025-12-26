<template>
  <div class="app-container logistics-exception-management">
    <!-- 搜索表单区域 -->
    <el-form
      :model="queryParams"
      ref="queryForm"
      :inline="true"
      class="search-form"
      @submit.native.prevent
    >
      <!-- 基础搜索条件（始终显示） -->
      <div class="search-row">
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
            style="width: 160px"
            @change="handleQuery"
          >
            <el-option
              v-for="item in customerOptions"
              :key="item.cusCode"
              :label="item.cusCode"
              :value="item.cusCode"
            />
          </el-select>
        </el-form-item>

        <!-- 物流公司 -->
        <el-form-item label="物流公司" prop="logisticsCompany">
          <el-select
            v-model="queryParams.logisticsCompany"
            placeholder="请选择"
            clearable
            filterable
            size="small"
            style="width: 160px"
            @change="handleQuery"
          >
            <el-option
              v-for="item in logisticsCompanyOptions"
              :key="item.dictValue"
              :label="item.dictLabel"
              :value="item.dictValue"
            />
          </el-select>
        </el-form-item>

        <!-- 物流渠道 -->
        <el-form-item label="物流渠道" prop="logisticsChannel">
          <el-select
            v-model="queryParams.logisticsChannel"
            placeholder="请选择物流状态"
            clearable
            filterable
            size="small"
            class="fhfsselect-box"
            @change="handleShippCel($event, logisticsChannelOptions)"
          >
            <el-option
              v-for="item in logisticsChannelOptions"
              :key="item.smCode"
              :label="'(' + item.smCode + ')' + item.smNameCn"
              :value="item.smCode"
            /></el-select>
        </el-form-item>

        <!-- 异常类型 -->
        <el-form-item label="异常类型" prop="exceptionTypeList">
          <el-select
            v-model="queryParams.exceptionTypeList"
            placeholder="请选择"
            clearable
            size="small"
            multiple
            collapse-tags
            filterable
            style="width: 235px"
            @change="handleQuery"
          >
            <el-option
              v-for="item in exceptionTypeOptions"
              :key="item.dictValue"
              :label="item.dictLabel"
              :value="item.dictValue"
            />
          </el-select>
        </el-form-item>

        <!-- 异常问题 -->
        <el-form-item label="异常问题" prop="exceptionProblem">
          <el-input
            v-model="queryParams.exceptionProblem"
            placeholder="请输入"
            clearable
            size="small"
            style="width: 220px"
            @keyup.enter.native="handleQuery"
          />
        </el-form-item>

        <!-- 处理状态 -->
        <el-form-item label="处理状态" prop="handleStatusList">
          <el-select
            v-model="queryParams.handleStatusList"
            placeholder="请选择"
            clearable
            size="small"
            style="width: 220px"
            multiple
            collapse-tags
            filterable
            @change="handleQuery"
          >
            <el-option
              v-for="item in handleStatusOptions"
              :key="item.dictValue"
              :label="item.dictLabel"
              :value="item.dictValue"
            />
          </el-select>
        </el-form-item>

        <el-form-item prop="queryList">
          <template slot="label">
            <el-dropdown
              trigger="click"
              @command="handleKeywordTypeChange"
              class="dropdown-label"
            >
              <span class="el-dropdown-link">
                {{ currentKeywordLabel }}<i class="el-icon-arrow-down el-icon--right"></i>
              </span>
              <el-dropdown-menu slot="dropdown">
                <el-dropdown-item
                  v-for="item in keywordTypeOptions"
                  :key="item.value"
                  :command="item.value"
                >
                  {{ item.label }}
                </el-dropdown-item>
              </el-dropdown-menu>
            </el-dropdown>
          </template>
          <el-input
            v-model="queryParams.queryList"
            :placeholder="keywordPlaceholder"
            clearable
            size="small"
            style="width: 220px"
            @keyup.enter.native="handleQuery"
          />
        </el-form-item>

        <!-- 目的国家 -->
        <el-form-item label="目的国家" prop="countryCode">
          <el-select
            v-model="queryParams.countryCode"
            placeholder="请选择"
            clearable
            filterable
            :filter-method="countryDataFilter"
            multiple
            collapse-tags
            size="small"
            style="width: 220px"
            @change="handleQuery"
          >
            <el-option
              v-for="item in countryOptions"
              :key="item.countryCode"
              :label="item.countryCode"
              :value="item.countryCode"
            >
            <span style="float: right; color: #8492a6; font-size: 13px">{{
                item.countryNameCN
              }}</span>
              <span style="float: left">{{ item.countryCode }}</span>
            </el-option>
          </el-select>
        </el-form-item>

        <!-- 动态label下拉：异常创建时间/处理截止时间/最终销毁时间 -->
        <el-form-item prop="dateRange">
          <template slot="label">
            <el-dropdown
              trigger="click"
              @command="handleDateTypeChange"
              class="dropdown-label"
            >
              <span class="el-dropdown-link">
                {{ currentDateLabel }}<i class="el-icon-arrow-down el-icon--right"></i>
              </span>
              <el-dropdown-menu slot="dropdown">
                <el-dropdown-item
                  v-for="item in dateTypeOptions"
                  :key="item.value"
                  :command="item.value"
                >
                  {{ item.label }}
                </el-dropdown-item>
              </el-dropdown-menu>
            </el-dropdown>
          </template>
          <el-date-picker
            v-model="queryParams.dateRange"
            type="datetimerange"
            range-separator="~"
            start-placeholder="请选择日期"
            end-placeholder="请选择日期"
            value-format="yyyy-MM-dd HH:mm:ss"
            size="small"
            style="width: 340px"
            :picker-options="pickerOptions"
            @change="handleQuery"
          />
        </el-form-item>

        <!-- 收起状态时：搜索按钮在同一行 -->
        <el-form-item class="search-buttons-inline">
          <el-button
            type="primary"
            icon="el-icon-search"
            size="mini"
            @click="handleQuery"
          >
            搜索
          </el-button>
          <el-button
            icon="el-icon-refresh"
            size="mini"
            @click="resetQuery"
          >
            重置
          </el-button>
        </el-form-item>
      </div>
    </el-form>

    <div class="czbtnbox" ref="czbtnboxRef">
      <el-button
        type="warning"
        size="mini"
        :loading="exportLoading"
        icon="el-icon-download"
        @click="handleExport"
      >
        导出
      </el-button>
    </div>
    <!-- 状态标签切换 -->
    <div class="tabs-container" ref="tabsRef">
      <span
        v-for="tab in statusTabs"
        :key="tab.value"
        :class="['tab-item', { 'active': activeTab === tab.value }]"
        @click="handleTabChange(tab.value)"
      >
        {{ tab.label }}
      </span>
    </div>

    <!-- 数据表格 -->
    <el-table
      v-loading="loading"
      :data="tableData"
      border
      ref="mainTableRef"
      :height="columHeight"
      class="data-table"
      @selection-change="handleSelectionChange"
    >
      <el-table-column
        type="selection"
        width="55">
      </el-table-column>
      <el-table-column type="index" label="序号" width="50" align="center" fixed="left" />
      <el-table-column prop="cusCode" label="客户" min-width="120" align="center" show-overflow-tooltip />
      <el-table-column prop="shopName" label="店铺 / 店铺单号" min-width="120" align="center" show-overflow-tooltip >
        <template slot-scope="scope">
          <span>{{ scope.row.shopName }}</span>
          <br>
          <span>{{ scope.row.outerOrderNo }}</span>
       </template>
      </el-table-column>
      <el-table-column prop="innerOrderNo" label="订单号/包裹号" min-width="140" align="center" show-overflow-tooltip >
        <template slot-scope="scope">
          <span>{{ scope.row.innerOrderNo }}</span>
          <br>
          <span>{{ scope.row.platformOrderNumber }}</span>
        </template>
      </el-table-column>
      <el-table-column prop="countryCode" label="目的国家" min-width="100" align="center" show-overflow-tooltip>
        <template slot-scope="scope">
          <div>{{ scope.row.countryCode }}</div>
        </template>
      </el-table-column>
      <el-table-column prop="buyerEmail" label="买家邮箱" min-width="160" align="center" show-overflow-tooltip />
      <el-table-column prop="exceptionWaybillNo" label="异常运单号/物流跟踪号" min-width="180" align="center" show-overflow-tooltip >
        <template slot-scope="scope">
          <span>{{ scope.row.waybillNumber }}</span>
          <br>
          <span>{{ scope.row.trackingNumber }}</span>
        </template>
      </el-table-column>
      <el-table-column prop="resendTrackingNumber" label="重派跟踪号" min-width="150" align="center" show-overflow-tooltip>
      </el-table-column>
      <el-table-column prop="logisticsCompany" label="物流公司" min-width="110" align="center" show-overflow-tooltip />
      <el-table-column prop="logisticsChannel" label="物流渠道" min-width="110" align="center" show-overflow-tooltip />
      <el-table-column prop="handleStatus" label="处理状态" min-width="100" align="center">
        <template slot-scope="scope">
          <el-tag
           :class="getStatusClass(scope.row.handleStatus)"
          > {{ getDictLabel(scope.row.handleStatus, handleStatusOptions) }}</el-tag>
<!--          <span :class="getStatusClass(scope.row.handleStatus)">-->
<!--            {{ getDictLabel(scope.row.handleStatus, handleStatusOptions) }}-->
<!--          </span>-->
        </template>
      </el-table-column>
      <el-table-column prop="exceptionTypeName" label="异常/工单类型" min-width="150" align="center" show-overflow-tooltip>
        <template slot-scope="scope">
          <span>{{ scope.row.exceptionTypeName }}</span>
          <br>
          <span>{{ scope.row.woTypeName }}</span>
          </template>
      </el-table-column>
      <el-table-column prop="exceptionProblem" label="异常问题" min-width="200" align="center" show-overflow-tooltip >
        <template slot-scope="scope">
          <span style="color: #F56C6C;">{{ scope.row.exceptionProblem }}</span>
        </template>
      </el-table-column>
      <el-table-column prop="remark" label="备注" min-width="200" align="center" show-overflow-tooltip />
      <el-table-column prop="deliveryException" label="派送异常" min-width="180" align="center" show-overflow-tooltip >
        <template slot-scope="scope">
          <p class="width100 pd0-mg0">
            {{ scope.row.deliveryException?'是':'否' }}
          </p>
          <p class="width100 pd0-mg0" style="margin-top: 3px; color: #F56C6C" v-if="scope.row.exceptionProblem">{{ scope.row.exceptionProblem }}</p>
        </template>
      </el-table-column>
      <el-table-column prop="destroyTime" label="最终销毁时间" min-width="160" align="center" show-overflow-tooltip />
      <el-table-column prop="processDeadline" label="处理截止时间" min-width="160" align="center" show-overflow-tooltip />
      <el-table-column prop="exceptionCreateTime" label="异常创建时间" min-width="160" align="center" show-overflow-tooltip />
      <el-table-column prop="dimensions" label="长宽高(cm)" min-width="150" align="center" show-overflow-tooltip >
        <template slot-scope="scope">
          <span v-if="scope.row.length">{{ scope.row.length }} / </span>
          <span v-if="scope.row.width">{{ scope.row.width }} / </span>
          <span v-if="scope.row.height">{{ scope.row.height }}</span>
        </template>
      </el-table-column>
      <el-table-column prop="suggestedUnitPrice" label="建议申报价格" min-width="100" align="center" show-overflow-tooltip />
      <el-table-column prop="suggestDeclarePrice" label="预报重/计费重" min-width="120" align="center" show-overflow-tooltip >
        <template slot-scope="scope">
          <span>{{ scope.row.forecastWeight }}  </span>
          <span v-if="scope.row.chargeWeight"> / {{ scope.row.chargeWeight }}  </span>
        </template>
      </el-table-column>
      <el-table-column prop="suggestDeclarePrice" label="实际重/体积重" min-width="120" align="center" show-overflow-tooltip >
        <template slot-scope="scope">
          <span>{{ scope.row.actualWeight }}  </span>
          <span v-if="scope.row.volumeWeight"> / {{ scope.row.volumeWeight }}  </span>
        </template>
      </el-table-column>
      <el-table-column
        fixed="right"
        label="操作"
        align="center"
        width="150">
        <template slot-scope="scope">
          <el-button type="text"
                     v-if="scope.row.operationRecords && scope.row.operationRecords.length > 0"
                     size="small" @click="handleShowRecord(scope.row)">处理记录</el-button>
          <el-button type="text" size="small" @click="handleShowOther(scope.row)">其他信息</el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 分页组件  v-show="total > 0"-->
    <pagination
      :total="total"
      :page.sync="queryParams.current"
      :limit.sync="queryParams.size"
      :page-sizes="pageSizes"
      @pagination="getList"
    />

    <!-- 处理记录抽屉 -->
    <el-drawer
      title="处理记录"
      :visible.sync="recordDrawer.visible"
      direction="rtl"
      size="600px"
      :before-close="handleCloseRecordDrawer"
    >
      <div class="record-drawer-content">
        <!-- 时间轴 -->
        <el-timeline class="record-timeline" v-if="recordDrawer.currentRow && recordDrawer.currentRow.operationRecords && recordDrawer.currentRow.operationRecords.length > 0">
          <el-timeline-item
            v-for="(record, index) in recordDrawer.currentRow.operationRecords"
            :key="index"
            :timestamp="parseTime2(record.handleTime)"
            placement="top"
            :color="record.color || '#0bbd87'"
          >
            <!-- 记录标题 -->
            <div class="record-header">
              <el-link :type="record.linkType || 'primary'" :underline="false">
                {{ record.opFormat }}
              </el-link>
            </div>

            <!-- 记录内容 -->
            <div class="record-content">
              <!-- 备注信息 -->
              <div class="record-item">
                <span class="record-label">备注：</span>
                <span class="record-value">{{ record.remark }}</span>
              </div>

              <!-- 增值服务 */-->
              <div class="record-item">
                <el-descriptions class="descbox-item" :labelStyle="{color: '#909090'}">
                  <el-descriptions-item>
                    <template slot="label">
                      增值服务
                    </template>
                    <ul class="descul-box" v-if="record.extraServices && record.extraServices.length > 0">
                      <li v-for="(item2, index2) in record.extraServices" :key="index2">
                        {{ item2.extraResult }} --  {{ item2.extraStatus }}
                      </li>
                    </ul>
                  </el-descriptions-item>
                </el-descriptions>
              </div>

              <!-- 附件 */-->
              <div class="record-item" v-if="record.ossUrlList && record.ossUrlList.length > 0" :labelStyle="{color: '#909090'}">
                <el-descriptions class="descbox-item">
                  <el-descriptions-item>
                    <template slot="label">
                      附件
                    </template>
                    <ul class="descul-box">
                      <li v-for="(item3, index3) in record.ossUrlList" :key="index3">
                        <el-link :type="'primary'"  :href="item3.url" target="_blank">
                          {{ item3.fileName }}
                        </el-link>
                      </li>
                    </ul>
                  </el-descriptions-item>
                </el-descriptions>
              </div>
            </div>
          </el-timeline-item>
        </el-timeline>

        <!-- 无数据提示 -->
        <el-empty
          v-if="!recordDrawer.currentRow || !recordDrawer.currentRow.operationRecords || recordDrawer.currentRow.operationRecords.length === 0"
          description="暂无处理记录"
        />
      </div>

      <!-- 底部按钮 -->
      <div class="drawer-footer">
        <el-button size="small" @click="handleCloseRecordDrawer">关 闭</el-button>
<!--        <el-button type="primary" size="small" @click="handleConfirmRecord">确定</el-button>-->
      </div>
    </el-drawer>
    <!-- 其他信息 -->
    <el-drawer
      title="其他信息"
      :visible.sync="otherInfoModel.visible"
      size="600px"
    >
      <div class="record-drawer-content">
        <el-descriptions :column="1" border :labelStyle="{width: '120px'}">
          <el-descriptions-item label="附加费用">{{ otherInfoModel.dataObj.surcharge }}</el-descriptions-item>
          <el-descriptions-item label="承运商电话">
            {{ otherInfoModel.dataObj.carrierPhone }}
          </el-descriptions-item>
          <el-descriptions-item label="承运商简称">
            {{ otherInfoModel.dataObj.carrierShortName }}
          </el-descriptions-item>
          <el-descriptions-item label="承运商官网">
            {{ otherInfoModel.dataObj.carrierWebsite }}
          </el-descriptions-item>
          <el-descriptions-item label="承运商备注">
             <div v-html="otherInfoModel.dataObj.carrierRemark "></div>
          </el-descriptions-item>
        </el-descriptions>
      </div>

      <!-- 底部按钮 -->
      <div class="drawer-footer">
        <el-button size="small" @click="handleCloseOtherDrawer">关闭</el-button>
      </div>
    </el-drawer>
  </div>
</template>

<script>
/**
 * 物流异常管理页面
 * 功能：物流异常信息的查询、展示、导出
 */
import { getListByPage, exportDataFile } from '@/api/business/logisticeExcep.js'
import {
  listMerchantApi,
  listShippingMethodApi
} from "@/api/pub/pubApi";
import {
  listCountry
} from "@/api/product/country";
export default {
  name: 'LogisticsExceptionManagement',

  data() {
    return {
      exportLoading: false, // 导出按钮加载状态
      columHeight: 100,
      // ==================== 加载状态 ====================
      loading: false,

      // ==================== 分页配置 ====================
      total: 0,
      pageSizes: [20, 50, 100, 200],

      // ==================== 表格数据 ====================
      tableData: [],
      selectedRows: [],

      // ==================== 搜索相关 ====================
      showAdvancedSearch: false, // 是否展开高级搜索

      // 查询参数
      queryParams: {
        current: 1,
        size: 20,
        cusCodeList: [],                  // 客户ID
        logisticsCompany: '',       // 物流公司
        logisticsChannel: '',       // 物流渠道
        exceptionTypeList: [],          // 异常类型
        exceptionProblem: '',       // 异常问题
        handleStatusList: [],           // 处理状态
        queryType: '0',     // 关键字类型
        queryList: '',           // 关键字值
        countryCode: '',          // 目的国家
        queryTimeType: '1', // 日期类型
        dateRange: [],              // 日期范围
        tabStatus: '1',        // 标签状态
      },

      // 动态label - 关键字类型选项
      keywordTypeOptions: [
        { value: '0', label: '订单号' },
        { value: '1', label: '店铺电话' },
        { value: '2', label: '异常运单号' },
        { value: '3', label: '物流跟踪号' },
        { value: '4', label: '重派单号' },
        { value: '5', label: '买家邮箱' }
      ],

      // 动态label - 日期类型选项
      dateTypeOptions: [
        { value: '1', label: '异常创建时间' },
        { value: '2', label: '处理截止时间' },
        { value: '3', label: '最终销毁时间' }
      ],

      // 日期选择器配置
      pickerOptions: {
        shortcuts: [
          {
            text: '最近一周',
            onClick(picker) {
              const end = new Date();
              const start = new Date();
              start.setTime(start.getTime() - 3600 * 1000 * 24 * 7);
              picker.$emit('pick', [start, end]);
            }
          },
          {
            text: '最近一个月',
            onClick(picker) {
              const end = new Date();
              const start = new Date();
              start.setTime(start.getTime() - 3600 * 1000 * 24 * 30);
              picker.$emit('pick', [start, end]);
            }
          },
          {
            text: '最近三个月',
            onClick(picker) {
              const end = new Date();
              const start = new Date();
              start.setTime(start.getTime() - 3600 * 1000 * 24 * 90);
              picker.$emit('pick', [start, end]);
            }
          }
        ]
      },

      // ==================== 下拉选项数据 ====================
      customerOptions: [],          // 客户选项
      logisticsCompanyOptions: [],  // 物流公司选项
      logisticsChannelOptions: [],  // 物流渠道选项
      exceptionTypeOptions: [],     // 异常类型选项
      handleStatusOptions: [],      // 处理状态选项
      countryOptions: [],           // 国家选项
      countryList: [],           // 国家选项备份

      // ==================== 标签页配置 ====================
      activeTab: '1',
      statusTabs: [
        { value: '1', label: '待处理' },
        { value: '2', label: '已处理' },
        { value: '3', label: '全部' }
      ],

      // ==================== 处理记录抽屉 ====================
      recordDrawer: {
        visible: false,       // 抽屉是否可见
        currentRow: null,     // 当前选中的行数据
      },
      // ===================== 其他信息弹框 ====================
      otherInfoModel:{
        visible: false,
        dataObj:{
          surcharge: '22', // 附加费用
          carrierPhone: '33', // 承运商电话
          carrierShortName: '44', // 承运商简称
          carrierWebsite: '55', // 承运商官网
          carrierRemark: '66', // 承运商备注
        }
      }
    };
  },

  computed: {
    /**
     * 当前关键字label
     */
    currentKeywordLabel() {
      const item = this.keywordTypeOptions.find(
        opt => opt.value === this.queryParams.queryType
      );
      return item ? item.label : '订单号';
    },

    /**
     * 当前日期label
     */
    currentDateLabel() {
      const item = this.dateTypeOptions.find(
        opt => opt.value === this.queryParams.queryTimeType
      );
      return item ? item.label : '异常创建时间';
    },

    /**
     * 关键字输入框placeholder
     */
    keywordPlaceholder() {
      return `请输入${this.currentKeywordLabel}`;
    }
  },

  created() {
    this.initOptions();
    this.getList();
    this.resetPageHeight()
  },

  methods: {
    // ==================== 初始化相关 ====================

    parseTime2(info){
      return this.parseTime(new Date(info), '{y}-{m}-{d} {h}:{i}:{s}')
    },

    /**
     * 初始化下拉选项数据
     */
    initOptions() {
      this.getCustomerOptions();
      this.getLogisticsCompanyOptions();
      this.getLogisticsChannelOptions();
      this.getExceptionTypeOptions();
      this.getHandleStatusOptions();
      this.getCountryOptions();
    },

    /**
     * 获取客户选项
     */
    async getCustomerOptions() {
      listMerchantApi().then(res => {
        this.customerOptions = res.data;
      });
    },

    /**
     * 获取物流公司选项
     */
    async getLogisticsCompanyOptions() {
      this.getDicts('logistics_type').then(res=>{
        this.logisticsCompanyOptions = res.data || [];
      })
    },

    /**
     * 获取物流渠道选项
     */
    async getLogisticsChannelOptions() {
      listShippingMethodApi().then(res => {
        this.logisticsChannelOptions = res.data;
      });
    },
    /**
     * 物流渠道change
     * **/
    handleShippCel(val, list){
     this.handleQuery()
    },

    /**
     * 获取异常类型选项
     */
    async getExceptionTypeOptions() {
      this.getDicts('logistics_exception_type').then(res=>{
        this.exceptionTypeOptions = res.data || [];
      })
    },

    /**
     * 获取处理状态选项
     */
    async getHandleStatusOptions() {
      // TODO: 调用实际API获取处理状态列表
      this.getDicts('logistics_exception_handle_status').then(res=>{
        this.handleStatusOptions = res.data || [];
      })

    },

    /**
     * 获取国家选项
     */
    async getCountryOptions() {
      const resp = await listCountry();
      this.countryOptions = resp.data;
      this.countryList = resp.data;
    },
    /**
     * 国家筛选
     * **/
    countryDataFilter(val) {
      this.value = val;
      if (val) {
        this.countryOptions = this.countryList.filter(item => {
          if (
            item.countryNameCN.indexOf(val) > -1 ||
            item.countryCode.toUpperCase().indexOf(val.toUpperCase()) > -1
          ) {
            return true;
          }
        });
      } else {
        this.countryOptions = this.countryList;
      }
    },

    // ==================== 数据查询相关 ====================

    /**
     * 获取列表数据
     */
    async getList() {
      this.loading = true;
      // let params = {
      //   "current": this.queryParams.current,
      //   "size": this.queryParams.size,
      //
      //   "tabStatus": this.queryParams.tabStatus
      // };
      let params = this.queryParams;
      getListByPage(params).then(res=>{
        const result = res.data;
        this.loading = false;
        this.tableData = result.records || [];
        this.total = Number(result.total);
        this.resetPageHeight();
      })

    },

    /**
     * 构建查询参数
     */
    buildQueryParams() {
      const params = {
        ...this.queryParams,
        idList: this.selectedRows.length > 0?this.selectedRows.map(item=>item.id) : []
      };
      // 删除分页参数
      delete params.current;
      delete params.size;
      // 处理日期范围
      if (this.queryParams.dateRange && this.queryParams.dateRange.length === 2) {
        params[`createTimeStart`] = this.queryParams.dateRange[0];
        params[`createTimeEnd`] = this.queryParams.dateRange[1];
      }

      return params;
    },

    /**
     * 搜索按钮操作
     */
    handleQuery() {
      this.queryParams.current = 1;
      // 处理日期范围
      if (this.queryParams.dateRange && this.queryParams.dateRange.length === 2) {
        this.queryParams.dateRange[`createTimeStart`] = this.queryParams.dateRange[0];
        this.queryParams.dateRange[`createTimeEnd`] = this.queryParams.dateRange[1];
      }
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
        cusCodeList: [],
        logisticsCompany: '',
        logisticsChannel: '',
        exceptionTypeList: [],
        exceptionProblem: '',
        handleStatusList: [],
        queryType: '0',
        queryList: '',
        countryCode: '',
        queryTimeType: '1',
        dateRange: [],
        tabStatus: this.activeTab
      };
      this.handleQuery();
    },

    // ==================== 高级搜索相关 ====================

    /**
     * 切换高级搜索展开/收起
     */
    toggleAdvancedSearch() {
      this.showAdvancedSearch = !this.showAdvancedSearch;
      this.resetPageHeight();
    },

    /**
     * 关键字类型切换
     */
    handleKeywordTypeChange(type) {
      this.queryParams.queryType = type;
      this.queryParams.queryList = '';
    },

    /**
     * 日期类型切换
     */
    handleDateTypeChange(type) {
      this.queryParams.queryTimeType = type;
      this.queryParams.dateRange = [];
    },

    // ==================== 标签页相关 ====================

    /**
     * 标签页切换
     */
    handleTabChange(tab) {
      this.activeTab = tab;
      this.queryParams.tabStatus = tab;
      this.queryParams.current = 1;
      this.getList();
    },

    // ==================== 表格相关 ====================

    /**
     * 表格多选变化
     */
    handleSelectionChange(selection) {
      this.selectedRows = selection;
    },

    /**
     * 获取处理状态样式类
     */
    getStatusClass(status) {
      const classMap = {
        '1': 'status-pending',
        '2': 'status-processing',
        '3': 'status-proceqr',
        '4': 'status-processed',
        '5': 'status-proceqr',
        '6': 'status-pending',
      };
      return classMap[status] || '';
    },

    /**
     * 获取处理状态文本
     */
    getStatusLabel(status) {
      const labelMap = {
        '1': '待处理',
        '2': '处理中',
        '3': '已处理'
      };
      return labelMap[status] || status;
    },

    // ==================== 导出相关 ====================

    /**
     * 导出操作
     */
    async handleExport() {
      try {
        let params = this.buildQueryParams();
        // params 中 idList长度为0, 或者其余参数cusCodeList logisticsCompany logisticsChannel exceptionTypeList exceptionProblem handleStatusList queryList countryCode dateRange全部为空时，则不执行导出
        if (params.idList.length === 0 && params.cusCodeList.length === 0 && !params.logisticsCompany && !params.logisticsChannel && params.exceptionTypeList.length === 0 && !params.exceptionProblem && params.handleStatusList.length === 0 && !params.queryList && !params.countryCode && params.dateRange.length === 0) {
          this.$message.warning('请至少输入一个查询条件或者勾选一条表格数据');
          return
        }
        let that = this;
        that.exportLoading = true;
        exportDataFile(params).then(res=>{
          try {
            that.exportFile(res, "物流异常数据.xlsx", "application/vnd.ms-excel");
          } finally{
            this.$message.success('导出完成');
            that.exportLoading = false;
          }
        })
      } catch (error) {
        this.$message.error('导出失败');
        this.exportLoading = false;
      }
    },

    /**
     * 重置表格高度
     * **/
    // 重置页面高度
    resetPageHeight() {
      let _this = this;
      let t = setTimeout(() => {
        clearTimeout(t);
        let hnum = _this.$refs.queryForm.$el.offsetHeight;
        let czbtnboxRef = _this.$refs.czbtnboxRef.offsetHeight;
        let tabsheight = _this.$refs.tabsRef.offsetHeight;
        _this.columHeight = `calc(100vh - ${200 + hnum + czbtnboxRef + tabsheight}px)`;
        _this.$refs.mainTableRef.doLayout();
      }, 300);
    },

    // ==================== 处理记录相关 ====================

    /**
     * 显示处理记录抽屉
     */
    async handleShowRecord(row) {
      this.recordDrawer.currentRow = row;
      this.recordDrawer.visible = true;
    },

    /**
     * 关闭处理记录抽屉
     */
    handleCloseRecordDrawer() {
      this.recordDrawer.visible = false;
      this.recordDrawer.currentRow = null;
    },

    /**
     * 确认处理记录
     */
    handleConfirmRecord() {
      // 可以在这里添加确认逻辑
      this.handleCloseRecordDrawer();
    },

    /** 其他信息弹框 **/
    handleShowOther(row){
      this.otherInfoModel.visible =true;
      this.otherInfoModel.dataObj = row;
    },
    /** 关闭其他信息弹框 **/
    handleCloseOtherDrawer(){
      this.otherInfoModel.visible = false;
      this.otherInfoModel.dataObj = {};
    },
  }
};
</script>

<style scoped lang="scss">
.logistics-exception-management {
  padding: 15px;
  background-color: #fff;

  /* 搜索表单样式 */
  .search-form {
    .search-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;

      .el-form-item {
        margin-bottom: 10px;
        margin-right: 15px;
      }
    }

    /* 搜索按钮样式 */
    .search-buttons-inline {
      margin-bottom: 10px;
    }

    /* 下拉label样式 */
    .dropdown-label {
      .el-dropdown-link {
        cursor: pointer;
        color: #606266;
        font-size: 14px;

        &:hover {
          color: #409EFF;
        }

        .el-icon--right {
          margin-left: 3px;
        }
      }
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
        color: #409EFF;
      }

      &.active {
        color: #409EFF;
        border-bottom-color: #409EFF;
      }
    }
  }

  /* 表格样式 */
  .data-table {
    width: 100%;
  }

  /* 状态样式 */
  .status-pending {
    color: #c18b3a;
    background-color: rgba(230,162,60, 0.1);
    border-color: rgba(230,162,60, 0.3);
  }

  .status-processing {
    color: #409EFF;
    background-color: rgba(64,138,219, 0.1);
    border-color: rgba(64,138,219, 0.3);
  }

  .status-processed {
    color: #67C23A;
    background-color: rgba(89,163,51, 0.1);
    border-color: rgba(89,163,51, 0.3);
  }

  .status-proceqr {
    color: #909090;
    background-color: rgba(124,125,128, 0.1);
    border-color: rgba(124,125,128, 0.3);
  }
}

/* 处理记录抽屉样式 */
::v-deep .el-drawer__body {
  padding: 20px;
  display: flex;
  flex-direction: column;
  height: calc(100% - 60px);
}

.record-drawer-content {
  flex: 1;
  overflow-y: auto;
  padding-right: 10px;

  /* 时间轴样式 */
  .record-timeline {
    padding: 10px 0;

    .el-timeline-item__timestamp {
      color: #909399;
      font-size: 13px;
      margin-bottom: 8px;
    }

    /* 记录头部 */
    .record-header {
      margin-bottom: 12px;

      .el-link {
        font-size: 14px;
        font-weight: 600;
      }
    }

    /* 记录内容 */
    .record-content {
      background-color: #f5f7fa;
      padding: 12px 15px;
      border-radius: 4px;
      line-height: 1.8;

      .record-item {
        margin-bottom: 8px;
        font-size: 13px;
        color: #606266;

        &:last-child {
          margin-bottom: 0;
        }

        .record-label {
          color: #909399;
          margin-right: 5px;
        }

        .record-value {
          color: #303133;
        }
      }
    }
  }
}

/* 抽屉底部按钮 */
.drawer-footer {
  padding: 10px 20px 0;
  border-top: 1px solid #e4e7ed;
  text-align: right;
  background-color: #fff;

  .el-button {
    margin-left: 10px;
  }
}

.descbox-item{
  ::v-deep .el-descriptions__body{
    background-color: transparent;
  }
}

.descul-box{
  &>li{
    list-style: none;
    width: 100%;
    margin-bottom: 3px;
  }
}

.czbtnbox{
  width: 100%;
  text-align: left;
  padding-left: 3px;
  box-sizing: border-box;
  margin: 5px 0;
}
</style>
