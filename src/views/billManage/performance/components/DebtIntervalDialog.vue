<template>
  <el-dialog
    title="欠款区间设置"
    :visible.sync="dialogVisible"
    width="600px"
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <el-form :model="form" :rules="rules" ref="form" label-width="100px">
      <el-form-item label="欠款工作日:" prop="debtWorkingDays">
        <el-input
          v-model.number="form.debtWorkingDays"
          type="number"
          style="width: 100px"
          :min="1"
        />
        <span style="margin-left: 8px">天</span>
      </el-form-item>

      <el-form-item label="欠款区间:" prop="cusDebtRangeCommands">
        <el-table
          :data="form.cusDebtRangeCommands"
          border
          style="width: 100%"
          size="small"
        >
          <el-table-column
            prop="startValue"
            label="起始值"
            align="center"
          >
            <template slot-scope="scope">
              <el-input
                v-model.number="scope.row.startValue"
                type="number"
                size="small"
                :disabled="scope.$index === 0"
                @blur="validateInterval(scope.$index)"
              />
            </template>
          </el-table-column>

          <el-table-column
            prop="endValue"
            label="结束值"

            align="center"
          >
            <template slot-scope="scope">
              <el-input
                v-model.number="scope.row.endValue"
                type="number"
                size="small"
                :placeholder="scope.$index === form.cusDebtRangeCommands.length - 1 ? '无限大' : ''"
                @blur="validateInterval(scope.$index)"
              />
            </template>
          </el-table-column>

          <el-table-column
            label="操作"
            align="center"
          >
            <template slot-scope="scope">
              <el-button
                v-if="scope.$index === form.cusDebtRangeCommands.length - 1"
                type="text"
                size="small"
                @click="addInterval"
              >
                添加
              </el-button>
              <el-button
                v-if="scope.$index > 0"
                type="text"
                size="small"
                style="color: #f56c6c"
                @click="deleteInterval(scope.$index)"
              >
                删除
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-form-item>
    </el-form>

    <div slot="footer" class="dialog-footer">
      <el-button @click="handleCancel">取消</el-button>
      <el-button type="primary" @click="handleConfirm">确定</el-button>
    </div>
  </el-dialog>
</template>

<script>
import { debtReminderDetail, debtReminderSet } from "@/api/billManage/performance";
export default {
  name: 'DebtIntervalDialog',
  props: {
    visible: {
      type: Boolean,
      default: false
    },
  },
  data() {
    return {
      initialData: [],
      dialogVisible: false,
      form: {
        debtWorkingDays: 5,
        cusDebtRangeCommands: []
      },
      rules: {
        debtWorkingDays: [
          { required: true, message: '请输入欠款工作日', trigger: 'blur' },
          { type: 'number', min: 1, message: '工作日必须大于0', trigger: 'blur' }
        ]
      }
    }
  },
  watch: {
    visible: {
      handler(val) {
        this.dialogVisible = val
        if (val) {
          this.getDebtReminderDetail();
        }
      },
      immediate: true
    }
  },
  methods: {
    // 获取欠款提醒详情
    getDebtReminderDetail() {
      debtReminderDetail().then(res=>{
        res.data.cusDebtRangeCommands = res.data.cusDebtRangeDTOS || [];
        Object.assign(this.form,res.data);
      })
    },

    initForm() {
      this.form = {
        debtWorkingDays: this.initialData.debtWorkingDays || 5,
        cusDebtRangeCommands: JSON.parse(JSON.stringify(this.initialData.cusDebtRangeCommands || [
          { startValue: 0, endValue: 1000 },
          { startValue: 1001, endValue: 5000 },
          { startValue: 5001, endValue: 20000 },
          { startValue: 20000, endValue: null }
        ]))
      }
    },

    validateInterval(index) {
      const cusDebtRangeCommands = this.form.cusDebtRangeCommands
      const current = cusDebtRangeCommands[index]

      // 验证当前区间的结束值必须大于起始值
      if (current.endValue !== null && current.endValue !== '' && current.startValue >= current.endValue) {
        this.$message.error('结束值必须大于起始值')
        return false
      }

      // 验证后一个区间的起始值必须大于前一个区间的结束值
      if (index < cusDebtRangeCommands.length - 1) {
        const next = cusDebtRangeCommands[index + 1]
        if (current.endValue !== null && current.endValue !== '') {
          next.startValue = current.endValue + 0.01
        }
      }

      // 验证前一个区间的结束值必须小于当前区间的起始值
      if (index > 0) {
        const prev = cusDebtRangeCommands[index - 1]
        if (prev.endValue !== null && prev.endValue !== '' && prev.endValue >= current.startValue) {
          this.$message.error('起始值必须大于前一个区间的结束值')
          return false
        }
      }

      return true
    },

    addInterval() {
      const lastInterval = this.form.cusDebtRangeCommands[this.form.cusDebtRangeCommands.length - 1]
      let newStartValue = 0

      if (lastInterval.endValue !== null && lastInterval.endValue !== '') {
        newStartValue = lastInterval.endValue + 0.01
      } else {
        this.$message.error('请先设置上一个区间的结束值')
        return
      }

      this.form.cusDebtRangeCommands.push({
        startValue: newStartValue,
        endValue: null
      })
    },

    deleteInterval(index) {
      if (index === 0) {
        this.$message.error('第一个区间不可删除')
        return
      }

      this.form.cusDebtRangeCommands.splice(index, 1)

      // 重新验证区间
      this.form.cusDebtRangeCommands.forEach((_, i) => {
        this.validateInterval(i)
      })
    },

    validateAllIntervals() {
      for (let i = 0; i < this.form.cusDebtRangeCommands.length; i++) {
        const interval = this.form.cusDebtRangeCommands[i]

        // 第一个区间起始值必须为0
        if (i === 0 && interval.startValue !== 0) {
          this.$message.error('第一个区间起始值必须为0')
          return false
        }

        // 每个区间的结束值必须大于起始值（除了最后一个可以为空）
        if (interval.endValue !== null && interval.endValue !== '' && interval.startValue >= interval.endValue) {
          this.$message.error(`第${i + 1}个区间的结束值必须大于起始值`)
          return false
        }

        // 后一个区间的起始值必须大于前一个区间的结束值
        if (i > 0) {
          const prevInterval = this.form.cusDebtRangeCommands[i - 1]
          if (prevInterval.endValue !== null && prevInterval.endValue !== '' && interval.startValue <= prevInterval.endValue) {
            this.$message.error(`第${i + 1}个区间的起始值必须大于前一个区间的结束值`)
            return false
          }
        }
      }

      return true
    },

    handleConfirm() {
      this.$refs.form.validate((valid) => {
        if (valid && this.validateAllIntervals()) {
          debtReminderSet(this.form).then(res => {
            this.$message.success('设置成功');
            this.handleClose()
          })

        }
      })
    },

    handleCancel() {
      this.handleClose()
    },

    handleClose() {
      this.$emit('update:visible', false)
      this.$emit('close')
    }
  }
}
</script>

<style scoped>
.dialog-footer {
  text-align: right;
}

.el-table .el-input {
  width: 100%;
}

.el-table .el-input__inner {
  text-align: center;
}
</style>
