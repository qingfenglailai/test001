<!--附加费用管理-->
<template>
  <div class="app-container additional-fee-management">
    <!-- 添加附加费用规则表单 -->
    <div class="form-container">
      <div class="form-title">添加附加费用规则</div>
      <el-form
        :model="formData"
        :rules="formRules"
        ref="addForm"
        label-width="100px"
        class="add-form"
      >
        <el-row :gutter="20">
          <!-- 规则名称 -->
          <el-col :span="12">
            <el-form-item label="规则名称" prop="ruleName">
              <el-input
                v-model.trim="formData.ruleName"
                placeholder="请输入规则名称"
                maxlength="200"
                show-word-limit
                clearable
              />
            </el-form-item>
          </el-col>

          <!-- 物流渠道 -->
          <el-col :span="12">
            <el-form-item label="物流渠道" prop="logisticsChannelList">
              <el-select
                v-model="formData.logisticsChannelList"
                placeholder="请选择物流渠道"
                multiple
                filterable
                :filter-method="handleFilterByshippingMethods"
                clearable
                reserve-keyword
                collapse-tags
                style="width: 100%"
                @clear="handleClearLogisticsChannelList"
                @visible-change="handleLogisticsChannelVisibleChange"
                @change="handleLogisticsChannelChange"
              >
                <div class="width100 contryallbox">
                  <el-checkbox v-model="isAllCountry" @change="handleChekAllCountry"
                  >全选</el-checkbox
                  >
                  <el-divider></el-divider>
                </div>
                <el-option
                  v-for="item in channelOptions"
                  :key="item.id"
                  :label="item.smNameCn + '(' + item.smCode + ')'"
                  :value="item.smCode"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <!-- 国家-->
          <el-col :span="12">
            <el-form-item label="国家" prop="countryCodes">
              <el-select
                v-model="formData.countryCodes"
                placeholder="请选择国家"
                clearable
                multiple
                filterable
                collapse-tags
                :filter-method="countryDataFilter"
                default-first-option
                style="width: 100%"
              >
                <el-option
                  v-for="item in cuntryOptions"
                  :key="item.countryCode"
                  :label="item.countryCode"
                  :value="item.countryCode"
                >
                  <span class="country-name">{{ item.countryCode }}</span>
                  <span style="float: right;">{{ item.countryNameCN }}</span>
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>

          <!-- 邮编 -->
          <el-col :span="12">
            <el-form-item label="邮编" prop="zips">
              <el-input
                v-model.trim="formData.zips"
                placeholder="精确邮编(如75000)，多个之间以,分隔"
                clearable
                @input="handleBlurZips(formData.zips)"
              />
            </el-form-item>
          </el-col>

          <!-- 客户 -->
          <el-col :span="12">
            <el-form-item label="客户" prop="cusCodeList">
              <el-select
                v-model="formData.cusCodeList"
                placeholder="请选择客户"
                multiple
                filterable
                collapse-tags
                clearable
                style="width: 100%"
              >
                <el-option
                  v-for="item in customerOptions"
                  :key="item.id"
                  :label="item.cusCode"
                  :value="item.cusCode"
                />
              </el-select>
            </el-form-item>
          </el-col>

          <!-- 费用金额 -->
          <el-col :span="12">
            <el-form-item label="费用金额" prop="additionalFee">
              <el-input-number
                v-model="formData.additionalFee"
                :precision="2"
                :step="0.01"
                :min="0"
                controls-position="right"
                placeholder="请输入费用金额"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>

          <!-- 币种 -->
          <el-col :span="12">
            <el-form-item label="币种" prop="currency">
              <el-select
                v-model="formData.currency"
                placeholder="请选择币种"
                clearable
                style="width: 100%"
              >
                <el-option
                  v-for="item in currencyOptions"
                  :key="item.id"
                  :label="item.nmcn"
                  :value="item.dictValue"
                />
              </el-select>
            </el-form-item>
          </el-col>

        </el-row>

        <!-- 操作按钮 -->
        <el-row>
          <el-col :span="24">
            <el-form-item>
              <el-button
                type="primary"
                @click="handleSubmit"
                :loading="submitLoading"
              >
                添加 / 修改
              </el-button>
              <el-button @click="handleReset">重新填写</el-button>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </div>

    <!-- 现有附加费用规则列表 -->
    <div class="table-container">
      <div class="table-title">现有附加费用规则列表</div>

      <!-- 数据表格 -->
      <el-table
        v-loading="loading"
        :data="tableData"
        border
        ref="tableRef"
        :height="tableHeight"
        :header-cell-style="{ background: '#f5f7fa', color: '#333' }"
        :cell-style="{padding: '0'}"
        class="data-table"
        highlight-current-row
        :row-key="getRowKey"
        @current-change="handleCurrentChange"
      >
        <el-table-column type="index" label="序号" width="60" align="center" />
        <el-table-column
          prop="ruleName"
          label="附加费用类型"
          min-width="150"
          align="center"
          show-overflow-tooltip
        />
        <el-table-column
          label="渠道"
          min-width="180"
          align="center"
          show-overflow-tooltip
        >
          <template slot-scope="scope">
            {{ getDictLabel(scope.row.logisticsChannelList,isAllShipMethodOptions,'smCode','smNameCn', true) }}
          </template>
        </el-table-column>
        <el-table-column
          prop="cusCodeList"
          label="客户"
          min-width="150"
          align="center"
          show-overflow-tooltip
        >
          <template slot-scope="scope">
            {{ scope.row.cusCodeList.join(',') || '-' }}
          </template>
        </el-table-column>
        <el-table-column
          prop="zips"
          label="邮编"
          min-width="100"
          align="center"
          show-overflow-tooltip
        >
          <template slot-scope="scope">
            {{ scope.row.zips || '-' }}
          </template>
        </el-table-column>
        <el-table-column
          prop="countryNames"
          label="国家"
          min-width="80"
          align="center"
          show-overflow-tooltip
        >
          <template slot-scope="scope">
            {{ scope.row.countryNames.join(',') || '-' }}
          </template>
        </el-table-column>
        <el-table-column
          prop="additionalFee"
          label="附加费"
          min-width="100"
          align="center"
        >
          <template slot-scope="scope">
            {{ scope.row.additionalFee ? (getDictLabel(scope.row.currency,currencyOptions)) + scope.row.additionalFee : '-' }}
          </template>
        </el-table-column>
        <el-table-column
          label="创建信息"
          min-width="120"
          align="center"
        >
          <template slot-scope="scope">
            <p class="pd0-mg0">{{ scope.row.createBy }}</p>
            <p class="pd0-mg0">{{ scope.row.gmtCreate }}</p>
          </template>
        </el-table-column>
        <el-table-column
          prop="countryCode"
          label="修改信息"
          min-width="120"
          align="center"
        >
          <template slot-scope="scope">
            <p class="pd0-mg0">{{ scope.row.modifyBy }}</p>
            <p class="pd0-mg0"> {{ scope.row.gmtModified }} </p>
          </template>
        </el-table-column>
        <el-table-column
          label="操作"
          width="150"
          align="center"
          fixed="right"
        >
          <template slot-scope="scope">
            <el-button
              type="text"
              size="small"
              icon="el-icon-edit"
              @click="handleEdit(scope.row)"
            >
              编辑
            </el-button>
            <el-button
              type="text"
              size="small"
              icon="el-icon-delete"
              style="color: #f56c6c"
              @click="handleDelete(scope.row)"
            >
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      <!-- 分页组件 -->
      <div class="pagination-container2">
        <pagination
          v-show="total > 0"
          :total="total"
          :page.sync="queryParams.current"
          :limit.sync="queryParams.size"
          @pagination="getList"
        />
      </div>
    </div>

  </div>
</template>

<script>
/**
 * 附加费用管理页面
 * 功能：添加、查询、编辑、删除附加费用规则
 */
import { getCustomerList } from '@/api/system/customer';
import { listShippingMethodApi } from '@/api/pub/pubApi';
import {saveOrUpdate, getPageList, deleteById} from '@/api/freight/additionFee.js'
import {
  listCountry
} from "@/api/product/country";

export default {
  name: 'AdditionalFeeManagement',

  data() {
    return {
      isAllCountry: false, // 是否全选
      isAllShipMethodOptions: [], // 备份全部数据
      tableHeight: 0,
      // ==================== 加载状态 ====================
      loading: false,
      submitLoading: false,

      // ==================== 表格选中行 ====================
      currentRow: null,  // 当前选中的行

      // ==================== 表单数据 ====================
      formData: {
        ruleName: '',         // 规则名称
        logisticsChannelList: [],       // 物流渠道ID数组
        zips: '',       // 邮编（多个用;分隔）
        cusCodeList: [],      // 客户ID数组
        additionalFee: null,      // 费用金额
        currency: 'USD'       // 币种，默认人民币
      },

      // 表单验证规则
      formRules: {
        ruleName: [
          { required: true, message: '请输入规则名称', trigger: 'blur' },
          { max: 200, message: '规则名称不能超过200个字符', trigger: 'blur' }
        ],
        additionalFee: [
          { required: true, message: '请输入费用金额', trigger: 'blur' },
          {
            validator: (rule, value, callback) => {
              if (value === null || value === undefined || value === '') {
                callback(new Error('请输入费用金额'));
              } else if (value < 0) {
                callback(new Error('费用金额必须为正数'));
              } else if (!/^\d+(\.\d{1,2})?$/.test(value.toString())) {
                callback(new Error('费用金额最多支持两位小数'));
              } else {
                callback();
              }
            },
            trigger: 'blur'
          }
        ],
        currency: [
          { required: true, message: '请选择币种', trigger: 'change' }
        ]
      },

      // ==================== 下拉选项 ====================
      cuntryOptions: [],      // 国家选项
      countryList: [],      // 国家选项
      customerOptions: [],      // 客户选项
      channelOptions: [],       // 物流渠道选项
      currencyOptions: [
        { dictLabel: '$', dictValue: 'USD', id: '1', nmcn: '美元'},
        { dictLabel: '￥', dictValue: 'CNY', id: '2', nmcn: '人民币' },
      ],       // 币种选项

      // ==================== 表格数据 ====================
      tableData: [],
      total: 0,

      // 查询参数
      queryParams: {
        current: 1,
        size: 10
      }
    };
  },

  created() {
    this.initOptions();
    this.getList();
  },

  methods: {
    // ==================== 初始化相关 ====================
    countryDataFilter(val) {
      this.value = val;
      if (val) {
        //val存在
        this.cuntryOptions = this.countryList.filter(item => {
          if (
            item.countryNameCN.indexOf(val) > -1 ||
            item.countryCode.toUpperCase().indexOf(val.toUpperCase()) > -1
          ) {
            return true;
          }
        });
      } else {
        //val为空时，还原数组
        this.cuntryOptions = this.countryList;
      }
    },
    /**
     * 初始化下拉选项
     */
    async initOptions() {
      await this.getCustomerOptions();
      await this.getChannelOptions();
      // 获取国家
      listCountry().then(res => {
        this.cuntryOptions = res.data;
        this.countryList = res.data;
      });
    },

    /**
     * 获取客户选项
     */
    async getCustomerOptions() {
      try {
        const res = await getCustomerList();
        this.customerOptions = res.data || [];
      } catch (error) {
        console.error('获取客户列表失败:', error);
      }
    },

    /**
     * 获取物流渠道选项
     */
    async getChannelOptions() {
      try {
        const res = await listShippingMethodApi();
        this.channelOptions = res.data || [];
        this.isAllShipMethodOptions = res.data || [];
      } catch (error) {
        console.error('获取物流渠道列表失败:', error);
      }
    },

    // ==================== 数据查询相关 ====================

    /**
     * 获取附加费用列表
     */
    async getList() {
      this.loading = true;
      try {
        getPageList(this.queryParams).then(res=>{
          this.tableData = res.data.records || [];
          this.total = Number(res.data.total) || 0;
          this.refrashTableHeight();
        })
      } catch (error) {
        console.error('获取附加费用列表失败:', error);
        this.$message.error('获取列表数据失败');
      } finally {
        this.loading = false;
      }
    },

    // ==================== 表单操作相关 ====================

    /**
     * 提交表单
     */
    handleSubmit() {
      this.$refs.addForm.validate(async (valid) => {
        if (!valid) {
          this.$message.warning('请完善表单信息');
          return false;
        }

        this.submitLoading = true;
        try {
          // 构建提交数据
          const submitData = {...this.formData}
          saveOrUpdate(submitData).then(res=>{
            this.$message.success('添加成功');
            // 清除高亮
            this.clearCurrentRow();
            // 重置表单
            this.handleReset();
            // 刷新列表
            this.getList();
          })
        } catch (error) {
          console.error('添加附加费用失败:', error);
          this.$message.error('添加失败');
        } finally {
          this.submitLoading = false;
        }
      });
    },

    /**
     * 重置表单
     */
    handleReset() {
      // 清除表单验证
      this.$refs.addForm.resetFields();

      // 重置表单数据
      this.formData = {
        ruleName: '',
        logisticsChannelList: [],
        zips: '',
        cusCodeList: [],
        additionalFee: null,
        currency: 'USD'
      };

      // 重置物流渠道下拉选项为全部
      this.channelOptions = this.isAllShipMethodOptions;
      // 重置全选状态
      this.isAllCountry = false;

      // 清除高亮
      this.clearCurrentRow();
    },

    // ==================== 表格操作相关 ====================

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
      this.currentRow = currentRow;
    },

    /**
     * 设置当前行高亮
     */
    setCurrentRow(row) {
      this.$refs.tableRef.setCurrentRow(row);
    },

    /**
     * 清除当前行高亮
     */
    clearCurrentRow() {
      this.$refs.tableRef.setCurrentRow(null);
      this.currentRow = null;
    },

    /**
     * 编辑附加费用规则
     */
    handleEdit(row) {
      // 设置当前行高亮
      this.setCurrentRow(row);

      // 填充表单数据
      this.formData = {...row};

      // 如果物流渠道为空，重置下拉选项为全部
      if (!this.formData.logisticsChannelList || this.formData.logisticsChannelList.length === 0) {
        this.channelOptions = this.isAllShipMethodOptions;
        this.isAllCountry = false;
      }

      // 滚动到表单位置
      this.$nextTick(() => {
        const formContainer = document.querySelector('.form-container');
        if (formContainer) {
          formContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    },

    /**
     * 删除附加费用规则
     */
    handleDelete(row) {
      // 设置当前行高亮
      this.setCurrentRow(row);

      this.$confirm('确定要删除该附加费用规则吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(async () => {
          try {
            deleteById(row.id).then(res=>{
              this.$message.success('删除成功');
              // 清除高亮
              this.clearCurrentRow();
              // 刷新列表
              this.getList();
            })
          } catch (error) {
            console.error('删除附加费用失败:', error);
            this.$message.error('删除失败');

            // 删除失败也要清除高亮
            this.clearCurrentRow();
          }
        })
        .catch(() => {
          // 取消删除，清除高亮
          this.clearCurrentRow();
        });
    },


    /**
     * 表格高度自适应
     * **/
    refrashTableHeight() {
      this.$nextTick(()=>{
        let doms1 = document.getElementsByClassName('form-container')[0].clientHeight;
        let doms2 = document.getElementsByClassName('table-title')[0].clientHeight;
        let doms3 = document.getElementsByClassName('pagination-container2')[0].clientHeight;
        let nums = `calc(100vh - ${doms1 + doms2 + doms3 + 200}px)`
        this.tableHeight = nums;
        this.$refs.tableRef.doLayout();
      })
    },

    /**邮编输入如果是 空格时, 直接去除空格**/
    handleBlurZips(str){
      this.formData.zips = str.replace(/\s+/g, '');
      // 输入中文逗号时要自动换英文逗号
      this.formData.zips = this.formData.zips.replace(/，/g, ',');
    },

    /**
     * 发货方式是否全选
     * **/
    // 发货方式筛选
    handleFilterByshippingMethods(query) {
      if (query !== "") {
        this.channelOptions = this.isAllShipMethodOptions.filter(item => {
          return (
            item.smNameCn.toLowerCase().includes(query.toLowerCase()) ||
            item.smCode.toLowerCase().includes(query.toLowerCase())
          );
        });
      } else {
        this.channelOptions = this.isAllShipMethodOptions;
      }
      // 筛选后更新全选状态
      this.$nextTick(() => {
        this.isAllCountry = this.checkIfAllSelected();
      });
    },

    /**
     * 检查是否所有可见选项都已选中
     */
    checkIfAllSelected() {
      if (!this.channelOptions || this.channelOptions.length === 0) {
        return false;
      }
      // 获取当前可见选项的所有 smCode
      const visibleCodes = this.channelOptions.map(item => item.smCode);
      // 检查是否所有可见选项都在已选中列表中
      return visibleCodes.every(code =>
        this.formData.logisticsChannelList.includes(code)
      );
    },

    /**
     * 物流渠道下拉框显示/隐藏变化
     */
    handleLogisticsChannelVisibleChange(visible) {
      if (visible) {
        // 下拉框展开时，检查是否应该勾选"全选"
        this.isAllCountry = this.checkIfAllSelected();
      }
    },

    /**
     * 物流渠道选项变化
     */
    handleLogisticsChannelChange(value) {
      // 如果选择为空，重置下拉选项为全部
      if (!value || value.length === 0) {
        this.channelOptions = this.isAllShipMethodOptions;
      }
      // 选项变化时，检查是否应该更新"全选"状态
      this.$nextTick(() => {
        this.isAllCountry = this.checkIfAllSelected();
      });
    },

    /**
     * 发货方式国家是否全选
     */
    handleChekAllCountry(val) {
      if (val) {
        // 全选：将当前可见的所有选项添加到已选列表
        const smCodeList = this.channelOptions.map(item => item.smCode);
        const newSmCodeList = this.formData.logisticsChannelList.concat(smCodeList);
        // 数组去重
        this.formData.logisticsChannelList = [...new Set(newSmCodeList)];
      } else {
        // 取消全选：移除当前可见的所有选项
        const visibleCodes = this.channelOptions.map(item => item.smCode);
        this.formData.logisticsChannelList = this.formData.logisticsChannelList.filter(
          code => !visibleCodes.includes(code)
        );
        // 如果取消后选择为空，重置下拉选项为全部
        if (this.formData.logisticsChannelList.length === 0) {
          this.channelOptions = this.isAllShipMethodOptions;
        }
      }
    },

    /**
     * 清除物流渠道选择
     */
    handleClearLogisticsChannelList() {
      this.isAllCountry = false;
      this.handleFilterByshippingMethods("");
    },

  }
};
</script>

<style scoped lang="scss">
.additional-fee-management {
  padding: 0 20px;
  box-sizing: border-box;
  //background-color: #f5f7fa;

  /* 表单容器 */
  .form-container {
    background-color: #fff;
    padding: 20px;
    margin-bottom: 20px;
    border-radius: 4px;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);

    .form-title {
      font-size: 16px;
      font-weight: 600;
      color: #303133;
      padding-bottom: 15px;
      margin-bottom: 20px;
      border-bottom: 2px solid #409EFF;
    }

    .add-form {
      .el-form-item {
        margin-bottom: 20px;
      }
    }
  }

  /* 表格容器 */
  .table-container {
    background-color: #fff;
    padding: 20px;
    border-radius: 4px;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);

    .table-title {
      font-size: 16px;
      font-weight: 600;
      color: #303133;
      padding-bottom: 15px;
      margin-bottom: 20px;
      border-bottom: 2px solid #409EFF;
    }

    .data-table {
      margin-bottom: 20px;

      ::v-deep .el-table__header th {
        background-color: #f5f7fa !important;
        font-weight: 600;
        color: #333;
      }

      /* 当前行高亮样式 */
      ::v-deep .el-table__body tr.current-row > td {
        background-color: #ecf5ff !important;
        color: #409EFF;
      }

      /* 鼠标悬停时的效果 */
      ::v-deep .el-table__body tr:hover > td {
        background-color: #f5f7fa !important;
      }

      /* 当前行在鼠标悬停时保持高亮 */
      ::v-deep .el-table__body tr.current-row:hover > td {
        background-color: #d9ecff !important;
      }
    }
  }

  /* 按钮样式调整 */
  ::v-deep .el-button--primary {
    background-color: #409EFF;
    border-color: #409EFF;

    &:hover {
      background-color: #66b1ff;
      border-color: #66b1ff;
    }
  }
}
</style>
