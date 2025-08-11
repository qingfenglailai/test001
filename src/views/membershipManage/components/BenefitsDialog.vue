<template>
  <el-dialog
    title="会员权益概览123"
    :visible.sync="dialogVisible"
    width="90%"
    destroy-on-close
    :before-close="handleClose"
    class="benefits-dialog"
  >
    <div class="benefits-container">
      <el-table :data="levels" border style="width: 100%">
        <!-- 会员等级列 -->
        <el-table-column prop="levelName" label="会员等级"  fixed="left">
          <template slot-scope="scope">
            <div class="level-info">
              <div class="level-code">{{ scope.row.levelCode }}</div>
              <div class="level-names">
                <div class="level-name-cn" style="margin-right: 8px;">{{ scope.row.levelNameCn }}</div>
                <div class="level-name-en">{{ scope.row.levelName }}</div>
              </div>
            </div>
          </template>
        </el-table-column>

        <!-- 权益列 -->
        <el-table-column
          v-for="benefit in benefitColumns"
          :key="benefit.key"
          :label="benefit.label"
          align="center"
        >
          <template slot-scope="scope">
            <div class="benefit-cell">
              <i v-if="hasBenefit(scope.row, benefit.key)" class="el-icon-check check-icon"></i>
              <i v-else class="el-icon-close close-icon"></i>
            </div>
          </template>
        </el-table-column>
      </el-table>
    </div>
  </el-dialog>
</template>

<script>
export default {
  name: 'BenefitsDialog',
  props: {
    visible: {
      type: Boolean,
      default: false
    },
    levels: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      // 权益列配置
      benefitColumns: [
        { key: '特权', label: '特权', width: 100 },
        { key: '返点比例', label: '返点比例', width: 100 },
        { key: '订单优先出库', label: '订单优先出库', width: 120 },
        { key: '订单周末出库', label: '订单周末出库', width: 120 },
        { key: '周末回复', label: '周末回复', width: 100 },
        { key: '美国海外仓退货折扣', label: '美国海外仓退货折扣', width: 160 },
        { key: '仓储费折扣', label: '仓储费折扣', width: 120 },
        { key: '延长售后时长', label: '延长售后时长', width: 120 },
        { key: '优化供应商', label: '优化供应商', width: 120 },
        { key: '自定义权益', label: '自定义权益', width: 120 }
      ]
    }
  },
  computed: {
    dialogVisible: {
      get() {
        return this.visible
      },
      set(val) {
        this.$emit('update:visible', val)
      }
    }
  },
  methods: {
    handleClose() {
      this.dialogVisible = false
    },
    hasBenefit(row, benefitKey) {
      return row.benefits && row.benefits.includes(benefitKey)
    }
  }
}
</script>

<style scoped lang="scss">
.benefits-dialog {
  .el-dialog__body {
    padding: 20px;
  }
}

.benefits-container {
  max-height: 70vh;
  overflow-y: auto;
}

.level-info {
  display: flex;
  align-items: center;
  gap: 8px;
}

.level-code {
  font-weight: bold;
  color: #409EFF;
  min-width: 35px;
}

.level-names {
  display: flex;
  gap: 2px;
}

.level-name-cn {
  color: #333;
  font-weight: 500;
  font-size: 14px;
}

.level-name-en {
  color: #666;
  font-size: 12px;
}

.benefit-cell {
  text-align: center;
}

.check-icon {
  color: #67C23A;
  font-size: 16px;
  font-weight: bold;
}

.close-icon {
  color: #F56C6C;
  font-size: 16px;
  font-weight: bold;
}

/* 表格样式 */
.el-table {
  .el-table__header th {
    background-color: #fafafa;
    color: #333;
    font-weight: bold;
    text-align: center;
  }

  .el-table__body td {
    text-align: center;
    vertical-align: middle;
  }
}
</style>
