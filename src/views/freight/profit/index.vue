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
      <el-form-item label="国家：" prop="countryCode">
        <el-select
          style="width: 230px"
          v-model="queryParams.countryCode"
          placeholder="请选择国家"
          size="small"
          clearable
          filterable
        >
          <el-option
            v-for="item in countryList"
            :key="item.countryCode"
            :label="item.countryCode"
            :value="item.countryCode"
          >
            <span style="float: right; color: #8492a6; font-size: 13px">{{
              item.countryNameCN
            }}</span>
            <span style="float: left">{{ item.countryCode }}</span>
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
          @click="$refs.AddDialog.open()"
          >新增sku运费毛利率</el-button
        >
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="el-icon-plus"
          size="mini"
          @click="$refs.UpdateExcelDialog.open()"
          >批量修改sku毛利率</el-button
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
        fixed
      />
      <el-table-column
        label="商户名"
        fixed
        align="center"
        prop="merchantName"
      />
      <el-table-column
        label="国家(Code)"
        align="center"
        prop="countryCode"
        min-width="100"
      />
      <el-table-column
        label="国家(Cn)"
        align="center"
        prop="countryNameCN"
        min-width="200"
      />
      <el-table-column
        label="国家(En)"
        align="center"
        prop="countryNameEn"
        min-width="200"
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
        label="申报价"
        align="center"
        width="120"
        prop="productDeclaredValue"
      />
      <el-table-column
        label="货币"
        align="center"
        width="120"
        prop="currencyCode"
      />
      <!-- <el-table-column
        label="仓库"
        align="center"
        prop="totalPrice"
        width="200"
      /> -->

      <!-- <el-table-column label="商品状态" align="center" width="100">
        <template slot-scope="scope">
          <el-tag>{{ scope.row.isActive ? "活跃" : "不活跃" }}</el-tag>
        </template>
      </el-table-column> -->

      <el-table-column
        label="毛重"
        align="center"
        prop="productWeight"
        width="150"
      >
        <template slot-scope="scope">
          <span>{{ scope.row.productWeight }} kg</span>
        </template>
      </el-table-column>
      <el-table-column
        label="毛利率"
        fixed="right"
        align="center"
        prop="profit"
        width="150"
      >
        <template slot-scope="scope">
          <span>{{ scope.row.profit }} %</span>
        </template>
      </el-table-column>
      <el-table-column
        label="操作"
        fixed="right"
        align="center"
        class-name="small-padding fixed-width"
        width="200"
      >
        <template slot-scope="scope">
          <el-button
            size="mini"
            type="text"
            icon="el-icon-edit"
            @click="$refs.AddDialog.open(scope.row)"
            >编辑</el-button
          >
          <!-- <el-button
            class="deleteBtn "
            size="mini"
            type="text"
            icon="el-icon-delete"
            @click="editProfit(scope.row)"
            >删除绑定</el-button
          > -->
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

    <AddDialog
      :countryList="countryList"
      @init="handleQuery"
      ref="AddDialog"
    ></AddDialog>
    <merchant-dialog
      :merchantDialogVisible="isShowM"
      v-on:listenMerchantDialog="receiveFromMerchantDialog"
      @closeDialog="closeMerchant"
    />
    <UpdateExcelDialog
      @init="handleQuery"
      ref="UpdateExcelDialog"
    ></UpdateExcelDialog>
  </div>
</template>

<script>
import UpdateExcelDialog from "./UpdateExcelDialog";
import { profitList } from "@/api/freight/profit.js";
import MerchantDialog from "@/views/business/order/MerchantDialog";
import { listCountry } from "@/api/product/country";
import AddDialog from "./AddDialog.vue";

export default {
  name: "purchaseOrderBind",
  components: {
    UpdateExcelDialog,
    MerchantDialog,
    AddDialog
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
      countryList: [],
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
    this.getCountry();
  },
  methods: {
    // 获取国家
    async getCountry() {
      const resp = await listCountry();
      this.countryList = resp.data;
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
      profitList(this.queryParams).then(response => {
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
