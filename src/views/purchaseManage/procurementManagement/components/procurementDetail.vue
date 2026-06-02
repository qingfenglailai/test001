<!--采购单详情-->
<template>
  <el-drawer
    :visible.sync="visible"
    :before-close="handleClose"
    direction="rtl"
    size="90%"
    class="procurement-detail-drawer"
  >
    <template slot="title">
      <div class="drawer-header">
        <span class="drawer-title">采购单详情</span>
      </div>
    </template>

    <div v-loading="loading" class="detail-content">
      <!-- 基本信息 -->
      <div class="section-card" ref="basicInfoCard" style="margin-bottom: 10px;">
        <div class="section-title">基本信息</div>
        <el-descriptions :column="3" border>
          <el-descriptions-item label="采购单号">
            {{ detailData.purchaseOrderNo || '' }}
          </el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag :type="getStatusType(detailData.status)" size="small">
              {{ getDictLabel(detailData.status,statusOptions) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="客户">
            {{ detailData.cusCode || '' }}
          </el-descriptions-item>

          <el-descriptions-item label="采购员">
            {{ detailData.purchaser || '' }}
          </el-descriptions-item>
          <el-descriptions-item label="采购时间">
            {{ detailData.purchaseTime || '' }}
          </el-descriptions-item>
          <el-descriptions-item label="仓库方">
            {{ detailData.warehouse || '' }}
          </el-descriptions-item>
          <el-descriptions-item label="标记多标签">
            {{ detailData.tags || '' }}
          </el-descriptions-item>

          <el-descriptions-item label="备注" :span="2">
            {{ detailData.remark || '' }}
          </el-descriptions-item>
        </el-descriptions>
      </div>

      <!-- 采购产品明细 -->
      <div class="section-card" ref="productDetailCard">
        <div class="section-title" ref="productTitle">采购产品明细</div>

        <!-- 搜索表单 -->
        <el-form :inline="true" class="search-form" ref="productSearchForm" size="small">
          <el-form-item>
            <el-button type="primary"
                       :disabled="!['1',1].includes(detailData.status)"
                       @click="handleOpen1688Order"
                       size="small">1688一键下单</el-button>
          </el-form-item>

          <!-- 动态label：SKU编码/款式编码/商品名称/1688订单号/1688物流单号/1688商品名称 -->
          <el-form-item prop="query1List" style="margin-left: 100px;">
            <template slot="label">
              <el-dropdown trigger="click" @command="handleSearchTypeChange" class="dropdown-label">
                <span class="el-dropdown-link">
                  {{ currentSearchTypeLabel }}<i class="el-icon-arrow-down el-icon--right"></i>
                </span>
                <el-dropdown-menu slot="dropdown">
                  <el-dropdown-item
                    v-for="item in searchTypeOptions"
                    :key="item.value"
                    :command="item.value"
                  >
                    {{ item.label }}
                  </el-dropdown-item>
                </el-dropdown-menu>
              </el-dropdown>
            </template>
            <el-input
              v-model="queryForm.query1List"
              placeholder="请输入关键词搜索"
              clearable
              style="width: 200px"
            >
              <el-button slot="append" icon="el-icon-search"
                         style="background-color: #409EFF;color: #FFFFFF;"
                         type="primary" @click="handleSearchProduct" />
            </el-input>
          </el-form-item>
        </el-form>

        <!-- 产品明细表格 -->
        <el-table
          :data="productList"
          border
          ref="productTable"
          :height="productTableHeight"
          :header-cell-style="{ background: '#f5f7fa', color: '#333' }"
          :cell-style="{padding: '5px 0'}"
          class="product-table"
          v-loading="tableLoading"
        >
          <el-table-column type="index" label="序" width="50" align="center" />
          <el-table-column prop="productImg" label="图" min-width="100" align="center" show-overflow-tooltip>
            <template slot-scope="scope">
              <el-image v-if="scope.row.productImg"
                        :src="scope.row.productImg"
                        class="product-imgSys"
                        referrerPolicy="no-referrer"
                        :preview-src-list="[scope.row.productImg]"></el-image>
            </template>
          </el-table-column>

          <el-table-column prop="sku" label="系统SKU信息" min-width="120" align="center" show-overflow-tooltip class-name="sku-info-cell">
            <template slot-scope="scope">
              <div class="sku-text-ellipsis">{{ scope.row.sku }}</div>
              <div v-if="scope.row.styleCode" class="sku-text-ellipsis">{{ scope.row.styleCode }}</div>
              <div v-if="scope.row.source" class="sku-source-tag">{{ scope.row.source }}</div>
            </template>
          </el-table-column>

          <el-table-column prop="productName" label="商品名称" min-width="150" align="center" show-overflow-tooltip>
            <template slot-scope="scope">
              {{ scope.row.productName }}
            </template>
          </el-table-column>

          <el-table-column prop="purchaseQty" label="采购数" width="80" align="center">
            <template slot-scope="scope">
              {{ scope.row.purchaseQty  }}
            </template>
          </el-table-column>

          <el-table-column prop="productName" label="多属性采购数" min-width="150" align="center" show-overflow-tooltip>
            <template slot-scope="scope">
              {{ scope.row.multiQuantity}}
            </template>
          </el-table-column>

          <el-table-column prop="order1688No" label="1688下单号" min-width="120" align="center" show-overflow-tooltip>
            <template slot-scope="scope">
              <el-link v-if="scope.row.order1688No"
                       :href="`https://air.1688.com/app/ctf-page/trade-order-detail/index.html?orderId=${scope.row.order1688No}`" target="_blank"
                       type="primary">
                {{ scope.row.order1688No }}
              </el-link>
            </template>
          </el-table-column>

          <el-table-column prop="logisticsBillNo" label="1688运单号" min-width="120" align="center" show-overflow-tooltip>
            <template slot-scope="scope">
              <span>{{ scope.row.logisticsBillNo  }}</span>
            </template>
          </el-table-column>

          <el-table-column prop="product1688" label="1688图" width="80" align="center" >
            <template slot-scope="scope">
              <el-image v-if="scope.row.img1688Url"
                        :src="scope.row.img1688Url"
                        class="product-imgSys"
                        referrerPolicy="no-referrer"
                        :preview-src-list="[scope.row.img1688Url]"></el-image>
            </template>
          </el-table-column>

          <el-table-column prop="product1688Name" label="1688商品名称" min-width="200" align="center" show-overflow-tooltip>
            <template slot-scope="scope">
              {{ scope.row.product1688Name  }}
            </template>
          </el-table-column>

          <el-table-column prop="product1688Attribute" label="1688商品属性" min-width="180" align="center" show-overflow-tooltip>
            <template slot-scope="scope">
              {{ scope.row.product1688Attribute  }}
            </template>
          </el-table-column>

          <el-table-column prop="unitPriceOriginal" label="采购单价（分摊前）" width="160" align="center">
            <template slot-scope="scope">
              {{ scope.row.unitPriceOriginal }}
            </template>
          </el-table-column>

          <el-table-column prop="unitPrice" label="采购单价（分摊后）" width="160" align="center">
            <template slot-scope="scope">
              {{ scope.row.unitPrice  }}
            </template>
          </el-table-column>

          <el-table-column prop="apportionAmount" label="分摊金额" width="100" align="center">
            <template slot-scope="scope">
              {{ scope.row.apportionAmount || '' }}
            </template>
          </el-table-column>

          <el-table-column prop="purchaseTotalAmount" label="采购总金额" width="110" align="center">
            <template slot-scope="scope">
              {{ scope.row.purchaseTotalAmount || '' }}
            </template>
          </el-table-column>
          <el-table-column prop="profitMargin" label="利润率" width="110" align="center">
            <template slot-scope="scope">
              {{ scope.row.profitMargin || '' }}
              <span v-show="scope.row.profitMargin">%</span>
            </template>
          </el-table-column>
          <el-table-column prop="refundAmount" label="1688退款金额" width="110" align="center">
            <template slot-scope="scope">
              {{ scope.row.refundAmount || '' }}
            </template>
          </el-table-column>
        </el-table>
<!-- 表格分页-->
        <div class="procepagebox">
          <pagination
            class="procepagebox-pation"
            :total="total"
            :pageSizes="[100, 300, 500]"
            :limit.sync="queryForm.size"
            :page.sync="queryForm.current"
            @pagination="handleCurrentChange"
          />
        </div>
      </div>
    </div>
  </el-drawer>
</template>

<script>
import {
  getProcurementDetailApi,
  getProcurementProductListApi
} from '@/api/purchaseManage/procurementManagement';
import {
  scrollTo
} from "@/utils/scroll-to";

/**
 * 采购单详情组件
 * 功能：显示采购单的基本信息和产品明细
 */
export default {
  name: 'ProcurementDetail',

  props: {
    // 控制抽屉显示/隐藏
    show: {
      type: Boolean,
      default: false
    },
    // 采购单列表ID
    procurementId: {
      type: [String, Number],
      default: ''
    },
    // 采购单号ID
    orderId: {
      type: [String, Number],
      default: ''
    },
    childObjDict:{
      type: Object,
      default: ()=>{
        return {
          status: [],
        }
      }
    }
  },

  data() {
    return {
      // ==================== 控制状态 ====================
      visible: false,
      loading: false,
      tableLoading: false,

      // ==================== 详情数据 ====================
      detailData: {},

      // ==================== 产品列表 ====================
      productList: [],
      productTableHeight: 300,  // 产品表格高度

      // ==================== 搜索相关 ====================
      queryForm:{
        orderNo: '',
        query1Type: '1',  // 搜索类型
        query1List: '',         // 搜索值
        size: 100,
        current: 1,
      },
      total: 0,
      // 搜索类型选项
      searchTypeOptions: [
        { value: '1', label: 'sku编码' },
        { value: '2', label: '款式编码' },
        { value: '3', label: '商品名称' },
        { value: '4', label: '1688订单号' },
        { value: '5', label: '1688物流单号' },
        { value: '6', label: '1688商品名称' }
      ],
      statusOptions: [],
    };
  },

  computed: {
    /**
     * 当前搜索类型label
     */
    currentSearchTypeLabel() {
      const item = this.searchTypeOptions.find(
        opt => opt.value === this.queryForm.query1Type
      );
      return item ? item.label : 'sku编码';
    }
  },

  watch: {
    show: {
      handler(val) {
        this.visible = val;
        if (val && this.procurementId) {
          this.queryForm.orderNo = this.orderId;
          this.getDictDataList();
          this.getDetail();
        }
        // 抽屉打开时计算表格高度
        if (val) {
          this.$nextTick(() => {
            this.calculateTableHeight();
          });
        }
      },
      immediate: true
    }
  },

  mounted() {
    window.addEventListener('resize', this.calculateTableHeight);
  },

  beforeDestroy() {
    window.removeEventListener('resize', this.calculateTableHeight);
  },

  methods: {
    // ==================== 数据获取 ====================
    /**
     * 字典数据
     * **/
    getDictDataList(){
      this.statusOptions = this.childObjDict.status;
    },

    /**
     * 获取采购单详情
     */
    async getDetail() {
      this.loading = true;
      try {
        const res = await getProcurementDetailApi(this.procurementId);
        this.detailData = res.data || {};

        // 获取产品明细列表
        await this.getProductList();

        // 数据加载完成后计算表格高度
        this.$nextTick(() => {
          this.calculateTableHeight();
        });
      } catch (error) {
        console.error('获取采购单详情失败:', error);
        this.$message.error('获取详情失败');
      } finally {
        this.loading = false;
      }
    },

    /**
     * 获取产品明细列表
     */
    async getProductList() {
      try {
        this.tableLoading = true;
        const res = await getProcurementProductListApi(this.queryForm);
        this.tableLoading = false;
        this.productList = res.data.records || [];
        this.total = Number(res.data.total) || 0;
        this.$nextTick(()=>{
         if(this.$refs['productTable']){
           let doms = this.$refs['productTable'].$el.querySelector('.el-table__body-wrapper');
           doms.scroll({
             top: 0
           })
         }
        })
      } catch (error) {
        console.error('获取产品明细失败:', error);
        this.tableLoading = false;
        this.productList = [];
      }
    },

    // ==================== 搜索相关 ====================

    /**
     * 搜索类型切换
     */
    handleSearchTypeChange(type) {
      this.queryForm.query1Type = type;
      this.queryForm.query1List = '';
    },

    /**
     * 搜索产品
     */
    async handleSearchProduct() {
      // if (!this.queryForm.query1List) {
      //   this.$message.warning('请输入搜索关键词');
      //   return;
      // }

      try {
        const res = await getProcurementProductListApi(this.queryForm);
        this.productList = res.data.records || [];
        this.total = Number(res.data.total) || 0;
      } catch (error) {
        console.error('搜索产品失败:', error);
        this.$message.error('搜索失败');
      }
    },

    // ==================== 状态相关 ====================

    /**
     * 获取状态类型
     */
    getStatusType(status) {
      const typeMap = {
        '1': 'success',
        '2': 'info',
      };
      return typeMap[status] || 'info';
    },

    // ==================== 表格高度计算 ====================

    /**
     * 计算产品表格高度
     */
    calculateTableHeight() {
      this.$nextTick(() => {
        try {
          // 使用 ref 获取各个区域的高度
          const basicInfoCard = this.$refs.basicInfoCard;
          const productTitle = this.$refs.productTitle;
          const productSearchForm = this.$refs.productSearchForm;

          if (!basicInfoCard || !productTitle || !productSearchForm) {
            return;
          }

          // 获取各部分高度
          const basicInfoHeight = basicInfoCard.offsetHeight || 0;
          const productTitleHeight = productTitle.offsetHeight || 0;
          const searchFormHeight = productSearchForm.$el ? productSearchForm.$el.offsetHeight : 0;

          // 抽屉头部高度
          const drawerHeaderHeight = 166;
          // 内容区域的 padding (上下各20px)
          const contentPadding = 0;
          // section-card 的 padding (上下各20px) * 2 个卡片
          const cardPadding = 0;
          // 基本信息和产品明细之间的间距
          const cardMargin = 0;
          // 产品明细标题的 margin-bottom
          const titleMargin = 0;
          // 预留空间（避免出现滚动条）
          const reservedSpace = 0;

          // 计算表格可用高度
          const usedHeight = drawerHeaderHeight + contentPadding + basicInfoHeight +
                            cardMargin + productTitleHeight + titleMargin +
                            searchFormHeight + cardPadding + reservedSpace;

          const availableHeight = window.innerHeight - usedHeight;

          // 设置最小高度300px，最大高度为可用高度
          this.productTableHeight = Math.max(availableHeight, 300);
          // 触发表格重新布局
          if (this.$refs.productTable) {
            this.$refs.productTable.doLayout();
          }
        } catch (error) {
          console.error('计算表格高度失败:', error);
          this.productTableHeight = 400;
        }
      });
    },

    // ==================== 抽屉控制 ====================

    /**
     * 关闭抽屉
     */
    handleClose() {
      this.$emit('update:show', false);
      this.queryForm.query1List = '';
      this.queryForm.query1Type = '1';
    },

    /**
     * 1688一键下单
     * **/
    handleOpen1688Order(){
      if(!this.detailData || !this.detailData.purchaseOrderNo){
        return this.$message.warning('请先选择采购单');
      }
      this.$emit('update:show', false);
      this.$router.push({
        path: '/purchaseNew/placeorder1688',
        query:{
          purchaseOrderNo: this.detailData.purchaseOrderNo
        }
      })
    },

    /**
     * 分页
     * **/
    handleCurrentChange(obj){
      this.getProductList();
    }
  }
};
</script>

<style scoped lang="scss">
.procurement-detail-drawer {
  ::v-deep .el-drawer__header {
    margin-bottom: 0;
    padding: 10px 20px;
    box-sizing: border-box;
    border-bottom: 1px solid #e4e7ed;
  }

  ::v-deep .el-drawer__body {
    padding: 0;
  }

  .drawer-header {
    display: flex;
    align-items: center;
    justify-content: space-between;

    .drawer-title {
      font-size: 18px;
      font-weight: 600;
      color: #303133;
    }
  }

  .detail-content {
    padding: 10px 20px 5px;
    box-sizing: border-box;
    height: calc(100vh - 48px);
    overflow-y: auto;

    /* 区块卡片 */
    .section-card {
      margin-bottom: 0px;
      background: #fff;
      border-radius: 4px;
      border: 1px solid #ebeef5;
      padding: 10px 20px 10px;

      .section-title {
        font-size: 16px;
        font-weight: 600;
        color: #303133;
        padding-left: 10px;
        margin-bottom: 10px;
        border-left: 3px solid #409eff;
      }
    }

    /* 描述列表样式 */
    ::v-deep .el-descriptions {
      .el-descriptions-item__label {
        background-color: #fafafa;
        font-weight: 500;
        color: #606266;
        width: 120px;
      }

      .el-descriptions-item__content {
        color: #303133;
      }
    }

    /* 搜索表单样式 */
    .search-form {
      margin-bottom: 15px;
      padding: 15px;
      background-color: #f5f7fa;
      border-radius: 4px;

      .el-form-item {
        margin-bottom: 0;
      }

      /* 下拉label样式 */
      .dropdown-label {
        .el-dropdown-link {
          cursor: pointer;
          color: #606266;
          font-size: 14px;

          &:hover {
            color: #409eff;
          }

          .el-icon--right {
            margin-left: 3px;
          }
        }
      }
    }

    /* 产品表格样式 */
    .product-table {
      ::v-deep .el-table__header th {
        background-color: #f5f7fa !important;
        font-weight: 600;
        color: #333;
      }

      ::v-deep .el-table__body {
        /* 处理换行显示 */
        .cell {
          white-space: pre-line;
          line-height: 1.6;
        }
      }
    }
  }
}
.product-imgSys {
  width: 50px;
  height: 50px;
  object-fit: cover;
  border-radius: 4px;
}
.procepagebox{
  width: 100%;
  height: 40px;
  .procepagebox-pation{
    margin-top: 0 !important;
    margin-bottom: 0 !important;
  }
}
::v-deep .sku-info-cell .cell {
  white-space: normal !important;
  overflow: visible !important;
}
.sku-text-ellipsis {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.sku-source-tag {
  color: #E6A23C;
  font-size: 12px;
  word-break: break-all;
  white-space: normal;
}
</style>
