<template>
  <div v-loading="loading">
    <div class="actions">
      <el-button type="primary" size="mini" @click="edit('add')"
        >新增</el-button
      >
      <el-button type="primary" size="mini" @click="settingProductsGroup"
        >设置产品组</el-button
      >
      <el-button type="primary" size="mini" @click="pushYC()"
        >一键推送到易仓</el-button
      >
      <el-button type="primary" size="mini" @click="updateQuotationInformation">更新报价信息</el-button>
<!--      <el-button type="primary" plain size="mini" @click="importProducts"-->
<!--        >导入</el-button-->
<!--      >-->
<!--      <el-button-->
<!--        type="primary"-->
<!--        plain-->
<!--        size="mini"-->
<!--        :loading="exportLoading"-->
<!--        @click="exportProducts"-->
<!--        >导出</el-button-->
<!--      >-->
      <el-button
        type="primary"
        plain @click="handleExportList"
        size="mini"
      >导出报价信息</el-button>


    <!-- ========== 新增：批量处理安全库存 ========== -->
    <el-dropdown 
      size="mini" 
      type="primary" 
      class="dropbox" 
      @command="handleSafetyStockCommand"
      style="margin-left: 10px;"
      v-hasPermi="['productsLib:local:safetyStock']"
    >
      <el-button type="primary" size="mini" :loading="exportSafetyStockLoading">
        批量处理安全库存<i class="el-icon-arrow-down el-icon--right" style="font-size: 12px;"></i>
      </el-button>
      <el-dropdown-menu slot="dropdown" style="width: 140px;font-size: 12px;">
        <el-dropdown-item command="export">导出安全库存</el-dropdown-item>
        <el-dropdown-item command="import">导入安全库存</el-dropdown-item>
      </el-dropdown-menu>
    </el-dropdown>




    </div>
    <el-table
      v-loading="tableLoading"
      :data="tableData"
      :max-height="maxHeight"
      @selection-change="handleSelectionChange"
    >
      <el-table-column type="selection" width="50" />
      <template v-for="column in columns">
        <el-table-column
          :label="column.label"
          :prop="column.prop"
          :min-width="column.width || '120px'"
          :key="column.prop"
          v-if="column.show && column.slot"
          :show-overflow-tooltip="true"
          align="center"
        >
          <template slot-scope="{ row }">
            <el-image
              class="product-img"
              :src="row.image"
              fit="cover"
              referrerpolicy="no-referrer"
              :preview-src-list="[row.image]"
              v-if="column.prop === 'image'"
            >
            </el-image>
            <div
              v-if="column.prop === 'purchaseType'"
            >
            {{ purchaseTypeMap[row.purchaseType] }}
            </div>
            <el-tag
              size="small"
              v-else-if="column.prop === 'labelList'"
              v-for="(item, i) in row.labelList"
              :key="i"
              style="margin: 2px"
              >{{ item }}</el-tag
            >
          </template>
        </el-table-column>
        <el-table-column
          :label="column.label"
          :prop="column.prop"
          :min-width="column.width || '120px'"
          :key="column.prop + ''"
          v-else-if="column.show"
          :show-overflow-tooltip="true"
          align="center"
        ></el-table-column>
      </template>

      <el-table-column
        fixed="right"
        width="250px"
        align="center"
        class-name="small-padding fixed-width"
      >
        <template slot="header">
          <span>操作</span>

<!--          <el-popover placement="bottom" width="240">-->
<!--            <SettingTableHeader-->
<!--              :columns="columns"-->
<!--              @columnsChange="columnsChange"-->
<!--            ></SettingTableHeader>-->
<!--            <i class="el-icon-setting setting" slot="reference"></i>-->
<!--          </el-popover>-->
        </template>
        <template slot-scope="{ row }">
          <el-button
            size="mini"
            type="text"
            icon="el-icon-edit"
            @click="edit('edit', row.id)"
            >详情</el-button
          >
          <el-button
            size="mini"
            type="text"
            icon="el-icon-s-data"
            @click="historyCostShow(row.id)"
            >历史成本价</el-button
          >
          <el-button
            size="mini"
            type="text"
            icon="el-icon-s-promotion"
            @click="pushYC(row)"
            >推送到易仓</el-button
          >
        </template>
      </el-table-column>
    </el-table>
    <pagination
      v-if="paginationData.total > 0"
      :total="paginationData.total"
      :page.sync="paginationData.current"
      :limit.sync="paginationData.size"
      @pagination="paginationChange"
    />

    <PushMBDialog
      :show.sync="pushMBDialogData.show"
      :data="pushMBDialogData.data"
    ></PushMBDialog>
    <ImportProductDialog
      :show.sync="importProductDialogData.show"
      @save="search"
    ></ImportProductDialog>
    <HistoricalCostDialog
      :show.sync="historicalCostDialogData.show"
      :id="historicalCostDialogData.id"
    ></HistoricalCostDialog>

    <!-- 导入报价模板 -->
    <updateQuotationInformation :show.sync="upQuationInfoObj.show"></updateQuotationInformation>

    <!-- 导入安全库存 -->
    <safetyStockDialog
      :show.sync="safetyStockDialogData.show"
    ></safetyStockDialog>
  </div>
</template>
<script>
// 组件
import safetyStockDialog
  from "./safetyStockDialog.vue";

import SettingTableHeader from "./settingTableHeader.vue";
import PushMBDialog from "./pushMBDialog.vue";
import ImportProductDialog from "./importProductDialog.vue";
import HistoricalCostDialog from "./historicalCostDialog";
import updateQuotationInformation from "./updateQuotationInformation.vue";
import {
  productLocalPage,
  productLocalSyncToEcang,
  productLocalProductOutput,
  productLocalUserConfig,
  productLocalUserUpdateConfig,
  outputBillInfoByParams,
  exportSafetyStockApi,  
  importSafetyStockApi 

} from "@/api/productLib/index";
import _ from "lodash";
export default {
  name: "Table",
  components: {
    SettingTableHeader,
    PushMBDialog,
    ImportProductDialog,
    HistoricalCostDialog,
    updateQuotationInformation,
    safetyStockDialog
  },
  props:{
    quereParams:{
      type: Object,
      default: ()=>{}
    }
  },
  data() {
    return {
      paginationData: {
        current: 1,
        size: 20,
        total: 0
      },
      maxHeight: window.innerHeight - 320,
      searchParams: {},
      tableLoading: false,
      tableData: [],
      statusOptions: [],

      columns: [
        {
          label: "主图",
          prop: "image",
          width: "120",
          show: true,
          slot: true
        },
        {
          label: "sku编码",
          prop: "localSku",
          width: "220",
          show: true
        },
        {
          label: "款式编码",
          prop: "styleCode",
          width: "120",
          show: true
        },
        {
          label: "客户",
          prop: "bindMerchantName",
          width: "120",
          show: true
        },
        {
          label: "产品名称",
          prop: "localProductName",
          width: "180",
          show: true
        },
        {
          label: "产品分类",
          prop: "productCategoryName",
          width: "120",
          show: true
        },
        {
          label: "商品标签",
          prop: "labelList",
          width: "180",
          show: true,
          slot: true
        },
        {
          label: "业务维护",
          prop: "businessRelationAssistantName",
          width: "120",
          show: true
        },
        {
          label: "采购",
          prop: "businessRelationBuyerName",
          width: "120",
          show: true
        },
        {
          label: "产品组",
          prop: "groupName",
          width: "120",
          show: true
        },
        {
          label: "状态",
          prop: "cooperationStatus",
          width: "120",
          show: true
        },
        {
          label: "采购属性",
          prop: "purchaseType",
          width: "120",
          show: true,
          slot: true
        },
        {
          label: "仓库",
          prop: "warehouseName",
          width: "180",
          show: true
        },
        {
          label: "备注",
          prop: "productComment",
          width: "120",
          show: true
        },
        {
          label: "创建时间",
          prop: "gmtCreate",
          width: "150",
          show: true
        }
      ],
      purchaseTypeMap:{
        P: "备货",
        O: "按单采购"
      },
      settingTableHeaderVisible: false,
      pushMBDialogData: {
        show: false,
        data: null
      },
      selected: [],
      upQuationInfoObj:{
        show: false
      }, // 报价模板弹框信息
      importProductDialogData: {
        show: false
      },
      historicalCostDialogData: {
        show: false,
        id: ""
      },
      loading: false,
      exportLoading: false,
      saveUserConfigLoading:false,
      columnsConfig:{
      "bindMerchantId": true,
      "labelName": true,
      "localSkuList": true,
},
      safetyStockDialogData:{
        show:false,
      }, // 安全库存弹窗数据
      exportSafetyStockLoading: false,

    };
  },
  created(){
    this.productLocalUserConfig()
  },
  activated() {
    // 每次组件被激活时都刷新数据
    this.search();
  },
  methods: {
    // 一键更新报价信息
    updateQuotationInformation(){
      this.upQuationInfoObj.show = true;
    },

    productLocalUserConfig(){
      productLocalUserConfig().then(res=>{

        const config = res.data;
        let columns = this.columns
        this.columns = columns.map(v=>{
          v.show = config[v.prop]
          return v
        })

      })
    },
    historyCostShow(id) {
      this.historicalCostDialogData = {
        show: true,
        id
      };
    },
    columnsChange(list) {

      this.settingTableHeaderVisible = false;
      this.columns = _.cloneDeep(list);
      let config = {}
      list.forEach(item=>{
        config[item.prop] = item.show
      })
      this.saveUserConfigLoading  =true
      productLocalUserUpdateConfig(config).then(res=>{
        this.$message.success('配置已保存！')
      }).finally(()=>{
        this.saveUserConfigLoading  =false
      })

    },
    search(params) {
      if (params) {
        this.searchParams = params;
        this.paginationData.current  =1
      }
      const { current, size } = this.paginationData;
      this.tableLoading = true;
      productLocalPage({
        ...this.searchParams,
        current,
        size
      })
        .then(res => {

          this.tableData = (res.data.records || []).map(item => {
            try {
              if (item.localSku.indexOf("[") === 0) {
                item.localSku = JSON.parse(item.localSku).join("、");
              }
            } catch (err) {}


            return item;
          });
          this.paginationData.total = res.data.total * 1;
        })
        .finally(() => {
          this.tableLoading = false;
        });
    },
    handleSelectionChange(selection) {
      this.selected = selection;
    },
    edit(type = "edit", id) {
      this.$router.push(
        type === "edit"
          ? "/productsLib/local/edit?id=" + id
          : "/productsLib/local/edit"
      );
    },
    pushYC(row) {
      let data = row ? [row] : this.selected;
      if (!data.length) {
        this.$message.warning("至少选择一项");
        return false;
      }
      this.loading = true;
      productLocalSyncToEcang({ ids: data.map(v => v.id) })
        .then(res => {
          this.$message.success("推送成功！");
        })
        .finally(() => {
          this.loading = false;
        });
      // this.pushMBDialogData = {
      //   show: true,
      //   data
      // };
    },
    importProducts() {
      this.importProductDialogData = {
        show: true
      };
    },
    exportProducts() {
      const { current, size } = this.paginationData;
      this.exportLoading = true;
      productLocalProductOutput({
        ...this.searchParams,
        current,
        size
      })
        .then(res => {
          this.exportFile(res, "本地产品库.xlsx", "application/vnd.ms-excel");
        })
        .finally(() => {
          this.exportLoading = false;
        });
    },
    settingProductsGroup() {
      this.$router.push("/productsLib/group");
    },
    paginationChange() {
      this.search();
    },
    // 导出报价信息list  如果有勾选项则导出勾选内容；否则导出目前检索条件内容
    handleExportList(){
      // outputBillInfoByParams
      let params = JSON.parse(JSON.stringify(this.searchParams));
      if(this.selected.length === 0 && Object.getOwnPropertyNames(params).length === 0) return this.$message.warning('请输入搜索条件或勾选需要导出的产品');
      if(this.selected.length > 0){
        let ids = this.selected.map(item => item.id);
        outputBillInfoByParams({ids: ids}).then(res=>{
          this.exportFile(res, "本地产品库报价信息.xlsx", "application/vnd.ms-excel");
        })
      }else {
        outputBillInfoByParams(params).then(res=>{
          this.exportFile(res, "本地产品库报价信息.xlsx", "application/vnd.ms-excel");
        })
      }
    },



    // 批量处理安全库存
    handleSafetyStockCommand(command) {
      if (command === 'export') {
        this.exportSafetyStock();
      } else if (command === 'import') {
        this.importSafetyStock();
      }
    },

    // 导出安全库存
    exportSafetyStock() {
      let params = JSON.parse(JSON.stringify(this.searchParams));
      for (const key in params) {
        if (params[key] == "" ||params[key].length === 0 ) {
          delete params[key];
        }
      }
      if(this.selected.length === 0 && Object.getOwnPropertyNames(params).length === 0) return this.$message.warning('请选择导出的数据');
      if(this.selected.length > 0){
        let ids = this.selected.map(item => item.id);

        this.handleExportResponse({ids:ids});
      }else {
        this.handleExportResponse(params);
      }
    },
    // 处理导出响应
    handleExportResponse(data) {
      this.exportSafetyStockLoading = true;
      exportSafetyStockApi(data).then(res => {
          // 判断 Blob 的类型
          if (res.type === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' || 
              res.type === 'application/vnd.ms-excel') {
              this.exportFile(res, "安全库存.xlsx", res.type);
              this.$message.success('导出成功');
              this.search();
          } else if (res.type === 'application/json') {
            const reader = new FileReader();
            reader.onload = () => {
              try {
                const result = JSON.parse(reader.result);
                if (result.data === true) {
                  this.$message.success('导出任务已提交，请稍后在下载中心查看');
                } else {
                  this.$message.warning(result.msg || '导出失败');
                }
              } catch (err) {
                console.error('解析导出结果失败:', err);
              }
            };
            reader.readAsText(res);
          } else {
            console.error('未知的响应类型:', res.type);
          }
      }).finally(() => {
        this.exportSafetyStockLoading = false;
      });
    },

    // 导入安全库存
    importSafetyStock(){
      this.safetyStockDialogData.show = true;
    },
  }
};
</script>
<style lang="scss" scoped>
.actions {
  margin-bottom: 10px;
  text-align: left;
}
.setting {
  margin-left: 10px;
}
.product-img {
  width: 70px;
  height: 70px;
  border-radius: 4px;
}
</style>
