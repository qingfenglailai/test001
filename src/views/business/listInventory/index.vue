<template>
  <div class="app-container">
    <el-form
      :model="queryParams"
      ref="queryForm"
      :inline="true"
      v-show="showSearch"
    >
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
      <el-form-item label="sku编码：" prop="ecSku">
        <el-input
          v-model="queryParams.ecSku"
          placeholder="请输入sku编码"
          clearable
          size="small"
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="订单编号" prop="orderNo">
        <el-input
          v-model="queryParams.orderNo"
          placeholder="请输入订单编号"
          clearable
          size="small"
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="库存类型：" prop="historyType">
        <el-select
          size="small"
          v-model="queryParams.historyType"
          value-key="id"
          clearable
          placeholder="请选择状态"
        >
          <el-option
            v-for="item in historyTypeList"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          >
          </el-option>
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
    <!--
    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="el-icon-plus"
          size="mini"
          @click="addBind"
          >新建商户易仓sku绑定关系</el-button
        >
      </el-col>
      <right-toolbar
        :showSearch.sync="showSearch"
        @queryTable="getList"
      ></right-toolbar>
    </el-row> -->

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
        fixed
      />
      <el-table-column
        label="商户名"
        fixed
        align="center"
        prop="merchantName"
      />
      <el-table-column
        label="易仓产品sku"
        fixed
        align="center"
        prop="ecProductSku"
        min-width="160"
      />
      <el-table-column
        label="易仓产品sku标题"
        align="center"
        prop="ecProductSkuTitle"
        min-width="160"
      />
      <el-table-column
        label="账单库存变化	"
        align="center"
        prop="inventoryChange"
        min-width="160"
      />
      <el-table-column
        label="关联的订单编号"
        align="center"
        prop="orderNo"
        min-width="200"
      />
      <el-table-column label="库存类型" align="center" width="170">
        <template slot-scope="scope">
          <el-tag>{{ scope.row.historyType | historyTypeFilter }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column
        label="备注"
        align="center"
        prop="remark"
        min-width="160"
      />
      <el-table-column
        label="凭证图片"
        align="center"
        width="150"
        class="imgClass"
      >
        <template slot-scope="scope">
          <div style="height: 80px">
            <img
              style="width: 80px"
              v-if="scope.row.proofImgUrl"
              :src="scope.row.proofImgUrl"
              alt="no img found"
            />
            <img
              style="width: 80px"
              v-else
              src="../../../assets/images/noImage.jpg"
              alt="no img found"
            />
          </div>
        </template>
      </el-table-column>

      <el-table-column
        label="更新时间"
        align="center"
        width="200"
        prop="gmtModified"
      />
      <el-table-column
        label="操作"
        align="center"
        fixed="right"
        class-name="small-padding fixed-width"
        min-width="100"
      >
        <template slot-scope="scope">
          <el-button
            v-if="scope.row.historyType === 0"
            size="mini"
            icon="el-icon-view"
            type="text"
            @click="orderDetail(scope.row)"
            >关联订单详情</el-button
          >
           <el-button
            v-if="scope.row.historyType === 1"
            size="mini"
            type="text"
            icon="el-icon-view"
            @click="orderSettlement(scope.row,'preview')"
          >关联订单详情</el-button>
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

    <merchant-dialog
      :merchantDialogVisible="isShowM"
      v-on:listenMerchantDialog="receiveFromMerchantDialog"
      @closeDialog="closeMerchant"
    />

    <order-detail-dialog ref="OrderDetailDialog" />
    <OrderSettlement ref="OrderSettlement" />
  </div>
</template>

<script>
import { listInventory } from "@/api/business/inventory.js";
import MerchantDialog from "@/views/business/order/MerchantDialog";
import OrderDetailDialog from "@/views/purchaseOrder/order/detail/index";
import OrderSettlement from "@/views/business/order/components/OrderSettlementDialog";


export default {
  name: "purchaseOrderBind",
  components: {
    MerchantDialog,
    OrderDetailDialog,
    OrderSettlement
  },
  filters: {
    historyTypeFilter(historyType) {
      const historyTypeMap = {
        0: "商户采购订单增加库存",
        1: "shopify订单库存扣减",
        2: "管理员初始化库存",
        3: "管理员手动增加库存",
        4: "管理员手动扣减库存"
      };
      return historyTypeMap[historyType];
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
        isActive: "",
        productSku: "",
        merchantId: "",
        historyType: "",
        merchantName: ""
      },
      historyTypeList: [
        { label: "全部", value: "" },
        { label: "商户采购订单增加库存", value: "0" },
        { label: "shopify订单库存扣减", value: "1" },
        { label: "管理员初始化库存", value: "2" },
        { label: "管理员手动增加库存", value: "3" },
        { label: "管理员手动扣减库存", value: "4" }
      ],
      checked: false,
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
    orderSettlement(item,type){
      console.log(item)
      const { orderId , merchantId , merchantName} = item
      this.$refs.OrderSettlement.open({ id: orderId,merchantId,merchantName },type)
    },
    orderDetail(item) {
      const { orderId } = item;
      this.$refs.OrderDetailDialog.open({ id: orderId });
    },
    addBind() {
      this.$refs.BindDialog.open();
    },
    /** 查询列表 */
    getList() {
      this.loading = true;
      if (this.queryParams.merchantName == "") {
        this.queryParams.merchantId = "";
      }
      listInventory(this.queryParams).then(response => {
        console.log(response);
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
      this.ids = selection.map(item => item.noticeId);
      this.single = selection.length != 1;
      this.multiple = !selection.length;
    },

    detail(row) {
      this.open = true;
      this.title = `商户${row.name}的所有店铺`;
    },
    receiveFromMerchantDialog(query) {
      // console.log('query', query)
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
