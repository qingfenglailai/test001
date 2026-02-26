<!--会员权益管理 equityManagement-->
<template>
  <div class="benefits-management">
    <!-- 搜索条件区域 -->
    <div class="search-section">
      <el-row :gutter="20">
        <el-col :span="8">
          <div class="search-item">
            <label>权益名称：</label>
            <el-input
              v-model="searchForm.benefitName"
              size="small"
              placeholder="请输入权益名称"
              clearable
            />
          </div>
        </el-col>
        <el-col :span="8">
          <el-button type="primary" size="small" @click="handleSearch">搜索</el-button>
          <el-button size="small" @click="handleReset">重置</el-button>
        </el-col>
      </el-row>
    </div>

    <!-- 操作按钮区域 -->
    <div class="action-section">
      <el-button type="success" @click="addCustomBenefit"
                 v-hasPermi="['equity:manage:add']"
                 size="small">添加自定义权益</el-button>
    </div>

    <!-- 表格区域 -->
    <div class="table-section">
      <el-table :data="tableData" stripe max-height="650px">
        <el-table-column prop="id" label="编号" width="100" />
        <el-table-column prop="benefitName" label="权益名称" min-width="120" >
          <template slot-scope="scope">
            <span v-if="!scope.row.id" style="display: flex;align-items: center;">
              <el-input v-model="scope.row.benefitName" size="small" clearable></el-input>
            </span>
            <span v-else> {{ scope.row.benefitName }} </span>
          </template>
        </el-table-column>
        <el-table-column prop="benefitTypeName" label="权益类型" min-width="120" />
        <el-table-column prop="enDescription" label="商户端英文描述"  show-overflow-tooltip min-width="180" >
          <template slot-scope="scope">
            <el-input v-if="!scope.row.id"
                      v-model="scope.row.enDescription" clearable></el-input>
            <span v-else> {{ scope.row.enDescription }} </span>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" align="center" width="120">
          <template slot-scope="scope">
            <el-tag :type="scope.row.status === 1 ? 'success' : 'danger'">
              {{ scope.row.status === 1?'激活':'失效' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="gmtCreate" label="创建时间" width="180" />
        <el-table-column label="修改人/修改时间" width="180" >
          <template slot-scope="scope">
            <div class="uptimebox">
              <p>{{ scope.row.updateBy }}</p>
              <p>{{ scope.row.gmtModified }}</p>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="120" fixed="right">
          <template slot-scope="scope">
            <div v-if="scope.row.id">
              <el-button type="text"
                         v-hasPermi="['equity:manage:edit']"
                         @click="editBenefit(scope.row)">编辑</el-button>
              <el-button type="text"
                         v-hasPermi="['equity:manage:setting']"
                         @click="settingBenefit(scope.row)">{{ scope.row.status === 1?'失效':'激活' }}</el-button>
            </div>

           <div v-else>
             <el-button type="text"
                        @click="addSaveCommon(scope.row)">保存</el-button>
             <el-button type="text"
                        @click="deleteRowsCommon(scope.row, scope.$index)">取消</el-button>
           </div>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!-- 金额返现弹框 -->
    <el-dialog
      title="返点积分"
      :visible.sync="cashRebateDialogVisible"
      width="600px"
      @close="resetCashRebateForm"
    >
      <el-form :model="cashRebateForm" :rules="cashRebateRules" ref="cashRebateForm" label-width="140px">
        <el-form-item label="权益名称：" prop="benefitName">
          <span>{{ cashRebateForm.benefitName }}</span>
        </el-form-item>
        <el-form-item label="商户端英文描述：">
          <el-input
            v-model="cashRebateForm.enDescription"
            type="textarea"
            :rows="3"
            placeholder="请输入描述"
          />
        </el-form-item>
        <el-form-item label="返点比例：" prop="rebateRatio">
          <div class="level-ratio-container">
            <div v-for="level in levels" :key="level.code" class="level-item">
              <span class="level-label">{{ level.name }}</span>
              <el-input
                v-model="cashRebateForm.rebateRatio[level.code]"
                placeholder="0"
                style="width: 80px"
                @input="validateRatio($event, level.code)"
              />
              <span class="percent-symbol">%</span>
            </div>
          </div>
        </el-form-item>
        <el-form-item label="发放方式：" prop="distributionMethod">
          <div class="distribution-method">
            <div class="method-item">
              <span>首次返点</span>
              <el-input
                v-model="cashRebateForm.firstRebateRate"
                placeholder="50"
                style="width: 80px; margin: 0 10px"
                @input="calculateRemainingRebate"
              />
              <span>%</span>
              <span style="margin-left: 20px">发放时间：次月10日</span>
            </div>
            <div class="method-item">
              <span>剩余返点</span>
              <el-input
                v-model="cashRebateForm.remaingRebatesRate"
                readonly
                style="width: 80px; margin: 0 10px"
              />
              <span>%</span>
              <span style="margin-left: 20px">发放时间：第4个月10日</span>
            </div>
          </div>
        </el-form-item>
        <el-form-item label="积分有效期：" prop="validityMonth">
          <span>发放 </span>
          <el-select v-model="cashRebateForm.validityMonth" placeholder="请选择有效期">
            <el-option
              v-for="item in validityMonthOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value">
            </el-option>
          </el-select>
          <span> 后到期</span>
        </el-form-item>
      </el-form>
      <div slot="footer">
        <el-button @click="cashRebateDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveCashRebate">确定</el-button>
      </div>
    </el-dialog>

    <!-- 美国仓退件优惠弹框 -->
    <el-dialog
      title="美国仓退件优惠"
      :visible.sync="discountDialogVisible"
      width="500px"
      @close="resetDiscountForm"
    >
      <el-form :model="discountForm" :rules="discountRules" ref="discountForm" label-width="140px">
        <el-form-item label="权益名称：">
          <span>{{ discountForm.benefitName }}</span>
        </el-form-item>
        <el-form-item label="商户端英文描述：">
          <el-input
            v-model="discountForm.enDescription"
            type="textarea"
            :rows="3"
            placeholder="请输入描述"
          />
        </el-form-item>
        <el-form-item label="折扣比例：" prop="discountRatio">
          <div class="level-ratio-container">
            <div v-for="level in levels" :key="level.code" class="level-item">
              <span class="level-label">{{ level.name }}</span>
              <el-input
                v-model="discountForm.rebateRatio[level.code]"
                placeholder="请输入"
                style="width: 80px"
                @input="validateDiscountRatio($event, level.code)"
              />
              <span class="percent-symbol">%</span>
            </div>
          </div>
        </el-form-item>
      </el-form>
      <div slot="footer">
        <el-button @click="discountDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveDiscount">确定</el-button>
      </div>
    </el-dialog>

    <!-- 发货权益弹框 -->
    <el-dialog
      title="发货权益"
      :visible.sync="shippingDialogVisible"
      width="500px"
      @close="resetShippingForm"
    >
      <el-form :model="shippingForm" ref="shippingForm" label-width="140px">
        <el-form-item label="权益名称：">
          <span>{{ shippingForm.benefitName }}</span>
        </el-form-item>
        <el-form-item label="商户端英文描述：">
          <el-input
            v-model="shippingForm.enDescription"
            type="textarea"
            :rows="3"
            placeholder=""
          />
        </el-form-item>
      </el-form>
      <div slot="footer">
        <el-button @click="shippingDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveShipping">确定</el-button>
      </div>
    </el-dialog>

    <!-- 赠送密邮卡弹框 -->
    <el-dialog
      title="赠送感谢卡"
      :visible.sync="giftCardDialogVisible"
      width="600px"
      @close="resetGiftCardForm"
    >
      <el-form :model="giftCardForm" ref="giftCardForm" label-width="130px">
        <el-form-item label="权益名称：">
          <span>{{ giftCardForm.benefitName }}</span>
        </el-form-item>
        <el-form-item label="商户端英文描述：">
          <el-input
            v-model="giftCardForm.enDescription"
            type="textarea"
            :rows="3"
            placeholder="请输入商户端定义描述"
          />
        </el-form-item>
        <el-form-item label="赠送卡：">
          <div class="gift-card-levels">
            <el-table :data="levels" border style="width: 100%">
              <el-table-column align="center" prop="name" label="等级" />
              <el-table-column align="center" prop="code" label="是否赠送" >
                <template slot-scope="scope">
                  <el-checkbox v-model="giftCardForm.selectedLevels[scope.row.code]"></el-checkbox>
                </template>
              </el-table-column>
            </el-table>

          </div>
        </el-form-item>
        <el-form-item label="发放方式：">
          <span>满足等级发放赠卡，不满足等级取消，等待满足等级3个月</span>
        </el-form-item>
      </el-form>
      <div slot="footer">
        <el-button @click="giftCardDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveGiftCard">确定</el-button>
      </div>
    </el-dialog>

    <!-- 通用弹框（自定义权益和其他权益类型） -->
    <el-dialog
      :title="commonForm.benefitName"
      :visible.sync="commonDialogVisible"
      width="550px"
      @close="resetCommonForm"
    >
      <el-form :model="commonForm" ref="commonForm" label-width="140px" :rules="formRules">
        <el-form-item label="权益名称：" prop="benefitName">
          <span v-if="commonForm.benefitTypeCode === 'personalized_benefits'" style="display: flex;align-items: center;">
              <el-input
                size="small"
                v-model="commonForm.benefitName"
                placeholder="请输入权益名称" clearable
              />
          </span>
          <span v-else >{{ commonForm.benefitName }}</span>
        </el-form-item>
        <el-form-item label="商户端英文描述：">
          <el-input
            v-model="commonForm.enDescription"
            type="textarea"
            :rows="3"
            placeholder="请输入描述"
          />
        </el-form-item>
      </el-form>
      <div slot="footer">
        <el-button @click="commonDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveCommon">确定</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import {getMemberBenefitList, updateStatus, editMemberBenefit, getMemberBenefitDetail, addMemberBenefit} from '@/api/memberLevelManage/memberBenefit'
export default {
  name: 'equityManagement',
  data() {
    return {
      // 搜索表单
      searchForm: {
        benefitName: '',
        benefitTypes: [],
        current: 1,
        size: 999
      },
      validityMonthOptions: [],
      // 权益类型选项
      benefitTypeOptions: [],

      // 会员等级
      levels: [],

      // 表格数据
      tableData: [],

      // 弹框显示状态
      cashRebateDialogVisible: false,
      discountDialogVisible: false,
      shippingDialogVisible: false,
      giftCardDialogVisible: false,
      commonDialogVisible: false,

      // 金额返现表单
      cashRebateForm: {
        benefitName: '',
        enDescription: '',
        //  {   LV1: '0.3' }
        rebateRatio: {},
        validityMonth: 6, // 有效期
        firstRebateRate: '50',
        remaingRebatesRate: '50'
      },

      // 折扣表单
      discountForm: {
        benefitName: '',
        enDescription: '',
        // {   LV1: '' }
        rebateRatio: {}
      },

      // 发货权益表单
      shippingForm: {
        benefitName: '',
        enDescription: ''
      },

      // 赠送卡表单
      giftCardForm: {
        benefitName: '',
        enDescription: '',
        // {   LV1: true }
        selectedLevels: {}
      },

      // 通用表单
      commonForm: {
        benefitName: '',
        enDescription: ''
      },

      // 验证规则
      cashRebateRules: {
        benefitName: [
          { required: true, message: '请输入权益名称', trigger: 'blur' }
        ],
        validityMonth: [
          { required: true, message: '请选择有效期', trigger: 'change' }
        ]
      },

      discountRules: {
        benefitName: [
          { required: true, message: '请输入权益名称', trigger: 'blur' }
        ]
      },
      levelToObjId: {}, // 等级编码和id映射
      formRules:{
        benefitName:[
          { required: true, message: '请输入权益名称', trigger: 'blur' }
        ]
      }
    }
  },

  mounted() {
    this.getDictData();
    this.handleSearch();
    this.validityMonthOptions = [];
    for(let i = 0; i < 12; i++){
      let obj = {
        value: i + 1,
        label: i + 1 + '个月'
      }
      this.validityMonthOptions.push(obj);
    }
  },
  methods: {
    // 获取字典数据
    getDictData() {
      this.getDicts("equity_type").then(res => {
        this.benefitTypeOptions = res.data;
      });
    },

    // 搜索
    handleSearch() {
      // 实现搜索逻辑
      this.getList();
    },
    // 获取list
    getList() {
      getMemberBenefitList(this.searchForm).then(res=>{
        this.tableData = res.data.records || [];
      })
    },

    // 重置搜索
    handleReset() {
      this.searchForm = {
        benefitName: '',
        benefitTypes: []
      };
      this.handleSearch();
    },

    // 添加自定义权益
    addCustomBenefit() {
      const newBenefit = {
        benefitName: `自定义权益-`,
        benefitType: 'personalized_benefits',
        benefitTypeName: '自定义',
        enDescription: '自定义权益',
        status: 1,
      }
// 查到表格第一行
      this.tableData.unshift(newBenefit);
    },

    // 编辑权益
    editBenefit(row) {
      const benefitCode = row.id + '';
      const benefitType = row.benefitTypeCode;
      getMemberBenefitDetail({
        id: benefitCode
      }).then(res=>{
        const result = res.data;
        // 根据权益编号和类型打开不同弹框
        if (benefitCode === '1000001' && benefitType !== 'personalized_benefits') {
          // 金额返现弹框
          if(result.memberLevelBenefitCommands && result.memberLevelBenefitCommands.length > 0){
            result.rebateRatio = {};
            result.memberLevelBenefitCommands.forEach((item, index)=>{
              result.rebateRatio[item.levelCode] = item.rebateRate;
            })
            this.levels = result.memberLevelBenefitCommands.map(item=>{
              return {
                code: item.levelCode,
                name: item.levelCode
              }
            })
          }else {
              this.levels = [];
          }
          Object.assign(this.cashRebateForm, result);
          if(!this.cashRebateForm.validityMonth){
            this.cashRebateForm.validityMonth = 6;
          }
          this.cashRebateDialogVisible = true;
        } else if (benefitCode === '1000005') {
          // 美国仓退件优惠弹框
          if(result.memberLevelBenefitCommands && result.memberLevelBenefitCommands.length > 0){
            result.rebateRatio = {};
            result.memberLevelBenefitCommands.forEach((item, index)=>{
              result.rebateRatio[item.levelCode] = item.rebateRate;
            })
            this.levels = result.memberLevelBenefitCommands.map(item=>{
              return {
                code: item.levelCode,
                name: item.levelCode
              }
            })

          }else {
            this.levels = [];
          }
          Object.assign(this.discountForm, result);
          this.discountDialogVisible = true;
        } else if (benefitCode === '1000008') {
          // 赠送密邮卡弹框
          if(result.memberLevelBenefitCommands && result.memberLevelBenefitCommands.length > 0){
            result.selectedLevels = {};
            result.memberLevelBenefitCommands.forEach((item)=>{
              result.selectedLevels[item.levelCode] = (item.giveAway === 1 ? true : false);
            })

            this.levels = result.memberLevelBenefitCommands.map(item=>{
              return {
                code: item.levelCode,
                name: item.levelCode
              }
            })

          }else {
            this.levels = [];
          }
         Object.assign(this.giftCardForm, result);
          this.giftCardDialogVisible = true;
        } else if (['1000002', '1000003', '1000004', '1000006', '1000007', '1000009'].includes(benefitCode) || benefitType === 'personalized_benefits') {
          // 通用弹框
          Object.assign(this.commonForm, result);
          Object.assign(this.shippingForm, result);
          this.commonDialogVisible = true;
        }
      })
    },

    // 失效权益或者激活权益
    settingBenefit(row) {
      this.$confirm(`确认要${row.status === 1? '失效' : '激活'}此权益吗？`, '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        updateStatus({
          id: row.id,
          status: row.status === 1 ? 0 : 1
        }).then(res => {
          this.$message.success('操作成功')
          this.handleSearch()
        })

      })
    },

    // 验证返现比例
    validateRatio(value, levelCode) {
      // 限制最多两位小数
      const regex = /^\d+(\.\d{0,2})?$/
      if (value && !regex.test(value)) {
        this.cashRebateForm.rebateRatio[levelCode] = value.slice(0, -1)
      }
      // 确保不小于0
      if (parseFloat(value) < 0) {
        this.cashRebateForm.rebateRatio[levelCode] = '0'
      }
    },

    // 验证折扣比例
    validateDiscountRatio(value, levelCode) {
      // 限制最多两位小数且不能为负数
      const regex = /^\d+(\.\d{0,2})?$/
      if (value && !regex.test(value)) {
        this.discountForm.rebateRatio[levelCode] = value.slice(0, -1)
      }
      // 确保不小于0
      if (parseFloat(value) < 0) {
        this.discountForm.rebateRatio[levelCode] = '0'
      }
    },

    // 计算剩余返点
    calculateRemainingRebate() {
      const firstRebateRate = parseFloat(this.cashRebateForm.firstRebateRate) || 0
      if (firstRebateRate > 100) {
        this.cashRebateForm.firstRebateRate = '100'
        this.cashRebateForm.remaingRebatesRate = '0'
      } else {
        this.cashRebateForm.remaingRebatesRate = String(100 - firstRebateRate)
      }
    },

    // 保存金额返现
    saveCashRebate() {
      this.$refs.cashRebateForm.validate((valid) => {
        if (valid) {
          if(this.levels.length === 0){
            return this.$message.error('请先添加会员等级')
          }
           const forms = JSON.parse(JSON.stringify(this.cashRebateForm));
           forms.firstRebateMonth = 1;
           forms.firstRebateDay = 10;
           forms.remaingRebateMonth = 4;
           forms.remaingRebateDay = 10;
           // rebateRatio
          if(forms.memberLevelBenefitCommands && forms.memberLevelBenefitCommands.length > 0 ) {
            forms.memberLevelBenefitCommands.forEach(item => {
              item.rebateRate = forms.rebateRatio[item.levelCode];
            })
          }else {
            forms.memberLevelBenefitCommands = [];
            for(let i in forms.rebateRatio){
              forms.memberLevelBenefitCommands.push({
                levelId: this.levelToObjId[i],
                levelCode: i,
                rebateRate: forms.rebateRatio[i]
              })
            }
          }
          editMemberBenefit(forms).then(res=>{
            this.cashRebateDialogVisible = false;
            this.$message.success('权益修改成功');
            this.handleSearch();
          })

        }
      })
    },

    // 保存折扣
    saveDiscount() {
      this.$refs.discountForm.validate((valid) => {
        if (valid) {
          if(this.levels.length === 0){
            return this.$message.error('请先添加会员等级')
          }
          const forms = JSON.parse(JSON.stringify(this.discountForm));
          forms.firstRebateMonth = 1;
          forms.firstRebateDay = 10;
          forms.remaingRebateMonth = 4;
          forms.remaingRebateDay = 10;
          // rebateRatio
          if(forms.memberLevelBenefitCommands && forms.memberLevelBenefitCommands.length > 0 ) {
            forms.memberLevelBenefitCommands.forEach(item => {
              item.rebateRate = forms.rebateRatio[item.levelCode];
            })
          }else {
            forms.memberLevelBenefitCommands = [];
            for(let i in forms.rebateRatio){
              forms.memberLevelBenefitCommands.push({
                levelId: this.levelToObjId[i],
                levelCode: i,
                rebateRate: forms.rebateRatio[i]
              })
            }

          }
          editMemberBenefit(forms).then(res=>{
            this.discountDialogVisible = false;
            this.$message.success('权益修改成功');
            this.handleSearch();
          })
        }
      })
    },

    // 保存发货权益
    saveShipping() {
      editMemberBenefit(this.shippingForm).then(res=>{
        this.shippingDialogVisible = false
        this.$message.success('权益修改成功')
        this.handleSearch();
      })

    },

    // 保存赠送密邮卡
    saveGiftCard() {
      if(this.levels.length === 0){
        return this.$message.error('请先添加会员等级')
      }
      const forms = JSON.parse(JSON.stringify(this.giftCardForm));
      if(forms.memberLevelBenefitCommands && forms.memberLevelBenefitCommands.length > 0 ) {
        forms.memberLevelBenefitCommands.forEach(item => {
          item.giveAway = forms.selectedLevels[item.levelCode]?1:0;
        })
      }else {
        forms.memberLevelBenefitCommands = [];
        for(let i in forms.selectedLevels){
          forms.memberLevelBenefitCommands.push({
            levelId: this.levelToObjId[i],
            levelCode: i,
            giveAway: forms.selectedLevels[i]?1:0
          })
        }

      }
      editMemberBenefit(forms).then(res=>{
        this.giftCardDialogVisible = false
        this.$message.success('权益修改成功')
        this.handleSearch();
      })
    },

    // 修改保存通用
    saveCommon() {
      this.$refs['commonForm'].validate((valid) => {
        if (valid) {
          editMemberBenefit(this.commonForm).then(res=>{
            this.commonDialogVisible = false
            this.$message.success('修改成功');
            this.handleSearch();
          })
        } else {
          console.log('error submit!!');
          return false;
        }
      });
    },

    // 新增保存
    addSaveCommon(item) {
      if(!item.benefitName){
        return this.$message.warning('请输入权益名称');
      }
      addMemberBenefit(item).then(res=>{
        this.$message.success('新增成功');
        this.handleSearch();
      })

    },
    // 取消 不保存当前行
    deleteRowsCommon(item, index){
      this.tableData.splice(index, 1);
    },

    // 重置表单
    resetCashRebateForm() {
      this.cashRebateForm = {
        benefitName: '',
        enDescription: '',
        rebateRatio: {},
        validityMonth: 6, // 有效期
        firstRebateRate: '50',
        remaingRebatesRate: '50'
      }
    },

    resetDiscountForm() {
      this.discountForm = {
        benefitName: '',
        enDescription: '',
        rebateRatio: {}
      }
    },

    resetShippingForm() {
      this.shippingForm = {
        benefitName: '',
        enDescription: ''
      }
    },

    resetGiftCardForm() {
      this.giftCardForm = {
        benefitName: '',
        enDescription: '',
        selectedLevels: {}
      }
    },

    resetCommonForm() {
      this.commonForm = {
        benefitName: '',
        enDescription: ''
      }
    }
  }
}
</script>

<style scoped lang="scss">
.uptimebox{
  p{
    margin: 0 !important;
  }
}
.benefits-management {
  padding: 20px;
  box-sizing: border-box;

  .search-section {
    margin-bottom: 10px;

    .search-item {
      display: flex;
      align-items: center;
      margin-bottom: 10px;

      label {
        width: 100px;
        text-align: right;
        margin-right: 10px;
        font-weight: normal;
      }

      .el-input,
      .el-select {
        flex: 1;
      }
    }
  }

  .action-section {
    text-align: right;
    margin-bottom: 20px;
  }

  .table-section {
    .el-table {
      border: 1px solid #ebeef5;
    }
  }

  // 等级比例容器
  .level-ratio-container {
    .level-item {
      display: flex;
      align-items: center;
      margin-bottom: 10px;

      .level-label {
        width: 50px;
        margin-right: 10px;
      }

      .percent-symbol {
        margin-left: 5px;
      }
    }
  }

  // 发放方式样式
  .distribution-method {
    .method-item {
      display: flex;
      align-items: center;
      margin-bottom: 10px;
    }
  }

  // 赠送卡等级样式
  .gift-card-levels {
    .gift-level-item {
      display: flex;
      align-items: center;
      margin-bottom: 10px;

      .level-label {
        width: 50px;
        margin-right: 20px;
      }
    }
  }
}

// 响应式设计
@media (max-width: 768px) {
  .search-section {
    .el-row {
      .el-col {
        margin-bottom: 10px;
      }
    }
  }
}
</style>
