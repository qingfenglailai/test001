<template>
  <div class="app-container">
    <el-form
      :model="queryParams"
      ref="queryForm"
      :inline="true"
      v-show="showSearch"
    >
      <!-- <el-form-item label="单号：" prop="keyword">
        <el-input
          v-model="queryParams.keyword"
          placeholder="请输入单号"
          clearable
          size="small"
          @keyup.enter.native="handleQuery"
        />
      </el-form-item> -->
      <el-form-item label="商户：" prop="merchantName">
        <el-input
          v-model="queryParams.merchantName"
          placeholder="请选择商户"
          clearable
          size="small"
          @focus="clkShowM"
          @clear="clearMerchant"
        />
      </el-form-item>
      <!-- <el-form-item label="订单状态：" prop="status">
        <el-select
          size="small"
          v-model="queryParams.status"
          value-key="id"
          clearable
          placeholder="请选择状态"
        >
          <el-option
            v-for="item in statusList"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          >
          </el-option>
        </el-select>
      </el-form-item> -->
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

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="el-icon-plus"
          size="mini"
          @click="createOrder"
          >创建采购订单</el-button
        >
      </el-col>
      <right-toolbar
        :showSearch.sync="showSearch"
        @queryTable="getList"
      ></right-toolbar>
    </el-row>

    <el-table
      v-loading="loading"
      :data="noticeList"
      @selection-change="handleSelectionChange"
      :row-class-name="rowActive"
    >
      <el-table-column
        label="序号"
        type="index"
        show-overflow-tooltip
        width="50"
      />
      <el-table-column label="商户名" align="center" prop="merchantName" />
      <el-table-column
        label="采购订单编号"
        align="center"
        prop="orderNo"
        min-width="200"
      />
      <el-table-column
        label="货币"
        align="center"
        width="100"
        prop="currencyCode"
      />
      <el-table-column
        label="总价"
        align="center"
        width="100"
        prop="totalPrice"
      />
      <el-table-column
        label="待收金额"
        align="center"
        prop="unpaidBalance"
      ></el-table-column>
      <!-- <el-table-column
        label="仓库"
        align="center"
        prop="totalPrice"
        width="200"
      /> -->

      <!-- <el-table-column
        label="欠费订单"
        align="center"
        prop="totalPrice"
        width="100"
      >
        是</el-table-column
      > -->

      <!-- <el-table-column label="国家" align="center" prop="country" /> -->
      <!-- <el-table-column label="海运仓库" align="center" prop="shippingWarehouse"  /> -->
      <!-- <el-table-column label="追踪号码" align="center" prop="trackNo" /> -->
      <!-- <el-table-column label="销售助理" align="center" prop="assistantSalesperson"  /> -->
      <el-table-column
        label="修改时间"
        align="center"
        prop="created"
        width="200"
      >
        <template slot-scope="scope">
          <span>{{
            parseTime(scope.row.gmtModified, "{y}-{m}-{d} {h}:{i}:{s}")
          }}</span>
        </template>
      </el-table-column>

      <el-table-column label="订单状态" align="center" prop="status"
        ><template slot-scope="scope">
          {{ scope.row.status | statusFilter }}
        </template></el-table-column
      >
      <el-table-column
        label="操作"
        fixed="right"
        align="center"
        class-name="small-padding fixed-width"
        width="400"
      >
        <template slot-scope="scope">
          <el-button
            size="mini"
            icon="el-icon-view"
            type="text"
            @click="orderDetail(scope.row)"
            >详情</el-button
          >
          <!-- <el-button
            size="mini"
            type="text"
            icon="el-icon-message"
            @click="orderNotification(scope.row)"
            >邮件通知</el-button
          > -->

          <el-button
            class="confirmBtn"
            size="mini"
            type="text"
            icon="el-icon-check"
            v-if="scope.row.status === 'TO_BE_SUBMITTED'"
            @click="orderConfirm(scope.row)"
            >确认订单</el-button
          >
          <el-button
            class="deductBtn"
            size="mini"
            type="text"
            icon="el-icon-remove-outline"
            v-else-if="+scope.row.unpaidBalance > 0"
            @click="orderDeduct(scope.row)"
            >扣减余额</el-button
          >

          <el-button
            class="deleteBtn"
            size="mini"
            type="text"
            icon="el-icon-delete"
            v-if="scope.row.status === 'TO_BE_SUBMITTED'"
            @click="orderDelete(scope.row)"
            >删除订单</el-button
          >
          <el-button
            v-if="scope.row.status !== 'TO_BE_SUBMITTED'"
            size="mini"
            class="deductBtn"
            type="text"
            icon="el-icon-upload2"
            @click="orderExport(scope.row)"
            >导出</el-button
          >
        </template>
      </el-table-column>
    </el-table>

    <pagination
      v-show="total > 0"
      :total="total"
      :page.sync="queryParams.current"
      :limit.sync="queryParams.size"
      @pagination="getList"
    />
    <el-dialog :title="title" :visible.sync="open" append-to-body>
      <div>
        <el-table v-loading="loading" :data="storeList">
          <el-table-column label="店铺名称" align="center" prop="name" />
          <el-table-column
            label="店铺地址"
            align="center"
            prop="url"
            width="200"
            :show-overflow-tooltip="true"
          >
            <template slot-scope="scope">
              <el-link :href="scope.row.url" target="_blank">{{
                scope.row.url
              }}</el-link>
            </template>
          </el-table-column>
          <el-table-column label="来源" align="center" prop="source" />
          <el-table-column label="是否启用" align="center" prop="enabled">
            <template slot-scope="scope">
              <span>{{ scope.row.enabled ? "启用" : "未启用" }}</span>
            </template>
          </el-table-column>
          <el-table-column label="入驻时间" align="center" prop="activeTime">
            <template slot-scope="scope">
              <span>{{
                parseTime(scope.row.gmtCreate, "{y}-{m}-{d} {h}:{i}:{s}")
              }}</span>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </el-dialog>
    <order-detail-dialog ref="OrderDetailDialog" />
    <merchant-dialog
      :merchantDialogVisible="isShowM"
      v-on:listenMerchantDialog="receiveFromMerchantDialog"
      @closeDialog="closeMerchant"
    />
    <ConfirmDialog @init="getList" ref="ConfirmDialog"></ConfirmDialog>
    <DeductDialog @init="getList" ref="DeductDialog"></DeductDialog>
    <DeleteDialog @init="getList" ref="DeleteDialog"></DeleteDialog>
    <NotificationDialog
      @init="getList"
      ref="NotificationDialog"
    ></NotificationDialog>
    <!-- 选择商户dialog -->
    <CheckDialog @initOrderList="handleQuery" ref="CheckDialog" />
  </div>
</template>

<script>
import { listSaleOrder,purchaseOrderExcel } from "@/api/purchaseOrder/order.js";
import OrderDetailDialog from "./detail/index.vue";
import MerchantDialog from "@/views/business/order/MerchantDialog";
import CheckDialog from "./CheckDialog.vue";
import ConfirmDialog from "./listDialogs/ConfirmDialog.vue";
import DeductDialog from "./listDialogs/DeductDialog.vue";
import DeleteDialog from "./listDialogs/DeleteDialog.vue";
import NotificationDialog from "./listDialogs/NotificationDialog.vue";

export default {
  name: "saleOrder",
  components: {
    OrderDetailDialog,
    MerchantDialog,
    CheckDialog,
    ConfirmDialog,
    DeductDialog,
    DeleteDialog,
    NotificationDialog
  },
  filters: {
    statusFilter(status) {
      const statusMap = {
        TO_BE_SUBMITTED: "待确认",
        SUBMITTED: "已确认",
        COMPLETED: "已完成"
      };
      return statusMap[status];
    }
  },
  data() {
    return {
      // 遮罩层
      loading: true,
      // 选中数组
      ids: [],
      // 非单个禁用
      single: true,
      // 非多个禁用
      multiple: true,
      // 显示搜索条件
      showSearch: true,
      // 总条数
      total: 0,
      // 表格数据
      noticeList: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      // 查询参数
      queryParams: {
        current: 1,
        size: 10,
        keyword: undefined,
        merchantId: "",
        merchantName: "",
        status: ""
      },
      statusList: [
        { label: "全部", value: "" },
        { label: "待确认", value: "TO_BE_SUBMITTED" },
        { label: "已确认", value: "SUBMITTED" },
        { label: "已完成", value: "COMPLETED" }
      ],
      // 表单参数
      form: {},
      //店铺列表
      storeList: [],
      isShow: false,
      isShowM: false,
      type: false,
      pid: 0
    };
  },
  created() {
    this.getList();
  },
  methods: {
   async orderExport(item){
      console.log(item)
      const data = await purchaseOrderExcel({id:item.id})
      console.log(data)
      let blob = new Blob([data], {
      // type: 'application/actet-stream;charset=utf-8'
        type: 'application/vnd.ms-excel'
      }); // 构造一个blob对象来处理数据，并设置文件类型
      console.log(blob)
      let a = document.createElement('a'); // 生成一个a标签
      let href = window.URL.createObjectURL(blob); //创建下载的链接
      a.href = href; //指定下载链接
      a.download = 'createPurchaseSKU_ch.xls'//指定下载文件名
      // a.setAttribute('download', 'fileName')
      document.body.appendChild(a); //把a标签加到页面中
      a.click(); //触发a标签下载
      document.body.removeChild(a); //下载完成移除元素
      window.URL.revokeObjectURL(href); //释放掉blob对象
    },
    createOrder() {
      this.$refs.CheckDialog.open();
    },
    /** 查询列表 */
    getList() {
      this.loading = true;
      if (this.queryParams.merchantName == "") {
        this.queryParams.merchantId = "";
      }
      listSaleOrder(this.queryParams).then((response) => {
        this.noticeList = response.data.records;
        this.total = parseInt(response.data.total);
        this.loading = false;
      });
    },
    // 取消按钮
    cancel() {
      this.open = false;
      this.reset();
    },
    orderDetail(item) {
      this.$refs.OrderDetailDialog.open(item);
    },
    close() {
      this.isShow = false;
    },
    closeMerchant() {
      this.isShowM = false;
    },
    clkShowM() {
      this.isShowM = true;
    },
    // 表单重置
    reset() {
      this.form = {
        noticeId: undefined,
        noticeTitle: undefined,
        noticeType: undefined,
        noticeContent: undefined,
        status: "0"
      };
      this.resetForm("form");
    },
    /** 搜索按钮操作 */
    handleQuery() {
      this.queryParams.current = 1;
      this.getList();
    },
    /** 重置按钮操作 */
    resetQuery() {
      this.resetForm("queryForm");
      this.handleQuery();
    },
    // 多选框选中数据
    handleSelectionChange(selection) {
      this.ids = selection.map((item) => item.noticeId);
      this.single = selection.length != 1;
      this.multiple = !selection.length;
    },

    detail(row) {
      this.open = true;
      this.title = `商户${row.name}的所有店铺`;
    },
    receiveFromMerchantDialog(query) {
      this.queryParams.merchantId = query.id;
      this.queryParams.merchantName = query.name;
    },
    clearMerchant() {
      this.queryParams.merchantId = "";
      this.queryParams.merchantName = "";
    },
    rowActive({ row }) {
      if (!row.active) {
        return "warning-row";
      }
      return "";
    },
    orderNotification(item) {
      this.$refs.NotificationDialog.open(item);
    },
    orderDelete(item) {
      this.$refs.DeleteDialog.open(item);
    },
    orderConfirm(item) {
      this.$refs.ConfirmDialog.open(item);
    },
    orderDeduct(item) {
      this.$refs.DeductDialog.open(item);
    }
  }
};
</script>
<style lang="scss" scoped>
.deleteBtn {
  color: #db1725 !important;
}
.confirmBtn {
  color: #fcbe2e !important;
}
.deductBtn {
  color: #19a875 !important;
}
.btn {
  margin: 0 10px;
}
.checkBox {
  margin: 0 10px;
  font-weight: 700;
}
</style>
