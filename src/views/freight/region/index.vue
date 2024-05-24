<template>
  <div class="app-container">
    <el-form
      :model="queryParams"
      ref="queryForm"
      :inline="true"
      v-show="showSearch"
    >
      <el-form-item label="运费模板：" prop="tplId">
        <el-select
          v-model="queryParams.tplId"
          filterable
          size="small"
          clearable
          placeholder="请选择运费模板"
        >
          <el-option
            v-for="item in shipList"
            :key="item.id"
            :label="item.name"
            :value="item.id"
          >
          </el-option>
        </el-select>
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
      <el-form-item label="邮编：" prop="zipcode">
        <el-input
          v-model="queryParams.zipcode"
          placeholder="请输入邮编"
          clearable
          size="small"
          @keyup.enter.native="handleQuery"
        />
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
          @click="$refs.UpdateExcelDialog.open()"
          >国家地区邮编</el-button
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
      <el-table-column label="序号" type="index" align="center" width="50" />
      <el-table-column label="运费模块" align="center" prop="tplName" />
      <el-table-column label="国家(Code)" align="center" prop="countryCode" />
      <el-table-column label="区域名称" align="center" prop="regionName" />
    </el-table>

    <pagination
      v-show="total > 0"
      :total="total"
      :page.sync="queryParams.current"
      :limit.sync="queryParams.size"
      @pagination="getList"
    />

    <UpdateExcelDialog
      :countryList="countryList"
      :shipList="shipList"
      @init="handleQuery"
      ref="UpdateExcelDialog"
    ></UpdateExcelDialog>
  </div>
</template>

<script>
import { regionList } from "@/api/freight/region.js";
import { listCountry } from "@/api/product/country";
import { allTpl } from "@/api/product/shiptpl";
import UpdateExcelDialog from "./UpdateExcelDialog";

export default {
  name: "purchaseOrderBind",
  components: { UpdateExcelDialog },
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
        zipcode: "",
        tplId: "",
        countryCode: ""
      },
      shipList: [],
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
    this.getCountry();
    this.getallTpl();
    this.getList();
  },
  methods: {
    getallTpl() {
      allTpl().then(resp => {
        this.shipList = resp.data;
      });
    },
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
      regionList(this.queryParams).then(response => {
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
