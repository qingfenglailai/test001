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
      <el-form-item label="时间" prop="" >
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
        label="会员等级"
        prop="levelId"
        label-width="75px"
      >
        <el-select
          v-model="queryParams.levelId"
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
      <el-button type="primary" plain size="mini" @click="exportOtherEquity"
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
        label="时间"
        align="center"
        prop="sj"
        width="120"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        label="权益流水号"
        align="center"
        prop="qylsh"
        width="120"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        label="客户代码"
        align="center"
        prop="cusCode"
        width="120"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        label="上月会员等级"
        align="center"
        width="120"
        prop="syhydj"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        label="月总消费"
        align="center"
        prop="yzxf"
        width="150"
        :show-overflow-tooltip="true"
      >
        <template slot-scope="{ row }">
          <div>{{formatMoneyHandle(row.yzxf)}}</div>
          <el-link
            style="font-size: 12px"
            type="primary"
            @click="toPerformance(row)"
            >详情</el-link
          >
        </template>
      </el-table-column>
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
        <template slot-scope="{ row }"> {{ row.rebateRate }} % </template>
      </el-table-column>
      <el-table-column
        label="优先发货"
        align="center"
        prop="yxfh"
        width="120"
        :show-overflow-tooltip="true"
      >
        <template slot-scope="{ row }">
          <i  v-if="row.yxfh" class="el-icon-check iconCheck"></i>
          <i v-else class="el-icon-close iconClose"></i>
        </template>
      </el-table-column>
      <el-table-column
        label="周末发货一次"
        align="center"
        prop="zmfhyc"
        width="120"
        :show-overflow-tooltip="true"
      >
        <template slot-scope="{ row }">
          <i v-if="row.zmfhyc" class="el-icon-check iconCheck" ></i>
          <i v-else class="el-icon-close iconClose"></i>
        </template>
      </el-table-column>
      <el-table-column
        label="周末急事处理"
        align="center"
        prop="zmjscl"
        width="120"
        :show-overflow-tooltip="true"
      >
        <template slot-scope="{ row }">
          <i v-if="row.zmjscl" class="el-icon-check iconCheck"></i>
          <i v-else class="el-icon-close iconClose"></i>
        </template>
      </el-table-column>
      <el-table-column
        label="美国仓退件优惠"
        align="center"
        prop="mgctjyh"
        width="120"
        :show-overflow-tooltip="true"
      >
        <template slot-scope="{ row }">
          <div>
            <i v-if="row.mgctjyh" class="el-icon-check iconCheck"></i>
            <i v-else class="el-icon-close iconClose"></i>
          </div>
          <span style="font-size: 12px;color:#67c23a;" v-show="row.mgctjyh">{{row.zk}}% off</span>
        </template>
      </el-table-column>
      <el-table-column
        label="仓储费折扣"
        align="center"
        prop="ccfzk"
        width="120"
        :show-overflow-tooltip="true"
      >
        <template slot-scope="{ row }">
          <div>
            <i v-if="row.ccfzk" class="el-icon-check iconCheck"></i>
            <i v-else class="el-icon-close iconClose"></i>
          </div>
          <span style="font-size: 12px;color:#67c23a;" v-show="row.ccfzk">3个月</span> 
        </template>
      </el-table-column>
      <el-table-column
        label="不定期验厂服务"
        align="center"
        prop="bdqycfw"
        width="120"
        :show-overflow-tooltip="true"
      >
        <template slot-scope="{ row }">
          <div>
            <i v-if="row.bdqycfw" class="el-icon-check iconCheck"></i>
            <i v-else class="el-icon-close iconClose"></i>
          </div>
        </template>
      </el-table-column>
      <el-table-column
        label="赠送感谢卡"
        align="center"
        prop="gxk"
        width="120"
        :show-overflow-tooltip="true"
      >
        <template slot-scope="{ row }">
          <div>
            <i v-if="row.gxk" class="el-icon-check iconCheck"></i>
            <i v-else class="el-icon-close iconClose"></i>
          </div>
          <span style="font-size: 12px;color:#67c23a;" v-show="row.gxk">有效期: {{row.yxq}}</span>
        </template>
      </el-table-column>
      <el-table-column
        label="自定义权益"
        align="center"
        prop="zdy"
        width="120"
        :show-overflow-tooltip="true"
      >
        <template slot-scope="{ row }">
          <div>
            <i v-if="row.zdy" class="el-icon-check iconCheck"></i>
            <i v-else class="el-icon-close iconClose"></i>
          </div>
          <span v-show="row.gxk" @click="lookDetail(row)">查看详情</span>
        </template>
      </el-table-column>
      <el-table-column
        label="创建时间"
        align="center"
        prop="cjsj"
        width="120"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        label="生效时间"
        align="center"
        prop="sxsj"
        width="120"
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
        :show-overflow-tooltip="true"
      >
        <template slot-scope="{ row }">
          <el-button v-show="row.status == '0'" type="text" size="mini" @click="cancelDistribution(row)">取消发放</el-button>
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
        <div style="color: #f56c6c;">你将要取消该客户的会员权益，取消后，该会员商户端将显示最初级LV1的权益！</div>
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
  </div>
</template>

<script>
import { listMerchantApi } from "@/api/pub/pubApi";
import { formatMoney } from "@/utils/formatMoney";
import MulSearchDialog from "../../../billManage/billDetails/components/mulSearchDialog.vue";
import { otherBenefitApi,memberLevelApi,cancelOtherBenefitApi } from "@/api/memberManage/equityFlow";

export default {
  name: "",
  components: {
    MulSearchDialog,
  },
  props: {},
  data() {
    return {
      total: 10,
      loading: false,
      tableData: [
        {id:1,yxfh:true,status:0,ccfzk:true,mgctjyh:true}
      ],
      isSeniorFlg: false, // 是否展开高级搜索
      pageSizes: [30, 50, 100],
      tableHeight: 570,
      queryParams: {
        current: 1,
        size: 100,
        rebateDateFrom: "",
        rebateDateTo: "",
        levelId: "",
        cusIds: "",
        memberChangeStatus: "",
        otherBenefitStatus: "",
        benefitNos: "",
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
        { value: 1, label: "升级" },
        { value: -1, label: "降级" },
        { value: 0, label: "不变" }
      ], // 等级变更option
      // 状态文案配置
      statusConfig: {
        0: { text: "待发放", color: "#E6A23C" },
        1: { text: "已发放", color: "#67C23A" },
        2: { text: "已取消", color: "#909399" }
      },
      multipleSelection: [], // 多选
      cancelVisible: false, // 取消发放弹窗
      listId: "", // 取消发放id
    };
  },
  mounted() {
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
  methods: {
    getList() {
      const params = { ...this.queryParams };
      for (const key in params) {
        if (params[key] == "") {
          delete params[key];
        }
      }
      // this.loading = true;
      // otherBenefitApi(params).then(res => {
      //   this.tableData = res.data.records;
      //   this.total = Number(res.data.total);
      //   this.loading = false;
      //   this.layoutTableHeight();
      // });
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
        let hnum = _this.$refs.queryFormRef.$el.offsetHeight;
        _this.tableHeight = `calc(100vh - ${223 + hnum}px)`;
        _this.$refs.mainTableRef.doLayout();
      }, 400);
    },
    handleSelectionChange(data) {
      this.multipleSelection = data.map(item => item.id);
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
            // hhhApi(exportParams).then(res => {
            //   that.exportFile(res, "流水.xlsx", "application/vnd.ms-excel");
            // });
          });
      }
    },
    formatMoneyHandle(money) {
      return formatMoney(money);
    },
    // 自定义权益查看详情
    lookDetail(row) {
      console.log('自定义权益查看详情');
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
        this.handleQuery();
      }
    },
    saveMulSearch(data) {
      this.queryParams.benefitNos = data.replace(/[，\n]/g, ",");
      this.handleQuery();
      this.mulSearchDialogData.show = false;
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
  color: #f56c6c;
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
</style>
