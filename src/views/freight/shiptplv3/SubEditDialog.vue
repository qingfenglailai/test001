<template>
  <div class="app-container">
    <el-dialog ref="tagRef" title="编辑未来模板" :visible.sync="isVisible" :before-close="handleClose" width="85%"
    @opened="openDialog">
      <el-form :rules="addRules" :model="formDate" ref="addForm" label-width="120px">
        <el-row :gutter="0">
          <el-col :span="8">
            <el-form-item class="custom-form-item" label="运费模板名称" prop="name">
              <el-input v-model="formDate.name" maxlength="50" placeholder="请输入运费模板名称" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item class="custom-form-item" label="生效开始日期" prop="dtBegin">
              <el-date-picker
                v-model="formDate.dtBegin"
                type="date"
                placeholder="开始日期">
              </el-date-picker>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item class="custom-form-item" label="生效截止日期" prop="dtEnd">
              <el-date-picker
                v-model="formDate.dtEnd"
                type="date"
                placeholder="截止日期">
              </el-date-picker>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="0">
          <el-col :span="8">
            <el-form-item label="计费方式" prop="tplType">
              <el-radio-group v-model="formDate.tplType">
                <el-radio @click.native="changeTpl" v-for="item in typeList" :disabled="formDate.id != 0" :key="item.id"
                  :label="item.id">{{ item.name }}</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item
              class="custom-form-item"
              label="币种"
              prop="currency"
            >
              <el-select
                v-model="formDate.currency"
                placeholder="请选择币种"
                size="small"
                clearable
              >
                <el-option
                  v-for="item in currencyList"
                  :key="item"
                  :label="item"
                  :value="item"
                >
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8"></el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="备注:" prop="remark" :rows="5" :autosize="{ minRows: 5, maxRows: 10 }">
              <div class="itemValue">
                <el-input v-model="formDate.remark" style="" type="textarea" placeholder="请输入内容" />
              </div>
            </el-form-item>
          </el-col>
        </el-row>

        <div>
          <el-button type="primary" plain icon="el-icon-plus" size="mini" style="margin-bottom:10px;" @click="choiseCountry">添加国家</el-button>
          <span v-if="formDate.tplType == 0">
            条件设置 运费=(首重费用+ (包裹重量-首重) / 续重单位重量 * 单价 + 挂号费) * 折扣 + 其他费用
          </span>
          <span v-else>
            条件设置 运费= (费用({{formDate.currency}}/KG)*包裹重量 + 挂号费) * 折扣 + 其他费用
          </span>
          <div>
            <el-table v-loading="subLoading" :data="myWeightList" height="300px">
              <el-table-column key="-1"
                label="行号"
                width="60"
              >
                <template #default="scope">
                  {{ scope.$index + 1 }}
                </template>
              </el-table-column>
              <el-table-column key="0" label="国家" align="center" prop="countryCode" min-width="100">
                <template slot-scope="scope">
                  {{ scope.row.countryCode }}({{ scope.row.countryCn }})
                </template>
              </el-table-column>
              <el-table-column  key="1" label="省市州" align="center" prop="regionArea" min-width="200" />
              <el-table-column  key="2" label="邮编" align="center" prop="zipArea" min-width="100" />
              <el-table-column  key="3" label="重量范围kg" align="center" prop="weightBegin" min-width="200">
                <template slot-scope="scope">
                  {{ scope.row.weightBegin }} - {{ scope.row.weightEnd }}
                </template>
              </el-table-column>
              <el-table-column key="20" label="进位制(KG)" align="center" prop="carryBit" min-width="100" />
              <el-table-column key="21" label="最低计费重(KG)" align="center" prop="minWeight" min-width="120" />
              <el-table-column  key="4" v-if="formDate.tplType == 0" label="首重/首重费用" align="center" prop="firstWeight" min-width="100">
                <template slot-scope="scope">
                  {{ scope.row.firstWeight }} / {{ scope.row.firstWeightFee }}
                </template>
              </el-table-column>
              <el-table-column  key="5" v-if="formDate.tplType == 0" label="续重/续重单位费用" align="center" prop="stepWeight" min-width="100">
                <template slot-scope="scope">
                  {{ scope.row.stepWeight }} / {{ scope.row.stepWeightFee }}
                </template>
              </el-table-column>
              <el-table-column  key="6" v-if="formDate.tplType == 1" :label="feeLabel" align="center" prop="totalAreaFee"
                min-width="100">
                <template slot-scope="scope">
                  {{ scope.row.totalAreaFee }}
                </template>
              </el-table-column>
              <el-table-column  key="7" label="挂号费" align="center" prop="registerFee" min-width="100" />
              <el-table-column  key="8" label="折扣" align="center" prop="discount" min-width="100" />
              <el-table-column  key="9" label="其他费用" align="center" prop="otherFee" min-width="100" />
              <el-table-column  key="10" label="操作" fixed="right" align="center" class-name="small-padding fixed-width"
                min-width="120">
                <template slot-scope="scope">
                  <el-button class="Btn" size="mini" type="text" @click="editCusRow(scope)"
                    slot="reference">编辑</el-button>
                  <el-button class="Btn" size="mini" type="text" @click="addCusRow(scope)"
                    slot="reference">添加分区</el-button>
                  <el-popconfirm confirm-button-text="确定" cancel-button-text="取消" icon="el-icon-info"
                    @confirm="delCusRow(scope)" title="确定删除吗？">
                    <el-button class="Btn" size="mini" type="text" slot="reference">删除</el-button>
                  </el-popconfirm>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </div>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="handleClose">取 消</el-button>
        <el-button type="primary" @click="submitForm" :loading="loadingBtn">确认</el-button>
      </div>
    </el-dialog>
    <!-- 弹窗选择国家 -->
    <sel-country :visible.sync="isShowCountry" @closeDialog="isShowCountry = false" :currentId="currentId"
      :addType="addType" :tplType="formDate.tplType" :editRow="editRow" :currentDetailId="currentDetailId" :createList="createList" :allWeightList="myWeightList"
      v-on:listenGetCountry="receiveGetCountry" />
  </div>
</template>

<script>
import {
  getshipTplV3,
  shipTplV3Add,
  shipTplV3Edit,
  bind, copy, getshipRuleTplV3, shipTplV3Calc
} from "@/api/freight/shippingv3.js";
import { listDistinctCodeByOrder } from "@/api/freight/exchangeRate.js";

import SelCountry from "@/views/freight/shiptplv3/SelCountry.vue";


import moment from 'moment';

export default {
  name: "SubEditDialog",
  props: {
    visible: {
      type: Boolean,
      default: false
    },
    currentId: {
      type: String,
      default: '0'
    },
  },
  computed: {
    isVisible: {
      get() {
        return this.visible;
      },
      set(value) {
        // 可以在这里触发更新父组件的事件或其他逻辑
        this.$emit('update:visible', value);
      }
    },
    feeLabel() {
      return '费用(' + this.formDate.currency + '/KG)'
    }
  },
  components: { SelCountry },
  data() {
    return {
      tagDialogVisible: false,
      isShowCountry: false,
      isShowChannel: false,
      isShowCopy: false,
      isShowCalc: false,
      title: "",
      titleStore: '',
      // 遮罩层
      subLoading: true,
      loadingBtn: false,
      loadingChannelBtn: false,
      loadingCalcBtn: false,
      loadingCopyBtn: false,
      // 显示搜索条件
      showSearch: true,
      // 总条数
      total: 0,
      addRules: {
        name: [
          { required: true, message: "名称不能为空", trigger: "blur" },
          { min: 1, max: 50, message: '长度在 1 到 50 个字符', trigger: 'blur' }
        ],
        currency:[
          { required: true, message: "币种不能为空", trigger: "blur" },
        ]
      },
      // 表格数据
      customerList: [],
      // 查询参数
      queryParams: {
        name: '',
        current: 1,
        size: 10
      },
      formDate: {
        id: '0',
        tplType: 0,
        dt: []
      },
      typeList: [
        { 'id': 0, 'name': '首重和续重' },
        { 'id': 1, 'name': '重量区间' },
      ],
      // 表单参数
      isShow: false,
      openStoreDialog: false,
      currencyList: [],
      storeList: [],
      myWeightList: [],
      subTplList: [],//未来模板列表
      currentDetailId: '0',
      addType: 0,
      createList: [],
      props: {
        multiple: true,
      },
      channelList: [],
      detailChannel: [],
      copyName: '',
      calcList: [],
      regionList: [],
      calc: { region: '', zip: '', tplId: '', weight: '', countryCode: '', result: '' },
      editRow: null,
      channelValue: []
    };
  },
  created() {
    this.getCurrencyList()
  },
  methods: {
    async getCurrencyList() {
      const { data } = await listDistinctCodeByOrder();
      this.currencyList = data.map(item => {
        // item.edit = false;
        return item;
      });
    },
    changeTpl() {
      if (this.formDate.id > 0) {
        return;
      }
      this.myWeightList = [];
    },
    choiseCountry() {
      this.isShowCountry = true;
      // this.currentId = this.formDate.id;
      this.createList = [];
      this.currentId = '0';
      this.currentDetailId = '0';
      this.addType = 0;
      this.editRow = null;
    },
    async receiveGetCountry(query) {
      console.log(query, this.currentId);
      this.myWeightList = query;
      this.isShowCountry = false;
    },
    reduceCalc(el) {
      for (let i = 0; i < this.calcList.length; i++) {
        if (this.calcList[i].countryCode == el.countryCode) {
          var exist = false;
          for (let j = 0; j < this.calcList[i].regionList.length; j++) {
            if (this.calcList[i].regionList[j].region == el.region) {
              exist = true;
              continue;
            }
          }
          if (!exist) {
            if (el.region != '') {
              this.calcList[i].regionList.push({ region: el.region, zip: el.zip });              
            }
          }
          return;
        }
      }
      this.calcList.push({ countryCode: el.countryCode, regionType: el.regionType, countryCn: el.countryCn, 
        regionList: [{ region: el.region, zip: el.zip }] });
    },
    showCalc(scope) {
      this.calcList = [];
      this.regionList = [];
      this.calc = { region: '', zip: '', tplId: '', weight: '', countryCode: '' };
      this.currentId = scope.row.id;
      getshipRuleTplV3(scope.row.id).then(response => {
        var ls = response.data;
        for (let i = 0; i < ls.length; i++) {
          const el = ls[i];
          this.reduceCalc(el);
        }
        console.log(this.calcList);
      });
      this.loadingCalcBtn = false;
      this.isShowCalc = true;
    },
    tryCalc() {
      if (this.calc.countryCode=='') {
        this.$message.error("请选择国家");
        return;
      }
      if (this.calc.weight=='') {
        this.$message.error("请输入重量");
        return;
      }
      if (parseFloat(this.calc.weight) <= 0) {
        this.$message.error("重量不能小于0");
        return;
      }
      this.loadingCalcBtn = true;
      this.calc.result = '计算中'
      shipTplV3Calc({
        countryCode: this.calc.countryCode,
        region: this.calc.region,
        zip: this.calc.zip,
        weight: this.calc.weight,
        tplId: this.currentId
      }).then(response => {
        this.calc.result = response.data;
        this.loadingCalcBtn = false;
      });
    },
    delCusRow(scope) {
      this.myWeightList.splice(this.myWeightList.indexOf(scope.row), 1);
    },
    editCusRow(scope) {
      this.editRow = scope.row;
      this.isShowCountry = true;
      this.addType = 2;
    },
    addCusRow(scope) {
      this.editRow = scope.row;
      this.isShowCountry = true;
      this.addType = 1;
    },
    validateNumber(rule, value, callback) {
      if (!value) {
        callback(new Error('请输入数字'));
      } else if (value < 0 || value > 100) {
        callback(new Error('应在0到100个之间'));
      } else {
        callback();
      }
    },
    parseDict(dict, value, defaultVale) {
      for (let i = 0; i < dict.length; i++) {
        const el = dict[i];
        if (el.id == value) {
          return el.name;
        }
      }
      return defaultVale;
    },

    // 新增
    async submitForm() {
      try {
        const format = 'YYYY-MM-DD';
        if (!!this.formDate.dtBegin) {
          this.formDate.dtBegin = `${moment(this.formDate.dtBegin).format(format)} 00:00:00`
        }else{
          this.formDate.dtBegin = null;
        }
        if (!!this.formDate.dtEnd) {
          this.formDate.dtEnd = `${moment(this.formDate.dtEnd).format(format)} 23:59:59`;
        }else{
          this.formDate.dtEnd = null;
        }
        console.log(this.formDate);
        if (this.formDate.name != null) {
          this.formDate.name = this.formDate.name.trim();
        }
        await this.$refs.addForm.validate();
        if (this.myWeightList.length == 0) {
          this.$message.error("请添加国家");
          return;
        }
        this.formDate.detail = this.myWeightList;
        const id = this.formDate.id;
        if (id == '0' || id == '') {
          this.loadingBtn = true;
          await shipTplV3Add(this.formDate);
          this.$message.success("添加成功");
          this.loadingBtn = false;
        } else {
          this.loadingBtn = true;
          await shipTplV3Edit(this.formDate);
          this.$message.success("编辑成功");
          this.loadingBtn = false;
        }
        this.handleClose();
        this.$emit("listenSaveSub", true);
      } catch (error) {
        console.log(error);
        this.loadingBtn = false;
      }
    },
    // 捕获关闭弹窗
    handleClose() {
      this.isVisible = false
      this.$nextTick(() => {
        this.reset();
        this.$refs.addForm.clearValidate();
      });
    },
    handleCloseCalc() {
      this.isShowCalc = false;
    },
    handleCloseCopy() {
      this.isShowCopy = false;
    },
    // 编辑弹窗
    async openDialog() {
      // this.currentId = scope.row.id;
      this.reset();
      this.title = "修改运费模板-未来";
      // this.currentId = scope.row.id;
      await getshipTplV3(this.currentId).then(response => {
        this.formDate = response.data;
        if (!!this.formDate.dtBegin) {
          this.formDate.dtBegin = moment(this.formDate.dtBegin, 'YYYY-MM-DD');
        }
        if (!!this.formDate.dtEnd) {
          this.formDate.dtEnd =  moment(this.formDate.dtEnd, 'YYYY-MM-DD');
        }
        this.myWeightList = this.formDate.details;
        this.subLoading = false;
      });
    },
    // 表单重置
    reset() {
      this.formDate = {
        id: "",
        dt: [],
        tplType: 0
      };
      this.resetForm("addForm");
    },

    rowActive({ row }) {
      if (!row.active) {
        return "warning-row";
      }
      return "";
    },
    objectSpanMethod({ row, column, rowIndex, columnIndex }) {
      var flg = this.formDate.tplType == 1 ? 8 : 9;
      if (columnIndex === 0 || columnIndex === 1 || columnIndex === 2 || columnIndex === flg) {
        if (rowIndex % 3 === 0) {
          return {
            rowspan: 3,
            colspan: 1
          };
        } else {
          return {
            rowspan: 0,
            colspan: 0
          };
        }
      }
    },
    async excelDown() {
      const data = await getUpdateExcel();
      let blob = new Blob([data], {
        // type: 'application/actet-stream;charset=utf-8'
        type: "application/vnd.ms-excel"
      }); // 构造一个blob对象来处理数据，并设置文件类型
      console.log(blob);
      let a = document.createElement("a"); // 生成一个a标签
      let href = window.URL.createObjectURL(blob); //创建下载的链接
      a.href = href; //指定下载链接
      a.download = "mch_sku.xls"; //指定下载文件名
      // a.setAttribute('download', 'fileName')
      document.body.appendChild(a); //把a标签加到页面中
      a.click(); //触发a标签下载
      document.body.removeChild(a); //下载完成移除元素
      window.URL.revokeObjectURL(href); //释放掉blob对象
    },
  }
};
</script>
<style lang="scss" scoped>
.custom-form-item .el-input,
  .custom-form-item .el-select {
    width: 240px;
  }
  .custom-tooltip {
  white-space: nowrap; /* 保持文本不换行 */
  overflow: hidden; /* 隐藏超出部分 */
  text-overflow: ellipsis; /* 显示省略号 */
  max-width: 100%; /* 设置最大宽度 */
}
</style>
