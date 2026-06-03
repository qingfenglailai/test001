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
            <!-- @keyup.enter.native="mulHandleQuery(formData.code)"-->
            <el-form-item label="采购单号：" prop="code">
              <el-input v-model="formData.code" size="small" clearable
                        placeholder="回车批量检索"
                        @keyup.enter.native="mulHandleQuery(formData.code, '0')"
                        class="inpapendbox">
                <template slot="append">
                  <div class="w-full h-full pointer" @click="handleQueryInfoByCode(formData.code, '0', 'isEvenByTouch')">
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
          <el-col :span="5">
            <el-form-item label="省市区：">
              <el-input
                v-model="formData.addr.addressCodeText"
                placeholder="省市区地址"
                size="mini"
              />
            </el-form-item>
          </el-col>
          <el-col :span="4">
            <el-form-item label="城镇：" label-width="60px">
              <el-input
                v-model="formData.addr.townText"
                placeholder="城镇"
                size="mini"
              />
            </el-form-item>
          </el-col>
          <el-col :span="3">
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
         <!--         <el-button class="tabsuperboxhead-right-bt3" :disabled="isExit" @click="removeOrder">一键取消</el-button>-->
         <el-button class="tabsuperboxhead-right-bt3" :disabled="isExit" @click="reFrashOrder">更新分组</el-button>
         <el-button class="tabsuperboxhead-right-bt1" :disabled="isExit" @click="handleOpenBatchAddDialog">添加商品</el-button>
         <el-button class="tabsuperboxhead-right-bt2" :disabled="isExit || isUpdateComplate" @click="handleClickMatchByAI">AI自动匹配</el-button>
         <el-dropdown trigger="click" @command="handleComByArray($event)">
           <el-button class="tabsuperboxhead-right-bt3" style="margin-left: 10px;" :disabled="isExit">
             更多操作<i class="el-icon-arrow-down el-icon--right"></i>
           </el-button>
           <el-dropdown-menu slot="dropdown">
             <el-dropdown-item command="confirm">按款分组</el-dropdown-item>
             <el-dropdown-item command="cancel">取消按款分组</el-dropdown-item>
           </el-dropdown-menu>
         </el-dropdown>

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
                 <span v-if="!['#NO_BUY', '#NO_URL','#FAILED'].includes(item.groupNumber)">{{item.groupNumber}}</span>
                 {{ item.companyName }}</span>
<!--               <i class="el-icon-s-custom wwbox"></i>-->
               <img src="../../../assets/images/wangwang.png" alt="" width="16" class="wwbox pointer" v-if="item.status !== '1'" @click="handleToLinkWW(item)">
               <el-tag :type="statusColorObjTAG[item.status]" class="statstag-box">{{ getDictLabel(item.status, statusOptions) }}</el-tag>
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
                  :title="(item.addr.addressCodeText || '') + (item.addr.townText ? ' ' + item.addr.townText : '') + ' ' + (item.addr.address || '')"></i>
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
               <el-dropdown trigger="click" @command="handleComByRow($event, item)">
                 <el-button type="primary" size="small" class="ml-15">
                   更多操作<i class="el-icon-arrow-down el-icon--right"></i>
                 </el-button>
                 <el-dropdown-menu slot="dropdown">
                   <el-dropdown-item command="confirm">按款分组</el-dropdown-item>
                   <el-dropdown-item command="cancel">取消按款分组</el-dropdown-item>
                 </el-dropdown-menu>
               </el-dropdown>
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
             <el-table-column prop="sku" align="center" label="系统SKU" width="160" show-overflow-tooltip class-name="sku-info-cell">
               <template slot-scope="scope">
                 <div v-if="scope.row.styleCode" class="sku-text-ellipsis">{{ scope.row.styleCode }}</div>
                 <div class="sku-text-ellipsis">{{ scope.row.sku }}</div>
                 <div v-if="scope.row.source" class="sku-source-tag">{{ scope.row.source }}</div>
                 </template>
             </el-table-column>
             <el-table-column prop="productNameSys" label="系统商品名称" align="center" width="180" ></el-table-column>
             <el-table-column prop="purchaseQty" label="采购数/多属性采购数" width="145" align="center" show-overflow-tooltip>
               <template slot-scope="scope">
                 <span v-if="['3','4'].includes(item.status)" class="caigbox">采购数:{{ scope.row.purchaseQty }}</span>
                 <div v-if="!['3','4'].includes(item.status)" class="caigbox">采购数:
                    <editTableCell
                      :inputValue="scope.row.purchaseQty + ''" @hdBlur="handleChBlur($event,scope.row, 'purchaseQty', item)"></editTableCell>
                 </div>

                 <!--多属性采购数  -->
                 <span v-if="scope.row.isMulti">多属性采购数:{{ scope.row.multiQuantity }}</span>
               </template>
             </el-table-column>
             <el-table-column prop="surplusQty" label="余货/起批量/1688下单数" width="180" align="center">
               <template slot-scope="scope">
                 <div>{{ scope.row.surplusQty || 0 }} / {{ scope.row.buyQtyLeast || 0 }} /
                   <editTableCell
                     style="display: inline-block;"
                     class="surptit-span"
                     :style="{'min-width': scope.row.buyQty?'':'8px'}"
                     :readonly="['3','4'].includes(item.status)"
                     :inputValue="scope.row.buyQty + ''" @hdBlur="handleChBlur1688($event,scope.row, 'buyQty', item)"></editTableCell>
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
             <el-table-column prop="internalRemark" align="center" label="内部备注" width="130">
               <template slot-scope="scope">
                 <editTableCell
                   :inputValue="scope.row.internalRemark"
                   :rowItemObj="scope.row"
                   rowKeyName="internalRemark"
                   type="textarea"
                   :autosize="{ minRows: 1, maxRows: 4 }"
                   :placeholder="'双击编辑内部备注'"
                   :defaultTxt="'/'"
                   isOverflowHidden
                   @hdBlur="handleInternalRemarkBlur($event, scope.row)"
                 ></editTableCell>
               </template>
             </el-table-column>

             <el-table-column prop="img1688" label="1688图" width="80" align="center">
               <template slot-scope="scope">
<!--                 <img :src="scope.row.img1688" class="product-imgSys" v-if="scope.row.img1688" />-->
                 <el-image v-if="scope.row.img1688"
                           :src="scope.row.img1688"
                           referrerpolicy="no-referrer"
                           class="product-imgSys" :preview-src-list="[scope.row.img1688]"></el-image>
                 <div v-if="scope.row.isOnePsale" class="divisonepsals">一件代发</div>
               </template>
             </el-table-column>
             <el-table-column prop="productName1688" label="1688商品信息" align="center" width="240">
               <template slot-scope="scope">
                 <!-- 非多属性 -->
                 <div v-if="!scope.row.isMulti">
                   <span v-if="['3', '4'].includes(item.status)">{{ scope.row.productName1688 }}</span>
                   <editTableCell :inputValue="scope.row.productName1688"
                                  :isEditBout="scope.row.productName1688?false:true"
                                  :placeholder="'请输入1688商品链接'"
                                  @editStart="handleEditStart($event, scope.row)"
                                  v-if="['2', '1'].includes(item.status)"
                                  isOverflowHidden
                                  :isEmptToInput="true"
                                  @hdFocus="handleFouce2($event,scope.row, 'productName1688', item)"
                                  @hdBlur="handleChBlur2($event,scope.row, 'productName1688', item)"></editTableCell>
                   <el-button class="pdbox-tag pointer"
                              v-if="['2', '1'].includes(item.status) && !scope.row.isStartEdit && scope.row.productName1688"
                              @click="handleClickMatch(scope.row, item)">配对</el-button>
                 </div>
                 <!-- 多属性 -->
                 <div v-if="scope.row.isMulti">
                   <el-tooltip class="item" effect="dark"
                               :content="scope.row.productName1688" v-if="scope.row.productName1688" :disabled="scope.row.productName1688.length <= 15">
                     <div class="infomag-box">{{ scope.row.productName1688 }}</div>
                   </el-tooltip>
                   <el-link type="primary" style="font-size: 12px;">已配置多属性</el-link>
                   <el-button class="pdbox-tag pointer"
                              v-if="['2', '1'].includes(item.status) && !scope.row.isStartEdit && scope.row.productName1688"
                              @click="handleMultiAttrblt(scope.row, item)">多属性</el-button>
                 </div>

                 <!--报错信息-->
                 <div class="faildmag-box" v-if="scope.row.failedMsg">1688链接发生变化，请重新映射!</div>
                 <!--报错信息-->
                 <el-tooltip class="item" effect="dark"
                             :content="scope.row.failedMsg" v-if="scope.row.failedMsg" :disabled="scope.row.failedMsg.length <= 15">
                   <div class="faildmag-box">{{ scope.row.failedMsg }}</div>
                 </el-tooltip>
               </template>
             </el-table-column>
             <el-table-column prop="skuAttr" label="属性" align="center" width="140">
               <template slot-scope="scope">
                 <div v-if="scope.row.is1688Url">
                   <div class="color-size" v-if="!scope.row.url1688">
                     {{ scope.row.skuAttr }}
                   </div>
                   <el-link
                     v-if="scope.row.url1688"
                     :href="scope.row.url1688"
                     target="_blank"
                     type="primary"> {{ scope.row.skuAttr }}</el-link>
                 </div>
                 <div v-if="!scope.row.is1688Url">
                   <el-link
                     v-if="scope.row.url1688"
                     :href="scope.row.url1688"
                     target="_blank"
                     type="primary">非1688链接</el-link>
                 </div>
                 </template>
             </el-table-column>
             <el-table-column prop="unitPrice" align="center" label="1688单价/利润率" width="130">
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
             <el-table-column prop="profitRateCurrent" label="最新利润率" width="100" align="center">
               <template slot-scope="scope">
                 <span>{{ scope.row.profitRateCurrent }}%</span>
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
                            :maxlength="500"
                            class="inpapendbox"
                            :style="{ width: ['3', '4'].includes(item.status) ? '45%' : '60%' }"
                            placeholder="显示1688采购的留言" size="small"  >
                  </el-input>
                  <el-button
                    v-if="['3', '4'].includes(item.status)"
                    type="primary"
                    size="small"
                    :loading="item.supplementRemarkLoading"
                    @click="handleSupplementRemark(item)"
                    style="margin-left: 6px;"
                  >补充留言</el-button>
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
<!--        <span>种类：{{ formData. totalZl}}</span>-->
<!--        <span class="ml-20">数量：{{ formData.totalNumber }}</span>-->
        <span>下单数：{{ formData.totalZl}}</span>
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
      @refreshBy1688="getTableDataByMatch"
      :productSku="match1688DialogData.productSku"
      :url1688="match1688DialogData.url1688"
      :preloadData="match1688DialogData.preloadData"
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
      @modeOfOperation="handleMoreSourceDialog"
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

    <!-- 批量查询订单 -->
    <MulSearchDialog
      mulTitle="批量查询"
      :show.sync="mulSearchDialogData.show"
      labelText="请输入对应查询内容"
      tipText="提示：每行一个查询内容,换行输入或者逗号分隔多个内容"
      @save="saveMulSearch"
    ></MulSearchDialog>

    <!--多属性-->
    <MultiattributeConfig
    :show.sync="multiSearchDialogData.show"
    :sourceType="'placeOrder'"
    :productSku="multiSearchDialogData.productSku"
    :relId="multiSearchDialogData.relId"
    ></MultiattributeConfig>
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
  addUrl1688RelSync,
  matchAiSync,
  getProInfoApi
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
  reCalcBuyQty,
  setSkuAttr,
  getItem,
  saveAddrBase,
  getAddrBase,
  listFailedItem,
  setFailedGroup,
  groupByStyleCode,
  cancelGroupByStyleCode,
  updateInternalRemark,
  clearFailedMsg,
  tradeAddFeedbackApi,
  update1688Mapping
} from "@/api/placeOrdApi/index.js";

import match1688Dialog
  from "@/views/purchaseManage/1688proMap/components/match1688Dialog.vue";
import MulSearchDialog
  from "@/views/billManage/billDetails/components/mulSearchDialog.vue";
import {debounce} from '@/utils/index.js'
import { MultiThreadBatchRequest   } from '@/utils/batchRequest'
import MultiattributeConfig
  from "@/views/purchaseManage/1688proMap/components/mulAttributeConfig.vue";
export default {
  name: "Placeorder1688",
  components:{
    MultiattributeConfig,
    MulSearchDialog,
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
      isUpdateComplate: false, // 是否更新完成
      wsObj: null, // websocket对象
      tableRow:{}, // 配对表格行信息
      tableRowByParant:{}, // 最大层表格行
      match1688DialogData:{
        show: false,
        productId: '',
        url1688: '',
        preloadData: null,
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
          townText: '', // 城镇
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
        autoFillAddress: false, // 拼接上客户代码
        useDefaultAddress: false, // 拼接采购单号
        useCompanyAddress: true, // 商品款式编号
        remark1688: '',
        remarkPurchase: '',
        totalZl: 0,
        totalNumber: 0,
        totalOrderNum: 0, // 统计状态为2的个数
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
      statusColorObjTAG:{
        '1': 'warning',
        '2': '',
        '3': 'success',
        '4': 'success',
        '5': 'danger',
      },
      statusColorObj: {
        '1': 'orange-theme',
        '2': 'blue-theme',
        '3': 'green-theme',
        '4': 'green-theme',
        '5': 'red-theme',
      }, // 状态主题色
      statusTableColorObj: {
        '1': this.setTableHeaderColorBy3,
        '2': this.setTableHeaderColorBy1,
        '3': this.setTableHeaderColorBy2,
        '4': this.setTableHeaderColorBy2,
        '5': this.setTableHeaderColorBy4,
      }, // 状态表格表头颜色
      codeTypeOption: [
        {dictLabel: '采购单', dictValue: '1'},
        {dictLabel: '首饰工作室', dictValue: '2'},
        {dictLabel: '其他', dictValue: '3'},
      ], // 下单类型option
      merchantOptions: [], // 客户option
      account1688Options: [], // 1688账号option
      mulSearchDialogData: {
        show: false
      }, // 批量查询弹框
      // web work批量请求对象

      batchRequstMultObj: {
        batchStartNumber: 50, // 数量超过多少时候启动批量请求
        processing: false,
        progress: 0,
        progressStatus: '',
        result: {
          summary: null,
          details: []
        },
        mtRequest: null
      },
      multiSearchDialogData: {
        show: false,
        productId: '',
        productSku: '',
        relId: ''
      },
    }
  },
  watch:{
    "formData.supplier1ProductList":{
      handler(){
        let _this = this;
        let t = setTimeout(()=>{
          clearTimeout(t);
          let flg = false;
          if(_this.formData.supplier1ProductList.length > 0){
            try {
              _this.formData.supplier1ProductList.forEach((ret)=>{
                if(ret.isUpdateFlag){
                  throw new Error(false)
                }
              })
            }
            catch (err){
              flg = true
            }
          }
          _this.isUpdateComplate =  flg;
        },200)
      },
      deep: true,
      immediate: true
    },
  },
  created() {
    this.supplier1ProductListBase = this.formData.supplier1ProductList;
    this.getBaseInfo();
    // 根据地址栏参数，查询下单信息 purchaseOrderNo
    let paramsByUrl = this.$route.query;
    if(paramsByUrl.purchaseOrderNo){
      this.formData.code = paramsByUrl.purchaseOrderNo;
      this.statusTabsObj.activeStatus = '0';
      this.handleQueryInfoByCode(this.formData.code, this.statusTabsObj.activeStatus);
    }
  },
  activated() {
    // 根据地址栏参数，查询下单信息 purchaseOrderNo
    let paramsByUrl = this.$route.query;
    if(paramsByUrl.purchaseOrderNo){
      this.formData.code = paramsByUrl.purchaseOrderNo;
      this.statusTabsObj.activeStatus = '0';
      this.handleQueryInfoByCode(this.formData.code, this.statusTabsObj.activeStatus);
    }
  },
  beforeDestroy(){
    // 组件销毁时取消未完成的请求
    if (this.batchRequstMultObj && this.batchRequstMultObj.mtRequest && typeof this.batchRequstMultObj.mtRequest.cancel === 'function') {
      this.batchRequstMultObj.mtRequest.cancel();
    }
  },
  methods: {
    // 防抖查询采购单
    handleQueryInfoByCodeDebounce: debounce(function(){
      this.handleQueryInfoByCode(this.formData.code, this.statusTabsObj.activeStatus, true)
    }, 800),

    /**
     * 根据采购单号查询下单信息
     * @code 采购单号
     * @status 采购单状态
     * @isEvenByTouch  有值时, 需要重新取获取和备份全部数据
     * @isSurplus 有值时, 需要检测余货
     * @isRefreshCurrent 有值时, 重新获取币种
     * **/
    async handleQueryInfoByCode(code, status, isEvenByTouch, isSurplus, isRefreshCurrent = true){
      if(!code) return;
      this.loading = true;
     await syncPurchaseOrder({
       purchaseCode: code,
       status: status
     }).then(async res=>{
        await this.getSaveAddr();
        // 如果通过getSaveAddr 返回地址为空则自动从当前接口中进行获取 并保存
        if(!this.formData.addr.fullName && res.data.length > 0 && res.data[0].addr && Object.getOwnPropertyNames(res.data[0].addr).length > 1){
          const adrressObj = res.data[0].addr;
          this.formData.addr = adrressObj;
          if(!this.formData.addr.mobilePhone){
            this.$set(this.formData.addr, 'mobilePhone', adrressObj.mobile)
          }
          // 保存地址
          this.handleSaveAddr();
        }
       //  // 如果都没有则清空地址信息
       // if(Object.getOwnPropertyNames(this.formData.addr).length <= 1 && res.data.length > 0 && (Object.getOwnPropertyNames(res.data[0].addr).length <= 1 || !res.data[0].addr)){
       //   this.formData.addr = {
       //     fullName: '',
       //     mobilePhone: '',
       //     addressCodeText: '',
       //     townText: '', // 城镇
       //     address: '',
       //   };
       // }
        this.formData.supplier1ProductList = [];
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
          item.supplementRemarkLoading = false;
          item.status = item.status + '';
          item.remark1688Original = item.remark1688 || '';
          // 只有状态为1 /2 时 再把下面的内容统一使用表单项
          if(['1','2'].includes(item.status)){
            item.useCoupon = item.useCoupon?item.useCoupon:this.formData.useCoupon; //统一是否用红包
            item.flowType = item.flowType?item.flowType:this.formData.flowType; //统一使用最优下单渠道
            // item.addr = item.addr?item.addr:JSON.parse(JSON.stringify(this.formData.addr));
          }
          if(['3','4'].includes(item.status)){
            item.flowType = item.flow;
            // if(!item.addr){
            //   item.addr = JSON.parse(JSON.stringify(this.formData.addr));
            // }
          }
          item.isToggleHeight = true;
          if(item.groupNumber === '#NO_URL'){
            item.companyName = '以下商品需与1688商品进行配对，否则无法下单';
          }
          if(item.groupNumber === '#NO_BUY'){
            item.companyName = '以下商品使用余货仓库存，无需1688下单';
          }
          // groupNumber = #FAILED && status = 1;  改为状态5
          if(item.groupNumber === '#FAILED' && item.status === '1'){
            item.status = '5';
          }
        })
        // 设置头部表单信息
        if(res.data.length > 0){
          let firstItem = JSON.parse(JSON.stringify(res.data[0]));
          this.formData.code = firstItem.code;
        }


        this.loading = false;
        this.formData.supplier1ProductList = res.data;
       console.log( this.formData.supplier1ProductList, 'ppppp123')
        // 检查列表中每项的 items 中是否存在币种字段缺失缺少,只要有一项缺少,停止当前所有循环去调用设置币种接口
        if(isRefreshCurrent){
          this.handleSetCusByCodeId()
        }

        // 每次点击 查询获取 都需要备份
        this.statusTabsObj.activeStatus = status;
        if(isEvenByTouch){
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
       this.formData.supplier1ProductList = [];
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
        backgroundColor: 'rgba(245,108,108,0.33)'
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
     * 提交1688订单 1688一键下单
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
      // 获取统一预览回调内容
      let arrNew = await this.handleClickPreviewByAll(arr);
      // _this.loading = false;
      if(!arrNew)return;
      // arrNew = arrNew.filter(itu=>{
      //   return !itu.isPreviCompError;
      // });
      let isExit = true;
      // 调用获取失败SKU信息,如果有走弹框确认是否过滤;否则继续执行
      let errorListByPres = await this.handlePreviewCompleteError(arrNew);
      if(errorListByPres && errorListByPres.length > 0){
        isExit = false;
        const skuListToStr  =  errorListByPres.map(e=>e.sku).join(',');
        try {
          await this.$confirm(`<span style="color: red;">${skuListToStr}</span> 1688商品缺货，点击" <span style="color: #0D8AFF;">确定</span> "会自动过滤后，再继续下单，点击" <span style="color: #0D8AFF;">取消</span> "则继续1688下单。`, '提示', {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            dangerouslyUseHTMLString: true,
            type: 'warning'
          })
          await this.handlePreviewCompleteFilter(errorListByPres);
          this.$message.success('过滤完成');
          await this.handleQueryInfoByCode(this.formData.code, this.statusTabsObj.activeStatus, true);
          isExit = true;
        } catch (cancel) {
          isExit = true;
        }

      }
      if(!isExit)return;
      // 更新 arrNew;
      let SubmitArrnew = [];
      this.formData.supplier1ProductList.forEach(item=>{
         arrNew.forEach(itemNew=>{
          if(itemNew.id === item.id){
            item.account = this.formData.account1688;
            SubmitArrnew.push(JSON.parse(JSON.stringify(item)))
          }
        })
      })

      this.OrderConfirmationDialogObj.show = true;
      this.OrderConfirmationDialogObj.ids = SubmitArrnew.map(item => item.id);
      this.OrderConfirmationDialogObj.isByMores = true;
      this.OrderConfirmationDialogObj.availableList = SubmitArrnew;

    },
    /**
     * 1688预览 统一预览
     * **/
    async handleClickPreviewByAll(arr) {
      if (arr.length === 0) return false;
      if(!this.formData.account1688){
        this.$message.warning('请选择1688账号');
        return false;
      }
      //#NO_BUY 和#NO_URL #FAILED 不能预览，正常分组里面如果有item的 specId 或offerId为空的不能预览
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
        if(objs.groupNumber === '#NO_URL' || objs.groupNumber === '#NO_BUY' || objs.groupNumber === '#FAILED'){
          objs.isExit = true;
        }
      }
      arr = arr.filter(item => !item.isExit);

      let arrsList = [];
      for (let i = 0; i < arr.length; i++) {
        let prantItems = arr[i];
        prantItems.selectedConcat = this.handleSaveAddressByFlg();
        prantItems.account = this.formData.account1688; // 1688账号
        prantItems.productInfos = prantItems.items; // 产品信息
        prantItems.addr = JSON.parse(JSON.stringify(this.formData.addr)); //  地址
        //自动检查并处理地址拼接问题
        let pjStr = this.handleResetAddress(prantItems);
        prantItems.addr.address = this.formData.addr.address + pjStr;
        arrsList.push(prantItems)
      }
      if(arrsList.length === 0){
        this.$message.warning('暂无可预览订单');
        arr = [];
        return arr
      }
      this.loading = true;
      let  lenNum = arrsList.length;
      /**************  多线程改造 预览数据长度超过50 改为works 触发 ************************/
      if(lenNum >= this.batchRequstMultObj.batchStartNumber){
      console.log('数组长度:', lenNum, arrsList);
      // this.loading = false;
      // return
      this.batchRequstMultObj.processing = true;
      this.batchRequstMultObj.progress = 0;
      this.batchRequstMultObj.progressStatus = '';
      this.batchRequstMultObj.result = { summary: null, details: [] };
      const paramsBatch = {
        config: {
          url: '/admin/order/1688/batchPreviewOrder',  // 接口地址（会自动拼接 baseURL）
          method: 'post',                // 请求方式
          data: arrsList,          // 原始数组数据（100条）
        },
        batchSize: 10,     // 每组20条（默认20，可不传）
        workerCount: Math.ceil(lenNum / 10),    // 5个线程（默认5，可不传）
        debug: false,
      };
      // 创建实例（可自定义参数）
      this.batchRequstMultObj.mtRequest = new MultiThreadBatchRequest({
        retryCount: 1,            // 失败重试3次
        timeout: 30000            // 超时30秒
      })
      console.time('批量处理')
      try{
        const batchRes = await this.batchRequstMultObj.mtRequest.execute(paramsBatch, (progress) => {
          // 实时进度回调
          this.batchRequstMultObj.progress = progress.percentage
          console.log(`进度: ${progress.percentage}%，已完成: ${progress.completed}/${progress.total}`)
        })

        // 处理结果
        this.batchRequstMultObj.result.summary = {
          totalBatches: batchRes.totalBatches,
          success: batchRes.success,
          failedBatches: batchRes.failedBatches,
          successBatches: batchRes.successBatches
        }
        this.batchRequstMultObj.result.details = batchRes.data;

        this.batchRequstMultObj.progress = 100;
        this.batchRequstMultObj.progressStatus = batchRes.failedBatches > 0 ? 'warning' : 'success';

        this.$message.success(`批量处理完成，批次数: ${batchRes.totalBatches}, 成功数: ${batchRes.successBatches}, 失败数:${batchRes.failedBatches}`);
        console.log('处理结果:' ,batchRes);
        // return
        // 处理失败项（可选：自动重试失败项）
        if (batchRes.failedBatches > 0) {
          const failedItems = batchRes.data.filter(item => !item.success);
          console.log('失败项:', failedItems)
          // 可以在这里实现失败项的单独处理逻辑
        }

        // 处理成功项
        const resultbatch = batchRes.data;
        this.handleSaveAddr(); // 保存收货地址
        const result3 = await syncPurchaseOrder({
          purchaseCode: this.formData.code,
          status: this.statusTabsObj.activeStatus
        });
        this.loading = false;
        result3.data.forEach(item=>{
          item.loadingFlg = false;
          item.status = item.status + '';
          item.account = this.formData.account1688;
          // 只有状态为1 /2 时 再把下面的内容统一使用表单项
          if(['1','2'].includes(item.status)){
            item.useCoupon = item.useCoupon?item.useCoupon:this.formData.useCoupon; //统一是否用红包
            item.flowType = item.flowType?item.flowType:this.formData.flowType; //统一使用最优下单渠道
          }
          if(['3','4'].includes(item.status)){
            item.flowType = item.flow;
          }
          item.isToggleHeight = true;
          if(item.groupNumber === '#NO_URL'){
            item.companyName = '以下商品需与1688商品进行配对，否则无法下单';
          }
          if(item.groupNumber === '#NO_BUY'){
            item.companyName = '以下商品使用余货仓库存，无需1688下单';
          }
          // groupNumber = #FAILED && status = 1;  改为状态5
          if(item.groupNumber === '#FAILED' && item.status === '1'){
            item.status = '5';
          }
        })

        this.formData.supplier1ProductList = result3.data;
        for(let qe = 0; qe < arr.length; qe++){
          let obj1 = arr[qe];
          for(let qe2 = 0; qe2 < result3.data.length; qe2++){
            let obj2 = result3.data[qe2];
            if(obj1.id === obj2.id){
              arr[qe] = obj2;
            }
          }
        }

        if(resultbatch.length === 0){

        }else{
          for(let i = 0; i < resultbatch.length; i++){
            let ob1 = resultbatch[i];
            for(let j = 0; j < arr.length; j++){
              let ob2 = arr[j];
              if(ob1.id === ob2.id) {
                arr[j].isPreviCompError = true;
                arr[j].errorMsg = ob1.msg;
              }
            }
          }
        }
      }
      catch (error) {
        this.batchRequstMultObj.progressStatus = 'exception';
        this.$message.error('批量处理失败: ' + error.message);
      }
      finally {
        this.loading = false;
        this.batchRequstMultObj.processing = false;
        console.timeEnd('批量处理')
      }
      return arr;
      }

      /**************************************/

      await batchPreviewOrder(arrsList).then(async res=>{
        // this.loading = false;
        this.handleSaveAddr(); // 保存收货地址
        const result3 = await syncPurchaseOrder({
          purchaseCode: this.formData.code,
          status: this.statusTabsObj.activeStatus
        });
        this.loading = false;
        result3.data.forEach(item=>{
          item.loadingFlg = false;
          item.status = item.status + '';
          item.account = this.formData.account1688;
          // 只有状态为1 /2 时 再把下面的内容统一使用表单项
          if(['1','2'].includes(item.status)){
            item.useCoupon = item.useCoupon?item.useCoupon:this.formData.useCoupon; //统一是否用红包
            item.flowType = item.flowType?item.flowType:this.formData.flowType; //统一使用最优下单渠道
          }
          if(['3','4'].includes(item.status)){
            item.flowType = item.flow;
          }
          item.isToggleHeight = true;
          if(item.groupNumber === '#NO_URL'){
            item.companyName = '以下商品需与1688商品进行配对，否则无法下单';
          }
          if(item.groupNumber === '#NO_BUY'){
            item.companyName = '以下商品使用余货仓库存，无需1688下单';
          }
          // groupNumber = #FAILED && status = 1;  改为状态5
          if(item.groupNumber === '#FAILED' && item.status === '1'){
            item.status = '5';
          }
        })

        this.formData.supplier1ProductList = result3.data;
        for(let qe = 0; qe < arr.length; qe++){
          let obj1 = arr[qe];
          for(let qe2 = 0; qe2 < result3.data.length; qe2++){
            let obj2 = result3.data[qe2];
            if(obj1.id === obj2.id){
              arr[qe] = obj2;
            }
          }
        }

        if(res.data.length === 0){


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
     * 保存订单草稿
     */
    async saveOrder() {
      if(this.formData.supplier1ProductList.length === 0){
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
      console.log(this.modelInfoByAddSelc, '打开地址选择弹框');
      this.modelInfoByAddSelc.flag = true;
    },

    /**
     * 地址选择确认
     * @param {Object} addressInfo - 选中的地址信息
     */
    handleAddressConfirm(addressInfo) {
      this.modelInfoByAddSelc.addressId = addressInfo.addressId;
      this.formData.shippingAddressObj = addressInfo;
      const addrCopy = JSON.parse(JSON.stringify(addressInfo));
      addrCopy.townText = addrCopy.townName || '';
      this.formData.addr = addrCopy;
      this.handleRetToItem(addressInfo, 'shippingAddressObj');
      this.$message.success('地址更新成功！');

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
        this.handleQueryInfoByCode(this.formData.code,this.statusTabsObj.activeStatus, true)
        // 调用单一更新分组
        // if(parentItem){
        //   this.refrashTableRows(item, parentItem)
        // }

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
      this.$set(parentItem, 'loadingFlg', true);
      setBuyQty( item.id,val).then(res=>{
        this.$set(parentItem, 'loadingFlg', false);
        this.$message.success('修改成功');
        // this.handleQueryInfoByCode(this.formData.code,'','', false);
        // 调用单一更新分组
        // if(parentItem){
        //   this.refrashTableRows(item, parentItem)
        // }
      }).catch(err=>{
        this.$set(parentItem, 'loadingFlg', false);
        this.loading = false;
      })
    },

    /**
     * 配对匹配修改
     * **/
    handleChBlur2(val,item, keys, parentItem){
      if (!val) {
        this.$set(parentItem, 'isUpdateFlag', false);
        this.$set(item, 'isStartEdit', false);
        if(item.productName1688) {
          item[keys] = item.baseProdcutName1688 || item.url1688 || '';
          delete item.baseProdcutName1688;
        }

        return
      }

      if(val === item[keys]) {
        this.$set(parentItem, 'isUpdateFlag', false);
        this.$set(item, 'isStartEdit', false)
        item[keys] = item.baseProdcutName1688 || item.url1688 || '';
        delete item.baseProdcutName1688;
        return
      }

      if(item.url1688 && val === item.url1688) {
        this.$set(parentItem, 'isUpdateFlag', false);
        this.$set(item, 'isStartEdit', false);
        item[keys] = item.baseProdcutName1688 || item.url1688 || '';
        delete item.baseProdcutName1688;

        return;
      }

      if((item.url1688 && val !== item.url1688) || !item.url1688){
        item.isChangeURL = true;
      }
      item.url1688 = val;
      item.productName1688 = val;
      const params = {
        url1688: val,
        productSku: item.sku,
        itemId: item.id
      };

      // 修改过程中需要添加一个当前行标记: 最终提交必须所有标记为 false 完成以后才可以提交,
      this.$set(this.formData.supplier1ProductList.find( item => item.id === parentItem.id), 'loadingFlg', true);
      /**
       * 1 1688
       * 2 不是1688
       * 3 / null ： 是1688但是是无效链接，但是这个接口我不会返回给你
       * **/
      addUrl1688RelSync(params).then( async res => {
        this.$set(this.formData.supplier1ProductList.find( item => item.id === parentItem.id), 'loadingFlg', false);
       // await this.refrashTableRows(item, parentItem);
        this.$set(item, 'isStartEdit', false);
        // res.data: 1=是1688, 2=不是1688, 3/null=是1688但是无效链接 99单属性需要执行getItem 刷新当前条数据
        this.$set(item, 'is1688Url', res.data !== 2);

        if(!res.data &&  res.msg === '该商品不支持在跨境渠道售卖'){
          this.$message.error(res.msg);
        }else{
          this.$message.success('1688商品链接修改成功');
        }
        // 如果是未下单不进行自动刷新
        if(['1', 1].includes(parentItem.status)){
          if(res.data === 99) {
            this.$set(this.formData.supplier1ProductList.find( item => item.id === parentItem.id), 'loadingFlg', true);
            getItem(item.id).then(res22 => {
              this.$set(this.formData.supplier1ProductList.find( item => item.id === parentItem.id), 'loadingFlg', false);
              const result22 = res22.data;
              const itemsBohs =  Object.assign(item, result22);
              this.formData.supplier1ProductList.forEach((parentItemCC, parentIndex)=>{
                if(parentItemCC.id === parentItem.id){
                  parentItemCC.items.forEach((skuItemCC3, skuIndexCC2)=>{
                    if(skuItemCC3.id === result22.id){
                      this.formData.supplier1ProductList[parentIndex].items.splice(skuIndexCC2, 1, itemsBohs)
                      console.log('属性替换2');
                    }
                  })
                }
              })
            
            if(item.failedMsg){
               clearFailedMsg(item.id).then((res)=>{
                this.handleClearFailedMsgResponse(res.data);
              })
            }
            }).catch(err => {
              this.$set(this.formData.supplier1ProductList.find( item => item.id === parentItem.id), 'loadingFlg', false);
            })
          }else {
            this.$message.success('映射好了，请手动更新分组后再下单');
            if(item.failedMsg){
              await clearFailedMsg(item.id).then((res)=>{
                this.handleClearFailedMsgResponse(res.data);
              })
            }
          }
        }else{
          if(item.failedMsg){
            await clearFailedMsg(item.id).then((res)=>{
              this.handleClearFailedMsgResponse(res.data);
            })
          }else{
            await this.refrashTableRows(item, parentItem);
          }
        }

         this.$set(parentItem, 'isUpdateFlag', false);
      }).catch(err =>{
        this.$set(this.formData.supplier1ProductList.find( item => item.id === parentItem.id), 'loadingFlg', true);
        this.$set(item, 'isStartEdit', false);
        this.$set(parentItem, 'isUpdateFlag', false);
      })
    },
    handleInternalRemarkBlur(val, row){
      const effectiveVal = val === '/' ? '' : val;
      const effectiveOriginal = row.internalRemark || '';
      if(effectiveVal === effectiveOriginal) return;
      const params = {
        itemId: row.id,
        internalRemark: effectiveVal
      };
      updateInternalRemark(params).then(res=>{
        this.$set(row, 'internalRemark', effectiveVal);
        this.$message.success('内部备注更新成功');
      }).catch(()=>{
        this.$message.error('内部备注修改失败');
      })
    },
    handleClearFailedMsgResponse(data){
        if(!data || !Array.isArray(data)) return;
        data.forEach(item => {
          item.loadingFlg = false;
          item.supplementRemarkLoading = false;
          item.status = item.status + '';
          item.remark1688Original = item.remark1688 || '';
          if(['1','2'].includes(item.status)){
            item.useCoupon = item.useCoupon ? item.useCoupon : this.formData.useCoupon;
            item.flowType = item.flowType ? item.flowType : this.formData.flowType;
          }
          if(['3','4'].includes(item.status)){
            item.flowType = item.flow;
          }
          item.isToggleHeight = true;
          if(item.groupNumber === '#NO_URL'){
            item.companyName = '以下商品需与1688商品进行配对，否则无法下单';
          }
          if(item.groupNumber === '#NO_BUY'){
            item.companyName = '以下商品使用余货仓库存，无需1688下单';
          }
          if(item.groupNumber === '#FAILED' && item.status === '1'){
            item.status = '5';
          }
        });
        this.formData.supplier1ProductList = data;
        let _this = this;
        this.$nextTick(()=>{
          let t = setTimeout(()=>{
            clearTimeout(t);
            data.forEach((items, indexs)=>{
              if(_this.$refs['tableRef'+ indexs]){
                _this.$refs['tableRef'+ indexs][0].doLayout();
              }
            })
          }, 500);
        });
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
          if (type === 'remark1688' && ['3', '4'].includes(item.status)) {
            item.remark1688 = info;
          }
        })
      }
    },
    // 已下单 / 已付款状态下补充留言
    handleSupplementRemark(item) {
      if (!['3', '4'].includes(String(item.status))) return;
      const current = (item.remark1688 == null ? '' : String(item.remark1688)).trim();
      const original = (item.remark1688Original == null ? '' : String(item.remark1688Original)).trim();
      if (current === original) {
        this.$message.warning('请更新留言后再补充');
        return;
      }
      if (current.length > 500) {
        this.$message.warning('留言内容不能超过500个字符');
        return;
      }
      this.$set(item, 'supplementRemarkLoading', true);
      tradeAddFeedbackApi({
        id: item.id,
        remark1688: current
      }).then(() => {
        this.$message.success('补充留言成功,新留言为' + current);
        this.$set(item, 'remark1688Original', current);
      }).catch(() => {
        // this.$message.error('补充留言失败');
        console.log('补充留言失败');
      }).finally(() => {
        this.$set(item, 'supplementRemarkLoading', false);
      });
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
      // this.match1688DialogData.url1688 = rowData.url1688;
      // this.match1688DialogData.productSku = rowData.sku;
      // this.match1688DialogData.show = true;
     this.loading = true;
      const params = {
        productSku: rowData.sku,
        url1688: rowData.url1688,
      };
      getProInfoApi(params).then(res => {
        this.loading = false;
        if (res.data === null) {
          const msg = res.msg || '';
          this.$message.error(msg);
          return;
        }
        if (!res.data || (typeof res.data === 'object' && Object.keys(res.data).length === 0)) {
          return;
        }
        this.match1688DialogData.url1688 = rowData.url1688;
        this.match1688DialogData.productSku = rowData.sku;
        this.match1688DialogData.show = true;
        this.match1688DialogData.preloadData = res.data;
      }).catch(error => {
        this.loading = false;
      })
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
     await updateGroupSkuInfo(params).then(res=>{
       parentItem.loadingFlg = false;
       this.handleQueryInfoByCode(this.formData.code,this.statusTabsObj.activeStatus,true,'',false);
      }).catch(err=>{
       parentItem.loadingFlg = false;
     })
    },

    /**
     * 1688配对回调 处理
     * **/
      getTableDataByMatch(modObj){

      // 链接地址更换进行分组 且必须是非未下单的
      if(this.tableRow.isChangeURL && ![1, '1'].includes(this.tableRowByParant.status)){
        if(this.tableRow.failedMsg){
          clearFailedMsg(this.tableRow.id).then((res)=>{
            this.handleClearFailedMsgResponse(res.data);
          })
        }else{
          this.refrashTableRows(this.tableRow, this.tableRowByParant);
        }
        return;
      }


      // 组装格式 颜色：白色；尺码：M（120斤-145斤）
      if(!modObj.data1 || modObj.data1.length === 0)return;
      let skAttrList = [];
      if(modObj.data1.length > 0){
        modObj.data1.forEach(item=>{
          skAttrList.push(`${item.type}:${item.name}`);
        })
      }
      let skAttrListStr = skAttrList.join(';');
      //1. 调用新接口
      //2. 刷新当前item

      let params = {
        id: this.tableRow.id,
        skuAttr: skAttrListStr,
        img1688: modObj.data2?.skuImageUrl || modObj.data2?.image1688 || this.tableRow.img1688,
        specId: modObj.data2?.specId || this.tableRow.specId,
        productName1688: modObj.data2?.subject || '',
        url1688: modObj.data2?.link || ''
      };
      this.$set(this.formData.supplier1ProductList.find( item => item.id === this.tableRowByParant.id), 'loadingFlg', true);
      update1688Mapping(params).then( res => {
        const fetchItem = ()=>{
          getItem(this.tableRow.id).then(res2=>{
            this.$set(this.formData.supplier1ProductList.find( item => item.id === this.tableRowByParant.id), 'loadingFlg', false);
            const result = res2.data;
            // 如果当前行的属性是从无到有也需要分组
            console.log(this.tableRow, '当前操作行');
            if(this.tableRow.is1688Url && this.tableRow.skuAttr){
              this.formData.supplier1ProductList.forEach((parentItem, parentIndex)=>{
                if(parentItem.id === this.tableRowByParant.id){
                  parentItem.items.forEach((skuItem, skuIndex)=>{
                    if(skuItem.id === result.id){
                      this.formData.supplier1ProductList[parentIndex].items.splice(skuIndex, 1, result)
                    }
                  })
                }
              })
            }
            // 如果当前行是1688链接，且属性为空，非未下单 时则进行分组
            if(this.tableRow.is1688Url && !this.tableRow.skuAttr && ![1, '1'].includes(this.tableRowByParant.status)){
              this.refrashTableRows(this.tableRow, this.tableRowByParant);
            }
            // 如果当前行是1688链接，且属性为空，未下单 时则不进行分组直接替换属性
            if(this.tableRow.is1688Url && !this.tableRow.skuAttr && [1, '1'].includes(this.tableRowByParant.status)){
              this.formData.supplier1ProductList.forEach((parentItem, parentIndex)=>{
                if(parentItem.id === this.tableRowByParant.id){
                  parentItem.items.forEach((skuItem, skuIndex)=>{
                    if(skuItem.id === result.id){
                      this.formData.supplier1ProductList[parentIndex].items.splice(skuIndex, 1, result)
                      console.log('属性替换2');
                    }
                  })
                }
              })
            }
          }).catch(err=>{
            this.$set(this.formData.supplier1ProductList.find( item => item.id === this.tableRowByParant.id), 'loadingFlg', false);
          })
        };
        if(this.tableRow.failedMsg){
          clearFailedMsg(this.tableRow.id).then((res)=>{
            this.handleClearFailedMsgResponse(res.data);
          })
        }else{
          fetchItem();
        }
      }).catch(err=>{
        this.$set(this.formData.supplier1ProductList.find( item => item.id === this.tableRowByParant.id), 'loadingFlg', false);
      })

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
       params.addr.address = this.formData.addr.address + pjStr;
       let isPreviewComp = true;
       params.selectedConcat = this.handleSaveAddressByFlg();
     await previewOrder(params).then(res=>{
        prantItems.loadingFlg = false;
        this.handleSaveAddr(); // 保存收货地址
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
        this.statusTabsObj.tabsList.unshift({dictValue: '0', dictLabel: '全部'});
        this.statusTabsObj.tabsList.push({dictValue: '5', dictLabel: '异常'});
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
     this.handleQueryInfoByCode(this.formData.code,this.statusTabsObj.activeStatus, true);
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
        let order2Number = this.formData.supplier1ProductList.filter(e=>{return e.status === '2'})
        this.formData.totalZl = order2Number.length || 0;
      })
    },
    /**
     * AI 自动配对
     * */
    handleClickMatchByAI(){
      if(this.formData.supplier1ProductList.length === 0){
        this.$message.warning('暂无可用数据.');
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
        this.loading = false;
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
      // let isPreviewItem = true;
      await this.handleClickPreview(parantItem);
      // if(!isPreviewItem)return;
      let isExit = true;
      // 调用获取失败SKU信息,如果有走弹框确认是否过滤;否则继续执行
      let errorListByPres = await this.handlePreviewCompleteError([parantItem]);
      if(errorListByPres && errorListByPres.length > 0){
        isExit = false;
        const skuListToStr  =  errorListByPres.map(e=>e.sku).join(',');
        try {
          await this.$confirm(`<span style="color: red;">${skuListToStr}</span> 1688商品缺货，点击" <span style="color: #0D8AFF;">确定</span> "会自动过滤后，再继续下单，点击" <span style="color: #0D8AFF;">取消</span> "则继续1688下单。`, '提示', {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            dangerouslyUseHTMLString: true,
            type: 'warning'
          })
          await this.handlePreviewCompleteFilter(errorListByPres);
          this.$message.success('过滤完成');
          if(parantItem.items.length === errorListByPres.length){
            isExit = false;
            this.$message.warning('暂无可用订单');
            await this.handleQueryInfoByCode(this.formData.code,this.statusTabsObj.activeStatus, true);
            return
          }
          await this.handleQueryInfoByCode(this.formData.code,this.statusTabsObj.activeStatus, true);
          isExit = true;
        } catch (cancel) {
          isExit = true;
        }

      }
      if(!isExit)return;
      // 更新parantItem
      let SubmitItem = null;
      this.formData.supplier1ProductList.forEach(item=>{
        if(item.id === parantItem.id){
          SubmitItem = JSON.parse(JSON.stringify(item));
        }
      })
      console.log('实际下单用的', SubmitItem);
      this.OrderConfirmationDialogObj.show = true;
      this.OrderConfirmationDialogObj.ids = [SubmitItem.id];
      this.OrderConfirmationDialogObj.isByMores = false;
      this.OrderConfirmationDialogObj.modalInfoObj = SubmitItem;
      this.OrderConfirmationDialogObj.modalInfoObj.productInfos = SubmitItem.items;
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
        this.handleQueryInfoByCode(this.formData.code, this.statusTabsObj.activeStatus,true,'', false);

      }).catch(err=>{
        this.cancelOrderDialogVisible = false;
      })

    },

    /**
     * 取消订单弹框关闭
     */
    handleCancelOrderCancel() {
      this.currentCancelOrder = '';
      this.cancelOrderDialogVisible = false;
    },

   /**
    * 下单确认完成 下单(批量下单)
    * **/
   async handleOrderConfirmation(isByMores){
      if(!isByMores){
        this.loading = true;
        //自动检查并处理地址拼接问题
        let parentItem = this.OrderConfirmationDialogObj.modalInfoObj;
        let pjStr = this.handleResetAddress(parentItem);
        this.OrderConfirmationDialogObj.modalInfoObj.addr = JSON.parse(JSON.stringify(this.formData.addr));
        this.OrderConfirmationDialogObj.modalInfoObj.addr.address = this.formData.addr.address + pjStr;
        this.OrderConfirmationDialogObj.modalInfoObj.selectedConcat = this.handleSaveAddressByFlg();
        createOrder(this.OrderConfirmationDialogObj.modalInfoObj).then(res=>{
          this.handleSaveAddr(); // 保存当前地址信息
          this.loading = false;
          this.OrderConfirmationDialogObj.show = false;
          this.OrderConfirmationDialogObj.ids = [];
          this.OrderConfirmationDialogObj.modalInfoObj = {};
          this.$message.success('下单成功');
          this.handleCheckSurplusByItem(parentItem);
          this.handleQueryInfoByCode(this.formData.code, this.statusTabsObj.activeStatus,true,'', false);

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
          this.OrderConfirmationDialogObj.availableList.forEach(eet=>{
            eet.selectedConcat = this.handleSaveAddressByFlg();
          })

          let lenNum = this.OrderConfirmationDialogObj.availableList.length;
          /*************** web works 批量下单 ***********************/
          if(lenNum >= this.batchRequstMultObj.batchStartNumber){
            this.batchRequstMultObj.processing = true;
            this.batchRequstMultObj.progress = 0;
            this.batchRequstMultObj.progressStatus = '';
            this.batchRequstMultObj.result = { summary: null, details: [] };
            const paramsBatch = {
              config: {
                url: '/admin/order/1688/batchCreateOrder',  // 接口地址（会自动拼接 baseURL）
                method: 'post',
                data: this.OrderConfirmationDialogObj.availableList,
              },
              batchSize: 10,     // 每组20条（默认20，可不传）
              workerCount: Math.ceil(lenNum / 10),    // 5个线程（默认5，可不传）
              debug: false,
            };
            // 创建实例（可自定义参数）
            this.batchRequstMultObj.mtRequest = new MultiThreadBatchRequest({
              retryCount: 1,            // 失败重试3次
              timeout: 30000            // 超时30秒
            })
            console.time('批量处理')
            try{
              const batchRes = await this.batchRequstMultObj.mtRequest.execute(paramsBatch, (progress) => {
                // 实时进度回调
                this.batchRequstMultObj.progress = progress.percentage
                console.log(`进度: ${progress.percentage}%，已完成: ${progress.completed}/${progress.total}`)
              })

              // 处理结果
              this.batchRequstMultObj.result.summary = {
                totalBatches: batchRes.totalBatches,
                success: batchRes.success,
                failedBatches: batchRes.failedBatches,
                successBatches: batchRes.successBatches
              }
              this.batchRequstMultObj.result.details = batchRes.data;

              this.batchRequstMultObj.progress = 100;
              this.batchRequstMultObj.progressStatus = batchRes.failedBatches > 0 ? 'warning' : 'success';

              this.$message.success(`批量处理完成，批次数: ${batchRes.totalBatches}, 成功数: ${batchRes.successBatches}, 失败数:${batchRes.failedBatches}`);
              console.log('处理结果:' ,batchRes);
              // 处理失败项（可选：自动重试失败项）
              if (batchRes.failedBatches > 0) {
                const failedItems = batchRes.data.filter(item => !item.success);
                console.log('失败项:', failedItems)
                // 可以在这里实现失败项的单独处理逻辑
              }

              // 处理成功项
              const resultbatch = batchRes.data;
              this.handleSaveAddr(); // 保存当前地址信息
              _this.$message.success('一键下单成功');
              this.handleQueryInfoByCode(this.formData.code, this.statusTabsObj.activeStatus,true,'', false);
            }
            catch (error) {
              this.batchRequstMultObj.progressStatus = 'exception';
              this.$message.error('批量处理失败: ' + error.message);
            }
            finally {
              this.loading = false;
              this.batchRequstMultObj.processing = false;
              console.timeEnd('批量处理')
            }
            return
          }
          /**************************************/

          batchCreateOrder(this.OrderConfirmationDialogObj.availableList).then(res=>{
              this.loading = false;
             this.handleSaveAddr(); // 保存当前地址信息
              _this.$message.success('一键下单成功');
            this.handleQueryInfoByCode(this.formData.code, this.statusTabsObj.activeStatus,true,'', false);
          }).catch(err=>{
            this.loading = false;
            _this.$message.warning('一键下单失败');
          })
        }



      }


   },
    /**
     * TABS 切换
     * **/
    handleTabsClick(item){
      this.statusTabsObj.activeStatus = item.dictValue;
      this.handleQueryInfoByCode(this.formData.code,this.statusTabsObj.activeStatus,true);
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
          this.handleQueryInfoByCode(this.formData.code,this.statusTabsObj.activeStatus,true,'', false);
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
        // 只对未下单 和下单中 no_url，仅作检测，不修改页面数据
        const checkList = this.supplier1ProductListBase.filter((item)=>{
          return !['3','4'].includes(item.status) && item.groupType !== 'NO_URL'
        });
        checkList.forEach((item)=> {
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
            type: 'info',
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
            type: 'info',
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
          type: 'info',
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
      let styleCodeList = [];
      paramsObj.items.forEach((ite, index)=>{
        styleCodeList.push(ite.styleCode);
      })
      styleCodeList = [...new Set(styleCodeList)];
      styleCodeList.forEach((ite, index)=>{
        if(index > 0){
          // ite 只取K和K后面的部分(K要忽略大小写并统一转为大写), 没有k时取全部
          ite = ite.toUpperCase();
          let rest = ite.match(/K\d+$/i);
          if(rest){
            strSkuList.push(rest[0]);
          }else {
            strSkuList.push(ite);
          }
        }
      })
      strSku = strSkuList.join('');
      console.log(`拼接控制查看:`, this.formData.autoFillAddress, this.formData.useDefaultAddress, this.formData.useCompanyAddress);
      let str1 = `${this.formData.autoFillAddress?(this.formData.cusCode?'-' + this.formData.cusCode:''): ''}`;
      let str2 = `${this.formData.useDefaultAddress?(this.formData.code?'-' + this.formData.code:''): ''}`;
      let str3 = `${this.formData.useCompanyAddress?(obj?'-' + styleCodeList[0] +  strSku:''): ''}`;
      pjStr =  str1 + str2 + str3;
      console.log(`拼接结果查看:`,obj, `str1:${str1}, str2:${str2}, str3:${str3}`);
      return pjStr;
    },
    /**
     * 更多货源列表为空时刷新
     * **/
    async handleMoreSourceDialog(moreSourceObj){
      let params = {
        id: this.tableRow.id,
        skuAttr: moreSourceObj.data?.name,
        img1688: this.tableRow.img1688,
        specId: moreSourceObj.data?.specId,
        productName1688: moreSourceObj.data?.productInfo1688 || '',
        url1688: moreSourceObj.data?.url1688 || ''
      };
      let _this = this;
      console.log(moreSourceObj, 'moreSourceObjm')
      switch (moreSourceObj.type){
        case 'setAttrSku': // 更新属性
          this.$set(this.formData.supplier1ProductList.find( item => item.id === this.tableRowByParant.id), 'loadingFlg', true);
          update1688Mapping(params).then(res=>{
            getItem(this.tableRow.id).then(res2 => {
              this.$set(this.formData.supplier1ProductList.find( item => item.id === this.tableRowByParant.id), 'loadingFlg', false);
              const result = res2.data;
              this.formData.supplier1ProductList.forEach((parentItem, parentIndex)=>{
                if(parentItem.id === this.tableRowByParant.id){
                  parentItem.items.forEach((skuItem, skuIndex)=>{
                    if(skuItem.id === result.id){
                      this.formData.supplier1ProductList[parentIndex].items.splice(skuIndex, 1, result)
                      console.log('属性替换');
                    }
                  })
                }
              })
            }).catch(err=>{
              this.$set(this.formData.supplier1ProductList.find( item => item.id === this.tableRowByParant.id), 'loadingFlg', false);
            })
          }).catch(err=>{
            this.$set(this.formData.supplier1ProductList.find( item => item.id === this.tableRowByParant.id), 'loadingFlg', false);
          })
          break;
        case 'setTheDefault': // 设置默认链接
          // 非未下单的才执行自动分组
          if(!['1', 1].includes(this.tableRowByParant.status)){
            await this.refrashTableRows(this.tableRow, this.tableRowByParant);
          }else {
            //   let t = setTimeout(() => {
            //     clearTimeout(t);
            //     _this.$message.warning('已修改默认链接, 请手动更新分组');
            //   }, 300)
            // }
            this.$set(this.formData.supplier1ProductList.find( item => item.id === this.tableRowByParant.id), 'loadingFlg', true);
            update1688Mapping(params).then(res=>{
              getItem(this.tableRow.id).then(res2 => {
                this.$set(this.formData.supplier1ProductList.find( item => item.id === this.tableRowByParant.id), 'loadingFlg', false);
                const result = res2.data;
                this.formData.supplier1ProductList.forEach((parentItem, parentIndex)=>{
                  if(parentItem.id === this.tableRowByParant.id){
                    parentItem.items.forEach((skuItem, skuIndex)=>{
                      if(skuItem.id === result.id){
                        this.formData.supplier1ProductList[parentIndex].items.splice(skuIndex, 1, result)
                        console.log('属性替换');
                      }
                    })
                  }
                })
              }).catch(err=>{
                this.$set(this.formData.supplier1ProductList.find( item => item.id === this.tableRowByParant.id), 'loadingFlg', false);
              })
            }).catch(err=>{
              this.$set(this.formData.supplier1ProductList.find( item => item.id === this.tableRowByParant.id), 'loadingFlg', false);
            })
          }
          break;
        case 'setAttrSkuByPd': // 配对更换属性
          if(moreSourceObj.data){
            this.getTableDataByMatch(moreSourceObj.data)
          }
          break;
        default:
          return
      }

      // 根据具体操作来决定
      // 设置默认链接 删除默认链接 更多货源清空  更新分组
      // 默认链接属性修改 刷新属性
      // 其他不执行

      // 执行更新分组 最后刷新页面
      // await this.refrashTableRows(this.tableRow, this.tableRowByParant);
      // this.handleQueryInfoByCode(this.formData.code);
    },

    /** 刷新订单 更新分组 (统一) **/
    async reFrashOrder(){
      let _this = this;
      // 所有订单状态为1 / 2的订单 循环调用预览接口
      if(this.formData.supplier1ProductList.length === 0){
        this.$message.warning('暂无可用数据.');
        return
      }
      let arrs = this.formData.supplier1ProductList.filter(item =>{
        item.status = item.status + '';
        return !['3','4'].includes(item.status)
      });
      let ids = arrs.map(item => item.id);
      if(ids.length === 0)return;
      await this.handleQueryInfoByCode(this.formData.code,this.statusTabsObj.activeStatus,true,'', false); // 刷新数据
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
          // groupNumber = #FAILED && status = 1;  改为状态5
          if(item.groupNumber === '#FAILED' && item.status === '1'){
            item.status = '5';
          }
        })
        this.formData.supplier1ProductList = this.formData.supplier1ProductList.concat(res.data);
        // 更新下单数
         this.getPlaceOrderInfo();
        // 更新表格样式 doLayout()
        let t = setTimeout(()=>{
          clearTimeout(t);
          this.formData.supplier1ProductList.forEach((items, indexs)=>{
            _this.$refs['tableRef'+ indexs][0].doLayout();
          })
        }, 1500)
         this.loading = false;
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
     * 1688商品信息输入框聚焦
     * **/
    handleFouce2(val,item, keys, parentItem){
      if(item.productName1688) {
        const itemBase = JSON.parse(JSON.stringify(item));
        item.baseProdcutName1688 = itemBase.productName1688;
        // 下单中时,产品名称为中文的自动改为链接地址
        // if (!['1',1].includes(parentItem.status)) {
        //   item[keys] = item.url1688 || item.productName1688 || '';
        // }
        item[keys] = item.url1688 || item.productName1688 || '';
      }

      // 未下单 下单中输入激活 禁止执行AI自动配对
      this.$set(parentItem, 'isUpdateFlag', true);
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
          this.handleQueryInfoByCode(this.formData.code,this.statusTabsObj.activeStatus, true);
        })
      }

    },
    // 保存当前地址拼接勾选状态
    handleSaveAddressByFlg(){
      // selectedConcat
      return [this.formData.autoFillAddress, this.formData.useDefaultAddress,this.formData.useCompanyAddress]
    },
    /**
     * 采购单号回车多选 弹框触发
     * **/
    mulHandleQuery(data, status){
      if (!data) {
        this.mulSearchDialogData.show = true;
      } else {
        this.handleQueryInfoByCode(data,status,true);
      }
    },
    /**
     * 多选弹框确认
     * **/
    saveMulSearch(data){
      const strInfo = data.replace(/[，\n]/g, ",");
      this.formData.code = strInfo.split(',').join('-');
      this.handleQueryInfoByCode(this.formData.code,this.statusTabsObj.activeStatus,true);
      this.mulSearchDialogData.show = false;
      this.$refs['orderForm'].validateField('code')
    },
    /**
     * 开启编辑标识
     * **/
    handleEditStart(flg, item){
      if(flg){
        this.$set(item, 'isStartEdit', true);
      }
    },
    /**
     * 保存地址信息
     * **/
    handleSaveAddr(){
      let params = {
        code: this.formData.code,
        addr: JSON.parse(JSON.stringify(this.formData.addr)),
        selectedConcat: this.handleSaveAddressByFlg(),
      };
      if(!params.code || !params.addr)return
      saveAddrBase(params).then(res=>{
        console.log(`⭐保存地址成功`);
      })
    },
    /**
     * 获取地址信息
     * **/
    async getSaveAddr(){
      if(this.formData.code){
        // 先重置地址信息
        this.formData.addr = {
          fullName: '',
          mobilePhone: '',
          addressCodeText: '',
          townText: '', // 城镇
          address: '',
        };
        await getAddrBase(this.formData.code).then(res=>{
          if(res.data && res.data.addr){
            this.formData.addr = res.data.addr;
            if(res.data.selectedConcat && res.data.selectedConcat.length > 0){
              this.formData.autoFillAddress = res.data.selectedConcat[0];
              this.formData.useDefaultAddress = res.data.selectedConcat[1];
              this.formData.useCompanyAddress = res.data.selectedConcat[2];
            }
            if(!this.formData.addr.mobilePhone){
              this.$set(this.formData.addr, 'mobilePhone', res.data.addr.mobile)
            }
            // if(res.data.addr.addressBase){
            //   this.formData.addr.address = res.data.addr.addressBase;
            // }
          }
        })
      }
    },
    /**
     * 预览完成 获取失败的SKU列表
     * @data: 预览入参数组
     * **/
    async handlePreviewCompleteError(data){
       if(!data || (Array.isArray(data) && data.length === 0))return
      const params = data.map(e=>e.id);
       try {
         const result = await listFailedItem(params);
         return result.data;
       }
       catch (err){
         return false
       }
    },
    /**
     * 预览完成 自动过滤失败的SKU列表
     * @data: items 数组下 的id入参数组
     * **/
    async handlePreviewCompleteFilter(data){
      if(!data || (Array.isArray(data) && data.length === 0))return;
      let arrList = [];
      data.forEach((item)=>{
        arrList.push(item.id);
      })
       try {
         const result = await setFailedGroup(arrList);
         return result.data;
       }
       catch (e) {
         return false
       }
    },
    /**
     * 一键取消所有分组
     * **/
    removeOrder(){
      let arrs = this.formData.supplier1ProductList.filter(item=>['3'].includes(item.status));
      let _this = this;
      //根据arrs数组长度,循环调用 取消下单 间隔1s 调用一次
      for(let i = 0; i < arrs.length; i++){
        let obj = arrs[i];
        let params = {
          id: obj.id,
          reason: "other",
          remark: ""
        }
        let t = setTimeout(()=>{
          cancelOrder(params).then(resj=>{
            _this.$message.success('订单取消成功');
          })
        }, 1000 * (i + 1))

      }

    },
    /**
     * 按款分组的 - row
     * **/
    handleComByRow(val, row){
      switch (val) {
        case "confirm":
          this.$confirm('请确认要按款式编码分组吗？', '按款分组确认', {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning'
          }).then(() => {
            this.$set(row, 'loadingFlg', true);
            groupByStyleCode([row.id]).then(res=>{
              this.$set(row, 'loadingFlg', false);
              this.handleQueryInfoByCode(this.formData.code, this.statusTabsObj.activeStatus,true);
              this.$message({ type: 'success', message: '操作成功!' });
            }).catch(err=>{
              this.$set(row, 'loadingFlg', false);
            })
          }).catch(() => {
            this.$message({ type: 'info', message: '已取消操作'});
          });
          break;
        case "cancel":
          this.$confirm('请确认要取消按款式编码分组吗？', '按款分组确认', {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning'
          }).then(() => {
            this.$set(row, 'loadingFlg', true);
            cancelGroupByStyleCode([row.id]).then(res=>{
              this.$set(row, 'loadingFlg', false);
              this.handleQueryInfoByCode(this.formData.code, this.statusTabsObj.activeStatus,true);
              this.$message({ type: 'success', message: '操作成功!' });
            }).catch(err=>{
              this.$set(row, 'loadingFlg', false);
            })
          }).catch(() => {
            this.$message({ type: 'info', message: '已取消操作'});
          });
          break;
        default:
          return
      }
    },
    /**
     * 按款分组 -批量
     * **/
    handleComByArray(val){
      if(this.formData.supplier1ProductList.length === 0){
        this.$message({ type: 'warning', message: '暂无可用数据.' });
        return;
      }
      switch (val) {
        case "confirm":
          this.$confirm('请确认要按款式编码分组吗？', '按款分组确认', {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning'
          }).then(() => {
            let arr = this.formData.supplier1ProductList.filter(item=>['2'].includes(item.status));
            let ids = arr.map(e=>e.id);
            this.loading = true;
            groupByStyleCode(ids).then(res=>{
              this.loading = false;
              this.handleQueryInfoByCode(this.formData.code,this.statusTabsObj.activeStatus, true);
              this.$message({ type: 'success', message: '操作成功!' });
            }).catch(err=>{
              this.loading = false;
            })
          }).catch(() => {
            this.$message({ type: 'info', message: '已取消操作'});
          });
          break;
        case "cancel":
          this.$confirm('请确认要取消按款式编码分组吗？', '按款分组确认', {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning'
          }).then(() => {
            let arr = this.formData.supplier1ProductList.filter(item=>['2'].includes(item.status));
            let ids = arr.map(e=>e.id);
            this.loading = true;
            cancelGroupByStyleCode(ids).then(res=>{
              this.loading = false;
              this.handleQueryInfoByCode(this.formData.code,this.statusTabsObj.activeStatus, true);
              this.$message({ type: 'success', message: '操作成功!' });
            }).catch(err=>{
              this.loading = false;
            })
          }).catch(() => {
            this.$message({ type: 'info', message: '已取消操作'});
          });
          break;
        default:
          return
      }
    },
    // 多属性按钮点击
    handleMultiAttrblt(item, parantItem){
      console.log(item, parantItem);
      this.multiSearchDialogData.show = true;
      this.multiSearchDialogData.productSku = item.sku;
      this.multiSearchDialogData.relId = item.relId;
    }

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

      // 红色主题
      .red-theme {
        background: #F56C6C;
        color: white;
        &::after{
          border-bottom: 60px  solid #F56C6C;   /* 蓝色 */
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
  padding: 0 !important;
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
  flex:1;
  margin: 0 5px;
  box-sizing: border-box;
}
.suppliertext-overflow{
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.faildmag-box{
  font-size: 12px;
  color: red;
  width: 100%;
  white-space: nowrap;
  text-overflow: ellipsis;
  overflow: hidden;
}
.divisonepsals{
  width: 100%;
  text-align: center;
  font-size: 12px;
  padding: 0;
  margin: 0;
  color: #E6A23C
}
.surptit-span{
  ::v-deep .cellspan-p{
    height: 19px;
    line-height: normal;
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
.infomag-box{
  width: 100%;
  white-space: nowrap;
  text-overflow: ellipsis;
  overflow: hidden;
}
.caigbox{
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
}
</style>

