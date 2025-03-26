<!--报价单列表管理-->
<template>
  <div class="app-container">
    <el-form
      :model="queryParams"
      ref="queryForm"
      :inline="true"
      class="formbox-sty"
      label-width="80px"
    >
      <el-form-item label="客户">
        <el-select
          v-model="queryParams.cusCodes"
          placeholder="请选择客户"
          clearable
          collapse-tags
          multiple
          filterable
          size="small"
        >
          <el-option
            v-for="item in merchantOptions"
            :key="item.id"
            :label="item.cusCode"
            :value="item.cusCode"
          />
        </el-select>
      </el-form-item>
      <el-form-item v-if="isSeniorFlg">
        <div class="display-flex">
          <div style="width: 100px; text-align: right">
            <el-dropdown @command="handleCommand">
              <span class="el-dropdown-link">
                {{ selectNumLabel
                }}<i class="el-icon-arrow-down el-icon--right"></i>
              </span>
              <el-dropdown-menu slot="dropdown">
                <el-dropdown-item
                  v-for="item in selectNumTypes"
                  :key="item.command"
                  :command="item.command"
                >
                  {{ item.label }}
                </el-dropdown-item>
              </el-dropdown-menu>
            </el-dropdown>
          </div>
          <div style="margin-left: 3px">
            <el-input
              v-model.trim="queryParams.nameKeys"
              placeholder="回车Enter批量搜索"
              clearable
              size="small"
              @keyup.enter.native="mulHandleQuery(queryParams.nameKeys)"
            />
          </div>
        </div>
      </el-form-item>
      <el-form-item label="报价员">
        <el-select
          v-model="queryParams.quotationBy"
          placeholder="请选择报价员"
          clearable
          collapse-tags
          multiple
          filterable
          size="small"
          @change="handleQuery"
        >
          <el-option
            v-for="item in quoteOptions"
            :key="item.userId"
            :label="item.nickName"
            :value="item.nickName"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="1688链接">
        <searchByImg
          ref="searchByImgRef"
          :input-value="queryParams.productUrl1688"
          @inputInfo="getInputInfo"
          @imgSrcHandle="getImgBySearch"
          :placeholder="'请输入1688商品链接'"
          :is-clearable="true"
          :size="'small'"
        ></searchByImg>
      </el-form-item>
      <el-form-item label="国家">
        <el-select
          v-model="queryParams.countryCodes"
          :filter-method="countryDataFilter"
          placeholder="请选择国家"
          clearable
          collapse-tags
          multiple
          filterable
          size="small"
          @change="handleQuery"
        >
          <el-option
            v-for="item in contryOptions"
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
      <el-form-item label="商品种类" v-if="isSeniorFlg">
        <el-select
          v-model="queryParams.productCate"
          placeholder="请选择商品种类"
          clearable
          collapse-tags
          filterable
          size="small"
          @change="handleQuery"
        >
          <el-option
            v-for="item in productTypeOptions"
            :key="item.dictValue"
            :label="item.dictLabel"
            :value="item.dictValue"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="产品属性" v-if="isSeniorFlg">
        <el-select
          v-model="queryParams.productAttr"
          placeholder="请选择产品属性"
          clearable
          collapse-tags
          multiple
          filterable
          size="small"
          @change="handleQuery"
        >
          <el-option
            v-for="item in productAttrOptions"
            :key="item.dictValue"
            :label="item.dictLabel"
            :value="item.dictValue"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="发货方式" prop="shippingChannel" v-if="isSeniorFlg">
        <el-select
          v-model="queryParams.shippingChannel"
          placeholder="请选择发货方式"
          clearable
          multiple
          class="inpsele-search-width"
          collapse-tags
          filterable
          :filter-method="handleFilterByshippingMethods"
          size="small"
          reserve-keyword
          @change="handleQuery"
          @clear="handleClear"
        >
          <div class="width100 contryallbox">
            <el-checkbox v-model="isAllCountry" @change="handleChekAllCountry"
              >全选</el-checkbox
            >
            <el-divider></el-divider>
          </div>
          <el-option
            v-for="item in isAllCountryData"
            :key="item.id"
            :label="item.smNameCn + '(' + item.smCode + ')'"
            :value="item.smCode"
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
        <el-button type="primary" size="mini" @click="handleToggleSenior">{{
          isSeniorFlg ? "收起高级检索" : "展开高级搜索"
        }}</el-button>
      </el-form-item>
    </el-form>
    <!-- 操作按钮 -->
    <div ref="boxCeilingRef">
      <div style="margin: 10px 0 10px 0" ref="FunButtonConter">
        <el-button
          type="primary"
          plain
          size="mini"
          @click="handleButtonByType('1')"
          >导入更新报价</el-button
        >
        <el-button
          type="primary"
          plain
          :loading="bgLoading1"
          size="mini"
          @click="handleButtonByType('2')"
          >导出报价</el-button
        >
        <el-button
          type="primary"
          plain
          size="mini"
          :loading="bgLoading2"
          @click="handleButtonByType('3')"
          >导出客户报价</el-button
        >
        <el-button
          type="primary"
          plain
          size="mini"
          @click="handleButtonByType('4')"
          >删除报价</el-button
        >
        <el-button
          type="primary"
          plain
          size="mini"
          @click="handleButtonByType('5')"
          >推送给BS确认</el-button
        >
        <el-button
          type="primary"
          plain
          size="mini"
          @click="handleButtonByType('6')"
          >批量修改</el-button
        >
        <el-button
          type="primary"
          plain
          size="mini"
          @click="handleButtonByType('7')"
          >导入报价需求</el-button
        >
      </div>
      <!--切换表格区 -->
      <el-tabs v-model="activeName" @tab-click="handleTabsClick">
        <el-tab-pane
          v-for="(item, index) in tabsMenus"
          :key="index"
          :label="item.label"
          :name="item.name"
        ></el-tab-pane>
      </el-tabs>
    </div>
    <el-table
      v-loading="loading"
      :data="quotationList"
      :height="tableHeight"
      highlight-selection-row
      border
      ref="mainTableRef"
      class="mainTable"
      :span-method="params => arraySpanMethod(params, quotationList)"
      @selection-change="handleSelectionChange"
    >
      <el-table-column
        type="selection"
        fixed="left"
        width="55"
        prop="selection1"
      ></el-table-column>
      <el-table-column
        label="报价编号"
        align="center"
        prop="quotationNo"
        fixed="left"
        width="140"
        show-overflow-tooltip
      >
        <template slot-scope="scope">
          <p>{{ scope.row.quotationNo }}</p>
          <!-- <p>{{ scope.row.status === 0 ? "待报价" :(scope.row.status === 1 ? "待确认" : "已报价")  }} </p> -->
          <p>{{ quotationStatusText(scope.row.status) }}</p>
        </template>
      </el-table-column>
      <el-table-column
        label="款式"
        align="center"
        prop="styleCode"
        width="140"
        show-overflow-tooltip
      >
        <template slot-scope="scope">
          <editableCell
            :inputValue="scope.row.styleCode"
            @hdBlur="handleTbRowsBlur($event, scope.row, 'styleCode')"
          ></editableCell>
        </template>
      </el-table-column>
      <el-table-column label="客户" align="center" prop="cusCode" width="160">
        <template slot-scope="scope">
          <p class="pd0-mg0">{{ scope.row.cusCode }}</p>
          <!-- <el-popover
            placement="top-start"
            popper-class="poperbox"
            trigger="hover"
            @show="handleHoverPopver(scope.row)"
          >
            <template #default>
              {{ popoverContent }}
            </template>
            <template #reference>
              <el-button type="text" @click="handleOpenAfterSales(scope.row)"
                >采购备注</el-button
              >
            </template>
          </el-popover> -->
        </template>
      </el-table-column>
      <el-table-column
        label="产品图片"
        align="center"
        width="140"
        prop="mainImgUrl"
      >
        <template slot-scope="scope">
          <el-image
            style="width: 80px; height: 80px"
            :src="scope.row.mainImgUrl"
            :ref="'imgViewRef' + scope.$index"
            fit="fill"
            :preview-src-list="modelImgListInfo.srcList"
          />
          <p class="pd0-mg0">
            <el-button
              type="text"
              class="pd0-mg0"
              @click="multiImgList(scope.row, scope.$index)"
              >更多</el-button
            >
          </p>
        </template>
      </el-table-column>
      <el-table-column
        label="平台SKU"
        align="center"
        width="160"
        prop="plateSku"
      >
        <template slot-scope="scope">
          <p>{{ scope.row.plateSku }}</p>
          <el-link
            type="primary"
            :href="scope.row.productUrlPlate"
            target="_blank"
            >{{ scope.row.productUrlPlate }}</el-link
          >
        </template>
      </el-table-column>
      <el-table-column
        label="产品中文名"
        align="center"
        prop="productNameCn"
        width="160"
      >
        <template slot-scope="scope">
          <editableCell
            :inputValue="scope.row.productNameCn"
            @hdBlur="handleTbRowsBlur($event, scope.row, 'productNameCn')"
          ></editableCell>
        </template>
      </el-table-column>
      <el-table-column
        label="产品英文名"
        align="center"
        prop="productNameEn"
        width="160"
        ><template slot-scope="scope">
          <editableCell
            :inputValue="scope.row.productNameEn"
            @hdBlur="handleTbRowsBlur($event, scope.row, 'productNameEn')"
          ></editableCell>
        </template>
      </el-table-column>
      <el-table-column
        label="产品属性/尺寸"
        align="center"
        prop="productAttr"
        width="140"
      >
        <template slot-scope="scope">
          <p class="pd0-mg0">{{ scope.row.productAttr }}</p>
          <p class="pd0-mg0">{{ scope.row.size }}</p>
        </template>
      </el-table-column>
      <el-table-column
        label="抛重/最终(kg)"
        align="center"
        prop="volume"
        width="140"
        show-overflow-tooltip
      >
        <template slot-scope="scope">
          <!-- <p>{{ scope.row.volume }}</p> -->
          <editableCell
            :inputValue="scope.row.volume"
            @hdBlur="handleTbRowsBlur($event, scope.row, 'volume')"
          ></editableCell>
          <p>{{ scope.row.volumeFinal }}</p>
        </template>
      </el-table-column>
      <el-table-column
        label="重量/最终(kg)"
        align="center"
        prop="weight"
        width="140"
        show-overflow-tooltip
      >
        <template slot-scope="scope">
          <!-- <p>{{ scope.row.weight }}</p> -->
          <editableCell
            :inputValue="scope.row.weight"
            @hdBlur="handleTbRowsBlur($event, scope.row, 'weight')"
          ></editableCell>
          <p>{{ scope.row.weightFinal }}</p>
        </template>
      </el-table-column>
      <el-table-column
        label="数量"
        align="center"
        prop="quantity"
        show-overflow-tooltip
      />
      <el-table-column
        label="定制费"
        align="center"
        prop="customizeFee"
        show-overflow-tooltip
      />
      <el-table-column
        label="产品费"
        align="center"
        prop="productFee"
        width="220"
      >
        <template slot-scope="scope">
          <editableCell
            :inputValue="scope.row.productFee"
            @hdBlur="handleTbRowsBlur($event, scope.row, 'productFee')"
          ></editableCell>
          <p>
            {{ scope.row.productPrice }} * (1 +
            {{ scope.row.productFeeProfitRate }} % ) /
            {{ scope.row.exchangeRate }}
          </p>
          <editableCell
            :inputValue="scope.row.productFeeProfitRate"
            @hdBlur="
              handleTbRowsBlur($event, scope.row, 'productFeeProfitRate')
            "
          ></editableCell>
        </template>
      </el-table-column>
      <el-table-column
        label="打包费"
        align="center"
        prop="packingFee"
        show-overflow-tooltip
      />
      <el-table-column
        label="打包方式"
        align="center"
        prop="packingMethodPicUrl"
      >
        <template slot-scope="scope">
          <el-image
            style="width: 80px; height: 80px"
            :src="scope.row.packingMethodPicUrl"
            fit="fill"
          />
        </template>
      </el-table-column>
      <el-table-column
        label="国家"
        align="center"
        prop="countryCode"
        show-overflow-tooltip
      />
      <el-table-column label="税费" align="center" prop="tax" width="180">
        <template slot-scope="scope">
          <editableCell
            :inputValue="scope.row.tax"
            @hdBlur="handleTbRowsBlur($event, scope.row, 'tax')"
          ></editableCell>
          <p>
            {{ scope.row.declaredPrice }} * ({{ scope.row.taxRate }} % ) /
            {{ scope.row.taxExchangeRate }}
          </p>
          <editableCell
            :inputValue="scope.row.declaredPrice"
            @hdBlur="handleTbRowsBlur($event, scope.row, 'declaredPrice')"
          ></editableCell>
        </template>
      </el-table-column>
      <el-table-column
        label="发货渠道"
        align="center"
        width="120"
        prop="shippingChannel"
        show-overflow-tooltip
      >
        <template slot-scope="scope">
          <span>{{ scope.row.shippingChannel }}</span>
          <span>( {{ scope.row.shippingTimeliness }} )</span>
        </template>
      </el-table-column>
      <el-table-column
        label="运费"
        align="center"
        prop="shippingFee"
        width="220"
      >
        <template slot-scope="scope">
          <!-- <p>{{ scope.row.shippingFee }}</p> -->
          <editableCell
            :inputValue="scope.row.shippingFee"
            @hdBlur="handleTbRowsBlur($event, scope.row, 'shippingFee')"
          ></editableCell>
          <p>
            {{ scope.row.shippingFeeOriginal }} * (1 +
            {{ scope.row.shippingFeeProfitRate }} % ) /
            {{ scope.row.exchangeRate }}
          </p>
          <!-- <p>{{ scope.row.shippingFeeProfitRate }} %</p> -->
          <editableCell
            :inputValue="scope.row.shippingFeeProfitRate"
            @hdBlur="
              handleTbRowsBlur($event, scope.row, 'shippingFeeProfitRate')
            "
          ></editableCell>
          <p></p>
        </template>
      </el-table-column>
      <el-table-column
        label="总费用"
        align="center"
        prop="totalFee"
        show-overflow-tooltip
      />
      <el-table-column
        label="1688链接"
        align="center"
        prop="productUrl1688"
        width="160"
      >
        <template slot-scope="scope">
          <el-link
            type="primary"
            :href="scope.row.productUrl1688"
            target="_blank"
            >{{ scope.row.productUrl1688 }}</el-link
          >
        </template>
      </el-table-column>
      <el-table-column
        label="报价员"
        align="center"
        prop="quotationBy"
        show-overflow-tooltip
      />
      <el-table-column
        label="创建人/创建时间"
        align="center"
        prop="createBy"
        width="160"
        show-overflow-tooltip
      >
        <template slot-scope="scope">
          <span>{{ scope.row.createBy }}</span
          ><br />
          <span>{{ scope.row.gmtCreate }}</span>
        </template>
      </el-table-column>
      <el-table-column
        label="修改人/修改时间"
        align="center"
        prop="modifyBy"
        width="160"
        show-overflow-tooltip
      >
        <template slot-scope="scope">
          <span>{{ scope.row.modifyBy }}</span
          ><br />
          <span>{{ scope.row.gmtModified }}</span>
        </template>
      </el-table-column>
      <el-table-column
        label="报价备注"
        align="center"
        prop="note"
        width="150"
        show-overflow-tooltip
      />

      <el-table-column
        fixed="right"
        label="操作"
        align="center"
        width="200"
        class-name="small-padding fixed-width"
      >
        <template slot-scope="scope">
          <el-button
            size="mini"
            type="text"
            @click="handleTableOperate('edit', scope.row)"
            >编辑</el-button
          >
          <el-button
            size="mini"
            type="text"
            @click="handleTableOperate('copy', scope.row)"
            >复制</el-button
          >
          <el-button
            size="mini"
            type="text"
            @click="handleTableOperate('detail', scope.row)"
            >详情</el-button
          >
        </template>
      </el-table-column>
    </el-table>
    <div class="width100 fixpagenation">
      <pagination
        v-show="total > 0"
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
      @save="saveMulSearch"
    ></MulSearchDialog>
    <!--    导入更新报价-->
    <importUpdatedQuotation
      :show.sync="modalImportUpdated.show"
    ></importUpdatedQuotation>
    <!-- 批量修改-->
    <multipleUpdateTable
      :show.sync="modelMultipleUpdate.show"
      @saveUpdate="mulUpdateSave"
    ></multipleUpdateTable>
    <!--复制-->
    <copyModelInfo
      :show.sync="modelCopyInfo.show"
      :itemInfo="modelCopyInfo.item"
      @copySuccess="copySuccess"
    ></copyModelInfo>
    <!--采购备注-->
    <el-dialog
      title="采购备注"
      :visible.sync="modelSaleInfo.show"
      width="30%"
      :before-close="handleModeFormOperate"
    >
      <el-form ref="form" :model="modelSaleInfo.form" label-width="80px">
        <el-form-item label="备注">
          <el-input
            type="textarea"
            rows="5"
            v-model="modelSaleInfo.form.cusPurchaseNote"
          ></el-input>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button size="small" @click="handleModeFormOperate()"
          >取 消</el-button
        >
        <el-button
          size="small"
          type="primary"
          @click="handleModeFormOperate('submit')"
          >确 定</el-button
        >
      </span>
    </el-dialog>
  </div>
</template>

<script>
import editableCell from "@/components/PageComponents/editableCell.vue";
import searchByImg from "@/components/PageComponents/searchByImg.vue";
import importUpdatedQuotation from "@/views/productsLib/quotation/components/importUpdatedQuotation.vue";
import multipleUpdateTable from "@/views/productsLib/quotation/components/multipleUpdateTable.vue";
import copyModelInfo from "@/views/productsLib/quotation/components/copyModelInfo.vue";
import MulSearchDialog from "../../billManage/billDetails/components/mulSearchDialog.vue";

import { getCustomerList } from "@/api/system/customer";
import { listCountry } from "@/api/product/country"; //国家
import { listUser } from "@/api/system/user";
import { listShippingMethodApi } from "@/api/pub/pubApi"; // 发货渠道
import {
  quotationPage,
  quotationPurchaseNoteById,
  quotationImagesById,
  purchaseNoteUpdate,
  batchDel,
  bsConfirm,
  batchUpdate,
  updateSingle,
  outputFile,
  outputForCusFile
} from "@/api/productLib/quotation"; // 报价接口

import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
import {
  getTblist,
  getTableFoot,
  getTbHead,
  getClintInfo
} from "@/api/productLib/testindex";
export default {
  name: "Quotation",
  computed: {
    quotationStatusText() {
      return status => {
        const statusMap = {
          0: "待报价",
          1: "待BS确认",
          2: "已报价"
        };
        return statusMap[status] || "未知状态";
      };
    }
  },
  components: {
    editableCell,
    searchByImg,
    importUpdatedQuotation,
    multipleUpdateTable,
    copyModelInfo,
    MulSearchDialog
  },
  props: {},
  data() {
    return {
      popoverContent: "", // 鼠标悬停采购备注显示的内容
      loading: false,
      activeName: "2", //报价单tabs选中状态
      tabsMenus: [
        { label: "已报价", name: "2" },
        { label: "待报价", name: "0" },
        { label: "待BS确认", name: "1" },
        { label: "全部", name: "" }
      ], // 报价单tabs列表
      tableHeight: 100,
      isSeniorFlg: false, // 是否展开高级搜索
      cloneQueryParams: {}, // 深拷贝查询参数
      queryParams: {
        current: 1,
        size: 20,
        cusCodes: "",
        queryType: "1", // 查询类型
        nameKeys: "", // 查询内容
        quotationBy: "", // 报价员
        productUrl1688: "", //  1688商品链接
        countryCodes: "", // 国家
        productCate: "", // 商品种类
        productAttr: "", // 产品属性
        shippingChannel: "", // 发货方式
        image: "",
        status: "" // 状态
      },
      pageSizes: [20, 30, 50],
      total: 0,
      merchantOptions: [], // 客户列表
      quoteOptions: [], // 报价员列表
      contryOptions: [], // 国家列表
      productTypeOptions: [], // 商品种类列表
      productAttrOptions: [], // 产品属性列表
      shipMethodOptions: [], // 发货方式列表
      selectNumLabel: "款式",
      selectNumTypes: [
        { label: "报价编号", command: "0" },
        { label: "款式", command: "1" },
        { label: "产品中文名", command: "2" },
        { label: "产品英文名", command: "3" },
        { label: "平台SKU", command: "4" }
      ], // 款式条件
      multipleSelection: [], // 多选框选中的数据
      mergeColumns: [
        "quotationNo",
        "styleCode",
        "cusCode",
        "productAttr",
        "plateSku",
        "mainImgUrl",
        "productNameCn",
        "quantity",
        "productNameEn",
        "volume",
        "weight",
        "packingMethodPicUrl",
        "productFee",
        "customizeFee",
        "productUrl1688",
        "quotationBy",
        "createBy",
        "modifyBy",
        "note",
        "packingFee",
        "selection1"
      ], // 合并单元格列
      quotationList: [], // 报价单列表
      modalImportUpdated: {
        show: false
      }, // 导入更新报价弹窗
      modelMultipleUpdate: {
        show: false,
        formInfo: null
      }, // 批量更新报价弹窗
      modelCopyInfo: {
        show: false,
        item: null
      }, // 复制款式弹窗
      modelSaleInfo: {
        show: false,
        form: {
          cusPurchaseNote: ""
        }
      }, // 采购备注信息弹窗
      tableItemInfo: null,
      modelImgListInfo: {
        show: false,
        srcList: [
          "https://fuss10.elemecdn.com/8/27/f01c15bb73e1ef3793e64e6b7bbccjpeg.jpeg",
          "https://fuss10.elemecdn.com/1/8e/aeffeb4de74e2fde4bd74fc7b4486jpeg.jpeg",
          "https://fuss10.elemecdn.com/e/5d/4a731a90594a4af544c0c25941171jpeg.jpeg"
        ]
      },
      isAllCountry: false, // 是否全选国家
      isAllCountryData: [], // 全选国家数据 用于实现下拉的是否全选
      mulSearchDialogData: {
        show: false
      },
      bgLoading1: false, // 导出报价loading
      bgLoading2: false // 导出客户报价loading
    };
  },
  mounted() {
    this.resetPageHeight();
    // this.exportToPDF();
  },
  created() {
    this.cloneQueryParams = this._.cloneDeep(this.queryParams);
    this.handleQuery();
    this.getMerchantList();
    this.getCountryList();
    this.getQuateOptions();
    this.getProType();
    this.getProAttribute();
    this.getShipMethodOptions();
  },
  methods: {
    // 单元格合并
    arraySpanMethod(params, table) {
      const { row, column, rowIndex, columnIndex } = params;
      // 首先打印一下以便调试
      // console.log('当前列名:', column.property, '列索引:', columnIndex);

      // 使用列的 property 名称来判断，而不是索引
      const mergeColumns = this.mergeColumns; // 需要合并的列的 property 名称
      if (mergeColumns.includes(column.property) && row.mergnum) {
        const value = row[column.property];
        // 如果是第一行，直接开始计算向下合并
        if (rowIndex === 0) {
          let count = 1;
          // 向下查找相同值的数量
          for (let i = 1; i < table.length; i++) {
            if (
              table[i][column.property] === value &&
              row.mergnum === table[i].mergnum
            ) {
              count++;
            } else {
              break;
            }
          }
          return {
            rowspan: count,
            colspan: 1
          };
        } else {
          // 不是第一行，需要检查与上一行是否相同
          const prevValue = table[rowIndex - 1][column.property];
          const prevObj = table[rowIndex - 1];
          // 图片按前面 plateSku 判断 相同了在合并
          if (value === prevValue && row.mergnum === prevObj.mergnum) {
            return {
              rowspan: 0,
              colspan: 0
            };
          } else {
            // 与上一行不同，计算向下合并的数量
            let count = 1;
            for (let i = rowIndex + 1; i < table.length; i++) {
              if (
                table[i][column.property] === value &&
                row.mergnum === table[i].mergnum
              ) {
                count++;
              } else {
                break;
              }
            }
            return {
              rowspan: count,
              colspan: 1
            };
          }
        }
      }

      // 其他列不合并
      return {
        rowspan: 1,
        colspan: 1
      };
    },
    //处理合并单元格时图片问题
    pictureMergingCells() {
      let _this = this;
      const products = this.quotationList;
      // // 处理数据合并根据是否上下行同一 plateSku 合并
      for (let i = 0; i < products.length; i++) {
        let row = products[i];
        row.mergnum = row.plateSku + "i";
        if (i >= 1) {
          let preRow = products[i - 1];
          if (row.plateSku === preRow.plateSku) {
            row.mergnum = row.plateSku + "i";
            preRow.mergnum = preRow.plateSku + "i";
          }
        }
      }
      for (let i = 0; i < products.length; i++) {
        if (i > 0) {
          let row = products[i];
          // 获取上一行的数据
          const prevRow = products[i - 1];
          if (row.id === prevRow.id) {
            // 判断前一条数据中是否包含了当前图片地址
            let prevImgList = prevRow.mainImgUrl
              ? prevRow.mainImgUrl.split(",")
              : "";
            let rowImgList = row.mainImgUrl ? row.mainImgUrl.split(",") : "";
            let arr1 = rowImgList.concat(prevImgList);
            let arr2 = arr1.filter(
              (item, index) => arr1.indexOf(item) === index
            );
            row.mainImgUrl = arr2.join(",");
            prevRow.mainImgUrl = arr2.join(",");
          }
        }
      }
      // ?x-oss-process=image/resize,不得>= 200w和h, 当域名为https://cdn.shopify.com/ 宽高配置用width&height
      const proxyList = ["cdn.shopify.com"];
      products.forEach((e, i) => {
        let pclist = e.mainImgUrl.split(",");
        pclist.forEach((e, i) => {
          if (e && e.includes("/noimg")) {
            e = "";
          }
          const containsAny = proxyList.some(item => e.includes(item));
          if (e.indexOf("?") === -1) {
            if (containsAny) {
              pclist[i] = e ? e + "?width=300&height300" : "";
            } else {
              pclist[i] = e
                ? e + "?x-oss-process=image/resize,m_pad,w_300,h_300"
                : "";
            }
          } else {
            if (containsAny) {
              pclist[i] = e ? e.split("?")[0] + "?width=300&height300" : "";
            } else {
              pclist[i] = e
                ? e.split("?")[0] +
                  "?x-oss-process=image/resize,m_pad,w_300,h_300"
                : "";
            }
          }
        });

        if (pclist.length > 0) {
          pclist = pclist.filter(e => e);
        }

        e.mainImgUrl = pclist.join(";");
        let pclist2 = e.mainImgUrl.split(";");
        // Promise.all(pclist2.map(url => _this.checkImage(url))).then(res => {
        //   let imgPcList = res.filter(item => item);
        //   _this.getImgs(imgPcList, e);
        // });
      });
    },
    // 多张图片合成
    getImgs(list, row) {
      let _this = this;
      let imageUrls = list;
      // 用于存储加载完成的图片
      let images = [];
      let loadedCount = 0;
      list.forEach((url, index) => {
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.src = url;
        img.onload = async () => {
          images[index] = img;
          loadedCount++;
          if (loadedCount === list.length) {
            // 所有图片加载完成后，合成图片
            await _this.combineImages(images, row);
          }
        };
      });
    },
    combineImages(images, row) {
      let _this = this;
      // 创建一个 canvas 元素 默认一列3个 行数自动判定
      let len = images.length;
      if (len === 0) {
        return;
      }
      row.imgLen = len; // 给出图片个数标记 用于处理图片展示情况
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      // 设置画布大小（这里假设所有图片都是相同大小的正方形）
      let gridNum = len > 1 ? 2 : 1; // 宫格排列数 三列
      let gutterNum = 10; // 宫格间隔大小
      let cpy = Math.ceil(len / gridNum); // 行数;
      const imageSizeX = images[0].width; // 或者使用 images[0].height，取决于图片的尺寸
      const imageSizeY = images[0].height; // 或者使用 images[0].height，取决于图片
      // 的尺寸
      canvas.width = imageSizeX * gridNum + gridNum * gutterNum; // 假设合成后的图片是 2x2 的网格
      canvas.height = imageSizeY * cpy + cpy * gutterNum;
      images.forEach((e, i) => {
        let py = Math.floor(i / gridNum);
        let px = Math.floor(i % gridNum);
        if (e.width < imageSizeX || e.height < imageSizeY) {
          const scale = Math.min(imageSizeX / e.width, imageSizeY / e.height);
          const resizedWidth = e.width * scale;
          const resizedHeight = e.height * scale;
          ctx.drawImage(
            e,
            imageSizeX * px + px * gutterNum,
            imageSizeY * py + py * gutterNum,
            resizedWidth,
            resizedHeight
          );
        } else {
          ctx.drawImage(
            e,
            imageSizeX * px + px * gutterNum,
            imageSizeY * py + py * gutterNum
          );
        }
      });
      // 将合成后的图片导出为新的图片地址
      const combinedImageUrl = canvas.toDataURL("image/png");

      // 输出合成后的图片地址
      row.pic = combinedImageUrl;
    },
    // 检查图片是否加载成功
    checkImage(url) {
      return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(url);
        img.onerror = () => resolve(false);
        img.src = url;
      });
    },
    getList() {
      const params = { ...this.queryParams };

      for (const key in params) {
        if (params[key] === "") {
          delete params[key];
        }
      }

      this.loading = true;
      quotationPage(params).then(res => {
        this.loading = false;
        this.quotationList = res.data.records;
        this.total = parseInt(res.data.total);
        this.pictureMergingCells();
      });
    },
    // 列表查询
    handleQuery() {
      this.queryParams.current = 1;
      if (this.$refs.searchByImgRef) {
        this.queryParams.productUrl1688 = this.$refs.searchByImgRef.valueInfo;
      }
      this.getList();
      this.resetPageHeight();
    },
    // 重置搜索
    resetQuery() {
      this.queryParams = this.cloneQueryParams;
      this.handleCommand("1");
      this.queryParams.productUrl1688 = "";
      if (this.$refs.searchByImgRef) {
        this.$refs.searchByImgRef.handleRemove();
      }
      this.queryParams.current = 1;
      this.getList();
      this.resetPageHeight();
    },
    // 展开高级搜索
    handleToggleSenior() {
      this.isSeniorFlg = !this.isSeniorFlg;
      this.$nextTick(() => {
        let hnum = this.$refs.queryForm.$el.offsetHeight;
        this.tableHeight = `calc(100vh - ${266 + hnum}px)`;
        // this.$refs.mainTableRef.doLayout();
      });
    },
    //检索条件款式条件更换
    handleCommand(command) {
      const selectedItem = this.selectNumTypes.find(
        item => item.command === command
      );
      if (selectedItem) {
        this.selectNumLabel = selectedItem.label;
      }
      this.queryParams.queryType = command;
    },
    // 批量款式条件触发
    mulHandleQuery() {
      this.mulSearchDialogData.show = true;
    },
    // 功能按钮通过type区分
    handleButtonByType(type) {
      switch (type) {
        case "1": //导入更新报价
          this.modalImportUpdated.show = true;
          break;
        case "2": //导出报价
          // this.exportToPDF();
          // return;
          let params2 = JSON.parse(JSON.stringify(this.queryParams));
          let isFlg = this.checkRequiredFields(params2, [
            "current",
            "size",
            "queryType"
          ]);
          let isEmtMultiple2 = true;
          if (this.multipleSelection.length > 0) {
            isEmtMultiple2 = false;
            params2.ids = this.multipleSelection.map(e => e.id);
          }
          if (!isFlg && isEmtMultiple2) {
            this.$message.warning("请先选择报价单或填写检索条件");
            return;
          }

          if (isEmtMultiple2) {
            this.$message.warning("请先选择报价单");
            return;
          }
          this.$confirm("确定要导出报价单吗?", "提示", {
            confirmButtonText: "确定",
            cancelButtonText: "取消",
            type: "warning"
          })
            .then(() => {
              let ids = this.multipleSelection.map(e => e.id);
              this.bgLoading1 = true;
              outputFile({ ids: ids }).then(data => {
                this.bgLoading1 = false;
                this.$message.success("导出完成");
                let name = "报价单";
                let blob = new Blob([data], {
                  type: "application/vnd.ms-excel"
                }); // 构造一个blob对象来处理数据，并设置文件类型
                let a = document.createElement("a"); // 生成一个a标签
                let href = window.URL.createObjectURL(blob); //创建下载的链接
                a.href = href; //指定下载链接
                a.download = name + ".xls"; //指定下载文件名
                document.body.appendChild(a); //把a标签加到页面中
                a.click(); //触发a标签下载
                document.body.removeChild(a); //下载完成移除元素
                window.URL.revokeObjectURL(href); //释放掉blob对象
              });
            })
            .catch(() => {
              this.$message({
                type: "info",
                message: "已取消操作"
              });
            });

          break;
        case "3": //导出客户报价
          let params3 = JSON.parse(JSON.stringify(this.queryParams));
          let isFlg2 = this.checkRequiredFields(params3, [
            "current",
            "size",
            "queryType"
          ]);
          let isEmtMultiple3 = true;
          if (this.multipleSelection.length > 0) {
            isEmtMultiple3 = false;
            params3.ids = this.multipleSelection.map(e => e.id);
          }
          if (!isFlg2 && isEmtMultiple3) {
            this.$message.warning("请先选择报价单或填写检索条件");
            return;
          }

          if (isEmtMultiple3) {
            this.$message.warning("请先选择报价单");
            return;
          }
          this.$confirm("确定要导出客户报价单吗?", "提示", {
            confirmButtonText: "确定",
            cancelButtonText: "取消",
            type: "warning"
          })
            .then(() => {
              let ids = this.multipleSelection.map(e => e.id);
              this.bgLoading2 = true;
              outputForCusFile({ ids: ids }).then(data => {
                this.$message.success("导出完成");
                this.bgLoading2 = false;
                let name2 = "客户报价单";
                let blob = new Blob([data], {
                  type: "application/vnd.ms-excel"
                }); // 构造一个blob对象来处理数据，并设置文件类型
                let a = document.createElement("a"); // 生成一个a标签
                let href = window.URL.createObjectURL(blob); //创建下载的链接
                a.href = href; //指定下载链接
                a.download = name2 + ".xls"; //指定下载文件名
                document.body.appendChild(a); //把a标签加到页面中
                a.click(); //触发a标签下载
                document.body.removeChild(a); //下载完成移除元素
                window.URL.revokeObjectURL(href); //释放掉blob对象
              });
            })
            .catch(() => {
              this.$message({
                type: "info",
                message: "已取消操作"
              });
            });

          break;
        case "4": //删除报价
          let isEmtMultiple = true;
          if (this.multipleSelection.length > 0) {
            isEmtMultiple = false;
          }
          if (isEmtMultiple) {
            this.$message.warning("请先选择报价单");
            return;
          }
          this.$confirm("确定要删除此报价单吗?", "提示", {
            confirmButtonText: "确定",
            cancelButtonText: "取消",
            type: "warning"
          })
            .then(() => {
              let ids = this.multipleSelection.map(e => e.id);
              batchDel(ids).then(res => {
                this.$message.success("删除成功");
                this.handleQuery();
              });
            })
            .catch(() => {
              this.$message({
                type: "info",
                message: "已取消删除"
              });
            });

          break;
        case "5": //推送给BS确认
          let params = { ...this.queryParams };
          for (const key in params) {
            if (params[key] == "") {
              delete params[key];
            }
          }
          let excludeFields = ["current", "size", "queryType"];
          let result = this.checkRequiredFields(params, excludeFields);
          if (this.multipleSelection.length == 0 && !result) {
            this.$message.warning("请选择要推送BS的订单");
            return;
          } else {
            this.$confirm("确定要将所选择的推送BS确认吗？", "提示", {
              confirmButtonText: "确定",
              cancelButtonText: "取消",
              type: "warning"
            }).then(() => {
              const ids = [...new Set(this.multipleSelection.map(e => e.id))];
              const bsConfirmParams =
                this.multipleSelection.length === 0 ? params : { ids: ids };
              bsConfirm(bsConfirmParams).then(res => {
                this.$message.success("推送成功!");
                this.handleQuery();
              });
            });
          }
          break;
        case "6": //批量修改
          const mulparams = { ...this.queryParams };
          for (const key in mulparams) {
            if (mulparams[key] == "") {
              delete mulparams[key];
            }
          }
          const mulExcludeFields = ["current", "size", "queryType"];
          const mulResult = this.checkRequiredFields(
            mulparams,
            mulExcludeFields
          );
          if (this.multipleSelection.length == 0 && !mulResult) {
            this.$message.warning("请选择条件或者勾选数据后再修改");
            return;
          } else {
            const mulids = [...new Set(this.multipleSelection.map(e => e.id))];
            const mulcofirmParams =
              this.multipleSelection.length === 0 ? mulparams : { ids: mulids };
            this.modelMultipleUpdate.show = true;
            this.modelMultipleUpdate.formInfo = mulcofirmParams;
          }
          break;
        case "7": //导入报价需求
          break;
        default:
          return;
      }
    },

    // tabs切换
    handleTabsClick(tab) {
      this.activeName = tab.name;
      this.queryParams.status = tab.name;
      this.handleQuery();
    },
    // 表格勾选
    handleSelectionChange(list) {
      this.multipleSelection = list;
    },
    // 表格操作按钮
    handleTableOperate(type, item) {
      switch (type) {
        case "edit": //编辑
          this.$router.push({
            path: "/productsLib/cudQuotation",
            query: {
              id: item.quotationNo
            }
          });
          break;
        case "copy": //复制
          this.modelCopyInfo.show = true;
          this.modelCopyInfo.item = item;
          break;
        case "detail": //编辑
          break;
        default:
          return;
      }
    },
    //售后备注
    handleOpenAfterSales(item) {
      this.modelSaleInfo.show = true;
      this.modelSaleInfo.form.cusPurchaseNote = "";
      this.tableItemInfo = item;
    },
    // 单元格编辑失焦事件
    handleTbRowsBlur(info, row, key) {
      row[key] = info;
      const containkey = ["styleCode", "productNameCn", "productNameEn"];
      if (containkey.includes(key)) {
        const updatedRows = this.quotationList.filter(
          item => item.quotationNo === row.quotationNo
        );
        updatedRows.forEach(item => {
          item[key] = info;
        });
        this.quotationList = [...this.quotationList, ...updatedRows];
      }

      updateSingle(row).then(() => {
        this.$message.success("编辑成功");
        this.handleQuery();
      });
    },
    //售后备注的表单提交取消
    handleModeFormOperate(type) {
      if (!type || typeof type === "function") {
        this.modelSaleInfo.show = false;
        this.modelSaleInfo.form.cusPurchaseNote = "";
      } else {
        // todo: 提交表单
        if (!this.modelSaleInfo.form.cusPurchaseNote) {
          this.$message.warning("请输入售后备注");
          return;
        }
        this.modelSaleInfo.form.cusId = this.tableItemInfo.cusId;
        this.modelSaleInfo.form.id = this.tableItemInfo.id;
        purchaseNoteUpdate(this.modelSaleInfo.form).then(res => {
          this.$message.success("售后备注修改成功");
          this.modelSaleInfo.show = false;
          this.modelSaleInfo.form.cusPurchaseNote = "";
          this.handleQuery();
        });
      }
    },
    // 高度计算
    resetPageHeight() {
      let _this = this;
      let t = setTimeout(() => {
        clearTimeout(t);
        let hnum = _this.$refs.queryForm.$el.offsetHeight;
        _this.tableHeight = `calc(100vh - ${266 + hnum}px)`;
        _this.$refs.mainTableRef.doLayout();
      }, 300);
    },
    // 获取商户列表
    getMerchantList() {
      getCustomerList().then(res => {
        this.merchantOptions = res.data;
      });
    },
    // 获取报价员列表
    getQuateOptions() {
      listUser().then(response => {
        this.quoteOptions = response.rows;
      });
    },
    // 获取国家列表
    getCountryList() {
      listCountry().then(res => {
        this.countryList = res.data;
        this.contryOptions = res.data;
      });
    },
    //国家数据过滤
    countryDataFilter(val) {
      if (val) {
        this.contryOptions = this.countryList.filter(
          item =>
            item.countryNameCN.includes(val) ||
            item.countryCode.toUpperCase().includes(val.toUpperCase())
        );
      } else {
        this.contryOptions = this.countryList;
      }
    },
    // 获取商品种类
    getProType() {
      this.getDicts("pro_type").then(res => {
        this.productTypeOptions = res.data;
      });
    },
    // 获取产品属性
    getProAttribute() {
      this.getDicts("product_attribute").then(res => {
        this.productAttrOptions = res.data;
      });
    },
    // 获取发货渠道列表
    getShipMethodOptions() {
      listShippingMethodApi().then(res => {
        this.shipMethodOptions = res.data;
        this.isAllCountryData = res.data;
      });
    },
    // 发货方式筛选
    handleFilterByshippingMethods(query) {
      if (query !== "") {
        this.isAllCountryData = this.shipMethodOptions.filter(item => {
          return item.smNameCn.toLowerCase().includes(query.toLowerCase());
        });
      } else {
        this.isAllCountryData = this.shipMethodOptions;
      }
    },
    //发货方式国家是否全选
    handleChekAllCountry(val) {
      if (val) {
        this.queryParams.shippingChannel = this.isAllCountryData.map(
          item => item.smCode
        );
      } else {
        this.queryParams.shippingChannel = [];
      }
      this.resetPageHeight();
    },
    // 清空
    handleClear() {
      this.isAllCountry = false;
      this.handleFilterByshippingMethods("");
    },
    // 更多图片
    multiImgList(item, index) {
      let doms = `imgViewRef${index}`;
      let _this = this;
      quotationImagesById(item.id).then(res => {
        this.modelImgListInfo.srcList = res.data || [];
        eval("_this.$refs." + doms).$el.childNodes[0].click();
      });
    },
    handleCloseImgList() {
      this.modelImgListInfo.show = false;
    },

    // 采购备注
    handleHoverPopver(item) {
      quotationPurchaseNoteById(item.cusId).then(res => {
        if (res.data) {
          this.popoverContent = res.data.purchaseNote;
        } else {
          this.popoverContent = "暂无信息";
        }
      });
    },
    // 复制回调查询
    copySuccess(isFlag) {
      if (isFlag) {
        this.handleQuery();
      }
      this.modelCopyInfo.show = false;
    },
    // 批量查询
    saveMulSearch(data) {
      this.queryParams.nameKeys = data.replace(/[，\n]/g, ",");
      this.handleQuery();
      this.mulSearchDialogData.show = false;
    },
    // 保存批量更新报价
    mulUpdateSave(data) {
      const mulparams = {
        item: data,
        query: this.modelMultipleUpdate.formInfo
      };
      batchUpdate(mulparams).then(res => {
        this.$message.success("批量更新成功");
        this.modelMultipleUpdate.show = false;
        this.modelMultipleUpdate.formInfo = null;
        this.handleQuery();
      });
    },
    // 导出pdf
    exportToPDF() {
      let _this = this;
      pdfMake.vfs = pdfFonts.vfs;
      let columnsData = [
        { title: "Product", dataKey: "productInfo" },
        { title: "Pic", dataKey: "pic" },
        { title: "Currency", dataKey: "currency" },
        { title: "Product Price", dataKey: "productCost" },
        { title: "Customization Fee", dataKey: "customizedCost" },
        { title: "Packing Fee", dataKey: "packingCost" },
        { title: "Shipping Country", dataKey: "countryCode" },
        { title: "Shipping Channel", dataKey: "smCode" },
        { title: "TAX", dataKey: "tax" },
        { title: "Shipping Fee", dataKey: "shippingCost" },
        { title: "Modification Time", dataKey: "gmtModified" }
      ];
      let datas = getTblist();
      let keyObj = {};
      columnsData.forEach(item => {
        keyObj[item.dataKey] = item.dataKey;
      });
      let docDefinition = [];
      Object.keys(datas).forEach(e => {
        let listArr = [];
        let listAr2 = datas[e];
        listAr2.forEach(item => {
          let obj = {};
          item.gmtModified = item.gmtModified.split(" ")[0];
          Object.keys(keyObj).forEach(e => {
            if (keyObj[e] === e) {
              obj[e] = item[e];
            }
          });
          listArr.push(obj);
        });

        for (let i = 0; i < listArr.length; i++) {
          let row = listArr[i];
          row.mergnum = row.productInfo + "i";
          if (i >= 1) {
            let preRow = listArr[i - 1];
            if (row.productInfo === preRow.productInfo) {
              row.mergnum = row.productInfo + "i";
              preRow.mergnum = preRow.productInfo + "i";
            }
          }
        }
        for (let i = 0; i < listArr.length; i++) {
          if (i > 0) {
            let row = listArr[i];
            // 获取上一行的数据
            const prevRow = listArr[i - 1];
            if (row.productInfo === prevRow.productInfo) {
              // 判断前一条数据中是否包含了当前图片地址
              let prevImgList = prevRow.pic ? prevRow.pic.split(",") : [];
              let rowImgList = row.pic ? row.pic.split(",") : [];
              let arr1 = rowImgList.concat(prevImgList);
              let arr2 = arr1.filter(
                (item, index) => arr1.indexOf(item) === index
              );
              row.pic = arr2.join(",");
              prevRow.pic = arr2.join(",");
            }
          }
        }
        const proxyList = ["cdn.shopify.com"];

        const promises2 = listArr.map(async (e, i) => {
          let pclist = e.pic.split(",");
          for (let i = 0; i < pclist.length; i++) {
            const url = pclist[i];
            if (url && url.includes("/noimg")) {
              pclist[i] = "";
            }
            const containsAny = proxyList.some(item => url.includes(item));
            if (url.indexOf("?") === -1) {
              if (containsAny) {
                pclist[i] = url ? url + "?width=300&height=300" : "";
              } else {
                pclist[i] = url
                  ? url + "?x-oss-process=image/resize,m_pad,w_300,h_300"
                  : "";
              }
            } else {
              if (containsAny) {
                pclist[i] = url
                  ? url.split("?")[0] + "?width=300&height=300"
                  : "";
              } else {
                pclist[i] = url
                  ? url.split("?")[0] +
                    "?x-oss-process=image/resize,m_pad,w_300,h_300"
                  : "";
              }
            }
          }
          pclist = pclist.filter(url => url);
          e.mainImgUrl = pclist.join(";");
          let pclist2 = e.mainImgUrl.split(";");
          const validUrls = await Promise.all(
            pclist2.map(url => _this.checkImage(url))
          );
          const imgPcList = validUrls.filter(item => item);
          // 获取图片数据
          await _this.getImgs(imgPcList, e);
          // 返回处理后的对象
          return e;
        });
        Promise.all(promises2).then(res => {
          const mergeColumns = [
            "cusName",
            "productInfo",
            "pic",
            "weight",
            "currency",
            "productCost",
            "customizedCost",
            "packingCost"
          ]; // 需要合并的列的 property 名称
          listArr = res;
          let t = setTimeout(() => {
            clearTimeout(t);
            const bodytable = _this.processMerge(listArr, mergeColumns);
            // 插入合并尾部内容
            const footSpan = getTableFoot();
            const tbHeads = getTbHead();
            const clintInfo = getClintInfo();
            clintInfo[0][1].text = `(${e})`;
            const tableDataSet = [...bodytable, ...footSpan];
            docDefinition = {
              pageSize: "A4",
              pageOrientation: "portrait",
              margin: [20, 20, 20, 20],
              // header: { text: 'Header', fontSize: 14, bold: true }, // 页眉
              // footer: { text: 'Footer', fontSize: 10 }, // 页脚
              content: [
                // {
                //   text: e,
                //   fontSize: 16,
                //   bold: true
                // },
                {
                  table: {
                    headerRows: 0,
                    widths: [
                      "10%",
                      "16%",
                      "8%",
                      "8%",
                      "10%",
                      "8%",
                      "8%",
                      "8%",
                      "8%",
                      "8%",
                      "12%"
                    ],
                    body: [...tbHeads, ...clintInfo]
                  },
                  layout: {
                    // 自定义边框颜色和宽度
                    hLineWidth: function (i, node) {
                      if (i > 0 && i < 6) {
                        return 0; // 水平边框宽度
                      } else {
                        return 0.5; // 水平边框宽度
                      }
                    },
                    vLineWidth: function (i, node) {
                      if (i === 1) {
                        // 假设第 3 列（索引为 2）的右侧边框宽度为 0
                        return 0;
                      }
                      if (i === 7) {
                        // 假设第 3 列（索引为 2）的右侧边框宽度为 0
                        return 0;
                      }
                      return 0.5; // 垂直边框宽度
                    },
                    hLineColor: function (i, node) {
                      return "#F8CBAD"; // 水平边框颜色（蓝色）
                    },
                    vLineColor: function (i, node) {
                      return "#F8CBAD"; // 垂直边框颜色（蓝色）
                    }
                  }
                },
                // 表头数据
                {
                  table: {
                    headerRows: 1,
                    widths: [
                      "10%",
                      "16%",
                      "8%",
                      "8%",
                      "10%",
                      "8%",
                      "8%",
                      "8%",
                      "8%",
                      "8%",
                      "12%"
                    ],
                    body: [
                      columnsData.map(item => {
                        return {
                          text: item.title,
                          style: "tableHeader"
                        };
                      })
                    ]
                  },
                  layout: {
                    // 自定义边框颜色和宽度
                    hLineWidth: function (i, node) {
                      return 0.5; // 水平边框宽度
                    },
                    vLineWidth: function (i, node) {
                      return 0.5; // 垂直边框宽度
                    },
                    hLineColor: function (i, node) {
                      return "#F8CBAD"; // 水平边框颜色（蓝色）
                    },
                    vLineColor: function (i, node) {
                      return "#F8CBAD"; // 垂直边框颜色（蓝色）
                    }
                  }
                  // style: 'tableExample' // 使用定义的表格样式
                },
                // 表格body数据
                {
                  table: {
                    headerRows: 0,
                    widths: [
                      "10%",
                      "16%",
                      "8%",
                      "8%",
                      "10%",
                      "8%",
                      "8%",
                      "8%",
                      "8%",
                      "8%",
                      "12%"
                    ],
                    body: [...tableDataSet]
                  },
                  layout: {
                    // 自定义边框颜色和宽度
                    hLineWidth: function (i, node) {
                      return 0.5; // 水平边框宽度
                    },
                    vLineWidth: function (i, node) {
                      return 0.5; // 垂直边框宽度
                    },
                    hLineColor: function (i, node) {
                      return "#F8CBAD"; // 水平边框颜色（蓝色）
                    },
                    vLineColor: function (i, node) {
                      return "#F8CBAD"; // 垂直边框颜色（蓝色）
                    }
                  }
                  // style: 'tableExample' // 使用定义的表格样式
                }
              ],
              styles: {
                tableHeaderBg: {
                  fontSize: 6, // 设置表头文字大小
                  bold: false,
                  alignment: "center", // 水平居中
                  // lineHeight: 1.5, // 垂直居中
                  fillColor: "#FFEFAB", // 背景色
                  // color:'#fff',
                  verticalAlignment: "middle"
                },
                tableHeader: {
                  fontSize: 7, // 设置表头文字大小
                  bold: true,
                  alignment: "center", // 水平居中
                  lineHeight: 1.5, // 垂直居中
                  // fillColor: '#842756', // 背景色
                  // color:'#fff',
                  verticalAlignment: "middle"
                },
                tableCell: {
                  fontSize: 6, // 设置表格单元格文字大小
                  alignment: "center", // 水平居中
                  verticalAlignment: "middle"
                }
              },
              defaultStyle: {
                bold: false,
                fontSize: 12
              }
            };
            pdfMake.createPdf(docDefinition).download("table.pdf");
          }, 200);
        });
      });
    },
    // 处理pdf合并逻辑
    processMerge(tableData, mergeColumns) {
      const processedData = [];
      const rowSpans = {}; // 用于记录当前行的合并状态
      tableData.forEach((row, rowIndex) => {
        const newRow = [];
        const mergeNum = row.mergnum;

        // 遍历所有列
        const allColumns = Object.keys(row);
        allColumns.forEach((col, colIndex) => {
          if (mergeColumns.includes(col)) {
            // 当前列需要合并
            if (
              rowIndex === 0 ||
              row.mergnum !== tableData[rowIndex - 1].mergnum
            ) {
              // 如果是第一行，或者当前行的合并组与上一行不同
              if (col === "pic" && row[col]) {
                const span = tableData.filter(
                  r => r.mergnum === mergeNum
                ).length;
                newRow.push({
                  image: row[col],
                  rowSpan: span,
                  width: 65,
                  height: row["imgLen"] ? (row["imgLen"] === 2 ? 35 : 55) : 55,
                  style: "tableCell",
                  marginTop: 2 * span
                });
              } else {
                const span = tableData.filter(
                  r => r.mergnum === mergeNum
                ).length;
                newRow.push({
                  text: row[col],
                  style: "tableCell",
                  rowSpan: span,
                  marginTop: 5 * span
                });
              }
            } else {
              // 如果当前行与上一行属于同一合并组，则跳过当前单元格
              newRow.push("");
            }
          } else {
            if (!["mainImgUrl", "mergnum", "imgLen"].includes(col)) {
              // 当前列不需要合并，直接添加数据
              newRow.push({
                text: row[col],
                style: "tableCell",
                margin: [0, 0, 0, 0]
              });
            }
          }
        });
        processedData.push(newRow);
      });

      return processedData;
    },
    // 1688input   imag
    getImgBySearch(info) {
      this.queryParams.image = info.file
    },
    getInputInfo(info) {
      this.queryParams.productUrl1688 = info;
      this.handleQuery();
    }
  }
};
</script>

<style scoped>
.el-dropdown-link {
  cursor: pointer;
  font-size: 14px;
  color: #606266;
  font-weight: 700;
  width: 100px;
  display: inline-block;
  text-align: right;
}
.mainTable {
  p {
    padding: 0 !important;
    margin: 0 !important;
  }
}
</style>
