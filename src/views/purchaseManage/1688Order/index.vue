<template>
  <div class="app-container">
    <!-- 表单 -->
    <el-form
      :model="queryParams"
      ref="queryForm"
      :inline="true"
      class="formbox"
      label-width="70px"
    >
      <el-form-item label="">
        <!-- 1688订单等查询 -->
        <div class="display-flex">
          <div style="width: 120px; text-align: right">
            <el-dropdown
              @command="
                (cmd, ...args) => this.handleCommand(cmd, 'orderNumberType')
              "
            >
              <span class="el-dropdown-link">
                {{ labelObj.orderNumberType
                }}<i class="el-icon-arrow-down el-icon--right"></i>
              </span>
              <el-dropdown-menu slot="dropdown">
                <el-dropdown-item
                  v-for="item in selectNumTypes"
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
              v-model.trim="queryParams.orderNumber"
              placeholder="回车Enter批量搜索"
              clearable
              style="width: 220px"
              size="small"
              @keyup.enter.native="mulHandleQuery(queryParams.orderNumber)"
            />
          </div>
        </div>
      </el-form-item>
      <!-- 时间 -->
      <el-form-item label="">
        <div class="display-flex">
          <div style="width: 90px; text-align: right">
            <el-dropdown
              @command="(cmd, ...args) => this.handleCommand(cmd, 'dateType')"
            >
              <span class="el-dropdown-link">
                {{ labelObj.dateType
                }}<i class="el-icon-arrow-down el-icon--right"></i>
              </span>
              <el-dropdown-menu slot="dropdown">
                <el-dropdown-item
                  v-for="item in selectTimeTypes"
                  :key="item.command"
                  :command="item"
                >
                  {{ item.label }}
                </el-dropdown-item>
              </el-dropdown-menu>
            </el-dropdown>
          </div>
          <div style="margin-left: 3px">
            <el-date-picker
              style="width: 220px"
              v-model="queryParams.startDate"
              size="small"
              placeholder="开始时间"
              value-format="yyyy-MM-dd"
              type="date"
              :picker-options="startPickerOptions"
              @change="handleQuery"
            ></el-date-picker>
            <span style="box-sizing: border-box; margin: 0 6px">-</span>
            <el-date-picker
              style="width: 220px"
              v-model="queryParams.endDate"
              size="small"
              placeholder="结束时间"
              value-format="yyyy-MM-dd"
              type="date"
              :picker-options="endPickerOptions"
              @change="handleQuery"
            ></el-date-picker>
          </div>
        </div>
      </el-form-item>
      <el-form-item label="客户" label-width="50px">
        <el-select
          v-model="queryParams.cusId"
          placeholder="请选择客户"
          clearable
          collapse-tags
          multiple
          filterable
          allow-create
          size="small"
          style="width: 220px"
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
      <el-form-item label="采购员">
        <el-select
          v-model="queryParams.userId"
          placeholder="请选择采购员"
          clearable
          collapse-tags
          multiple
          filterable
          allow-create
          size="small"
          style="width: 220px"
          @change="handleQuery"
        >
          <el-option
            v-for="item in purchaseOptions"
            :key="item.userId"
            :label="item.nickName"
            :value="item.userId"
          />
        </el-select>
      </el-form-item>
      <!-- 备注 -->
      <el-form-item>
        <div class="display-flex">
          <div style="width: 120px; text-align: right">
            <el-dropdown
              @command="(cmd, ...args) => this.handleCommand(cmd, 'remarkType')"
            >
              <span class="el-dropdown-link">
                {{ labelObj.remarkType
                }}<i class="el-icon-arrow-down el-icon--right"></i>
              </span>
              <el-dropdown-menu slot="dropdown">
                <el-dropdown-item
                  v-for="item in selectRemarkTypes"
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
              v-model.trim="queryParams.remark"
              placeholder="请输入关键词搜索"
              clearable
              style="width: 220px"
              size="small"
              @keyup.enter.native="handleQuery"
            />
          </div>
        </div>
      </el-form-item>
      <!-- <el-form-item label="仓库" label-width="50px">
          <el-select
            v-model="queryParams.warehouseCode"
            placeholder="请选择仓库"
            clearable
            size="small"
            style="width: 220px;"
            @change="handleQuery"
            >
            <el-option
                v-for="item in warehouseOptions"
                :key="item.whCode"
                :label="item.whName"
                :value="item.whCode"
            />
            </el-select>
      </el-form-item> -->
      <el-form-item label="物流状态" prop="type" label-width="93px">
        <el-select
          v-model="queryParams.logisticsStatus"
          placeholder="请选择物流状态"
          clearable
          size="small"
          style="width: 220px"
          @change="handleQuery"
        >
          <el-option
            v-for="item in logisticsStatusOptions"
            :key="item.dictValue"
            :label="item.dictLabel"
            :value="item.dictValue"
          />
        </el-select>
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
    <!-- 功能按钮 -->
    <div>
      <!-- <el-button size="mini" type="primary" plain @click="mulPay" v-hasPermi="['purchase:1688Order:mulPay']">批量支付</el-button> -->
      <el-button
        v-show="queryParams.status == '2'"
        size="mini"
        type="primary"
        plain
        @click="mulUrge"
        v-hasPermi="['purchase:1688Order:mulUrge']"
        >批量催卖家发货</el-button
      >
      <el-button
        size="mini"
        type="primary"
        plain
        @click="exportOrder1688"
        v-hasPermi="['purchase:1688Order:export']"
        :loading="exportLoading"
        :disabled="exportLoading"
      >
        导出</el-button
      >
    </div>
    <!-- 切换 -->
    <div style="margin-top: 10px">
      <el-tabs v-model="queryParams.status" @tab-click="handleClick">
        <el-tab-pane label="全部" name="all"></el-tab-pane>
        <el-tab-pane
          v-for="tab in statusTabs"
          :key="tab.dictValue"
          :label="tab.dictLabel"
          :name="tab.dictValue"
        >
        </el-tab-pane>
      </el-tabs>
    </div>
    <!-- 表格 -->
    <el-table
      ref="mainTableRef"
      :data="tableData"
      style="width: 100%"
      v-loading="loading"
      :height="tableHeight"
      class="tableClass"
      @selection-change="handleSelectionChange"
    >
      <el-table-column type="selection" width="55" fixed="left">
      </el-table-column>
      <el-table-column
        prop=""
        label="1688订单号"
        align="center"
        width="180"
        show-overflow-tooltip
      >
        <template slot-scope="scope">
          <div>
            <el-link
              @click="to1688(scope.row.orderNo)"
              style="color: #409eff"
              >{{ scope.row.orderNo }}</el-link
            >
          </div>
          <el-button type="text" size="small" @click="toOrdrDetail(scope.row)"
            >详情</el-button
          >
        </template>
      </el-table-column>
      <el-table-column
        prop=""
        label="1688订单状态"
        align="center"
        width="110"
        show-overflow-tooltip
      >
        <template slot-scope="scope">
          <span :style="{ color: getStatusColor(scope.row.status) }">
            {{ getStatusLabel(scope.row.status) }}
          </span>
        </template>
      </el-table-column>
      <el-table-column
        prop="shopName"
        label="店铺名称"
        align="center"
        width="140"
        show-overflow-tooltip
      />
      <el-table-column
        prop="cusCode"
        label="客户"
        align="center"
        width="120"
        show-overflow-tooltip
      />
      <el-table-column
        prop="purchase1688OrderCode"
        label="关联采购单号"
        align="center"
        width="160"
        show-overflow-tooltip
      >
        <template slot-scope="scope">
          <el-link
            @click="toPurchase1688Order(scope.row.purchase1688OrderCode)"
            style="color: #409eff"
            >{{ scope.row.purchase1688OrderCode }}</el-link
          >
        </template>
      </el-table-column>
      <el-table-column
        prop="alipayTradeId"
        label="外部支付交易ID"
        align="center"
        width="160"
        show-overflow-tooltip
      />
      <el-table-column
        prop=""
        label="物流信息"
        width="180"
        header-align="center"
        align="left"
      >
        <template slot-scope="scope">
          <div>{{ scope.row.logisticsTraceTime }}</div>
          <el-tooltip :content="scope.row.logisticsRemark" placement="top">
            <div class="logistics-remark">{{ scope.row.logisticsRemark }}</div>
          </el-tooltip>
          <el-button
            v-if="scope.row.logisticsTraceTime"
            type="text"
            size="mini"
            @click="showLogistics(scope.row)"
            >更多</el-button
          >
        </template>
      </el-table-column>
      <el-table-column
        prop="itemTotalQty"
        label="1688下单总数量"
        align="center"
        width="140"
        show-overflow-tooltip
      />
      <el-table-column
        prop="sumProductPayment"
        label="1688下单产品金额"
        align="center"
        width="140"
        show-overflow-tooltip
      />
      <el-table-column
        prop="shippingFee"
        label="运费"
        align="center"
        width="120"
        show-overflow-tooltip
      />
      <el-table-column
        prop="otherFeesOrDiscounts"
        label="其他费用或者折扣"
        align="center"
        width="130"
        show-overflow-tooltip
      />
      <el-table-column
        prop="totalAmount"
        label="应付总金额"
        align="center"
        width="120"
        show-overflow-tooltip
      />
      <el-table-column
        prop="refundPayment"
        label="退款金额"
        align="center"
        width="120"
        show-overflow-tooltip
      />
      <el-table-column
        prop="buyerLoginId"
        label="买家账号"
        align="center"
        width="160"
        show-overflow-tooltip
      />
      <el-table-column
        prop="sellerLoginId"
        label="卖家账号"
        align="center"
        width="160"
        show-overflow-tooltip
      />
      <el-table-column
        prop="purchaseRemark"
        label="1688备注"
        align="center"
        width="120"
        show-overflow-tooltip
      />
      <el-table-column
        prop="remark"
        label="内部备注"
        align="center"
        width="120"
        show-overflow-tooltip
      />
      <el-table-column
        prop="buyer"
        label="采购员"
        align="center"
        width="120"
        show-overflow-tooltip
      />
      <el-table-column
        prop="purchaseTime"
        label="下单时间"
        align="center"
        width="180"
        show-overflow-tooltip
      />
      <el-table-column
        prop="payTime"
        label="付款时间"
        align="center"
        width="180"
        show-overflow-tooltip
      />
      <el-table-column
        prop="allDeliveredTime"
        label="发货时间"
        align="center"
        width="180"
        show-overflow-tooltip
      />
    </el-table>
    <!-- 分页 -->
    <div>
      <pagination
        :total="total"
        :page.sync="queryParams.current"
        :page-sizes="pageSizes"
        :limit.sync="queryParams.size"
        @pagination="getList"
      />
    </div>
    <!-- 批量查询 -->
    <MulSearchDialog
      mulTitle="批量查询"
      :show.sync="mulSearchDialogData.show"
      labelText="请输入对应查询内容"
      tipText="提示：每行一个查询内容,换行输入或者逗号分隔多个内容"
      @save="saveMulSearch"
    ></MulSearchDialog>
    <!-- 查看物流信息 -->
    <LogisticsInfoDialog
      :show.sync="logisticsInfoDialogData.show"
      :orderId="logisticsInfoDialogData.orderId"
      :orderNo="logisticsInfoDialogData.orderNo"
      :logisticsCompanyList="logisticsCompanyList"
    >
    </LogisticsInfoDialog>
  </div>
</template>

<script>
// 接口
import { getCustomerList } from "@/api/system/customer";
import { getManageUsersByTypeApi } from "@/api/system/user";
import { listWareHouse } from "@/api/business/stock";
import {
  order1688PageApi,
  export1688OrderApi,
  urgeDeliveryApi,
  logisticsCompanyApi
} from "@/api/purchaseManage/1688Order";

// 组件
import MulSearchDialog from "../../billManage/billDetails/components/mulSearchDialog.vue";
import LogisticsInfoDialog from "./components/logisticsInfoDialog.vue";

export default {
  name: "Order1688",
  components: {
    MulSearchDialog,
    LogisticsInfoDialog,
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
        orderNumberType: "0",
        orderNumber: "",
        dateType: "0",
        startDate: "",
        endDate: "",
        remarkType: "0",
        remark: "",
        logisticsStatus: "",
        cusId: "",
        userId: "", // 采购员
        status: "all", // 列表状态
        logisticsStatus: "", // 物流状态
        warehouseCode: "", // 仓库
      },
      tableData: [
        {
          id: 1,
          orderNo: "123456789012345678",
          status: "1",
          shopName: "阿里巴巴官方旗舰店",
          cusCode: "CUS001",
          purchase1688OrderCode: "PO20230101001",
          alipayTradeId: "2023010122001234567890",
          logisticsTraceTime: "2023-01-01 12:00:00",
          logisticsRemark:
            "在广东广州天河区天平架一公司进行下级地点扫描，即将发往：浙江宁波分拨中心，即将发往：浙江宁波分拨中心 ",
          itemTotalQty: 100,
          sumProductPayment: 5000.0,
          shippingFee: 50.0,
          otherFeesOrDiscounts: -20.0,
          totalAmount: 5030.0,
          refundPayment: 0.0,
          buyerLoginId: "buyer123@1688.com",
          sellerLoginId: "seller456@1688.com",
          purchaseRemark: "急需发货",
          remark: "VIP客户订单",
          buyer: "张三",
          purchaseTime: "2023-01-01 10:00:00",
          payTime: "",
          allDeliveredTime: "",
          logisticsStatus: "WAIT_SELLER_SEND_GOODS"
        },
        {
          id: 2,
          orderNo: "234567890123456789",
          status: "2",
          shopName: "淘宝优选店",
          cusCode: "CUS002",
          purchase1688OrderCode: "PO20230102002",
          alipayTradeId: "2023010222002345678901",
          logisticsTraceTime: "2023-01-02 14:30:00",
          logisticsRemark: "等待发货",
          itemTotalQty: 50,
          sumProductPayment: 2500.0,
          shippingFee: 30.0,
          otherFeesOrDiscounts: 0.0,
          totalAmount: 2530.0,
          refundPayment: 0.0,
          buyerLoginId: "buyer234@1688.com",
          sellerLoginId: "seller567@1688.com",
          purchaseRemark: "普通订单",
          remark: "常规订单",
          buyer: "李四",
          purchaseTime: "2023-01-02 09:15:00",
          payTime: "2023-01-02 09:20:00",
          allDeliveredTime: "",
          logisticsStatus: "WAIT_SELLER_SEND_GOODS"
        }
      ],
      tableHeight: 550, // 表格高度
      cloneQueryParams: {},
      merchantOptions: [], // 客户列表
      warehouseOptions: [], // 仓库列表
      purchaseOptions: [], // 采购员列表
      statusTabs: [], // 列表状态
      logisticsCompanyList: [
        {
          logisticsCompanyName: "测试公司",
          logisticsCompanyId: "0"
        },
        {
          logisticsCompanyName: "shufeng公司",
          logisticsCompanyId: "1"
        },
        {
          logisticsCompanyName: "nihao公司",
          logisticsCompanyId: "2"
        },
        {
          logisticsCompanyName: "圆通公司",
          logisticsCompanyId: "3"
        }
      ], // 物流公司列表
      multipleSelection: [], // 多选
      logisticsStatusOptions: [], // 物流状态列表
      selectNumTypes: [
        { label: "1688订单号", command: "0" },
        { label: "采购单号", command: "1" },
        { label: "供应商名称", command: "2" },
        { label: "外部支付交易ID", command: "3" }
      ],
      selectTimeTypes: [
        { label: "下单日期", command: "0" },
        { label: "付款日期", command: "1" }
      ],
      selectRemarkTypes: [
        { label: "1688备注", command: "0" },
        { label: "内部备注", command: "1" }
      ],
      labelObj: {
        orderNumberType: "1688订单号",
        dateType: "下单时间",
        remarkType: "1688备注"
      },
      mulSearchDialogData: {
        show: false
      },
      logisticsInfoDialogData: {
        show: false,
        orderId: "",
        orderNo: ""
      },
      startPickerOptions: {
        disabledDate: time => {
          if (!this.queryParams.endDate) {
            return false;
          }
          const endOfDay = new Date(this.queryParams.endDate);
          endOfDay.setHours(0, 0, 0, 0);
          const selectedDay = new Date(time);
          selectedDay.setHours(0, 0, 0, 0);
          return selectedDay > endOfDay;
        }
      },
      endPickerOptions: {
        disabledDate: time => {
          if (!this.queryParams.startDate) {
            return false;
          }
          const startOfDay = new Date(this.queryParams.startDate);
          startOfDay.setHours(0, 0, 0, 0);
          const selectedDay = new Date(time);
          selectedDay.setHours(0, 0, 0, 0);
          return selectedDay < startOfDay;
        }
      },
      exportLoading: false
    };
  },
  mounted() {
    this.getMerchantList();
    this.getPurchaseList();
    this.getWarehouseList();
    this.getLogisticsCompanyList();
    this.getDictData();
    this.handleQuery();
    this.cloneQueryParams = this._.cloneDeep(this.queryParams);
  },
  methods: {
    getList() {
      const params = { ...this.queryParams };
      for (const key in params) {
        if (params[key] === "") {
          delete params[key];
        }
      }
      console.log(this.queryParams, "1688订单查询条件");
      // this.loading = true;
      // order1688PageApi(params).then(res => {
      //     this.loading = false;
      //     this.tableData = res.data.records;
      //     this.total = parseInt(res.data.total);
      // });
    },
    handleQuery() {
      this.queryParams.current = 1;
      this.getList();
    },
    resetQuery() {
      this.queryParams = this._.cloneDeep(this.cloneQueryParams);
      this.labelObj.orderNumberType = "1688订单号";
      this.labelObj.dateType = "下单时间";
      this.labelObj.remarkType = "1688备注";
      this.handleQuery();
    },
    // 获取客户
    getMerchantList() {
      getCustomerList().then(res => {
        this.merchantOptions = res.data;
      });
    },
    // 获取仓库
    getWarehouseList() {
      listWareHouse().then(res => {
        this.warehouseOptions = res.data;
      });
    },
    // 获取采购员
    getPurchaseList() {
      const params = {
        manType: "2"
      };
      getManageUsersByTypeApi(params).then(res => {
        this.purchaseOptions = res.data;
      });
    },
    // 字典数据
    getDictData() {
      this.getDicts("logistics_status_1688").then(res => {
        this.logisticsStatusOptions = res.data;
      });
      this.getDicts("order_status_1688").then(res => {
        this.statusTabs = res.data;
      });
    },
    // 批量查询
    mulHandleQuery(data) {
      if (!data) {
        this.mulSearchDialogData.show = true;
      } else {
        this.handleQuery();
      }
    },
    // 批量弹窗保存
    saveMulSearch(data) {
      this.queryParams.orderNumber = data.replace(/[，\n]/g, ",");
      this.handleQuery();
      this.mulSearchDialogData.show = false;
    },
    // 下拉查询参数点击事件
    handleCommand(command, p1) {
      this.labelObj[p1] = command.label;
      this.queryParams[p1] = command.command;
    },
    // 批量支付
    mulPay() {},
    // 批量催卖家发货
    mulUrge() {
      const params = { ...this.queryParams };
      for (const key in params) {
        if (params[key] == "") {
          delete params[key];
        }
      }
      const excludeFields = [
        "current",
        "size",
        "status",
        "orderNumberType",
        "dateType",
        "remarkType"
      ];
      const result = this.checkRequiredFields(params, excludeFields);
      if (this.multipleSelection.length == 0 && !result) {
        this.$message.warning("请选择要操作的数据");
      } else {
        this.$confirm("确认催卖家发货吗？", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning"
        }).then(() => {
          const urgeParams =
            this.multipleSelection == ""
              ? params
              : { orderIds: this.multipleSelection };
          const that = this;
          urgeDeliveryApi(urgeParams)
            .then(res => {
              this.$message.success("催卖家发货成功");
            })
            .finally(() => {});
        });
      }
    },
    // 导出
    exportOrder1688() {
      const params = { ...this.queryParams };
      for (const key in params) {
        if (params[key] == "") {
          delete params[key];
        }
      }
      const excludeFields = [
        "current",
        "size",
        "status",
        "orderNumberType",
        "dateType",
        "remarkType"
      ];
      const result = this.checkRequiredFields(params, excludeFields);
      if (this.multipleSelection.length == 0 && !result) {
        this.$message.warning("请选择要导出的数据");
      } else {
        this.exportLoading = true;
        const exportParams =
          this.multipleSelection == ""
            ? params
            : { exportOrderIds: this.multipleSelection };
        const that = this;
        // export1688OrderApi(exportParams)
        //   .then(res => {
        //     that.exportFile(res, "1688订单.xlsx", "application/vnd.ms-excel");
        //   })
        //   .finally(() => {
        //     that.exportLoading = false;
        //   });
      }
    },
    // 列表切换
    handleClick(tab) {
      this.queryParams.status = tab._props.name;
      this.handleQuery();
    },
    // 列表勾选
    handleSelectionChange(data) {
      this.multipleSelection = data.map(item => item.id);
    },
    // 1688订单跳转后台详情
    to1688(data) {
      window.open(
        `https://air.1688.com/app/ctf-page/trade-order-detail/index.html?orderId=${data}`
      );
    },
    // 跳转到1688订单详情
    toOrdrDetail(row) {
      console.log(row.orderNo, "1688订单跳转详情");
      
      this.$router.push({
        path: "/purchaseNew/1688OrderDetail",
        query: {
          orderNo: row.orderNo
        }
      });
    },
    // 状态映射
    getStatusLabel(status) {
      const item = this.statusTabs.find(t => t.dictValue === status);
      return item ? item.dictLabel : "";
    },
    // 状态映射
    getStatusColor(status) {
      const item = this.statusTabs.find(t => t.dictValue === status);
      // 根据 dictLabel 返回颜色，例如：
      const colors = {
        待付款: "#F56C6C",
        待发货: "#E6A23C",
        待收货: "#4ECDC4",
        已收货: "#409EFF",
        已完成: "#67C23A",
        已取消: "#909399",
        交易中止: "#606266",
        其他: "#606266",
        退款售后: "#E74C3C"
      };
      return colors[item?.dictLabel] || "#666";
    },
    // 跳转到采购管理
    toPurchase1688Order(data) {
      console.log(data, "等做完采购单管理再跳");
    },
    // 查看物流信息
    showLogistics(data) {
      this.logisticsInfoDialogData.show = true;
      this.logisticsInfoDialogData.orderId = data.id;
      this.logisticsInfoDialogData.orderNo = data.orderNo;
    },
    // 获取公司下拉列表
    getLogisticsCompanyList() {
      // logisticsCompanyApi().then(res=>{
      //   this.logisticsCompanyList = res.data;
      // })
    }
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

.logistics-remark {
  max-height: 48px;
  line-height: 16px;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

::v-deep.el-form-item {
  margin-bottom: 10px;
}
</style>
