<template>
  <div class="app-container">
    <el-row :gutter="10" class="mb8 " justify="space-between" align="middle" >
      <el-col :span="16">
        <el-button
          type="primary"
          plain
          icon="el-icon-plus"
          size="mini"
          @click="add"
          >新增汇率</el-button
        >
      </el-col>
      <el-col :span="8" style="text-align: right;font-size: 14px;color: #515a6e;">
        <el-button type="text" @click="handleRateRecord">实时汇率记录</el-button>
        <span style="margin-left: 10px;">实时汇率更新时间：</span>
        <span>{{updateTime}}</span>
      </el-col>
    </el-row>
    <el-table v-loading="loading" :data="rateList">
      <el-table-column
        label="序号"
        type="index"
        show-overflow-tooltip
        width="50"
      />
      <el-table-column
        label="货币种类"
        align="center"
        prop="currencyName"
        min-width="200"
      >
      <template slot-scope="scope">
          <div>
            {{ scope.row.currencyName }} -> {{ scope.row.targetName }}
          </div>
        </template>
    </el-table-column>
      <el-table-column
        label="货币种类（code）"
        align="center"
        prop="currencyCode"
        width="200"
      >
      <template slot-scope="scope">
          <div>
            {{ scope.row.currencyCode }} -> {{ scope.row.targetCode }}
          </div>
        </template>
    </el-table-column>
    <el-table-column
        label="基础汇率"
        align="center"
        prop="exchangeRate"
        width="100"
      >
        <template slot-scope="scope">
          <div>
            {{ scope.row.exchangeRate }}
          </div>
        </template>
      </el-table-column>
      <el-table-column
        label="解释"
        align="center"
        width="200"
      >
        <template slot-scope="scope">
          <div>
            1 {{scope.row.currencyCode}} 兑换 {{ scope.row.exchangeRate }} {{scope.row.targetCode}}
          </div>
        </template>
      </el-table-column>
      <el-table-column
        label="谷歌实时汇率"
        align="center"
        prop="realTimeExchangeRate"
        width="200"
      >
        <template slot-scope="scope">
          {{scope.row.realTimeExchangeRate}}
        </template>
      </el-table-column>
      <el-table-column
        label="结算汇率"
        align="center"
        prop="realTimeExchangeRate"
        width="200"
      >
        <template slot-scope="scope">
          <span>{{ scope.row.settleRate }}</span>
        </template>
      </el-table-column>
      <el-table-column
        label="最后修改时间"
        align="center"
        prop="gmtModified"
        width="200"
      >
        <template slot-scope="scope">
          <span>{{
            parseTime(scope.row.gmtModified, "{y}-{m}-{d} {h}:{i}:{s}")
          }}</span>
        </template>
      </el-table-column>

      <el-table-column
        label="操作"
        fixed="right"
        align="center"
        class-name="small-padding fixed-width"
        min-width="100"
      >
        <template slot-scope="scope">
          <el-button
            class="confirmBtn"
            size="mini"
            type="text"
            v-hasPermi="['exchangeRate:page:update']"
            @click="handleMainTheSetExchangeRate(scope)"
          >维护结算汇率</el-button>
          <el-button
            class="confirmBtn"
            size="mini"
            type="text"
            @click="editRate(scope)"
            >修改汇率</el-button
          >
          <el-popconfirm
            confirm-button-text="确定"
            cancel-button-text="取消"
            icon="el-icon-info"
            @confirm="delRate(scope)"
            title="此操作将删除该条数据，是否继续？"
          >
            <el-button
              class="deleteBtn"
              size="mini"
              type="text"
              slot="reference"
              >删除</el-button
            >
          </el-popconfirm>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog
      :title="title"
      :visible.sync="open"
      width="60%"
      append-to-body
      @close="handleClose"
      :close-on-click-modal="false"
    >
      <el-form
        :rules="addRules"
        :model="formDate"
        ref="addForm"
        label-width="160px"
      >
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="货币种类(中文)" prop="currencyName">
          <div class="itemValue">
            <el-input
              placeholder="货币种类-中文"
              style="width: 230px"
              maxlength="10"
              v-model="formDate.currencyName"
            />
          </div>
        </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="货币种类(Code):" prop="currencyCode">
          <div class="itemValue">
            <el-input
              placeholder="货币种类-Code"
              style="width: 230px"
              maxlength="10"
              v-model="formDate.currencyCode"
            />
          </div>
        </el-form-item>
        </el-col>
      </el-row>
      <el-divider content-position="left">转换为如下货币</el-divider>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="目标货币种类(中文)" prop="targetName">
          <div class="itemValue">
            <el-input
              placeholder="目标货币种类-中文"
              style="width: 230px"
              maxlength="10"
              v-model="formDate.targetName"
            />
          </div>
        </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="目标货币种类(Code):" prop="targetCode">
          <div class="itemValue">
            <el-input
              placeholder="目标货币种类-Code"
              style="width: 230px"
              maxlength="10"
              v-model="formDate.targetCode"
            />
          </div>
        </el-form-item>
        </el-col>
      </el-row>


        <el-form-item label="基础汇率:" prop="exchangeRate">
          <div class="itemValue">
            <el-input
              type="number"
              step="0.01"
              placeholder="基础汇率"
              style="width: 230px"
              v-model="formDate.exchangeRate"
            />
          </div>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="handleClose">取 消</el-button>
        <el-button type="primary" @click="submitForm" :loading="loadingBtn">确认</el-button>
      </span>
    </el-dialog>

    <MainTheSetRateModal ref="mainTheSetRateModal" @refresh="getList"></MainTheSetRateModal>
  </div>
</template>

<script>
import {
  exchangeRateList,
  exchangeRateAdd,
  exchangeRateEdit,
  exchangeRateDel,
  updateTimeApi
} from "@/api/freight/exchangeRate.js";
import MainTheSetRateModal
  from "@/views/freight/exchangeRate/components/MainTheSetRateModal.vue";
export default {
  name: "exchangeRate",
  components: {MainTheSetRateModal},
  data() {
    return {
      // 遮罩层
      loading: true,
      // 总条数
      total: 0,
      addRules: {
        currencyName: [{ required: true, message: "货币种类不能为空", trigger: "blur" }],
        currencyCode: [{ required: true, message: "货币种类不能为空", trigger: "blur" }],
        targetName: [{ required: true, message: "目标货币种类不能为空", trigger: "blur" }],
        targetCode: [{ required: true, message: "目标货币种类不能为空", trigger: "blur" }],
        exchangeRate: [{ required: true, message: "基础汇率不能为空", trigger: "blur" }]
      },
      // 表格数据
      rateList: [],
      formDate: {
        id: '',
        currencyName: "",
        currencyCode: "",
        targetName: "",
        targetCode: "",
        exchangeRate: ""
      },
      // 表单参数
      form: {},
      isShow: false,
      open: false,
      lastRate: "",
      title: '',
      loadingBtn: false,
      updateTime: "", // 实时汇率时间
    };
  },
  created() {
    this.getList();
    this.getUpdateTime();
  },
  methods: {
    isAlphabetic(str) {
      return /^[a-zA-Z]+$/.test(str);
    },
    isTwoDecimalPlaces(num) {
      // 正则表达式匹配两位小数
      const regex = /^-?\d+(\.\d{2})?$/;
      // 将数字转换为字符串并进行匹配
      return regex.test(num.toString());
    },
    isChineseOnly(str) {
      const chineseOnlyRegex = /^[\u4e00-\u9fa5]+$/;
      return chineseOnlyRegex.test(str);
    },
    handleClose() {
      this.open = false;
      // this.reset();
      this.$refs.addForm.clearValidate();
    },
    async submitForm() {
      try {
        await this.$refs.addForm.validate();
        if(this.formDate.exchangeRate<=0){
          this.msgError("基础汇率不能小于0");
          return;
        }
        if(!this.isTwoDecimalPlaces(this.formDate.exchangeRate)){
          this.msgError("基础汇率只能保留两位小数");
          return;
        }
        if (this.formDate.currencyCode.trim() == this.formDate.targetCode.trim()) {
          this.msgError("货币种类不能与目标货币种类相同");
          return;
        }
        if (!this.isAlphabetic(this.formDate.currencyCode)) {
          this.msgError("货币种类Code只能由字母组成");
          return;
        }
        if (!this.isChineseOnly(this.formDate.currencyName)) {
          this.msgError("货币种类为中文");
          return;
        }
        if (!this.isAlphabetic(this.formDate.targetCode)) {
          this.msgError("目标货币种类Code只能由字母组成");
          return;
        }
        if (!this.isChineseOnly(this.formDate.targetName)) {
          this.msgError("目标货币种类为中文");
          return;
        }
        const { id, currencyCode,currencyName,exchangeRate,targetCode,targetName } = this.formDate;
        if (!id) {
          const obj = {
            currencyCode,
            currencyName,
            exchangeRate,
            targetCode,
            targetName
          };
          this.loadingBtn = true;
          await exchangeRateAdd(obj);
          this.$message.success("添加成功");
          this.loadingBtn = false;
        } else {
          const obj = { id,currencyCode, currencyName, exchangeRate, targetCode, targetName };
          this.loadingBtn = true;
          await exchangeRateEdit(obj);
          this.$message.success("编辑成功");
          this.loadingBtn = false;
        }

        this.getList();
        this.handleClose();
      } catch (error) {
        console.log(error);
        this.loading = false;
        this.loadingBtn = false;
      }
    },
    async handleInputBlur(scope) {
      const index = scope.$index;
      console.log(scope.row);
      const { exchangeRate, id } = scope.row;

      if (this.lastRate !== exchangeRate) {
        const data = await exchangeRateEdit({
          exchangeRate,
          id
        });
        console.log(data);
      this.getList();
      }
      this.rateList[index].edit = false;
    },
    // editRate(scope) {
    //   const index = scope.$index;
    //   this.lastRate = scope.row.exchangeRate;
    //   const ipt = "editInput_" + index;
    //   this.rateList[index].edit = true;
    //   this.$nextTick(() => {
    //     this.$refs[ipt].focus();
    //   });
    // },
    editRate(scope) {
      var t = JSON.stringify(scope.row);
      this.formDate = JSON.parse(t);
      this.edit();
    },
    async delRate(scope){
      try {
        await exchangeRateDel(scope.row.id);
        this.$message.success("删除成功");
        this.getList();
      } catch (error) {
        console.log(error);
      }
    },
    add(){
      this.title = '新增汇率';
      this.formDate = {};
      this.open = true;
    },
    edit(){
      this.title = '修改汇率';
      this.open = true;
    },
    initRate() {},
    /** 查询列表 */
    async getList() {
      this.loading = true;
      const { data } = await exchangeRateList();
      this.rateList = data.map(item => {
        item.edit = false;
        return item;
      });
      this.loading = false;
    },
    // 获取实时汇率
    handleRateRecord() {
      this.$router.push({
        path: "/freight/realTimeExchangeRate",
        query: {
        }
      });
    },
    // 获取实时汇率更新时间
    getUpdateTime() {
      updateTimeApi().then(res => {
        this.updateTime = res.data.gmtModifiedStr;
      });
    },
    // 查询汇率
    async searchRate() {
      this.loading = true;
      const { data } = await exchangeRateList({
        currencyCode: this.currencyCode,
        currencyName: this.currencyName
      });
      this.rateList = data.map(item => {
        item.edit = false;
      })
    },
    /**
     * 维护结算汇率按钮事件
     * **/
    handleMainTheSetExchangeRate(scope){
      this.$refs.mainTheSetRateModal.init(scope.row);
    },
  }

};
</script>
<style lang="scss" scoped>
.btn {
  margin: 0 10px;
}
</style>
