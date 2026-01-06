<template>
  <el-dialog
    title="快速添加多国家报价"
    :visible.sync="dialogVisible"
    width="60%"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    class="quick-add-quote-dialog"
    top="5vh"
  >
    <div class="dialog-content">
      <el-form :model="formData" ref="quoteForm" :rules="formRules" label-width="80px" class="quote-form">
        <!-- 国家选择 -->
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="国家" prop="countryCode">
              <el-select
                v-model="formData.countryCode"
                multiple
                filterable
                clearable
                placeholder="请选择国家"
                style="width: 100%;"
                @change="handleCountryChange"
                default-first-option
              >
                <el-option
                  v-for="item in countryOptions"
                  :key="item.countryCode"
                  :label="item.countryCode"
                  :value="item.countryCode"
                ></el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <!-- 报价表格 -->
        <div class="quote-table-wrapper">
          <el-table
            :data="tableData"
            border
            class="quote-table"
            max-height="500"
          >
            <!-- 国家列 -->
            <el-table-column label="国家" width="110" align="center">
              <template slot-scope="scope">
                <div class="country-cell">
                  <span>{{ scope.row.countryCode }}</span>
                  <div class="action-icons">
                    <el-tooltip content="复制行" placement="top">
                      <i class="el-icon-document-copy icon-btn" @click="handleCopyRow(scope.$index)"></i>
                    </el-tooltip>
                    <el-tooltip
                      v-if="hasPartition(scope.row.countryCode)"
                      content="添加分区"
                      placement="top"
                    >
                      <i class="el-icon-circle-plus icon-btn" @click="handleAddPartition(scope.$index, scope.row.countryCode)"></i>
                    </el-tooltip>
                  </div>
                </div>
              </template>
            </el-table-column>

            <!-- 利润率% 列 -->
            <el-table-column label="利润率%" align="center">
              <template slot-scope="scope">
                <div class="input-cell">
                  <el-input
                    v-model="scope.row.shippingFeeProfitRate"
                    placeholder="请输入利润率"
                    size="small"
                  ></el-input>
                  <el-tooltip content="复制到当前列" placement="top">
                    <i class="el-icon-document-copy icon-btn ml-5" @click="handleCopyColumn('shippingFeeProfitRate', scope.row.shippingFeeProfitRate)"></i>
                  </el-tooltip>
                </div>
              </template>
            </el-table-column>

            <!-- 发货方式 列 -->
            <el-table-column label="发货方式"  align="center">
              <template slot-scope="scope">
                <div class="input-cell">
                  <el-select
                    v-model="scope.row.smCode"
                    placeholder="请选择发货方式"
                    size="small"
                    style="width: 100%;"
                    filterable
                    clearable
                  >
                    <el-option
                      v-for="item in shippingMethodOptions"
                      :key="item.smCode"
                      :label="'(' + item.smCode + ')' + item.smNameCn"
                      :value="item.smCode"
                    ></el-option>
                  </el-select>
                  <el-tooltip content="复制到当前列" placement="top">
                    <i class="el-icon-document-copy icon-btn ml-5" @click="handleCopyColumn('smCode', scope.row.smCode)"></i>
                  </el-tooltip>
                </div>
              </template>
            </el-table-column>

            <!-- 操作 列 -->
            <el-table-column label="操作" width="100" align="center" fixed="right">
              <template slot-scope="scope">
                <el-button
                  type="text"
                  size="small"
                  @click="handleDeleteRow(scope.$index)"
                  style="color: #f56c6c;"
                >
                  删除
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </el-form>
    </div>

    <!-- 底部按钮 -->
    <div slot="footer" class="dialog-footer">
      <el-button @click="handleCancel" size="medium">取消</el-button>
      <el-button type="primary" @click="handleSave" size="medium">保存</el-button>
    </div>
  </el-dialog>
</template>

<script>
import { listCountry, getCountryPartition } from '@/api/product/country'
import {
  listShippingMethodApi
} from "@/api/pub/pubApi";
import {
  listAllDefaultChannel
} from "@/api/business/shippingMethod";

export default {
  name: 'QuickAddMultiCountryQuoteDialog',
  props: {
    visible: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      dialogVisible: false,
      // 表单数据
      formData: {
        countryCode: []
      },
      formRules:{
        countryCode: [
          { required: true, message: '请选择国家', trigger: 'change' },
          ]
      },
      // 表格数据
      tableData: [],
      // 国家选项
      countryOptions: [],
      cuntryOptionsBase: [],
      // 发货方式选项
      shippingMethodOptions: [],
      // 国家分区数据
      countryPartitions: {}
    }
  },
  watch: {
    visible: {
      handler(val) {
        this.dialogVisible = val;
        if (val) {
          this.initDialog();
        }
      },
      immediate: true
    },
    dialogVisible(val) {
      this.$emit('update:visible', val);
    }
  },
  created() {
    this.getCountryList();
    this.getShipMethodOptions();
    this.countryPartitions = getCountryPartition();
  },
  methods: {
    /**
     * 初始化弹框
     */
    initDialog() {
      this.formData.countryCode = [];
      this.tableData = [];
    },

    /**
     * 获取国家列表
     */
    getCountryList() {
      listCountry().then(res => {
        this.countryOptions = res.data || [];
        this.cuntryOptionsBase = res.data || [];
      });
    },

    /**
     * 发货方式
     * **/
    // 获取发货渠道列表
    getShipMethodOptions() {
      listAllDefaultChannel().then(res => {
        this.shippingMethodOptions = res.data;
      });
    },

    /**
     * 国家选择变化
     */
    handleCountryChange(countryCode) {
      // 获取新增的国家
      const newCountries = countryCode.filter(code =>
        !this.tableData.some(row => row.countryCode === code)
      );

      // 获取删除的国家
      const deletedCountries = this.tableData
        .filter(row => !countryCode.includes(row.countryCode))
        .map(row => row.countryCode);

      // 添加新国家的行
      newCountries.forEach(code => {
        this.tableData.push(this.createRow(code));
      });

      // 删除取消选择的国家行
      this.tableData = this.tableData.filter(row =>
        !deletedCountries.includes(row.countryCode)
      );
    },

    /**
     * 创建新行数据
     * @param {String} countryCode - 国家代码
     */
    createRow(countryCode) {
      return {
        countryCode: countryCode,
        shippingFeeProfitRate: '',
        smCode: '',
        isPartition: false // 是否是分区
      };
    },

    /**
     * 判断国家是否有分区
     * @param {String} countryCode - 国家代码
     */
    hasPartition(countryCode) {
      return ['AU', 'CA', 'US', 'AR'].includes(countryCode);
    },

    /**
     * 复制行
     * @param {Number} index - 行索引
     */
    handleCopyRow(index) {
      const row = this.tableData[index];
      const newRow = JSON.parse(JSON.stringify(row));
      // 在当前行下方插入
      this.tableData.splice(index + 1, 0, newRow);
      this.$message.success('复制成功');
    },

    /**
     * 添加分区
     * @param {Number} index - 行索引
     * @param {String} countryCode - 国家代码
     */
    handleAddPartition(index, countryCode) {
      const partitions = this.countryPartitions[countryCode];
      if (!partitions || partitions.length === 0) {
        this.$message.warning('该国家没有分区数据');
        return;
      }

      // 获取当前行的数据作为模板
      const templateRow = this.tableData[index];

      // 在当前位置下方插入所有分区
      const partitionRows = partitions.map(partition => ({
        countryCode: partition,
        shippingFeeProfitRate: templateRow.shippingFeeProfitRate,
        smCode: templateRow.smCode,
        isPartition: true
      }));

      this.tableData.splice(index + 1, 0, ...partitionRows);
      this.$message.success(`成功添加${partitions.length}个分区`);
    },

    /**
     * 复制列数据
     * @param {String} field - 字段名
     * @param {String} value - 值
     */
    handleCopyColumn(field, value) {
      if (!value) {
        this.$message.warning('请先输入值');
        return;
      }

      this.tableData.forEach(row => {
        row[field] = value;
      });

      this.$message.success('复制成功');
    },

    /**
     * 删除行
     * @param {Number} index - 行索引
     */
    handleDeleteRow(index) {
      const row = this.tableData[index];
      const countryCode = row.countryCode;

      // 删除当前行
      this.tableData.splice(index, 1);

      // 检查是否还有相同国家编码的行存在（包括主国家和分区）
      const hasRemaining = this.tableData.some(item => {
        // 如果是分区，需要检查分区的主国家
        if (item.isPartition) {
          // 分区格式：AU1, CA2, US3等，取前两个字母作为主国家代码
          const mainCountry = item.countryCode.replace(/\d+$/, '');
          return mainCountry === countryCode || item.countryCode === countryCode;
        }
        return item.countryCode === countryCode;
      });

      // 只有当不存在相同国家编码的行时，才从countries中移除
      if (!hasRemaining && !row.isPartition) {
        const countryIndex = this.formData.countryCode.indexOf(countryCode);
        if (countryIndex > -1) {
          this.formData.countryCode.splice(countryIndex, 1);
        }
      }

      this.$message.success('删除成功');
    },

    /**
     * 取消操作
     */
    handleCancel() {
      this.dialogVisible = false;
      this.$emit('cancel');
    },

    /**
     * 保存数据
     */
    handleSave() {
      if (this.tableData.length === 0) {
        this.$message.warning('请至少添加一个国家');
        return;
      }

      // 验证数据完整性
      const invalidRows = this.tableData.filter(row =>
        !row.shippingFeeProfitRate || !row.smCode
      );

      if (invalidRows.length > 0) {
        this.$message.warning('请完善所有国家的利润率和发货方式');
        return;
      }

      // 返回数据
      const quoteData = {
        countryCode: this.formData.countryCode,
        quotes: this.tableData.map(row => ({
          countryCode: row.countryCode,
          shippingFeeProfitRate: row.shippingFeeProfitRate,
          smCode: row.smCode,
          smNameCn: this.shippingMethodOptions.find(item=> item.smCode === row.smCode)?.smNameCn || '',
          isPartition: row.isPartition
        }))
      };

      this.$emit('save', quoteData);
      this.dialogVisible = false;
    },
  }
};
</script>

<style scoped lang="scss">
.quick-add-quote-dialog {
  ::v-deep .el-dialog {
    border-radius: 8px;

    .el-dialog__header {
      padding: 20px;
      border-bottom: 1px solid #f0f0f0;

      .el-dialog__title {
        font-size: 16px;
        font-weight: 500;
        color: #303133;
      }
    }

    .el-dialog__body {
      padding: 20px;
      max-height: 70vh;
      overflow-y: auto;
    }

    .el-dialog__footer {
      padding: 15px 20px;
      border-top: 1px solid #f0f0f0;
    }
  }
}

.dialog-content {
  .quote-form {
    .el-form-item {
      margin-bottom: 20px;
    }
  }

  .quote-table-wrapper {
    margin-top: 20px;

    .quote-table {
      width: 100%;

      .country-cell {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 0 10px;

        .action-icons {
          display: flex;
          gap: 8px;

          .icon-btn {
            cursor: pointer;
            font-size: 16px;
            color: #409eff;

            &:hover {
              color: #66b1ff;
            }
          }
        }
      }

      .input-cell {
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 5px;

        .ml-5 {
          margin-left: 8px;
        }

        .icon-btn {
          cursor: pointer;
          font-size: 16px;
          color: #409eff;
          flex-shrink: 0;

          &:hover {
            color: #66b1ff;
          }
        }
      }
    }
  }
}

.dialog-footer {
  text-align: right;

  .el-button {
    padding: 9px 24px;

    &:first-child {
      margin-right: 12px;
    }
  }
}
</style>

