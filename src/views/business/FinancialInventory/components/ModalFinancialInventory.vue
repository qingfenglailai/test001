<!--添加库存弹框-->
<template>
  <el-dialog
    title="添加库存"
    :visible.sync="visible"
    width="80%"
    :before-close="handleClose"
    :close-on-click-modal="false"
  >
    <!-- 基本信息表单 -->
    <el-form
      ref="baseForm"
      :model="formData"
      label-width="100px"
      class="base-form"
    >
      <el-row :gutter="20">
        <el-col :span="6">
          <el-form-item label="客户" prop="cusId">
            <el-select
              v-model="formData.cusId"
              placeholder="请选择客户"
              clearable
              filterable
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
        <el-col :span="6">
          <el-form-item label="账单日期" prop="billDate">
            <el-date-picker
              v-model="formData.billDate"
              type="date"
              placeholder="选择日期"
              value-format="yyyy-MM-dd"
              style="width: 100%"
            />
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>

    <!-- 仓库表格区域 -->
    <div class="warehouse-box" v-loading="loading">
      <el-scrollbar class="warehouse-container">
        <!-- 中国仓 -->
        <div class="warehouse-card">
          <div class="warehouse-header">
            <div class="warehouse-title">中国仓</div>
          </div>
          <p class="paste-desc">
            重要提示：请确保从 Excel 复制的数据<span class="paste-desc-highlight">【包含表头列】</span>黏贴到下方文本框，否则系统无法识别对应字段。
          </p>
          <el-input
            type="textarea"
            v-model="chinaPasteText"
            :rows="6"
            placeholder="在此粘贴从 Excel 复制的数据..."
            resize="vertical"
            @paste.native="handlePasteClean($event, 'china')"
          />
          <div class="warehouse-actions">
            <el-button type="primary" size="small" icon="el-icon-s-grid" @click="handleGenerateTable('china')">
              生成表格
            </el-button>
            <el-button type="danger" size="small" icon="el-icon-delete" @click="handleClearWarehouse('china')">
              清空
            </el-button>
          </div>
          <div v-if="chinaWarehouseData.length" class="table-result">
            <div class="table-stats">
              <span class="table-stats-left">
                共 <strong>{{ chinaWarehouseData.length }}</strong> 条数据，显示 <strong>{{ tableColumns.length }}</strong> 列
                <template v-if="chinaWarehouseData.length > pageSize">
                  ｜当前第 <strong>{{ (chinaCurrentPage - 1) * pageSize + 1 }}</strong> - <strong>{{ Math.min(chinaCurrentPage * pageSize, chinaWarehouseData.length) }}</strong> 条
                </template>
              </span>
              <span class="table-stats-totals">
                合计:
                <span v-for="prop in totalColumns" :key="prop" class="total-item">
                  {{ columnsZn[prop] }}: <strong>{{ chinaTotals[prop] }}</strong>
                </span>
              </span>
            </div>
            <el-table
              :data="chinaPageData"
              border
              :max-height="maxTableHeight"
              style="width: 100%"
            >
              <el-table-column label="#" width="80" align="center">
                <template slot-scope="scope">{{ (chinaCurrentPage - 1) * pageSize + scope.$index + 1 }}</template>
              </el-table-column>
              <el-table-column
                v-for="col in tableColumns"
                :key="col.prop"
                :prop="col.prop"
                :label="col.label"
                align="center"
                show-overflow-tooltip
              />
            </el-table>
            <el-pagination
              v-if="chinaWarehouseData.length > pageSize"
              class="table-pagination"
              layout="prev, pager, next, jumper"
              :current-page.sync="chinaCurrentPage"
              :page-size="pageSize"
              :total="chinaWarehouseData.length"
            />
          </div>
        </div>

        <!-- 美东仓 -->
        <div class="warehouse-card">
          <div class="warehouse-header">
            <div class="warehouse-title">美东仓</div>
          </div>
          <p class="paste-desc">
            重要提示：请确保从 Excel 复制的数据<span class="paste-desc-highlight">【包含表头列】</span>黏贴到下方文本框，否则系统无法识别对应字段。
          </p>
          <el-input
            type="textarea"
            v-model="usEastPasteText"
            :rows="6"
            placeholder="在此粘贴从 Excel 复制的数据..."
            resize="vertical"
            @paste.native="handlePasteClean($event, 'usEast')"
          />
          <div class="warehouse-actions">
            <el-button type="primary" size="small" icon="el-icon-s-grid" @click="handleGenerateTable('usEast')">
              生成表格
            </el-button>
            <el-button type="danger" size="small" icon="el-icon-delete" @click="handleClearWarehouse('usEast')">
              清空
            </el-button>
          </div>
          <div v-if="usEastWarehouseData.length" class="table-result">
            <div class="table-stats">
              <span class="table-stats-left">
                共 <strong>{{ usEastWarehouseData.length }}</strong> 条数据，显示 <strong>{{ tableColumns.length }}</strong> 列
                <template v-if="usEastWarehouseData.length > pageSize">
                  ｜当前第 <strong>{{ (usEastCurrentPage - 1) * pageSize + 1 }}</strong> - <strong>{{ Math.min(usEastCurrentPage * pageSize, usEastWarehouseData.length) }}</strong> 条
                </template>
              </span>
              <span class="table-stats-totals">
                合计:
                <span v-for="prop in totalColumns" :key="prop" class="total-item">
                  {{ columnsZn[prop] }}: <strong>{{ usEastTotals[prop] }}</strong>
                </span>
              </span>
            </div>
            <el-table
              :data="usEastPageData"
              border
              :max-height="maxTableHeight"
              style="width: 100%"
            >
              <el-table-column label="#" width="50" align="center">
                <template slot-scope="scope">{{ (usEastCurrentPage - 1) * pageSize + scope.$index + 1 }}</template>
              </el-table-column>
              <el-table-column
                v-for="col in tableColumns"
                :key="col.prop"
                :prop="col.prop"
                :label="col.label"
                align="center"
                show-overflow-tooltip
              />
            </el-table>
            <el-pagination
              v-if="usEastWarehouseData.length > pageSize"
              class="table-pagination"
              layout="prev, pager, next, jumper"
              :current-page.sync="usEastCurrentPage"
              :page-size="pageSize"
              :total="usEastWarehouseData.length"
            />
          </div>
        </div>

        <!-- 美西仓 -->
        <div class="warehouse-card">
          <div class="warehouse-header">
            <div class="warehouse-title">美西仓</div>
          </div>
          <p class="paste-desc">
            重要提示：请确保从 Excel 复制的数据<span class="paste-desc-highlight">【包含表头列】</span>黏贴到下方文本框，否则系统无法识别对应字段。
          </p>
          <el-input
            type="textarea"
            v-model="usWestPasteText"
            :rows="6"
            placeholder="在此粘贴从 Excel 复制的数据..."
            resize="vertical"
            @paste.native="handlePasteClean($event, 'usWest')"
          />
          <div class="warehouse-actions">
            <el-button type="primary" size="small" icon="el-icon-s-grid" @click="handleGenerateTable('usWest')">
              生成表格
            </el-button>
            <el-button type="danger" size="small" icon="el-icon-delete" @click="handleClearWarehouse('usWest')">
              清空
            </el-button>
          </div>
          <div v-if="usWestWarehouseData.length" class="table-result">
            <div class="table-stats">
              <span class="table-stats-left">
                共 <strong>{{ usWestWarehouseData.length }}</strong> 条数据，显示 <strong>{{ tableColumns.length }}</strong> 列
                <template v-if="usWestWarehouseData.length > pageSize">
                  ｜当前第 <strong>{{ (usWestCurrentPage - 1) * pageSize + 1 }}</strong> - <strong>{{ Math.min(usWestCurrentPage * pageSize, usWestWarehouseData.length) }}</strong> 条
                </template>
              </span>
              <span class="table-stats-totals">
                合计:
                <span v-for="prop in totalColumns" :key="prop" class="total-item">
                  {{ columnsZn[prop] }}: <strong>{{ usWestTotals[prop] }}</strong>
                </span>
              </span>
            </div>
            <el-table
              :data="usWestPageData"
              border
              :max-height="maxTableHeight"
              style="width: 100%"
            >
              <el-table-column label="#" width="50" align="center">
                <template slot-scope="scope">{{ (usWestCurrentPage - 1) * pageSize + scope.$index + 1 }}</template>
              </el-table-column>
              <el-table-column
                v-for="col in tableColumns"
                :key="col.prop"
                :prop="col.prop"
                :label="col.label"
                align="center"
                show-overflow-tooltip
              />
            </el-table>
            <el-pagination
              v-if="usWestWarehouseData.length > pageSize"
              class="table-pagination"
              layout="prev, pager, next, jumper"
              :current-page.sync="usWestCurrentPage"
              :page-size="pageSize"
              :total="usWestWarehouseData.length"
            />
          </div>
        </div>
      </el-scrollbar>
    </div>

    <!-- 底部按钮 -->
    <div slot="footer" class="dialog-footer">
      <el-button :loading="loading" @click="handleClose">取消</el-button>
      <el-button :loading="loading" type="primary" @click="handleSubmit">确定</el-button>
    </div>
  </el-dialog>
</template>

<script>
import { addOrUpdateFinancialInventoryApi } from '@/api/business/financialInventory'
import {
  listMerchantApi
} from "@/api/pub/pubApi";

export default {
  name: 'ModalFinancialInventory',
  props: {
    dialogVisible: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      loading: false,
      maxTableHeight: 350,
      visible: false,
      // 表单数据
      formData: {
        cusId: '',
        billDate: ''
      },
      // 客户选项
      customerOptions: [],
      // 仓库代码映射
      warehouseCodeMap: {
        default: 'default',
        usEast: 'usEast',
        usWest: 'usWest'
      },
      // 仓库名称映射
      warehouseNameMap: {
        default: '中国仓',
        usEast: '美东仓',
        usWest: '美西仓'
      },
      // 粘贴文本
      chinaPasteText: '',
      usEastPasteText: '',
      usWestPasteText: '',
      // 中国仓数据
      chinaWarehouseData: [],
      // 美东仓数据
      usEastWarehouseData: [],
      // 美西仓数据
      usWestWarehouseData: [],
      financiaWarehouse:[],
      // 系统字段名 → Excel 表头名 对照映射（单一数据源，tableColumns 由 computed 自动生成）
      columnsZn: {
        "systemSku": 'SKU',
        "systemProductName": '商品名称',
        "initialInventory": '期初库存',
        "shipmentConsumption": '发货消耗',
        "purchase": '采购库存',
        "other": '其他',
      }, // 表头中文映射
      headerComparisonObject: {
        "systemSku": 'SKU',
        "systemProductName": 'Product Name',
        "initialInventory": 'Previous Stock',
        "shipmentConsumption": 'Consumption Stock',
        "purchase": 'Purchase Quantity',
        "other": 'Other',
      },
      // 需要统计合计的列（prop 名称）
      totalColumns: ['initialInventory', 'shipmentConsumption', 'purchase', 'other'],
      // 分页（B页面 PAGE_SIZE / currentPage 逻辑）
      pageSize: 200,
      chinaCurrentPage: 1,
      usEastCurrentPage: 1,
      usWestCurrentPage: 1,
    }
  },
  watch: {
    dialogVisible(val) {
      this.visible = val
      if (val) {
        this.loadCustomerOptions()
        this.initData()
      }
    },
    visible(val) {
      this.$emit('update:dialogVisible', val)
    }
  },
  computed: {
    tableColumns() {
      return Object.entries(this.columnsZn).map(([prop, label]) => ({
        prop,
        label
      }))
    },
    chinaTotals() {
      return this.calcColumnTotals(this.chinaWarehouseData)
    },
    usEastTotals() {
      return this.calcColumnTotals(this.usEastWarehouseData)
    },
    usWestTotals() {
      return this.calcColumnTotals(this.usWestWarehouseData)
    },
    chinaPageData() {
      const start = (this.chinaCurrentPage - 1) * this.pageSize
      return this.chinaWarehouseData.slice(start, start + this.pageSize)
    },
    usEastPageData() {
      const start = (this.usEastCurrentPage - 1) * this.pageSize
      return this.usEastWarehouseData.slice(start, start + this.pageSize)
    },
    usWestPageData() {
      const start = (this.usWestCurrentPage - 1) * this.pageSize
      return this.usWestWarehouseData.slice(start, start + this.pageSize)
    }
  },
  methods: {
    /**
     * 获取当前日期
     * **/
    getCurrentDate() {
      const now = new Date()
      const year = now.getFullYear()
      const month = String(now.getMonth() + 1).padStart(2, '0')
      const day = String(now.getDate()).padStart(2, '0')
      return `${year}-${month}-${day}`
    },

    /**
     * 初始化数据
     */
    initData() {
      this.formData = {
        cusId: '',
        billDate: this.getCurrentDate()
      }
      this.chinaPasteText = ''
      this.usEastPasteText = ''
      this.usWestPasteText = ''
      this.chinaWarehouseData = []
      this.usEastWarehouseData = []
      this.usWestWarehouseData = []
      this.chinaCurrentPage = 1
      this.usEastCurrentPage = 1
      this.usWestCurrentPage = 1
    },

    /**
     * 加载客户选项
     */
    loadCustomerOptions() {
      // TODO: 调用API获取客户列表
      listMerchantApi().then(res => {
        this.customerOptions = res.data;
      });
    },

    /**
     * 从 textarea 生成表格数据（B页面核心逻辑：表头匹配 + 列过滤 + 列统计）
     */
    handleGenerateTable(warehouseType) {
      const pasteTextMap = {
        china: 'chinaPasteText',
        usEast: 'usEastPasteText',
        usWest: 'usWestPasteText'
      }
      const text = this[pasteTextMap[warehouseType]]
      if (!text || !text.trim()) {
        this.$message.warning('请先粘贴 Excel 数据')
        return
      }

      let rows = this.parseExcelTSV(text.trim())
      if (rows.length === 0) {
        this.$message.warning('未检测到有效数据')
        return
      }

      // 统一列数：以最大列数为准，不足的补空（B页面逻辑）
      const maxCols = Math.max(...rows.map(r => r.length))
      rows = rows.map(row => {
        while (row.length < maxCols) row.push('')
        return row
      })

      // 分离表头和数据行
      const headerRow = rows[0]
      const allRows = rows.slice(1)

      // 根据 headerComparisonObject（英文表头）匹配 Excel 列索引，同时保留 prop 用于数据映射
      const colMapping = Object.entries(this.headerComparisonObject).map(([prop, enLabel]) => {
        const idx = headerRow.findIndex(h =>
          this.normalizeKey(h) === this.normalizeKey(enLabel)
        )
        return { prop, colIndex: idx }
      })
      const matchedCols = colMapping.filter(c => c.colIndex !== -1)

      // 区分数值型字段和文本型字段（仅 systemSku / systemProductName 为文本）
      const numericProps = this.tableColumns
        .filter(c => c.prop !== 'systemSku' && c.prop !== 'systemProductName')
        .map(c => c.prop)

      let newData
      if (matchedCols.length > 0) {
        // 表头匹配成功 → 按匹配索引提取数据（B页面的 submitArray 生成逻辑）
        newData = allRows.map(row => {
          const obj = {}
          colMapping.forEach(col => {
            const cell = col.colIndex !== -1 ? (row[col.colIndex] || '').trim() : ''
            obj[col.prop] = numericProps.includes(col.prop) ? this.parseNumber(cell) : cell
          })
          return obj
        }).filter(item => item.systemSku)
      } else {
        // 表头未匹配 → 回退到按位置顺序映射
        newData = allRows.map(row => ({
          systemSku: (row[0] || '').trim(),
          systemProductName: (row[1] || '').trim(),
          initialInventory: this.parseNumber(row[2]),
          shipmentConsumption: this.parseNumber(row[3]),
          purchase: this.parseNumber(row[4]),
          other: this.parseNumber(row[5])
        })).filter(item => item.systemSku)
      }

      if (newData.length === 0) {
        this.$message.warning('未检测到有效的SKU数据')
        return
      }

      const dataMap = {
        china: 'chinaWarehouseData',
        usEast: 'usEastWarehouseData',
        usWest: 'usWestWarehouseData'
      }
      const pageMap = {
        china: 'chinaCurrentPage',
        usEast: 'usEastCurrentPage',
        usWest: 'usWestCurrentPage'
      }
      this[dataMap[warehouseType]] = newData
      this[pageMap[warehouseType]] = 1

      this.$message.success(
        `成功生成 ${newData.length} 条数据` +
        (matchedCols.length > 0 ? `，匹配 ${matchedCols.length} / ${this.tableColumns.length} 列` : '')
      )
    },

    /**
     * 清空仓库数据
     */
    handleClearWarehouse(warehouseType) {
      const pasteTextMap = {
        china: 'chinaPasteText',
        usEast: 'usEastPasteText',
        usWest: 'usWestPasteText'
      }
      const dataMap = {
        china: 'chinaWarehouseData',
        usEast: 'usEastWarehouseData',
        usWest: 'usWestWarehouseData'
      }
      const pageMap = {
        china: 'chinaCurrentPage',
        usEast: 'usEastCurrentPage',
        usWest: 'usWestCurrentPage'
      }
      this[pasteTextMap[warehouseType]] = ''
      this[dataMap[warehouseType]] = []
      this[pageMap[warehouseType]] = 1
      this.$message.success('清空成功')
    },

    /**
     * 解析 Excel 复制的 TSV 数据（支持单元格内换行和引号转义）
     */
    parseExcelTSV(text) {
      const rows = []
      let currentRow = []
      let currentCell = ''
      let inQuotes = false
      let i = 0

      while (i < text.length) {
        const ch = text[i]
        if (inQuotes) {
          if (ch === '"') {
            if (i + 1 < text.length && text[i + 1] === '"') {
              currentCell += '"'
              i += 2
            } else {
              inQuotes = false
              i++
            }
          } else {
            currentCell += ch
            i++
          }
        } else {
          if (ch === '"' && currentCell === '') {
            inQuotes = true
            i++
          } else if (ch === '\t') {
            currentRow.push(currentCell)
            currentCell = ''
            i++
          } else if (ch === '\r') {
            i++
          } else if (ch === '\n') {
            currentRow.push(currentCell)
            currentCell = ''
            if (currentRow.some(c => c.trim() !== '')) {
              rows.push(currentRow)
            }
            currentRow = []
            i++
          } else {
            currentCell += ch
            i++
          }
        }
      }

      currentRow.push(currentCell)
      if (currentRow.some(c => c.trim() !== '')) {
        rows.push(currentRow)
      }

      return rows
    },

    /**
     * 将字段名规范化为 key（B页面 normalizeKey）
     */
    normalizeKey(str) {
      return str.trim().toLowerCase().replace(/\s+/g, '_')
    },

    /**
     * 拦截粘贴事件，清理 Excel 富文本样式（B页面粘贴拦截逻辑）
     */
    handlePasteClean(e, warehouseType) {
      e.preventDefault()
      let plainText = (e.clipboardData || window.clipboardData).getData('text/plain')
      plainText = plainText
        .replace(/\r\n/g, '\n')
        .replace(/\r/g, '\n')
        .replace(/\u00A0/g, ' ')
        .replace(/[\u200B-\u200D\uFEFF]/g, '')

      const pasteTextMap = {
        china: 'chinaPasteText',
        usEast: 'usEastPasteText',
        usWest: 'usWestPasteText'
      }
      const key = pasteTextMap[warehouseType]
      const textarea = e.target
      const start = textarea.selectionStart
      const end = textarea.selectionEnd
      const current = this[key]
      this[key] = current.substring(0, start) + plainText + current.substring(end)

      this.$nextTick(() => {
        textarea.selectionStart = textarea.selectionEnd = start + plainText.length
      })
    },

    /**
     * 计算指定数据的列合计（等效 B 页面的 countObj 统计）
     */
    calcColumnTotals(data) {
      const result = {}
      this.totalColumns.forEach(prop => {
        result[prop] = data.reduce((sum, row) => {
          const num = Number(row[prop])
          return sum + (isNaN(num) ? 0 : num)
        }, 0)
      })
      return result
    },

    /**
     * 解析数字
     */
    parseNumber(value) {
      if (value === null || value === undefined || value === '') {
        return 0
      }
      const num = parseInt(value, 10)
      return isNaN(num) ? 0 : num
    },

    /**
     * 关闭弹框
     */
    handleClose() {
      this.visible = false
      this.$emit('close')
    },

    /**
     * 提交
     */
    async handleSubmit() {
      // 表单验证
      if (!this.formData.cusId) {
        this.$message.warning('请选择客户')
        return
      }
      if (!this.formData.billDate) {
        this.$message.warning('请选择账单日期')
        return
      }

      // 获取客户信息
      const selectedCustomer = this.customerOptions.find(item => item.id === this.formData.cusId)
      if (!selectedCustomer) {
        this.$message.warning('客户信息不存在')
        return
      }

      // 检查是否至少有一个仓库有数据
      const hasData = this.chinaWarehouseData.some(item => item.systemSku) ||
                      this.usEastWarehouseData.some(item => item.systemSku) ||
                      this.usWestWarehouseData.some(item => item.systemSku)
      if (!hasData) {
        this.$message.warning('请至少填写一个仓库的库存数据')
        return
      }

      try {
        // 构建财务仓库库存列表
        const financialWarehouseInventoryCreateCommands = []

        // 处理中国仓
        if (this.chinaWarehouseData.some(item => item.systemSku)) {
          financialWarehouseInventoryCreateCommands.push(
            this.buildWarehouseData('default', this.chinaWarehouseData)
          )
        }

        // 处理美东仓
        if (this.usEastWarehouseData.some(item => item.systemSku)) {
          financialWarehouseInventoryCreateCommands.push(
            this.buildWarehouseData('usEast', this.usEastWarehouseData)
          )
        }

        // 处理美西仓
        if (this.usWestWarehouseData.some(item => item.systemSku)) {
          financialWarehouseInventoryCreateCommands.push(
            this.buildWarehouseData('usWest', this.usWestWarehouseData)
          )
        }

        // 构建提交参数
        const submitData = {
          billDate: this.formData.billDate,
          cusId: this.formData.cusId,
          cusCode: selectedCustomer.cusCode,
          financialWarehouseInventoryCreateCommands
        }
        // 调用API提交数据
        this.loading = true;
        await addOrUpdateFinancialInventoryApi(submitData).then(res=>{
          this.loading = false;
          this.$message.success('添加库存成功')
          const submittedFormData = { ...this.formData }
          this.handleClose()
          this.$emit('success', submittedFormData)
        }).catch(err=>{
          this.loading = false;
          this.$message.error(data.msg || '添加库存失败')
        })
      } catch (error) {
        this.loading = false;
        console.error('提交失败:', error)
        this.$message.error('添加库存失败')
      }
    },

    /**
     * 构建仓库数据
     */
    buildWarehouseData(warehouseType, warehouseData) {
      return {
        warehouse: this.warehouseNameMap[warehouseType],
        warehouseCode: this.warehouseCodeMap[warehouseType],
        warehouseInventoryItemCommands: warehouseData
          .filter(item => item.systemSku)
          .map(item => {
            const initialInventory = this.parseNumber(item.initialInventory)
            const shipmentConsumption = this.parseNumber(item.shipmentConsumption)
            const purchase = this.parseNumber(item.purchase)
            const other = this.parseNumber(item.other)
            const endingInventory = initialInventory + purchase + other - shipmentConsumption

            return {
              systemSku: item.systemSku,
              systemProductName: item.systemProductName || '',
              initialInventory,
              shipmentConsumption,
              purchase,
              other,
              endingInventory
            }
          })
      }
    },

    /**
     * 字典数据
     * **/
    getDictData() {
      this.getDicts('financia_warehouse').then(res=>{
        this.financiaWarehouse = res.data || [];
        let obj1 = {};
        let obj2 = {};
        this.financiaWarehouse.forEach(item => {
          obj1[item.dictValue] = item.remark; // China
          obj2[item.dictValue] = item.dictLabel; // 中国
        });
        this.warehouseCodeMap = obj1;
        this.warehouseNameMap = obj2;

      })
    },
  }
}
</script>

<style scoped lang="scss">
.base-form {
  margin-bottom: 20px;
  padding-bottom: 20px;
  border-bottom: 1px solid #ebeef5;
}
.warehouse-box{
  box-sizing: border-box;
  padding: 0 10px 0 0;
}
.warehouse-container {
  height: 500px;
  overflow-x: hidden;
}

.warehouse-card {
  padding: 20px;
  background: #fff;
  margin-bottom: 20px;
  border-radius: 10px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.08);

  .warehouse-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 10px;
  }

  .warehouse-title {
    font-size: 16px;
    font-weight: bold;
    color: #303133;
    padding-left: 10px;
    border-left: 4px solid #409eff;
  }

  .paste-desc {
    color: #909399;
    font-size: 13px;
    margin-bottom: 10px;
  }

  .paste-desc-highlight {
    color: red;
    font-weight: bold;
  }

  .warehouse-actions {
    margin-top: 10px;
    display: flex;
    gap: 10px;
  }

  .table-result {
    margin-top: 20px;
  }

  .table-stats {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 13px;
    color: #606266;
    margin-bottom: 8px;
  }

  .table-stats-totals {
    color: #e6a23c;
    font-size: 13px;

    .total-item {
      margin-left: 16px;
    }
  }

  .table-pagination {
    margin-top: 12px;
    text-align: right;
  }
}

.dialog-footer {
  text-align: right;
}

::v-deep .el-textarea__inner {
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  font-size: 14px;
  &:focus {
    border-color: #409eff;
  }
}
</style>
