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
      <el-form-item label="sku编码：" prop="productSku">
        <el-input
          v-model="queryParams.productSku"
          placeholder="请输入sku编码"
          clearable
          size="small"
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="活跃状态：" prop="isActive">
        <el-select
          size="small"
          v-model="queryParams.isActive"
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
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="el-icon-plus"
          size="mini"
          @click="$refs.ExcelDialog.open()"
          >批量绑定</el-button
        >
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="el-icon-plus"
          size="mini"
          @click="$refs.UpdateExcelDialog.open()"
          >批量更新</el-button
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
      <!-- <el-table-column
        label="序号"
        type="index"
        show-overflow-tooltip
        width="50"
        fixed
      /> -->
      <el-table-column
        label="商户名"
        fixed
        align="center"
        prop="merchantName"
      />
      <el-table-column
        label="图片"
        align="center"
        width="150"
        fixed
        class="imgClass"
      >
        <template slot-scope="scope">
          <div style="height: 80px">
            <el-image
              :src="scope.row.mainImg"
              :style="`width:80px;height:80px;`"
            ></el-image>
            <!-- <img
              style="width: 80px"
              v-if="scope.row.mainImg"
              :src="scope.row.mainImg"
              alt="no img found"
            />
            <img
              style="width: 80px"
              v-else
              src="../../../assets/images/noImage.jpg"
              alt="no img found"
            /> -->
          </div>
        </template>
      </el-table-column>
      <el-table-column
        label="sku编码"
        align="center"
        prop="productSku"
        fixed
        min-width="160"
      />
      <el-table-column
        label="sku标题	"
        align="center"
        prop="productTitle"
        min-width="160"
      />
      <el-table-column
        label="账单库存	"
        align="center"
        prop="billInventory"
        min-width="160"
      />
      <el-table-column
        label="货币"
        align="center"
        width="120"
        prop="currencyCode"
      />
      <el-table-column
        label="对客户报价"
        align="center"
        width="120"
        prop="productDeclaredValue"
      />
      <el-table-column
        label="sku打包费用"
        align="center"
        prop="packingCharge"
        min-width="170"
      >
        <template slot-scope="scope">
          <span>{{ scope.row.packingCharge }}</span>
        </template>
      </el-table-column>
      <el-table-column
        label="sku额外打包费用"
        align="center"
        prop="packingChargeExtra"
        min-width="170"
      >
        <template slot-scope="scope">
          <span> {{ scope.row.packingChargeExtra }}</span>
        </template>
      </el-table-column>
      <el-table-column
        label="毛重"
        align="center"
        prop="productWeight"
        min-width="150"
      >
        <template slot-scope="scope">
          <span>{{ scope.row.productWeight }} kg</span>
        </template>
      </el-table-column>
      <el-table-column label="商品状态" align="center" width="100">
        <template slot-scope="scope">
          <el-tag>{{ scope.row.isActive ? "活跃" : "不活跃" }}</el-tag>
        </template>
      </el-table-column>

      <el-table-column
        label="操作"
        fixed="right"
        align="center"
        class-name="small-padding fixed-width"
        min-width="200"
      >
        <template slot-scope="scope">
          <!-- <el-button
            size="mini"
            icon="el-icon-view"
            type="text"
            >详情</el-button
          > -->
          <el-button
            size="mini"
            type="text"
            icon="el-icon-edit"
            @click="editBind(scope.row)"
            >编辑</el-button
          >
          <el-button
            class="deleteBtn"
            size="mini"
            type="text"
            icon="el-icon-delete"
            @click="orderDelete(scope.row)"
            >删除绑定</el-button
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

    <merchant-dialog
      :merchantDialogVisible="isShowM"
      v-on:listenMerchantDialog="receiveFromMerchantDialog"
      @closeDialog="closeMerchant"
    />

    <BindDialog @init="handleQuery" ref="BindDialog" />
    <Editdialog @init="handleQuery" ref="Editdialog" />
    <ExcelDialog @init="handleQuery" ref="ExcelDialog" />
    <UpdateExcelDialog @init="handleQuery" ref="UpdateExcelDialog" />
  </div>
</template>

<script>
import { bindList, delBind, getBind } from "@/api/purchaseOrder/bind.js";
import MerchantDialog from "@/views/business/order/MerchantDialog";
import BindDialog from "./BindDialog.vue";
import Editdialog from "./Editdialog.vue";
import ExcelDialog from "./ExcelDialog.vue";
import UpdateExcelDialog from "./UpdateExcelDialog.vue";

export default {
  name: "purchaseOrderBind",
  components: {
    MerchantDialog,
    BindDialog,
    Editdialog,
    ExcelDialog,
    UpdateExcelDialog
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
        merchantName: ""
      },
      statusList: [
        { label: "全部", value: "" },
        { label: "活跃", value: "1" },
        { label: "不活跃", value: "0" }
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
    addBind() {
      this.$refs.BindDialog.open();
    },
    async editBind(item) {
      const { data } = await getBind(item.id);
      this.$refs.Editdialog.open(data);
    },
    /** 查询列表 */
    getList() {
      this.loading = true;
      if (this.queryParams.merchantName == "") {
        this.queryParams.merchantId = "";
      }
      bindList(this.queryParams).then(response => {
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
    orderDetail(data) {
      this.pid = data.id;
      console.log(this.pid);
      this.isShow = true;
      this.type = true;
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
    },
    async orderDelete(row) {
      const { id } = row;
      await delBind({
        id
      });
      this.handleQuery();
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
