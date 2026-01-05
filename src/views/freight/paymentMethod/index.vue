<!--收款方式维护系统-->
<template>
  <div class="app-container payment-method-management">
    <!-- 页面标题 -->
    <div class="page-header">
      <div class="header-left">
        <i class="el-icon-s-finance header-icon"></i>
        <span class="header-title">收款方式列表</span>
      </div>
      <el-button
        type="primary"
        size="small"
        icon="el-icon-plus"
        v-hasPermi="['payme:list:edit']"
        @click="handleAdd"
      >
        新增收款方式
      </el-button>
    </div>

    <!-- 内容卡片 -->
    <div class="content-card">
      <!-- 状态标签页 -->
      <!-- <div class="status-tabs">
        <span class="tabs-title">收款方式列表</span>
      </div> -->

      <!-- Tab切换和搜索 -->
      <div class="tab-search-bar">
        <div class="tab-buttons">
          <div
            :class="['tab-item', { active: queryParams.status === '' }]"
            @click="handleTabChange('')"
          >
            全部
          </div>
          <div
            :class="['tab-item', { active: queryParams.status === '1' }]"
            @click="handleTabChange('1')"
          >
            已启用
          </div>
          <div
            :class="['tab-item', { active: queryParams.status === '0' }]"
            @click="handleTabChange('0')"
          >
            已停用
          </div>
        </div>
        <div class="search-right">
          <el-input
            v-model="queryParams.keyword"
            placeholder="搜索收款方式..."
            clearable
            prefix-icon="el-icon-search"
            size="small"
            style="width: 280px"
            @keyup.enter.native="handleSearch"
            @clear="handleSearch"
          />
          <el-button
            icon="el-icon-search"
            size="small"
            type="primary"
            style="margin-left: 10px"
            @click="handleSearch"
          >
            搜索
          </el-button>
        </div>
      </div>

      <!-- 数据表格 -->
      <div class="table-wrapper">
        <el-table
          v-loading="loading"
          :data="tableData"
          border
          :height="tableHeight"
          :header-cell-style="{ background: '#f5f7fa', color: '#333' }"
          :cell-style="{ padding: '5px 0' }"
          class="data-table"
        >
        <el-table-column
          label="收款方式名称"
          prop="paymentMethodName"
          min-width="150"
          show-overflow-tooltip
        />
        <el-table-column
          label="账号"
          prop="account"
          min-width="150"
          show-overflow-tooltip
        />
        <el-table-column label="国家/地区" min-width="120">
          <template slot-scope="{ row }">
            {{ row.countryRegionSupport ? row.countryRegionSupport.join(', ') : '-' }}
          </template>
        </el-table-column>
        <el-table-column label="支持币种" min-width="200">
          <template slot-scope="{ row }">
            <el-tag
              v-for="(currency, index) in row.currencySupport"
              :key="index"
              size="small"
              style=" margin-bottom: 5px; margin-left:0; margin-right: 3px;"
            >
              {{ currency }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="创建信息" min-width="160">
          <template slot-scope="{ row }">
            <div class="info-cell">
              <div>{{ row.createBy || '-' }}</div>
              <div class="time-text">{{ row.gmtCreate || '-' }}</div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="修改信息" min-width="160">
          <template slot-scope="{ row }">
            <div class="info-cell">
              <div>{{ row.updateBy || '-' }}</div>
              <div class="time-text">{{ row.gmtModified || '-' }}</div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100" align="center">
          <template slot-scope="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'info'" size="small">
              {{ row.status === 1 ? '启用' : '停用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="备注" width="200" align="center" prop="remark" show-overflow-tooltip>
        </el-table-column>
        <el-table-column label="操作" width="180" align="center" fixed="right">
          <template slot-scope="{ row }">
            <el-button type="text" size="small"
                       v-hasPermi="['payme:list:edit']"
                       @click="handleEdit(row)">编辑</el-button>
            <el-button
              type="text"
              size="small"
              v-if="row.status === 1"
              v-hasPermi="['payme:list:stop']"
              @click="handleToggleStatus(row)"
            >
              停用
            </el-button>
            <el-button
              type="text"
              size="small"
              v-if="row.status === 0"
              v-hasPermi="['payme:list:start']"
              @click="handleToggleStatus(row)"
            >
              启用
            </el-button>
            <el-button
              type="text"
              size="small"
              style="color: #f56c6c"
              v-hasPermi="['payme:list:delet']"
              @click="handleDelete(row)"
            >
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      </div>

      <!-- 分页组件 -->
      <div class="pagination-wrapper">
        <pagination
          v-show="total > 0"
          :total="total"
          :page.sync="queryParams.current"
          :limit.sync="queryParams.size"
          @pagination="getList"
        />
      </div>
    </div>

    <!-- 新增/编辑弹框 -->
    <el-dialog
      :title="dialogTitle"
      :visible.sync="dialogVisible"
      width="700px"
      :close-on-click-modal="false"
      @close="handleCloseDialog"
    >
      <!-- 步骤条 -->
      <el-steps :active="activeStep" finish-status="success" align-center style="margin-bottom: 30px">
        <el-step title="基本信息"></el-step>
        <el-step title="支持币种"></el-step>
      </el-steps>

      <!-- 第一步：基本信息 -->
      <el-form
        v-show="activeStep === 0"
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-width="120px"
      >
        <el-form-item label="收款方式名称" prop="paymentMethodName">
          <el-input
            v-model="formData.paymentMethodName"
            placeholder="例如：香港汇丰银行"
            maxlength="100"
          />
        </el-form-item>
        <el-form-item label="账号">
          <el-input
            v-model="formData.account"
            placeholder="请输入账号"
            maxlength="100"
          />
        </el-form-item>
        <el-form-item label="国家/地区">
          <el-select
            v-model="formData.countryRegionSupport"
            placeholder="请选择国家/地区"
            style="width: 100%"
            multiple
            filterable
            collapse-tags
          >
            <el-option
              v-for="item in contryOptions"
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
        <el-form-item label="状态" prop="status">
          <el-select v-model="formData.status" placeholder="请选择状态" style="width: 100%">
            <el-option label="启用" :value="1"></el-option>
            <el-option label="停用" :value="0"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="备注">
          <el-input
            v-model="formData.remark"
            type="textarea"
            :rows="3"
            placeholder="请输入备注信息..."
            maxlength="500"
            show-word-limit
          />
        </el-form-item>
      </el-form>

      <!-- 第二步：支持币种 -->
      <div v-show="activeStep === 1" class="currency-step">
        <div class="currency-title">选择支持的币种 <span style="color: #f56c6c">*</span></div>
        <div class="currency-grid">
          <el-checkbox
            v-for="currency in currencyOptions"
            :key="currency.dictValue"
            v-model="selectedCurrencies[currency.dictValue]"
            @change="handleCurrencyChange"
          >
            <span class="currency-item">
              <span class="currency-icon">{{ currency.dictValue }}</span>
              <span>{{ currency.dictLabel }}</span>
            </span>
          </el-checkbox>
        </div>
        <div v-if="currencyError" class="currency-error">请至少选择一种支持的币种</div>
      </div>

      <!-- 底部按钮 -->
      <span slot="footer" class="dialog-footer">
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button v-if="activeStep > 0" @click="handlePrevStep">上一步</el-button>
        <el-button v-if="activeStep < 1" type="primary" @click="handleNextStep">下一步</el-button>
        <el-button
          v-if="activeStep === 1"
          type="primary"
          :loading="submitLoading"
          @click="handleSubmit"
        >
          保存
        </el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
/**
 * 收款方式维护系统
 * 功能：收款方式的查询、新增、编辑、删除、状态管理
 */
import {
  getPaymentMethodPageApi,
  getPaymentMethodDetailApi,
  createPaymentMethodApi,
  updatePaymentMethodApi,
  deletePaymentMethodApi,
  updatePaymentMethodStatusApi
} from '@/api/freight/payMentMethods';
import {
  listCountry
} from "@/api/product/country";

export default {
  name: 'PaymentMethodManagement',

  data() {
    return {
      loading: false,
      submitLoading: false,
      tableHeight: 300,
      total: 0,

      // ==================== 查询参数 ====================
      queryParams: {
        current: 1,
        size: 10,
        status: '', // 空字符串表示全部，'1'表示启用，'0'表示停用
        keyword: ''
      },

      // ==================== 表格数据 ====================
      tableData: [],

      // ==================== 弹框相关 ====================
      dialogVisible: false,
      dialogTitle: '新增收款方式',
      isEdit: false,
      activeStep: 0, // 当前步骤：0-基本信息，1-支持币种

      // ==================== 表单数据 ====================
      formData: {
        paymentMethodName: '',
        account: '',
        countryRegionSupport: [],
        status: 1,
        remark: '',
        currencySupport: []
      },

      // ==================== 表单验证规则 ====================
      formRules: {
        paymentMethodName: [
          { required: true, message: '请输入收款方式名称', trigger: 'blur' }
        ],
        status: [
          { required: true, message: '请选择状态', trigger: 'change' }
        ]
      },

      // ==================== 币种相关 ====================
      contryOptions:[], // 国家列表
      selectedCurrencies: {},
      currencyError: false,
      currencyOptions: []
    };
  },
  created() {
    this.getDictDataList()
  },
  mounted() {
    this.getCountryList();
    this.getList();
    // 延迟计算高度，确保 DOM 渲染完成
    this.$nextTick(() => {
      setTimeout(() => {
        this.refrashTableHeight();
      }, 200);
    });
    window.addEventListener('resize', this.refrashTableHeight);
  },

  beforeDestroy() {
    window.removeEventListener('resize', this.refrashTableHeight);
  },

  methods: {
    // 获取国家列表
    getCountryList() {
      listCountry().then(res => {
        this.contryOptions = res.data;
      });
    },
//  字典数据
    getDictDataList() {
      this.getDicts('currency_type').then(res => {
        const result = res.data || [];
        this.currencyOptions = result;
        result.forEach((item)=>{
          // this.selectedCurrencies[item.dictValue] = false;
          this.$set(this.selectedCurrencies, item.dictValue, false);
        })
      })
    },
    /**
     * 动态计算表格高度
     */
    refrashTableHeight() {
      this.$nextTick(() => {
        try {
          const windowHeight = window.innerHeight;

          // 计算各部分高度
          const appContainer = document.querySelector('.payment-method-management');
          const pageHeaderHeight = document.querySelector('.page-header')?.offsetHeight || 0;
          const statusTabsHeight = document.querySelector('.status-tabs')?.offsetHeight || 0;
          const tabSearchBarHeight = document.querySelector('.tab-search-bar')?.offsetHeight || 0;
          const paginationHeight = document.querySelector('.pagination-wrapper')?.offsetHeight || 70;

          // app-container 的 padding (上下各20px)
          const containerPadding = 40;
          // 页面头部与内容卡片的间距
          const headerMargin = 15;
          // 表格与容器的边距（上15px）
          const tableMargin = 15;
          // 额外的安全边距
          const safeMargin = 100;

          // 计算表格可用高度
          const usedHeight = containerPadding + pageHeaderHeight + headerMargin +
                            statusTabsHeight + tabSearchBarHeight +
                            paginationHeight + tableMargin + safeMargin;

          const availableHeight = windowHeight - usedHeight;

          // 设置最小高度为300，确保表格有足够空间
          this.tableHeight = Math.max(300, availableHeight);
        } catch (error) {
          console.error('计算表格高度失败:', error);
          this.tableHeight = 450; // 默认高度
        }
      });
    },

    /**
     * 获取列表数据
     */
    async getList() {
      this.loading = true;
      try {
        const params = {
          current: this.queryParams.current,
          size: this.queryParams.size,
          keyword: this.queryParams.keyword
        };

        // 只有当 status 不为空字符串时才添加到参数中
        if (this.queryParams.status !== '') {
          params.status = parseInt(this.queryParams.status);
        }

        const res = await getPaymentMethodPageApi(params);
        this.tableData = res.data.records || [];
        this.total = Number(res.data.total) || 0;
        this.refrashTableHeight();
      } catch (error) {
        console.error('获取收款方式列表失败:', error);
        this.$message.error('获取列表失败');
        this.tableData = [];
        this.total = 0;
      } finally {
        this.loading = false;
      }
    },

    /**
     * 搜索
     */
    handleSearch() {
      this.queryParams.current = 1;
      this.getList();
    },

    /**
     * 标签页切换
     */
    handleTabChange(status) {
      this.queryParams.status = status;
      this.queryParams.current = 1;
      this.getList();
    },

    /**
     * 新增
     */
    handleAdd() {
      this.isEdit = false;
      this.dialogTitle = '新增收款方式';
      this.resetForm();
      this.dialogVisible = true;
    },

    /**
     * 编辑
     */
    async handleEdit(row) {
      this.isEdit = true;
      this.dialogTitle = '编辑收款方式';
      this.resetForm();

      try {
        this.submitLoading = true;

        // 调用详情接口获取完整数据
        const res = await getPaymentMethodDetailApi(row.id);
        const detail = res.data || {};

        // 填充表单数据
        this.formData = {
          id: detail.id,
          paymentMethodName: detail.paymentMethodName || '',
          account: detail.account || '',
          countryRegionSupport: detail.countryRegionSupport || [],
          status: detail.status,
          remark: detail.remark || ''
        };

        // 填充币种选择
        if (detail.currencySupport && detail.currencySupport.length > 0) {
          detail.currencySupport.forEach(currency => {
            if (this.selectedCurrencies.hasOwnProperty(currency)) {
              this.selectedCurrencies[currency] = true;
            }
          });
        }

        this.dialogVisible = true;
      } catch (error) {
        console.error('获取收款方式详情失败:', error);
        this.$message.error('获取详情失败');
      } finally {
        this.submitLoading = false;
      }
    },

    /**
     * 删除
     */
    handleDelete(row) {
      this.$confirm(`确定要删除收款方式"${row.paymentMethodName}"吗？`, '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(async () => {
        try {
          await deletePaymentMethodApi(row.id);
          this.$message.success('删除成功');
          this.getList();
        } catch (error) {
          console.error('删除失败:', error);
          this.$message.error('删除失败');
        }
      }).catch(() => {});
    },

    /**
     * 切换状态
     */
    handleToggleStatus(row) {
      const statusText = row.status === 1 ? '停用' : '启用';
      const newStatus = row.status === 1 ? 0 : 1;

      this.$confirm(`确定要${statusText}收款方式"${row.paymentMethodName}"吗？`, '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(async () => {
        try {
          await updatePaymentMethodStatusApi({
            id: row.id,
            status: newStatus
          });
          this.$message.success(`${statusText}成功`);
          this.getList();
        } catch (error) {
          console.error('状态更新失败:', error);
          this.$message.error('状态更新失败');
        }
      }).catch(() => {});
    },

    /**
     * 下一步
     */
    handleNextStep() {
      this.$refs.formRef.validate(valid => {
        if (valid) {
          this.activeStep = 1;
        }
      });
    },

    /**
     * 上一步
     */
    handlePrevStep() {
      this.activeStep = 0;
      this.currencyError = false;
    },

    /**
     * 币种选择变化
     */
    handleCurrencyChange() {
      this.currencyError = false;
    },

    /**
     * 提交表单
     */
    async handleSubmit() {
      // 验证是否选择了币种
      const selectedCurrencyList = Object.keys(this.selectedCurrencies).filter(
        key => this.selectedCurrencies[key]
      );

      if (selectedCurrencyList.length === 0) {
        this.currencyError = true;
        return;
      }

      this.currencyError = false;
      this.submitLoading = true;

      try {
        const data = {
          ...this.formData,
          currencySupport: selectedCurrencyList
        };

        if (this.isEdit) {
          await updatePaymentMethodApi(data);
          this.$message.success('更新成功');
        } else {
          await createPaymentMethodApi(data);
          this.$message.success('创建成功');
        }

        this.dialogVisible = false;
        this.getList();
      } catch (error) {
        console.error('保存失败:', error);
        this.$message.error('保存失败');
      } finally {
        this.submitLoading = false;
      }
    },

    /**
     * 重置表单
     */
    resetForm() {
      this.activeStep = 0;
      this.formData = {
        id: null,
        paymentMethodName: '',
        account: '',
        countryRegionSupport: [],
        status: 1,
        remark: '',
        currencySupport: []
      };

      // 重置币种选择
      Object.keys(this.selectedCurrencies).forEach(key => {
        this.selectedCurrencies[key] = false;
      });

      this.currencyError = false;

      if (this.$refs.formRef) {
        this.$refs.formRef.clearValidate();
      }
    },

    /**
     * 关闭弹框
     */
    handleCloseDialog() {
      this.resetForm();
    }
  }
};
</script>

<style scoped lang="scss">
.payment-method-management {
  .page-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 15px;

    .header-left {
      display: flex;
      align-items: center;

      .header-icon {
        font-size: 24px;
        color: #409eff;
        margin-right: 10px;
      }

      .header-title {
        font-size: 20px;
        font-weight: 500;
        color: #303133;
      }
    }
  }

  .content-card {
    background: #fff;
    border-radius: 4px;
    // box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
    padding: 0;

    .status-tabs {
      padding: 10px 20px;
      box-sizing: border-box;
      border-bottom: 1px solid #e4e7ed;

      .tabs-title {
        font-size: 16px;
        font-weight: 500;
        color: #303133;
      }
    }

    .tab-search-bar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 12px 20px;
      border-bottom: 1px solid #e4e7ed;

      .tab-buttons {
        display: flex;
        gap: 0;

        .tab-item {
          padding: 5px 15px;
          cursor: pointer;
          font-size: 14px;
          color: #606266;
          background: #f5f7fa;
          border: 1px solid #dcdfe6;
          border-right: none;
          transition: all 0.3s;

          &:first-child {
            border-radius: 4px 0 0 4px;
          }

          &:last-child {
            border-radius: 0 4px 4px 0;
            border-right: 1px solid #dcdfe6;
          }

          &:hover {
            color: #409eff;
          }

          &.active {
            background: #409eff;
            color: #fff;
            border-color: #409eff;
            position: relative;
            z-index: 1;

            & + .tab-item {
              border-left-color: #409eff;
            }
          }
        }
      }

      .search-right {
        display: flex;
        align-items: center;
      }
    }

    .table-wrapper {
      flex: 1;
      padding: 15px 20px 0 20px;
      overflow: auto;
      min-height: 0;
    }

    .data-table {
      .info-cell {
        .time-text {
          font-size: 12px;
          color: #909399;
          margin-top: 4px;
        }
      }
    }

    .pagination-wrapper {
      border-top: 1px solid #f0f0f0;
    }
  }

  // 币种选择步骤样式
  .currency-step {
    padding: 20px;

    .currency-title {
      font-size: 14px;
      font-weight: 500;
      margin-bottom: 20px;
      color: #333;
    }

    .currency-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 15px;

      ::v-deep .el-checkbox {
        margin-right: 0;

        .el-checkbox__label {
          .currency-item {
            display: flex;
            align-items: center;

            .currency-icon {
              display: inline-block;
              width: 32px;
              height: 32px;
              line-height: 32px;
              text-align: center;
              background: #f5f7fa;
              border-radius: 4px;
              margin-right: 10px;
              font-weight: 500;
              color: #409eff;
            }
          }
        }
      }
    }

    .currency-error {
      color: #f56c6c;
      font-size: 12px;
      margin-top: 10px;
    }
  }
}
</style>
