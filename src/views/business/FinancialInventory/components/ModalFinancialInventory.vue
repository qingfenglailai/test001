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
      <div class="warehouse-section">
        <div class="warehouse-header">
          <div class="warehouse-title">中国仓</div>
          <el-button
            type="danger"
            size="mini"
            plain
            @click="handleClearWarehouse('china')"
          >
            一键清空
          </el-button>
        </div>
        <el-table
          :data="chinaWarehouseData"
          border
          :max-height="maxTableHeight"
          style="width: 100%"
        >
          <el-table-column
            prop="sku"
            label="SKU"

            align="center"
          >
            <template slot-scope="scope">
              <el-input
                v-model="scope.row.sku"
                placeholder="SKU"
                size="small"
                @paste.native="handlePaste($event, 'china', scope.$index)"
              />
            </template>
          </el-table-column>
          <el-table-column
            prop="productName"
            label="商品名称"

            align="center"
          >
            <template slot-scope="scope">
              <el-input
                v-model="scope.row.productName"
                placeholder="商品名称"
                size="small"
              />
            </template>
          </el-table-column>
          <el-table-column
            prop="initialInventory"
            label="期初库存"

            align="center"
          >
            <template slot-scope="scope">
              <el-input-number
                v-model="scope.row.initialInventory"
                :min="0"
                :precision="0"
                controls-position="right"
                size="small"
                style="width: 100%"
              />
            </template>
          </el-table-column>
          <el-table-column
            prop="deliveryList"
            label="发货消耗"

            align="center"
          >
            <template slot-scope="scope">
              <el-input-number
                v-model="scope.row.deliveryList"
                :min="0"
                :precision="0"
                controls-position="right"
                size="small"
                style="width: 100%"
              />
            </template>
          </el-table-column>
          <el-table-column
            prop="purchaseList"
            label="采购库存"

            align="center"
          >
            <template slot-scope="scope">
              <el-input-number
                v-model="scope.row.purchaseList"
                :min="0"
                :precision="0"
                controls-position="right"
                size="small"
                style="width: 100%"
              />
            </template>
          </el-table-column>
          <el-table-column
            prop="other"
            label="其他"

            align="center"
          >
            <template slot-scope="scope">
              <el-input-number
                v-model="scope.row.other"
                size="small"
                :min="0"
                :precision="0"
                controls-position="right"
                style="width: 100%"
              />
            </template>
          </el-table-column>
        </el-table>
        <div class="paste-tip">
          提示：只能在第一行的SKU列粘贴Excel数据，将自动覆盖当前分组全部数据
        </div>
      </div>

      <!-- 美东仓 -->
      <div class="warehouse-section">
        <div class="warehouse-header">
          <div class="warehouse-title">美东仓</div>
          <el-button
            type="danger"
            size="mini"
            plain
            @click="handleClearWarehouse('usEast')"
          >
            一键清空
          </el-button>
        </div>
        <el-table
          :data="usEastWarehouseData"
          border
          :max-height="maxTableHeight"
          style="width: 100%"
        >
          <el-table-column
            prop="sku"
            label="SKU"

            align="center"
          >
            <template slot-scope="scope">
              <el-input
                v-model="scope.row.sku"
                placeholder="SKU"
                size="small"
                @paste.native="handlePaste($event, 'usEast', scope.$index)"
              />
            </template>
          </el-table-column>
          <el-table-column
            prop="productName"
            label="商品名称"

            align="center"
          >
            <template slot-scope="scope">
              <el-input
                v-model="scope.row.productName"
                placeholder="商品名称"
                size="small"
              />
            </template>
          </el-table-column>
          <el-table-column
            prop="initialInventory"
            label="期初库存"

            align="center"
          >
            <template slot-scope="scope">
              <el-input-number
                v-model="scope.row.initialInventory"
                :min="0"
                :precision="0"
                controls-position="right"
                size="small"
                style="width: 100%"
              />
            </template>
          </el-table-column>
          <el-table-column
            prop="deliveryList"
            label="发货消耗"

            align="center"
          >
            <template slot-scope="scope">
              <el-input-number
                v-model="scope.row.deliveryList"
                :min="0"
                :precision="0"
                controls-position="right"
                size="small"
                style="width: 100%"
              />
            </template>
          </el-table-column>
          <el-table-column
            prop="purchaseList"
            label="采购库存"

            align="center"
          >
            <template slot-scope="scope">
              <el-input-number
                v-model="scope.row.purchaseList"
                :min="0"
                :precision="0"
                controls-position="right"
                size="small"
                style="width: 100%"
              />
            </template>
          </el-table-column>
          <el-table-column
            prop="other"
            label="其他"

            align="center"
          >
            <template slot-scope="scope">
              <el-input
                v-model="scope.row.other"
                size="small"
                style="width: 100%"
              />
            </template>
          </el-table-column>
        </el-table>
        <div class="paste-tip">
          提示：只能在第一行的SKU列粘贴Excel数据，将自动覆盖当前分组全部数据
        </div>
      </div>

      <!-- 美西仓 -->
      <div class="warehouse-section">
        <div class="warehouse-header">
          <div class="warehouse-title">美西仓</div>
          <el-button
            type="danger"
            size="mini"
            plain
            @click="handleClearWarehouse('usWest')"
          >
            一键清空
          </el-button>
        </div>
        <el-table
          :data="usWestWarehouseData"
          border
          :max-height="maxTableHeight"
          style="width: 100%"
        >
          <el-table-column
            prop="sku"
            label="SKU"

            align="center"
          >
            <template slot-scope="scope">
              <el-input
                v-model="scope.row.sku"
                placeholder="SKU"
                size="small"
                @paste.native="handlePaste($event, 'usWest', scope.$index)"
              />
            </template>
          </el-table-column>
          <el-table-column
            prop="productName"
            label="商品名称"

            align="center"
          >
            <template slot-scope="scope">
              <el-input
                v-model="scope.row.productName"
                placeholder="商品名称"
                size="small"
              />
            </template>
          </el-table-column>
          <el-table-column
            prop="initialInventory"
            label="期初库存"

            align="center"
          >
            <template slot-scope="scope">
              <el-input-number
                v-model="scope.row.initialInventory"
                :min="0"
                :precision="0"
                controls-position="right"
                size="small"
                style="width: 100%"
              />
            </template>
          </el-table-column>
          <el-table-column
            prop="deliveryList"
            label="发货消耗"

            align="center"
          >
            <template slot-scope="scope">
              <el-input-number
                v-model="scope.row.deliveryList"
                :min="0"
                :precision="0"
                controls-position="right"
                size="small"
                style="width: 100%"
              />
            </template>
          </el-table-column>
          <el-table-column
            prop="purchaseList"
            label="采购库存"

            align="center"
          >
            <template slot-scope="scope">
              <el-input-number
                v-model="scope.row.purchaseList"
                :min="0"
                :precision="0"
                controls-position="right"
                size="small"
                style="width: 100%"
              />
            </template>
          </el-table-column>
          <el-table-column
            prop="other"
            label="其他"

            align="center"
          >
            <template slot-scope="scope">
              <el-input
                v-model="scope.row.other"
                size="small"
                style="width: 100%"
              />
            </template>
          </el-table-column>
        </el-table>
        <div class="paste-tip">
          提示：只能在第一行的SKU列粘贴Excel数据，将自动覆盖当前分组全部数据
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
      // 中国仓数据
      chinaWarehouseData: this.createEmptyRows(1),
      // 美东仓数据
      usEastWarehouseData: this.createEmptyRows(1),
      // 美西仓数据
      usWestWarehouseData: this.createEmptyRows(1),
      financiaWarehouse:[],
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
     * 创建空行数据
     */
    createEmptyRows(count) {
      const rows = []
      for (let i = 0; i < count; i++) {
        rows.push({
          sku: '',
          productName: '',
          initialInventory: 0,
          deliveryList: 0,
          purchaseList: 0,
          other: ''
        })
      }
      return rows
    },

    /**
     * 初始化数据
     */
    initData() {
      this.formData = {
        cusId: '',
        billDate: this.getCurrentDate()
      }
      this.chinaWarehouseData = this.createEmptyRows(1)
      this.usEastWarehouseData = this.createEmptyRows(1)
      this.usWestWarehouseData = this.createEmptyRows(1)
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
     * 处理粘贴事件
     * @param {Event} event - 粘贴事件对象
     * @param {String} warehouseType - 仓库类型
     * @param {Number} rowIndex - 当前行索引
     */
    handlePaste(event, warehouseType, rowIndex) {
      event.preventDefault()

      // 只允许在第一行的第一个单元格（SKU列）粘贴
      if (rowIndex !== 0) {
        this.$message.warning('只能在第一行的SKU列粘贴数据')
        return
      }

      // 获取剪贴板数据
      const clipboardData = event.clipboardData || window.clipboardData
      const pastedData = clipboardData.getData('text')

      if (!pastedData) {
        return
      }

      // 解析粘贴的数据
      const rows = this.parsePastedData(pastedData)

      if (rows.length === 0) {
        this.$message.warning('粘贴的数据格式不正确')
        return
      }

      // 创建新的数据数组（从第一行开始填充）
      const newData = rows.map(row => ({
        sku: row[0] || '',
        productName: row[1] || '',
        initialInventory: this.parseNumber(row[2]),
        deliveryList: this.parseNumber(row[3]),
        purchaseList: this.parseNumber(row[4]),
        other: row[5] || ''
      }))

      // 根据仓库类型替换对应的数据
      switch (warehouseType) {
        case 'china':
          this.chinaWarehouseData = newData
          break
        case 'usEast':
          this.usEastWarehouseData = newData
          break
        case 'usWest':
          this.usWestWarehouseData = newData
          break
      }

      this.$message.success('数据粘贴成功')
    },

    /**
     * 一键清空仓库数据
     */
    handleClearWarehouse(warehouseType) {
      this.$confirm('确定要清空当前分组的所有数据吗？', '提示', {
        type: 'warning'
      }).then(() => {
        switch (warehouseType) {
          case 'china':
            this.chinaWarehouseData = this.createEmptyRows(1)
            break
          case 'usEast':
            this.usEastWarehouseData = this.createEmptyRows(1)
            break
          case 'usWest':
            this.usWestWarehouseData = this.createEmptyRows(1)
            break
        }
        this.$message.success('清空成功')
      }).catch(() => {})
    },

    /**
     * 解析粘贴的数据
     */
    parsePastedData(data) {
      const rows = []
      const lines = data.split('\n')

      lines.forEach(line => {
        if (line.trim()) {
          // 按制表符或多个空格分割
          const columns = line.split(/\t/)
          if (columns.length > 0) {
            rows.push(columns)
          }
        }
      })

      return rows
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
      const hasData = this.chinaWarehouseData.some(item => item.sku) ||
                      this.usEastWarehouseData.some(item => item.sku) ||
                      this.usWestWarehouseData.some(item => item.sku)
      if (!hasData) {
        this.$message.warning('请至少填写一个仓库的库存数据')
        return
      }

      try {
        // 构建财务仓库库存列表
        const financialWarehouseInventoryCreateCommands = []

        // 处理中国仓
        if (this.chinaWarehouseData.some(item => item.sku)) {
          financialWarehouseInventoryCreateCommands.push(
            this.buildWarehouseData('default', this.chinaWarehouseData)
          )
        }

        // 处理美东仓
        if (this.usEastWarehouseData.some(item => item.sku)) {
          financialWarehouseInventoryCreateCommands.push(
            this.buildWarehouseData('usEast', this.usEastWarehouseData)
          )
        }

        // 处理美西仓
        if (this.usWestWarehouseData.some(item => item.sku)) {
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
          this.handleClose()
          this.$emit('success')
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
          .filter(item => item.sku)
          .map(item => {
            // 计算期末库存 = 期初库存 + 采购 + 其他 - 发货消耗
            const initialInventory = this.parseNumber(item.initialInventory)
            const purchase = this.parseNumber(item.purchaseList)
            const other = this.parseNumber(item.other)
            const shipmentConsumption = this.parseNumber(item.deliveryList)
            const endingInventory = initialInventory + purchase + this.parseNumber(other) - shipmentConsumption

            return {
              systemSku: item.sku,
              systemProductName: item.productName || '',
              initialInventory,
              shipmentConsumption,
              purchase,
              other: this.parseNumber(item.other),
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

.warehouse-section {
  margin-bottom: 30px;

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

  .paste-tip {
    font-size: 12px;
    color: #909399;
    margin-top: 5px;
    padding-left: 10px;
  }
}

.dialog-footer {
  text-align: right;
}

::v-deep .el-input-number .el-input__inner {
  text-align: left;
}
</style>
