<template>
    <div class="">
      <!-- 搜索表单 -->
      <el-form
        :model="queryParams"
        ref="queryForm"
        :inline="true"
        class="formbox"
        label-width="70px"
      >
        <!-- 采购单号 -->
        <el-form-item label="采购单号">
          <el-input
            v-model.trim="queryParams.purchaseOrderNo"
            placeholder="请输入采购单号"
            clearable
            style="width: 220px"
            size="small"
            @keyup.enter.native="handleQuery"
            @clear="handleQuery"
          />
        </el-form-item>
  
        <!-- 精确模糊搜索 sku 款式编码 -->
        <el-form-item label="">
          <el-select
            v-model="queryParams.isFuzzy"
            size="small"
            style="width: 100px"
          >
          <el-option label="精确搜索" :value="false"></el-option>
          <el-option label="模糊搜索" :value="true"></el-option>
          </el-select>
        </el-form-item>
        <!-- sku,款式编码 -->
        <el-form-item label="" class="search-input-item">
          <el-input
            v-model="queryParams.query1Str"
            placeholder="回车批量搜索"
            clearable
            size="small"
            style="width: 320px"
            @keyup.enter.native="mulHandleQuery(queryParams.query1Str)"
          >
            <el-select
              v-model="queryParams.query1Type"
              slot="prepend"
              size="small"
              style="width: 130px"
            >
              <el-option label="系统SKU" value="1"></el-option>
              <el-option label="款式编码" value="2"></el-option>
            </el-select>
          </el-input>
        </el-form-item>

        <!-- 客户 -->
        <el-form-item label="客户" label-width="50px">
          <el-select
            v-model="queryParams.cusCodeList"
            placeholder="请选择客户"
            clearable
            collapse-tags
            multiple
            filterable
            size="small"
            style="width: 220px"
            @change="handleQuery"
          >
            <el-option
              v-for="item in merchantOptions"
              :key="item.id"
              :label="item.cusCode"
              :value="item.cusCode"
            />
          </el-select>
        </el-form-item>

        <!-- 采购员 -->
        <el-form-item label="采购员" >
          <el-select
            v-model="queryParams.buyer"
            placeholder="请选择采购员"
            clearable
            collapse-tags
            multiple
            filterable
            size="small"
            style="width: 220px"
            @change="handleQuery"
          >
            <el-option
              v-for="item in purchaseOptions"
              :key="item.userId"
              :label="item.nickName"
              :value="item.userId"
            />
          </el-select>
        </el-form-item>
  
        <!-- 创建人 -->
        <el-form-item label="创建人" >
          <el-select
            v-model="queryParams.creator"
            placeholder="请选择创建人"
            clearable
            collapse-tags
            multiple
            filterable
            size="small"
            style="width: 220px"
            @change="handleQuery"
          >
            <el-option
              v-for="item in creatorOption"
              :key="item.userId"
              :label="item.nickName"
              :value="item.userId"
            />
          </el-select>
        </el-form-item>

        <!-- 财务 -->
        <el-form-item label="财务" v-if="isSeniorFlg" label-width="50px">
          <el-select
            v-model="queryParams.financeUser"
            placeholder="请选择财务"
            clearable
            collapse-tags
            multiple
            filterable
            size="small"
            style="width: 220px"
            @change="handleQuery"
          >
            <el-option
              v-for="item in cwListOption"
              :key="item.userId"
              :label="item.nickName"
              :value="item.userId"
            />
          </el-select>
        </el-form-item>
  
        <!-- 时间类型和时间范围 -->
        <el-form-item label="" v-if="isSeniorFlg">
          <div class="display-flex">
            <div style="width: 90px; text-align: right">
              <el-dropdown
                @command="(cmd, ...args) => this.handleCommand(cmd, 'timeType')"
              >
                <span class="el-dropdown-link">
                  {{ labelObj.timeType
                  }}<i class="el-icon-arrow-down el-icon--right"></i>
                </span>
                <el-dropdown-menu slot="dropdown">
                  <el-dropdown-item
                    v-for="(item, index) in selectTimeTypes"
                    :key="'time_' + item.command + '_' + index"
                    :command="item"
                  >
                    {{ item.label }}
                  </el-dropdown-item>
                </el-dropdown-menu>
              </el-dropdown>
            </div>
            <div style="margin-left: 3px">
              <el-date-picker
                style="width: 220px"
                v-model="queryParams.startTime"
                size="small"
                placeholder="开始时间"
                value-format="yyyy-MM-dd"
                type="date"
                :picker-options="startPickerOptions"
                @change="handleQuery"
              ></el-date-picker>
              <span style="box-sizing: border-box; margin: 0 6px">-</span>
              <el-date-picker
                style="width: 220px"
                v-model="queryParams.endTime"
                size="small"
                placeholder="结束时间"
                value-format="yyyy-MM-dd"
                type="date"
                :picker-options="endPickerOptions"
                @change="handleQuery"
              ></el-date-picker>
            </div>
          </div>
        </el-form-item>
  
        <!-- 备注 -->
        <el-form-item v-if="isSeniorFlg">
          <div class="display-flex">
            <div style="width: 86px; text-align: right">
              <el-dropdown
                @command="(cmd, ...args) => this.handleCommand(cmd, 'query2Type')"
              >
                <span class="el-dropdown-link">
                  {{ labelObj.query2Type
                  }}<i class="el-icon-arrow-down el-icon--right"></i>
                </span>
                <el-dropdown-menu slot="dropdown">
                  <el-dropdown-item
                    v-for="(item, index) in selectRemarkTypes"
                    :key="'remark_' + item.command + '_' + index"
                    :command="item"
                  >
                    {{ item.label }}
                  </el-dropdown-item>
                </el-dropdown-menu>
              </el-dropdown>
            </div>
            <div style="margin-left: 3px">
              <el-input
                v-model.trim="queryParams.query2Str"
                placeholder="请输入关键词搜索"
                clearable
                style="width: 220px"
                size="small"
                @keyup.enter.native="handleQuery"
              />
            </div>
          </div>
        </el-form-item>
  
        <el-form-item>
          <el-button
            type="primary"
            icon="el-icon-search"
            size="mini"
            @click="handleQuery"
          >
            搜索
          </el-button>
          <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">
            重置
          </el-button>
          <el-button type="primary" size="mini" @click="handleToggleSenior">
            {{ isSeniorFlg ? "收起高级检索" : "展开高级搜索" }}
          </el-button>
        </el-form-item>
      </el-form>
      
      <!-- 功能按钮 -->
      <div style="margin: 10px;">
        <el-button size="mini" type="primary" plain @click="batchAudit"  v-show="queryParams.tableIdx == '1'" v-hasPermi="['purchase:abnormal:audit']">财务审核</el-button>
        <el-button size="mini" type="primary" plain @click="batchConfirm"  v-show="queryParams.tableIdx == '5'" v-hasPermi="['purchase:abnormal:mulConfirm']">批量确认</el-button>
        <el-button size="mini" type="primary" plain :loading="deleteLoading" :disabled="deleteLoading"  v-show="queryParams.tableIdx == '1'" @click="batchDelete" v-hasPermi="['purchase:abnormal:mulDel']">批量删除</el-button>
        <el-button size="mini" type="primary" plain  :loading="exportLoading" :disabled="exportLoading" @click="exportAbnormal" v-hasPermi="['purchase:abnormal:export']">导出</el-button>
      </div>
      <!-- 切换 -->
      <div style="margin-top: 10px">
        <el-tabs v-model="queryParams.tableIdx" @tab-click="handleClick">
          <el-tab-pane
            v-for="tab in statusTabs"
            :key="tab.dictValue"
            :label="tab.dictLabel"
            :name="tab.dictValue"
          >
          </el-tab-pane>
        </el-tabs>
      </div>
      <!-- 表格 -->
      <el-table
        ref="mainTableRef"
        :data="tableData"
        style="width: 100%"
        v-loading="loading"
        :height="tableHeight"
        class="tableClass"
        @selection-change="handleSelectionChange"
      >
        <el-table-column
          fixed
          type="selection"
          width="55">
        </el-table-column>
        
        <el-table-column
          prop="cusCode"
          label="客户"
          align="center"
          width="120"
          show-overflow-tooltip
        />
  
        <el-table-column
          prop="purchaseOrderNo"
          label="采购单号"
          align="center"
          width="160"
          show-overflow-tooltip
        />
        
        <el-table-column
          prop=""
          label="商品信息"
          align="center"
          width="150"
          show-overflow-tooltip
        >
          <template slot-scope="scope">
            <div>{{scope.row.sku}}</div>
            <div>{{scope.row.styleCode}}</div>
            <!-- <div
              v-for="(item, index) in scope.row.skuStyles.slice(
                0,
                scope.row.isExpandSku ? scope.row.skuStyles.length : 2
              )"
              :key="index"
              style="margin-bottom: 4px;"
            >
             <p>{{item}}</p>
            </div>
            <el-button
              type="text"
              v-if="scope.row.skuStyles && scope.row.skuStyles.length > 2"
              @click="handleExpandSku(scope.row)"
              style="margin-top: 4px;"
            >
              <template v-if="!scope.row.isExpandSku">
                展开({{ scope.row.skuStyles.length }})<i class="el-icon-caret-bottom"></i>
              </template>
              <template v-else>
                收起<i class="el-icon-caret-top"></i>
              </template>
            </el-button> -->
          </template>
        </el-table-column>
  
        <el-table-column
          prop="purchaseQty"
          label="采购数量"
          align="center"
          width="120"
        />
  
        <el-table-column
          prop="abnormalQty"
          label="异常数量"
          align="center"
          width="120"
        >
          <template slot-scope="scope">
            <editableCell
                v-if="scope.row.financeStatus === 0"
                cellType="input"
                :inputValue="scope.row.abnormalQty"
                @hdBlur="handleTbRowsBlur($event, scope.row, 'abnormalQty')"
            ></editableCell>
            <span v-else>{{scope.row.abnormalQty}}</span>
          </template>
        </el-table-column>
  
        <el-table-column
          prop="abnormalTime"
          label="异常时间"
          align="center"
          width="180"
          show-overflow-tooltip
        />
  
        <el-table-column
          prop="purchaseTime"
          label="采购时间"
          align="center"
          width="180"
          show-overflow-tooltip
        />
  
        <el-table-column
          prop="abnormalReason"
          label="异常原因"
          align="center"
          width="150"
          show-overflow-tooltip
        >
          <template slot-scope="scope">
              <editableCell
                  v-if="scope.row.financeStatus === 0"
                  cellType="input"
                  :inputValue="scope.row.abnormalReason"
                  @hdBlur="handleTbRowsBlur($event, scope.row, 'abnormalReason')"
              ></editableCell>
              <span v-else>{{scope.row.abnormalReason}}</span>
            </template>
        </el-table-column>

        <el-table-column
          prop="abnormalType"
          label="异常类型"
          align="center"
          width="120"
          show-overflow-tooltip
        >
          <template slot-scope="scope">
            <editableCell
              v-if="scope.row.financeStatus === 0"
              cellType="select"
              :inputValue="scope.row.abnormalTypeName"
              :optionData="abnormalTypeOptions"
              :rowItemObj="scope.row"
              rowKeyName="abnormalTypeName"
              @hdChange="handleAbnormalTypeChange($event, scope.row)"
            />
            <span v-else>{{ scope.row.abnormalTypeName }}</span>
          </template>
        </el-table-column>
  
        <el-table-column
          prop="remark"
          label="备注"
          align="center"
          width="150"
          show-overflow-tooltip
        >
          <template slot-scope="scope">
            <editableCell
                v-if="scope.row.financeStatus === 0"
                cellType="input"
                :inputValue="scope.row.remark"
                @hdBlur="handleTbRowsBlur($event, scope.row, 'remark')"
            ></editableCell>
            <span v-else>{{scope.row.remark}}</span>
          </template>
        </el-table-column>
  
        <el-table-column
          prop="purchaseName"
          label="采购员"
          align="center"
          width="150"
          show-overflow-tooltip
        >
          <template slot-scope="scope">
            {{ scope.row.purchaseName || '采购主管' }}
          </template>
        </el-table-column>
  
        <el-table-column
          prop="financeStatus"
          label="财务审核状态"
          align="center"
          width="100"
        >
          <template slot-scope="scope">
            <span :style="{ color: getFinanceStatusColor(scope.row.financeStatus) }">
              {{ getFinanceStatusLabel(scope.row.financeStatus) }}
            </span>
          </template>
        </el-table-column>
  
        <el-table-column
          prop="financeRemark"
          label="财务备注"
          align="center"
          width="150"
          show-overflow-tooltip
        >
          <template slot-scope="scope">
            <editableCell
                cellType="input"
                :inputValue="scope.row.financeRemark"
                @hdBlur="handleTbRowsBlur($event, scope.row, 'financeRemark')"
            ></editableCell>
          </template>
        </el-table-column>
  
        <el-table-column
          prop="createByName"
          label="创建人/创建时间"
          align="center"
          width="160"
          show-overflow-tooltip
        >
          <template slot-scope="scope">
            <div>{{scope.row.createByName}}</div>
            <div>{{scope.row.gmtCreate}}</div>
          </template>
        </el-table-column>

        <el-table-column
          prop="createByName"
          label="修改人/修改时间"
          align="center"
          width="160"
          show-overflow-tooltip
        >
          <template slot-scope="scope">
            <div>{{scope.row.modifiedByName}}</div>
            <div>{{scope.row.gmtModified}}</div>
          </template>
        </el-table-column>

        <el-table-column
          prop="createByName"
          label="审核人/审核时间"
          align="center"
          width="160"
          show-overflow-tooltip
        >
          <template slot-scope="scope">
            <div>{{scope.row.auditByName}}</div>
            <div>{{scope.row.auditTime}}</div>
          </template>
        </el-table-column>

        <el-table-column
          fixed="right"
          label="操作"
          align="center"
          width="180"
        >
          <template slot-scope="scope">
            <el-button type="text" size="small" v-if="scope.row.financeStatus === 0" @click="auditHandle(scope.row)" v-hasPermi="['purchase:abnormal:audit']">审核</el-button>
            <el-button type="text" size="small" v-if="scope.row.financeStatus === 0" @click="deleteHandle(scope.row)" v-hasPermi="['purchase:abnormal:mulDel']">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
      <!-- 分页 -->
      <div>
        <pagination
          :total="total"
          :page.sync="queryParams.current"
          :limit.sync="queryParams.size"
          @pagination="getList"
        />
      </div>
      <!-- 审核弹窗 -->
      <auditDialog
        :show.sync="auditDialogData.show"
        :auditData="auditDialogData.auditData"
        @success="handleAuditSuccess"
      />
      <!-- 批量查询订单 -->
      <MulSearchDialog
        mulTitle="批量查询"
        :show.sync="mulSearchDialogData.show"
        labelText="请输入对应查询内容"
        tipText="提示：每行一个查询内容,换行输入或者逗号分隔多个内容"
        @save="saveMulSearch"
      ></MulSearchDialog>

      <!-- 批量确认 -->
      <MulConfimDialog
        :show.sync="mulConfirmDialogData.show"
        :confirmData="mulConfirmDialogData.confirmData"
        @success="handleConfirmSuccess"
      />

    </div>
  </template>
  

  <script>
    // 接口
    import { getCustomerList } from "@/api/system/customer";
    import { getManageUsersByTypeApi } from "@/api/system/user";
    import { listUser } from "@/api/system/user";
    import { abnormalPageApi,exportAbnormalApi,batchDeleteApi,updateAbnormalApi, } from "@/api/purchaseManage/purchaseAbnormal";

    // 组件
    import auditDialog from './auditDialog.vue';
    import MulConfimDialog from './mulConfimDialog.vue';
    import editableCell from "@/components/PageComponents/editableCell.vue";
    import MulSearchDialog from "../../../billManage/billDetails/components/mulSearchDialog.vue";
    
    export default {
      name: 'AbnormalList',
      components: {
        auditDialog,
        editableCell,
        MulSearchDialog,
        MulConfimDialog,
      },
      data() {
        return {
          total: 0,
          loading: false,
          queryParams: {
            current: 1,
            size: 10,
            purchaseOrderNo: '', // 采购单号
            cusCodeList: [], // 客户编码列表
            timeType: '1', // 时间类型 1：采购时间， 2：异常时间，3：修改时间，4：审核时间
            startTime: '', // 开始时间
            endTime: '', // 结束时间
            buyer: [], // 采购员
            creator: [], // 创建人
            financeUser: [], // 财务人员
            query2Type: '1', // 备注类型 1：采购备注 2：财务备注
            query2Str: '',// 备注内容
            sku: '', // SKU
            styleCode: '', // 款式编码
            tableIdx: '1', // 列表状态
            isFuzzy: false, // 是否精确
            query1Str: '', // sku,款式编码搜索值
            query1Type: '1', // sku,款式编码类型
          },
          isSeniorFlg: false, // 是否展开高级搜索
          tableData: [
                {
              id: 1,
              cusCode: 'S1086K1',
              purchaseOrderNo: '1605982',
              sku: 'S1086K1',
              styleCode: 'ST-001',
              purchaseQty: 100,
              abnormalQty: '0',
              abnormalTime: '2025-10-23 13:11:09',
              purchaseTime: '2025-10-23 10:00:00',
              abnormalReason: '质量问题',
              abnormalType: '1',
              abnormalTypeName:'删除采购明细',
              remark: '颜色不符合要求',
              purchaser: 'summer',
              financeStatus: 0,
              financeRemark: '',
              createByName: '张三',
              gmtCreate: '2025-10-23 13:11:09',
              modifiedByName: '张三',
              gmtModified: '2025-10-23 13:11:09',
              auditByName: '',
              auditTime: '',
              isExpandSku: false
            },
          ],
          tableHeight: 600, // 表格高度
          cloneQueryParams: {},
          merchantOptions: [], // 客户列表
          purchaseOptions: [], // 采购员列表
          cwListOption: [], // 财务option
          creatorOption:[], // 创建人
          selectTimeTypes: [
            { label: '采购时间', command: '1' },
            { label: '异常时间', command: '2' },
            { label: '修改时间', command: '3' },
            { label: '审核时间', command: '4' }
          ],
          selectRemarkTypes: [
            { label: '采购备注', command: '1' },
            { label: '财务备注', command: '2' }
          ],
          labelObj: {
            timeType: '采购时间',
            query2Type: '采购备注'
          },
          startPickerOptions: {
            disabledDate: time => {
              if (!this.queryParams.endTime) {
                return false;
              }
              const endOfDay = new Date(this.queryParams.endTime);
              endOfDay.setHours(0, 0, 0, 0);
              const selectedDay = new Date(time);
              selectedDay.setHours(0, 0, 0, 0);
              return selectedDay > endOfDay;
            }
          },
          endPickerOptions: {
            disabledDate: time => {
              if (!this.queryParams.startTime) {
                return false;
              }
              const startOfDay = new Date(this.queryParams.startTime);
              startOfDay.setHours(0, 0, 0, 0);
              const selectedDay = new Date(time);
              selectedDay.setHours(0, 0, 0, 0);
              return selectedDay < startOfDay;
            }
          },
          exportLoading: false,
          deleteLoading: false, // 删除Loading
          multipleSelection: [], // 多选
          statusTabs:[
            {dictValue: '1', dictLabel:'待审核'},
            {dictValue: '5', dictLabel:'待确认'},
            {dictValue: '2', dictLabel:'已完成'},
            {dictValue: '3', dictLabel:'取消'},
            {dictValue: '4', dictLabel:'全部'},
          ],// 列表状态
          auditDialogData: {
            show: false,
            auditData: {}
          }, // 审核弹窗数据
          abnormalTypeOptions:[], // 异常类型下拉数据
          abnormalTypeNameToValueMap: {}, // 标签转值的映射
          mulSearchDialogData: {
            show: false
          },
          mulConfirmDialogData:{
            show: false,
            confirmData: {}
          },
        };
      },
      async mounted() {
        await Promise.allSettled([
          this.getMerchantList(),
          this.getPurchaseList(),
          this.getUserList(),
          this.getCreatorList(),
          this.getDictData(),
          this.handleQuery()
        ]);
        this.cloneQueryParams = this._.cloneDeep(this.queryParams);
        this.calculateTableHeight();
        window.onresize = () => {
          this.calculateTableHeight();
        };
      },
      methods: {
        // 获取列表数据
        getList() {
          const params = { ...this.queryParams };
          // 清理空值
          for (const key in params) {
            if (params[key] === '' || (Array.isArray(params[key]) && params[key].length === 0)) {
              delete params[key];
            }
          }
          this.loading = true;
          abnormalPageApi(params).then(res => {
            this.loading = false;
            this.tableData = res.data.records;
            // this.tableData = res.data.records.map(item => ({
            //   ...item,
            //   isExpandSku: false
            // }));
            this.total = parseInt(res.data.total);
          }).catch(() => {
            this.loading = false;
          });
        },
    
        // 查询
        handleQuery() {
          this.queryParams.current = 1;
          this.getList();
        },
    
        // 重置
        resetQuery() {
          this.queryParams = this._.cloneDeep(this.cloneQueryParams);
          this.labelObj.timeType = '采购时间';
          this.labelObj.query2Type = '采购备注';
          this.handleQuery();
        },

        // 列表勾选
        handleSelectionChange(data) {
          this.multipleSelection = data.map(item => item.id);
        },
        
        // 获取客户列表
        getMerchantList() {
          getCustomerList().then(res => {
            this.merchantOptions = res.data;
          });
        },
    
        // 获取采购员列表
        getPurchaseList() {
          const params = {
            manType: '2' // 采购员
          };
          getManageUsersByTypeApi(params).then(res => {
            this.purchaseOptions = res.data;
          });
        },

        // 创建人
        getCreatorList() {
          listUser({}).then(res => {
            this.creatorOption = res.rows || [];
          });
        },
    
        // 获取财务人员列表
        getUserList() { 
          const params = {
            manType: '4' // 采购员
          };
          getManageUsersByTypeApi(params).then(res => {
            this.cwListOption = res.data;
          });
        },
    
        // 下拉查询参数点击事件
        handleCommand(command, fieldName) {
          this.labelObj[fieldName] = command.label;
          this.queryParams[fieldName] = command.command;
        },
    
        // 高级检索按钮展开/收起
        handleToggleSenior() {
          this.isSeniorFlg = !this.isSeniorFlg;
          this.calculateTableHeight();
        },
    
        // 自动计算表格高度
        calculateTableHeight() {
          this.$nextTick(() => {
            let hnum = this.$refs.queryForm.$el.offsetHeight;
            this.tableHeight = `calc(100vh - ${335 + hnum}px)`;
            this.$refs.mainTableRef.doLayout();
          });
        },

        // 字典数据获取
        getDictData() {
          this.getDicts("purchase_abnormal_type").then(res => {
            // 清空映射
            this.abnormalTypeNameToValueMap = {};
            // 转换为 editableCell 组件需要的格式
            this.abnormalTypeOptions = res.data.map(item => {
              this.abnormalTypeNameToValueMap[item.dictLabel] = item.dictValue;
              return {
                id: item.dictValue, 
                cusCode: item.dictLabel
              };
            });
          });
        },
    
        // 财务状态标签
        getFinanceStatusLabel(status) {
          const statusMap = {
            0: '待审核',
            1: '已完成',
            2: '取消',
            3: '待确认'
          };
          return statusMap[status] || '未知';
        },
    
        // 财务状态颜色
        getFinanceStatusColor(status) {
          const colorMap = {
            0: '#E6A23C', // 未审核-橙色
            1: '#67C23A', // 通过-绿色
            2: '#F56C6C',  // 拒绝-红色
            3: '#409EFF', // 待确认-蓝色
          };
          return colorMap[status] || '#909399';
        },
        // 商品信息展开收起
        handleExpandSku(row) {
          row.isExpandSku = !row.isExpandSku;
          this.$nextTick(() => {
            this.calculateTableHeight();
          });
        },
        // 导出
        exportAbnormal() {
          const params = { ...this.queryParams };
          for (const key in params) {
            if (params[key] == "") {
              delete params[key];
            }
          }
          const excludeFields = [
            "current",
            "size",
            "timeType",
            "query2Type",
            "tableIdx",
            "isFuzzy",
            "query1Type",
          ];
          const result = this.checkRequiredFields(params, excludeFields);
          if (this.multipleSelection.length == 0 && !result) {
            this.$message.warning("请选择要导出的数据");
          } else {
            this.exportLoading = true;
            const exportParams =
              this.multipleSelection == ""
                ? params
                : { idList: this.multipleSelection };
            const that = this;
            exportAbnormalApi(exportParams)
              .then(res => {
                that.exportFile(res, "异常采购单.xlsx", "application/vnd.ms-excel");
              })
              .finally(() => {
                that.exportLoading = false;
              });
          }
        },

        // 批量删除
        batchDelete(){
          const params = { ...this.queryParams };
          for (const key in params) {
            if (params[key] == "") {
              delete params[key];
            }
          }
          const excludeFields = [
            "current",
            "size",
            "timeType",
            "query2Type",
            "tableIdx",
            "isFuzzy",
            "query1Type",
          ];
          const result = this.checkRequiredFields(params, excludeFields);
          if (this.multipleSelection.length == 0 && !result) {
            this.$message.warning("请选择要删除的数据");
          } else {
            this.$confirm('请确认是否要删除所选数据？',{
              confirmButtonText: '确定',
              cancelButtonText: '取消',
              type: 'warning'
            }).then(() => {
              this.deleteLoading = true;
              const deleteParams =
                this.multipleSelection == ""
                  ? params
                  : { idList: this.multipleSelection };
              const that = this;
              batchDeleteApi(deleteParams)
                .then(res => {
                  this.$message.success('删除成功');
                  this.handleQuery();
                })
                .finally(() => {
                  that.deleteLoading = false;
                });
              });
          }
        },
        // 删除
        deleteHandle(row){
          const params = {
            idList: [row.id],
          };
          this.$confirm('请确认是否要删除所选数据？',{
              confirmButtonText: '确定',
              cancelButtonText: '取消',
              type: 'warning'
            }).then(() => {
              batchDeleteApi(params).then(res => {
                this.$message.success('删除成功');
                this.handleQuery();
                this.multipleSelection = [];
              });
            });
        },

        // 批量审核
        batchAudit(){
          const params = { ...this.queryParams };
          for (const key in params) {
            if (params[key] == "") {
              delete params[key];
            }
          }
          const excludeFields = [
            "current",
            "size",
            "timeType",
            "query2Type",
            "tableIdx",
            "isFuzzy",
            "query1Type",
          ];
          const result = this.checkRequiredFields(params, excludeFields);
          if (this.multipleSelection.length == 0 && !result) {
            this.$message.warning("请选择数据进行审核");
          } else {
            // 打开审核弹窗
            this.auditDialogData.auditData = this.multipleSelection.length > 0
              ? { idList: this.multipleSelection }
              : params;
            this.auditDialogData.show = true;
          }
        },
        // 单个审核
        auditHandle(row){
          this.auditDialogData.auditData = { idList: [row.id] };
          this.auditDialogData.show = true;
        },
        // 列表切换
        handleClick(tab) {
          this.queryParams.tableIdx = tab._props.name;
          this.handleQuery();
        },
        // 审核成功回调
        handleAuditSuccess() {
          this.handleQuery();
          this.multipleSelection = [];
        },
        // 列表失焦
        handleTbRowsBlur(info, row, key){
          row[key] = info;
          updateAbnormalApi(row).then(() => {
            this.$message.success("更新成功");
            this.getList();
          });
        },
        // 下拉切换
        handleAbnormalTypeChange(info, rowItem){
          if (rowItem.id) {
            // info 就是选中的 abnormalTypeName（标签）
            const abnormalTypeName = info;
            
            // 将标签转换为字典值
            const abnormalType = this.abnormalTypeNameToValueMap[abnormalTypeName] || '';
            
            // 如果找不到对应的值，提示错误
            if (!abnormalType) {
              this.$message.error('未找到对应的异常类型值');
              return;
            }
            
            // 更新行数据
            rowItem.abnormalType = abnormalType;
            rowItem.abnormalTypeName = abnormalTypeName;
            
            // 调用更新接口
            updateAbnormalApi(rowItem).then(() => {
              this.$message.success("异常类型修改成功");
            }).catch(err => {
              console.error('更新失败:', err);
              // 失败时刷新列表恢复原值
              this.handleQuery();
            });
          }
        },
        // 批量查询
        mulHandleQuery(data) {
          if (!data) {
              this.mulSearchDialogData.show = true;
            } else {
              this.handleQuery();
            }
        },
        // 批量弹窗保存
        saveMulSearch(data) {
          this.queryParams.query1Str = data.replace(/[，\n]/g, ",");
          this.handleQuery();
          this.mulSearchDialogData.show = false;
        },
        // 批量确认
        batchConfirm(){
          const params = { ...this.queryParams };
          for (const key in params) {
            if (params[key] == "") {
              delete params[key];
            }
          }
          const excludeFields = [
            "current",
            "size",
            "timeType",
            "query2Type",
            "tableIdx",
            "isFuzzy",
            "query1Type",
          ];
          const result = this.checkRequiredFields(params, excludeFields);
          if (this.multipleSelection.length == 0 && !result) {
            this.$message.warning("请选择数据进行确认");
          } else {
            this.mulConfirmDialogData.confirmData = this.multipleSelection.length > 0
              ? { idList: this.multipleSelection }
              : params;
            this.mulConfirmDialogData.show = true;
          }
        },
        // 批量确认成功回调
        handleConfirmSuccess(){
          this.handleQuery();
        },
      }
    };
    </script>
    
    <style lang="scss" scoped>
    .el-dropdown-link {
      cursor: pointer;
      font-size: 14px;
      color: #606266;
      font-weight: 700;
      display: inline-block;
      text-align: right;
    }
    
    ::v-deep .el-form-item {
      margin-bottom: 10px;
    }
    
    .display-flex {
      display: flex;
      align-items: center;
    }

    // 修复固定列层级问题
    ::v-deep .el-table__fixed-right {
      z-index: 3 !important;
    }

    ::v-deep .el-table__fixed-right-patch {
      z-index: 3 !important;
    }

    // 确保固定列单元格在悬停时也有正确的层级
    ::v-deep .el-table__body-wrapper .el-table__row.hover-row {
      .el-table__cell {
        z-index: 1;
      }
    }

    // 固定列的单元格应该有更高的层级
    ::v-deep .el-table__fixed-right .el-table__cell {
      z-index: 3 !important;
      background-color: #fff;
    }

    ::v-deep .el-form-item__content .el-input-group{
      vertical-align: baseline;
    }
    </style>