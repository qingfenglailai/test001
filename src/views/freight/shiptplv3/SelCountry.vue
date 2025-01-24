<template>
  <div class="app-container">
    <el-dialog ref="tagRef" title="选择国家" :visible.sync="visible" :before-close="handleClose" width="70%"
      @opened="openDialog">
      <div v-if="addType === 0"  style="margin-bottom:10px;">
        <el-select style="width: 230px" v-model="selCountryArr" placeholder="请选择国家" size="small" clearable multiple
          filterable>
          <el-option v-for="item in selCountryList" :key="item.countryCode" :label="item.countryCode"
            :value="item.countryCode">
            <span style="float: right; color: #8492a6; font-size: 13px">{{
      item.countryNameCN
    }}</span>
            <span style="float: left">{{ item.countryCode }}</span>
          </el-option>
        </el-select>
        <el-button type="primary" plain icon="el-icon-plus" size="mini"  style="margin-left:10px;" @click="clikSelCountry">添加国家</el-button>
      </div>
      <el-table v-loading="loading" :data="countryList">
        <el-table-column label="国家" align="center" prop="countryCode" min-width="100">
          <template slot-scope="scope">
            {{ scope.row.countryCode }} ({{ parseDict(selCountryList, scope.row.countryCode, scope.row.countryCn) }})
          </template>
        </el-table-column>
        <el-table-column label="省市州" align="center" prop="regionArea" min-width="100">
          <template slot-scope="scope">
            <el-input type="textarea" :rows="2" placeholder="多个省/州/市用&quot;,&quot;分隔" v-model="scope.row.regionArea">
            </el-input>
          </template>
        </el-table-column>
        <el-table-column label="邮编" align="center" prop="zipArea" min-width="100">
          <template slot-scope="scope">
            <el-input type="textarea" :rows="2" placeholder="多个邮政编码或多个邮政编码区间用“,”分隔，区间使用“-”分隔 " v-model="scope.row.zipArea">
              <!-- ，邮政编码区间用“-”分隔，如：123，125，126-128，129-133，邮编开头用“数字+*”表示，如邮编12开头：12* -->
            </el-input>
          </template>
        </el-table-column>
        <el-table-column label="操作" align="center" prop="source" width="100">
          t<template slot-scope="scope">
            <el-button type="text" size="mini" v-if="addType == 0" @click="handleDel(scope.row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-button type="primary" plain icon="el-icon-plus" size="mini"  style="margin:10px 0px;" @click="clikAddWeight">添加重量范围</el-button>
      <el-table v-loading="loading" :data="weightList">
        <el-table-column key="0" label="开始重量(kg)" align="center" prop="weightBegin" min-width="100">
          <template slot-scope="scope">
            <el-input type="number" placeholder="请输入内容" v-model="scope.row.weightBegin">
            </el-input>
          </template>
        </el-table-column>
        <el-table-column key="1" label="结束重量(kg)" align="center" prop="weightEnd" min-width="140">
          <template slot-scope="scope">
            <el-input type="number" placeholder="请输入内容" v-model="scope.row.weightEnd">
            </el-input>
          </template>
        </el-table-column>
        <el-table-column key="20" label="进位制(kg)" align="center" prop="carryBit" min-width="100">
          <template slot-scope="scope">
            <el-input type="number" placeholder="请输入内容" v-model="scope.row.carryBit">
            </el-input>
          </template>
        </el-table-column>
        <el-table-column key="21" label="最低计费重(kg)" align="center" prop="minWeight" min-width="120">
          <template slot-scope="scope">
            <el-input type="number" placeholder="请输入内容" v-model="scope.row.minWeight">
            </el-input>
          </template>
        </el-table-column>
        
        <el-table-column key="2" label="首重(kg)" v-if="tplType == 0" align="center" prop="firstWeight" min-width="100">
          <template slot-scope="scope">
            <el-input type="number" placeholder="请输入内容" v-model="scope.row.firstWeight">
            </el-input>
          </template>
        </el-table-column>
        <el-table-column key="3" label="首重费用" v-if="tplType == 0" align="center" prop="firstWeightFee" min-width="100">
          <template slot-scope="scope">
            <el-input type="number" placeholder="请输入内容" v-model="scope.row.firstWeightFee">
            </el-input>
          </template>
        </el-table-column>
        <el-table-column key="4" label="续重(kg)" v-if="tplType == 0" align="center" prop="stepWeight" min-width="100">
          <template slot-scope="scope">
            <el-input type="number" placeholder="请输入内容" v-model="scope.row.stepWeight">
            </el-input>
          </template>
        </el-table-column>
        <el-table-column key="5" label="续重单价" v-if="tplType == 0" align="center" prop="stepWeightFee" min-width="100">
          <template slot-scope="scope">
            <el-input type="number" placeholder="续重单价" v-model="scope.row.stepWeightFee">
            </el-input>
          </template>
        </el-table-column>
        <el-table-column key="6" label="费用(RMB/KG)" v-if="tplType == 1" align="center" prop="totalAreaFee" min-width="100">
          <template slot-scope="scope">
            <el-input type="number" placeholder="费用(RMB/KG)" v-model="scope.row.totalAreaFee">
            </el-input>
          </template>
        </el-table-column>
        <el-table-column key="7" label="折扣(%)" align="center" prop="discount" min-width="100">
          <template slot-scope="scope">
            <el-input type="number" placeholder="折扣%" v-model="scope.row.discount">
            </el-input>
          </template>
        </el-table-column>
        <el-table-column key="8" label="挂号费" align="center" prop="registerFee" min-width="100">
          <template slot-scope="scope">
            <el-input type="number" placeholder="挂号费用" v-model="scope.row.registerFee">
            </el-input>
          </template>
        </el-table-column>
        <el-table-column key="9" label="其他费用" align="center" prop="otherFee" min-width="100">
          <template slot-scope="scope">
            <el-input type="number" placeholder="其他费用" v-model="scope.row.otherFee">
            </el-input>
          </template>
        </el-table-column>
        <el-table-column key="10" label="操作" align="center" width="100">
          <template slot-scope="scope">
            <el-button type="text" size="mini" @click="handleDetailDel(scope.row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
      <div style="clear: both;"></div>
      <div slot="footer" class="dialog-footer">
        <el-button @click="handleClose">取 消</el-button>
        <el-button type="primary" @click="getSel" :loading="loadingChannelBtn">确 定</el-button>
      </div>

    </el-dialog>
  </div>
</template>

<script>

import {
  getshipTplV3Detail, validate
} from "@/api/freight/shippingv3.js";

import { listCountry } from "@/api/product/country";

export default {
  name: "SelCountry",
  props: {
    visible: {
      type: Boolean,
      default: false
    },
    // 新增类型：全新0，新增1，编辑2
    addType: {
      type: Number,
      default: 0
    },
    // 模板类型
    // 0：续重模板，1：重量区间模板
    tplType: {
      type: Number,
      default: 0
    },
    /**
     * 编辑时候传入的allWeightList的行
     */
    editRow: {
      type: Object,
      default: null
    },
    currentId: {
      type: String,
      default: '0'
    },
    currentDetailId: {
      type: String,
      default: '0'
    },
    /**
     * 创建时候传入的列表
     */
    createList: {
      type: Array,
      default: []
    },
    /**
     * 所有列表
     */
    allWeightList: {
      type: Array,
      default: []
    }
  },
  components: {
  },
  data() {
    return {
      selCountryArr: [],
      selCountryList: [],
      isShow: this.visible,
      loadingChannelBtn: false,
      // 遮罩层
      loading: false,
      // 表格数据
      countryList: [],
      weightList: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      // 查询参数
      queryParams: {
        current: 1,
        size: 10
      },
      // 表单参数
      form: { tagName: '' }
    };
  },
  created() {
    this.getCountry();
    // this.getList();
  },
  methods: {
    parseDict(dict, value, defaultVale) {
      // debugger
      for (let i = 0; i < dict.length; i++) {
        const el = dict[i];
        if (el.countryCode == value) {
          return el.countryNameCN;
        }
      }
      return defaultVale;
    },
    clikSelCountry() {
      this.countryList = []
      this.selCountryArr.forEach(el => {
        this.countryList.push({
          countryCode: el,
          countryCn: el,
          regionArea: '',
          zipArea: ''
        })
      });
    },
    clikAddWeight() {
      this.weightList.push({
        weightBegin: '',
        weightEnd: '',
        firstWeight: '',
        firstWeightFee: '',
        stepWeight: '',
        stepWeightFee: '',
        totalAreaFee: '',
        discount: '',
        registerFee: '',
        otherFee: '',
        carryBit: '',
        minWeight: ''
      })
      if (this.weightList.length > 1) {
        for (let i = 0; i < this.weightList.length - 1; i++) {
          this.weightList[i + 1].weightBegin = (parseFloat(this.weightList[i].weightEnd) + 0.001).toFixed(3)
        }
      }
    },
    async getCountry() {
      const resp = await listCountry();
      this.selCountryList = resp.data;
    },
    handleDel(row) {
      this.countryList.splice(this.countryList.indexOf(row), 1);
    },
    handleDetailDel(row) {
      this.weightList.splice(this.weightList.indexOf(row), 1);
    },
    onSelectAll() {
      this.$refs.tb.clearSelection()
    },
    getSel() {
      // if (this.selCountryArr.length == 0) {
      //   this.$notify.info('请选择国家')
      //   return false;
      // }
      if (this.countryList.length == 0) {
        this.$notify.info('请选择国家')
        return false;
      }
      if (this.weightList.length == 0) {
        this.$notify.info('请添加重量范围')
        return false;
      }
      var rest = this.preChk()
      if (!rest) {
        return;
      }
      var arr = [];
      this.countryList.forEach(el => {
        this.weightList.forEach(elm => {
          arr.push({
            tplId: this.currentId,
            countryCode: el.countryCode,
            countryCn: this.parseDict(this.selCountryList, el.countryCode, ''),
            regionArea: el.regionArea.trim(),
            zipArea: el.zipArea.trim(),
            weightBegin: elm.weightBegin == ''? '0': elm.weightBegin,
            weightEnd: elm.weightEnd == ''? '0': elm.weightEnd,
            carryBit: elm.carryBit == ''? '0': elm.carryBit,
            minWeight: elm.minWeight == ''? '0': elm.minWeight,
            firstWeight: elm.firstWeight == ''? '0': elm.firstWeight,
            firstWeightFee: elm.firstWeightFee == ''? '0': elm.firstWeightFee,
            stepWeight: elm.stepWeight == ''? '0': elm.stepWeight,
            stepWeightFee: elm.stepWeightFee == ''? '0': elm.stepWeightFee,
            discount: elm.discount == ''? '0': elm.discount,
            otherFee: elm.otherFee == ''? '0': elm.otherFee,
            totalAreaFee: elm.totalAreaFee == ''? '0': elm.totalAreaFee,
            registerFee: elm.registerFee == ''? '0': elm.registerFee
          })
        })
      });
      var idx = this.allWeightList.indexOf(this.editRow)
      var target = JSON.parse(JSON.stringify(this.allWeightList))
      if (this.editRow != null && idx>-1 && this.addType == 2) {
        target.splice(idx, 1)
      }
      target = target.concat(arr)
      console.log(target)
      this.loadingChannelBtn = true;
      validate(target).then(res => {
        this.loadingChannelBtn = false
        if (res.code == 200) {
          this.$emit('listenGetCountry', res.data)
        } else {
          this.loadingChannelBtn = false
          this.msgError(res.msg);
        }
      }).catch(err => {
        this.loadingChannelBtn = false
      })
    },
    preChk() {
      var ls = this.weightList;
      for (let i = 0; i < ls.length; i++) {
        const m = ls[i];
        if (!m.weightBegin) {
          this.msgError("开始重量不能为空");
          return false;
        }
        if (!m.weightEnd) {
          this.msgError("结束重量不能为空");
          return false;
        }
        if (this.tplType == 0) {
          if (!m.firstWeight) {
            this.msgError("首重不能为空");
            return false;
          }
          if (!m.firstWeightFee) {
            this.msgError("首重费用不能为空");
            return false;
          }
          if (!m.stepWeight) {
            this.msgError("续重不能为空");
            return false;
          }
          if (m.stepWeight=='0') {
            this.msgError("续重不能为0");
            return false;
          }
          if (!m.stepWeightFee) {
            this.msgError("续重单价不能为空");
            return false;
          }
          if (m.stepWeightFee=='0') {
            this.msgError("续重单价不能为0");
            return false;
          }
        } else {
          if (!m.totalAreaFee) {
            this.msgError("费用(RMB/KG)不能为空");
            return false;
          }
        }
        if (!m.discount) {
          this.msgError("折扣不能为空");
          return false;
        }
        if (!m.registerFee) {
          this.msgError("挂号费用不能为空");
          return false;
        }
        if (!m.otherFee) {
          this.msgError("其他费用不能为空");
          m.otherFee = 0;
          // return false;
        }
        if (parseFloat(m.weightBegin) > parseFloat(m.weightEnd)) {
          this.msgError("开始重量不能大于结束重量");
          return false;
        }
        if (parseFloat(m.weightBegin) < 0) {
          this.msgError("开始重量不能小于0");
          return false;
        }
        if (parseFloat(m.weightEnd) < 0) {
          this.msgError("结束重量不能小于0");
          return false;
        }
        if (this.tplType == 0) {
          if (parseFloat(m.firstWeight) < 0) {
            this.msgError("首重不能小于0");
            return false;
          }
          if (parseFloat(m.firstWeightFee) < 0) {
            this.msgError("首重费用不能小于0");
            return false;
          }
          if (parseFloat(m.stepWeight) < 0) {
            this.msgError("续重不能小于0");
            return false;
          }
          if (parseFloat(m.stepWeightFee) < 0) {
            this.msgError("续重单价不能小于0");
            return false;
          }
        } else {
          if (parseFloat(m.totalAreaFee) < 0) {
            this.msgError("费用(RMB/KG)不能小于0");
            return false;
          }
        }
        if (parseFloat(m.discount) < 0) {
          this.msgError("折扣不能小于0");
          return false;
        }
        if (parseFloat(m.otherFee) < 0) {
          this.msgError("其他费用不能小于0");
          return false;
        }
        if (parseFloat(m.registerFee) < 0) {
          this.msgError("挂号费用不能小于0");
          return false;
        }
      }
      for (let i = 0; i < ls.length - 1; i++) {
        const m1 = ls[i];
        const m2 = ls[i + 1];
        if (parseFloat(m1.weightEnd) >= parseFloat(m2.weightBegin)) {
          this.msgError("区间不能重叠:" + m1.weightEnd + "~" + m2.weightBegin);
          return false;
        }
      }
      return true;
    },
    openDialog() {
      // this.getList()
      this.selCountryArr = [];
      this.countryList = [];
      this.weightList = [];
      const el = this.editRow;
      if (el != null) {
        this.countryList.push({
          countryCode: el.countryCode,
          countryCn: el.countryCn,
          regionArea: el.regionArea,
          zipArea: el.zipArea
        })
        if (this.addType == 2) {
          this.weightList.push(el)          
        }
        this.loading = false;
      }
    },
    existInCountryList(item) {
      for (let i = 0; i < this.countryList.length; i++) {
        const el = this.countryList[i];
        if (el.countryCode == item.countryCode) {
          return true;
        }
      }
      return false;
    },
    /** 查询列表 */
    async getList() {
      return;
    },
    // 取消按钮
    cancel() {
      this.open = false;
      this.reset();
    },
    // 表单重置
    reset() {
      this.form = {
      };
      this.resetForm("form");
    },
    handleClose() {
      this.$emit('closeDialog')
    },
  }
};
</script>

<style scoped="scoped"></style>