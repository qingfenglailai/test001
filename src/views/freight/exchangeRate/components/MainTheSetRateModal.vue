<!--维护结算汇率弹框组件-->
<template>
  <el-dialog
    :title="title"
    :visible.sync="open"
    width="1000px"
    append-to-body
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <div class="header-info">
      币种: {{ currencyText }}
    </div>

    <el-table
      :data="tableData"
      style="width: 100%"
      border
      max-height="550"
      v-loading="tableLoading"
    >
      <!-- 日期范围 -->
      <el-table-column label="日期范围" min-width="320">
        <template slot-scope="{row, $index}">
          <div class="date-range-container">
            <!-- 开始时间 -->
            <div class="date-item">
              <span v-if="$index === tableData.length - 1">开始</span>
              <span v-else>{{ row.startTime }}</span>
            </div>
            <span class="separator">~~</span>
            <!-- 结束时间 -->
            <div class="date-item">
              <!--:disabled="isRowLocked(row)"-->
              <el-date-picker
                v-model="row.endTime"
                type="date"
                value-format="yyyy-MM-dd"
                placeholder=" "
                size="small"
                style="width: 160px"
                :disabled="isRowLocked(row)"
                :picker-options="getPickerOptions(row, $index)"
                @focus="handleDateFocus(row)"
                @change="handleEndDateChange(row, $index)"
                @blur="handleInputBlur(row, $index)"
              />
            </div>
          </div>
        </template>
      </el-table-column>

      <!-- 结算汇率 -->
    <!---@blur="handleRateBlur(row, $index)  :disabled="isRowLocked(row)""--->>
      <el-table-column label="结算汇率" min-width="180">
        <template slot-scope="{row, $index}">
          <el-input-number
            v-model="row.settleRate"
            placeholder="请输入"
            size="small"
            :min="0"
            :precision="4"
            style="width: 100%;"
            :disabled="isRowLocked(row)"
           controls-position="right"
          />
        </template>
      </el-table-column>

      <!-- 操作信息 -->
      <el-table-column label="操作信息" min-width="200" align="center">
        <template slot-scope="{row}">
          <div v-if="row.operator" class="operator-info">
            <div>{{ row.operator }}</div>
            <div class="time">{{ row.gmtModified }}</div>
          </div>
        </template>
      </el-table-column>

      <!-- 操作 -->
      <el-table-column label="操作" width="100" align="center">
        <template slot-scope="{row, $index}">
          <el-button
            v-if="canDelete(row, $index)"
            type="text"
            class="delete-btn"
            @click="handleDelete(row,$index)"
          >删除</el-button>
          <span v-else>-</span>
        </template>
      </el-table-column>
    </el-table>
    <pagination :total="total" :page.sync="queryParams.page"
                :limit.sync="queryParams.size"
                size="small"
                :layout="'total, prev, pager, next'"
                @pagination="paginationChange" :page-sizes="[50,100,200]"/>
    <div slot="footer" class="dialog-footer">
      <el-button @click="handleClose">取 消</el-button>
      <el-button type="primary" @click="submitForm" :loading="loading">确 认</el-button>
    </div>
  </el-dialog>
</template>

<script>
import dayjs from 'dayjs';
import { mapGetters } from 'vuex';
import {
  settleExchangeRateList,
  settleExchangeRateDelete,
  settleExchangeRateAddOrUpdate
} from "@/api/freight/exchangeRate";
export default {
  name: "MainTheSetRateModal",
  computed: {
    ...mapGetters(['name']),
    currencyText() {
      if (!this.currentCurrency) return '';
      return `${this.currentCurrency.currencyCode}->${this.currentCurrency.targetCode}`;
    }
  },
  data() {
    return {
      tableLoading: false,
      title: '维护结算汇率',
      open: false,
      loading: false,
      currentCurrency: null,
      tableData: [],
      total: 0,
      queryParams:{
        size: 50,
        current: 1,
        exchangeRateId: ''
      }
      // 模拟数据，实际应从API获取
      // 假设数据结构: { startTime, endTime, settleRate, operator, gmtModified, id }
    };
  },
  methods: {
    init(row) {
      this.currentCurrency = row;
      this.queryParams.current = 1;
      this.open = true;
      this.loadData();
    },

    loadData() {
      // TODO: 调用API获取该币种的结算汇率历史列表
      if(!this.currentCurrency || (this.currentCurrency && !this.currentCurrency.id)){
        return
      }
      this.queryParams.exchangeRateId = this.currentCurrency.id;
      this.tableLoading = true;
      settleExchangeRateList(this.queryParams).then(res=>{
        this.tableLoading = false;
        const result = res.data;
        this.tableData = result.records || [];
        this.total = Number(result.total) || 0;
        this.tableData.forEach(row => {
          if(row.startTime){
            row.startTime = this.parseTime(row.startTime, "{y}-{m}-{d}")
          }
          if(row.endTime){
            row.endTime = this.parseTime(row.endTime, "{y}-{m}-{d}")
          }
        });

        // 如果没有数据，初始化一行
        if (this.tableData.length === 0) {
          this.tableData.push({
            startTime: dayjs().format('YYYY-MM-DD'), // 底部显示"开始"
            endTime: '',
            settleRate: '',
            operator: '',
            gmtModified: ''
          });
        }
        // 有数据的话 在第一行插入一行 开始日期是第一条加一天
        if (this.tableData.length > 0) {
          const firstRow = this.tableData[0];
          if(firstRow.id){
            const nextStartDate = dayjs(firstRow.endTime).add(1, 'day').format('YYYY-MM-DD');
            this.tableData.unshift({
              startTime: nextStartDate,
              endTime: '',
              settleRate: '',
              operator: '',
              gmtModified: ''
            });
          }

        }
      }).catch(err=>{
        this.tableLoading = false;
      })
    },

    // 判断行是否锁定
    isRowLocked(row) {
      if (!row.endTime) return false; // 结束时间为空（当前区间），可编辑

      const threeMonthsAgo = dayjs().subtract(3, 'month').startOf('day');
      const endTime = dayjs(row.endTime).startOf('day');

      // 结束时间 < 三个月前（精确到日）-> 锁定
      if (endTime.isBefore(threeMonthsAgo)) {
        return true;
      }

      // 3个月内的行可编辑
      return false;
    },

    // 判断是否可删除
    canDelete(row, index) {
      // 仅允许同时满足：
      // 1. 属于近3个月数据（未锁定）
      // 2. 是列表最近一行（最上面一行）

      if (index !== 0) return false; // 必须是第一行
      if (this.isRowLocked(row)) return false; // 必须未锁定

      return true;
    },

    // 获取日期选择器选项，限制只能选择合理的时间
    getPickerOptions(row, index) {
      return {
        disabledDate: (time) => {
          // 最后一行显示"开始"，不做限制
          if (index === this.tableData.length - 1) {
            return false;
          }

          const checkDay = new Date(time.getFullYear(), time.getMonth(), time.getDate());

          // 1. 禁用早于当前时间往前三个月的日期
          const now = new Date();
          const threeMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 3, now.getDate());
          if (checkDay.getTime() < threeMonthsAgo.getTime()) {
            return true;
          }

          // 2. 禁用不晚于当前行开始时间的日期（结束时间必须严格在开始时间之后）
          if (row.startTime && row.startTime !== '开始') {
            const s = new Date(row.startTime);
            const startDay = new Date(s.getFullYear(), s.getMonth(), s.getDate());
            if (checkDay.getTime() <= startDay.getTime()) {
              return true;
            }
          }

          return false;
        }
      };
    },

    handleDateFocus(row) {
      // 记录原始值，用于回滚
      row.originalEndDate = row.endTime;
    },

    handleEndDateChange(row, index) {
      // 当结束时间改变时
      // 1. 如果有上一行（更新的行），需要更新上一行的开始时间
      if (index > 0) {
        const prevRow = this.tableData[index - 1];
        // 实际上我们是倒序，index-1 是"更晚"的时间段（上面一行）
        // 上一行的开始时间 = 当前行结束时间 + 1天
        if (row.endTime) {
           const nextStartDate = dayjs(row.endTime).add(1, 'day').format('YYYY-MM-DD');

           // 校验冲突：如果上一行有结束时间，且新的开始时间 > 结束时间
           if (prevRow.endTime) {
             if (dayjs(nextStartDate).isAfter(dayjs(prevRow.endTime))) {
               this.$message.error(`第 ${index} 行时间修改有误，请重新修改`);
               // 回滚
               this.$nextTick(() => {
                 row.endTime = row.originalEndDate;
               });
               return;
             }
           }

           this.$set(prevRow, 'startTime', nextStartDate);
        }
      }

      // 2. 自动插入逻辑检查
      this.checkAndInsertNextRow(index);
    },

    handleRateBlur(row, index) {
      // 格式化汇率
      if (row.settleRate) {
        let val = parseFloat(row.settleRate);
        if (isNaN(val)) {
          row.settleRate = '';
        } else {
          // 保留4位小数
          row.settleRate = val.toFixed(4);
          if (val <= 0) {
            this.$message.error('结算汇率必须大于0');
            row.settleRate = '';
          }
        }
      }

      // 自动插入逻辑检查
      this.handleInputBlur(row, index);
    },

    handleInputBlur(row, index) {
      // 失去焦点时判断下一行是否存在,不存在自动插入一行
      // "下一行" 指的是时间轴的下一段，即表格的上一行（index-1），或者如果当前是index 0，则插入新行到 index -1 (unshift)

      // 只有在操作第一行（最新行）时才可能需要插入更新的行
      if (index === 0) {
        this.checkAndInsertNextRow(index);
      }
    },

    checkAndInsertNextRow(index) {
      const currentRow = this.tableData[index];

      // 判断是否存在下一行（即时间轴上更新的一行，在表格中是上一行 index-1）
      // 因为表格是倒序排列，index=0 是最新的行，没有"下一行"
      const hasNextRow = index > 0;

      // 1. 插入逻辑：
      // 只有当前修改的结束日期所在行 下一行不存在 (即它是第一行 index=0)
      // 且填写了结束时间 -> 插入新行
      if (!hasNextRow && currentRow.endTime) {
        const newStartDate = dayjs(currentRow.endTime).add(1, 'day').format('YYYY-MM-DD');
        const newRow = {
          startTime: newStartDate,
          endTime: '',
          settleRate: '',
          operator: '',
          gmtModified: dayjs().format('YYYY-MM-DD HH:mm:ss'),
          isNew: true
        };
        this.tableData.unshift(newRow);
      }

      // 2. 删除逻辑：
      // 如果当前行存在下一行 (即它是第二行 index=1)
      // 且清空了结束时间 -> 删除它的下一行 (即第一行 index=0)
      // 只有当第一行是未保存的新行时才删除，防止误删历史数据
      else if (hasNextRow && !currentRow.endTime) {
         if (index === 1 && this.tableData[0].isNew) {
            this.tableData.shift();
         }
      }
    },

    handleDelete(row, index) {
      this.$confirm('确认删除该条记录吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        if(!row.id){
          this.tableData.splice(index, 1);
          this.$message.success('删除成功');
        }
        if(row.id){
          settleExchangeRateDelete(row.id).then(res=>{
            this.tableData.splice(index, 1);
            this.$message.success('删除成功');
          }).catch(err=>{

          })
        }
      }).catch(err=>{
        this.$message.info('取消操作');
      });
    },

    handleClose() {
      this.open = false;
      this.tableData = [];
    },

    async submitForm() {
      // 验证
      for (let i = 0; i < this.tableData.length; i++) {
        const row = this.tableData[i];
        if(i > 0){
          // 必填验证
          // 只有当行有内容时才验证完整性？或者所有行都必须完整？
          // 通常最后一行（开始行）和中间行必须完整。第一行如果是开放的（无结束时间），也必须有汇率。

          if (!row.settleRate) {
            this.$message.error(`第 ${i + 1} 行结算汇率不能为空`);
            return;
          }

          if (parseFloat(row.settleRate) <= 0) {
            this.$message.error(`第 ${i + 1} 行结算汇率必须大于0`);
            return;
          }
        }

        // 除了第一行，其他行必须有结束时间
        if (i > 0 && !row.endTime) {
           this.$message.error(`第 ${i + 1} 行必须有结束时间`);
           return;
        }
      }

      // 提交前先筛除 行中结算汇率为空的 或结束时间为空
      const validData = this.tableData.filter(row => row.settleRate && row.endTime);


      this.loading = true;
      try {
        // TODO: 提交数据到后端
        const dataParams = {
          id: this.currentCurrency.id,
          dataList: validData
        }
       const result =  await settleExchangeRateAddOrUpdate(dataParams);
        if(result.success){
          this.$message.success('保存成功');
          this.open = false;
          this.$emit('refresh');
        }
      } catch (error) {
        console.error(error);
      } finally {
        this.loading = false;
      }
    },

    paginationChange(val){
      console.log(val);
      this.queryParams.current = val.page;
      this.loadData();
    }

  }
};
</script>

<style scoped lang="scss">
.header-info {
  margin-bottom: 15px;
  font-weight: bold;
  font-size: 16px;
}

.date-range-container {
  display: flex;
  align-items: center;

  .date-item {
    flex: 1;
    display: flex;
    justify-content: center;
  }

  .separator {
    margin: 0 10px;
    color: #666;
  }
}

.operator-info {
  font-size: 12px;
  .time {
    color: #999;
    margin-top: 4px;
  }
}

.delete-btn {
  color: #F56C6C;
  &:hover {
    color: #f78989;
  }
}
</style>
