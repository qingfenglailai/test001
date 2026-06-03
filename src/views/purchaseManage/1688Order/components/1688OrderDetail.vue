<template>
  <div class="app-container">
    <!-- form -->
    <el-form
      :model="queryParams"
      ref="queryForm"
      :inline="true"
      class="formbox"
      label-width="70px"
    >
      <el-form-item>
        <div class="display-flex">
          <div style="width: 80px; text-align: right">
            <el-dropdown
              @command="(cmd, ...args) => this.handleCommand(cmd, 'type')"
            >
              <span class="el-dropdown-link">
                {{ labelObj.type
                }}<i class="el-icon-arrow-down el-icon--right"></i>
              </span>
              <el-dropdown-menu slot="dropdown">
                <el-dropdown-item
                  v-for="item in selectQueryTypes"
                  :key="item.command"
                  :command="item"
                >
                  {{ item.label }}
                </el-dropdown-item>
              </el-dropdown-menu>
            </el-dropdown>
          </div>
          <div style="margin-left: 3px">
            <el-input
              v-model.trim="queryParams.keyword"
              placeholder="请输入关键词搜索"
              clearable
              style="width: 220px"
              size="small"
              @keyup.enter.native="handleQuery"
            />
          </div>
        </div>
      </el-form-item>
      <el-form-item>
        <el-button
          type="primary"
          icon="el-icon-search"
          size="mini"
          @click="handleQuery"
          >搜索</el-button
        >
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery"
          >重置</el-button
        >
      </el-form-item>
    </el-form>
    <!-- table -->
    <el-table
      ref="detailTableRef"
      :data="detailTableData"
      style="width: 100%"
      v-loading="loading"
      height="calc(100vh - 230px)"
      class="tableClass"
      show-summary
      :summary-method="getSummaries"
    >
      <el-table-column
        prop="imgUrl"
        label="系统图"
        align="center"
        width="120"
        show-overflow-tooltip
      >
        <template slot-scope="scope">
          <el-popover
            placement="right"
            trigger="hover"
            popper-class="image-popover"
            :offset="5"
          >
            <div class="popover-image-container">
              <img
                v-if="scope.row.imgUrl"
                :src="scope.row.imgUrl"
                referrerpolicy="no-referrer"
                alt="放大预览"
                style="width: 130px; height: 130px; border-radius: 4px"
              />
            </div>
            <div slot="reference">
              <el-image
                v-if="scope.row.imgUrl"
                :src="scope.row.imgUrl"
                :preview-src-list="[scope.row.imgUrl]"
                fit="cover"
                alt=""
                referrer-policy="no-referrer"
                style="width: 40px; height: 40px; cursor: pointer; border-radius: 6px"
              />
            </div>
          </el-popover>
        </template>
      </el-table-column>
      <el-table-column
        prop="sku"
        label="系统SKU信息"
        align="center"
        width="140"
        show-overflow-tooltip
        class-name="sku-info-cell"
      >
        <template slot-scope="scope">
          <div class="sku-text-ellipsis">{{ scope.row.sku }}</div>
          <div class="sku-text-ellipsis">{{ scope.row.styleCode }}</div>
          <div v-if="scope.row.source" class="sku-source-tag">{{ scope.row.source }}</div>
          <el-button
            type="text"
            icon="el-icon-edit"
            size="mini"
            v-hasPermi="['purchase:1688Order:detailEdit']"
            @click="handleSelectProduct(scope.row)"
          >编辑</el-button>

        </template>
      </el-table-column>
      <el-table-column
        prop="localProductName"
        label="商品名称"
        align="center"
        width="160"
      >
       <template slot-scope="scope">
            <el-tooltip :content="scope.row.localProductName" placement="top">
              <div class="truncate-text">{{ scope.row.localProductName }}</div>
            </el-tooltip>
        </template>
      </el-table-column>
      <el-table-column
        prop="purchaseQty"
        label="采购数"
        align="center"
        width="120"
        show-overflow-tooltip
      >
        <template slot-scope="scope">
          {{ scope.row.purchaseQty }}
        </template>
      </el-table-column>
      <el-table-column
        prop="multiQuantity"
        label="多属性采购数"
        align="center"
        width="120"
        show-overflow-tooltip
      >
        <template slot-scope="scope">
          {{ scope.row.multiQuantity }}
        </template>
      </el-table-column>
      <el-table-column
        prop="quantity"
        label="平台下单数"
        align="center"
        width="120"
        show-overflow-tooltip
      />
      <el-table-column
        prop="logisticsBillNo"
        label="平台运单号"
        align="center"
        width="160"
        show-overflow-tooltip
      >
        <template slot-scope="scope">
          <el-link
            type="primary"
            target="_blank"
            @click="showLogisticsTrack(scope.row)"
            v-hasPermi="['purchase:1688Order:looktrack']"
            >{{ scope.row.logisticsBillNo }}</el-link
          >
        </template>
      </el-table-column>
      <el-table-column
        prop="img1688Url"
        label="平台图"
        align="center"
        width="120"
        show-overflow-tooltip
      >
        <template slot-scope="scope">
          <el-popover
            placement="right"
            trigger="hover"
            popper-class="image-popover"
            :offset="5"
          >
            <div class="popover-image-container">
              <img
                v-if="scope.row.img1688Url"
                :src="scope.row.img1688Url"
                referrerpolicy="no-referrer"
                alt="放大预览"
                style="width: 130px; height: 130px; border-radius: 4px"
              />
            </div>
            <div slot="reference">
              <el-image
                v-if="scope.row.img1688Url"
                :src="scope.row.img1688Url"
                :preview-src-list="[scope.row.img1688Url]"
                fit="cover"
                alt=""
                referrer-policy="no-referrer"
                style="width: 40px; height: 40px; cursor: pointer"
              />
            </div>
          </el-popover>
        </template>
      </el-table-column>
      <el-table-column
        prop="product1688Name"
        label="平台商品名称"
        align="center"
        width="180"
      >
        <template slot-scope="scope">
            <el-tooltip :content="scope.row.product1688Name" placement="top">
              <div class="truncate-text">{{ scope.row.product1688Name }}</div>
            </el-tooltip>
        </template>
      </el-table-column>
      <el-table-column
        prop="product1688Attribute"
        label="平台商品属性"
        align="center"
        width="180"
      >
        <template slot-scope="scope">
            <el-tooltip :content="scope.row.product1688Attribute" placement="top">
              <div class="truncate-text">{{ scope.row.product1688Attribute }}</div>
            </el-tooltip>
        </template>
      </el-table-column>

      <el-table-column
        prop="productFeeUnitPrice"
        label="产品费单价"
        align="center"
        width="140"
        show-overflow-tooltip
      />
      <el-table-column
        prop="totalAmountOfTheProductFee"
        label="产品费总金额"
        align="center"
        width="140"
        show-overflow-tooltip
      />
      <el-table-column
        prop="convertRmbExchangeRate"
        label="转人民币汇率"
        align="center"
        width="140"
        show-overflow-tooltip
      />
      <el-table-column
        prop="totalAmountOfTheProductFeeRmb"
        label="产品费总金额（人民币）"
        align="center"
        width="180"
        show-overflow-tooltip
      />

      <el-table-column
        prop="purchasePirce"
        label="采购单价（分摊前）"
        align="center"
        width="140"
        show-overflow-tooltip
      />
      <el-table-column
        prop="purchaseApportionPirce"
        label="采购单价（分摊后）"
        align="center"
        width="140"
        show-overflow-tooltip
      />

      <el-table-column
        prop="totalAmountOfPurchasesBeforeApportionment"
        label="分摊前采购总金额"
        align="center"
        width="140"
        show-overflow-tooltip
      />

      <el-table-column
        prop="apportionPrice"
        label="分摊金额"
        align="center"
        width="120"
        show-overflow-tooltip
      />
      <el-table-column
        prop="purchaseTotalAmount"
        label="采购总金额"
        align="center"
        width="120"
        show-overflow-tooltip
      />

      <el-table-column
        prop="grossProfit"
        label="毛利"
        align="center"
        width="120"
        show-overflow-tooltip
      />

      <el-table-column
        prop="profitMargin"
        label="产品利润率"
        align="center"
        width="120"
        show-overflow-tooltip
      >

        <template slot-scope="scope">
          <span v-show="scope.row.profitMargin">
            {{ scope.row.profitMargin }} %</span
          >
        </template>
      </el-table-column>

      <el-table-column
        prop="averagePurchasePriceRecent30Days"
        label="近30天平均采购价"
        align="center"
        width="140"
        show-overflow-tooltip
      />
      <el-table-column
        prop="payTotalAmount"
        label="支付总金额"
        align="center"
        width="120"
        show-overflow-tooltip
      />
      <el-table-column
        prop="payPurchaseApportionPrice"
        label="支付采购单价（分摊后）"
        align="center"
        width="120"
        show-overflow-tooltip
      />
      <el-table-column
        prop="payFee"
        label="支付手续费"
        align="center"
        width="120"
        show-overflow-tooltip
      />
      <el-table-column
        prop="payRefundAmount"
        label="支付退款金额"
        align="center"
        width="120"
        show-overflow-tooltip
      />
      <el-table-column
        prop="payRefundFee"
        label="支付退款手续费"
        align="center"
        width="120"
        show-overflow-tooltip
      />
      <el-table-column
        prop="refundAmount"
        label="平台退款金额"
        align="center"
        width="120"
        show-overflow-tooltip
      />
    </el-table>
    <!-- 分页 -->
    <div style="position: absolute;right: 20px;bottom:0;height: 70px; ">
      <pagination
        :total="total"
        :page.sync="queryParams.current"
        :page-sizes="pageSizes"
        :limit.sync="queryParams.size"
        @pagination="getOrderDetail"
      />
    </div>
    <!-- 物流轨迹弹窗 -->
    <LogisticsTrackDialog
      :show.sync="logisticsTrackDialogData.show"
      :logisticsId=logisticsTrackDialogData.logisticsId>
    </LogisticsTrackDialog>
    <!-- 选择本地弹窗 -->
    <SelectProDialog
      :show.sync="selectProDialogData.show"
      :order1688ItemId="selectProDialogData.order1688ItemId"
      @success="handleSelectSuccess"
    ></SelectProDialog>
  </div>
</template>

<script>
// 接口
import { order1688DetailApi } from "@/api/purchaseManage/1688Order";
// 组件
import LogisticsTrackDialog from "./logisticsTrackDialog.vue";
import SelectProDialog from "./selectProDialog.vue";


export default {
  name: "1688OrderDetail",
  components: {
    LogisticsTrackDialog,
    SelectProDialog,
  },
  props: {},
  data() {
    return {
      total: 0,
      loading: false,
      pageSizes: [30, 50, 100],
      queryParams: {
        current: 1,
        size: 30,
        type: "0",
        keyword: "",
        orderNo: ""
      },
      cloneQueryParams: {},
      detailTableData: [],
      apportionTotalPrice: 12, // 分摊总金额
      purchaseAllTotalAmount: 23, // 采购总金额
      purchaseTotalQty: 22, // 采购总数量
      refundTotalAmount: 16, // 退款总金额
      selectQueryTypes: [
        { label: "产品名", command: "0" },
        { label: "SKU编码", command: "1" }
      ],
      labelObj: {
        type: "产品名"
      },
      logisticsTrackDialogData: {
        show: false,
        logisticsId: "",
      },
      selectProDialogData: {
        show: false,
        order1688ItemId: ""
      }, // 选择本地产品弹窗

    };
  },
  watch: {
    '$route'(to, from) {
      if (to.name === '1688OrderDetail') {
        this.getOrderDetail();
      }
    }
  },
  mounted() {
    this.getOrderDetail();
    this.cloneQueryParams = this._.cloneDeep(this.queryParams);
  },
  methods: {
    getOrderDetail() {
      const orderNo = this.$route.query.orderNo;
      if (!orderNo) {
        return this.$message.warning("缺少订单号参数");
      }
      const params = { ...this.queryParams, orderNo: orderNo };
      for (const key in params) {
        if (params[key] === "") {
          delete params[key];
        }
      }
      this.loading = true;
      order1688DetailApi(params).then(res => {
          this.detailTableData = res.data.pageInfo.records;
          this.total = parseInt(res.data.pageInfo.total);
          // 汇总
          this.purchaseTotalQty = res.data.purchaseTotalQty || 0;
          this.apportionTotalPrice = res.data.apportionTotalPrice || 0;
          this.purchaseAllTotalAmount = res.data.purchaseAllTotalAmount || 0;
          this.refundTotalAmount = res.data.refundTotalAmount || 0;
      }).finally(() => {
          this.loading = false;
      });
    },
    handleQuery() {
      this.queryParams.current = 1;
      this.getOrderDetail();
    },
    resetQuery() {
      this.queryParams = this._.cloneDeep(this.cloneQueryParams);
      this.labelObj.type = "产品名";
      this.handleQuery();
    },
    //下拉选择点击事件
    handleCommand(command, p1) {
      this.labelObj[p1] = command.label;
      this.queryParams[p1] = command.command;
    },
    // 1688运单哈点击查看对应物流轨迹
    showLogisticsTrack(data) {
      this.logisticsTrackDialogData.show = true;
      this.logisticsTrackDialogData.logisticsId = data.logisticsId;
    },
    // 算合计
    getSummaries(param) {
      const { columns, data } = param;
      const sums = [];
      columns.forEach((column, index) => {
        if (index === 0) {
          sums[index] = "合计";
          return;
        }
        switch (column.property) {
          case "purchaseQty":
            sums[index] = this.purchaseTotalQty;
            break;
          case "purchaseTotalAmount":
            sums[index] = this.purchaseAllTotalAmount;
            break;
          case "refundAmount":
            sums[index] = this.refundTotalAmount;
            break;
          case "apportionPrice":
            sums[index] = this.apportionTotalPrice;
            break;
          default:
            sums[index] = "";
        }
      });

      return sums;
    },
    // 选择产品
    handleSelectProduct(row) {
      this.selectProDialogData.order1688ItemId = row.id; // 1688订单商品ID
      this.selectProDialogData.show = true;
    },
    handleSelectSuccess(product) {
      this.getOrderDetail();
    },
  }
};
</script>

<style lang="scss" scoped>
.el-dropdown-link {
  cursor: pointer;
  font-size: 14px;
  color: #606266;
  font-weight: 700;
  display: inline-block;
  text-align: right;
}
.truncate-text {
    max-height: 48px;
    line-height: 16px;
    overflow: hidden;
    text-overflow: ellipsis;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
  }

  .pagination-container{
    position: relative;
  }
  ::v-deep .sku-info-cell .cell {
    white-space: normal !important;
    overflow: visible !important;
  }
  .sku-text-ellipsis {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .sku-source-tag {
    color: #E6A23C;
    font-size: 12px;
    word-break: break-all;
    white-space: normal;
  }
</style>
