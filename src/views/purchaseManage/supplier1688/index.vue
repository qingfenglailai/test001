<template>
  <div class="app-container">
    <el-form
      :model="queryParams"
      ref="queryForm"
      :inline="true"
      class="formbox-sty"
      label-width="100px"
    >
      <el-form-item>
        <div class="display-flex">
          <div style="width: 100px; text-align: right">
            <el-dropdown
              @command="
                (cmd, ...args) => this.handleCommand(cmd, 'queryType')
              "
            >
              <span class="el-dropdown-link">
                {{ labelObj.supplierType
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
              v-model.trim="queryParams.queryContent"
              placeholder="回车Enter批量搜索"
              clearable
              style="width: 220px;"
              size="small"
              @keyup.enter.native="mulHandleQuery(queryParams.queryContent)"
            />
          </div>
        </div>
      </el-form-item>
      <el-form-item label="诚信等级" prop="">
        <el-select 
            clearable 
            v-model="queryParams.shopLevel"
            style="width: 220px;" 
            size="small" 
            filterable
            multiple
            collapse-tags>
          <el-option
            v-for="(item, index) in integrityLeveloptions"
            :key="index"
            :label="item.dictLabel"
            :value="item.dictValue"
          >
          </el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="最近采购时间" label-width="130px" prop="">
            <div class="display-flex" style="margin-left: 3px;">
            <el-date-picker
                style="width: 220px;"
                v-model="queryParams.lastBuyAtFrom" 
                size="small" 
                placeholder="开始时间"
                value-format="yyyy-MM-dd"
                type="date"
            ></el-date-picker>
            <span style="box-sizing: border-box;margin: 0 6px;">-</span>
            <el-date-picker
                style="width: 220px;"
                v-model="queryParams.lastBuyAtTo"
                size="small" placeholder="结束时间"
                value-format="yyyy-MM-dd"
                type="date"
                @change="handleQuery"
            ></el-date-picker>
            </div>
        </el-form-item>
        <el-form-item>
            <el-button type="primary" size="mini" @click="handleQuery">查询</el-button>
            <el-button  size="mini" @click="resetQuery">重置</el-button>
        </el-form-item>
    </el-form>
    <!-- 功能按钮 -->
     <div style="margin: 10px;">
      <el-button size="mini" type="primary" plain @click="addSupplier">添加供应商</el-button>
      <el-button size="mini" type="primary" plain>认证</el-button>
      <el-button size="mini" type="primary" plain>导出</el-button>
     </div>
     <!-- 切换 -->
     <div>
      <el-tabs v-model="activeName" @tab-click="handleClick">
          <el-tab-pane label="待认证" name="1"></el-tab-pane>
          <el-tab-pane label="认证通过" name="2"> </el-tab-pane>
          <el-tab-pane label="认证未通过" name="3"></el-tab-pane>
          <el-tab-pane label="全部" name="10"></el-tab-pane>
        </el-tabs>
     </div>
      <!-- table -->
       <div>
          <el-table
            ref="mainTableRef"
            :data="tableData"
            style="width: 100%"
            v-loading="loading"
            :height="tableHeight"
            class="tableClass"
          >
            <el-table-column
              type="selection"
              width="55">
            </el-table-column>
            <el-table-column
              prop=""
              label="供应商名称"
              align="center"
              width="200"
              show-overflow-tooltip
            >
              <template slot-scope="scope">
                <div style="display: flex; align-items: center; justify-content: center;"> 
                  <el-button style="width: 180px;overflow: hidden;text-align: center; " type="text"  @click="toShop(scope.row.shopUrl)">{{ scope.row.supplierName }}</el-button>
                  <img v-show="scope.row.supplierName" style="width: 18px; height: auto;cursor: pointer;" src="../../../assets/images/ww.png" alt="" @click="toShop(scope.row.wangUrl)">
                </div>
                <div v-show="scope.row.supplierId">ID: {{ scope.row.supplierId }}</div>
              </template>
            </el-table-column>
            <!-- 店铺名称 -->
            <el-table-column
              prop="shopName"
              label="店铺名称"
              align="center"
              width="140"
              show-overflow-tooltip
            ></el-table-column>

            <!-- 诚信等级 -->
            <el-table-column
              prop="shopLevel"
              label="诚信等级"
              align="center"
              width="100"
            ></el-table-column>

            <!-- 主营类目 -->
            <el-table-column
              prop="mainCategory"
              label="主营类目"
              align="center"
              width="120"
              show-overflow-tooltip
            ></el-table-column>

            <!-- 供应商联系人 -->
            <el-table-column
              prop="contact"
              label="供应商联系人"
              align="center"
              width="140"
              show-overflow-tooltip
            >
              <template slot-scope="scope">
                <div>{{ scope.row.concatName }}</div>
                <div>{{ scope.row.concatPhone }}</div>
                <div>{{ scope.row.concatMobile }}</div>
              </template>
            </el-table-column>

            <!-- 最近购买 -->
            <el-table-column
              prop=""
              label="最近购买"
              align="center"
              width="180"
              show-overflow-tooltip
            >
              <template slot-scope="scope">
                <div>{{ scope.row.lastBuyAccount }}</div>
                <div>{{ scope.row.lastBuyAt }}</div>
              </template>
            </el-table-column>
            <!-- 认证状态 -->
            <el-table-column
                prop="status"
                label="认证状态"
                align="center"
                width="110"
              >
                <template slot-scope="scope">
                  <el-tag
                    :type="scope.row.status === '0' ? 'warning' : scope.row.status === '1' ? 'success' : 'danger'"
                    
                  >
                    {{ scope.row.status == '0' ? '待认证' : scope.row.status === '1' ? '认证通过' : '认证未通过'}}
                  </el-tag>
                </template>
            </el-table-column>
            <el-table-column
                prop="note"
                label="认证备注"
                align="center"
                width="140"
                show-overflow-tooltip
            ></el-table-column>
            <!-- 认证 -->
            <el-table-column
              prop="certifier"
              label="认证"
              align="center"
              width="200"
            >
              <template slot-scope="scope">
                <div>{{ scope.row.reviewBy }}</div>
                <div style="font-size: 12px; color: #999;">{{ scope.row.reviewAt }}</div>
              </template>
            </el-table-column>
            <!-- 创建 -->
            <el-table-column
                prop="createTime"
                label="创建"
                align="center"
                width="200"
            >
            <template slot-scope="scope">
              <div>{{ scope.row.certifier }}</div>
              <div style="font-size: 12px; color: #999;">{{ scope.row.certifyTime }}</div>
            </template>
          </el-table-column>
          <!-- 操作 -->
          <el-table-column
            fixed="right"
            label="操作"
            align="center"
            width="120"
          >
            <template slot-scope="scope">
              <el-button type="text" size="small">{{ scope.row.status == '1' ? '重新认证' : '认证' }}</el-button>
            </template>
          </el-table-column>
          </el-table>
       </div>
      
      <!-- 分页 -->
      <pagination
        v-show="total > 0"
        :total="total"
        :page.sync="queryParams.current"
        :page-sizes="pageSizes"
        :limit.sync="queryParams.size"
        @pagination="getList"
      />

    <!-- 批量查询 -->
    <MulSearchDialog
      mulTitle="批量查询"
      :show.sync="mulSearchDialogData.show"
      tipText="提示：换行输入或者逗号分隔:"
      @save="saveMulSearch"
    ></MulSearchDialog>

    <!-- 添加供应商 -->
    <addSupplierDialog
      :visible.sync="addSupplierDialogData.show"
      @submit="handleAddSubmit"
    ></addSupplierDialog>
  </div>
</template>

<script>
import {supplierPageApi,supplierAddApi,supplierExportApi,supplierReviewApi} from "@/api/purchaseManage/supplier1688";
import MulSearchDialog from "@/views/billManage/billDetails/components/mulSearchDialog";
import addSupplierDialog from "./components/addSupplierCmp.vue";
export default {
  name: 'Supplier1688',
  components: {
    MulSearchDialog,
    addSupplierDialog
  },
  props: {},
  data() {
    return {
      total: 0,
      loading: false,
      pageSizes: [30, 50, 100],
      tableData: [
      {status: '1',supplierId: 'SUP-2023-001',supplierName:'上海电子科技有限公司'},
      {status: '0',supplierId: 'SUP-2023-001',supplierName:'你好公司'},
      {status: '2'},
      ],
      tableHeight: 600,
      queryParams:{
        current: 1,
        size: 30,
        queryType: '1', // 查询类型
        queryContent: '', // 查询值
        shopLevel: '',
        lastBuyAtFrom: '',
        lastBuyAtTo: '',
        status: '0',
      },
      cloneQueryParams: {},
      selectNumTypes: [
        { label: "供应商名称", command: "1" },
        { label: "店铺名称", command: "2" },
        { label: "旺旺", command: "3" },
        { label: "主营类目", command: "4" },
        { label: "最近采购员", command: "5" },
      ],
      labelObj: {
        supplierType: "供应商名称",
      },
      integrityLeveloptions: [], // 诚信等级
      mulSearchDialogData: {
        show: false
      },
      addSupplierDialogData: {
        show: false
      },
      activeName: '1',
    };
  },
  mounted() {
    this.labelObj.supplierType = "供应商名称";
    this.handleQuery();
    this.cloneQueryParams = this._.cloneDeep(this.queryParams);
    // this.layoutTableHeight();
    this.getDictData();
  },
  methods: {
    getList() {
      const params = { ...this.queryParams };
      for( const key in params){
          if(params[key] === '') delete params[key];
      }
      // this.loading = true;
      // hhhApi(params).then(res => {
      //   this.tableData = res.data.records;
      //   this.total = Number(res.data.total);
      //   this.loading = false;
      //   this.layoutTableHeight();
      // });
    },
    // 查询
    handleQuery(){
      this.queryParams.current = 1;
      this.getList();
    },
    resetQuery(){
      this.queryParams = this._.cloneDeep(this.cloneQueryParams);
      this.handleQuery();
    },
    // 下拉切换
    handleCommand(command, p1) {
      this.labelObj[p1] = command.label;
      this.queryParams[p1] = command.command;
    },
    // 获取字典数据
    getDictData() {
      this.getDicts("integrity_level").then(res => {
        this.integrityLeveloptions = res.data;
      });
    },
    // 供应商批量搜索
    mulHandleQuery(val) {
      if (!val) {
        this.mulSearchDialogData.show = true;
      } else {
        this.handleQuery();
      }
    },
    saveMulSearch(data) {
      this.queryParams.queryContent = data.replace(/[，\n]/g, ",");
      this.handleQuery();
      this.mulSearchDialogData.show = false;
    },
    addSupplier() {
      this.addSupplierDialogData.show = true;
    },
    // 确认添加供应商
    handleAddSubmit(data) {
      console.log(data,'供应商的事情么');
    },
    handleClick(tab) {
      this.queryParams.status = tab._props.name;
      this.handleQuery();
    },
    toShop(url) {
      // window.open(url);
      window.open('https://wwwebim.1688.com/cbu/ww/isv/light?encryptUid=encryptUid_wc4BAAFpW13Qa71yoEj%25252FFhyWPgLy3VhxRNfnI6z16ImZMiPRNw%25253D%25253D&source=isv');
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
  width: 103px;
  display: inline-block;
  text-align: right;
}
.tableClass ::v-deep .el-button--medium{
  padding: 0;
}
</style>