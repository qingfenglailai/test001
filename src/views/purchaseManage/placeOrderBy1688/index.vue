<template>
  <div class="place-order-1688" v-loading="loading">
    <!-- 顶部表单区域 -->
    <div class="form-header-box">
      <el-form :model="formData" :rules="formRules" ref="orderForm" label-width="100px" class="order-form">
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="下单类型：" prop="codeType">
              <el-radio-group v-model="formData.codeType" >
                <el-radio v-for="(item,index) in codeTypeOption" :key="index" :label="item.dictValue"
                >{{ item.dictLabel }}</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="5">
            <el-form-item label="客户：" prop="cusId">
              <el-select v-model="formData.cusId"
                         filterable
                         placeholder="请选择客户" style="width: 100%;" size="small" clearable @change="handleSetCusInfo">
                <el-option
                  v-for="item in merchantOptions"
                  :key="item.id"
                  :label="item.cusCode"
                  :value="item.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="5">
            <el-form-item label="采购单号：" prop="code">
              <el-input v-model="formData.code" size="small" clearable placeholder="请输入采购单号" class="inpapendbox">
                <template slot="append">
                  <div class="w-full h-full pointer" @click="handleQueryInfoByCode(formData.code, 'isEvenByTouch')">
                    <i class="el-icon-search"></i>
                  </div>
                </template>
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="5">
            <el-form-item label="" prop="account1688">
              <template #label>
                1688账号：
                <el-tooltip class="item" effect="dark" content="没有自己的采购账号，请到系统右上角，点击头像-个人中心-采购账号字段维护采购账号">
                  <i class="el-icon-question"></i>
                </el-tooltip>
              </template>
              <el-select v-model="formData.account1688"
                         filterable
                         placeholder="请选择1688账号" style="width: 100%;" size="small" clearable
              @change="getShdzByAccount1688"
              >
                <el-option
                  v-for="(item, index) in account1688Options"
                  :key="index"
                  :label="item.purchaseAccount"
                  :value="item.purchaseAccount"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="5">
            <el-form-item prop="flowType">
              <template #label>
                1688订单：
              </template>
              <el-select v-model="formData.flowType"
                         filterable
                         @change="handleOrderPlaceType1688Change"
                         placeholder="请选择1688下单渠道" style="width: 100%;" size="small">
                <el-option
                  v-for="item in orderIsOption"
                  :key="item.dictValue"
                  :label="item.dictLabel"
                  :value="item.dictValue"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="4">
            <el-form-item label="" prop="useCoupon" class="formitem-content-ml0">
              <el-checkbox v-model="formData.useCoupon" @change="handleSyncSetCoupon">是否使用1688红包
                <el-tooltip class="item" effect="dark" content="请注意，使用红包后1688卖家无法改价，谈价的订单建议不要使用">
                  <i class="el-icon-question"></i>
                </el-tooltip>
              </el-checkbox>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">

        </el-row>

        <el-row :gutter="20">
          <el-col :span="6">
            <el-form-item label="收件人：">
              <el-input
                v-model="formData.addr.fullName"
                placeholder="收件人"
                size="mini"
              />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="收件人电话：">
              <el-input
                v-model="formData.addr.mobilePhone"
                placeholder="收件人电话"
                size="mini"
                @blur="handleSetMobPhone(formData.addr.mobilePhone)"
              />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="省市区：">
              <el-input
                v-model="formData.addr.addressCodeText"
                placeholder="省市区地址"
                size="mini"
              />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="" class="formitem-content-ml0">
             <el-button
               type="primary"
               size="small"
               icon="el-icon-edit"
               @click="handleClickChangeAddr">更换地址</el-button>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="详细地址：">
              <el-input
                v-model="formData.addr.address"
                placeholder="详细地址"
                size="mini"
                type="textarea"
                :rows="2"
              />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label=""  class="checkbox-group">
              <el-checkbox v-model="formData.autoFillAddress"
                           >地址拼接上客户代码</el-checkbox>
              <el-checkbox v-model="formData.useDefaultAddress" class="ml-20"

              >地址拼接采购单号
                <el-tooltip class="item" effect="dark" content="勾选后会自动将采购单号拼接到1688收货地址中方便供应商打印的面单可以显示出对应的采购单号">
                 <i class="el-icon-question"></i>
                </el-tooltip>
              </el-checkbox>
              <el-checkbox v-model="formData.useCompanyAddress" class="ml-20"
              >地址拼接商品款式编号</el-checkbox>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="1688留言：" prop="remark1688">
              <el-input type="textarea" v-model="formData.remark1688" placeholder="显示第1688采购的留言" :rows="3" @blur="handleRetToItem(formData.remark1688, 'remark1688')"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="采购备注：" prop="remarkPurchase">
              <el-input type="textarea" v-model="formData.remarkPurchase" placeholder="仅在系统内的备注" :rows="3" @blur="handleRetToItem(formData.remarkPurchase, 'remarkPurchase')"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </div>

    <!--tabs状态切换-->
    <div class="supplier-tables tabsuper-box">
     <div class="tabsuper-box-head">
       <div class="tabsuperbox-head-left">
         <div v-for="(item,index) in statusTabsObj.tabsList"
             :key="index"
              class="tabsuperbox-head-left-btn"
             @click="handleTabsClick(item)"

             :class="statusTabsObj.activeStatus == item.dictValue ? 'active-btn' : 'tabtn'"
         >{{  item.dictLabel }}</div>
       </div>
       <div class="tabsuperbox-head-right">
         <el-button class="tabsuperboxhead-right-bt3" :disabled="isExit" @click="reFrashOrder">更新分组</el-button>
         <el-button class="tabsuperboxhead-right-bt1" :disabled="isExit" @click="handleOpenBatchAddDialog">添加商品</el-button>
         <el-button class="tabsuperboxhead-right-bt2" :disabled="isExit" @click="handleClickMatchByAI">AI自动匹配</el-button>
       </div>
     </div>
     <div class="tabsuper-box-body">
       <!-- 供应商产品表格区域 -->
       <div class="supplier-tables">
         <div class="supplier-section " v-for="(item, index) in formData.supplier1ProductList" :key="index">
           <div class="supplier-header">
             <div class="height100 supplier-header-left1">
             <div class="supplier-info" :class="statusColorObj[item.status]">
               <span class="supplier-name">
                 <span v-if="!['#NO_BUY', '#NO_URL'].includes(item.groupNumber)">{{item.groupNumber}}</span>
                 {{ item.companyName }}</span>
<!--               <i class="el-icon-s-custom wwbox"></i>-->
               <img src="../../../assets/images/wangwang.png" alt="" width="16" class="wwbox pointer" v-if="item.status !== '1'" @click="handleToLinkWW(item)">
               <el-tag :type="item.status === '1'?'danger':'success'" class="statstag-box">{{ getDictLabel(item.status, statusOptions) }}</el-tag>
             </div>
               <el-link
                 v-if="['3','4'].includes(item.status)"
                 class="order-number ml-80"
                 @click="handleLinkTo1688(item)"
                 type="primary">{{ item.orderNo1688 }}</el-link>
             <div  class="ml-80 table-toggle-btn" @click="handleToggleBtn(item, index)">
               {{ item.isToggleHeight?'收起':'展开' }}
               <div class="table-toggle-iconbox">
                 <i :class="item.isToggleHeight?'el-icon-caret-top':'el-icon-caret-bottom'"></i>
               </div>
             </div>
               <i class="el-icon-location-information adrebox-icon"
                  v-if="['3','4'].includes(item.status)"
                  :title="item.addr.address"></i>
             </div>
             <div class="trapezoid suppliertext-overflow"
                  :title="item.errorMsg"
                  v-if="item.errorMsg">{{ item.errorMsg }}</div>
             <div class="supplier-actions" v-if="['2'].includes(item.status)">
               <span class="stats">种类:{{ item.skuTypeCount }} 数量:{{ item.totalCount }}
                 <span style="color: #E42222;margin-left: 5px;">总计:<span>{{ item.totalAmount || 0}}</span>
                 </span>
               </span>
               <el-button type="primary" size="small" class="ml-15"
                          @click="handlePlaceAnOrder(item)">下单</el-button>
               <el-button type="success" size="small"
                          @click="handleClickPreview(item)">预览</el-button>
             </div>
             <div class="supplier-actions" v-if="['3','4'].includes(item.status)">
                <span class="stats">种类:{{ item.skuTypeCount }} 数量:{{ item.totalCount }}
                 <span style="color: #E42222;margin-left: 5px;">总计:<span>{{ item.totalAmount || 0}}</span>
                 </span>
               </span>
               <el-button type="warning" size="small"
                          v-if="['3'].includes(item.status)"
                          class="ml-15" @click="handleCancelOrder(item)">取消下单</el-button>
             </div>
             <div class="supplier-actions" v-if="['1'].includes(item.status)">
               <el-button type="warning" size="small"
                          v-if="item.groupNumber === '#NO_BUY'"
                          class="ml-15" @click="SurplusCargoDetection(item)">余货检测</el-button>
             </div>
           </div>
           <el-table :data="item.items" border class="supplier-table"
                     :ref="'tableRef' + index"
                     :header-cell-style="statusTableColorObj[item.status]"
                     :style="{height: item.isToggleHeight?'': '60px'}"
                     v-loading="item.loadingFlg"
                     >
             <el-table-column label="图" align="center" width="80">
               <template slot-scope="scope">
<!--                 <img :src="scope.row.imgSys" class="product-imgSys" v-if="scope.row.imgSys" />-->
                 <el-image v-if="scope.row.imgSys"
                           :src="scope.row.imgSys"
                           class="product-imgSys"
                           referrerPolicy="no-referrer"
                           :preview-src-list="[scope.row.imgSys]"></el-image>
               </template>
             </el-table-column>
             <el-table-column prop="sku" align="center" label="系统SKU" width="120" show-overflow-tooltip>
               <template slot-scope="scope">
                 <div v-if="scope.row.styleCode" >{{ scope.row.styleCode }}</div>
                 <div>{{ scope.row.sku }}</div>
                 </template>
             </el-table-column>
             <el-table-column prop="productNameSys" label="系统商品名称" align="center" width="180" ></el-table-column>
             <el-table-column prop="purchaseQty" label="采购数" width="100" align="center" show-overflow-tooltip>
               <template slot-scope="scope">
                 <span v-if="['3','4'].includes(item.status)">{{ scope.row.purchaseQty }}</span>
                 <editTableCell
                   v-if="!['3','4'].includes(item.status)"
                   :inputValue="scope.row.purchaseQty" @hdBlur="handleChBlur($event,scope.row, 'purchaseQty', item)"></editTableCell>
               </template>
             </el-table-column>
             <el-table-column prop="surplusQty" label="余货/起批量/1688下单数" width="180" align="center">
               <template slot-scope="scope">
                 <div>{{ scope.row.surplusQty || 0 }} / {{ scope.row.buyQtyLeast || 0 }} /
                   <editTableCell
                     style="display: inline-block;"
                     :readonly="['3','4'].includes(item.status)"
                     :inputValue="scope.row.buyQty" @hdBlur="handleChBlur1688($event,scope.row, 'buyQty', item)"></editTableCell>
                 </div>

                 </template>
             </el-table-column>
             <el-table-column prop="productFee" label="产品费单价" width="120" align="center">
               <template slot-scope="scope">
                 <span>{{ scope.row.productFee }}</span>
                 <span v-if="scope.row.currency" style="margin-left: 3px;">{{ scope.row.currency }}</span>
                 <p class="productfee-cnybox" v-if="scope.row.productFeeCny">{{ scope.row.productFeeCny }} CNY</p>
                 </template>
             </el-table-column>
             <el-table-column prop="profitRateCurrent" label="最新利润率" width="100" align="center"></el-table-column>
             <el-table-column prop="img1688" label="1688图" width="80" align="center">
               <template slot-scope="scope">
<!--                 <img :src="scope.row.img1688" class="product-imgSys" v-if="scope.row.img1688" />-->
                 <el-image v-if="scope.row.img1688"
                           :src="scope.row.img1688"
                           referrerpolicy="no-referrer"
                           class="product-imgSys" :preview-src-list="[scope.row.img1688]"></el-image>
               </template>
             </el-table-column>
             <el-table-column prop="productName1688" label="1688商品信息" align="center" width="240">
               <template slot-scope="scope">
                 <span v-if="['3', '4'].includes(item.status)">{{ scope.row.productName1688 }}</span>
                 <editTableCell :inputValue="scope.row.productName1688"
                                :isEditBout="scope.row.productName1688?false:true"
                                :placeholder="'请输入1688商品链接'"
                                v-if="['2', '1'].includes(item.status)"
                                @hdBlur="handleChBlur2($event,scope.row, 'productName1688')"></editTableCell>
                 <div  class="pdbox-tag pointer"
                       v-if="['2', '1'].includes(item.status)"
                       @click="handleClickMatch(scope.row, item)">配对</div>
               </template>
             </el-table-column>
             <el-table-column prop="skuAttr" label="属性" align="center" width="120">
               <template slot-scope="scope">
                 <div class="color-size" v-if="!scope.row.url1688">
                   {{ scope.row.skuAttr }}
                 </div>
                 <el-link
                   v-if="scope.row.url1688"
                   :href="scope.row.url1688"
                   target="_blank"
                   type="primary"> {{ scope.row.skuAttr }}</el-link>
                 </template>
             </el-table-column>
             <el-table-column prop="unitPrice" align="center" label="1688单价/利润率" width="150">
               <template slot-scope="scope">
                 <div>{{ scope.row.unitPrice }}</div>
                 <!-- 最新利润率和利润率 数字比对, 最新利润率 > 利润率 时下降  -->
                 <el-tag size="mini" :type="computedProfitRate(scope.row.profitRateCurrent, scope.row.unitProfitRate).color">
                   {{ computedProfitRate(scope.row.profitRateCurrent, scope.row.unitProfitRate).num }}%
                   <span v-if="computedProfitRate(scope.row.profitRateCurrent, scope.row.unitProfitRate).isTop">
                     <i :class="(computedProfitRate(scope.row.profitRateCurrent, scope.row.unitProfitRate).isTop === '1')?'el-icon-sort-up':'el-icon-sort-down'"></i>
                   </span>
                 </el-tag>
               </template>
             </el-table-column>
             <el-table-column prop="totalPrice" align="center" label="小计" width="80"></el-table-column>
             <el-table-column prop="rebateProduct" align="center" label="是否返佣商品" width="100">
               <template slot-scope="scope">
      <el-tag :type="scope.row.rebateProduct?'success':'danger'">{{ scope.row.rebateProduct?'是':'否' }}</el-tag>
               </template>
             </el-table-column>
             <el-table-column label="操作" align="center" width="120" fixed="right">
               <template slot-scope="scope">
                 <el-button type="text" size="small"
                            v-if="!['3','4'].includes(item.status)"
                            @click="refrashTableRows(scope.row, item)">更新分组</el-button>
                 <el-button type="text" size="small"
                            v-if="!['3', '4'].includes(item.status)"
                            @click="getMoreSource(scope.row, item)">更多货源</el-button>
                 <el-button type="text" size="small"
                            v-if="!['3', '4'].includes(item.status)"
                            @click="deletRows(scope.row)">删除</el-button>
               </template>
             </el-table-column>
           </el-table>
           <div class="table-footer">
             <el-row :gutter="0">
               <el-col :span="12" style="margin-bottom: 8px;">
                 <div class="footer-item">
                   <span class="label">1688留言：</span>
                   <el-input v-model="item.remark1688"
                             :disabled="['3','4'].includes(item.status)"
                             class="inpapendbox width60" placeholder="显示1688采购的留言" size="small"  >
<!--                     <template slot="append">-->
<!--                       <i class="el-icon-refresh"></i>-->
<!--                     </template>-->
                   </el-input>
                 </div>
               </el-col>
               <el-col :span="12" style="margin-bottom: 8px;">
                 <div class="footer-item">
                   <span class="label">1688订单：</span>
                   <el-select v-model="item.flowType" size="small"
                              :disabled="['3','4'].includes(item.status)"
                              class="width60">
                     <el-option v-for="(item2,index2) in orderIsOption" :key="index2"
                       :label="item2.dictLabel"
                       :value="item2.dictValue"></el-option>
                   </el-select>
                 </div>
               </el-col>

               <el-col :span="12" >
                 <div class="footer-item">
                   <span class="label">采购备注：</span>
                   <el-input v-model="item.remarkPurchase"
                             :disabled="['3','4'].includes(item.status)"
                             class="inpapendbox width60"
                             placeholder="仅在系统内的备注" size="small" >
<!--                     <template slot="append">-->
<!--                       <i class="el-icon-refresh"></i>-->
<!--                     </template>-->
                   </el-input>
                 </div>
               </el-col>
               <el-col :span="12">
                 <div class="footer-item">
                   <span class="label">1688红包
                     <el-tooltip class="item" effect="dark" content="请注意，使用红包后1688卖家无法改价，谈价的订单建议不要使用">
                 <i class="el-icon-question"></i>
                </el-tooltip>
                     ：</span>
                   <el-select v-model="item.useCoupon" size="small"
                              :disabled="['3','4'].includes(item.status)"
                              class="width60">
                     <el-option v-for="(item2,index2) in syRedbOption" :key="index2"
                                :label="item2.dictLabel" :value="item2.dictValue"></el-option>
                   </el-select>
                 </div>
               </el-col>
             </el-row>
           </div>
         </div>
       </div>
     </div>
    </div>

    <!-- 底部统计和操作区域 -->
    <div class="footer-summary" v-if="formData.supplier1ProductList && formData.supplier1ProductList.length > 0">
      <div class="summary-info">
        <span>种类：{{ formData. totalZl}}</span>
        <span class="ml-20">数量：{{ formData.totalNumber }}</span>
      </div>
      <div class="footer-actions">
        <el-button type="primary" :disabled="isExit" size="small" @click="submitOrder">1688一键下单</el-button>
        <el-button size="small" :disabled="isExit" @click="saveOrder">保存</el-button>
      </div>
    </div>
<!--    切换收获地址-->
    <addressSelectDialog
      :visible.sync="modelInfoByAddSelc.flag"
      :dataList="modelInfoByAddSelc.dataList"
      :account1688="modelInfoByAddSelc.account1688"
      :addressId="modelInfoByAddSelc.addressId"
      @confirm="handleAddressConfirm"
      @cancel="handleAddressCancel"
    ></addressSelectDialog>

    <!-- 1688匹配弹框 -->
    <match1688Dialog
      :show.sync="match1688DialogData.show"
      @refresh-list="getTableDataByMatch"
      :productSku="match1688DialogData.productSku"
      :url1688="match1688DialogData.url1688"
    ></match1688Dialog>

    <!-- 批量添加商品弹框 -->
    <BatchAddProductDialog
      :visible.sync="batchAddProductDialogVisible"
      :formData="formData"
      @confirm="handleBatchAddProductConfirm"
      @cancel="handleBatchAddProductCancel"
    ></BatchAddProductDialog>
   <!-- 更多货源-->
    <moreSourceDialog
      :show.sync="moreSourceDialogData.show"
      :productSku="moreSourceDialogData.productSku"
      @modelClose="handleMoreSourceDialog"
    ></moreSourceDialog>
    <!--下单提示弹框-->
    <OrderConfirmationDialog
      :visible.sync="OrderConfirmationDialogObj.show"
      :ids = "OrderConfirmationDialogObj.ids"
      :isByMores= "OrderConfirmationDialogObj.isByMores"
      @confirm="handleOrderConfirmation"
    ></OrderConfirmationDialog>

    <!-- 取消订单弹框 -->
    <CancelOrderDialog
      :visible.sync="cancelOrderDialogVisible"
      :order-info="currentCancelOrder"
      @confirm="handleCancelOrderConfirm"
      @cancel="handleCancelOrderCancel"
    ></CancelOrderDialog>
  </div>
</template>

<script>
import addressSelectDialog
  from "@/views/purchaseManage/placeOrderBy1688/components/AddressSelectDialog.vue";
import BatchAddProductDialog from "@/views/purchaseManage/placeOrderBy1688/components/BatchAddProductDialog.vue";
import CancelOrderDialog from "@/views/purchaseManage/placeOrderBy1688/components/CancelOrderDialog.vue";
import editTableCell from "@/components/PageComponents/editableCell.vue";
import moreSourceDialog
  from "@/views/purchaseManage/1688proMap/components/moreSourceDialog.vue";
import OrderConfirmationDialog
  from "@/views/purchaseManage/placeOrderBy1688/components/OrderConfirmationDialog.vue";
import {
  addUrl1688RelApi,
  matchAiApi,
  matchAiSync
} from "@/api/purchaseManage/1688proMap";
import {
  listMerchantApi
} from "@/api/pub/pubApi";
import {
  list1688Account
} from "@/api/system/user";
import {
  listAddr,
  syncPurchaseOrder,
  previewOrder,
  updateGroupSkuInfo,
  qtyInfoByIds,
  createOrder,
  cancelOrder,
  generateOrderCode,
  delRowItem,
  surplusNotify,
  surplusNotifyById,
  resetPurchaseQty,
  batchUpdateGroupSkuInfo,
  setCusByCodeId,
  saveAddr,
  setBuyQty,
  batchPreviewOrder,
  batchCreateOrder,
  reCalcBuyQty
} from "@/api/placeOrdApi/index.js";

import match1688Dialog
  from "@/views/purchaseManage/1688proMap/components/match1688Dialog.vue";

export default {
  name: "Placeorder1688",
  components:{
    addressSelectDialog,
    editTableCell,
    match1688Dialog,
    BatchAddProductDialog,
    CancelOrderDialog,
    moreSourceDialog,
    OrderConfirmationDialog,
  },
  data() {
    return {
      wsObj: null, // websocket对象
      tableRow:{}, // 配对表格行信息
      tableRowByParant:{}, // 最大层表格行
      match1688DialogData:{
        show: false,
        productId: '',
        url1688: '',
      }, // 1688匹配弹框
      moreSourceDialogData:{
        show: false,
        productSku: ''
      }, // 更多货源
      OrderConfirmationDialogObj:{
        show: false,
        ids: [],
        modalInfoObj: {},
        isByMores: false, // 是否是来自统一下单
        availableList: [], // 统一下单时的 数组存放
      }, // 更多货源

      loading: false,
      isExit: false,
      user: this.$store.state.user.userInfo, // 用户信息
      // tabs状态切换
      statusTabsObj:{
        activeStatus: '0',
        tabsList: []
      },
      // 收获地址弹框
      modelInfoByAddSelc:{
        flag: false,
        dataList: [],
        account1688: '',
        addressId: '', // 当前选中的地址ID
      },
      // 批量添加商品弹框
      batchAddProductDialogVisible: false,
      // 取消订单弹框
      cancelOrderDialogVisible: false,
      currentCancelOrder: '', // 当前要取消的订单信息
      // 表单验证规则
      formRules: {
        codeType: [
          { required: false, message: '请选择下单类型', trigger: 'change' }
        ],
        cusId: [
          { required: false, message: '请选择客户', trigger: 'change' }
        ],
        code: [
          { required: true, message: '请输入采购单号', trigger: 'blur' }
        ],
      },
      supplier1ProductListBase: [], // 备份数据
      // 表格数据
      formData: {
        addr:{
          fullName: '',
          mobilePhone: '',
          addressCodeText: '',
          address: '',
        }, // 地址信息
        // 表单数据
        codeType: '1',
        cusId: '',
        code: '', //1588498  1596226 1597884 1602809 1603114 1605982
        account1688: '',
        flowType: '1',
        useCoupon: false,
        shippingAddressObj: {}, // 地址对象
        autoFillAddress: true, // 拼接上客户代码
        useDefaultAddress: false, // 拼接采购单号
        useCompanyAddress: false, // 商品款式编号
        remark1688: '',
        remarkPurchase: '',
        totalZl: 0,
        totalNumber: 0,
        // 供应商留言和备注
        supplier2Message: '',
        supplier2Remark: '',
        supplier3Message: '',
        supplier3Remark: '',

        // 供应商1产品数据（蓝色主题）
        supplier1ProductList:[
        //   {
        //   isToggleHeight: true,
        //   "cusId": "",
        //   "companyName": "",
        //   "sellerOpenId": "",
        //   "wangUrl": "",
        //   "code": "",
        //   "codeType": 0,
        //   "status": '1',
        //   "remarkPurchase": "",
        //   "remark1688": "",
        //   "account1688": "", // 1688账号
        //   "groupNumber": "",
        //   "groupType": 0,
        //   "orderNo1688": "",
        //   "flowType": "1",
        //   "useCoupon": true,
        //   "couponCode": "",
        //   "skuTypeCount": 0,
        //   "totalCount": 0,
        //   "totalAmount": 0,
        //   items: [],
        // },
        ],
      },
      orderIsOption: [

      ], //1688订单来源option
      syRedbOption: [
        {dictLabel: '使用', dictValue: true},
        {dictLabel: '不使用', dictValue: false},
      ], // 红包使用字典
      statusOptions: [

      ], // 状态字典
      statusColorObj: {
        '1': 'orange-theme',
        '2': 'blue-theme',
        '3': 'green-theme',
        '4': 'green-theme',
      }, // 状态主题色
      statusTableColorObj: {
        '1': this.setTableHeaderColorBy3,
        '2': this.setTableHeaderColorBy1,
        '3': this.setTableHeaderColorBy2,
        '4': this.setTableHeaderColorBy2,
      }, // 状态表格表头颜色
      codeTypeOption: [
        {dictLabel: '采购单', dictValue: '1'},
        {dictLabel: '首饰工作室', dictValue: '2'},
        {dictLabel: '其他', dictValue: '3'},
      ], // 下单类型option
      merchantOptions: [], // 客户option
      account1688Options: [], // 1688账号option
    }
  },

  created() {
    this.supplier1ProductListBase = this.formData.supplier1ProductList;
    this.getBaseInfo();
    // 根据地址栏参数，查询下单信息 purchaseOrderNo
    let paramsByUrl = this.$route.query;
    if(paramsByUrl.purchaseOrderNo){
      this.formData.code = paramsByUrl.purchaseOrderNo;
      this.handleQueryInfoByCode(this.formData.code);
    }
  },
  activated() {
    // 根据地址栏参数，查询下单信息 purchaseOrderNo
    let paramsByUrl = this.$route.query;
    if(paramsByUrl.purchaseOrderNo){
      this.formData.code = paramsByUrl.purchaseOrderNo;
      this.handleQueryInfoByCode(this.formData.code);
    }
  },
  methods: {

    /**
     * 根据采购单号查询下单信息
     * isEvenByTouch:  有值时, 需要重新取获取和备份全部数据
     * isSurplus: 有值时, 需要检测余货
     * **/
    handleQueryInfoByCode(code, isEvenByTouch, isSurplus){
      if(!code) return;
      this.loading = true;
      syncPurchaseOrder({purchaseCode: code}).then(res=>{
        // 根据返回的数据，给表单赋值
        this.formData.remark1688 = '';
        this.formData.remarkPurchase = '';
        if(res.data.length > 0){
          this.formData.cusId = res.data[0].cusId;
          this.formData.cusCode = res.data[0].cusCode;
          if(res.data[0].cusId == 0){
            this.formData.cusId = '';
            this.formData.cusCode  = '';
          }
        }


        res.data.forEach(item=>{
          item.loadingFlg = false;
          item.status = item.status + '';
          // 只有状态为1 /2 时 再把下面的内容统一使用表单项
          if(['1','2'].includes(item.status)){
            item.useCoupon = item.useCoupon?item.useCoupon:this.formData.useCoupon; //统一是否用红包
            item.flowType = item.flowType?item.flowType:this.formData.flowType; //统一使用最优下单渠道
            item.addr = item.addr?item.addr:JSON.parse(JSON.stringify(this.formData.addr));
          }
          if(['3','4'].includes(item.status)){
            item.flowType = item.flow;
            if(!item.addr){
              item.addr = JSON.parse(JSON.stringify(this.formData.addr));
            }
          }
          item.isToggleHeight = true;
          if(item.groupNumber === '#NO_URL'){
            item.companyName = '以下商品需与1688商品进行配对，否则无法下单';
          }
          if(item.groupNumber === '#NO_BUY'){
            item.companyName = '以下商品使用余货仓库存，无需1688下单';
          }
        })
        // 设置头部的地址勾选和地址填充
        if(res.data.length > 0){
          let firstItem = res.data[0];
          if(firstItem.selectedConcat && firstItem.selectedConcat.length > 0){
            this.formData.autoFillAddress = firstItem.selectedConcat[0];
            this.formData.useDefaultAddress = firstItem.selectedConcat[1];
            this.formData.useCompanyAddress = firstItem.selectedConcat[2];
          }
          if(firstItem.addr){
            this.formData.addr = firstItem.addr;
          }
        }


        this.loading = false;
        this.formData.supplier1ProductList = res.data;


        // 检查列表中每项的 items 中是否存在币种字段缺失缺少,只要有一项缺少,停止当前所有循环去调用设置币种接口
        this.handleSetCusByCodeId()

        // 每次点击 查询获取 都需要备份
        if(isEvenByTouch){
          this.statusTabsObj.activeStatus = '0';
          this.supplier1ProductListBase = res.data;
        }

        // 余货检测通知 触发条件: 没有NO_URL(未匹配) 且 所有分组为已下单, 要过滤出 no_buy
        if(isSurplus){
          this.handleCheckSurplus();
        }

        let _this = this;
        this.getPlaceOrderInfo();
        let t = setTimeout(()=>{
          clearTimeout(t);
          res.data.forEach((items, indexs)=>{
            _this.$refs['tableRef'+ indexs][0].doLayout();
          })
        }, 2000)
      }).catch(err=>{
        this.loading = false;
      })
    },
    /**
     * 设置主题表头颜色 下单中: 蓝色  已下单 绿色  未下单 橙色
     * **/
    setTableHeaderColorBy1({row, column, rowIndex, columnIndex}) {
      return {
        backgroundColor: '#E2F1FF'
      }
    },
    setTableHeaderColorBy2({row, column, rowIndex, columnIndex}) {
      return {
        backgroundColor: '#E9FDF0'
      }
    },
    setTableHeaderColorBy3({row, column, rowIndex, columnIndex}) {
      return {
        backgroundColor: '#FFF5E2'
      }
    },
    setTableHeaderColorBy4({row, column, rowIndex, columnIndex}) {
      return {
        backgroundColor: '#FFF5E2'
      }
    },

    /**
     * 计算当前明细行商品的利润的升降
     * **/
    computedProfitRate(newNum, num){
      if(!num){
        num = 0;
      }
      if(!newNum){
        newNum = 0;
      }
      if(Number(newNum) === 0 && Number(num) === 0){
        return {num: 0, color: '', isTop: ''}
      }
      //  最新利润率和利润率 数字比对, 最新利润率 > 利润率 时下降
      let color = Number(newNum) > Number(num) ? 'danger' : 'success';
      let isTop = Number(newNum) > Number(num) ? '0' : '1';
      return {num: Number(num), color: color, isTop: isTop}
    },
/**
 * 下单类型切换
 * **/
   async handelChangeCodeType(val){
   this.formData.code = '';
    if(val !== '1'){
      if(!this.formData.cusId){
        this.$message.warning('请选择客户');
        // this.formData.codeType = '1';
        return
      }
      if(this.merchantOptions.length === 0){
        this.$message.warning('暂无客户数据');
        // this.formData.codeType = '1';
        return;
      }
      let params = {
        cusCode: this.merchantOptions.find(item => item.id === this.formData.cusId).cusCode,
        codeType: val
      };
      await generateOrderCode(params).then(res=>{
        this.formData.code = res.data;
      })
    }
   },
    /**
     * 验证表单
     * @returns {Promise<boolean>} 验证结果
     */
    validateForm() {
      return new Promise((resolve) => {
        this.$refs.orderForm.validate((valid) => {
          resolve(valid);
        });
      });
    },

    /**
     * 重置表单
     */
    resetForm() {
      this.$refs.orderForm.resetFields();
    },

    /**
     * 更新产品设置
     * @param {Object} product - 产品信息
     */
    getMoreSource(product, prantItems) {
      this.moreSourceDialogData.show = true;
      this.moreSourceDialogData.productSku = product.sku;
      this.tableRow = product;
      this.tableRowByParant = prantItems;
    },

    /**
     * 提交1688订单
     */
    async submitOrder() {
      // 筛出 状态是 下单中的 数据
      let arr = this.formData.supplier1ProductList.filter(item => item.status === '2');
      this.OrderConfirmationDialogObj.isByMores = false;
      this.OrderConfirmationDialogObj.availableList = [];
      if(arr.length === 0){
        this.$message.warning('暂无可用订单')
        return
      }
      if(!this.formData.account1688){
        this.$message.warning('1688下单地址不可为空');
        return
      }
      if(!this.formData.addr || (this.formData.addr && Object.getOwnPropertyNames(this.formData.addr).length === 0) || (this.formData.addr && !this.formData.addr.address)){
        this.$message.warning(`请先选择地址`);
        return
      }

      let _this = this;
      // _this.loading = true;
      let arrNew = await this.handleClickPreviewByAll(arr);
      // _this.loading = false;
      if(!arrNew)return;
      arrNew = arrNew.filter(itu=>{
        return !itu.isPreviCompError;
      });
      this.OrderConfirmationDialogObj.show = true;
      this.OrderConfirmationDialogObj.ids = arrNew.map(item => item.id);
      this.OrderConfirmationDialogObj.isByMores = true;
      this.OrderConfirmationDialogObj.availableList = arrNew;

    },
    /**
     * 1688预览 统一预览 handleClickPreviewByAllOld 先不用
     * **/
    async handleClickPreviewByAllOld(arr) {
      if (arr.length === 0) return false;
      if(!this.formData.account1688){
        this.$message.warning('请选择1688账号');
        return false;
      }
      //#NO_BUY 和#NO_URL 不能预览，正常分组里面如果有item的 specId 或offerId为空的不能预览
      for(let i = 0; i < arr.length; i++){
        let objs = arr[i];
        objs.isExit = false;
        if(objs.items.length > 0){
          objs.items.forEach(item=>{
            if(!item.specId || !item.offerId){
              objs.isExit = true;
            }
          })
        }
        if(objs.groupNumber === '#NO_URL' || objs.groupNumber === '#NO_BUY'){
          objs.isExit = true;
        }
      }
      arr = arr.filter(item => !item.isExit);

      for (let i = 0; i < arr.length; i++) {
        const prantItems = arr[i];
        try {
          let params = {...prantItems};
          params.account = this.formData.account1688; // 1688账号
          params.productInfos = prantItems.items; // 产品信息
          params.addr = JSON.parse(JSON.stringify(this.formData.addr)); //  地址
          //自动检查并处理地址拼接问题
          let pjStr = this.handleResetAddress(params);
          params.addr.address = this.formData.addr.address + (prantItems.pjStr?prantItems.pjStr: pjStr);
          // return
          const res = await previewOrder(params);

          if (res.data && res.data.length > 0) {
            res.data.forEach(item => {
              item.flowType = item.flow;
              this.formData.supplier1ProductList.forEach((e, index) => {
                if (e.id === item.id) {
                  item.status = item.status + '';
                  Object.assign(this.formData.supplier1ProductList[index], item);
                }
              });
            });
          }
        } catch (err) {
          // 遇到错误立即停止，只提示一次
          this.$message.warning(`组号: ${prantItems.groupNumber}: ${prantItems.companyName}, 预览失败，已终止后续请求`);
          return false;
        }
      }

      return true;
    },
    async handleClickPreviewByAll(arr) {
      if (arr.length === 0) return false;
      if(!this.formData.account1688){
        this.$message.warning('请选择1688账号');
        return false;
      }
      //#NO_BUY 和#NO_URL 不能预览，正常分组里面如果有item的 specId 或offerId为空的不能预览
      for(let i = 0; i < arr.length; i++){
        let objs = arr[i];
        objs.isExit = false;
        if(objs.items.length > 0){
          objs.items.forEach(item=>{
            if(!item.specId || !item.offerId){
              objs.isExit = true;
            }
          })
        }
        if(objs.groupNumber === '#NO_URL' || objs.groupNumber === '#NO_BUY'){
          objs.isExit = true;
        }
      }
      arr = arr.filter(item => !item.isExit);

      let arrsList = [];
      for (let i = 0; i < arr.length; i++) {
        let prantItems = arr[i];
        prantItems.account = this.formData.account1688; // 1688账号
        prantItems.productInfos = prantItems.items; // 产品信息
        prantItems.addr = JSON.parse(JSON.stringify(this.formData.addr)); //  地址
        //自动检查并处理地址拼接问题
        let pjStr = this.handleResetAddress(prantItems);
        prantItems.addr.address = this.formData.addr.address + (prantItems.pjStr?prantItems.pjStr: pjStr);
        arrsList.push(prantItems)
      }
      this.loading = true;
      await batchPreviewOrder(arrsList).then(res=>{
        this.loading = false;
        if(res.data.length === 0){
          this.handleQueryInfoByCode(this.formData.code);
        }else{
         for(let i = 0; i < res.data.length; i++){
           let ob1 = res.data[i];
           for(let j = 0; j < arr.length; j++){
             let ob2 = arr[j];
             if(ob1.id === ob2.id) {
               arr[j].isPreviCompError = true;
               arr[j].errorMsg = ob1.msg;
             }
           }
         }
        }
      }).catch(err=>{
        arr = null;
        this.loading = false;
      })
      return  arr;
    },
    /**
     * 统一下单
     * **/
     handlePlaceAnOrderByAll(parantItem){
       let _this = this;
       return new Promise((resolve, reject)=>{
         if(!_this.formData.account1688){
           _this.$message.warning('请选择1688账号');
           reject(false)
           return;
         }
         let params = {
           ...parantItem
         };
         params.account = _this.formData.account1688; // 1688账号
         params.productInfos = parantItem.items; // 产品信息
         params.addr = JSON.parse(JSON.stringify(_this.formData.addr)); //  地址
         //自动检查并处理地址拼接问题
         let pjStr = this.handleResetAddress(params);
         params.addr.address = this.formData.addr.address + (parantItem.pjStr?parantItem.pjStr: pjStr);
         createOrder(params).then(res=>{
           resolve(true)
         }).catch(err=>{
           this.loading = false;
           reject(false)
         })
       })


    },
    /**
     * 保存订单草稿
     */
    async saveOrder() {
      if(!this.formData.supplier1ProductList.length === 0){
        return this.$message.warning('暂无可用订单');
      }
      let params = [];
      params = [...this.formData.supplier1ProductList];
      params.forEach(item=>{
        item.selectedConcat = [this.formData.autoFillAddress, this.formData.useDefaultAddress, this.formData.useCompanyAddress];
        item.addr = this.formData.addr;
      })
      saveAddr(params).then(res=>{
        this.$message.success('保存成功');
      })

    },

    /**
     * 打开地址选择弹框
     */
    handleClickChangeAddr() {
      if(!this.formData.account1688){
        this.$message.warning('请先选择1688账号');
        return
      }
      this.modelInfoByAddSelc.flag = true;
    },

    /**
     * 地址选择确认
     * @param {Object} addressInfo - 选中的地址信息
     */
    handleAddressConfirm(addressInfo) {
      this.modelInfoByAddSelc.addressId = addressInfo.addressId;
      this.formData.shippingAddressObj = addressInfo;
      this.formData.addr = addressInfo;
      // 同步修改下单中的地址
      this.formData.supplier1ProductList.forEach((item, index) => {
        let obj = null;
        if(item.items.length > 0){
          obj = item.items[0]
        }
        let strSku = '';
        let strSkuList = [];
        // 获取第二个开始的sku 只取k后面的部分
        item.items.forEach((ite, index)=>{
          // if(index > 0){
            let rest = ite.styleCode.match(/[A-Za-z]\d+$/i);
            if(rest){
              strSkuList.push(rest[0]);
            }

          // }
        })
        if(strSkuList.length > 0){
          // 去重
          strSku = [...new Set(strSkuList)].join('');
        }

        let pjStr = `${this.formData.autoFillAddress?(this.formData.cusCode?'-' + this.formData.cusCode:''): ''}` + `${this.formData.useDefaultAddress?(this.formData.code?'-' + this.formData.code:''): ''}` + `${this.formData.useCompanyAddress?(obj?'-'+ item.cusCode + strSku:''): ''}`;
        this.formData.supplier1ProductList[index].pjStr = pjStr;
      })
      this.handleRetToItem(addressInfo, 'shippingAddressObj');
      this.$message.success('地址更新成功！');

      // 批量调用预览
      // let arr = this.formData.supplier1ProductList.filter(item => item.status === '2');
      // this.handleClickPreviewByAll(arr);
    },

    /**
     * 地址选择取消
     */
    handleAddressCancel() {
      console.log('取消地址选择');
    },


    /**
     * 表格数量修改
     * **/
    handleChBlur(val,item, keys, parentItem){
      if(keys === 'purchaseQty'){
        // 采购数 必须是大于等于0 的整数
        if(val < 0){
          item[keys] = 0;
          return
        }
      }
      item[keys] = val;
      // 采购数量编辑修改
      this.loading = true;
      resetPurchaseQty({
        id: item.id,
        purchaseQty: val
      }).then(res=> {
        this.loading = false;
        // this.handleQueryInfoByCode(this.formData.code)
        // 调用单一更新分组
        if(parentItem){
          this.refrashTableRows(item, parentItem)
        }

      }).catch(err=>{
        this.loading = false;
      })

    },
    /**
     * 1688下单数修改
     * **/
    handleChBlur1688(val,item, keys, parentItem){
      // 采购数 必须是大于等于0 的整数
      if(val < 0 || !val){
        item[keys] = 0;
        return
      }
      item[keys] = val;
      // this.$set(item, 'loadingFlg', true);
      setBuyQty( item.id,val).then(res=>{
        // this.$set(item, 'loadingFlg', false);
        this.handleQueryInfoByCode(this.formData.code);
        // 调用单一更新分组
        // if(parentItem){
        //   this.refrashTableRows(item, parentItem)
        // }
      }).catch(err=>{
        // this.$set(item, 'loadingFlg', false);
        this.loading = false;
      })
    },

    /**
     * 配对匹配修改
     * **/
    handleChBlur2(val,item, keys){
      if(!val)return;
      item.url1688 = val;
      const params = {
        url1688: val,
        productSku: item.sku,
      };
      addUrl1688RelApi(params).then(res=>{
        this.$message.success('修改成功');
      })
    },
    /**
     * 1688订单下单方式
     * **/
    handleOrderPlaceType1688Change(val){
      this.formData.supplier1ProductList.forEach((item)=>{
        if(!['3','4'].includes(item.status)){
          item.flowType = val;
        }
      })
      // 批量调用预览
      // let arr = this.formData.supplier1ProductList.filter(item => item.status === '2');
      // this.handleClickPreviewByAll(arr);
    },

    /**
     * 表格的展开和收缩
     * **/
    handleToggleBtn(item, index){
      item.isToggleHeight = !item.isToggleHeight;
      this.$refs['tableRef'+ index][0].doLayout();
    },

    /**
     * 表单字段赋值到数组中
     * **/
    handleRetToItem(info, type){
      if(info){
        this.formData.supplier1ProductList.forEach((item)=>{
          if(!['3','4'].includes(item.status)){
            item[type] = info;
          }

        })
      }
    },

    /**
     * 1688账号change获取收获地址列表
     * **/
    getShdzByAccount1688(val){
      if(!val) {
        Object.keys(this.formData.addr).forEach(e=>{
          this.formData.addr[e] = '';
        })
        return
      }
      this.modelInfoByAddSelc.account1688 = val;
      this.formData.addr = {};
      listAddr({account: val}).then(res=>{
        if(res.data && res.data.length > 0){
          res.data.forEach(item=>{
            // if(!item.phone){
            //   item.phone = item.mobilePhone;
            // }
            item.mobile = item.mobilePhone;
            item.addressBase = item.address;
          })
        }
        this.modelInfoByAddSelc.dataList = res.data;
        return
        // 默认第一个
        if(res.data.length >0){
          let objs = res.data[0];
          this.formData.shippingAddressObj = objs;
          this.formData.addr = objs;

          this.formData.supplier1ProductList.forEach((item, index) => {
            let obj = null;
            if(item.items.length > 0){
              obj = item.items[0]
            }
            let pjStr = `${this.formData.autoFillAddress?(this.formData.cusCode?'-' + this.formData.cusCode:''): ''}` + `${this.formData.useDefaultAddress?(this.formData.code?'-' + this.formData.code:''): ''}` + `${this.formData.useCompanyAddress?(obj?'-' + obj.styleCode:''): ''}`;
            this.formData.supplier1ProductList[index].pjStr = pjStr;
            this.formData.supplier1ProductList[index].addr = JSON.parse(JSON.stringify(objs));
          })

        }


      })
    },
    /**
     * 客户change 获取cusCode
     * **/
    handleSetCusInfo(val){
      if(!val) return;
      this.merchantOptions.forEach(item=>{
        if(item.id === val){
          this.formData.cusCode = item.cusCode;
        }
      })
      if(!this.formData.cusCode ||  !this.formData.code)return;
      this.handleSetCusByCodeId()
    },

    /**
     * 1688配对
     * **/
    handleClickMatch(rowData, parantData){
      this.tableRow = rowData;
      this.tableRowByParant = parantData;
      this.match1688DialogData.url1688 = rowData.url1688;
      this.match1688DialogData.productSku = rowData.sku;
      this.match1688DialogData.show = true;
    },
    /**
     * 表格单行点击 更新分组
     * **/
    async refrashTableRows(skuItem, parentItem){
      if(parentItem){
        this.tableRowByParant = parentItem;
      }

      // 更新sku的分组信息
      if(skuItem){
        this.tableRow = skuItem;
      }
      let params = {
        id: skuItem.id
      };
      if(!params.id){
        this.$message.error('请选择配对表格行！');
        return
      }
      // this.formData.supplier1ProductList.forEach((item, index)=>{
      //   if(item.id === this.tableRowByParant.id){
      //     console.log(item, this.tableRowByParant, this.tableRow);
      //     this.formData.supplier1ProductList[index].items = item.items.filter((e)=>{
      //       return e.id !== this.tableRow.id;
      //     })
      //   }
      // })
      // return
      parentItem.loadingFlg = true;
     await updateGroupSkuInfo(params).then(async res=>{
        let _this = this;
       parentItem.loadingFlg = false;
        // this.$message.success('更新sku的分组信息成功！');
        if(res.data.length === 0){
          return
        }
        res.data.forEach(e=>{
          e.isToggleHeight = true;
          e.status = e.status + '';
        })
       const result = res.data;
       console.log('单一预览2222', result, this.tableRowByParant)
        let parentDataObj = parentItem;
       // (单个分组更新(外层ID 可能会变 也可能不会变, items中ID 不会变), 批量更新ID 会变)
       if(result[0].id === this.tableRowByParant.id){
         console.log('id相同');
         this.formData.supplier1ProductList.forEach((obj1, index1)=>{
           result.forEach((obj2, index2)=>{
             if(obj1.id === obj2.id){
               obj2.items.forEach((item, index)=>{
                 obj1.items.forEach((item2, index2)=>{
                   if(item.id === item2.id){
                     item.addr = this.formData.addr;
                     // this.formData.supplier1ProductList[index1].items[index2] = item;
                     this.$set(this.formData.supplier1ProductList[index1].items, index2, item);
                   }
                 })
               })
             }
           })
         })
       }else {
         // 原先ID 下的items 中清除 此条子集 ID, 同时当前result 直接放入  this.formData.supplier1ProductList, 预览对象改为新的
         console.log('id不同0', this.formData.supplier1ProductList, this.tableRowByParant, result[0].items[0].id);
         this.formData.supplier1ProductList.forEach((item, index)=>{
           if(item.id === this.tableRowByParant.id){
             this.formData.supplier1ProductList[index].items = item.items.filter(e=>{
               return e.id !== result[0].items[0].id
             })
             if(this.formData.supplier1ProductList[index].items.length === 0){
               this.formData.supplier1ProductList[index].isEmpty = true;
             }
           }
         })

         this.formData.supplier1ProductList = this.formData.supplier1ProductList.filter(e=>{
           return !e.isEmpty;
         })
         // push 前检查再循环检查ID 是否有存在的, 存在的push 到其items 中
         let isflags = false;
         this.formData.supplier1ProductList.forEach((e, index)=> {
           if (e.id === result[0].id) {
             isflags = true;
             this.formData.supplier1ProductList[index].items.push(...result[0].items);
             this.formData.supplier1ProductList[index].isEmpty = false;
           }
         })
           if(!isflags){
             this.formData.supplier1ProductList.push(result[0]);
           }

         parentDataObj = this.formData.supplier1ProductList.find(e=>{
           return e.id === result[0].id
         });

       }

       this.resetTableElByRef();
        // 调用预览(单一)
       console.log('调用预览(单一)', parentDataObj);
       if(parentDataObj){
         if(parentDataObj.groupNumber === '#NO_URL' || parentDataObj.groupNumber === '#NO_BUY'){
          return
         }
         let isExit = false;
         if(parentDataObj.items.length > 0){
           for(let i = 0; i < parentDataObj.items.length; i++){
             let item = parentDataObj.items[i];
             if(!item.specId || !item.offerId){
               isExit = true;
               return
             }
           }
         }
         if(isExit){
           return
         }
         if(!this.formData.account1688){
           this.$message.error('请先选择1688账号');
           return
         }

         this.$set(this.formData.supplier1ProductList.find(e=>e.id === parentDataObj.id), 'loadingFlg', true);
         let params = {...parentDataObj};
         params.account = this.formData.account1688; // 1688账号
         params.productInfos = parentDataObj.items; // 产品信息
         params.addr = JSON.parse(JSON.stringify(this.formData.addr)); // 地址信息
         //自动检查并处理地址拼接问题
         let pjStr = this.handleResetAddress(params);
         params.addr.address = this.formData.addr.address + (parentDataObj.pjStr?parentDataObj.pjStr: pjStr);
        previewOrder(params).then(res=>{
          this.$set(this.formData.supplier1ProductList.find(e=>e.id === parentDataObj.id), 'loadingFlg', false);
           if(res.data && res.data.length > 0){
             res.data.forEach(item=>{
               item.flowType = item.flow;
               item.isToggleHeight = true;
               this.formData.supplier1ProductList.forEach((e, index)=>{
                 if(e.id === item.id){
                   item.status = item.status + '';
                   Object.assign(this.formData.supplier1ProductList[index], item);
                 }
               })
             })
           }
          this.getPlaceOrderInfo();
          this.$message.success('更新sku的分组信息成功！');
          this.resetTableElByRef()
         }).catch(err=>{
          this.$set(this.formData.supplier1ProductList.find(e=>e.id === parentDataObj.id), 'loadingFlg', false);
          let t = setTimeout(()=>{
            clearTimeout(t);
            res.data.forEach((items, indexs)=>{
              _this.$refs['tableRef'+ indexs][0].doLayout();
            })
          }, 2000)
         })
       }else {
         this.getPlaceOrderInfo();
       }

      }).catch(err=>{
       parentItem.loadingFlg = false;
     })
    },

    /**
     * 1688配对回调 处理
     * **/
    getTableDataByMatch(modObj){
     // this.handleQueryInfoByCode(this.formData.code);
      // 调用更新分组
      this.refrashTableRows(this.tableRow, this.tableRowByParant);
    },

     /**
      * 1688预览 - 单一
      * **/
    async handleClickPreview(prantItems){
      if(!this.formData.account1688){
        this.$message.error('请先选择1688账号');
        return false
      }
       if(prantItems.items.length === 0){
         return false
       }
       if(!this.formData.addr || (this.formData.addr && Object.getOwnPropertyNames(this.formData.addr).length === 0) || (this.formData.addr && !this.formData.addr.address)){
         this.$message.warning(`请先选择地址`);
         return false
       }
      // 循环检查prantItems 的items 中是否存在spceId 或者 offerId 为空, 直接返回false
       let isExit = true;
       let skuItems = null;
      try {
        prantItems.items.forEach((itemJk)=>{
          if(!itemJk.specId || !itemJk.offerId){
            skuItems = itemJk;
            throw new Error(false);
          }
        })
      }
      catch (e) {
        isExit = false;
      }
      if(!isExit){
        this.$message.warning(`组号: ${prantItems.groupNumber}: ${prantItems.companyName},SKU: ${skuItems.sku} 预览失败,1688商品未映射`);
        return false
      }
       prantItems.loadingFlg = true;
      let params = {...prantItems};
       params.account = this.formData.account1688; // 1688账号
       params.productInfos = prantItems.items; // 产品信
       params.addr = JSON.parse(JSON.stringify(this.formData.addr));
       //自动检查并处理地址拼接问题
       let pjStr = this.handleResetAddress(params);
       params.addr.address = this.formData.addr.address + (prantItems.pjStr?prantItems.pjStr: pjStr);
       let isPreviewComp = true;
     await previewOrder(params).then(res=>{
        prantItems.loadingFlg = false;
         if(res.data && res.data.length > 0){
           res.data.forEach(item=>{
             item.flowType = item.flow;
             this.formData.supplier1ProductList.forEach((e, index)=>{
               if(e.id === item.id){
                 item.status = item.status + '';
                 Object.assign(this.formData.supplier1ProductList[index], item);
               }
             })
           })
         }
       isPreviewComp = true;
      }).catch(err=>{
        prantItems.loadingFlg = false;
       isPreviewComp = false;
      })
       return isPreviewComp;
    },
    /**
     * 统一设置是否需要红包
     * **/
    handleSyncSetCoupon(flag){
      this.formData.supplier1ProductList.forEach(item=>{
        if(!['3','4'].includes(item.status)){
          item.useCoupon = flag;
        }
      })

      // 批量调用预览
      // let arr = this.formData.supplier1ProductList.filter(item => item.status === '2');
      // this.handleClickPreviewByAll(arr);
    },

    /**
     * 获取基础信息
     * **/
    getBaseInfo() {
      // 获取客户列表
      listMerchantApi().then(res => {
        this.merchantOptions = res.data;
      });
      // 获取1688账号列表
      list1688Account(this.user.userId).then(res=>{
        this.account1688Options = res.data || [];
        if(res.data.length > 0){
          // 默认第一项
          this.formData.account1688 = res.data[0].purchaseAccount;
          this.getShdzByAccount1688(res.data[0].purchaseAccount)
        }
      })

      //1688订单下拉
      this.getDicts('orderly_option_1688').then(res=>{
        this.orderIsOption = res.data || [];
      })
      // 订单状态
      this.getDicts('status_options_1688').then(res=>{
        this.statusOptions = res.data || [];
        this.statusTabsObj.tabsList = res.data || [];
        this.statusTabsObj.tabsList.unshift({dictValue: '0', dictLabel: '全部'})
      })

    },

    /**
     * 打开批量添加商品弹框
     */
    async handleOpenBatchAddDialog() {
      // 添加商品前判断当前下单类型是 采购单 还是首饰工作室或者其他
      // 采购单 正常调用; 其余需要先调用 handelChangeCodeType 生成采购单号再调用
      if(this.formData.codeType === '1'){
        let keysObj = {
          code: this.formData.code, // code单据号
          codeType: this.formData.codeType, //单据号类型 1：采购单号 2.珠宝工作室 3.其他
          cusId: this.formData.cusId, //客户id
        };
        // 判断keysObj 是否有值
        if (!Object.values(keysObj).every(item => item)) {
          this.$message.warning('请先填写采购单号、下单类型、客户信息');
          return
        }
        this.merchantOptions.forEach(item=>{
          if(item.id === this.formData.cusId){
            this.formData.cusCode = item.cusCode;
          }
        })
        this.batchAddProductDialogVisible = true;
      }else{
        if(!this.formData.code){
           await this.handelChangeCodeType(this.formData.codeType);
        }
        let keysObj = {
          code: this.formData.code, // code单据号
          codeType: this.formData.codeType, //单据号类型 1：采购单号 2.珠宝工作室 3.其他
          cusId: this.formData.cusId, //客户id
        };
        // 判断keysObj 是否有值
        if (!Object.values(keysObj).every(item => item)) {
          this.$message.warning('请先填写采购单号、下单类型、客户信息');
          return
        }
        this.merchantOptions.forEach(item=>{
          if(item.id === this.formData.cusId){
            this.formData.cusCode = item.cusCode;
            this.$refs['orderForm'].validateField('code')
          }
        })
        this.batchAddProductDialogVisible = true;
      }
    },

    /**
     * 批量添加商品确认
     * @param {Array} skuList - SKU列表
     */
    handleBatchAddProductConfirm(skuList) {
     this.batchAddProductDialogVisible = false;
     this.handleQueryInfoByCode(this.formData.code);
    },

    /**
     * 批量添加商品取消
     */
    handleBatchAddProductCancel() {
      this.batchAddProductDialogVisible = false;
    },
    /**
     * 获取下单数量信息 下单中 / 已下单
     * */
     getPlaceOrderInfo(){
      this.formData.totalZl = '0';
      this.formData.totalNumber = '0';
      let ids2 = [];
      this.formData.supplier1ProductList.forEach(item=>{
        if(['2', '3','4'].includes(item.status)){
          ids2.push(item.id)
        }
      })
      if(ids2.length === 0)return
      qtyInfoByIds(ids2).then(res=>{
        if(res.data.length > 0){
          res.data.forEach(item=> {
            this.formData.supplier1ProductList.forEach((e, index) => {
              if (item.id === e.id) {
                this.formData.supplier1ProductList[index].skuTypeCount = item.qtyInfo.skuTypeQty;
                this.formData.supplier1ProductList[index].totalCount = item.qtyInfo.totalCount;
              }
            })
          })
          /** 计算总计的种类和数量 **/
          let totalObj = res.data.reduce((pre, cur) => {
            pre.skuTypeCount += cur.qtyInfo.skuTypeQty;
            pre.totalCount += cur.qtyInfo.totalCount;
            return pre;
          }, { skuTypeCount: 0, totalCount: 0 });
          this.formData.totalZl = totalObj.skuTypeCount;
          this.formData.totalNumber = totalObj.totalCount;
        }
      })
    },
    /**
     * AI 自动配对
     * */
    handleClickMatchByAI(){
      if(this.formData.supplier1ProductList.length === 0){
        this.$message.warning('请先添加商品');
        return
      }
     // items 中 没有 specId  和 offerId 只要其中一个不满足 就需要去配对
      let params = {skuList: []};
      //matchAiSync
      this.formData.supplier1ProductList.forEach(item=>{
         item.items.forEach((e,i)=>{
           if(!e.specId || !e.offerId){
             params.skuList.push(e.sku)
           }
         })
      })
      if(params.skuList.length === 0){
        this.$message.warning('所有商品都已匹配完成');
      }else {
        this.loading = true;
        matchAiSync(params).then(res=>{
          this.$message.success('AI自动匹配任务完成');
          this.loading = false;
          this.reFrashOrder();
        }).catch(err=>{
          this.loading = false;
        })
      }
    },
    /**
     * 分组下单
     * **/
   async handlePlaceAnOrder(parantItem){
       // 1688 账号不可为空
      if(!this.formData.account1688){
        this.$message.warning('请选择1688账号');
        return
      }
      // 下单前需要预览
      let isPreviewItem = true;
      isPreviewItem =  await this.handleClickPreview(parantItem);
      if(!isPreviewItem)return;
      this.OrderConfirmationDialogObj.show = true;
      this.OrderConfirmationDialogObj.ids = [parantItem.id];
      this.OrderConfirmationDialogObj.isByMores = false;
      this.OrderConfirmationDialogObj.modalInfoObj = parantItem;
      this.OrderConfirmationDialogObj.modalInfoObj.productInfos = parantItem.items;
     this.OrderConfirmationDialogObj.modalInfoObj.account = this.formData.account1688; // 1688账号
     this.OrderConfirmationDialogObj.modalInfoObj.addr = this.formData.shippingAddressObj; // 地址对象
    },
   /**
    * 打开取消订单弹框
    * @param {Object} parantItem - 订单信息
    */
    handleCancelOrder(parantItem){
      this.currentCancelOrder = parantItem.id;
      this.cancelOrderDialogVisible = true;
    },

    /**
     * 取消订单确认
     * @param {Object} cancelData - 取消数据（包含取消原因和备注）
     */
    handleCancelOrderConfirm(cancelData) {
      if(!cancelData.id){
        cancelData.id = this.currentCancelOrder;
      }
      if(!cancelData.id){
        return this.$message.warning('请先选择取消的订单')
      }
      cancelOrder(cancelData).then(res=>{
        this.$message.success('订单取消成功');
        // 刷新订单列表
        this.currentCancelOrder = '';
        this.cancelOrderDialogVisible = false;
        this.handleQueryInfoByCode(this.formData.code);

      }).catch(err=>{
        this.cancelOrderDialogVisible = false;
      })

    },

    /**
     * 取消订单弹框关闭
     */
    handleCancelOrderCancel() {
      this.currentCancelOrder = '';
      console.log('取消订单操作已取消');
      this.cancelOrderDialogVisible = false;
    },

   /**
    * 下单确认完成
    * **/
   async handleOrderConfirmation(isByMores){
      if(!isByMores){
        this.loading = true;
        //自动检查并处理地址拼接问题
        let parentItem = this.OrderConfirmationDialogObj.modalInfoObj;
        let pjStr = this.handleResetAddress(parentItem);
        this.OrderConfirmationDialogObj.modalInfoObj.addr = JSON.parse(JSON.stringify(this.formData.addr));
        this.OrderConfirmationDialogObj.modalInfoObj.addr.address = this.formData.addr.address + (parentItem.pjStr?parentItem.pjStr: pjStr);
        createOrder(this.OrderConfirmationDialogObj.modalInfoObj).then(res=>{
          this.loading = false;
          this.OrderConfirmationDialogObj.show = false;
          this.OrderConfirmationDialogObj.ids = [];
          this.OrderConfirmationDialogObj.modalInfoObj = {};
          this.$message.success('下单成功');
          this.handleCheckSurplusByItem(parentItem);
          this.handleQueryInfoByCode(this.formData.code, null);

        }).catch(err=>{
          this.loading = false;
          console.log(JSON.stringify(err))
        })
      }
      let _this = this;
      if(isByMores){
      if(this.OrderConfirmationDialogObj.availableList.length === 0){
        this.$message.warning('暂无可用订单...');
        return
      }
      let complateTrue = true; // 下单完成
        this.loading = true;
        // 统一下单判断 筛除 其中 isExit 为 true的; 为true 表示不需要下单的
        this.OrderConfirmationDialogObj.availableList = this.OrderConfirmationDialogObj.availableList.filter(item=>{
          return !item.isExit;
        })
        // 批量调用下单
        if(this.OrderConfirmationDialogObj.availableList.length > 0){
          batchCreateOrder(this.OrderConfirmationDialogObj.availableList).then(res=>{
              this.loading = false;
              _this.$message.success('一键下单成功');
             this.handleQueryInfoByCode(this.formData.code);
          }).catch(err=>{
            this.loading = false;
            _this.$message.warning('一键下单失败');
          })
        }

       // for(let i = 0; i < this.OrderConfirmationDialogObj.availableList.length; i++){
       //  let order = this.OrderConfirmationDialogObj.availableList[i];
       //  try {
       //    const results = await _this.handlePlaceAnOrderByAll(order);
       //    complateTrue = results
       //  }
       //  catch (e) {
       //    this.loading = false;
       //    return false;
       //  }
       // }

       // if(complateTrue){
       //   this.loading = false;
       //   _this.$message.success('一键下单成功');
       //  this.handleQueryInfoByCode(this.formData.code, null,'isSurplus');
       // }


      }


   },
    /**
     * TABS 切换
     * **/
    handleTabsClick(item){
      this.statusTabsObj.activeStatus = item.dictValue;
      this.formData.supplier1ProductList = this.supplier1ProductListBase.filter((item222)=>{
        return this.statusTabsObj.activeStatus === '0'?item222:(item222.status === this.statusTabsObj.activeStatus)
      });
      let _this = this;
      this.getPlaceOrderInfo();
      let t = setTimeout(()=>{
        clearTimeout(t);
        this.formData.supplier1ProductList.forEach((items, indexs)=>{
          _this.$refs['tableRef'+ indexs][0].doLayout();
        })
      }, 2000)
    },
    /**
     * 跳转到汪汪
     * **/
    handleToLinkWW(item){
      if(!item.wangUrl)return
      window.open(item.wangUrl, '_blank');
    },
    /**
     * 跳转到1688订单详情
     * **/
    handleLinkTo1688(item){
      window.open(`https://air.1688.com/app/ctf-page/trade-order-detail/index.html?orderId=` + item.orderNo1688)
    },
    /**
     * 分组订单表格行删除
     * **/
    deletRows(row){
      // delRowItem
      this.$confirm('确定要删除此行订单吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        delRowItem(row.id).then(res=>{
          this.$message({
            type: 'success',
            message: '删除成功!'
          });
          this.handleQueryInfoByCode(this.formData.code);
        })
      }).catch(() => {
        this.$message({
          type: 'info',
          message: '已取消操作'
        });
      });
    },
    /**
     * 余货检测通知 触发条件:supplier1ProductList 的 每个对象的items钟, 存在余货数 大于 0
     * 适用于全部一键下单
     * **/
    handleCheckSurplus() {
      let isAllDown = false;

      try {
        // 只对未下单 和下单中 no_url
        this.formData.supplier1ProductList = this.supplier1ProductListBase.filter((item)=>{
          return !['3','4'].includes(item.status) && item.groupType !== 'NO_URL'
        });
        this.formData.supplier1ProductList.forEach((item)=> {
          if (item.items && item.items.length > 0) {
            item.items.forEach((items) => {
              if (Number(items.surplusQty) > 0) {
                throw new Error('break');
              }
            })
          }
        })
      } catch (e) {
        isAllDown = true;
      }
      if (isAllDown) {
        this.$confirm('是否发送余货检测通知?', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          surplusNotify(this.formData.code).then(res => {
            let _this = this;
            let t = setTimeout(()=>{
              clearTimeout(t);
              _this.$message.success('通知发送成功');
            }, 300)
          })
        }).catch(() => {
          this.$message({
            type: 'ingo',
            message: '取消通知发送!'
          });
        })
      }
    },
    /**
     * 余货检测通知 单一下单
     * **/
    handleCheckSurplusByItem(parentItem) {
      let isAllDown = false;
      try {
        parentItem.items.forEach((item)=> {
          if (Number(item.surplusQty) > 0) {
            throw new Error('break');
          }
        })
      } catch (e) {
        isAllDown = true;
      }
      if (isAllDown) {
        this.$confirm('是否发送余货检测通知?', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {

          surplusNotifyById(parentItem.id).then(res => {
            let _this = this;
            let t = setTimeout(()=>{
              clearTimeout(t);
              _this.$message.success('通知发送成功');
            }, 300)
          })
        }).catch(() => {
          this.$message({
            type: 'ingo',
            message: '取消通知发送!'
          });
        })
      }
    },
    /** 独立余货检测通知 **/
    SurplusCargoDetection(parentItem){
      this.$confirm('是否发送余货检测通知?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        surplusNotifyById(parentItem.id).then(res => {
          let _this = this;
          let t = setTimeout(()=>{
            clearTimeout(t);
            _this.$message.success('通知发送成功');
          }, 300)
        })
      }).catch(() => {
        this.$message({
          type: 'ingo',
          message: '取消通知发送!'
        });
      })
    },

    /**
     * 收获地址拼接出处理: 只有再预览和下单时,pjStr 为空才执行
     * **/

    handleResetAddress(paramsObj){
      let pjStr = '';
      let obj = null; // 获取款式编码
      let strSkuList = [];
      let strSku = '';
      if(paramsObj.items.length > 0){
        obj = paramsObj.items[0]
      }
      // 获取第二个开始的sku 只取k后面的部分
      paramsObj.items.forEach((ite, index)=>{
        // if(index > 0){
          let rest = ite.styleCode.match(/[A-Za-z]\d+$/i);
          if(rest){
            strSkuList.push(rest[0]);
          }
        // }
      })
      if(strSkuList.length > 0){
        // 去重
        strSku = [...new Set(strSkuList)].join('');
      }

      pjStr = `${this.formData.autoFillAddress?(this.formData.cusCode?'-' + this.formData.cusCode:''): ''}` + `${this.formData.useDefaultAddress?(this.formData.code?'-' + this.formData.code:''): ''}` + `${this.formData.useCompanyAddress?(obj?'-' + paramsObj.cusCode +  strSku:''): ''}`;
      return pjStr;
    },
    /**
     * 更多货源列表为空时刷新
     * **/
    async handleMoreSourceDialog(flg){
      // 执行更新分组 最后刷新页面
      await this.refrashTableRows(this.tableRow, this.tableRowByParant);
      // this.handleQueryInfoByCode(this.formData.code);
    },

    /** 刷新订单 更新分组 (统一) **/
    async reFrashOrder(){
      let _this = this;
      // 所有订单状态为1 / 2的订单 循环调用预览接口
      if(this.formData.supplier1ProductList.length === 0){
        this.$message.warning('没有可刷新的订单');
        return
      }
      let arrs = this.formData.supplier1ProductList.filter(item =>{
        item.status = item.status + '';
        return !['3','4'].includes(item.status)
      });
      let ids = arrs.map(item => item.id);
      if(ids.length === 0)return;
      await this.handleQueryInfoByCode(this.formData.code); // 刷新数据
      this.loading = true;
       batchUpdateGroupSkuInfo(ids).then(async (res)=>{
         // 删除状态1 和 2 的数据, 再加入 res.data
        this.formData.supplier1ProductList = this.formData.supplier1ProductList.filter(item => {
          item.status = item.status + '';
          return ['3','4'].includes(item.status)
        });
        res.data.forEach(item=>{
          item.addr = this.formData.addr;
          item.useCoupon = this.formData.useCoupon; //统一是否用红包
          item.flowType = this.formData.flowType; //统一使用最优下单渠道
          item.status = item.status + '';
          item.isToggleHeight = true;
          if(item.groupNumber === '#NO_URL'){
            item.companyName = '以下商品需与1688商品进行配对，否则无法下单';
          }
          if(item.groupNumber === '#NO_BUY'){
            item.companyName = '以下商品使用余货仓库存，无需1688下单';
          }
        })
        this.formData.supplier1ProductList = this.formData.supplier1ProductList.concat(res.data);
        // 更新表格样式 doLayout()
        let t = setTimeout(()=>{
          clearTimeout(t);
          this.formData.supplier1ProductList.forEach((items, indexs)=>{
            _this.$refs['tableRef'+ indexs][0].doLayout();
          })
        }, 1500)
         this.loading = false;
        // 判断 this.formData.supplier1ProductList 的每项items 中(specId  和 offerId 只要其中一个不满足 就筛除当前分组)
         //#NO_BUY 和#NO_URL 不能预览，正常分组里面如果有item的 specId 或offerId为空的不能预览
        let arrListData = [...this.formData.supplier1ProductList];
        for(let i = 0; i < arrListData.length; i++){
          let isExit = false;
          let objs = arrListData[i];
          if(objs.items.length > 0){
            objs.items.forEach(item=>{
              if(!item.specId || !item.offerId){
                isExit = true;
              }
            })
          }
          if(objs.groupNumber === '#NO_URL' || objs.groupNumber === '#NO_BUY'){
            isExit = true;
          }
          if(isExit){
            arrListData[i].isDel = true;
          }
        }
         arrListData = arrListData.filter(item => !item.isDel);
         if(arrListData.length === 0){
           return
         }
        arrListData.forEach((obj, index)=>{
          obj.account = this.formData.account1688; // 1688账号
          obj.productInfos = obj.items; // 产品信息
          obj.addr = JSON.parse(JSON.stringify(this.formData.addr)); // 收货地址
          let pjStr = this.handleResetAddress(obj);
          obj.addr.address = this.formData.addr.address + (obj.pjStr?obj.pjStr: pjStr);
        })
        // 循环 arrListData 调用, 只要有一项失败, 后续操作都停止
        for(let j = 0; j < arrListData.length; j++){
          let obj3 = arrListData[j];
          let index33 = this.formData.supplier1ProductList.findIndex(item7 => item7.id === obj3.id);
          try {
            this.$set(this.formData.supplier1ProductList[index33], 'loadingFlg', true);
            const res33 = await previewOrder(obj3);
            if (res33.data && res33.data.length > 0) {
              res33.data.forEach(item => {
                item.flowType = item.flow;
                this.formData.supplier1ProductList.forEach((e, index) => {
                  if (e.id === item.id) {
                    item.status = item.status + '';
                    Object.assign(this.formData.supplier1ProductList[index], item);
                  }
                });
              });
            }
            this.getPlaceOrderInfo();
            this.$set(this.formData.supplier1ProductList[index33], 'loadingFlg', false);
          } catch (err) {
            this.$set(this.formData.supplier1ProductList[index33], 'loadingFlg', false);
            // 遇到错误立即停止，只提示一次
            this.$message.warning(`组号: ${obj3.groupNumber}: ${obj3.companyName}, 预览失败，已终止后续请求`);
            return false;
          }
        }


      }).catch(err=>{
        this.loading = false;
      })




    },
    /**
     * 收件人电话修改
     * **/
    handleSetMobPhone(val){
      if(val){
        // this.formData.addr.phone = val;
        this.formData.addr.mobile = val;
      }
    },

    /**
     * 刷新表格高度
     * **/
    resetTableElByRef(){
      let _this = this;
      console.log('刷新表格高度', this.formData.supplier1ProductList.length);
      if(this.formData.supplier1ProductList.length === 0)return
      let t = setTimeout(()=>{
        clearTimeout(t);
        _this.formData.supplier1ProductList.forEach((items, indexs)=>{
          _this.$refs['tableRef'+ indexs][0].doLayout();
        })
      }, 2000)
    },
    /**
     * 设置币种
     * **/
    handleSetCusByCodeId(){
      if(!this.formData.code || !this.formData.cusId)return;
      if(this.formData.supplier1ProductList.length === 0)return;
      console.log('设置币种检查');
      let isUnStop = true;
      try {
        this.formData.supplier1ProductList.forEach((items)=>{
          items.items.forEach((itemss)=>{
            if(!itemss.currency){
              throw new Error('缺少币种字段');
            }
          })
        })
      }
      catch (error){
        isUnStop = false;
      }
      if(!isUnStop){
        setCusByCodeId({code: this.formData.code,cusId: this.formData.cusId}).then(res=>{
          this.handleQueryInfoByCode(this.formData.code);
        })
      }

    },

  }
};
</script>

<style scoped lang="scss">
.place-order-1688 {
  padding: 20px;
  background: #FFFFFF;
  box-sizing: border-box;
  padding-bottom: 75px;
  .form-header-box {
    border-radius: 8px;

    .order-form {
      .el-form-item {
        margin-bottom: 10px;
        ::v-deep .el-form-item__label{
          padding: 0 4px 0 0 !important;
        }
      }

      .shippingAddress-wrapper {
        display: flex;
        align-items: center;
        width: 100%;
      }

      .checkbox-group {
        .el-form-item__content {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
        }
      }
    }

    .ml-10 {
      margin-left: 10px;
    }

    .ml-20 {
      margin-left: 20px;
    }
  }

  .supplier-tables {
    .supplier-section {
      background: white;
      border-radius: 8px;
      margin-bottom: 20px;
      overflow: hidden;

      .supplier-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        font-weight: 500;
        height: 45px;
        .supplier-info {
          display: flex;
          align-items: center;
          height: 100%;
          padding: 0 20px;
          position: relative;
          &::after{
            content: ' ';
            /* 关键：把宽高都设为 0，用 border 拼形状 */
            width: 0;
            height: 0;
            position: absolute;
            right: -60px;
            top: 0;
            /* 梯形尺寸：底边 120px，高 60px */
            border-left:   0;
            border-right:  60px  solid transparent;
          }
          .supplier-name {
            font-size: 16px;
          }

          .order-number {
            color: #409eff;
            font-weight: normal;
          }
        }

        .supplier-actions {
          display: flex;
          align-items: center;

          .stats {
            font-size: 14px;
            color: #666;
          }
        }
      }

      .supplier-table {
        width: 100%;
        .product-imgSys {
          width: 50px;
          height: 50px;
          object-fit: cover;
          border-radius: 4px;
        }

        .product-info {
          display: flex;
          align-items: center;

          .small-imgSys {
            width: 40px;
            height: 40px;
            object-fit: cover;
            border-radius: 4px;
            margin-right: 10px;
          }

          .info-text {
            flex: 1;

            .color-size {
              font-size: 12px;
              color: #999;
              margin: 5px 0;

              span {
                margin-right: 10px;
              }
            }
          }
        }
      }

      .table-footer {
        padding: 15px 20px;
        background: #fafafa;

        .footer-item {
          display: flex;
          align-items: center;

          .label {
            font-size: 14px;
            margin-right: 10px;
            min-width: 95px;
            text-align: right;
          }
        }

        .mt-10 {
          margin-top: 10px;
        }
      }

      // 蓝色主题
      .blue-theme {
        background: #1890FF;
        color: white;
        &::after{
          border-bottom: 60px  solid #1890ff;   /* 蓝色 */
        }
      }

      // 绿色主题
      .green-theme {
        background: #00A439;
        color: white;
        &::after{
          border-bottom: 60px  solid #00A439;   /* 蓝色 */
        }
      }

      // 橙色主题
      .orange-theme {
        background: #FFB522;
        color: white;
        &::after{
          border-bottom: 60px  solid #FFB522;   /* 蓝色 */
        }
      }
    }
  }

  .footer-summary {
    background: white;
    padding: 20px;
    border-radius: 8px;
    display: flex;
    justify-content: center;
    align-items: center;
    width: 100%;
    position: fixed;
    left: 0;
    bottom: 0;
    z-index: 100;
    box-shadow: 0px -11px 6px -3px rgba(0,0,0,0.1);
    .summary-info {
      font-size: 16px;
      font-weight: 500;

      .ml-20 {
        margin-left: 20px;
      }
    }

    .footer-actions {
      margin-left: 15px;
    }
  }

  .ml-5 {
    margin-left: 5px;
  }

  .ml-10 {
    margin-left: 10px;
  }

  .ml-15 {
    margin-left: 15px;
  }

  .ml-20 {
    margin-left: 20px;
  }
  .ml-80 {
    margin-left: 80px;
  }
}
.formitem-content-ml0{
  ::v-deep .el-form-item__content {
    margin-left: 0 !important;
  }
}
.inpapend-box{
  ::v-deep .el-input-group__append{
    background-color: #1890FF;
    color: #FFFFFF;
    font-size: 18px;
  }
}

.tabsuper-box-head{
  width: 100%;
  height: 53px;
  background: #1890FF;
  border-radius: 10px 10px 0 0;
  box-sizing: border-box;
  padding: 8px 15px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  .tabsuperbox-head-left{
    display: flex;
    align-items: center;
    .tabsuperbox-head-left-btn{
      text-align: center;
      line-height: 36px;
      cursor: pointer;
      margin-right: 10px;
    }
  }
  .tabsuperbox-head-right{
    .tabsuperboxhead-right-bt1{
      width: 105px;
      height: 36px;
      flex-shrink: 0;
      border-radius: 18px;
      background: #FFF;
      color: #00A439;
      font-size: 14px;
      font-style: normal;
      font-weight: 500;
      line-height: 36px;
      padding: 0;

    }
    .tabsuperboxhead-right-bt2{
      width: 105px;
      height: 36px;
      flex-shrink: 0;
      border-radius: 18px;
      background: #FFF;
      color: #F80;
      font-size: 14px;
      font-style: normal;
      font-weight: 500;
      line-height: 36px; /* 107.143% */
      padding: 0;
    }
    .tabsuperboxhead-right-bt3{
      width: 105px;
      height: 36px;
      flex-shrink: 0;
      border-radius: 18px;
      background: #FFF;
      color: #1890FF;
      font-size: 14px;
      font-style: normal;
      font-weight: 500;
      line-height: 36px; /* 107.143% */
      padding: 0;
    }
  }
  .active-btn{
    width: 105px;
    height: 36px;
    flex-shrink: 0;
    border-radius: 18px;
    background: #FFF;
    color: #1890FF;
    font-size: 14px;
    font-style: normal;
    font-weight: 700;
    box-sizing: border-box;
  }
  .tabtn{
    width: 105px;
    color: #FFF;
    font-size: 14px;
    font-style: normal;
    font-weight: 700;
    line-height: 36px; /* 107.143% */
    box-sizing: border-box;
    &:first-child{
      margin-left: 0;
    }
  }
}
.tabsuper-box-body{
  box-sizing: border-box;
  padding: 21px 15px 8px;
  box-shadow: 0 4px 42.2px 0 rgba(0, 0, 0, 0.11);
}
.statstag-box{
  width: 62px;
  height: 22px;
  flex-shrink: 0;
  box-sizing: border-box;
  line-height: 20px;
  border-radius: 13px;
  background: #FFF;
}
.wwbox{
  margin: 0 10px;
}
.supplier-header-left1{
  display: flex;
  align-items: center;

}
.inpapendbox{
  ::v-deep .el-input-group__append{
    width: 40px;
    height: 30px;
    box-sizing: border-box;
    background: #1890FF;
    padding: 0;
    text-align: center;
    line-height: 29px;
    color: #FFFFFF;
  }
}
.table-toggle-btn{
  cursor: pointer;
  color: #1890FF;
  font-size: 14px;
  font-style: normal;
  font-weight: 500;
  display: flex;
  align-items: center;
  .table-toggle-iconbox{
    margin-left: 4px;
    width: 14px;
    height: 14px;
    box-sizing: border-box;
    border-radius: 50%;
    background: #1890FF;
    color: #FFFFFF;
    display: flex;
    align-items: center;
    justify-content: center;
  }
}
.pdbox-tag{
  width: 53px;
  height: 20px;
  line-height: 20px;
  background: rgba(24, 144, 255, 0.35);
  border-radius: 9.5px;
  color: #1890FF;
  font-size: 12px;
  font-style: normal;
  font-weight: 400;
  margin: 5px auto 0;
}
.productfee-cnybox{
  margin-top: 5px;
  margin-bottom: 0 !important;
  padding: 0 !important;
}
.lineinput-box{
  display: flex;
  align-items: center;
  border: 1px solid #DCDFE6;
  box-sizing: border-box;
  border-radius: 4px;
  .lineinput-1{
    .el-input__inner{
      border: 0 !important;
    }
    .el-input-group__append{
      border: 0 !important;
    }

  }
  .lineint-append{
    .el-input-group__append{
      color: #FFC218;
    }
  }
}
.pd-0{
  ::v-deep .el-input__inner{
    padding: 0 2px !important;
  }
}
.linetxt-p1{
  width: 55px !important;
  ::v-deep .el-input__inner{
    width: 55px !important;
  }
}
.linetxt-p2{
  width: 95px !important;
  ::v-deep .el-input__inner{
    width: 95px !important;
  }
}
.linetxt-p3{
  width: max-content !important;
  ::v-deep .el-input__inner{
    width: max-content !important;
  }
}
.adrebox-icon{
  font-size: 20px;
  margin-left: 15px;
  margin-bottom: 3px;
  cursor: pointer;
  color: #1890FF;
}
.trapezoid{
  font-size: 12px;
  color: red;

}
.suppliertext-overflow{
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>

