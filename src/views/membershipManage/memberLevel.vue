<!--会员等级-->
<template>
  <div class="app-container membership-levels">
    <div class="table-container">
      <!-- 编辑按钮移到表格上方 -->
      <div class="table-header-actions">
        <el-button
          v-if="!isEditing"
          v-hasPermi="['member:manage:edit']"
          @click="startEdit"
          type="primary"
          size="small"
        >
          编辑
        </el-button>
        <div v-if="isEditing" class="edit-actions">
          <el-button @click="cancelEdit" size="small">取消</el-button>
          <el-button @click="saveEdit" type="primary" size="small">保存</el-button>
        </div>
      </div>

      <el-table :data="tableData"
                max-height="650px"
                style="width: 100%" v-loading="isLoading">
        <el-table-column prop="levelEnName" label="等级名称" >
          <template slot-scope="scope">
            <div class="level-cell">
              <span class="level-code">{{ scope.row.levelCode }}</span>
              <div class="level-names">
                <el-input
                  v-if="isEditing"
                  v-model="scope.row.levelZhName"
                  size="mini"
                  class="level-name-input"
                  placeholder="中文名称"
                />
                <span v-else class="level-name-cn">{{ scope.row.levelZhName }}</span>

                <el-input
                  v-if="isEditing"
                  v-model="scope.row.levelEnName"
                  size="mini"
                  class="level-name-input"
                  placeholder="英文名称"
                />
                <span v-else class="level-name-en">{{ scope.row.levelEnName }}</span>
              </div>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="升级条件" >
          <template slot-scope="scope">
            <div v-if="scope.row.levelCode.startsWith('LVX')" class="custom-condition">
            <!--自定义的升级条件-->
              <span>月消费金额</span>
              <el-input
                v-if="isEditing"
                v-model.number="scope.row.monthAmountMax"
                size="mini"
                style="width: 130px; margin: 0 5px;"
                type="number"
                step="0.1"
              />
              <span v-else>{{ scope.row.monthAmountMax || 0 }}</span>
              <span>w美元</span>
            </div>
            <div v-else class="upgrade-condition">
              <span>月消费金额</span>
              <el-input
                v-if="isEditing && scope.row.levelCode !== 'LV0'"
                v-model.number="scope.row.monthAmountMin"
                @blur="validateAmount(scope.$index)"
                @input="onAmountInput(scope.$index, $event)"
                size="mini"
                style="width: 130px; margin: 0 5px;"
                type="number"
                step="0.1"
              />
              <span v-else-if="scope.row.levelCode === 'LV0'">小于 {{ scope.row.monthAmountMax }} </span>
              <span v-else>{{ scope.row.monthAmountMin }}</span>
              <span>w美元</span>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="等级权益" >
          <template slot-scope="scope">
            <!-- 非编辑状态：显示权益数量，鼠标悬停显示权益名称 -->
            <div v-if="!isEditing " class="benefits-display">
              <el-tooltip
                v-if="scope.row.selectedBenefits && scope.row.selectedBenefits.length > 0"
                placement="top"
                effect="light"
                popper-class="tooltipbox"
              >
                <template #content>
                  <ul class="tooltipbox-ul">
                    <li v-for="(item, index) in scope.row.selectedBenefits" :key="index">{{ item.benefitName }}</li>
                  </ul>
                </template>
                <span class="benefits-text">已选择 <span class="title-colors">{{ scope.row.selectedBenefits.length }}</span> 权益</span>
              </el-tooltip>
              <span v-else class="benefits-text">未选择权益</span>
            </div>
            <!-- 编辑状态：根据是否有权益显示不同按钮 -->
            <div v-else class="benefits-edit">
                <span class="benefits-text">
                  {{ scope.row.selectedBenefits && scope.row.selectedBenefits.length > 0 ?
                  `已选择${scope.row.selectedBenefits.length}权益` : '未选择权益' }}
                </span>
              <el-button
                type="text"
                size="mini"
                style="color: #409EFF; margin-left: 5px;"
                @click="openBenefitsSelector(scope.row, scope.$index)"
              >
                {{ scope.row.selectedBenefits && scope.row.selectedBenefits.length > 0 ? '修改' : '请选择权益' }}
              </el-button>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="返点比例 (%)" >
          <template slot-scope="scope">
            <span >{{ scope.row.rebateRate || '--' }}</span>
          </template>
        </el-table-column>

        <el-table-column label="适用客户" width="450">
          <template slot-scope="scope">
            <div v-if="isEditing && scope.row.levelCode.startsWith('LVX')" class="grepbox-max">
              <el-radio-group v-model="scope.row.applyCustomerType" size="mini" class="rediobox">
                <el-radio :label="0">除LVX外所有客户</el-radio>
                <el-radio :label="1">指定客户</el-radio>
              </el-radio-group>
              <div v-if="scope.row.applyCustomerType === 1" style="margin-left: 10px;">
                <span style="margin-right: 10px;">已选
                  <span class="title-colors">{{ scope.row.selectedCustomerIds.length }}</span>个客户</span>
                <el-button type="text"
                           @click="openCustomerSelector(scope.row, scope.$index)">修改</el-button>
              </div>
            </div>
            <div v-else-if="scope.row.levelCode.startsWith('LVX') && scope.row.applyCustomerType === 1" >
              <el-tooltip
                v-if="scope.row.selectedCustomerIds && scope.row.selectedCustomerIds.length > 0"
                placement="top"
                effect="light"
                popper-class="tooltipbox"
              >
                <template #content>
                  <ul class="tooltipbox-ul">
                    <li v-for="(item, index) in scope.row.selectedCustomerIds" :key="index">{{ getDictLabel(item, cusListData, 'id', 'cusCode') }}</li>
                  </ul>
                </template>
                <span style="margin-right: 10px;">已选
                  <span class="title-colors">{{ scope.row.selectedCustomerIds.length }}</span>个客户</span>
              </el-tooltip>

            </div>
            <div v-else>
              <span>除LVX外所有客户</span>
            </div>
          </template>
        </el-table-column>
      </el-table>

      <!-- 自定义等级操作按钮（编辑状态下显示在表格左下角） -->
      <div v-if="isEditing" class="custom-level-actions">
        <el-button
          @click="addCustomLevel"
          type="text"
          style="color: #F56C6C;"
        >
          + 添加自定义等级
        </el-button>
        <el-button
          v-if="canDeleteCustomLevel"
          @click="deleteCustomLevel"
          type="text"
          style="color: #F56C6C; margin-left: 20px;"
        >
          - 删除自定义等级
        </el-button>
      </div>
    </div>



    <!-- 权益概览弹框 -->
    <BenefitsDialog
      :visible.sync="showBenefitsDialog"
      :levels="tableData"
    />

    <!-- 权益选择弹框 -->
    <BenefitsSelector
      :visible.sync="showBenefitsSelector"
      :selected-benefits="currentEditingBenefits"
      @confirm="onBenefitsSelected"
    />
    <!--客户选择 -->
    <Customerselector
      :visible.sync="showCustomerSelector"
      :selected-customers="currentSelectedCustomers"
      @confirm="onCustomersSelected"
    >
    </Customerselector>
  </div>
</template>

<script>
import BenefitsDialog from '@/views/membershipManage/components/BenefitsDialog.vue'
import BenefitsSelector from '@/views/membershipManage/components/BenefitsSelector.vue'
import Customerselector
  from "@/views/membershipManage/components/Customerselector.vue";

import { memberLevelPage, memberLevelDelete, addOrUpdate,memberLevelBindCustomer,memberLevelSelectedBenefit } from '@/api/memberLevelManage/memberLevel'
import {
  listMerchantApi
} from "@/api/pub/pubApi";
export default {
  name: "memberLevel",
  components: {
    BenefitsDialog,
    BenefitsSelector,
    Customerselector
  },
  data() {
    return {
      isLoading: false,
      isEditing: false, // 是否开启编辑
      showBenefitsDialog: false, // 是否显示权益概览弹框
      showBenefitsSelector: false, // 是否显示权益选择弹框
      showCustomerSelector: false, // 是否显示客户选择弹框
      currentEditingRow: null,
      currentEditingIndex: -1,
      currentEditingBenefits: [],
      originalData: [],
      tableData: [],
      cusListData: [], // 客户列表
      currentSelectedCustomers: [], // 当前选中的客户
      queryParams: {
        current: 1,
        size: 999
      },
      totals: 0
    }
  },
  computed: {
    // 获取当前最大的自定义等级编号
    maxCustomLevelNumber() {
      const customLevels = this.tableData.filter(item => item.levelCode.startsWith('LVX'))
      if (customLevels.length === 0) return 0
      return Math.max(...customLevels.map(item => parseInt(item.levelCode.replace('LVX', ''))))
    },
    // 是否可以添加自定义等级
    canAddCustomLevel() {
      return this.maxCustomLevelNumber < 100 // 最多允许10个自定义等级
    },
    // 是否可以删除自定义等级
    canDeleteCustomLevel() {
      return this.maxCustomLevelNumber > 0
    }
  },
  mounted() {
    this.getCustomerList();
    this.getList();
  },
  methods: {
    // 获取列表
    getList() {
      this.isLoading = true;
      memberLevelPage(this.queryParams).then(res=>{
        this.isLoading= false;
        this.tableData = res.data.records;
        this.totals = Number(res.data.total);
      }).catch(err=>{
        this.isLoading= false;
        const sss = {
          levelCode: `LVX${1}`,
          levelZhName: `尊享${1}`,
          levelEnName: `Enjoy${1}`,
          monthAmountMax: 0,
          rebateRate: 0,
          applyCustomerType: 0,
          selectedBenefits: [],
          selectedCustomerIds: []
        };
        this.tableData = [sss];
      })
    },
// 获取客户list
    getCustomerList() {
      listMerchantApi().then(res=>{
        this.cusListData = res.data;
      })
    },
    startEdit() {
      this.isEditing = true
      // 备份原始数据
      this.originalData = JSON.parse(JSON.stringify(this.tableData))
    },

    cancelEdit() {
      this.isEditing = false
      // 恢复原始数据
      // this.tableData = JSON.parse(JSON.stringify(this.originalData))
      memberLevelPage(this.queryParams).then(res=>{
        this.tableData = res.data.records;
      })
    },

    saveEdit() {
      this.isEditing = true;
        // 处理 权益和 用户ids 参数
        this.tableData.forEach(item=>{
          item.benefitIds = item.selectedBenefits.map(benefit=>benefit.id);
          item.customerIds = item.selectedCustomerIds;
          // 如果适用客户 applyCustomerType = 0 时，customerIds = []
          if(item.applyCustomerType === 0){
            item.customerIds = [];
            item.selectedCustomerIds = [];
          }
        });
        addOrUpdate({
          memberLevelCommands:this.tableData
        }).then(res=>{
          this.isEditing = false;
          this.$message.success('保存成功');
          this.getList();
        }).catch(err=>{
          this.isEditing = false;
          this.$message.error('保存失败');
          this.getList();
        })


    },

    // 添加自定义等级
    addCustomLevel() {
      const nextNumber = this.maxCustomLevelNumber + 1
      const newLevel = {
        levelCode: `LVX${nextNumber}`,
        levelZhName: `尊享${nextNumber}`,
        levelEnName: `Enjoy${nextNumber}`,
        monthAmountMax: 0,
        rebateRate: 0,
        applyCustomerType: 0,
        selectedBenefits: [],
        selectedCustomerIds: []
      }
      this.tableData.push(newLevel);
    },

    // 删除自定义等级（只能删除最后一个）
    deleteCustomLevel() {
      const creatForm  =  this.tableData[this.tableData.length-1];
      this.$confirm(`此操作将永久删除 ${creatForm.levelCode} 该等级, 是否继续?`, '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        if(!creatForm.id){
          const idIndex = this.tableData.findIndex(item=>item.levelCode === creatForm.levelCode);
          this.tableData.splice(idIndex,1);
          this.$message.success(`已删除自定义等级 ${creatForm.levelCode}`);
          return
        }
        const idIndex = creatForm.id;
        memberLevelDelete(idIndex).then(res=>{
          this.$message.success(`已删除自定义等级 ${creatForm.levelCode}`)
          this.getList();
        })

      }).catch(() => {
        this.$message({
          type: 'info',
          message: '已取消删除'
        });
      });
    },

    // 打开权益选择器
    openBenefitsSelector(row, index) {
      this.currentEditingRow = row
      this.currentEditingIndex = index
      this.currentEditingBenefits = [...(row.selectedBenefits || [])]
      this.showBenefitsSelector = true
    },

    // 权益选择确认
    onBenefitsSelected(selectedBenefits) {
      if (this.currentEditingRow) {
        this.$set(this.currentEditingRow, 'selectedBenefits', [...selectedBenefits])
      }

      this.showBenefitsSelector = false;
      let isEditFlag = true;
      try {
        this.tableData.forEach(item=>{
          if(!item.id){
             throw new Error('保存')
          }
        })
      } catch (err){
        isEditFlag = false;
      }

      if(this.currentEditingRow.id && isEditFlag){
        const params = {
          "benefitIds": this.currentEditingRow.selectedBenefits.map(res=> res.id),
          "levelId": this.currentEditingRow.id
        }
        memberLevelSelectedBenefit(params).then(res=>{
          this.$message.success('权益更新成功');
          this.getList();
          this.currentEditingRow = null;
          this.currentEditingIndex = -1;
          this.currentEditingBenefits = [];
        }).catch(err=>{
          this.$message.error('权益更新失败');
        })

      }

    },

    onAmountInput(index, value) {
      // 实时验证输入值
      this.validateAmount(index)
    },
    //验证金额输入
    validateAmount(currentIndex) {
      const currentRow = this.tableData[currentIndex]

      // 跳过LVX相关的行
      if (currentRow.levelCode.startsWith('LVX')) {
        return
      }

      const currentAmount = parseFloat(currentRow.monthAmountMax);

      if (isNaN(currentAmount)) {
        return
      }

      // 检查上面的值（更小的索引）
      for (let i = currentIndex - 1; i >= 0; i--) {
        const upperRow = this.tableData[i]
        if (!upperRow.levelCode.startsWith('LVX') && upperRow.monthAmountMax !== null) {
          const upperAmount = parseFloat(upperRow.monthAmountMax)
          if (!isNaN(upperAmount) && currentAmount <= upperAmount) {
            // 当前值应该大于上面的值，如果不是，则调整当前值
            currentRow.monthAmountMax = (upperAmount + 0.1).toFixed(2)
            this.$message.warning(`金额已自动调整为 ${currentRow.monthAmountMax}，确保大于上级金额`)
            break
          }
        }
      }

      // 检查下面的值（更大的索引）
      for (let i = currentIndex + 1; i < this.tableData.length; i++) {
        const lowerRow = this.tableData[i]
        if (!lowerRow.levelCode.startsWith('LVX') && lowerRow.monthAmountMax !== null) {
          const lowerAmount = parseFloat(lowerRow.monthAmountMax)
          if (!isNaN(lowerAmount) && currentAmount >= lowerAmount) {
            // 下面的值应该大于当前值，如果不是，则调整下面的值
            lowerRow.monthAmountMax = (currentAmount + 0.1).toFixed(2)
            this.$message.warning(`下级金额已自动调整为 ${lowerRow.monthAmountMax}`)
            // 递归验证下面的值
            this.validateAmount(i)
          }
          break
        }
      }
    },
    // 客户选择
    openCustomerSelector(row, index) {
      this.currentEditingRow = row;
      this.currentEditingIndex = index;
      this.currentSelectedCustomers = row.selectedCustomerIds || [];
      this.showCustomerSelector = true;
    },
    onCustomersSelected(selectedCustomers){
      this.tableData[this.currentEditingIndex].selectedCustomerIds = selectedCustomers.map(item => item.id);
      this.showCustomerSelector = false;
      let isEditFlag = true;
      try {
        this.tableData.forEach(item=>{
          if(!item.id){
            throw new Error('保存')
          }
        })
      } catch (err){
        isEditFlag = false;
      }
      if(this.currentEditingRow.id && isEditFlag && this.currentEditingRow.applyCustomerType === 1){
        const params = {
          "customerIds": this.currentEditingRow.selectedCustomerIds,
          "levelId": this.currentEditingRow.id
        }
        memberLevelBindCustomer(params).then(res=>{
          this.$message.success('客户选择成功');
          // this.getList();
          this.currentEditingRow = null;
          this.currentEditingIndex = -1;
        }).catch(err=>{
          this.$message.error('客户选择失败');
        })
      }
    },
  }
}
</script>

<style scoped lang="scss">
.title-button {
  font-size: 18px;
  font-weight: bold;
  margin-top: 20px;
  padding: 0;
  color: #409EFF;
  text-decoration: none;
}

.table-container {
  background: white;
  border-radius: 4px;
  padding: 20px;
  position: relative;
}

.table-header-actions {
  margin-bottom: 20px;
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 10px;
}

.edit-actions {
  display: flex;
  gap: 10px;
}

.custom-level-actions {
  position: absolute;
  bottom: -20px;
  left: 20px;
  display: flex;
  align-items: center;
}

.level-cell {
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
  gap: 4px;
  flex: 1;
}

.level-name-cn {
  color: #333;
  font-weight: 500;
}

.level-name-en {
  color: #666;
  font-size: 12px;
}

.level-name-input {
  width: 100%;
}

.upgrade-condition {
  display: flex;
  align-items: center;
  gap: 5px;
}

.custom-condition {
  text-align: left;
  color: #666;
}

.benefits-text {
  color: #333;
}

.benefits-display, .benefits-edit {
  display: flex;
  align-items: center;
}

/* ElementUI样式覆盖 */
.el-table th {
  background-color: #fafafa;
  color: #333;
  font-weight: bold;
}

.el-table td {
  padding: 12px 0;
}

.el-input--mini .el-input__inner {
  height: 28px;
  line-height: 28px;
}

.el-radio-group {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.el-radio {
  margin-right: 0;
}
.grepbox-max{
  display: flex;
  align-items: center;

}
.rediobox{
  flex-direction: unset !important;
}
.tablepagebox{
  text-align: right;
}
.title-colors{
  color: #409EFF;
  box-sizing: border-box;
  border-bottom: 1px solid #409EFF;
}
</style>
<style lang="scss">
.tooltipbox{
  min-width: 100px;
  min-height: 30px;
  border: none !important;
  box-sizing: border-box;
  box-shadow: 0 2px 4px rgba(0, 0, 0, .12) !important;
}
.tooltipbox-ul{
  width: 100%;
  list-style: none;
  display: contents !important;
  li{
    width: 100%;
    height: 30px;
    line-height: 30px;
    text-align: left;
  }
}
</style>
