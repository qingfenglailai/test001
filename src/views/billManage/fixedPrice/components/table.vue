<template>
  <div>
    <div class="action-bar" ref="butonRef">
      <el-button type="primary" size="mini" @click="batchUpdateTpl()"
        :loading="batchUpdateTplLoading">更新一口价</el-button>
        <el-button type="primary" size="mini" @click="batchUpdateConfirm()"
        :loading="batchConfirmLoading">一键确认</el-button>
        <el-button type="primary" size="mini" @click="batchUpdateCancelFee()"
        :loading="batchCancelFeeLoading">一键取消</el-button>
      <el-button type="primary" size="mini" @click="batchUpdate()">批量修改</el-button>
      <el-button type="primary" size="mini" @click="batchReCalc()"
        :loading="batchReCalcLoading">重算产品费</el-button>
      <el-button type="primary" size="mini" @click="importExcel()">导入</el-button>
      <el-button type="primary" size="mini" @click="exportExcel()">导出</el-button>
      <el-button type="primary" size="mini" @click="exportCustomerExcel()" :loading="exportCustLoading">导出客户一口价</el-button>
      <el-button type="warning" size="mini" @click="batchUpdateCacnel()"
                 :loading="batchCancelLoading">一键失效</el-button>
      <el-badge :value="expireTotal" :max="99" class="margin-left15">
        <el-button type="text" @click="handleGetCostStatus">即将过期报价</el-button>
      </el-badge>
      <el-tooltip class="item" v-if="isRoleByYWZL"
                  effect="dark" content="该页面新增了客户数据权限，找不到对应客户的，请联系你组长到客户管理--人员信息中添加对应的BS即可！" placement="top">
        <span style="float: right;color: #F56C6C;cursor: pointer;">说 明</span>
      </el-tooltip>
      <span >
         <el-tooltip class="item" effect="dark" content="该页面新增了客户数据权限，找不到对应客户的，请联系你组长到客户管理--人员信息中添加对应的BS即可！" placement="top">说 明</el-tooltip>
      </span>

    </div>
    <el-tabs v-model="costStatus" @tab-click="costStatusChange" ref="tabsRef">

      <el-tab-pane label="已确认" name="1"></el-tab-pane>
      <el-tab-pane label="待确认" name="0"></el-tab-pane>
      <el-tab-pane label="全部" name="-1"></el-tab-pane>
      <el-tab-pane label="已失效" name="2"></el-tab-pane>

    </el-tabs>
    <el-table v-loading="tableLoading" ref="table" :data="tableData" :height="maxHeight"
      @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="50" fixed="left">
      </el-table-column>
      <el-table-column label="id/重算状态" prop="id" min-width="200px" show-overflow-tooltip>
        <template slot-scope="scope">
          <span>{{scope.row.id}}</span>
          <br/>
          <span>{{scope.row.needUpdate==1?'计算中':'计算完成'}}</span>
        </template>
      </el-table-column>
      <el-table-column label="客户" prop="cusName" min-width="140px" show-overflow-tooltip>
        <template slot-scope="scope">
          <p class="pd0-mg0">{{ scope.row.cusName }}</p>
          <el-popover
            placement="top-start"
            popper-class="poperbox"
            trigger="hover"
            @show="handleHoverPopver(scope.row)">
            <template #default>
              {{ popoverContent  }}
            </template>
            <el-button type="text" slot="reference">采购备注</el-button>
          </el-popover>
        </template>
      </el-table-column>
      <el-table-column label="客户平均利润率" align="center" prop="totalCost" width="140">
        <template slot-scope="scope">
          {{ parseFloat(scope.row.perProfit).toFixed(2) }} %<br/>
          <el-link type="primary" @click="showProfit(scope.row.cusId)">各国平均</el-link>
        </template>
      </el-table-column>
      <el-table-column label="状态" prop="costStatusText" min-width="70px" show-overflow-tooltip>
      </el-table-column>
      <el-table-column label="商品信息" prop="productInfo" min-width="140px" show-overflow-tooltip>
        <template slot-scope="scope">
          <span v-html="productShow(scope)"></span>
        </template>
      </el-table-column>
      <el-table-column label="来源单号" prop="outerOrderNo" min-width="140px" show-overflow-tooltip>
        <template slot-scope="scope">
          <span>{{ scope.row.outerOrderNo }}</span><br />
          <span>{{ scope.row.orderNo }}</span>
        </template>
      </el-table-column>
      <el-table-column label="国家 | 邮编" prop="cn" min-width="140px" show-overflow-tooltip>
        <template slot-scope="scope">
          <span>{{ scope.row.countryCode }}</span> | <span>{{ scope.row.zipArea }}</span>
        </template>
      </el-table-column>
      <el-table-column label="最终重量(kg)" prop="weight" min-width="120px" show-overflow-tooltip>
      </el-table-column>
      <el-table-column label="发货方式" prop="smCode" min-width="140px" show-overflow-tooltip>
        <template slot-scope="scope">
        {{ scope.row.smCode }}
        <span v-if="scope.row.costStatus == 0">
          <span class="afterChange" v-if="scope.row.smCode != scope.row.smCodeChange && scope.row.smCodeChange != null && scope.row.smCodeChange !=''">
            <br /> 改为: {{ scope.row.smCodeChange }}
          </span>
        </span>
        </template>
      </el-table-column>
      <el-table-column label="运费模板 | 有效期" prop="cn_1" min-width="220px" show-overflow-tooltip>
        <template slot-scope="scope">
          <div v-if="scope.row.isEditing">
            <el-select v-model="editInfo.shipTplId" filterable single collapse-tags placeholder="请选择模板">
              <el-option v-for="item in importTplList" :key="item.id" :label="item.name" :value="item.id"
                @click.native="tplChange(scope.row, item)">
              </el-option>
            </el-select>
            <br /> <span class="timeCls">{{ convertDt(scope.row.dtBegin) }}~{{ convertDt(scope.row.dtEnd, true) }} ({{ tplUseStatus(scope.row.currentDt, scope.row.dtBegin, scope.row.dtEnd) }})</span>
          </div>
          <div v-else>
            <span v-if="scope.row.costStatus == 0">
              <span>{{ scope.row.shipTplName }}</span> <br />
              <span class="timeCls">{{ convertDt(scope.row.dtBegin) }}~{{ convertDt(scope.row.dtEnd, true) }} ({{ tplUseStatus(scope.row.currentDt, scope.row.dtBegin, scope.row.dtEnd) }})</span>
              <span class="afterChange" v-if="scope.row.shipTplChangeId != null && scope.row.shipTplChangeId != 0 && scope.row.shipTplId != scope.row.shipTplChangeId">
                <br /> 改为: {{ scope.row.shipTplChangeName }}<br/>
                <span class="timeCls">
                {{ convertDt(scope.row.changeDtBegin) }}~{{ convertDt(scope.row.changeDtEnd, true) }} ({{ tplUseStatus(scope.row.currentDt, scope.row.changeDtBegin, scope.row.changeDtEnd) }})
                </span>
              </span>
            </span>
            <div v-else>
              <span>{{ scope.row.shipTplName }}</span> <br />
              <span class="timeCls">{{ convertDt(scope.row.dtBegin) }}~{{ convertDt(scope.row.dtEnd, true) }} ({{ tplUseStatus(scope.row.currentDt, scope.row.dtBegin, scope.row.dtEnd) }})</span>
            </div>
          </div>
        </template>
      </el-table-column>
      <el-table-column label="币种" prop="currency" min-width="75px" show-overflow-tooltip>
      </el-table-column>
      <el-table-column label="产品费" align="center" width="120">
        <template slot-scope="scope">
          <el-input style="width: 80px;" v-if="scope.row.isEditing" size="mini" v-model="editInfo.productCost"
            type="number"></el-input>
          <span v-else>
            {{ scope.row.productCost }}
            <span v-if="scope.row.costStatus == 0">
              <span class="afterChange" v-if="scope.row.productCostChange != scope.row.productCost && scope.row.productCostChange != null">
                <br /> 改为: {{ scope.row.productCostChange }}
              </span>
            </span>
          </span>
        </template>
      </el-table-column>
      <el-table-column label="备货产品费" align="center" width="120">
        <template slot-scope="scope">
          <span >{{ scope.row.stockedProductFee }}</span>
          <span v-if="scope.row.costStatus == 0">
              <span class="afterChange" v-if="scope.row.stockedProductFeeChange != scope.row.stockedProductFee && scope.row.stockedProductFeeChange != null">
                <br /> 改为: {{ scope.row.stockedProductFeeChange }}
              </span>
            </span>
        </template>
      </el-table-column>
      <el-table-column label="打包费" align="center" width="120">
        <template slot-scope="scope">
          <el-input style="width: 80px;" v-if="scope.row.isEditing" size="mini" v-model="editInfo.packingCost" type="number"></el-input>
          <!-- <el-input style="width: 80px;" v-if="scope.row.isEditing && scope.row.packingCostChange != null" size="mini" v-model="scope.row.packingCostChange" type="number"></el-input> -->
          <span v-else>
            {{ scope.row.packingCost }}
            <span v-if="scope.row.costStatus == 0">
              <span class="afterChange" v-if="scope.row.packingCostChange != scope.row.packingCost && scope.row.packingCostChange != null">
                <br /> 改为: {{ scope.row.packingCostChange }}
              </span>
            </span>
          </span>
        </template>
      </el-table-column>
      <el-table-column label="定制费" align="center" width="120">
        <template slot-scope="scope">
          <el-input style="width: 80px;" v-if="scope.row.isEditing" size="mini" v-model="editInfo.customizedCost"
            type="number"></el-input>
          <span v-else>
            {{ scope.row.customizedCost }}
            <span v-if="scope.row.costStatus == 0">
              <span class="afterChange" v-if="scope.row.customizedCostChange != scope.row.customizedCost && scope.row.customizedCostChange != null">
                <br /> 改为: {{ scope.row.customizedCostChange }}
              </span>
            </span>
          </span>
        </template>
      </el-table-column>
      <el-table-column label="税费" align="center" width="220">
        <template slot-scope="scope">
          <el-input v-if="scope.row.isEditing" size="mini" style="width: 80px;" v-model="editInfo.tax"
            type="number"></el-input>
          <span v-else>
            {{ scope.row.tax }}
            <span v-if="scope.row.costStatus == 0">
              <span class="afterChange" v-if="scope.row.taxChange != scope.row.tax && scope.row.taxChange != null">
                <br /> 改为: {{ scope.row.taxChange }}
              </span>
            </span>
          </span>
        </template>
      </el-table-column>
      <el-table-column label="运费" align="center" width="220">
        <template slot-scope="scope">
          <div>
            <div v-if="scope.row.isEditing">
              <el-input size="mini" style="width: 80px;" v-model="editInfo.shippingCost"
              type="number" @input="updateShippingCostProfitRate(scope.row)"></el-input>
              <!-- 运费试算 * (1 + 利润率 %) / 汇率 ) -->
              <p>{{ editInfo.shipCalc }} * (1 + {{ editInfo.shippingCostProfit }} %) /
              {{ scope.row.rate }}</p>
              <!-- <p>
                利润率：
                <el-input v-if="scope.row.isEditing" size="mini" style="width: 80px;text-align: center!important;"
                  v-model="editInfo.shippingCostProfit" type="number" @input="updateShippingCost(scope.row)"
                  @blur="updateShippingCost(scope.row)"></el-input>
                <span v-else>{{ scope.row.shippingCostProfit }}</span>
                <span>%</span>
              </p> -->
              <p>
                汇率：{{ scope.row.rate }}
              </p>
            </div>
            <div v-else>
              <p>{{ scope.row.shippingCost }}
                <span class="afterChange" v-if="scope.row.shippingCostChange!=null && scope.row.shippingCost != scope.row.shippingCostChange">改为：{{ scope.row.shippingCostChange }}</span></p>
              <p v-if="scope.row.shippingCostChange==null">
                {{ scope.row.shippingCostCalc }} * (1 + {{ (scope.row.shippingCostProfit == null ? 'NULL':scope.row.shippingCostProfit) }} %) / {{ scope.row.rate }}
              </p>
              <p v-if="scope.row.shippingCostChange!=null">
                {{ scope.row.shippingCostCalc }} * (1 + {{ scope.row.shippingCostProfitChange==null?(scope.row.shippingCostProfit == null ? 'NULL':scope.row.shippingCostProfit):(scope.row.shippingCostProfitChange==null?'NULL':scope.row.shippingCostProfitChange) }} %) / {{ scope.row.rate }}
              </p>
              <!-- <p>
                利润率：
                <span>{{ scope.row.shippingCostProfit }} %
                  <span class="afterChange" v-if="scope.row.shippingCostProfitChange!=null"> 改为：{{ scope.row.shippingCostProfitChange }} %</span></span>
              </p> -->
              <p>
                汇率：{{ scope.row.rate }}
              </p>
            </div>
          </div>
        </template>
      </el-table-column>
      <el-table-column label="运费利润率" align="center" prop="totalCost">
        <template slot-scope="scope">
          <el-input v-if="scope.row.isEditing" size="mini" style="width: 80px;text-align: center!important;"
                  v-model="editInfo.shippingCostProfit" type="number" @input="updateShippingCost(scope.row)"
                  @blur="updateShippingCost(scope.row)"></el-input>
                <span v-else>{{ (scope.row.shippingCostProfit == null ? 'NULL':scope.row.shippingCostProfit) }}</span>
                <span>%</span>
          <span class="afterChange" v-if="scope.row.shippingCostProfitChange!=null"> 改为：{{ scope.row.shippingCostProfitChange }} %</span>
        </template>
      </el-table-column>
      <el-table-column label="总费用" align="center" width="140" prop="totalCost">
        <template slot-scope="scope">
          <!-- {{totalCost[scope.$index]}} -->
          <p>{{ calcTotal(scope.row) }}</p>
          <p v-if="scope.row.costStatus == 0 && !scope.row.isEditing" class="afterChange">改为：{{ scope.row.totalCostChange }}</p>
        </template>
      </el-table-column>
      <!-- <el-table-column label="采购利润|利润率" align="center" width="220" :show-overflow-tooltip="true">
        <template slot-scope="scope">
          <p>{{ scope.row.buyProfit }}</p>
          <p>{{ scope.row.buyProfitPercent }} %</p>
        </template>
      </el-table-column> -->
      <!-- <el-table-column label="运费利润|利润率" align="center" width="220" :show-overflow-tooltip="true">
        <template slot-scope="scope">
          <p>{{scope.row.shipProfit}}</p>
          <p>{{scope.row.shipProfitPercent}} %</p>
        </template>
      </el-table-column> -->
      <el-table-column label="修改人|修改时间" prop="gmtCreate" min-width="150px" show-overflow-tooltip>
        <template slot-scope="scope">
          <p>{{ scope.row.gmtModifyName }}</p>
          <p>{{ scope.row.gmtModified }}</p>
        </template>
      </el-table-column>
      <el-table-column label="确认人|确认时间" prop="gmtBalanceName" min-width="150px" show-overflow-tooltip>
        <template slot-scope="scope">
          <p>{{ scope.row.gmtConfirmName }}</p>
          <p>{{ scope.row.gmtConfirm }}</p>
        </template>
      </el-table-column>
      <el-table-column label="剩余过期时间" prop="gmtBalance" min-width="150px" show-overflow-tooltip>
        <template slot-scope="scope">
          <p></p>
          <p>{{ scope.row.gmtDeadLine }}</p>
        </template>
      </el-table-column>

      <el-table-column label="操作" prop="title" width="140px" fixed="right">
        <template slot-scope="{ row }">
          <template>
            <div v-if="row.costStatus != 2 && row.isEditing">
              <el-button type="text" @click="saveChangeRow(row)">保存</el-button>
              <el-button type="text" @click="cancelSaveChangeRow(row)">取消</el-button>
            </div>
            <div v-if="row.costStatus != 2 && !row.isEditing">
              <el-button type="text" @click="editChangeRow(row)">编辑</el-button>
            </div>
            <div v-if="row.costStatus === 0">
              <el-button type="text" @click="confirmOrder(row.id)">确认</el-button>
              <el-button type="text" @click="confirmCancel(row.id)">取消改价</el-button>
            </div>
            <el-button v-if="row.costStatus != 2" type="text" @click="cancelOrder(row.id)">标记失效</el-button>
          </template>
        </template>
      </el-table-column>
    </el-table>
    <pagination v-if="paginationData.total > 0" :total="paginationData.total" :page.sync="paginationData.page"
      :limit.sync="paginationData.size" @pagination="paginationChange" :page-sizes="[100,200,300]"/>

    <ChangeFeeBatchDlg :show.sync="batchUpdateShow" :idList="ids" :searchCondition="searchCondition" @save="search"></ChangeFeeBatchDlg>
    <ImportExcelDlg :show.sync="importExcelShow" :customerList="customerList" @save="search" v-on:importRefreshSearch="importRefreshSearch"></ImportExcelDlg>
    <el-dialog title="当前所有国家利润" :visible.sync="tagDialogVisible" width="350px;">
        <div style="max-height: 400px;overflow-y: scroll;">
          <table class="detail-table">
          <tr>
            <th width="100">国家</th>
            <th width="100">系统建议</th>
            <th width="180">各国平均</th>
          </tr>
          <tr v-for="(item, i) in countryProfitList" :key="i">
            <td>{{ item.countryCode }}-{{ item.countryCn }}</td>
            <td>{{ item.profitSystem }}</td>
            <td>
              <el-radio-group v-model="item.modifyFlg">
                <el-radio :label="0">系统建议</el-radio>
                <el-radio :label="1">自定义</el-radio>
              </el-radio-group>
              <el-input :disabled="item.modifyFlg == 0" v-model="item.profitCus" size="mini" style="width: 120px;text-align: center!important;margin-right:10px;"
                  type="number"></el-input>
              <el-button type="primary" size="mini" @click="updateCountryProfit(item)">保存</el-button>
            </td>
          </tr>
        </table>
        </div>
    </el-dialog>
    <!-- 确认一口价时，检测到一口价有采购报价的一口价时（一口价中有采购编号）-->
    <el-dialog title="确认一口价" :visible.sync="confirmModelInfo.show" width="500px" :before-close="handleCancelByYKJ">
      <el-form :model="confirmModelInfo.form"  ref="ruleForm" label-width="30px" class="demo-ruleForm">
        <div class="dmoform-box1">注意：系统检测到确认的一口价中包含采购报价，请确认是否失效现有除采购报价之外的所有一口价？</div>
        <el-form-item  prop="isFlg">
          <el-checkbox-group v-model="confirmModelInfo.form.isFlg">
            <el-checkbox label="除待确认采购报价之外的所有一口价全部失效" name="type"></el-checkbox>
          </el-checkbox-group>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
          <el-button size="small" @click="handleCancelByYKJ">取 消</el-button>
          <el-button size="small" type="primary" @click="handleConfirmByYKJ">确 定</el-button>
       </span>
    </el-dialog>
  </div>
</template>
<script>
import ChangeFeeBatchDlg from "./changeFeeBatchDlg.vue";
import ImportExcelDlg from "./importExcelDlg.vue";
import moment from 'moment';
import { calculate } from "@/utils/calculate";
import store from "@/store";
import {
  systemFixedPricePage,
  systemFixedPriceChangeFee, systemFixedPriceConfirmOrder,
  systemFixedPriceCancelOrder, systemFixedPriceCancelChangeFee,
  systemFixedPriceBatchUpdateTpl, exportTpl,systemFixedPriceBatchConfirm,
  systemFixedPriceBatchReCalc,
  systemFixedPriceBatchCancelFee,systemFixedPriceBatchCancel,
  systemCustomerCountryProfitList,exportCustomerTpl,updateCountryProfitApi, exportCustomerSimple
} from "@/api/billManage/fixedPrice";
import pdfMake from 'pdfmake/build/pdfmake';
import pdfFonts from 'pdfmake/build/vfs_fonts';

import { getShipTplV3BySmCode, shipTplV3Calc } from "@/api/freight/shippingv3.js";
import axios from 'axios';
import { getToken } from '@/utils/auth'
import {
  quotationPurchaseNoteById
} from "@/api/productLib/quotation";
import {
  getClintInfo,
  getTableFoot,
  getTbHead,
  getTblist
} from "@/api/productLib/testindex";
const baseUrl = process.env.VUE_APP_BASE_API

export default {
  name: "SyncRecord",
  components: {
    ChangeFeeBatchDlg,
    ImportExcelDlg
  },
  data() {
    return {
      popoverContent: '', // 采购备注
      tagDialogVisible: false,
      expireTotal: 0,
      batchUpdateTplLoading: false,
      batchConfirmLoading: false,
      batchCancelFeeLoading: false,
      exportCustLoading: false,
      batchCancelLoading: false,
      batchReCalcLoading: false,
      batchUpdateShow: false,
      importExcelShow: false,
      paginationData: {
        page: 1,
        size: 100,
        total: 0
      },
      editRow: null,
      editInfo: {
        shipTplId: null,
        productCost: null,
        packingCost: null,
        customizedCost: null,
        tax: null,
        shippingCost: null,
        shippingCostProfit: null,
        shipCalc: null
      },
      searchParams: {},
      costStatus: "1",
      tableLoading: false,
      maxHeight: 100,
      tableData: [],

      editDialogData: {
        show: false,
        data: null
      },
      selected: [],
      importTplList: [],
      ids: [],
      searchCondition: {},
      countryProfitList: [],
      cusProfit: {},
      confirmModelInfo:{
        show: false,
        form:{
          isFlg: false,
          ids: []
        }
      }, // 确认一口价弹窗
    };
  },
  props: {
    customerList: Array
  },
  watch: {
  },
  mounted() {
    this.getCostExpire();
    window.addEventListener('resize', this.resizeTableHeight);
    this.resizeTableHeight()
  },
  computed:{
    isRoleByYWZL(){
      let isFlg = false;
      let userInfo = store.state.user.userInfo;
      if(userInfo && userInfo.roles) {
        userInfo.roles.forEach(item => {
          if (item.roleKey === "ywzhuli") {
            isFlg = true;
          }
        })
      }
      return isFlg
    }
  },
  beforeDestroy() {
    window.removeEventListener('resize', this.resizeTableHeight);
  },
  methods: {
    // 动态初始化表格高度
    resizeTableHeight(){
      let _this = this;
      let t = setTimeout(()=>{
        clearTimeout(t);
        this.$nextTick(()=>{
          let btnH = _this.$refs.butonRef.offsetHeight;
          let tbsH = _this.$refs.tabsRef.$el.offsetHeight;
          let queyH = document.querySelector('.formbox').offsetHeight;
          _this.maxHeight = `calc(100vh - ${(btnH + tbsH + queyH + 185)}px)` ;
        })
      },300)

    },

    updateCountryProfit(item){
      updateCountryProfitApi(item).then(resp => {
        this.$message.success("更新成功！");
      }).finally(() => {
        // this.batchUpdateTplLoading = false;
      });
    },
    showProfit(cusId){
      systemCustomerCountryProfitList(cusId).then(response => {
        this.countryProfitList = response.data;
        this.tagDialogVisible = true;
      });
    },
    tplUseStatus(now, begin, end){
      var aNow = moment(now).unix();
      var aBegin = null;
      var aEnd = null;
      if(begin !=null){
        aBegin = moment(begin).unix();
      }
      if(end !=null){
        aEnd = moment(end).unix();
      }
      if (begin != null && end != null) {
            if (aBegin<=aNow && aEnd >=aNow) {
                return '已生效';
            }
        }
        if (begin != null && end == null && aBegin<=aNow ) {
            return '已生效';
        }
        if (begin == null && end != null && aEnd >=aNow) {
            return '已生效';
        }
        if (begin != null && aBegin > aNow) {
            return '未生效';
        }
        return '已失效';
      },
    tplChange(row, item) {

      // console.log(row,item)
      shipTplV3Calc({
        countryCode: row.countryCode,
        region: '',
        zip: row.zipArea,
        weight: row.weight,
        tplId: row.shipTplId
      }).then(response => {
        row.shippingCostCalc = response.data;
        row.dtBegin = item.dtBegin;
        row.dtEnd = item.dtEnd;
      });
    },
    updateShippingCostProfitRate(row) {
      var calc = this.editInfo.shipCalc;
      if (calc <= 0) {
        this.$message.error("运费试算为0，不合法，请选择合适的运费模板");
        return;
      }
      let shippingCostProfit = parseFloat(this.editInfo.shippingCost);
      shippingCostProfit = calculate.multiply(shippingCostProfit, parseFloat(row.rate));
      shippingCostProfit = calculate.multiply(shippingCostProfit, 100);
      shippingCostProfit = calculate.divide(shippingCostProfit, parseFloat(calc));

      shippingCostProfit = calculate.subtract(shippingCostProfit, 100);
      row.shippingCostProfit = shippingCostProfit.toFixed(2)
      this.editInfo.shippingCostProfit = shippingCostProfit.toFixed(2);
      console.log(this.editInfo.shippingCostProfit)
    },
    updateShippingCost(row) {
      var calc = this.editInfo.shipCalc;
      // debugger;
      // let shippingCost = parseFloat(row.shippingCostCalc) * (parseFloat(row.shippingCostProfit) + 100) * parseFloat(row.rate) / 100;
      let shippingCost = calculate.multiply(parseFloat(calc), (parseFloat(this.editInfo.shippingCostProfit) + 100));
      shippingCost = calculate.divide(shippingCost, parseFloat(row.rate));
      shippingCost = calculate.divide(shippingCost, 100);
      row.shippingCost = shippingCost.toFixed(2);
      this.editInfo.shippingCost = shippingCost.toFixed(2);
      // var r = calc * (100 + parseFloat(this.editInfo.shippingCostProfit)) / (100 * row.rate)
      // console.log(this.editInfo.shippingCost ,r)
    },
    convertDt(date, isEnd) {
      if (date == null || date == '') {
        return isEnd? '永远': '';
      }
      const format = 'YYYY-MM-DD';
      return moment(date).format(format);
    },
    batchUpdateTpl() {
      var ts = this.$refs['table'].selection;
      this.ids = [];
      ts.forEach(m => {
        this.ids.push(m.id);
      })
      if (this.ids.length == 0) {
        return this.$message.warning('请先选择行');
      }
      this.$confirm("当前操作会更新选中的数据的一口价为最新的，是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      })
        .then(() => {
          this.batchUpdateTplLoading = true;
            systemFixedPriceBatchUpdateTpl(this.ids).then(resp => {
              this.$message.success("更新成功！");
              this.search();
            }).finally(() => {
              this.batchUpdateTplLoading = false;
            });
        });
    },
    batchUpdateConfirm() {

      var sc = this.$parent.$refs.searchComponent.searchParams;
      this.searchCondition = sc;
      var ts = this.$refs['table'].selection;
      this.ids = [];
      var cusIds = [];
      ts.forEach(m => {
        this.ids.push(m.id);
        if (cusIds.indexOf(m.cusId) < 0) {
          cusIds.push(m.cusId);
        }
      })
      if (this.ids.length == 0) {
        // return this.$message.warning('请先选择行');
        if(this.isObjectEmpty(sc)){
          return this.$message.warning('请选择条件或者勾选数据再操作');
        }
      }

      // 确认一口价时，检测到一口价有采购报价的一口价时（一口价中有采购编号）
      // 如果走检索条件判断 需要通过接口查询返回结果判断是否显示弹框
      this.confirmModelInfo.show = true;
      return


      this.$confirm("当前操作会确认选中的数据，是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      })
        .then(() => {
          this.batchConfirmLoading = true;
          systemFixedPriceBatchConfirm({ids:this.ids, cusIds: cusIds, query: sc}).then(resp => {
              this.$message.success("确认成功！");
              this.search(this.searchCondition);
            }).finally(() => {
              this.batchConfirmLoading = false;
            });
        });
    },
    batchReCalc(){
      var sc = this.$parent.$refs.searchComponent.searchParams;
      this.searchCondition = sc;
      var ts = this.$refs['table'].selection;
      this.ids = [];
      var cusIds = [];
      ts.forEach(m => {
        this.ids.push(m.id);
        if (cusIds.indexOf(m.cusId) < 0) {
          cusIds.push(m.cusId);
        }
      })
      if (this.ids.length == 0) {
        // return this.$message.warning('请先选择行');
        if(this.isObjectEmpty(sc)){
          return this.$message.warning('请选择条件或者勾选数据再操作');
        }
      }
      this.$confirm("当前操作会确认选中的数据，是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      })
        .then(() => {
          this.batchReCalcLoading = true;
          systemFixedPriceBatchReCalc({ids:this.ids, cusIds: cusIds, query: sc}).then(resp => {
              this.$message.success("确认成功！");
              this.search(this.searchCondition);
            }).finally(() => {
              this.batchReCalcLoading = false;
            });
        });
    },
    batchUpdateCacnel() {
      var ts = this.$refs['table'].selection;
      this.ids = [];
      ts.forEach(m => {
        this.ids.push(m.id);
      })
      if (this.ids.length == 0) {
        return this.$message.warning('请先选择行');
      }
      this.$confirm("当前操作会失效选中的数据，是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      })
        .then(() => {
          this.batchCancelLoading = true;
          systemFixedPriceBatchCancel(this.ids).then(resp => {
              this.$message.success("确认成功！");
              this.search();
            }).finally(() => {
              this.batchCancelLoading = false;
            });
        });
    },
    batchUpdateCancelFee() {
      var ts = this.$refs['table'].selection;
      this.ids = [];
      ts.forEach(m => {
        this.ids.push(m.id);
      })
      if (this.ids.length == 0) {
        return this.$message.warning('请先选择行');
      }
      this.$confirm("当前操作会取消选中的数据，是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      })
        .then(() => {
          this.batchCancelFeeLoading = true;
          systemFixedPriceBatchCancelFee(this.ids).then(resp => {
              this.$message.success("确认成功！");
              this.search();
            }).finally(() => {
              this.batchCancelFeeLoading = false;
            });
        });
    },
    isObjectEmpty(obj) {
      for (let key in obj) {
        if (obj.hasOwnProperty(key)) {
          const value = obj[key];
          if (value !== null && value !== undefined && value !== '' && !(Array.isArray(value) && value.length === 0)) {
            return false;
          }
        }
      }
      return true;
    },
    batchUpdate() {
      var sc = this.$parent.$refs.searchComponent.searchParams;
      console.log(sc);
      var ts = this.$refs['table'].selection;
      this.ids = [];
      this.searchCondition = sc;
      ts.forEach(m => {
        this.ids.push(m.id);
      })
      if (this.ids.length == 0) {
        //return this.$message.warning('请先选择行');
        if(this.isObjectEmpty(sc)){
          return this.$message.warning('请选择条件或者勾选数据再操作');
        }
      }
      this.batchUpdateShow = true;
    },
    importExcel() {
      this.importExcelShow = true;
    },
    exportExcel() {
      var sc = this.$parent.$refs.searchComponent.searchParams;
      var ts = this.$refs['table'].selection;
      this.ids = [];
      ts.forEach(m => {
        this.ids.push(m.id);
      });
      var tip = '';
      if (this.ids.length == 0) {
        // return this.$message.warning('请先选择行');
        if(this.isObjectEmpty(sc)){
          return this.$message.warning('请选择条件或者勾选数据再操作');
        }else{
          if (this.costStatus !== "-1") {
            sc.Status = this.costStatus;
          }
        }
      }
      if (this.ids.length > 0) {
        tip = '是否导出当前选中记录？';
      } else {
        tip = '是否依据当前查询条件进行数据导出？';
      }
      this.$confirm(tip, "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      })
        .then(() => {
          const data = {
            ...sc,
            ids: this.ids
          };
          this.dtExport(data);
        });
    },
    async dtExport(query) {
      const data = await exportTpl(query);
      var name = "一口价";
      let blob = new Blob([data], {
        type: 'application/vnd.ms-excel'
      }); // 构造一个blob对象来处理数据，并设置文件类型
      let a = document.createElement('a'); // 生成一个a标签
      let href = window.URL.createObjectURL(blob); //创建下载的链接
      a.href = href; //指定下载链接
      a.download = name + '.xls'//指定下载文件名
      document.body.appendChild(a); //把a标签加到页面中
      a.click(); //触发a标签下载
      document.body.removeChild(a); //下载完成移除元素
      window.URL.revokeObjectURL(href); //释放掉blob对象
    },
    resolveBlob(res) {
        const aLink = document.createElement('a')
        var blob = new Blob([res.data])
        var ct = res.headers['content-type']
        var fileName = decodeURI(ct.substring(0, ct.indexOf(';')))
        aLink.href = URL.createObjectURL(blob)
        aLink.setAttribute('download', fileName) // 设置下载文件名称
        document.body.appendChild(aLink)
        aLink.click()
        document.body.appendChild(aLink)
      },
      downLoadZip(data) {
        var url = baseUrl + '/system/fixedPrice/exportCustomer'
        axios({
          method: 'post',
          url: url,
          data,
          timeout: 600000,
          responseType: 'blob',
          headers: { 'Token': getToken() }
        }).then(res => {
          this.resolveBlob(res)
        })
      },
    // 导出pdf
    exportToPDF(data){
      let _this = this;
      exportCustomerSimple(data).then(res=>{
        let reault = res.data;
        const toFixed2 = (num) => Math.round(num *100) /100;// 保留两位小数
        pdfMake.vfs = pdfFonts.vfs;
        let columnsData = [
          { title: "Number", dataKey: "productInfo" },
          { title: "Pic", dataKey: "pic" },
          { title: "Currency", dataKey: "currency" },
          { title: "Product Price", dataKey: "productCost" },
          { title: "Customization Fee", dataKey: "customizedCost" },
          { title: "Packing Fee", dataKey: "packingCost" },
          { title: "Shipping Country", dataKey: "countryCode" },
          { title: "Shipping Channel", dataKey: "smCode"},
          { title: "TAX", dataKey: "tax"},
          { title: "Shipping Fee", dataKey: "shippingCost"},
          { title: "Modification Time", dataKey: "gmtModified"},
        ]
        let datas = reault.rest;
        // 数字保留两位小数
        let keyObj = {};
        columnsData.forEach(item=>{
          keyObj[item.dataKey] = item.dataKey;
        })
        let docDefinition = [];
        Object.keys(datas).forEach(e=>{
          let listArr = [];
          let listAr2 = datas[e];
          listAr2.forEach(item=>{
            item.productCost = toFixed2(item.productCost);
            item.customizedCost = toFixed2(item.customizedCost);
            item.packingCost = toFixed2(item.packingCost);
            item.tax = toFixed2(item.tax);
            item.shippingCost = toFixed2(item.shippingCost);
            item.totalCost = toFixed2(item.totalCost);
            item.weight = toFixed2(item.weight);
          })
          listAr2.forEach(item=>{
            let obj = {};
            item.gmtModified = item.gmtModified.split(' ')[0];
            Object.keys(keyObj).forEach(e=>{
              if(keyObj[e] === e){
                obj[e] = item[e]
              }
            })
            listArr.push(obj);
          })
          for (let i = 0; i < listArr.length; i++) {
            let row = listArr[i];
            row.mergnum = row.productInfo + "i";
            if (i >= 1) {
              let preRow = listArr[i - 1];
              if (row.productInfo === preRow.productInfo) {
                row.mergnum = row.productInfo + "i";
                preRow.mergnum = preRow.productInfo + "i";
              }
            }
          }
          for (let i = 0; i < listArr.length; i++) {
            if (i > 0) {
              let row = listArr[i];
              // 获取上一行的数据
              const prevRow = listArr[i - 1];
              if (row.productInfo === prevRow.productInfo) {
                // 判断前一条数据中是否包含了当前图片地址
                let prevImgList = prevRow.pic
                  ? prevRow.pic.split(",")
                  : [];
                let rowImgList = row.pic ? row.pic.split(",") : [];
                let arr1 = rowImgList.concat(prevImgList);
                let arr2 = arr1.filter(
                  (item, index) => arr1.indexOf(item) === index
                );
                row.pic = arr2.join(",");
                prevRow.pic = arr2.join(",");
              }
            }
          }
          const proxyList = ["cdn.shopify.com"];

          const promises2 = listArr.map(async (e, i) => {
            let pclist = e.pic.split(",");
            for (let i = 0; i < pclist.length; i++) {
              const url = pclist[i];
              if (url && url.includes("/noimg")) {
                pclist[i] = "";
              }
              const containsAny = proxyList.some(item => url.includes(item));
              if (url.indexOf("?") === -1) {
                if (containsAny) {
                  pclist[i] = url ? url + "?width=300&height=300" : "";
                } else {
                  pclist[i] = url ? url + "?x-oss-process=image/resize,m_pad,w_300,h_300" : "";
                }
              } else {
                if (containsAny) {
                  pclist[i] = url ? url.split("?")[0] + "?width=300&height=300" : "";
                } else {
                  pclist[i] = url ? url.split("?")[0] + "?x-oss-process=image/resize,m_pad,w_300,h_300" : "";
                }
              }
            }
            pclist = pclist.filter(url => url);
            e.mainImgUrl = pclist.join(";");
            let pclist2 = e.mainImgUrl.split(";");
            const validUrls = await Promise.all(pclist2.map(url => _this.checkImage(url)));
            const imgPcList = validUrls.filter(item => item);
            // 获取图片数据
            await _this.getImgs(imgPcList, e);
            // 返回处理后的对象
            return e;
          });
          Promise.all(promises2).then(res => {
            const mergeColumns = ["cusName", "productInfo", "pic", "weight", "currency", "productCost", "customizedCost", "packingCost"]; // 需要合并的列的 property 名称
            listArr = res;
            let t = setTimeout(()=>{
              clearTimeout(t);
              const bodytable = _this.processMerge(listArr, mergeColumns);
              // 插入合并尾部内容
              const footSpan = getTableFoot();
              const tbHeads = getTbHead();
              const clintInfo = getClintInfo()
              clintInfo[0][1].text = `(${e})`;
              const tableDataSet = [ ...bodytable, ...footSpan];
              docDefinition = {
                pageSize: "A4",
                pageOrientation: "portrait",
                pageMargins: [20, 40, 40, 40],
                // header: { text: 'Header', fontSize: 14, bold: true }, // 页眉
                // footer: { text: 'Footer', fontSize: 10 }, // 页脚
                content: [
                  // {
                  //   text: e,
                  //   fontSize: 16,
                  //   bold: true
                  // },
                  {
                    table: {
                      headerRows: 0,
                      widths: ["10%", "16%", "8%", "8%", "10%", "8%", "8%", "8%", "8%", "8%", "12%"],
                      body: [
                        ...tbHeads,
                        ...clintInfo
                      ]
                    },
                    layout: {
                      // 自定义边框颜色和宽度
                      hLineWidth: function(i, node) {
                        if(i > 0 && i < 6){
                          return 0; // 水平边框宽度
                        }else {
                          return 0.5; // 水平边框宽度
                        }
                      },
                      vLineWidth: function(i, node) {
                        if (i === 1) { // 假设第 3 列（索引为 2）的右侧边框宽度为 0
                          return 0;
                        }
                        if (i === 7) { // 假设第 3 列（索引为 2）的右侧边框宽度为 0
                          return 0;
                        }
                        return 0.5; // 垂直边框宽度
                      },
                      hLineColor: function(i, node) {
                        return "#F8CBAD"; // 水平边框颜色（蓝色）
                      },
                      vLineColor: function(i, node) {
                        return "#F8CBAD"; // 垂直边框颜色（蓝色）
                      }
                    }
                  },
                  // 表头数据
                  {
                    table: {
                      headerRows: 1,
                      widths: ["10%", "16%", "8%", "8%", "10%", "8%", "8%", "8%", "8%", "8%", "12%"],
                      body: [
                        columnsData.map(item => {
                          return {
                            text: item.title,
                            style: "tableHeader"
                          };
                        }),
                      ]

                    },
                    layout: {
                      // 自定义边框颜色和宽度
                      hLineWidth: function(i, node) {
                        return 0.5; // 水平边框宽度
                      },
                      vLineWidth: function(i, node) {
                        return 0.5; // 垂直边框宽度
                      },
                      hLineColor: function(i, node) {
                        return "#F8CBAD"; // 水平边框颜色（蓝色）
                      },
                      vLineColor: function(i, node) {
                        return "#F8CBAD"; // 垂直边框颜色（蓝色）
                      }
                    }
                    // style: 'tableExample' // 使用定义的表格样式
                  },
                  // 表格body数据
                  {
                    table: {
                      headerRows: 0,
                      widths: ["10%", "16%", "8%", "8%", "10%", "8%", "8%", "8%", "8%", "8%", "12%"],
                      body: [
                        ...tableDataSet
                      ]

                    },
                    layout: {
                      // 自定义边框颜色和宽度
                      hLineWidth: function(i, node) {
                        return 0.5; // 水平边框宽度
                      },
                      vLineWidth: function(i, node) {
                        return 0.5; // 垂直边框宽度
                      },
                      hLineColor: function(i, node) {
                        return "#F8CBAD"; // 水平边框颜色（蓝色）
                      },
                      vLineColor: function(i, node) {
                        return "#F8CBAD"; // 垂直边框颜色（蓝色）
                      }
                    }
                    // style: 'tableExample' // 使用定义的表格样式
                  }
                ],
                styles: {
                  tableHeaderBg:{
                    fontSize: 6, // 设置表头文字大小
                    bold: false,
                    alignment: 'center', // 水平居中
                    // lineHeight: 1.5, // 垂直居中
                    fillColor: '#FFEFAB', // 背景色
                    // color:'#fff',
                    verticalAlignment: 'middle'
                  },
                  tableHeader: {
                    fontSize: 7, // 设置表头文字大小
                    bold: true,
                    alignment: 'center', // 水平居中
                    lineHeight: 1.5, // 垂直居中
                    // fillColor: '#842756', // 背景色
                    // color:'#fff',
                    verticalAlignment: 'middle'
                  },
                  tableCell: {
                    fontSize: 6, // 设置表格单元格文字大小
                    alignment: 'center', // 水平居中
                    verticalAlignment: 'middle',
                  }
                },
                defaultStyle: {
                  bold: false,
                  fontSize: 12
                }
              };
              _this.exportCustLoading = false;
              pdfMake.createPdf(docDefinition).download(`${reault.fileName}.pdf`);
            },200)

          })
        })
      }).catch(err=>{
        _this.exportCustLoading = false;
      })

    },
    // 多张图片合成
    getImgs(list, row) {
      let _this = this;
      let imageUrls = list;
      // 用于存储加载完成的图片
      let images = [];
      let loadedCount = 0;
      list.forEach((url, index) => {
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.src = url;
        img.onload = async () => {
          images[index] = img;
          loadedCount++;
          if (loadedCount === list.length) {
            // 所有图片加载完成后，合成图片
            await _this.combineImages(images, row);
          }
        };
      });
    },
    combineImages(images, row) {
      let _this = this;
      // 创建一个 canvas 元素 默认一列3个 行数自动判定
      let len = images.length;
      if (len === 0) {
        return;
      }
      row.imgLen = len; // 给出图片个数标记 用于处理图片展示情况
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      // 设置画布大小（这里假设所有图片都是相同大小的正方形）
      let gridNum = len >1 ?2:1; // 宫格排列数 三列
      let gutterNum = 10; // 宫格间隔大小
      let cpy = Math.ceil(len / gridNum); // 行数;
      const imageSizeX = images[0].width; // 或者使用 images[0].height，取决于图片的尺寸
      const imageSizeY = images[0].height; // 或者使用 images[0].height，取决于图片
      // 的尺寸
      canvas.width = imageSizeX * gridNum + gridNum * gutterNum; // 假设合成后的图片是 2x2 的网格
      canvas.height = imageSizeY * cpy + cpy * gutterNum;
      images.forEach((e, i) => {
        let py = Math.floor(i / gridNum);
        let px = Math.floor(i % gridNum);
        if(e.width < imageSizeX || e.height < imageSizeY){
          const scale = Math.min(imageSizeX / e.width, imageSizeY / e.height);
          const resizedWidth = e.width * scale;
          const resizedHeight = e.height * scale;
          ctx.drawImage(
            e,
            imageSizeX * px + px * gutterNum,
            imageSizeY * py + py * gutterNum,
            resizedWidth,
            resizedHeight
          );
        }else {
          ctx.drawImage(
            e,
            imageSizeX * px + px * gutterNum,
            imageSizeY * py + py * gutterNum
          );
        }


      });
      // 将合成后的图片导出为新的图片地址
      const combinedImageUrl = canvas.toDataURL("image/png");

      // 输出合成后的图片地址
      row.pic = combinedImageUrl;
    },
    // 检查图片是否加载成功
    checkImage(url) {
      return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(url);
        img.onerror = () => resolve(false);
        img.src = url;
      });
    },
    // 处理pdf合并逻辑
    processMerge(tableData, mergeColumns) {
      const processedData = [];
      const rowSpans = {}; // 用于记录当前行的合并状态
      tableData.forEach((row, rowIndex) => {
        const newRow = [];
        const mergeNum = row.mergnum;

        // 遍历所有列
        const allColumns = Object.keys(row);
        allColumns.forEach((col, colIndex) => {
          if (mergeColumns.includes(col)) {
            // 当前列需要合并
            if (rowIndex === 0 || row.mergnum !== tableData[rowIndex - 1].mergnum) {
              // 如果是第一行，或者当前行的合并组与上一行不同
              if(col === 'pic' && row[col]){
                const span = tableData.filter(r => r.mergnum === mergeNum).length;
                newRow.push({
                  image: row[col],
                  rowSpan: span,
                  width: 65,
                  height: row['imgLen']?(row['imgLen'] === 2?35:55):55,
                  style: 'tableCell',
                  marginTop: (2 * span)
                });
              }else {
                const span = tableData.filter(r => r.mergnum === mergeNum).length;
                newRow.push({
                  text: row[col],
                  style: 'tableCell',
                  rowSpan: span,
                  marginTop: (2 * span)
                });
              }

            } else {
              // 如果当前行与上一行属于同一合并组，则跳过当前单元格
              newRow.push('');
            }
          } else {
            if(!['mainImgUrl','mergnum','imgLen'].includes(col)){
              // 当前列不需要合并，直接添加数据
              newRow.push({
                text: row[col],
                style: 'tableCell',
                margin: [0, 0, 0, 0]
              });
            }

          }
        });
        processedData.push(newRow);
      });

      return processedData;

    },
    /****************************************************************************/
    exportCustomerExcel() {
      var sc = this.$parent.$refs.searchComponent.searchParams;
      var ts = this.$refs['table'].selection;
      this.ids = [];
      ts.forEach(m => {
        this.ids.push(m.id);
      });
      var tip = '';
      if (this.ids.length == 0) {
        // return this.$message.warning('请先选择行');
        if(this.isObjectEmpty(sc)){
          return this.$message.warning('请选择条件或者勾选数据再操作');
        }else{
          if (this.costStatus !== "-1") {
            sc.Status = this.costStatus;
          }
        }
      }
      if (this.ids.length > 0) {
        tip = '是否导出当前选中记录？';
      } else {
        tip = '是否依据当前查询条件进行数据导出？';
      }
      this.$confirm(tip, "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      })
        .then(() => {
          const data = {
            ...sc,
            ids: this.ids
          };
          this.dtExportCustomer(data);
        });
    },
    async dtExportCustomer(query) {
      this.exportCustLoading = true;
      this.exportToPDF(query);
      // this.downLoadZip(query);
      // this.exportCustLoading = false;
    },
    calcTotal(row) {
      if(row.isEditing){
        var total = parseFloat(this.editInfo.productCost) + parseFloat(this.editInfo.packingCost) + parseFloat(this.editInfo.customizedCost)
          + parseFloat(this.editInfo.tax) + parseFloat(this.editInfo.shippingCost);
        return total.toFixed(2)
      }else{
          var total = parseFloat(row.productCost) + parseFloat(row.packingCost) + parseFloat(row.customizedCost)
          + parseFloat(row.tax) + parseFloat(row.shippingCost);
          return total.toFixed(2)
      }
    },
    async getAllTpl(smCode) {
      this.importTplList = [];
      getShipTplV3BySmCode(smCode).then(response => {
        this.importTplList = response.data;
      });
    },
    productShow(row) {
      // console.log(row)
      if (row != null && row.row != null) {
        var ps = row.row.productInfo?row.row.productInfo.split(','):[];
        var info = '';
        ps.forEach(m => {
          info += m + '<br/>';
        });
        return info;
      }
    },
    costStatusChange() {
      this.search();
    },
    saveChangeRow(row) {
      var dt = {
        id: row.id,
        shipTplId: this.editInfo.shipTplId,
        productCost: this.editInfo.productCost,
        packingCost: this.editInfo.packingCost,
        customizedCost: this.editInfo.customizedCost,
        shippingCost: this.editInfo.shippingCost,
        shippingCostProfit: this.editInfo.shippingCostProfit,
        tax: this.editInfo.tax
      };
      systemFixedPriceChangeFee(dt).then(resp => {
        this.$message.success("保存成功！");
        row.isEditing = false;
        this.search();
      }).finally(() => {

      });
    },
    cancelSaveChangeRow(row) {
      row.isEditing = false;
    },
    async editChangeRow(row) {
      if(this.editRow!=null){
        this.cancelSaveChangeRow(this.editRow)
      }
      this.editRow = row;
      await this.getAllTpl(row.smCode);
      row.isEditing = true;
      if (row.shipTplChangeId!=null && row.shipTplChangeId != 0) {
        this.editInfo.shipTplId = row.shipTplChangeId;
      } else {
        this.editInfo.shipTplId = row.shipTplId;
      }
        this.editInfo.productCost = row.productCostChange != null?row.productCostChange:row.productCost;
        this.editInfo.packingCost =row.packingCostChange != null? row.packingCostChange: row.packingCost;
        this.editInfo.customizedCost =row.customizedCostChange != null? row.customizedCostChange: row.customizedCost;
        this.editInfo.tax = row.taxChange != null? row.taxChange: row.tax;
        this.editInfo.shippingCost = row.shippingCostChange != null? row.shippingCostChange: row.shippingCost;
        this.editInfo.shippingCostProfit = row.shippingCostProfitChange != null? row.shippingCostProfitChange: row.shippingCostProfit;
        this.editInfo.shipCalc = row.costStatus == 0? row.shippingCostCalcChange: row.shippingCostCalc;
    },
    importRefreshSearch(flag){
      console.log('importRefreshSearch', flag)
      this.search();
    },
    search(params) {
      if (params) {
        this.searchParams = params;
      }
      const { page, size } = this.paginationData;
      const data = {
        ...this.searchParams,
        current: page,
        size
      };
      if (this.costStatus !== "-1") {
        data.Status = this.costStatus;
      }
      this.tableLoading = true;
      systemFixedPricePage(data)
        .then(res => {
          const costStatusMap = { 0: "待确认", 1: "已确认", 2: "已失效" };
          // const costTypeMap = { 0: "其他费用", 1: "样品" };
          this.tableData = res.data.records.map(v => {
            return {
              ...v,
              isEditing: false,
              tplStatus: 0,
              costStatusText: costStatusMap[v.costStatus] || "",
              // costTypeText: costTypeMap[v.costType] || ""
            };
          });
          this.paginationData.total = res.data.total * 1;
        })
        .finally(() => {
          this.tableLoading = false;
        });
    },
    handleSelectionChange(selection) {
      this.selected = selection;
    },
    edit(type = "edit", data) {
      this.editDialogData = {
        show: true,
        type,
        data: type === "edit" ? data : null
      };
    },

    paginationChange() {
      this.search();
    },
    confirmCancel(id) {
      this.$confirm('确认取消改价吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        systemFixedPriceCancelChangeFee(id).then(resp => {
          this.$message.success("保存成功！");
          this.search();
        });
      })
    },
    confirmOrder(id) {
      this.$confirm('确认当前一口价记录吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        systemFixedPriceConfirmOrder(id).then(resp => {
          this.$message.success("保存成功！");
          this.search();
        });
      })
    },
    cancelOrder(id) {
      //标记取消
      this.$confirm('确认标记失效当前记录吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        systemFixedPriceCancelOrder(id).then(resp => {
          this.$message.success("保存成功！");
          this.search();
        });
      })
    },

    // 点击获取即将过期报价list
    handleGetCostStatus(){
      this.costStatus = '3';
      const { page, size } = this.paginationData;
      const data = {
        ...this.searchParams,
        current: page,
        size
      };
      if (this.costStatus !== "-1") {
        data.Status = this.costStatus;
      }
      this.tableLoading = true;
      systemFixedPricePage(data)
        .then(res => {
          const costStatusMap = { 0: "待确认", 1: "已确认", 2: "已失效" };
          // const costTypeMap = { 0: "其他费用", 1: "样品" };
          this.tableData = res.data.records.map(v => {
            return {
              ...v,
              isEditing: false,
              tplStatus: 0,
              costStatusText: costStatusMap[v.costStatus] || "",
              // costTypeText: costTypeMap[v.costType] || ""
            };
          });
          this.expireTotal = res.data.total * 1;
          this.paginationData.total = res.data.total * 1;
        })
        .finally(() => {
          this.tableLoading = false;
        });
    },
    // 获取过期报价total
    getCostExpire(){
      let params = {
        Status: "3",
        current: 1,
        size: 1
      };
      systemFixedPricePage(params).then(res=>{
        this.expireTotal = res.data.total ;
      })
    },
    // 采购备注
    handleHoverPopver(item){
      quotationPurchaseNoteById(item.cusId).then(res=>{
        if(res.data){
          this.popoverContent = res.data.purchaseNote;
        }else {
          this.popoverContent = '暂无信息';
        }
      })
    },
    // 一键确认判断包含采购报价时的弹框处理
    handleConfirmByYKJ(){

    },
    handleCancelByYKJ(){
      this.confirmModelInfo.show = false;
      this.confirmModelInfo.form.isFlg = '';
      this.confirmModelInfo.form.ids = [];
    },
  }
};
</script>
<style lang="scss" scoped>
.action-bar {
  margin-bottom: 10px;
  text-align: left;
}

.item {
  display: flex;
  font-size: 14px;
  margin: 2px 0;

  .label {
    margin-right: 6px;
  }
}

.sku {
  display: flex;
  align-items: flex-start;
  margin: 20px 0;

  .sku-img {
    margin-right: 10px;

    .img {
      display: block;
      width: 100px;
      height: 100px;
    }
  }

  .platform-sku-info {
    width: 200px;
  }

  .local-sku-info {
    width: 200px;
    position: relative;
    padding-right: 20px;
    margin-right: 20px;

    &.unlink {
      .value {
        color: red;
      }
    }
  }

  .costStatus {
    align-self: center;
    width: 100px;
    text-align: right;
  }

  .edit-btn {
    position: absolute;
    right: 0;
    top: 8px;
    color: #409eff;
  }
}

.show-more {
  display: block;
  margin: -20px auto 0;
}
.afterChange {
  color: #a1051b;
}
.timeCls{
  font-size: 12px;
}
.margin-left15{
  margin-left: 15px;
}
.detail-table {
  width: 100%;
  max-height: 400px;
  border-collapse: collapse;
  th,
  td {
    word-break: break-word;
    color: #515a6e;
    height: 40px;
    font-size: 13px;
    text-align: center;
    border-bottom: 1px solid #ebeef5;
  }
  th {
    background-color: #f8f8f9;
  }
}
.dmoform-box1{
  box-sizing: border-box;
  margin-left: 30px;
  color: #ff4949;
}
</style>
