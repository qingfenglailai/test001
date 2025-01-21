<template>
  <div>
    <div class="actions">
      <el-button
        type="primary"
        size="mini"
        @click="syncProductsDialogData.show = true"
        >同步产品</el-button
      >
      <el-button
        type="primary"
        size="mini"
        @click="quicklyMapThroughImagesDialogShow"
        >通过图片快速映射</el-button
      >
<!--      <el-button-->
<!--        type="primary"-->
<!--        size="mini"-->
<!--        @click="btnPushToJST"-->
<!--      >推送到聚水潭</el-button>-->
<!--      <el-button-->
<!--        type="primary"-->
<!--        size="mini"-->
<!--        @click="unbindMapping"-->
<!--      >解绑映射</el-button>-->
    </div>
    <el-table
      v-loading="tableLoading"
      :data="tableData"
      :max-height="maxHeight"
      @selection-change="handleSelectionChange"
    >
      <el-table-column type="selection" width="50" />

      <el-table-column label="基本信息" prop="baseInfo" min-width="250px">
        <template slot-scope="{ row }">
          <div class="item">
            <div class="label">平台:</div>
            <div class="value">{{ row.source || "--" }}</div>
          </div>
          <div class="item">
            <div class="label">店铺:</div>
            <div class="value">{{ row.storeName || "--" }}
            <span v-if="row.merchantName">({{ row.merchantName }})</span>
            </div>
          </div>
          <div class="item">
            <div class="label">创建时间:</div>
            <div class="value">{{ row.gmtCreate || "--" }}</div>
          </div>
          <div class="item">
            <div class="label">更新时间:</div>
            <div class="value">{{ row.gmtModified || "--" }}</div>
          </div>
          <div class="item">
            <div class="value">
              {{ row.pushErpFlag? row.pushTime : "未推送" }}
            </div>
          </div>
        </template>
      </el-table-column>
      <el-table-column label="产品标题" prop="title" min-width="200px">
        <template slot-scope="{ row }">
          <el-link
            :href="row.superUrl"
            type="primary"
            :underline="false"
            target="_blank"
            >{{ row.title }}</el-link
          >
        </template>
      </el-table-column>
      <el-table-column label="来源/客户" prop="source" min-width="150px">
        <template slot-scope="{ row }">
          <div class="item">
            <div class="label">来源:</div>
            <div class="value">{{ row.source }}</div>
          </div>
          <div class="item">
            <div class="label">客户:</div>
            <div class="value">{{ row.merchantCode }}</div>
          </div>
        </template>
      </el-table-column>
      <el-table-column
        label="sku信息"
        prop="platformVariantDTO"
        min-width="700px"
      >
        <template slot-scope="{ row }">
          <div
            class="sku"
            v-for="(item, index) in row.platformVariantDTO.slice(
              0,
              row.isExpand ? row.platformVariantDTO.length : 1
            )"
            :key="index"
          >
            <div class="sku-img">
              <el-image class="img" :src="item.image"></el-image>
              <!-- <el-link
                :href="item.superUrl"
                type="primary"
                :underline="false"
                target="_blank"
                >查看</el-link
              > -->
            </div>
            <div class="platform-sku-info">
              <div class="item">
                <div class="label">平台sku:</div>
                <div class="value">{{ item.productSku || "--" }}</div>
              </div>
              <div class="item">
                <div class="label">价格:</div>
                <div class="value">USD {{ item.price || "--" }}</div>
              </div>
              <div class="item">
                <div class="label">产品id:</div>
                <div class="value">{{ item.productId || "--" }}</div>
              </div>
              <div class="item">
                <div class="value">{{ item.properties }}</div>
                <!-- <div class="value">xl</div> -->
              </div>
            </div>
            <div class="local-sku-info" :class="{ unlink: !item.hasRelation }">
              <div class="item">
                <div class="label">本地sku编码:</div>
                <div class="value">
                  {{ item.hasRelation ? item.localSku || "--" : "未关联" }}
                </div>
              </div>
              <div class="item">
                <div class="label">本地款式编码:</div>
                <div class="value">
                  {{ item.hasRelation ? item.styleCode || "--" : "未关联" }}
                </div>
              </div>
              <div class="item">
                <div class="label">本地产品名称:</div>
                <div class="value">
                  {{
                    item.hasRelation ? item.localProductName || "--" : "未关联"
                  }}
                </div>
              </div>

              <i
                class="el-icon-edit-outline edit-btn"
                @click="selectLocalSkuDialogShow(item)"
              ></i>
            </div>
            <div class="status">
              <el-button type="text" disabled v-if="item.hasRelation"
                >已加入</el-button
              >
              <el-button type="text" v-else @click="joinLocalSku(item)"
                >加入本地</el-button
              >
            </div>
          </div>
          <el-button
            type="text"
            class="show-more"
            v-if="row.platformVariantDTO.length > 1"
            @click="row.isExpand = !row.isExpand"
          >
            <template v-if="!row.isExpand">
              {{ row.platformVariantDTO.length }}种SKU 展开
              <i class="el-icon-caret-bottom"></i>
            </template>
            <template v-else> 收起 <i class="el-icon-caret-top"></i> </template>
          </el-button>
        </template>
      </el-table-column>
      <el-table-column label="操作" prop="title" width="140px">
        <template slot-scope="{ row }">
          <el-button type="text" v-if="row.hasAllRelation" disabled
            >已加入</el-button
          >
          <el-button
            type="text"
            v-else
            @click="joinLocalSku(row.platformVariantDTO)"
            >加入本地</el-button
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
    <JoinLocalSkuDialog
      :show.sync="joinLocalSkuDialogData.show"
      :data="joinLocalSkuDialogData.data"
      @save="search"
    ></JoinLocalSkuDialog>
    <QuicklyMapThroughImagesDialog
      :show.sync="quicklyMapThroughImagesDialogData.show"
      :data="quicklyMapThroughImagesDialogData.data"
      @save="search"
    ></QuicklyMapThroughImagesDialog>
    <SyncProductsDialog
      :customerList="customerList"
      :storeOptions="storeOptions"
      :show.sync="syncProductsDialogData.show"
      @save="search"
    ></SyncProductsDialog>

    <SelectProductsDialog
      :show.sync="selectProductsDialogData.show"
      :data="selectProductsDialogData.data"
      :confirm="true"
      @save="search"
    ></SelectProductsDialog>
  </div>
</template>
<script>
import JoinLocalSkuDialog from "./joinLocalSkuDialog.vue";
import QuicklyMapThroughImagesDialog from "./quicklyMapThroughImagesDialog";
import SyncProductsDialog from "./syncProductsDialog.vue";
import SelectProductsDialog from "./selectProductsDialog.vue";
import { productPlatformPage, productSyncToJuShuiTan, productUnbind } from "@/api/productLib/index";
import _ from "lodash";
export default {
  name: "Table",
  components: {
    JoinLocalSkuDialog,
    QuicklyMapThroughImagesDialog,
    SyncProductsDialog,
    SelectProductsDialog
  },
  data() {
    return {
      paginationData: {
        current: 1,
        size: 20,
        total: 0
      },
      searchParams: {},
      tableLoading: false,
      maxHeight: window.innerHeight - 320,
      tableData: [],
      joinLocalSkuDialogData: {
        show: false,
        data: null
      },
      quicklyMapThroughImagesDialogData: {
        show: false,
        data: null
      },
      syncProductsDialogData: {
        show: false
      },
      selectProductsDialogData: {
        show: false,
        data: null
      },
      selected: []
    };
  },
  props: {
    customerList: Array,
    storeOptions: Array
  },
  methods: {
    // 解绑映射
    unbindMapping(){
      if(this.selected.length === 0){
        this.$message.warning('请选择需要解绑的数据');
        return
      }
      // platformIds
      let ids = [];
      this.selected.forEach(item => {
        item.platformVariantDTO.forEach((es)=>{
          ids.push(es.id)
        })
      })
      this.$emit('pageRefresh', true)
      // productUnbind({platformIds: ids}).then(res=>{
      //   this.$message.success('解绑成功');
      //   this.$emit('pageRefresh', true)
      // })
    },
    // 推送到聚水潭
    btnPushToJST(){
      let searchParams = sessionStorage.getItem('zxProductSearchParams');
      let pasBySearch = {};
      if(searchParams){
        searchParams = JSON.parse(searchParams);
        pasBySearch = Object.assign({}, searchParams);
      }
      let isHasParams = false; // 是否有搜索条件
      if(!searchParams){
        isHasParams = false;
      }else{
        let empparams = {
          merchantId: '[]',
          platformSku: "",
          localSku: "",
          productName: "",
          storeId: '[]',
          createTimeAfter: "",
          createTimeBefore: "",
          hasRelationFlag: ""
        };
        Object.keys(searchParams).forEach(key => {
          if(Array.isArray(searchParams[key])){
            searchParams[key] = JSON.stringify(searchParams[key]);
          }
          if(searchParams[key] !== empparams[key]){
            isHasParams = true;
          }
        })
      }


      if(this.selected.length === 0 && !isHasParams){
        this.$message.warning('请选择搜索条件或者勾选内容再推送');
        return;
      }

//  优先推送表格勾选项
      if(this.selected.length > 0){
        let params = {
          parentIds: this.selected.map(res=> res.parentId)
        }
        console.log(params);
        // productSyncToJuShuiTan(params).then(res => {
        //   this.$message.success('推送成功');
        // this.$emit('pageRefresh', true)
        // })
        return
      }
      console.log(pasBySearch);
      // productSyncToJuShuiTan(pasBySearch).then(res => {
      //   this.$message.success('推送成功');
      // this.$emit('pageRefresh', true)
      // })


    },
    selectLocalSkuDialogShow(row) {
      this.selectProductsDialogData = {
        show: true,
        data: row
      };
    },
    quicklyMapThroughImagesDialogShow() {
      let data = this.selected.reduce((total, v) => {
        total.push(
          ...v.platformVariantDTO.filter(v => !v.hasRelation).map(v => v.id)
        );
        return total;
      }, []);
      if (!data.length) {
        this.$message.error("请至少选择一项数据包含未关联SKU");
        return;
      }
      this.quicklyMapThroughImagesDialogData = {
        show: true,
        data
      };
    },
    joinLocalSku(data) {
      // 统一数据格式，筛选出未关联sku
      if (Array.isArray(data)) {
        data = data.filter(v => !v.hasRelation);
      } else {
        data = [data];
      }

      this.joinLocalSkuDialogData = {
        show: true,
        data
      };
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
    },
    search(params) {
      if (params) {
        this.paginationData.current  =1
        this.searchParams = params;
      }
      const { current, size } = this.paginationData;
      this.tableLoading = true;
      productPlatformPage({
        ...this.searchParams,
        current,
        size
      })
        .then(res => {
          this.tableData = res.data.records.map(v => {
            v.isExpand = false;
            v.platformVariantDTO || (v.platformVariantDTO = []);
            v.hasAllRelation = v.platformVariantDTO.every(item => {
              item.productName = v.title;
              return item.hasRelation;
            });
            return v;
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
    pushMB(row) {
      let data = row ? [row] : this.selected;
      if (!data.length) {
        this.$message.warning("至少选择一项");
        return false;
      }
      this.pushMBDialogData = {
        show: true,
        data
      };
    },
    importProducts() {
      this.importProductDialogData = {
        show: true
      };
    },
    exportProducts() {},
    settingProductsGroup() {
      this.$router.push("/productsLib/group");
    },
    paginationChange() {
      this.search();
    }
  }
};
</script>
<style lang="scss" scoped>
.actions {
  margin-bottom: 10px;
  text-align: left;
}
.item {
  display: flex;
  font-size: 14px;
  margin: 2px 0;
  .label {
    margin-right: 6px;
    word-break: keep-all;
  }
  .value {
    &.status {
      color: #888;
      &.success {
        color: #409eff;
      }
    }
  }
}
.sku {
  display: flex;
  align-items: flex-start;
  margin: 20px 0;
  .sku-img {
    margin-right: 10px;
    text-align: center;
    .img {
      display: block;
      width: 100px;
      height: 100px;
      margin-bottom: 5px;
    }
  }
  .platform-sku-info {
    width: 200px;
    margin-right: 20px;
  }
  .local-sku-info {
    width: 200px;
    position: relative;
    padding-right: 20px;
    margin-right: 20px;
    &.unlink {
      .value {
        color: red;
      }
    }
  }
  .status {
    align-self: center;
    width: 100px;
    text-align: right;
  }
  .edit-btn {
    position: absolute;
    right: 0;
    top: 8px;
    color: #409eff;
  }
}
.show-more {
  display: block;
  margin: -20px auto 0;
}
</style>
