<template>
  <el-dialog
    title="导入账单"
    :visible="show"
    append-to-body
    :before-close="close"
    width="950px"
    :close-on-click-modal="false"
  >
    <el-form
      ref="form"
      :model="formData"
      label-width="80px"
      class="base-form"
      :inline="true"
    >
      <el-form-item label="客户" prop="cusId">
        <el-select
          v-model="formData.cusId"
          placeholder="请选择客户"
          clearable
          filterable
          style="width: 200px"
        >
          <el-option
            v-for="item in customerOptions"
            :key="item.id"
            :label="item.cusCode"
            :value="item.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="账单日期" prop="billDate">
        <el-date-picker
          v-model="formData.billDate"
          type="date"
          placeholder="请选择日期"
          value-format="yyyy-MM-dd"
          clearable
          style="width: 200px"
        />
      </el-form-item>
    </el-form>

    <p class="paste-desc">
      重要提示：请确保从 Excel 复制的数据<span class="paste-desc-highlight">【包含表头列】</span>黏贴到下方文本框，否则系统无法识别对应字段。
    </p>
    <el-form label-width="80px" class="paste-form">
      <el-form-item label="账单明细">
        <el-input
          type="textarea"
          v-model="pasteText"
          :rows="8"
          placeholder="在此粘贴从 Excel 复制的数据..."
          resize="vertical"
          @paste.native="handlePasteClean"
        />
      </el-form-item>
    </el-form>
    <div class="action-buttons">
      <el-button type="primary" size="small" icon="el-icon-s-grid" @click="handleGenerateTable">
        生成表格
      </el-button>
      <el-button type="danger" size="small" icon="el-icon-delete" @click="handleClear">
        清空
      </el-button>
    </div>

    <div v-if="tableData.length" class="table-result">
      <div class="table-stats">
        <span>
          共 <strong>{{ tableData.length }}</strong> 条数据，显示 <strong>{{ tableColumns.length }}</strong> 列
          <template v-if="tableData.length > pageSize">
            ｜当前第 <strong>{{ (currentPage - 1) * pageSize + 1 }}</strong> - <strong>{{ Math.min(currentPage * pageSize, tableData.length) }}</strong> 条
          </template>
        </span>
      </div>
      <el-table
        :data="pageData"
        border
        :max-height="300"
        style="width: 100%"
      >
        <el-table-column label="#" width="60" align="center">
          <template slot-scope="scope">{{ (currentPage - 1) * pageSize + scope.$index + 1 }}</template>
        </el-table-column>
        <el-table-column
          v-for="col in tableColumns"
          :key="col.prop"
          :prop="col.prop"
          :label="col.label"
          :min-width="getColumnWidth(col.label)"
          align="center"
          show-overflow-tooltip
        />
      </el-table>
      <el-pagination
        v-if="tableData.length > pageSize"
        class="table-pagination"
        layout="prev, pager, next, jumper"
        :current-page.sync="currentPage"
        :page-size="pageSize"
        :total="tableData.length"
      />
    </div>

    <div slot="footer" class="dialog-footer">
      <el-button size="small" @click="close">取消</el-button>
      <el-button size="small" type="primary" :loading="loading" @click="handleSubmit">保存</el-button>
    </div>
  </el-dialog>
</template>

<script>
import { importBillFromExcelApi } from "@/api/billManage/billDetails";
import { listMerchantApi } from "@/api/pub/pubApi";

export default {
  name: "ImportBillDialog",
  props: {
    show: Boolean
  },
  data() {
    return {
      loading: false,
      formData: {
        cusId: '',
        billDate: ''
      },
      customerOptions: [],
      pasteText: '',
      tableData: [],
      tableColumns: [],
      // Excel表头 → 接口字段的手动映射表（优先匹配）
      headerFieldMap: {
        'shop name': 'shopName',
        'tracking id': 'trackingId',
        'order id': 'orderId',
        'order code': 'orderCode',
        'sku': 'sku',
        'sku2': 'sku2',
        'shipping countries': 'shippingCountries',
        'quantity': 'quantity',
        'unit product cost': 'unitProductCost',
        'packing cost': 'packingCost',
        'operation fee': 'operationFee',
        'additional costs': 'additionalCosts',
        'label change fee': 'labelChangeFee',
        'ocean freight': 'oceanFreight',
        'unit cost for bulk shipping': 'unitCostForBulkShipping',
        'renewal fee': 'renewalFee',
        'customization fee': 'customizationFee',
        'vat': 'vat',
        'shipping cost': 'shippingCost',
        'surcharge': 'surcharge',
        'fulfillment cost': 'fulfillmentCost',
        'declare value': 'declareValue',
        'tax rate': 'taxRate',
        'location': 'location',
        'warehouse': 'warehouse',
        'style code': 'styleCode',
      },
      // 接口所有合法字段列表（用于自动匹配兜底）
      apiFields: [
        'shopName', 'trackingId', 'orderId', 'orderCode',
        'sku', 'sku2', 'shippingCountries', 'quantity',
        'unitProductCost', 'packingCost', 'operationFee',
        'additionalCosts', 'labelChangeFee', 'oceanFreight',
        'unitCostForBulkShipping', 'renewalFee', 'customizationFee',
        'vat', 'shippingCost', 'surcharge', 'fulfillmentCost',
        'declareValue', 'taxRate', 'location', 'warehouse', 'styleCode'
      ],
      pageSize: 200,
      currentPage: 1,
    };
  },
  computed: {
    pageData() {
      const start = (this.currentPage - 1) * this.pageSize;
      return this.tableData.slice(start, start + this.pageSize);
    }
  },
  watch: {
    show(val) {
      if (val) {
        this.loadCustomerOptions();
        this.initData();
      }
    }
  },
  methods: {
    getCurrentDate() {
      const now = new Date();
      const year = now.getFullYear();
      const month = String(now.getMonth() + 1).padStart(2, '0');
      const day = String(now.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    },

    initData() {
      this.formData = {
        cusId: '',
        billDate: ''
      };
      this.pasteText = '';
      this.tableData = [];
      this.tableColumns = [];
      this.currentPage = 1;
    },

    loadCustomerOptions() {
      listMerchantApi().then(res => {
        this.customerOptions = res.data || [];
      });
    },

    handlePasteClean(e) {
      e.preventDefault();
      let plainText = (e.clipboardData || window.clipboardData).getData('text/plain');
      plainText = plainText
        .replace(/\r\n/g, '\n')
        .replace(/\r/g, '\n')
        .replace(/\u00A0/g, ' ')
        .replace(/[\u200B-\u200D\uFEFF]/g, '');

      const textarea = e.target;
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const current = this.pasteText;
      this.pasteText = current.substring(0, start) + plainText + current.substring(end);

      this.$nextTick(() => {
        textarea.selectionStart = textarea.selectionEnd = start + plainText.length;
      });
    },

    handleGenerateTable() {
      if (!this.pasteText || !this.pasteText.trim()) {
        this.$message.warning('请先粘贴 Excel 数据');
        return;
      }

      let rows = this.parseExcelTSV(this.pasteText.trim());
      if (rows.length < 2) {
        this.$message.warning('未检测到有效数据（至少需要表头行+数据行）');
        return;
      }

      const maxCols = Math.max(...rows.map(r => r.length));
      rows = rows.map(row => {
        while (row.length < maxCols) row.push('');
        return row;
      });

      const headerRow = rows[0];
      const allRows = rows.slice(1);

      // 动态生成表头列：直接使用 Excel 复制过来的表头
      this.tableColumns = headerRow
        .map((header, index) => {
          const label = header.trim();
          if (!label) return null;
          return {
            prop: `col_${index}`,
            label
          };
        })
        .filter(Boolean);

      if (this.tableColumns.length === 0) {
        this.$message.warning('未检测到有效的表头列');
        return;
      }

      // 将数据行按照表头列的索引映射为对象
      const newData = allRows
        .map(row => {
          const obj = {};
          headerRow.forEach((header, index) => {
            if (header.trim()) {
              obj[`col_${index}`] = (row[index] || '').trim();
            }
          });
          return obj;
        })
        .filter(row => this.tableColumns.some(col => row[col.prop]));

      if (newData.length === 0) {
        this.$message.warning('未检测到有效数据行');
        return;
      }

      this.tableData = newData;
      this.currentPage = 1;
      this.$message.success(`成功生成 ${newData.length} 条数据，共 ${this.tableColumns.length} 列`);
    },

    handleClear() {
      this.pasteText = '';
      this.tableData = [];
      this.tableColumns = [];
      this.currentPage = 1;
      this.$message.success('清空成功');
    },

    parseExcelTSV(text) {
      const rows = [];
      let currentRow = [];
      let currentCell = '';
      let inQuotes = false;
      let i = 0;

      while (i < text.length) {
        const ch = text[i];
        if (inQuotes) {
          if (ch === '"') {
            if (i + 1 < text.length && text[i + 1] === '"') {
              currentCell += '"';
              i += 2;
            } else {
              inQuotes = false;
              i++;
            }
          } else {
            currentCell += ch;
            i++;
          }
        } else {
          if (ch === '"' && currentCell === '') {
            inQuotes = true;
            i++;
          } else if (ch === '\t') {
            currentRow.push(currentCell);
            currentCell = '';
            i++;
          } else if (ch === '\r') {
            i++;
          } else if (ch === '\n') {
            currentRow.push(currentCell);
            currentCell = '';
            if (currentRow.some(c => c.trim() !== '')) {
              rows.push(currentRow);
            }
            currentRow = [];
            i++;
          } else {
            currentCell += ch;
            i++;
          }
        }
      }

      currentRow.push(currentCell);
      if (currentRow.some(c => c.trim() !== '')) {
        rows.push(currentRow);
      }

      return rows;
    },

    getColumnWidth(label) {
      const len = label.length;
      return Math.max(len * 12 + 24, 80);
    },

    normalizeStr(str) {
      return str.replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
    },

    getFieldName(headerLabel) {
      // 第一步：优先查手动映射表（精确匹配，最稳妥）
      const key = headerLabel.trim().toLowerCase();
      if (this.headerFieldMap[key]) {
        return this.headerFieldMap[key];
      }

      // 第二步：去掉特殊字符后和接口字段列表做自动匹配
      const normalized = this.normalizeStr(headerLabel);
      const matched = this.apiFields.find(
        field => field.toLowerCase() === normalized
      );
      if (matched) return matched;

      // 第三步：都匹配不上，将表头转为小驼峰作为字段名兜底
      return headerLabel
        .trim()
        .replace(/[^a-zA-Z0-9\s]/g, '')
        .split(/\s+/)
        .map((word, i) => i === 0 ? word.toLowerCase() : word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
        .join('');
    },

    async handleSubmit() {
      if (!this.formData.cusId) {
        this.$message.warning('请选择客户');
        return;
      }
      if (!this.formData.billDate) {
        this.$message.warning('请选择账单日期');
        return;
      }
      if (this.tableData.length === 0) {
        this.$message.warning('请先粘贴数据并生成表格');
        return;
      }

      const selectedCustomer = this.customerOptions.find(item => item.id === this.formData.cusId);
      // 将表头名映射为接口字段名
      const items = this.tableData.map(row => {
        const obj = {};
        this.tableColumns.forEach(col => {
          const fieldName = this.getFieldName(col.label);
          obj[fieldName] = row[col.prop] || '';
        });
        return obj;
      });

      const submitData = {
        billDate: this.formData.billDate,
        cusId: this.formData.cusId,
        cusCode: selectedCustomer ? selectedCustomer.cusCode : '',
        items
      };

      try {
        this.loading = true;
        await importBillFromExcelApi(submitData);
        this.$message.success('导入账单成功');
        this.$emit('success');
        this.close();
      } catch (error) {
        this.$message.error(error.msg || '导入账单失败');
      } finally {
        this.loading = false;
      }
    },

    close() {
      this.$emit("update:show", false);
      this.$emit("close");
    }
  }
};
</script>

<style lang="scss" scoped>
.base-form {
  margin-bottom: 10px;
}

.paste-desc {
  color: #909399;
  font-size: 13px;
  margin-bottom: 6px;
  padding-left: 80px;
}

.paste-desc-highlight {
  color: #F56C6C;
  font-weight: bold;
}

.paste-form {
  margin-bottom: 0;
}

.action-buttons {
  margin-top: 10px;
  padding-left: 80px;
  display: flex;
  gap: 10px;
}

.table-result {
  margin-top: 16px;
}

.table-stats {
  font-size: 13px;
  color: #606266;
  margin-bottom: 8px;
}

.table-pagination {
  margin-top: 12px;
  text-align: right;
}

.dialog-footer {
  text-align: right;
}

::v-deep .el-textarea__inner {
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  font-size: 14px;
  &:focus {
    border-color: #409eff;
  }
}

::v-deep .el-table .cell {
  white-space: nowrap;
}

::v-deep .el-table th .cell {
  white-space: nowrap;
}

::v-deep .el-dialog__body {
  padding: 20px;
}
</style>
