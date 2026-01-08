<template>
  <div class="">
    <!-- 查询form -->
    <el-form
      :model="queryParams"
      ref="queryFormRef"
      :inline="true"
      class="formbox-sty"
      label-width="50px"
    >
      <el-form-item label="来源时间" prop="" label-width="85px" >
        <div class="display-flex" style="margin-left: 3px">
          <el-date-picker
            v-model="queryParams.rebateDateFrom"
            style="width: 180px"
            size="small"
            placeholder="开始时间"
            value-format="yyyy-MM"
            type="month"
          ></el-date-picker>
          <span style="box-sizing: border-box; margin: 0 6px">至</span>
          <el-date-picker
            v-model="queryParams.rebateDateTo"
            style="width: 180px"
            size="small"
            placeholder="结束时间"
            value-format="yyyy-MM"
            type="month"
            :picker-options="endPickerOptions"
            @change="handleQuery"
          ></el-date-picker>
        </div>
      </el-form-item>
      <el-form-item label="客户" prop="cusIds">
        <el-select
          v-model="queryParams.cusIds"
          placeholder="请选择客户"
          clearable
          multiple
          collapse-tags
          filterable
          reserve-keyword
          size="small"
          @change="handleQuery"
        >
          <el-option
            v-for="item in merchantOptions"
            :key="item.id"
            :label="item.cusCode"
            :value="item.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item
        label="最新会员等级"
        prop="levelIds"
        label-width="100x"
      >
        <el-select
          v-model="queryParams.levelIds"
          placeholder="请选择"
          clearable
          multiple
          collapse-tags
          filterable
          reserve-keyword
          size="small"
          @change="handleQuery"
        >
          <el-option
            v-for="item in memberLevelOptions"
            :key="item.id"
            :label="item.levelZhName"
            :value="item.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item
        label="会员等级变化"
        prop="memberChangeStatus"
        label-width="100px"
        v-if="isSeniorFlg"
      >
        <el-select
          v-model="queryParams.memberChangeStatus"
          placeholder="请选择"
          clearable
          filterable
          reserve-keyword
          size="small"
          @change="handleQuery"
        >
          <el-option
            v-for="item in levelChangeOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="状态" prop="otherBenefitStatus">
        <el-select
          v-model="queryParams.otherBenefitStatus"
          size="small"
          placeholder="请选择"
          clearable
          filterable
          @change="handleQuery"
        >
          <el-option
            v-for="item in otherEquityStatusOptions"
            :key="item.dictValue"
            :label="item.dictLabel"
            :value="item.dictValue"
          />
        </el-select>
      </el-form-item>
      <el-form-item
        label="BS"
        v-if="isSeniorFlg"
      >
        <el-select
          size="small"
          v-model="queryParams.maintenanceMenIds"
          clearable
          filterable
          reserve-keyword
          collapse-tags
          multiple
          placeholder="请选择"
          @change="handleQuery"
        >
          <el-option
            v-for="(item, index) in memberBsOptions"
            :key="index"
            :value="item.userId"
            :label="item.nickName"
          ></el-option>
        </el-select>
      </el-form-item>
      <el-form-item
        label="权益流水号"
        prop=""
        label-width="85px"
        v-if="isSeniorFlg"
      >
        <el-input
          v-model.trim="queryParams.benefitNos"
          placeholder="回车可以批量搜索"
          clearable
          size="small"
          @keyup.enter.native="mulHandleQuery(queryParams.benefitNos)"
        />
      </el-form-item>
      <el-form-item style="margin-right: 0">
        <el-button
          type="primary"
          icon="el-icon-search"
          size="mini"
          @click="handleQuery"
          >查询</el-button
        >
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery"
          >重置</el-button
        >
        <el-button type="primary" size="mini" @click="handleToggleSenior">{{
          isSeniorFlg ? "收起高级检索" : "展开高级搜索"
        }}</el-button>
      </el-form-item>
    </el-form>
    <!-- 功能按钮 -->
    <div style="margin: 15px 0">
      <el-button type="primary" plain size="mini" @click="exportOtherEquity" v-hasPermi="['other:button:export']"
        >导出</el-button
      >
      <p class="currencyTip">币种: USD</p>
    </div>
    <!-- 列表 -->
    <el-table
      v-loading="loading"
      :data="tableData"
      ref="mainTableRef"
      :height="tableHeight"
      highlight-selection-row
      @selection-change="handleSelectionChange"
    >
      <el-table-column type="selection" fixed="left" width="55" />
      <el-table-column
        label="来源时间"
        align="center"
        prop="benefitEffectiveTime"
        width="120"
        fixed="left"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        label="权益流水号"
        align="center"
        prop="benefitNo"
        width="160"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        label="客户代码"
        align="center"
        prop="cusCode"
        width="120"
        fixed="left"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        label="BS"
        align="center"
        prop="maintenanceMen"
        width="120"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        label="上月会员等级"
        align="center"
        width="120"
        prop="memberLevelPreMonth"
        :show-overflow-tooltip="true"
      />
      <!-- <el-table-column
        label="月总消费"
        align="center"
        prop="consumptionAmount"
        width="150"
        :show-overflow-tooltip="true"
      >
        <template slot-scope="{ row }">
          <div>{{formatMoneyHandle(row.consumptionAmount)}}</div>
          <el-link
            style="font-size: 12px"
            type="primary"
            @click="toPerformance(row)"
            >详情</el-link
          >
        </template>
      </el-table-column> -->
      <el-table-column
        label="最新会员等级"
        align="center"
        prop="memberLevelCurrent"
        width="120"
        :show-overflow-tooltip="true"
      >
        <template slot-scope="{ row }">
          {{ row.memberLevelCurrent }}
          <i
            v-if="row.memberChangeStatus == -1"
            style="color: #f56c6c; font-weight: bold"
            class="el-icon-bottom"
          ></i>
          <i
            v-else-if="row.memberChangeStatus == 1"
            style="color: #67c23a; font-weight: bold"
            class="el-icon-top"
          ></i>
          <i v-else></i>
        </template>
      </el-table-column>
      <el-table-column
        label="返点比例"
        align="center"
        prop="rebateRate"
        width="120"
        :show-overflow-tooltip="true"
      >
        <template slot-scope="{ row }">
          <span v-if="row.rebateRate">{{row.rebateRate}} %</span>
          <i v-else class="el-icon-close iconClose"></i>
        </template>
      </el-table-column>
      <el-table-column
        label="优先发货"
        align="center"
        prop="priorityShipping"
        width="120"
        :show-overflow-tooltip="true"
      >
        <template slot-scope="{ row }">
          <i  v-if="row.priorityShipping" class="el-icon-check iconCheck"></i>
          <i v-else class="el-icon-close iconClose"></i>
        </template>
      </el-table-column>
      <el-table-column
        label="周末发货一次"
        align="center"
        prop="shipsOnceWeekends"
        width="120"
        :show-overflow-tooltip="true"
      >
        <template slot-scope="{ row }">
          <i v-if="row.shipsOnceWeekends" class="el-icon-check iconCheck" ></i>
          <i v-else class="el-icon-close iconClose"></i>
        </template>
      </el-table-column>
      <el-table-column
        label="周末急事处理"
        align="center"
        prop="handledOnWeekends"
        width="120"
        :show-overflow-tooltip="true"
      >
        <template slot-scope="{ row }">
          <i v-if="row.handledOnWeekends" class="el-icon-check iconCheck"></i>
          <i v-else class="el-icon-close iconClose"></i>
        </template>
      </el-table-column>
      <el-table-column
        label="美国仓退件优惠"
        align="center"
        prop="returnDiscountRate"
        width="120"
        :show-overflow-tooltip="true"
      >
        <template slot-scope="{ row }">
          <div>
            <i v-if="row.returnDiscountRate" class="el-icon-check iconCheck"></i>
            <i v-else class="el-icon-close iconClose"></i>
          </div>
          <span style="font-size: 12px;color:#67c23a;" v-show="row.returnDiscountRate">{{row.returnDiscountRate}}% off</span>
        </template>
      </el-table-column>
      <el-table-column
        label="仓储费折扣"
        align="center"
        prop="discountsStoragefees"
        width="120"
        :show-overflow-tooltip="true"
      >
        <template slot-scope="{ row }">
          <div>
            <i v-if="row.discountsStoragefees" class="el-icon-check iconCheck"></i>
            <i v-else class="el-icon-close iconClose"></i>
          </div>
          <span style="font-size: 12px;color:#67c23a;" v-show="row.discountsStoragefees">3个月</span>
        </template>
      </el-table-column>
      <el-table-column
        label="不定期验厂服务"
        align="center"
        prop="factoryInspectionService"
        width="120"
        :show-overflow-tooltip="true"
      >
        <template slot-scope="{ row }">
          <div>
            <i v-if="row.factoryInspectionService" class="el-icon-check iconCheck"></i>
            <i v-else class="el-icon-close iconClose"></i>
          </div>
        </template>
      </el-table-column>
      <el-table-column
        label="赠送感谢卡"
        align="center"
        prop="giveThankYouCard"
        width="130"
        :show-overflow-tooltip="true"
      >
        <template slot-scope="{ row }">
          <div>
            <i v-show="row.giveThankYouCard && !row.thankCardExprietime"  class="el-icon-check iconCheck"></i>
            <i v-show="!row.giveThankYouCard && !row.thankCardExprietime" class="el-icon-close iconClose "></i>
          </div>
          <span style="font-size: 12px;color:#67c23a;" v-show="!row.giveThankYouCard && row.thankCardExprietime">有效期: {{row.thankCardExprietime}}</span>
        </template>
      </el-table-column>
      <el-table-column
        label="自定义权益"
        align="center"
        prop="customBenefits"
        width="120"
        :show-overflow-tooltip="true"
      >
        <template slot-scope="{ row }">
          <div>
            <i v-if="row.customBenefits && row.customBenefits.length > 0" class="el-icon-check iconCheck"></i>
            <i v-else class="el-icon-close iconClose"></i>
          </div>
          <el-link
            v-show="row.customBenefits && row.customBenefits.length > 0"
            style="font-size: 12px"
            type="primary"
            @click="lookDetail(row)"
            >查看详情</el-link
          >
        </template>
      </el-table-column>
      <el-table-column
        label="创建时间"
        align="center"
        prop="createTime"
        width="160"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        label="生效时间"
        align="center"
        prop="effectiveTime"
        width="160"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        label="状态"
        align="center"
        prop="status"
        width="120"
        :show-overflow-tooltip="true"
      >
        <template slot-scope="{ row }">
          <span class="status-badge" :style="getStatusStyle(row.status)">
            {{ getStatusText(row.status) }}
          </span>
        </template>
      </el-table-column>
      <el-table-column
        label="操作"
        align="center"
        prop=""
        width="120"
        fixed="right"
        :show-overflow-tooltip="true"
      >
        <template slot-scope="{ row }">
          <el-button v-show="row.status == '0'" type="text" size="mini" @click="cancelDistribution(row)" v-hasPermi="['other:button:cancel']">取消发放</el-button>
        </template>
      </el-table-column>
    </el-table>
    <!-- 分页 -->
    <pagination
      v-show="total > 0"
      :total="total"
      :page.sync="queryParams.current"
      :page-sizes="pageSizes"
      :limit.sync="queryParams.size"
      @pagination="getList"
    />
    <!-- 取消发放弹窗 -->
    <el-dialog
      title="取消发放确认"
      :visible="cancelVisible"
      width="500px"
      :close-on-click-modal="false"
      :close-on-press-escape="false"
      >
        <div style="color: #f56c6c;">你将要取消该客户的会员权益，取消后，该会员商户端将显示最初级LV0的权益！</div>
        <div slot="footer">
          <el-button @click="cancelVisible = false" size="mini">取消</el-button>
          <el-button type="primary" @click="confirmDistribution" size="mini"
            >确认</el-button
          >
        </div>
    </el-dialog>
    <!-- 多选搜索组件弹窗 -->
    <MulSearchDialog
      mulTitle="批量查询"
      :show.sync="mulSearchDialogData.show"
      labelText="请输入权益流水号"
      @save="saveMulSearch"
    ></MulSearchDialog>
    <!-- 自定义权益弹窗 -->
     <div class="customBenefitsStyle">
      <el-dialog
        title="自定义权益详情"
        :visible="customBenefitsVisible"
        width="500px"
        :close-on-click-modal="false"
        :close-on-press-escape="false"
        >
          <div style="margin: 5px 0;" v-for="(item,index) in customBenefitsData" :key="index">
            <span>{{item}}</span>
          </div>
          <div slot="footer">
            <el-button type="primary" @click="customBenefitsVisible = false" size="mini">好的</el-button>
          </div>
      </el-dialog>
     </div>

  </div>
</template>

<script>
import { listMerchantApi } from "@/api/pub/pubApi";
import { formatMoney } from "@/utils/formatMoney";
import MulSearchDialog from "../../../billManage/billDetails/components/mulSearchDialog.vue";
import { otherBenefitApi,memberLevelApi,cancelOtherBenefitApi,exportOtherBenefitApi } from "@/api/memberManage/equityFlow";
import {
  listUser
} from "@/api/system/user";

export default {
  name: "OtherEquity",
  components: {
    MulSearchDialog,
  },
  props: {},
  data() {
    return {
      memberBsOptions: [],
      total: 10,
      loading: false,
      tableData: [
        {id:1,priorityShipping:true,status:0,giveThankYouCard:false,thankCardExprietime:'2028-8-8',mgctjyh:true},
        {id:1,priorityShipping:true,status:0,giveThankYouCard:true,thankCardExprietime:'',mgctjyh:true},
        {id:1,priorityShipping:true,status:0,giveThankYouCard:false,thankCardExprietime:'',mgctjyh:true},
      ],
      isSeniorFlg: false, // 是否展开高级搜索
      pageSizes: [30, 50, 100],
      tableHeight: 470,
      queryParams: {
        current: 1,
        size: 100,
        rebateDateFrom: "",
        rebateDateTo: "",
        levelIds: "",
        cusIds: "",
        memberChangeStatus: "",
        otherBenefitStatus: "",
        benefitNos: "",
        maintenanceMen: "",
        maintenanceMenIds: [],
      },
      mulSearchDialogData: {
        show: false
      },
      cloneQueryParams: {},
      endPickerOptions: {
        disabledDate: time => {
          if (!this.queryParams.rebateDateFrom) {
            return false;
          }
          return (
            time.getTime() < new Date(this.queryParams.rebateDateFrom).getTime()
          );
        }
      },
      merchantOptions: [], // 商户option
      otherEquityStatusOptions: [], //其他权益状态
      memberLevelOptions: [], // 会员等级option
      levelChangeOptions: [
        { value: '1', label: "升级" },
        { value: '-1', label: "降级" },
        { value: '0', label: "不变" }
      ], // 等级变更option
      // 状态文案配置
      statusConfig: {
        0: { text: "待发放", color: "#E6A23C" },
        1: { text: "已发放", color: "#67C23A" },
        2: { text: "已取消", color: "#909399" }
      },
      multipleSelection: [], // 多选
      cancelVisible: false, // 取消发放弹窗
      customBenefitsVisible: false, // 自定义权益弹窗
      listId: "", // 取消发放id
      customBenefitsData:[], // 自定义权益弹窗数据
    };
  },
  mounted() {
    this.getBsListUserOptions();
    this.setDefaultDateRange();
    this.getMerchantOptions();
    this.getmMmberLevelOptions();
    this.getDictData();
    this.handleQuery();
    this.cloneQueryParams = this._.cloneDeep(this.queryParams);
    window.onresize = () => {
      this.layoutTableHeight();
    };
  },
  activated() {
    this.$nextTick(() => {
      this.layoutTableHeight();
    })
  },
  methods: {
    // 获取业务维护BS成员
    async getBsListUserOptions() {
      const peo1 = await listUser({
        pageNum: 1,
        pageSize: 999,
        deptId: 205
      }).then(res=>{return  res.rows || []})
      const peo2 = await listUser({
        pageNum: 1,
        pageSize: 999,
        deptId: 208
      }).then(res=>{return  res.rows || []})
      const allPeo = [...peo1,...peo2];
      this.memberBsOptions = allPeo;
    },
    getList() {
      const params = { ...this.queryParams };
      for (const key in params) {
        if (params[key] == "") {
          delete params[key];
        }
      }
      if(params.benefitNos){
        params.benefitNos = params.benefitNos.replace(/[,，\s]+/g, ",").replace(/^,+|,+$/g, "");
      }
      this.loading = true;
      otherBenefitApi(params).then(res => {
        this.tableData = res.data.records;
        this.total = Number(res.data.total);
        this.loading = false;
        this.layoutTableHeight();
      });
    },
    handleQuery() {
      this.queryParams.current = 1;
      this.getList();
    },
    resetQuery() {
      this.queryParams = this._.cloneDeep(this.cloneQueryParams);
      this.handleQuery();
    },
    // 获取商户options
    getMerchantOptions() {
      listMerchantApi().then(res => {
        this.merchantOptions = res.data;
      });
    },
    // 获取会员等级
    getmMmberLevelOptions() {
      memberLevelApi().then(res => {
        this.memberLevelOptions = res.data;
      });
    },
    // 获取字典信息
    getDictData() {
      this.getDicts("other_equity_status").then(res => {
        this.otherEquityStatusOptions = res.data;
      });
    },
    // 是否展开搜索
    handleToggleSenior() {
      this.isSeniorFlg = !this.isSeniorFlg;
      this.$nextTick(() => {
        this.layoutTableHeight();
      });
    },
    // 表格自适应
    layoutTableHeight() {
      let _this = this;
      let t = setTimeout(() => {
        clearTimeout(t);
        const isShowTop = _this.$store.state.settings.showTop;
        let hnum = _this.$refs.queryFormRef.$el.offsetHeight;
        const ewNumHeight= isShowTop?0:-80;
        _this.tableHeight = `calc(100vh - ${380 + hnum + ewNumHeight}px)`;
        _this.$refs.mainTableRef.doLayout();
      }, 400);
    },
    handleSelectionChange(data) {
      this.multipleSelection = data.map(item => item.id);
      console.log(this.multipleSelection,'eeeee');

    },
    // 导出
    exportOtherEquity() {
      const params = { ...this.queryParams };
      for (const key in params) {
        if (params[key] == "") {
          delete params[key];
        }
      }
      const excludeFields = ["current", "size"];
      const result = this.checkRequiredFields(params, excludeFields);
      if (this.multipleSelection.length == 0 && !result) {
        this.$message.warning("请勾选或者按照条件筛选需要导出的数据");
      } else {
        const exportParams =
          this.multipleSelection.length == 0
            ? params
            : { ids: this.multipleSelection };
        const that = this;
        that
          .$confirm("是否确认导出所选其他权益?", {
            confirmButtonText: "确定",
            cancelButtonText: "取消",
            type: "warning"
          })
          .then(function () {
            console.log(exportParams,"调用导出接口");
            exportOtherBenefitApi(exportParams).then(res => {
              that.exportFile(res, "其他权益.xlsx", "application/vnd.ms-excel");
            });
          });
      }
    },
    formatMoneyHandle(money) {
      return formatMoney(money);
    },
    // 自定义权益查看详情
    lookDetail(row) {
      this.customBenefitsData = row.customBenefits;
      this.customBenefitsVisible = true;
    },
    // 获取状态文本
    getStatusText(status) {
      return this.statusConfig[status]?.text || "未知状态";
    },
    // 获取状态样式
    getStatusStyle(status) {
      return {
        color: this.statusConfig[status]?.color || "#E6A23C"
      };
    },
    // 取消发放
    cancelDistribution(row) {
      this.cancelVisible = true;
      this.listId = row.id;
    },
    confirmDistribution() {
      cancelOtherBenefitApi({ id: this.listId }).then(res => {
        this.cancelVisible = false;
        this.$message.success("取消发放成功");
        this.handleQuery();
        this.listId = '';
      })
    },
    // 初始化时间
    setDefaultDateRange() {
      const now = new Date();
      const startDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const endDate = new Date(now.getFullYear(), now.getMonth(), 0);
      this.queryParams.rebateDateFrom = this.formatDate(startDate);
      this.queryParams.rebateDateTo = this.formatDate(endDate);
    },
    // 格式化日期为 yyyy-MM 格式
    formatDate(date) {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, "0");
      return `${year}-${month}`;
    },
    // 批量搜索权益流水号
    mulHandleQuery(val) {
      if (!val) {
        this.mulSearchDialogData.show = true;
      } else {
        this.queryParams.benefitNos = val.replace(/[,，\s]+/g, ",").replace(/^,+|,+$/g, "");
        this.handleQuery();
      }
    },
    saveMulSearch(data) {
      // this.queryParams.benefitNos = data.replace(/[，\n]/g, ",");
      this.queryParams.benefitNos = data.replace(/[,，\s]+/g, ",").replace(/^,+|,+$/g, "");
      this.handleQuery();
      this.mulSearchDialogData.show = false;
    },
    // 跳转performance页面
    toPerformance(data) {
      console.log(data.benefitEffectiveTime, data.cusId, "跳转前的准备");
      // this.$router.push({
      //   path: "/Bill/Performance",
      //   query: {
      //     pointMonth: data.benefitEffectiveTime,
      //     cusId: data.cusId
      //   }
      // });
    },
  }
};
</script>

<style lang="scss" scoped>
.currencyTip {
  display: inline-block;
  margin: 4px 0 0 10px;
  font-size: 16px;
  vertical-align: inherit;
  color: #666;;
  font-weight: bold;
}
.iconCheck{
  color: #67C23A;
  font-weight: bold;
}
.iconClose{
  color: #f56c6c;
  font-weight: bold;
}
.status-badge {
  font-size: 12px;
}
.customBenefitsStyle {
  ::v-deep .el-dialog__body{
    padding: 5px 20px 5px 20px;
  }
}
</style>
