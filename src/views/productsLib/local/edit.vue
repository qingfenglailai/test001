<template>
  <div class="edit-page">
    <el-scrollbar class="editmain-box" ref="scrolboxRef">
        <div class="anchor-points">
          <template v-for="item in components">
            <div
              class="point"
              :class="{ actived: currentPoint === item.compName }"
              v-if="item.anchorPoint"
              :key="item.compName"
              @click="jumpAnchorPoint(item.compName)"
            >
              {{ item.name }}
            </div>
          </template>
        </div>
        <div class="main">
          <component
            :is="item.compName"
            :type="type"
            :ref="item.compName"
            :formData.sync="formData[item.key]"
            v-for="item in components"
            :key="item.compName"
            :userInfoOptions="userInfoOptions"
            :currency="currency"
          ></component>
          <OperationLog v-if="type === 'edit'" :data="logs"></OperationLog>
        </div>
    </el-scrollbar>
    <div class="footer">
      <el-button type="default" @click="back">返回列表</el-button>
      <el-button type="primary" @click="save" :loading="saveLoading"
        >保存</el-button
      >
    </div>
  </div>
</template>
<script>
import ProductBaseInfo from "./components/productBaseInfo.vue";
import ProductSize from "./components/productSize.vue";
import ProductDeclarationInfo from "./components/productDeclarationInfo.vue";
import PersonInfo from "./components/personInfo.vue";
import SupplierInfo from "./components/supplierInfo.vue";
import WarehouseInfo from "./components/warehouseInfo.vue";
import CostInfo from "./components/costInfo.vue";
import QuotationInfo from "./components/quotationInfo.vue";
import PackagingParams from "./components/packagingParams.vue";
import QualityInspectionInfo from "./components/qualityInspectionInfo.vue";
import ProductDescription from "./components/productDescription.vue";

import OperationLog from "./components/operationLog.vue";
import {
  productLocalDetail,
  productLocalSave,
  productLocalLog,
  customerGetDefaultCurrencyByCustomerId,
  customerGetBelongBusMan
} from "@/api/productLib/index.js";
import { data } from "./data.js";
import { listUser } from "@/api/system/user";

export default {
  name: "Edit",
  components: {
    ProductBaseInfo,
    ProductSize,
    ProductDeclarationInfo,
    PersonInfo,
    SupplierInfo,
    WarehouseInfo,
    CostInfo,
    QuotationInfo,
    PackagingParams,
    QualityInspectionInfo,
    ProductDescription,
    OperationLog
  },
  data() {
    return {
      type: "add",
      id: "",
      formData: {
        // 基础信息
        basic: {
          localProductName: "", //产品名称
          localProductNameEn: "", //产品英文名
          platformProductSku: "", //sku编码
          styleCode: "", //款式编码
          bindMerchantId: "", //客户id
          categoryId: null, //产品分类
          cooperationStatus: "", //合作状态
          properties: "", //产品属性
          image: "", //产品主图

          localSkuList:[],//虚拟sku
          productIntroduction: "", //产品简介
          productComment: "", //备注
          labelRelation: [], //产品标签

          qualityCheckInfo: "", //质检信息
          productExpression: "", //商品描述
          warehouseIds: [], //仓库id
          warehouseInventoryInfos: [], //仓库库存信息列表
        },

        //产品尺寸
        dimensions: {
          height: "", //高
          length: "", //长
          width: "", //宽
          volume: "", //体积
          weight: "" //重量
        },
        //申报信息
        submitInfo: {
          customsTariffCode: "", //海关编码
          submitMoney: "", //申报金额
          submitNameCn: "", //申报产品中文名
          submitNameEn: "", //申报产品英文名
          submitWeight: "", //申报重量
          optionList: []
        },
        //人员信息
        userInfo: {
          businessRelationAssistantId: [], //业助
          businessRelationBuyerId: [], //采购
          businessRelationFinanceId: [], //财务成员
          businessRelationOrderPeopleId: [], //订单组成员
          businessRelationQualityCheckerId: [], //质检
          businessRelationUserId: [] //业务员
        },
        // 供应商信息
        supplier: [
          // {
          //   comment: "", //备注
          //   supplierId: "", //供应商ID
          //   supplierName: "", //供应商名称
          //   isDefault: "", //是否默认
          //   purchaseUrl: "" //采购链接
          // }
        ],
        // 成本信息
        costInfo: {
          costPrice: "", //成本价
          avgCostPrice: "", //采购均价
          newestCostPrice: "", //最新采购价
          lowertCostPrice: "" //最低采购价
        },

        // 报价信息
        offerInfo: {
          customizingFee: "", //定制费
          packageFee: "", //打包费
          productFee: "", //产品费
          purchaseType: "O", //采购属性
          //shippingMethod: "" //单次采购量

          offerProductFeeRelation: [
            {
              productFee: "", //产品费
              purchaseQuantity: "" //采购量
            }
          ],
          transFeeRate: [
            {
              country: "", //国家
              rate: "" //利润率
            }
          ],
          // 发货方式
          shippingMethodRelation: [
            {
              smCode:  [], //发货渠道编码
              smNameCn: "", //发货渠道名称
              toCountry: [] //发货国家
            }
          ]
        },

        // 包装参数
        packageInfo: {
          packageCost: "", //包材成本
          packageHeight: "", //包材高度
          packageLength: "", //包材长度
          packageWidth: "", //包材宽度
          packageQuantity: "", //包材数量
          packageVolume: "", //包材体积
          packageWeight: "" //包材重量
        }
      },
      rules: {},
      components: [
        {
          compName: "ProductBaseInfo",
          key: "basic",
          name: "基础信息",
          anchorPoint: true
        },
        {
          compName: "ProductSize",
          key: "dimensions",
          name: "产品尺寸",
          anchorPoint: false
        },
        {
          compName: "ProductDeclarationInfo",
          key: "submitInfo",
          name: "申报信息",
          anchorPoint: false
        },
        {
          compName: "PersonInfo",
          key: "userInfo",
          name: "人员信息",
          anchorPoint: true
        },
        {
          compName: "SupplierInfo",
          key: "supplier",
          name: "供应商信息",
          anchorPoint: true
        },
        {
          compName: "WarehouseInfo",
          key: "basic",
          name: "仓库信息",
          anchorPoint: false
        },
        {
          compName: "CostInfo",
          key: "costInfo",
          name: "成本信息",
          anchorPoint: true
        },
        {
          compName: "QuotationInfo",
          key: "offerInfo",
          name: "报价信息",
          anchorPoint: true
        },
        {
          compName: "PackagingParams",
          key: "packageInfo",
          name: "包装参数",
          anchorPoint: true
        },
        {
          compName: "QualityInspectionInfo",
          key: "basic",
          name: "质检信息",
          anchorPoint: true
        },
        {
          compName: "ProductDescription",
          key: "basic",
          name: "商品描述",
          anchorPoint: true
        }
      ],
      currentPoint: "ProductBaseInfo",
      saveLoading: false,
      logs: [],
      currency: "USD",
      userInfoOptions: []
    };
  },
  watch: {
    "formData.basic.bindMerchantId"(val) {
      if (!val) {
        return;
      }

      // 只在新增时做联动
      if (this.type === "add") {
        Object.keys(this.formData.userInfo).forEach(key => {
          if (key !== "id" && key !== "productId") {
            this.formData.userInfo[key] = "";
          }
        });

        this.getCustomerLinkInfo(val);
      }
    }
  },
  created() {
    const id = this.$route.query.id;
    if (id) {
      this.id = id;
      this.type = "edit";

      this.getDetail();
      this.productLocalLog();
    } else {
      this.type = "add";
      // this.formData = this.remoteDataToLocal(data);
    }
    this.listUser();
  },
  mounted() {
    const contbox = document.querySelector('.editmain-box .el-scrollbar__wrap');
    contbox.scrollTop = 0;
    this.doms = this.components
      .filter(v => v.anchorPoint)
      .map(v => {
        return this.$refs[v.compName][0].$el;
      });
    contbox.addEventListener("scroll", this.observer);
  },
  methods: {
    listUser() {
      listUser().then(res => {
        this.userInfoOptions = res.rows;
      });
    },
    observer: _.debounce(function () {
      const height = window.innerHeight / 2;
      let doms = this.doms;
      for (let i = 0, len = doms.length; i < len; i++) {
        const rect = doms[i].getBoundingClientRect();

        if (rect.y > 0 && rect.y < height) {
          this.currentPoint = this.components.filter(v => v.anchorPoint)[
            i
          ].compName;

          break;
        }
      }
    }, 20),
    getCustomerLinkInfo(id) {
      customerGetBelongBusMan({
        cusId: id
      }).then(res => {
        //  人员信息赋值
        let map = {
          0: "businessRelationUserId",
          1: "businessRelationAssistantId",
          2: "businessRelationBuyerId",
          3: "businessRelationOrderPeopleId",
          4: "businessRelationFinanceId",
          5: "businessRelationQualityCheckerId"
        };
        const userInfo = {};
        res.data.forEach(v => {
          if (map[v.manType]) {
            userInfo[map[v.manType]] || (userInfo[map[v.manType]] = []);
            userInfo[map[v.manType]].push(v.userId);
          }
        });
        this.formData.userInfo = { ...this.formData.userInfo, ...userInfo };
      });
      customerGetDefaultCurrencyByCustomerId({
        customerId: id
      }).then(res => {
        this.currency = res.data;
      });
    },
    getDetail() {
      productLocalDetail(this.id).then(res => {
        this.formData = this.remoteDataToLocal(res.data);
      });
    },
    productLocalLog() {
      productLocalLog(this.id).then(res => {
        this.logs = res.data;
      });
    },
    // 本地数据格式化成接口数据
    localDataToRemote(data) {
      let result = _.cloneDeep(data);
      // 图片数组转成字符串
      if (Array.isArray(result?.basic?.image)) {
        result.basic.image = result.basic.image.join(",");
      }
      if (Array.isArray(result?.basic?.warehouseIds)) {
        // 根据后端接口要求决定如何处理多选值
        // 如果后端需要逗号分隔的字符串:
        // result.basic.warehouseId = result.basic.warehouseId.join(',');
        
        // 如果后端需要数组则保持不变，如果需要单个值则取第一个:
        // result.basic.warehouseId = result.basic.warehouseId[0] || null;
      }

      // 内嵌模块迁出
      let {
        offerInfo: {
          transFeeRate,
          offerProductFeeRelation,
          shippingMethodRelation
        },
        basic: { labelRelation }
      } = result;
      result.transFeeRate = transFeeRate;
      result.offerProductFeeRelation = offerProductFeeRelation;
      result.shippingMethodRelation = shippingMethodRelation;
      result.labelRelation = labelRelation;

      // 删除内嵌字段

      delete result.offerInfo.transFeeRate;
      delete result.offerInfo.offerProductFeeRelation;
      delete result.offerInfo.shippingMethodRelation;
      delete result.basic.labelRelation;

      return result;
    },
    //接口数据格式化成本地数据
    remoteDataToLocal(data) {
      const keys = Object.keys(this.formData);
      let formData = {};

      keys.forEach(key => {
        formData[key] = Array.isArray(this.formData[key])
          ? data[key]
          : { ...this.formData[key], ...data[key] };
      });
      // 内嵌模块
      let {
        transFeeRate,
        offerProductFeeRelation,
        shippingMethodRelation,
        labelRelation
      } = data;
      // if (formData?.basic?.warehouseId) {
      //   formData.basic.warehouseId = formData.basic.warehouseId * 1;
      // }
      if (formData?.basic?.warehouseIds) {
        if (typeof formData.basic.warehouseIds === 'string' || typeof formData.basic.warehouseIds === 'number') {
          formData.basic.warehouseIds = [formData.basic.warehouseIds * 1];
        } 
        else if (Array.isArray(formData.basic.warehouseIds)) {
          formData.basic.warehouseIds = formData.basic.warehouseIds.map(id => id * 1);
        }
      } else {
        formData.basic. warehouseIds= [];
      }

      // // 处理安全库存数据（如果后端返回了安全库存数据）
      if (data.basic.warehouseInventoryInfos && data.basic.warehouseInventoryInfos.length > 0) {
        formData.basic.warehouseInventoryInfos = data.basic.warehouseInventoryInfos;
      }

      if (transFeeRate && transFeeRate.length) {
        formData.offerInfo.transFeeRate = transFeeRate;
      }
      if (offerProductFeeRelation && offerProductFeeRelation.length) {
        formData.offerInfo.offerProductFeeRelation = offerProductFeeRelation;
      }
      if (shippingMethodRelation && shippingMethodRelation.length) {
        formData.offerInfo.shippingMethodRelation = shippingMethodRelation;
      }

      if (labelRelation && labelRelation.length) {
        formData.basic.labelRelation = labelRelation;
      }

      return formData;
    },
    save() {
      let components = this.components;
      const result = components.every(v => {
        return this.$refs[v.compName][0].vaildForm();
      });
      // 校验没通过
      if (!result) {
        this.$message.error("请完善表单！");
        return;
      }

      this.saveLoading = true;
      productLocalSave(this.localDataToRemote(this.formData))
        .then(res => {
          this.$message.success("已保存！");
          this.back();
        })
        .finally(() => {
          this.saveLoading = false;
        });
    },
    back() {
      this.$router.back();
    },
    jumpAnchorPoint(point) {
      const target = this.$refs[point][0];

      if (!target) {
        return;
      }
      this.currentPoint = point;
      target.$el.scrollIntoView({ behavior: "smooth" });
    }
  }
};
</script>
<style lang="scss">
.edit-page {
  padding: 10px 200px 82px 32px;
  background: #efefef;
  min-height: calc(100vh - 84px);
  .anchor-points {
    position: fixed;
    left: calc(50% + 560px);
    top: 112px;
    @media screen and (max-width: 1300px) {
      & {
        left: auto;
        right: 60px;
      }
    }
    .point {
      font-size: 14px;
      line-height: 50px;
      border-bottom: 1px solid #ddd;
      text-align: center;
      cursor: pointer;
      color: #333;
      width: 75px;
      &.actived,
      &:hover {
        color: #409eff;
        border-color: #409eff;
      }
      &:last-of-type {
        border-bottom: none;
      }
    }
  }
  .main {
    max-width: 1000px;
    background: #fff;
    margin: 0 auto;
    padding: 10px 32px;
    box-sizing: border-box;
  }
  .section {
    margin-bottom: 40px;

    .section-title {
      font-size: 16px;
      line-height: 50px;

      display: flex;
      align-items: center;
      margin-bottom: 15px;
      border-bottom: 1px solid #eee;
      letter-spacing: 1px;
      &::before {
        content: "";
        display: block;
        width: 4px;
        height: 16px;
        background: #409eff;
        border-radius: 1px;
        margin-right: 10px;
        margin-top: -2px;
      }
    }
    .section-content {
      .select {
        width: 100%;
      }
      .tag {
        margin-right: 8px;
      }
      .flex-wrap {
        display: flex;
        align-items: center;
        height: 37px;
        gap: 20px;
        .btns {
          display: flex;
          align-items: center;
        }
      }
    }
    .btns-bar {
      margin-bottom: 10px;
    }
  }

  .footer {
    position: fixed;
    left: 0;
    bottom: 0;
    width: 100%;
    height: 80px;
    display: flex;
    justify-content: flex-end;
    align-items: center;
    border-top: 1px solid #ddd;
    background: #fff;
    padding-right: 20px;
    z-index: 0;
  }
}
.editmain-box{
  box-sizing: border-box;
  height: calc(100vh - 182px);
  overflow-x: hidden;
  overflow-y: auto;
  .el-scrollbar__wrap{
    overflow-x: hidden;
  }
}
</style>
