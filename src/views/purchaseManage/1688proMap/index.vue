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
        <el-select
          v-model="queryParams.isFuzzy"
          size="small"
          style="width: 100px"
        >
        <el-option label="精确搜索" :value="false"></el-option>
        <el-option label="模糊搜索" :value="true"></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="" class="search-input-item">
        <el-input
          v-model="queryParams.query1"
          placeholder="回车批量搜索"
          clearable
          size="small"
          style="width: 320px"
          @keyup.enter.native="mulHandleQuery(queryParams.query1)"
        >
          <el-select
            v-model="queryParams.query1Type"
            slot="prepend"
            size="small"
            style="width: 130px"
          >
          <el-option label="系统SKU" value="3"></el-option>
          <el-option label="系统款式编码" value="2"></el-option>
          <el-option label="系统商品名称" value="4"></el-option>
          <el-option label="1688商品名称" value="5"></el-option>
          <el-option label="采购单号" value="1"></el-option>
          </el-select>
        </el-input>
      </el-form-item>
      <el-form-item label="" class="search-input-item">
        <el-input
          v-model="queryParams.query2"
          placeholder="请输入关键词搜索"
          clearable
          size="small"
          style="width: 310px"
          @keyup.enter.native="handleQuery"
        >
          <el-select
            v-model="queryParams.query2Type"
            slot="prepend"
            size="small"
            style="width: 120px"
          >
            <el-option label="1688供应商" value="1"></el-option>
            <el-option label="采购链接" value="2"></el-option>
          </el-select>
        </el-input>
      </el-form-item>
      <el-form-item label="客户" label-width="45px">
        <el-select
          v-model="queryParams.cusIdList"
          placeholder="请选择客户"
          clearable
          collapse-tags
          multiple
          filterable
          size="small"
          style="width: 180px"
        >
          <el-option
            v-for="item in merchantOptions"
            :key="item.id"
            :label="item.cusCode"
            :value="item.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="内部备注" label-width="70px">
        <el-input
          type="text"
          style="width: 180px"
          size="small"
          clearable
          placeholder="请输入关键词搜索"
          v-model="queryParams.internalRemark"
          @keyup.enter.native="handleQuery"
        ></el-input>
      </el-form-item>
      <el-form-item label="映射状态" v-if="isSeniorFlg">
        <el-select
          v-model="queryParams.mappingStatus"
          placeholder="请选择"
          clearable
          size="small"
          style="width: 180px"
        >
          <el-option
            v-for="item in mapStatusOptions"
            :key="item.dictValue"
            :label="item.dictLabel"
            :value="item.dictValue"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="有无采购链接" label-width="101px" v-if="isSeniorFlg">
        <el-select
          v-model="queryParams.hasLink"
          placeholder="请选择"
          clearable
          size="small"
          style="width: 180px"
        >
          <el-option
            v-for="item in is1688LinkOptions"
            :key="item.dictValue"
            :label="item.dictLabel"
            :value="item.dictValue"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="是否返佣" v-if="isSeniorFlg">
        <el-select
          v-model="queryParams.iscommissionrefunded"
          placeholder="请选择"
          clearable
          size="small"
          style="width: 180px"
        >
          <el-option
            v-for="item in fyOptions"
            :label="item.label"
            :value="item.value"
            :key="item.value"
          ></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="是否配置多属性" label-width="120px" v-if="isSeniorFlg">
        <el-select
          v-model="queryParams.isMulti"
          placeholder="请选择"
          clearable
          size="small"
          style="width: 180px"
        >
          <el-option
            v-for="item in mulAttrOptions"
            :label="item.label"
            :value="item.value"
            :key="item.value"
          ></el-option>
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
        <el-button type="primary" size="mini" @click="handleToggleSenior">{{
          isSeniorFlg ? "收起高级检索" : "展开高级搜索"
        }}</el-button>
      </el-form-item>
    </el-form>
    <!-- 按钮功能 -->
    <div style="margin: 10px">
      <el-button
        size="mini"
        type="primary"
        plain
        @click="import1688"
        v-hasPermi="['purchase:promap:import']"
        >导入1688链接</el-button
      >
      <el-button
        size="mini"
        type="primary"
        plain
        @click="autoMatch"
        :loading="AILoading"
        :disabled="AILoading"
        v-hasPermi="['purchase:promap:AI']"
        >AI自动配对</el-button
      >
      <el-button
        size="mini"
        type="primary"
        plain
        @click="to1688Order"
        v-hasPermi="['purchase:promap:to1688']"
        >1688下单</el-button
      >
      <el-button
        size="mini"
        type="primary"
        plain
        @click="export1688"
        :loading="exportLoading"
        :disabled="exportLoading"
        v-hasPermi="['purchase:promap:export']"
        >导出</el-button
      >
      <el-button
        size="mini"
        type="primary"
        plain
        @click="batchUnpairedHandle"
        :loading="unpairedLoading"
        :disabled="unpairedLoading"
        v-hasPermi="['purchase:promap:batchUnpaired']"
        >批量解除配对</el-button
      >
      <el-button
        size="mini"
        type="primary"
        plain
        @click="initializeImport"
        :loading="initializeModel.initializeLoading"
        :disabled="initializeModel.initializeLoading"
        v-hasPermi="['purchase:promap:initializeImport']"
      >导入初始化</el-button
      >
    </div>
    <!-- 列表table -->
    <div style="position: relative;">
      <el-table
        ref="mainTableRef"
        :data="tableData"
        style="width: 100%"
        v-loading="loading"
        :height="tableHeight"
        class="tableClass"
        border
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" fixed="left" />
        <!-- <el-table-column label="系统图" align="center" width="80">
              <template slot-scope="scope">
                  <img v-if="scope.row.productImage" :src="scope.row.productImage" alt="" style="width: 40px; height: 40px;cursor: pointer;" />
              </template>
          </el-table-column> -->
        <!-- 系统图 -->
        <el-table-column label="系统图" align="center" width="60" fixed="left">
          <template slot-scope="scope">
            <el-popover
              placement="right"
              trigger="hover"
              popper-class="image-popover"
              :offset="5"
            >
              <div class="popover-image-container">
                <el-image
                  v-if="scope.row.productImage"
                  :src="scope.row.productImage"
                  referrerpolicy="no-referrer"
                  alt="放大预览"
                  style="width: 130px; height: 130px; border-radius: 4px"
                />
              </div>
              <div slot="reference">
                <el-image
                  v-if="scope.row.productImage"
                  :src="scope.row.productImage"
                  :preview-src-list="[scope.row.productImage]"
                  referrer-policy="no-referrer"
                  alt=""
                  style="width: 40px; height: 40px; cursor: pointer"
                />
              </div>
            </el-popover>
          </template>
        </el-table-column>
        <el-table-column
          prop="styleCode"
          label="系统款式"
          align="center"
          width="120"
          show-overflow-tooltip
          fixed="left"
        />
        <el-table-column
          prop="productSku"
          label="系统SKU"
          align="center"
          width="110"
          show-overflow-tooltip
          fixed="left"
        />
        <el-table-column
          prop="productName"
          label="系统商品名称"
          align="center"
          width="200"
          fixed="left"
        >
        <template slot-scope="scope">
          <el-tooltip :content="scope.row.productName" placement="top">
            <div class="truncate-text truncate-text1">{{ scope.row.productName }}</div>
          </el-tooltip>
        </template>
        </el-table-column>
        <el-table-column
          prop="productFee"
          label="产品费"
          align="center"
          width="100"
        >
          <template slot-scope="scope">
            {{ scope.row.productFee }} {{ scope.row.productFeeUnit }}
          </template>
        </el-table-column>
        <el-table-column
          prop="latestProfitRate"
          label="最新产品利润率"
          align="center"
          width="130"
        >
          <template slot-scope="scope">
            <span v-if="scope.row.latestProfitRate"
              >{{ scope.row.latestProfitRate }} %</span
            >
            <span v-else>--</span>
          </template>
        </el-table-column>
        <el-table-column
          prop="latestPurchasePrice"
          label="最新/历史采购价"
          align="center"
          width="130"
        >
          <template slot-scope="scope">
            <span style="color: #409eff">{{ scope.row.latestPurchasePrice }}</span
            ><br />
            <i
              style="cursor: pointer"
              class="el-icon-s-data"
              @click="showHistoryPrice(scope.row)"
            ></i>
          </template>
        </el-table-column>
        <el-table-column
          prop="mappingStatus"
          label="映射状态"
          align="center"
          width="100"
        >
          <template slot-scope="scope">
            <el-tag
              :type="
                scope.row.mappingStatus === '1'
                  ? 'success'
                  : scope.row.mappingStatus === '2'
                  ? 'danger'
                  : 'primary'
              "
            >
              {{
                scope.row.mappingStatus === "1"
                  ? "已映射"
                  : scope.row.mappingStatus === "2"
                  ? "未映射"
                  : "映射中"
              }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column
          prop="url1688"
          label="采购链接"
          align="center"
          width="100"
        >
          <template slot="header">
            <span>采购链接</span>
            <el-tooltip
              content="仅支持1688链接商品映射，非1688链接仅支持跳转"
              placement="top"
            >
              <i class="el-icon-question" style="color: #909399; margin-left: 4px; cursor: pointer;"></i>
            </el-tooltip>
          </template>
          <template  slot-scope="scope">
            <div>
              <span v-if="scope.row.isMulti">多属性</span>
              <el-button
                v-else
                v-show="scope.row.url1688"
                type="text"
                size="small"
                @click="to1688Detail(scope.row.url1688)"
                >
                {{ scope.row.is1688Url ? '1688商品' : '非1688商品' }}
                </el-button
              >
            </div>
          </template>
        </el-table-column>
        <el-table-column
          prop="supplierName"
          label="供应商"
          align="center"
          width="180"
          show-overflow-tooltip
        >
        <template slot-scope="scope">
          <span v-if="scope.row.isMulti">已配置多属性</span>
          <span v-else>{{ scope.row.supplierName }}</span>
        </template>
        </el-table-column>
        <!-- <el-table-column label="1688图" align="center" width="80">
              <template slot-scope="scope">
                  <img v-if="scope.row.image1688" :src="scope.row.image1688" alt="" style="width: 40px; height: 40px;cursor: pointer;" />
              </template>
          </el-table-column> -->
        <el-table-column label="1688图" align="center" width="80">
          <template slot-scope="scope">
            <div v-if="scope.row.isMulti">--</div>
            <div v-else>
              <el-popover
              placement="right"
              trigger="hover"
              popper-class="image-popover"
              :offset="5"
              >
                <div class="popover-image-container">
                  <el-image
                    v-if="scope.row.image1688"
                    :src="scope.row.image1688"
                    referrerpolicy="no-referrer"
                    alt="放大预览"
                    style="width: 130px; height: 130px; border-radius: 4px"
                  />
                </div>
                <div slot="reference">
                  <el-image
                    v-if="scope.row.image1688"
                    :src="scope.row.image1688"
                    :preview-src-list="[scope.row.image1688]"
                    fit="cover"
                    alt=""
                    referrer-policy="no-referrer"
                    style="width: 40px; height: 40px; cursor: pointer"
                  />
                </div>
              </el-popover>
              <div v-if="scope.row.isOnePsale" class="divisonepsals">一件代发</div>
            </div>
            
          </template>
        </el-table-column>
        <el-table-column
          prop="productInfo1688"
          label="1688商品信息"
          align="center"
          width="220"
        >
          <template slot-scope="scope">
              <div v-if="scope.row.isMulti">已配置多属性</div>
              <div v-else>
                <el-tooltip :content="scope.row.productInfo1688" placement="top">
                <div class="truncate-text">{{ scope.row.productInfo1688 }}</div>
              </el-tooltip>
              <el-button
                v-show="scope.row.is1688Url"
                style="display: block; float: right"
                type="text"
                size="mini"
                v-hasPermi="['purchase:promap:match']"
                @click="matchHandle(scope.row)"
                >配对</el-button
              >
              </div>
          </template>
        </el-table-column>
        <el-table-column
          prop="bindProductAttribute1688"
          label="1688属性"
          align="center"
          width="260"
        >
          <template slot-scope="scope">
            <div v-if="scope.row.isMulti">已配置多属性</div>
            <div v-else>
              <el-tooltip
              :content="getSelectedAttrLabel(scope.row)"
              placement="top"
              :disabled="!scope.row.bindProductAttribute1688 || !getSelectedAttrLabel(scope.row)"
              >
                <el-select
                  v-model="scope.row.bindProductAttribute1688"
                  clearable
                  size="mini"
                  placeholder="请选择属性"
                  style="width: 100%"
                  :disabled="!scope.row.is1688Url"
                  @change="handleAttrChange(scope.row)"
                  @click.native="handleAttrCellClick(scope.row)"
                >
                  <el-option
                    v-for="attr in scope.row.productAttribute1688"
                    :key="attr.skuId1688"
                    :label="attr.name"
                    :value="attr.skuId1688"
                  />
                </el-select>
              </el-tooltip>
            </div>
           
            <!-- 多属性按钮 -->
            <el-button
              type="text"
              size="mini"
              style="margin-left: 5px"
              v-show="scope.row.isMulti"
              @click="handleMultiAttr(scope.row)"
              v-hasPermi="['purchase:promap:mulAttr']"
            >
              多属性
            </el-button>
          </template>
        </el-table-column>
        <el-table-column
          prop="buyQtyLeast"
          label="起批量"
          align="center"
          width="120"
        >
          <template slot-scope="scope">
            <!-- <el-button type="text" size="mini" v-if="Array.isArray(scope.row.buyQtyLeast)">起批量</el-button> -->
            <span>{{ scope.row.buyQtyLeast }}</span>
          </template>
        </el-table-column>
        <el-table-column
          prop="isCommissionRefunded"
          label="是否返佣商品"
          align="center"
          width="100"
        >
          <template slot-scope="scope">
            <span>{{ scope.row.isCommissionRefunded ? "是" : "否" }}</span>
          </template>
        </el-table-column>
        <el-table-column
          prop="internalRemark"
          label="内部备注"
          align="center"
          width="200"
          show-overflow-tooltip
        >
        <template slot-scope="scope">
          <editableCell
            :inputValue="scope.row.internalRemark"
            @hdBlur="handleChBlur($event, scope.row)"
          ></editableCell>
        </template>
        </el-table-column>
        <el-table-column
          prop="cusName"
          label="客户"
          align="center"
          width="100"
          show-overflow-tooltip
        />
        <el-table-column fixed="right" label="操作" align="center" width="130">
          <template slot-scope="scope">
            <el-button
              v-hasPermi="['purchase:promap:moreSource']"
              type="text"
              size="small"
              @click="moreSourceHandle(scope.row)"
              >更多货源</el-button
            >
          </template>
        </el-table-column>
      </el-table>
    </div>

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
    <!-- 批量查询订单 -->
    <MulSearchDialog
      mulTitle="批量查询"
      :show.sync="mulSearchDialogData.show"
      labelText="请输入对应查询内容"
      tipText="提示：每行一个查询内容,换行输入或者逗号分隔多个内容"
      @save="saveMulSearch"
    ></MulSearchDialog>
    <!-- 导入1688链接 -->
    <Import1688Dialog :show.sync="import1688DialogData.show">
    </Import1688Dialog>
    <!-- 获取更多货源 -->
    <moreSourceDialog
      :show.sync="moreSourceDialogData.show"
      :proId="moreSourceDialogData.productId"
      :relId="moreSourceDialogData.relId"
      @refresh-list="getList"
    >
    </moreSourceDialog>
    <!-- 配对 -->
    <Match1688Dialog
      :show.sync="match1688DialogData.show"
      @refresh-list="getList"
      :proId="match1688DialogData.productId"
      :url1688="match1688DialogData.url1688"
      :preloadData="match1688DialogData.preloadData"
    >
    </Match1688Dialog>
    <!-- 采购历史 -->
    <PurchaseHistoryDialog
      :show.sync="purchaseHistoryDialogData.show"
      :proId="purchaseHistoryDialogData.productId"
      :url1688="purchaseHistoryDialogData.url1688"
    >
    </PurchaseHistoryDialog>
    <!--导入初始化数据-->
    <initializeImportDialog
      :show.sync="initializeModel.show"
    ></initializeImportDialog>
    <!-- 多属性配置弹窗 -->
    <MulAttributeConfig
      :show.sync="mulAttrDialogData.show"
      :productId="mulAttrDialogData.productId"
      :productSku="mulAttrDialogData.productSku"
      :relId="mulAttrDialogData.relId"
      @refresh="getList"
    />
  </div>
</template>

<script>
// 组件
import MulSearchDialog from "../../billManage/billDetails/components/mulSearchDialog.vue";
import Import1688Dialog from "../1688proMap/components/import1688Dialog.vue";
import moreSourceDialog from "../1688proMap/components/moreSourceDialog.vue";
import Match1688Dialog from "../1688proMap/components/match1688Dialog.vue";
import PurchaseHistoryDialog from "../1688proMap/components/purchaseHistoryDialog.vue";
import editableCell from "@/components/PageComponents/editableCell.vue";
import initializeImportDialog
  from "@/views/purchaseManage/1688proMap/components/initializeImportDialog.vue";
import MulAttributeConfig from "./components/mulAttributeConfig.vue";

// 接口
import { getCustomerList } from "@/api/system/customer";
import {
  exportProMapExportApi,
  proMapPageApi,
  matchAiApi,
  getMoreAttrApi,
  bindproAttr1688Api,
  getMoreSourceApi,
  batchUnmatchApi,
  updateBatchApi,
  getProInfoApi,
  addUrl1688RelApi,
  selectAttributeByUrl1688Api,
  selectMultiDetailApi,
  addMultiRelApi,
  addSubMultiRelApi,
  removeMultiRelApi,
} from "@/api/purchaseManage/1688proMap";

export default {
  name: "ProductMapping",
  props: {},
  components: {
    MulSearchDialog,
    Import1688Dialog,
    moreSourceDialog,
    Match1688Dialog,
    PurchaseHistoryDialog,
    editableCell,
    initializeImportDialog,
    MulAttributeConfig,
  },
  data() {
    return {
      initializeModel: {
        initializeLoading:false,
        show: false,
      },// 导入初始化数据弹框

      total: 0,
      loading: false,
      pageSizes: [30, 50, 100],
      queryParams: {
        current: 1,
        size: 30,
        cusIdList: [],
        query1Type: "3",
        query1: "",
        query2Type: "1",
        query2: "",
        internalRemark: "",
        mappingStatus: "", // 映射状态
        iscommissionrefunded: "",
        hasLink: "", // 是否有1688链接
        isFuzzy:false, // 是否精确
        isMulti: "", // 是否配置多属性
      },
      tableData: [],
      cloneQueryParams: {},
      merchantOptions: [], // 客户列表
      mapStatusOptions: [], // 状态列表
      mulSearchDialogData: {
        show: false
      },
      tableHeight: 600, // 表格高度
      fyOptions: [
        {
          label: "返佣商品",
          value: true
        },
        {
          label: "无返佣商品",
          value: false
        }
      ],
      mulAttrOptions: [
        {
          label: "是",
          value: true
        },
        {
          label: "否",
          value: false
        }
      ],
      multipleSelection: [], // 多选框选中数据
      mulAttrList: [], //多属性列表
      import1688DialogData: {
        show: false
      },
      moreSourceDialogData: {
        show: false,
        productId: "",
        relId: "",
      },
      match1688DialogData: {
        show: false,
        productId: "",
        url1688: "",
        preloadData: null  // 预加载配对的数据
      },
      purchaseHistoryDialogData: {
        show: false,
        productId: "",
        url1688: '',
      },
      AILoading: false, //AI自动匹配
      exportLoading: false, // 导出
      unpairedLoading: false, // 解除匹配
      is1688LinkOptions:[
        {dictValue:'1',dictLabel:'1688链接'},
        {dictValue:'2',dictLabel:'非1688链接'},
        {dictValue:'3',dictLabel:'无采购链接'},
      ],
      isSeniorFlg: true, // 是否展开高级搜索
      vertifyLoading: false, // 验证商品是否支持海外售卖
      mulAttrDialogData: {
        show: false,
        productId: "",
        productSku: "",
        relId: "",
      }, // 多属性弹窗
    };
  },
  mounted() {
    this.getMerchantList();
    this.getDictData();
    this.handleQuery();
    this.cloneQueryParams = this._.cloneDeep(this.queryParams);
    this.handleToggleSenior();
    window.onresize = () => {
      this.calculateTableHeight();
    };
  },
  methods: {
    getList() {
      const params = { ...this.queryParams };
      for (const key in params) {
        if (params[key] === "") {
          delete params[key];
        }
      }
      this.loading = true;
      proMapPageApi(params).then(res => {
        this.loading = false;
        this.tableData = res.data.records;
        this.total = parseInt(res.data.total);
      });
    },
    handleQuery() {
      this.queryParams.current = 1;
      this.getList();
    },
    resetQuery() {
      this.queryParams = this._.cloneDeep(this.cloneQueryParams);
      this.queryParams.query1Type = "3";
      this.queryParams.query2Type = "1";
      this.queryParams.isFuzzy = false;
      this.handleQuery();
    },
    // 获取客户
    getMerchantList() {
      getCustomerList().then(res => {
        this.merchantOptions = res.data;
      });
    },
    // 字典数据
    getDictData() {
      this.getDicts("map_status").then(res => {
        this.mapStatusOptions = res.data;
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
      this.queryParams.query1 = data.replace(/[，\n]/g, ",");
      this.handleQuery();
      this.mulSearchDialogData.show = false;
    },
    // 导入1688链接
    import1688() {
      this.import1688DialogData.show = true;
    },
    // Ai自动配对
    autoMatch() {
      const params = { ...this.queryParams };
      for (const key in params) {
        if (params[key] == "") {
          delete params[key];
        }
      }
      const excludeFields = ["current", "size", "query1Type", "query2Type","isFuzzy"];
      const result = this.checkRequiredFields(params, excludeFields);
      if (this.multipleSelection.length == 0 && !result) {
        this.$message.warning("请选择要AI自动配对的数据");
      } else {
        this.$confirm("是否确认进行Ai自动配对？",{
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      }).then(() => {
        this.AILoading = true;
        const AIMatchParams =
          this.multipleSelection == ""
            ? params
            : { ids: this.multipleSelection };
        const that = this;
        matchAiApi(AIMatchParams)
          .then(() => {
            // that.$message.success("AI自动配对成功");
            that.$message.warning("AI自动配对中，请稍后查看...");
            that.handleQuery();
          })
          .finally(() => {
            this.AILoading = false;
          });
      });

      }
    },
    // 导出1688
    export1688() {
      const params = { ...this.queryParams };
      for (const key in params) {
        if (params[key] == "") {
          delete params[key];
        }
      }
      const excludeFields = ["current", "size", "query1Type", "query2Type","isFuzzy"];
      const result = this.checkRequiredFields(params, excludeFields);
      if (this.multipleSelection.length == 0 && !result) {
        this.$message.warning("请选择要导出的数据");
      } else {
        this.exportLoading = true;
        const exportParams =
          this.multipleSelection == ""
            ? params
            : { idList: this.multipleSelection };
        const that = this;
        that;
        // .$confirm("是否确认导出所选数据?", {
        //     confirmButtonText: "确定",
        //     cancelButtonText: "取消",
        //     type: "warning"
        // })
        // .then(function () {
        exportProMapExportApi(exportParams)
          .then(res => {
            that.exportFile(res, "采购链接.xlsx", "application/vnd.ms-excel");
          })
          .finally(() => {
            that.exportLoading = false;
          });
        // }).finally(() => {
        //   // this.exportLoading = false;
        // });
      }
    },
    // 列表多选
    handleSelectionChange(data) {
      this.multipleSelection = data.map(item => item.id);
    },
    // 列表里配对
    matchHandle(data) {
      // this.match1688DialogData.show = true;
      // this.match1688DialogData.productId = data.id;
      // this.match1688DialogData.url1688 = data.url1688;


      // 显示加载状态hhh
      const loading = this.$loading({
        lock: true,
        text: '',
        spinner: 'el-icon-loading',
        background: 'rgba(0, 0, 0, 0.1)'
      });
      const params = {
        productId: data.id,
        url1688: data.url1688,
      };
      getProInfoApi(params).then(res => {
        if (res.data === null) {
          const msg = res.msg || '';
          this.$message.error(msg);
          return;
        };
        if (!res.data || (typeof res.data === 'object' && Object.keys(res.data).length === 0)) {
          return;
        };
        this.match1688DialogData.show = true;
        this.match1688DialogData.productId = data.id;
        this.match1688DialogData.url1688 = data.url1688;
        this.match1688DialogData.preloadData = res.data;
      }).catch(error => {
        this.$message.error(errorMsg);
      })
      .finally(() => {
        loading.close();
      });
    },
    // 选择绑定1688属性
    handleAttrChange(data) {
      const params = {
        bindProductAttribute1688: data.bindProductAttribute1688,
        productId: data.id,
        url1688: data.url1688
      };
      bindproAttr1688Api(params).then(res => {
        this.$message.success("1688属性更新成功");
        this.getList();
      });
    },
    // 多属性
    // showMulAttrDialog(){},
    // 更多货源
    moreSourceHandle(data) {
      this.moreSourceDialogData.show = true;
      this.moreSourceDialogData.productId = data.id;
      this.moreSourceDialogData.relId = '';
    },
    // 查看商品
    to1688Detail(url) {
      url && window.open(url, "_blank");
    },
    // 查看最新/历史采购价
    showHistoryPrice(data) {
      this.purchaseHistoryDialogData.show = true;
      this.purchaseHistoryDialogData.productId = data.id;
      this.purchaseHistoryDialogData.url1688 = data.url1688;
    },
    // 跳转1688下单
    to1688Order(data) {
      // console.log("下单1688有了才可以跳转哦");
      this.$router.push({
        path: "/purchaseNew/placeorder1688",
        query: {
        }
      });
    },
    // 1688绑定属性过长，获取当前选中项的完整标签文本
    getSelectedAttrLabel(row) {
      if (!row.bindProductAttribute1688 || !row.productAttribute1688) return '';
      const selectedAttr = row.productAttribute1688.find(
        attr => attr.skuId1688 === row.bindProductAttribute1688
      );
      return selectedAttr ? selectedAttr.name : '';
    },
    // 批量解除配对
    batchUnpairedHandle(){
      const params = { ...this.queryParams };
      for (const key in params) {
        if (params[key] == "") {
          delete params[key];
        }
      }
      const excludeFields = ["current", "size", "query1Type", "query2Type","isFuzzy"];
      const result = this.checkRequiredFields(params, excludeFields);
      if (this.multipleSelection.length == 0 && !result) {
        this.$message.warning("请选择要解除配对的数据");
      } else {
        this.unpairedLoading = true;
        const unpairedParams =
          this.multipleSelection == ""
            ? params
            : { ids: this.multipleSelection };
            batchUnmatchApi(unpairedParams).then(res => {
              this.$message.success("解除配对成功");
              this.handleQuery();
            }).finally(() => {
              this.unpairedLoading = false;
            });
      }
    },
    // 计算表格高度
    calculateTableHeight() {
      this.$nextTick(() => {
        let hnum = this.$refs.queryForm?.$el?.offsetHeight || 0;
        this.tableHeight = `calc(100vh - ${224 + hnum}px)`;
        this.$refs.mainTableRef?.doLayout();
      });
    },
    // 高级检索按钮展开/收起
    handleToggleSenior() {
      this.isSeniorFlg = !this.isSeniorFlg;
      this.calculateTableHeight();
    },
    // 内部备注双击可编辑
    handleChBlur(info, rowItem) {
      console.log(info, '行');
      let params = {
        productIdList: [rowItem.id],
        internalRemark: info,
      };
      updateBatchApi(params)
        .then(res => {
          this.$message.success("备注更新成功");
          this.getList();
        })
        .catch(err => {
          this.$message.error(JSON.stringify(err));
        });
    },

    // 1688属性为空时验证商品是否支持海外渠道售卖
    handleAttrCellClick(row){
      if (!row.productAttribute1688 || row.productAttribute1688.length === 0) {
        this.vertifyLoading = true;
        const params = {
          url1688: row.url1688,
          productId: row.id,
          productSku: row.productSku || ''
        };
        addUrl1688RelApi(params)
          .then(res => {
            if (!res.data && res.msg === '该商品不支持在跨境渠道售卖') {
              this.$message.error(res.msg);
              return;
            }
          })
          .catch(error => {
            console.error('验证失败:', error);
          })
          .finally(() => {
            this.vertifyLoading = false;
          });
      }

    },
    /**
     * 初始化导入弹窗
     * **/
    initializeImport(){
      this.initializeModel.show = true;
    },
    // 打开多属性弹窗
    handleMultiAttr(row) {
      this.mulAttrDialogData.productId = row.id;
      this.mulAttrDialogData.productSku = row.productSku || "";
      this.mulAttrDialogData.relId = row.relId || "";
      this.mulAttrDialogData.show = true;
    }
  }
};
</script>

<style lang="scss" scoped>
::v-deep.el-form-item {
  margin-bottom: 0;
}

.tableClass {
  .truncate-text {
    max-height: 48px;
    line-height: 16px;
    overflow: hidden;
    text-overflow: ellipsis;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
  }
  .truncate-text1{
    max-height: 48px;
    -webkit-line-clamp: 3;
  }
  ::v-deep(.el-table__fixed-right) {
    background-color: #fff !important;
  }
}

::v-deep.el-table__fixed,
::v-deep.el-table__fixed-right {
  z-index:999 !important;
  background-color: #fff !important;
  position: sticky !important;
}

::v-deep.el-table__body-wrapper {
  padding-right: 0 !important; /* 清除默认内边距，避免滚动条偏移 */
  overflow: auto !important;
}

.search-input-item {
  ::v-deep .el-form-item__content {
    line-height: normal !important;
  }

  ::v-deep .el-input-group {
    vertical-align: top !important;
    margin-top: 2px!important;
  }
}

::v-deep .el-table__body-wrapper {
  z-index: 1 !important;
}

// 图片弹出框样式
// .image-popover {
//     .popover-image-container {
//         padding: 10px;
//         background-color: #fff;
//         border-radius: 4px;
//         box-shadow: 0 2px 8px rgba(0,0,0,0.1);
//     }

//     .el-popover__body {
//         padding: 0;
//     }
// }

.divisonepsals{
  width: 100%;
  text-align: center;
  font-size: 12px;
  padding: 0;
  margin: 0;
  color: #E6A23C
}
</style>
