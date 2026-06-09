<!--报价单新增/编辑/详情 - 重构版本-->
<template>
  <div
    class="quotation-page"
    :class="{ 'is-preview-archive': isPreviewArchiveMode }"
    v-loading="loadings"
  >
    <!-- 左侧导航 -->
    <div class="sidebar-nav">
      <div class="nav-title">{{ navTitleText }}</div>
      <div class="nav-list">
        <div
          v-for="item in navItems"
          :key="item.key"
          class="nav-item"
          :class="{ active: currentSection === item.key }"
          @click="scrollToSection(item.key)"
        >
          <i :class="item.icon"></i>
          <span>{{ item.title }}</span>
        </div>
      </div>
    </div>
    <!-- 主内容区域 -->
    <div class="main-content">
      <!-- 汇率与价卡更新提醒 -->
      <transition name="update-reminder-fade">
        <div v-if="updateReminderVisible" class="update-reminder-card">
          <div class="update-reminder-header">
            <i class="el-icon-warning-outline update-reminder-icon"></i>
            <span class="update-reminder-title">温馨提示</span>
            <i class="el-icon-close update-reminder-close" @click="updateReminderVisible = false"></i>
          </div>
          <div class="update-reminder-body">
            <div class="update-reminder-label">检测到以下变更：</div>
            <ul class="update-reminder-list">
              <template v-if="updateReminderInfo.exchangeRateChanged || updateReminderInfo.exchangeRMBRateChanged">
                <li v-if="updateReminderInfo.exchangeRateChanged">
                  汇率：{{updateReminderInfo.currencyName}}→美元，从 {{ updateReminderInfo.oldExchangeRate }} 调整为 {{ updateReminderInfo.newExchangeRate }}
                </li>
                <li v-if="updateReminderInfo.exchangeRMBRateChanged">
                  汇率：{{updateReminderInfo.currencyName}}→人民币，从 {{ updateReminderInfo.oldExchangeRMBRate }} 调整为 {{ updateReminderInfo.newExchangeRMBRate }}
                </li>
              </template>
              <li v-for="card in updateReminderInfo.priceCardChanges" :key="card.smCode">
                价卡 {{ card.smCode }} 更新为：{{ card.newDisplayName }}
              </li>
            </ul>
            <div class="update-reminder-confirm-text">确认一键更新为最新信息</div>
          </div>
          <div class="update-reminder-footer">
            <el-button
              type="primary"
              size="mini"
              :loading="updateConfirmLoading"
              @click="handleConfirmUpdate"
            >确定更新</el-button>
          </div>
        </div>
      </transition>

      <el-form
        :model="formData"
        :rules="rules"
        ref="ruleForm"
        label-width="98px"
        class="quotation-form"
      >
        <!-- 报价类型和币种选择区域 -->
        <div class="header-section">
          <el-row :gutter="20">
            <el-col :span="12">
              <div class="section-title">报价类型</div>
              <el-radio-group v-model="formData.location" @change="handleChangeLocation" :disabled="isDisabled">
                <el-radio v-for="(item,index) in locationOptions" :key="index"
                          :label="item.dictValue">{{ item.dictLabel }}
                <span v-if="item.remark">({{ item.remark }})</span>
                </el-radio>
              </el-radio-group>
              <!--是否大货-->
              <span v-if="formData.location === 'CN'" class="dhbox-checkout-btn">
                <el-checkbox v-model="formData.largeCargo">是否大货</el-checkbox>
              </span>
            </el-col>
            <el-col :span="12">
              <div class="section-title">币种</div>
              <el-select
                v-model="formData.currency"
                size="mini"
                placeholder="请选择币种"
                clearable
                filterable
                :disabled="isDisabled"
                style="width: 100%"
                @change="currencyChange"
                @focus="onFieldFocus('currency')"
                @blur="onFieldBlur('currency')"
                @visible-change="(v) => !v && onFieldBlur('currency')"
              >
                <el-option
                  v-for="item in currenOptions"
                  :value="item"
                  :label="item"
                  :key="item"
                />
              </el-select>
            </el-col>
          </el-row>
        </div>

        <!-- 折叠面板 -->
        <el-collapse v-model="activeCollapse" class="quotation-collapse">

          <!-- 基础信息 -->
          <el-collapse-item title="基础信息" name="basic" ref="basic">
            <template #title>
             <div class="collagebox-item">
               <div class="collapse-title">
                 <span>基础信息</span>
               </div>
               <div class="collagebox-item-ri">{{ activeCollapse.includes('basic')?'收起':'展开' }}
               <i :class="activeCollapse.includes('basic')?'el-icon-arrow-up':'el-icon-arrow-down'"></i>
               </div>
             </div>
            </template>

            <el-row :gutter="10">
              <el-col :span="12" v-if="isEdit">
                <el-form-item label="报价编号" prop="quotationNo" >
                  <el-input
                    v-model="formData.quotationNo"
                    placeholder="请输入报价编号"
                    disabled
                    size="mini"
                    class="form-input"
                  />
                </el-form-item>
              </el-col>

              <el-col :span="12">
                <el-form-item label="报价状态" prop="status">
                    <span> {{ getDictLabel(formData.status, quoStatusOptions) }}</span>
                </el-form-item>
              </el-col>

              <el-col :span="12">
                <el-form-item label="客户代码" prop="cusCode" required >
                  <el-select
                    v-model="formData.cusCode"
                    filterable
                    placeholder="请输入客户代码"
                    clearable
                    :disabled="isDisabled"
                    class="edpwidth"
                    allow-create
                    size="mini"
                    @change="changeCusCode"
                    @clear="clearCusCode"
                    @focus="onFieldFocus('cusCode')"
                    @blur="onFieldBlur('cusCode')"
                    @visible-change="(v) => !v && onFieldBlur('cusCode')"
                  >
                    <el-option
                      v-for="item in cusOptions"
                      :key="item.value"
                      :label="item.cusCode"
                      :value="item.cusCode"
                    >
                    </el-option>
                  </el-select>
                  <span class="fitem-span">{{
                      filled === "" ? "" : filled ? "已成交" : "未成交"
                    }}</span>
                </el-form-item>
              </el-col>

              <el-col :span="12">
                <el-form-item label="业务开发人员" prop="busUserId">
                  <el-select
                    v-model="formData.busUserId"
                    placeholder="请选择业务开发人员"
                    class="form-input"
                    clearable
                    size="mini"
                    :disabled="isDisabled"
                    filterable
                  >
                    <el-option
                      v-for="(item, index) in businessOptions"
                      :key="index"
                      :label="item.nickName"
                      :value="item.userId"
                    />
                  </el-select>
                </el-form-item>
              </el-col>
            </el-row>
          </el-collapse-item>

          <!-- 报价需求 -->
          <el-collapse-item title="报价需求" name="requirement" ref="requirement">
            <template #title>
              <div class="collagebox-item">
                <div class="collapse-title">
                  <span>报价需求</span>
                </div>
                <div class="collagebox-item-ri">{{ activeCollapse.includes('requirement')?'收起':'展开' }}
                  <i :class="activeCollapse.includes('requirement')?'el-icon-arrow-up':'el-icon-arrow-down'"></i>
                </div>
              </div>
            </template>

            <el-row :gutter="20">
              <el-col :span="24">
                <el-form-item label="产品链接">
                  <div class="display-flex cpljbox">
                    <el-input
                      v-model="formData.productUrlPlate"
                      placeholder="请输入需要报价的产品链接"
                      clearable
                      v-trim
                      size="mini"
                      :readonly="isDisabled"
                      class="cpljbox-inp"
                    >
                      <template #append v-if="!isDisabled">
                        <i class="el-icon-link cpljbox-btn"
                           @click="openUrl(formData.productUrlPlate)"></i>
                      </template>
                    </el-input>
                    <div class="form-checkbox" v-if="!isDisabled">
                      <el-switch
                        v-model="formData.acceptSimilarProducts"
                        active-text="是否接受类似产品"
                      />
                    </div>
                  </div>

                </el-form-item>
              </el-col>

              <el-col :span="24">
                <el-form-item label="平台SKU">
                  <div class="sku-input-group">
                    <el-input
                      v-model="formData.plateSku"
                      placeholder="请输入平台SKU"
                      clearable
                      size="mini"
                      v-if="!isDisabled"
                      class="sku-input"
                      @keyup.enter.native="addPlateSku"
                      @blur="addPlateSku"
                    />
                    <el-tag
                      :closable="!isDisabled"
                      @close="handleCloseBySkutag(item)"
                      v-for="(item, index) in plateSkus" :key="index" type="info">{{ item }}</el-tag>
                  </div>
                </el-form-item>
              </el-col>

              <el-col :span="8">
                <el-form-item label="目标价格">
                  <el-input
                    v-model="formData.targetPrice"
                    placeholder="请输入目标价格"
                    clearable
                    v-trim
                    size="mini"
                    :readonly="isDisabled"
                  />
                </el-form-item>
              </el-col>

              <el-col :span="8">
                <el-form-item label="日均单量">
                  <el-input
                    v-model="formData.dailyAverageOrders"
                    placeholder="请输入日均单量"
                    clearable
                    v-trim
                    size="mini"
                    :readonly="isDisabled"
                  />
                </el-form-item>
              </el-col>

              <el-col :span="8">
                <el-form-item label="合作方式">
                  <el-select
                    v-model="formData.cooperationType"
                    placeholder="请选择合作方式"
                    clearable
                    size="mini"
                    :disabled="isDisabled"
                    filterable
                    class="form-select"
                  >
                    <el-option
                      v-for="item in collaborationModeOptions"
                      :key="item.dictValue"
                      :label="item.dictLabel"
                      :value="item.dictValue"
                    />
                  </el-select>
                </el-form-item>
              </el-col>

              <el-col :span="12">
                <el-form-item label="是否需要税费">
                  <el-switch
                    size="mini"
                    v-model="formData.taxesRequired"
                    :disabled="isDisabled"
                    @change="handleChangeTaxesraquired"
                  />
                </el-form-item>
              </el-col>

              <el-col :span="24">
                <el-form-item label="其他描述">
                  <el-input
                    type="textarea"
                    clearable
                    :autosize="{ minRows: 3, maxRows: 4 }"
                    placeholder="请输入其他描述"
                    v-model="formData.otherDes"
                    :maxlength="1000"
                    show-word-limit
                    :readonly="isDisabled"
                  />
                </el-form-item>
              </el-col>
            </el-row>
          </el-collapse-item>

          <!-- 商品信息 -->
          <el-collapse-item title="商品信息" name="product" ref="product">
            <template #title>
              <div class="collagebox-item">
                <div class="collapse-title">
                  <span>商品信息</span>
                </div>
                <div class="collagebox-item-ri">{{ activeCollapse.includes('product')?'收起':'展开' }}
                  <i :class="activeCollapse.includes('product')?'el-icon-arrow-up':'el-icon-arrow-down'"></i>
                </div>
              </div>
            </template>

            <el-row :gutter="20">
              <el-col :span="24">
                <el-form-item label="款式代号">
                  <div class="style-code-input">
<!--                    <span class="customer-prefix" v-if="formData.styleCusCode">{{ formData.styleCusCode }}</span>-->
                    <el-input
                      v-if="isShowStyleCusCode"
                      v-model="formData.styleCusCode"
                      placeholder="请输入客户编码"
                      size="mini"
                      v-trim
                      :readonly="isDisabled"
                      @hdBlur="handleStyleCodeBlur($event, formData.styleCusCode)"
                      style="width: 118px;"
                    />
                    <el-input
                      v-model="formData.styleCode"
                      placeholder="请输入款式代号, 组合品格式为:K1*2+K1*1"
                      clearable
                      v-trim
                      size="mini"
                      class="width50"
                      :readonly="isDisabled"
                      @blur="handleBlurZhp(formData.styleCode)"

                    />
                    <el-button type="warning"
                               v-if="formData.isCombos"
                               @click="handleResetCombos"
                               size="mini">组合品刷新</el-button>
                    <el-button type="warning"
                               v-if="formData.latsStyleCode"
                               size="mini">已存在{{ formData.latsStyleCode }}</el-button>
                  </div>
                </el-form-item>
              </el-col>


              <el-col :span="24">
                <el-form-item label="采购链接">
                  <el-input
                    v-model="formData.productUrl1688"
                    placeholder="请输入1688链接"
                    clearable
                    size="mini"
                    v-trim
                    :readonly="isDisabled"
                    style="width: 60%"
                    @blur="handleProductUrlBlur"
                    @clear="handleProductUrlClear"
                  >
                    <el-button
                      slot="append"
                      type="primary"
                      size="mini"
                      v-if="!isDisabled"
                      class="primary-btn"
                      @click="analyze1688(formData.productUrl1688)"
                    >
                      解析
                    </el-button>
                  </el-input>
                  <el-popover
                    placement="right"
                    width="460"
                    @show="handlePopverShow"
                    trigger="click">
                    <div style="margin-bottom: 10px" v-if="!isDisabled">
                      <el-input
                        v-model="productUrlInfo"
                        size="mini"
                        placeholder="请输入"
                        v-trim
                        clearable
                        style="width: 50%"
                      ></el-input>
                      <el-button
                        type="primary"
                        size="mini"
                        style="margin-left: 10px"
                        :loading="urlTableLoading"
                        :disabled="urlTableLoading"
                        @click="addProductUrl"
                      >
                        添加
                        </el-button>
                    </div>
                    <el-table :data="productUrlData" v-loading="urlTableLoading">
                      <el-table-column property="productUrl1688"
                                       show-overflow-tooltip
                                       align="center" label="1688链接">
                        <template slot-scope="scope">
                          <el-link
                            :href="scope.row.productUrl1688"
                            target="_blank"
                          >
                            <span :style="{ color: is1688Url(scope.row.productUrl1688) ? '#409EFF' : '#F56C6C' }">
                              {{ is1688Url(scope.row.productUrl1688) ? '1688链接' : '非1688链接' }}
                            </span>
                          </el-link>
                        </template>
                      </el-table-column>
                      <el-table-column  property="companyName" align="center" label="供应商"></el-table-column>
                      <el-table-column label="操作" align="center">
                        <template slot-scope="scope">
                          <el-radio v-model="scope.row.isDefault"
                                    size="small"
                                    :disabled="isDisabled"
                                    @input="handleChangeRadio(scope.row)"
                                    :label="true">默认</el-radio>
                          <el-button type="text" size="small"
                                     :disabled="isDisabled"
                                     @click="handleRemovePop(scope.row, scope.$index)">删除</el-button>
                        </template>
                      </el-table-column>
                    </el-table>
                    <el-button
                      slot="reference"
                      type="primary"
                      size="mini"
                      style="margin-left: 10px;vertical-align: text-bottom;"
                      >
                      多采购链接管理 <i class="el-icon-arrow-right"></i>
                    </el-button>
                  </el-popover>

                  <p class="error-text" v-if="errorInfo.cgError">
                    {{ errorInfo.cgError }}
                  </p>
                </el-form-item>
              </el-col>

              <el-col :span="12">
                <el-form-item label="中文标题">
                  <el-input
                    v-model="formData.subject"
                    placeholder="请输入中文标题"
                    clearable
                    size="mini"
                    :readonly="isDisabled"
                  />
                </el-form-item>
              </el-col>

              <el-col :span="12">
                <el-form-item label="英文标题">
                  <el-input
                    v-model="formData.subjectTrans"
                    placeholder="请输入英文标题"
                    clearable
                    size="mini"
                    :readonly="isDisabled"
                  />
                </el-form-item>
              </el-col>

              <el-col :span="24">
                <el-form-item label="产品图片">
                  <div class="image-upload-section">
                    <div class="upload-grid">
                      <imgUpload
                        v-model="formData.images"
                        isSetFirst
                        class="upload-prubox"
                        :limit="10"
                        :disabled="isDisabled"
                        @change="handleImgChange($event, 'images')"
                      ></imgUpload>
                    </div>
                    <div class="upload-actions">
                      <el-button type="text"
                                 icon="el-icon-link"
                                 size="small"
                                 @click="uploadByURL('images')" v-if="!isDisabled">
                        使用URL地址上传
                      </el-button>
                    </div>
                    <div class="upload-tip">
                      您最多可以上传 10 张图片，格式为 JPG、JPEG、PNG、HELF
                    </div>
                  </div>
                </el-form-item>
              </el-col>

              <el-col :span="24">
                <el-form-item label="多属性">
                  <el-input
                    v-model="formData.multiAttr"
                    placeholder="请输入多属性"
                    clearable
                    size="mini"
                    :readonly="isDisabled"
                    class="width50"
                    style="margin-right: 8px;"
                  />
                  <el-popover
                    width="350"
                    v-if="deClassInfoObj && deClassInfoObj.productMultiColumnHeadDTO.length > 0"
                    trigger="click"
                  >
                    <el-table :data="deClassInfoObj.rows" height="350">
                      <el-table-column
                        v-for="(
                        item, index
                      ) in deClassInfoObj.productMultiColumnHeadDTO"
                        :key="index"
                        :property="item.key"
                        :label="item.lable"
                      ></el-table-column>
                    </el-table>
                    <el-button
                      type="primary"
                      size="mini"
                      class="mglf8"
                      slot="reference">
                      查看详情属性 <i class="el-icon-arrow-right"></i>
                    </el-button>
                  </el-popover>

                </el-form-item>
              </el-col>
            </el-row>
          </el-collapse-item>

          <!-- 产品费 -->
          <el-collapse-item title="产品费" name="productFee" ref="productFee" class="productFeeStyle">
            <template #title>
              <div class="collagebox-item">
                <div class="collapse-title">
                  <span>产品费</span>
                </div>
                <div class="collagebox-item-ri">{{ activeCollapse.includes('productFee')?'收起':'展开' }}
                  <i :class="activeCollapse.includes('productFee')?'el-icon-arrow-up':'el-icon-arrow-down'"></i>
                </div>
              </div>
            </template>

            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item >
                  <template #label>
                    <span>
                      产品数量
                      <el-tooltip class="item" effect="dark" content="支持直接输入你想要的数字，例如输入500">
                        <i class="el-icon-question"></i>
                        </el-tooltip>
                    </span>
                  </template>
                  <el-select
                    v-model="formData.quantitys"
                    placeholder="请选择数量"
                    multiple
                    clearable
                    size="mini"
                    allow-create
                    filterable
                    :disabled="isDisabled"
                    @change="quantityChange"
                    @focus="onFieldFocus('quantitys')"
                    @blur="onFieldBlur('quantitys')"
                    @visible-change="(v) => !v && onFieldBlur('quantitys')"
                    @remove-tag="handleRemoveTag"
                    class="width100"
                  >
                    <el-option
                      v-for="item in quantityOptions"
                      :key="item.dictValue"
                      :label="item.dictLabel"
                      :value="item.dictValue"
                    />
                  </el-select>
                </el-form-item>
              </el-col>

              <el-col :span="12">
                <el-form-item label="数量单位">
                  <el-select
                    v-model="formData.quantityUnit"
                    placeholder="请选择单位"
                    clearable
                    size="mini"
                    filterable
                    :disabled="isDisabled"
                    class="width100"
                  >
                    <el-option
                      v-for="item in unitOptions"
                      :key="item.dictValue"
                      :label="item.dictLabel"
                      :value="item.dictValue"
                    />
                  </el-select>
                </el-form-item>
              </el-col>

              <el-col :span="12">
                <el-form-item label="采购价+国内运费" label-width="130px">
                  <div class="lineinput-box">
                    <el-input class="lineinput-1"
                              type="number"
                              min="0"
                              size="mini"
                              v-trim
                              :readonly="isDisabled"
                              placeholder="请输入采购价"
                              @focus="onFieldFocus('productPrice')"
                              @blur="onFieldBlur('productPrice'); handleDomesticShippingCostsBlur($event)"
                              v-model="formData.productPrice" style="width: 200px;">
                    </el-input>
                    <span> + </span>
                    <el-input class="lineinput-1 lineint-append"
                              placeholder="请输入运费"
                              type="number"
                              min="0"
                              v-trim
                              size="mini"
                              :readonly="isDisabled"
                              @focus="onFieldFocus('domesticShippingCosts')"
                              @blur="onFieldBlur('domesticShippingCosts'); handleDomesticShippingCostsBlur($event)"
                              v-model="formData.domesticShippingCosts" >
                      <template slot="append" >= {{ (Number(formData.productPrice) + Number(formData.domesticShippingCosts)).toFixed(2) }} RMB</template>
                    </el-input>
                  </div>

                </el-form-item>
              </el-col>

              <el-col :span="6">
                <el-form-item label="起批量">
                  <el-input-number :min="0" v-model="formData.minOrderQuantity"
                                   style="width: 100%"
                                   v-trim
                                   controls-position="right"
                                   :readonly="isDisabled" size="mini" />
                </el-form-item>
              </el-col>

              <el-col :span="6">
                <el-form-item label="产品利润率">
                  <el-input
                    v-model="formData.productFeeProfitRate"
                    type="number"
                    placeholder="请输入产品利润率"
                    clearable
                    v-trim
                    size="mini"
                    :readonly="isDisabled"
                    @focus="onFieldFocus('productFeeProfitRate')"
                    @blur="onFieldBlur('productFeeProfitRate')"
                    @change="calcChange($event, 'productFeeProfitRate')"
                  >
                    <template slot="append">%</template>
                  </el-input>
                </el-form-item>
              </el-col>

              <!-- 产品费按钮组 -->
              <el-col :span="24">
                <el-form-item label="产品费">
                  <template #label>
                    <div class="feelabel-box">产品费
                      <el-tooltip
                        content="产品费=（采购价+国内运费）/汇率*（1+产品利润率）"
                        placement="top"
                      >
                        <i
                          class="el-icon-question"
                          style="margin-left: 5px; cursor: pointer"
                        ></i>
                      </el-tooltip>
                    </div>

                  </template>
                  <el-row :gutter="0">
                    <el-col
                      :span="6"
                      v-for="(item, index) in formData.productFees"
                      :key="index"
                    >
                      <div style="display:flex;align-items:center;gap:4px;margin-bottom:4px;">
                        <el-input
                          v-model="item.cost"
                          class="inputbox-feebox"
                          type="number"
                          title=""
                          v-trim
                          size="mini"
                          style="flex:1;min-width:0;"
                          clearable
                          :readonly="isDisabled"
                          @focus="onFieldFocus('productFees_' + index)"
                          @blur="onFieldBlur('productFees_' + index); handleTotalFeeUpdate('productFees', item)"
                        >
                          <template slot="prepend"
                          >{{ item.qus }}
                            {{
                              getDictLabel(
                                formData.quantityUnit,
                                unitOptions,
                                "dictValue",
                                "dictLabel"
                              )
                            }}
                          </template>
                        </el-input>
                        <el-button
                          size="mini"
                          type="text"
                          style="white-space:nowrap;flex-shrink:0;"
                          @click="openMoqDialog(item, index)"
                        ><i class="el-icon-setting"></i> 维护MOQ</el-button>
                      </div>
                    </el-col>
                  </el-row>
                </el-form-item>
              </el-col>
            </el-row>
          </el-collapse-item>

          <!-- 其他费用 -->
          <el-collapse-item title="其他费用" name="otherFee" ref="otherFee">
            <template #title>
              <div class="collagebox-item">
                <div class="collapse-title">
                  <span>其他费用</span>
                </div>
                <div class="collagebox-item-ri">{{ activeCollapse.includes('otherFee')?'收起':'展开' }}
                  <i :class="activeCollapse.includes('otherFee')?'el-icon-arrow-up':'el-icon-arrow-down'"></i>
                </div>
              </div>
            </template>

            <el-row :gutter="20">
              <el-col :span="8">
                <el-form-item label="打包费">
                  <el-input
                    v-model="formData.packingFee"
                    type="number"
                    placeholder="请输入打包费"
                    clearable
                    v-trim
                    size="mini"
                    :readonly="isDisabled"
                    @focus="onFieldFocus('packingFee')"
                    @blur="onFieldBlur('packingFee'); handleTotalFeeUpdate($event)"
                  />
                </el-form-item>
              </el-col>

              <el-col :span="8">
                <el-form-item label="定制费">
                  <el-input
                    v-model="formData.customizeFee"
                    type="number"
                    placeholder="请输入定制费"
                    clearable
                    v-trim
                    size="mini"
                    :readonly="isDisabled"
                    @blur="handleTotalFeeUpdate"
                  />
                </el-form-item>
              </el-col>

              <el-col :span="8" v-if="formData.location !== 'CN'">
                <el-form-item label="操作费">
                  <el-input
                    v-model="formData.operateCost"
                    type="number"
                    v-trim
                    placeholder="请输入操作费"
                    clearable
                    :readonly="isDisabled"
                    @focus="onFieldFocus('operateCost')"
                    @blur="onFieldBlur('operateCost'); handleTotalFeeUpdate($event)"
                  />
                </el-form-item>
              </el-col>

              <!-- 续件费按钮组 -->
              <el-col :span="24" v-if="formData.location !== 'CN'">
                <el-form-item label="续件费">
                  <el-row :gutter="0">
                    <el-col
                      :span="6"
                      v-for="(item, index) in formData.stepCosts"
                      :key="index"
                    >
                      <el-input
                        v-model="item.cost"
                        size="small"
                        type="number"
                        placeholder="请输入续件费"
                        clearable
                        v-trim
                        title=""
                        :readonly="isDisabled"
                        class="inputbox-feebox"
                        style="width: 96%"
                        @focus="onFieldFocus('stepCosts_' + index)"
                        @blur="onFieldBlur('stepCosts_' + index); handleTotalFeeUpdate('stepCosts', item)"
                      >
                        <template slot="prepend"
                        >{{ item.qus
                          }}{{
                            getDictLabel(
                              formData.quantityUnit,
                              unitOptions,
                              "dictValue",
                              "dictLabel"
                            )
                          }}</template
                        >
                      </el-input>
                    </el-col>
                  </el-row>
                </el-form-item>
              </el-col>
            <!-- 超尺寸费 和 其他费---->
              <el-col :span="8" v-if="showOverSizeAndOtherFee">
                <el-form-item label="超尺寸费">
                  <el-input
                    v-model="formData.overSizeFee"
                    type="number"
                    placeholder="请输入超尺寸费"
                    clearable
                    v-trim
                    size="mini"
                    :readonly="isDisabled"
                    @blur="handleTotalFeeUpdate"
                  />
                </el-form-item>
              </el-col>

              <el-col :span="8" v-if="showOverSizeAndOtherFee">
                <el-form-item label="其他费">
                  <el-input
                    v-model="formData.otherFee"
                    type="number"
                    placeholder="请输入其他费"
                    clearable
                    v-trim
                    size="mini"
                    :readonly="isDisabled"
                    @blur="handleTotalFeeUpdate"
                  />
                </el-form-item>
              </el-col>
            </el-row>
          </el-collapse-item>

          <!-- 运费 -->
          <el-collapse-item title="运费" name="shipping" ref="shipping" class="shippingStyle">
            <template #title>
              <div class="collagebox-item">
                <div class="collapse-title">
                  <span>运费</span>
                </div>
                <div class="collagebox-item-ri">{{ activeCollapse.includes('shipping')?'收起':'展开' }}
                  <i :class="activeCollapse.includes('shipping')?'el-icon-arrow-up':'el-icon-arrow-down'"></i>
                </div>
              </div>
            </template>

            <div class="shipping-section">
              <!-- 产品属性选择 -->
              <el-col :span="24">
                <el-form-item label="产品属性" prop="productAttr">
                  <el-checkbox-group v-model="formData.productAttr" :disabled="isDisabled" @change="handleProductAttrChange">
                    <el-checkbox
                      v-for="(item, index) in productAttriOptions"
                      :key="index"
                      :label="item.dictValue"
                      >{{ item.dictLabel }}</el-checkbox
                    >
                  </el-checkbox-group>
                </el-form-item>
              </el-col>

              <!-- 重量和尺寸 -->
              <el-row :gutter="20">
                <el-col :span="12">
                  <el-form-item label="重量(kg)">
                    <template #label>
                      <div class="feelabel-box">重量(kg)
                      </div>

                    </template>
                    <el-input
                      v-model="formData.packageWeight"
                      type="number"
                      placeholder="请输入重量"
                      clearable
                      v-trim
                      size="mini"
                      class="width50"
                      :readonly="isDisabled"
                      @focus="onFieldFocus('packageWeight')"
                      @blur="onFieldBlur('packageWeight'); handleGetFinalFee(formData.packageWeight, 'packageFinalWeight', 'input')"
                    />
                    <span class="mglf8"
                    >附加重：{{ formData.packageFinalWeight }}</span
                    >
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="抛重(kg)">
                    <el-input
                      v-model="formData.volumeWeight"
                      type="number"
                      placeholder="请输入抛重"
                      clearable
                      v-trim
                       size="mini"
                      :readonly="isDisabled"
                      class="width50"
                      @focus="onFieldFocus('volumeWeight')"
                      @blur="onFieldBlur('volumeWeight'); handleGetFinalFee(formData.volumeWeight, 'volumeFinalWeight', 'input')"
                    />
                    <span class="mglf8"
                    >附加重：{{ formData.volumeFinalWeight }}</span
                    >
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="尺寸(cm)" class="size-group">
                    <div class="lineinput-box">
                      <el-input
                        v-model="formData.length"
                        type="number"
                        placeholder="长"
                        clearable
                        v-trim
                        size="mini"
                        class="lineinput-1"
                        :readonly="isDisabled"
                      />
                      <span class="size-separator">×</span>
                      <el-input
                        v-model="formData.width"
                        type="number"
                        placeholder="宽"
                        clearable
                        v-trim
                        size="mini"
                        class="lineinput-1"
                        :readonly="isDisabled"
                      />
                      <span class="size-separator">×</span>
                      <el-input
                        v-model="formData.height"
                        type="number"
                        placeholder="高"
                        clearable
                        v-trim
                        size="mini"
                        class="lineinput-1"
                        :readonly="isDisabled"
                      />
                    </div>
                  </el-form-item>
                </el-col>



                <el-col :span="12">
                  <el-form-item label="运费利润率(%)" label-width="120px">
                    <el-input
                      v-model="formData.shippingFeeProfitRate"
                      type="number"
                      placeholder="请输入运费利润率"
                      clearable
                      size="mini"
                      v-trim
                      :disabled="diableInput"
                      :readonly="isDisabled"
                      @focus="onFieldFocus('shippingFeeProfitRate')"
                      @blur="handleShippingFeeProfitRateBlur"
                    />
                  </el-form-item>
                </el-col>
                <el-col :span="24">
                  <el-form-item label="国家">
                    <el-select
                      v-model="formData.countryCode"
                      placeholder="请选择国家"
                      clearable
                      filterable
                      multiple
                      size="mini"
                      :filter-method="countryDataFilter"
                      @visible-change="(v) => { handleCallByCountry2(v, formData.countryCode); if(!v) onFieldBlur('countryCode'); }"
                      @keyup.enter.native="handleKeyEnter"
                      @remove-tag="handleRemoveCountryCode"
                      @clear="handleClearCountryCode"
                      @focus="onFieldFocus('countryCode')"
                      @blur="onFieldBlur('countryCode')"
                      :disabled="isDisabled"
                      class="width100"

                    >
                      <el-option
                        v-for="item in cuntryOptions"
                        :key="item.countryCode"
                        :label="item.countryCode"
                        :value="item.countryCode"
                      >
                        <span class="country-name">{{ item.countryCode }}</span>
                        <span style="float: right;">{{ item.countryNameCN }}</span>
                      </el-option>
                    </el-select>
                  </el-form-item>
                </el-col>
                <el-col :span="24">
                  <el-form-item label="运费" class="formcontbox">
                    <template #label>
                      <div class="feelabel-box">运费
                      </div>
                    </template>
                    <el-table
                      :data="filteredBjyf"
                      ref="yfTableRef"
                      class="tftable-box"
                      :header-cell-style="setHeadCellStyle"
                      :row-class-name="rowClassName"
                    >
                      <el-table-column prop="countryCode" width="90" align="center" fixed="left">
                        <template #header>
                          <div class="yf-filter-header">
                            <span>国家</span>
                            <i
                              :class="yfFilter.countryCode.applied.length > 0 ? 'el-icon-finished yf-filter-icon yf-filter-icon--active' : 'el-icon-s-operation yf-filter-icon'"
                              title="国家筛选"
                              @click.stop="openYfFilterPanel('countryCode', $event)"
                            ></i>
                          </div>
                        </template>
                        <template slot-scope="scope">
                          <template v-if="scope.row.isNoCountry">
                            <span style="color:#999;">无国家</span>
                          </template>
                          <template v-else>
                            <span>{{ scope.row.countryCode }}</span>
                            <span v-if="!isDisabled" title="复制当前行">
                              <i class="el-icon-document-copy icons"  style="font-size: 14px"  @click="handleCopyTableRow(scope.row, getBjyfRealIndex(scope.row))"></i>
                            </span>
                            <!--- 支持分区 -->
                            <span
                              v-if="nationalZoning.includes(scope.row.countryCode)"
                              title="国家分区"
                            >
                              <i
                                class="el-icon-share icons"
                                v-if="!isDisabled"
                                style="font-size: 14px"
                                @click="handleCountryPartition(scope.row, getBjyfRealIndex(scope.row))"
                              ></i>
                            </span>
                          </template>
                        </template>
                      </el-table-column>
                      <el-table-column
                        prop="shippingChannel"
                        width="280"
                        align="center"
                      >
                        <template #header>
                          <div class="yf-filter-header">
                            <span>发货方式</span>
                            <i
                              :class="yfFilter.shippingChannel.applied.length > 0 ? 'el-icon-finished yf-filter-icon yf-filter-icon--active' : 'el-icon-s-operation yf-filter-icon'"
                              title="发货方式筛选"
                              @click.stop="openYfFilterPanel('shippingChannel', $event)"
                            ></i>
                          </div>
                        </template>
                        <template slot-scope="scope">
                          <div class="display-flex fhbox-1">
                            <el-select
                              v-model="scope.row.shippingChannel"
                              placeholder="请选择发货方式"
                              clearable
                              filterable
                              size="small"
                              class="fhfsselect-box"
                              :disabled="isDisabled || scope.row.isNoCountry"
                              @change="handleShippCelChangeFromTable($event, scope.row)"
                              @clear="handleClearShippByRow(scope.row)"
                              @visible-change="(v) => { v ? onFieldFocus('shippingChannel') : onFieldBlur('shippingChannel') }"
                            >
                              <el-option
                                v-for="item in shipMethodOptions"
                                :key="item.smCode"
                                :label="'(' + item.smCode + ')' + item.smNameCn"
                                :value="item.smCode"
                              />
                            </el-select>
                            <el-popover
                              v-if="!isDisabled && !scope.row.isNoCountry"
                              placement="top-start"
                              width="500"
                              trigger="click"
                              :ref="`popRef${scope.row.countryCode}`"
                              @show="handleShowPopover(scope.row)"
                              @hide="onFieldBlur('shippingChannelPopover')"
                            >
                              <template #default>
                                <channelSelector
                                  :dataList="scope.row.otherListByCountry"
                                  :valueInfo="scope.row.shippingChannel"
                                  @changeSelectorConfirm="
                                changeSelectorConfirm($event, scope.row, getBjyfRealIndex(scope.row))
                              "
                                ></channelSelector>
                              </template>
                              <i class="el-icon-truck icons" slot="reference"></i>
                            </el-popover>
                            <el-tooltip v-if="!isDisabled && !scope.row.isNoCountry" class="item" effect="dark" content="复制到所有">
                              <i class="el-icon-document-copy icons"
                                 @click="handleSetshippingChannel(scope.row)"
                                 style="font-size: 18px;"></i>
                            </el-tooltip>
                          </div>
                        </template>
                      </el-table-column>
                      <el-table-column
                        prop="shippingTimeliness"
                        width="90"
                        align="center"
                      >
                        <template #header>
                          <p class="pd0-mg0">时效</p>
                          <p class="pd0-mg0">workDays</p>
                        </template>
                        <template slot-scope="scope">
<!--                          <span-->
<!--                          v-if="scope.row.shippingTimeliness"-->
<!--                          >{{ scope.row.shippingTimeliness.split(' ')[0] }}</span>-->
                          <editableCell
                            class="tabcellbox"
                             :isTrim="'hasTrim'"
                            :inputValue="scope.row.shippingTimeliness"
                            @hdBlur="handleTbRowShippingTimeliness($event, scope.row, 'shippingTimeliness')"
                          ></editableCell>
                        </template>
                      </el-table-column>

                      <template v-for="(batch, batchIdx) in formData.quantitys" >
                        <el-table-column
                          :key="batchIdx"
                          align="center"
                          :label="`${batch}${getDictLabel(
                        formData.quantityUnit,
                        unitOptions,
                        'dictValue',
                        'dictLabel'
                      )}`"
                        >
                          <!-- :prop="'batches[' + batchIdx + '].declaredPrice'"-->
                          <el-table-column
                            label="申报价"
                            width="100"
                            align="center"
                          >
                            <template slot-scope="scope">
                              <editableCell
                                v-if="scope.row.batches[batchIdx]"
                                class="tabcellbox"
                                :isTrim="'hasTrim'"
                                :inputValue="scope.row.batches[batchIdx].declaredPrice + ''"
                                :readonly="scope.row.isNoCountry"
                                @hdBlur="handleTbRowsBlur($event, scope.row, batchIdx, 'declaredPrice')"
                              ></editableCell>
                            </template>
                          </el-table-column>
                          <el-table-column
                            :prop="'batches[' + batchIdx + '].tax'"
                            label="税费"
                            width="100"
                            align="center"
                          >
                            <template slot-scope="scope">
                              <div style="display: flex; justify-content: center; align-items: center;">
                                <editableCell
                                  v-if="scope.row.batches[batchIdx]"
                                  class="tabcellbox"
                                  :isTrim="'hasTrim'"
                                  :inputValue="scope.row.batches[batchIdx].tax + ''"
                                  :readonly="scope.row.isNoCountry"
                                  @hdBlur="handleTbRowsBlur($event, scope.row, batchIdx, 'tax')"
                                ></editableCell>
                                <span
                                  v-if="scope.row.batches[batchIdx].taxFlg && !scope.row.isNoCountry"
                                  class="tax-flg-icons"
                                >
                                  <span
                                    v-if="scope.row.batches[batchIdx].taxFlg === 'loading'"
                                    class="loadicon"
                                  ><i class="el-icon-loading"></i></span>
                                </span>
                              </div>
                            </template>
                          </el-table-column>

                          <el-table-column
                            :prop="'batches[' + batchIdx + '].shippingFeeProfitRate'"
                            label="运费利润率(%)"
                            width="100"
                            align="center"
                          >
                            <template slot-scope="scope">
                              <div style="display: flex;justify-content: center;">
                                  <editableCell
                                    v-if="scope.row.batches[batchIdx]"
                                    class="tabcellbox"
                                    :isTrim="'hasTrim'"
                                    :ref="`sfeeRef${scope.row.countryCode}${scope.row.shippingChannel}${scope.row.batches[batchIdx].quantity}`"
                                    :inputValue="scope.row.batches[batchIdx].shippingFeeProfitRate + ''"
                                    @hdBlur="handleTbRowsBlurByRate($event, scope.row, batchIdx, scope.row.batches[batchIdx])"
                                  ></editableCell>
                              </div>
                            </template>
                          </el-table-column>
                          <el-table-column
                            :prop="'batches[' + batchIdx + '].shippingFee'"
                            width="100"
                            align="center"
                           :label="JSON.stringify({batchIdx: batchIdx,  code: 'shippingFee'})"
                          >
                            <template #header="column">
                              <span>
                                <span>运费</span>
                                <i v-if="!formData.bjyf.some(r => r.isNoCountry)"
                                  title="一键同步所以差异运费"
                                  class="shipf-copyicon el-icon-document-copy"
                                   @click="handleCopyShipFee(column)"
                                ></i>
                              </span>
                            </template>
                            <template slot-scope="scope">
                              <div style="display: flex;justify-content: center;">
                                  <editableCell
                                    v-if="scope.row.batches[batchIdx]"
                                    class="tabcellbox"
                                    :isTrim="'hasTrim'"
                                    :inputValue="scope.row.batches[batchIdx].shippingFee + ''"
                                    @hdBlur="handleTbRowsBlur($event, scope.row, batchIdx, 'shippingFee')"
                                   @addDefault="hidenShipFeeCon(scope.row.batches[batchIdx])"
                                  ></editableCell>
                                  <span v-if="!isDisabled && !scope.row.isNoCountry && !scope.row.batches[batchIdx].isEditing">
                                     <el-popover
                                       width="500"
                                       v-if="scope.row.batches[batchIdx] && scope.row.batches[batchIdx].hasDiff"
                                       trigger="click"
                                       :ref="`popThRef${scope.row.batches[batchIdx].quantity}`"
                                      >
                                         <el-table :data="scope.row.batches[batchIdx].diffObj"
                                             max-height="400"
                                         >
                                            <el-table-column property="styleCode" label="报价商品" min-width="200"></el-table-column>
                                            <el-table-column  property="shippingFee" label="运费"></el-table-column>
                                            <el-table-column  label="操作">
                                               <template slot-scope="scope2">
                                                 <el-button type="text" @click="handleSetShipfeeYb(scope2.row, scope.row.batches[batchIdx], 'inputButton')">运费一致</el-button>
                                                 <i class="el-icon-document-copy copyivon" title="复制一口价ID" @click="handleCopyYkjId(scope2.row)"></i>
                                               </template>
                                            </el-table-column>
                                          </el-table>
                                       <i title="同重量,不同运费" class="el-icon-warning iconsdiff" slot="reference"></i>
                                      </el-popover>
                                  </span>
                                <span
                                  v-if="scope.row.batches[batchIdx].shippingFeeFlg && !scope.row.batches[batchIdx].isEditing"
                                  >
                                  <span class="loadicon" v-if="scope.row.batches[batchIdx].shippingFeeFlg === 'loading'"><i class="el-icon-loading"></i></span>
                                  <span class="suceicon" v-if="scope.row.batches[batchIdx].shippingFeeFlg === 'true'"><i class="el-icon-success"></i></span>
                                </span>
                              </div>
                            </template>
                          </el-table-column>

                          <el-table-column
                            :prop="'batches[' + batchIdx + '].totalFee'"
                            label="总费用"
                            width="130"
                            align="center"
                          >
                            <template slot-scope="scope">
                              <div style="display:inline-flex;align-items:center;justify-content:center;gap:4px;">
                                <span>{{ Number.isFinite(Number(scope.row.batches[batchIdx].totalFee)) ? scope.row.batches[batchIdx].totalFee : 0 }}</span>
                                <!-- 总费用值 + i 图标触发 popover -->
                                <el-popover
                                  placement="left"
                                  width="260"
                                  trigger="hover"
                                  v-if="scope.row.batches[batchIdx].hasMoq"
                                  popper-class="totalfee-detail-popper"
                                  @show="fetchTotalFeeDetail(scope.row, batchIdx)"
                                >
                                  <!-- popper 内容 -->
                                  <div class="tf-popper-wrap">
                                    <div v-if="totalFeePopperData.loading" style="text-align:center;padding:10px 0;">
                                      <i class="el-icon-loading"></i> 加载中...
                                    </div>
                                    <template v-else>
                                      <el-table
                                        :data="totalFeePopperData.list"
                                        size="mini"
                                        border
                                        :header-cell-style="{ background:'#f5f5f5', color:'#333', padding:'4px 0' }"
                                        style="width:100%;"
                                      >
                                        <el-table-column label="MOQ" align="center">
                                          <template slot-scope="s">
                                            <span v-if = "s.row.moqMin"> {{ s.row.moqMin }}</span>
                                            <span v-if = "s.row.moqMin && s.row.moqMax"> - </span>
                                            <span v-if = "s.row.moqMax"> {{ s.row.moqMax }}</span>
                                          </template>
                                        </el-table-column>
                                        <el-table-column prop="totalFee" label="总费用" align="center" />
                                      </el-table>
                                   <!--  <div v-if="!totalFeePopperData.list.length" style="text-align:center;color:#999;padding:8px 0;font-size:12px;">暂无数据</div>-->
                                    </template>
                                  </div>
                                  <!-- 触发区（费用值 + i） -->
                                  <span slot="reference" style="display:inline-flex;align-items:center;gap:3px;cursor:pointer;" >

                                    <i class="el-icon-info" style="color:#409EFF;font-size:14px;flex-shrink:0;"></i>
                                  </span>
                                </el-popover>
                                <!-- 状态 icon -->
                                <span
                                  v-if="scope.row.batches[batchIdx].totalFeeFlag"
                                >
                                <span class="loadicon" v-if="scope.row.batches[batchIdx].totalFeeFlag === 'loading'"><i class="el-icon-loading"></i></span>
                                <span class="suceicon" v-if="scope.row.batches[batchIdx].totalFeeFlag === 'true'"><i class="el-icon-success"></i></span>
                                <span class="erricon" v-if="scope.row.batches[batchIdx].totalFeeFlag === 'err'"><i class="el-icon-error"></i></span>
                              </span>
                              </div>
                            </template>
                          </el-table-column>
                        </el-table-column>
                      </template>
<!-- :fixed="formData.quantitys.length > 1 ? 'right' : false"-->
                      <el-table-column
                        v-if="!isDisabled"
                        label="操作"
                        fixed="right"
                        align="center"
                        prop="settab"
                        width="115"
                      >
                        <template slot-scope="scope">
                          <el-button
                            type="primary" round
                            size="small"
                            class="bjyftable-btn"
                            @click="handleDelTableRow(scope.row, getBjyfRealIndex(scope.row))"
                          >删除</el-button
                          >
                        </template>
                      </el-table-column>
                    </el-table>
                  </el-form-item>
                </el-col>
              </el-row>
            </div>
          </el-collapse-item>

          <!-- 其他信息 -->
          <el-collapse-item title="其他信息" name="other" ref="other">
            <template #title>
              <div class="collagebox-item">
                <div class="collapse-title">
                  <span>其他信息</span>
                </div>
                <div class="collagebox-item-ri">{{ activeCollapse.includes('other')?'收起':'展开' }}
                  <i :class="activeCollapse.includes('other')?'el-icon-arrow-up':'el-icon-arrow-down'"></i>
                </div>
              </div>
            </template>

            <el-row :gutter="20">
              <el-col :span="24">
                <el-form-item label="报价单备注">
                  <el-input
                    v-model="formData.note"
                    type="textarea"
                    :rows="3"
                    placeholder="请输入其他价格备注"
                    :readonly="isDisabled"
                    clearable
                  />
                </el-form-item>
              </el-col>
              <el-col :span="24">
                <el-form-item label="内部备注">
                  <el-input
                    v-model="formData.internalNote"
                    type="textarea"
                    :rows="3"
                    placeholder="请输入内部备注"
                    :readonly="isDisabled"
                    clearable
                  ></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="24">
                <el-form-item label="内部图片备注">
                  <div class="image-upload-section">
                    <div class="upload-grid">
                      <imgUpload
                        v-model="formData.internalUrlNotes"
                        class="upload-prubox"
                        :limit="10"
                        :disabled="isDisabled"
                        @change="handleImgChange($event, 'internalUrlNotes')"
                      ></imgUpload>
                    </div>
                    <div class="upload-actions">
                      <el-button type="text"
                                 icon="el-icon-link"
                                 size="small"
                                 @click="uploadByURL('internalUrlNotes')" v-if="!isDisabled">
                        使用URL地址上传
                      </el-button>
                    </div>
                    <div class="upload-tip">
                      您最多可以上传 10 张图片，格式为 JPG、JPEG、PNG、HELF
                    </div>
                  </div>
                </el-form-item>
              </el-col>
            </el-row>
          </el-collapse-item>

        </el-collapse>
      </el-form>

      <!-- 底部操作按钮 -->
      <div class="footer-actions">
        <template v-if="isPreviewArchiveMode">
          <el-button size="mini" @click="back">返回列表</el-button>
          <el-button
            size="mini"
            type="primary"
            class="btn-archive-replace"
            :loading="replaceArchiveLoading"
            @click="confirmReplaceWithArchive"
            >替换</el-button
          >
        </template>
        <template v-else>
          <el-button
            v-if="isEdit && !isDisabled"
            size="mini"
            type="primary"
            :loading="recalcLoading"
            @click="handleOneKeyRecalc"
          >一键重算</el-button>
          <el-button size="mini" @click="back">返回列表</el-button>
          <el-button size="mini" type="primary" v-if="!isDisabled" :disabled="saveDisabled" @click="save">保存</el-button>
        </template>
      </div>
    </div>

    <!-- 运费表格吸顶表头 (position:fixed 方案，兼容 overflow:hidden 祖先节点) -->
    <div
      v-show="showStickyHeader"
      ref="stickyYfHeaderRef"
      class="sticky-yf-header-box"
      :style="{
        top: stickyHeaderTop + 'px',
        left: stickyHeaderLeft + 'px',
        width: stickyHeaderWidth + 'px'
      }"
    >
      <el-table
        :data="[]"
        ref="stickyYfTableRef"
        class="tftable-box"
        :header-cell-style="setHeadCellStyle"
        style="width:100%"
      >
        <!-- 国家列 -->
        <el-table-column prop="countryCode" label="国家" width="90" align="center" fixed="left">
        </el-table-column>
        <!-- 发货方式列 -->
        <el-table-column prop="shippingChannel" label="发货方式" width="280" align="center">
        </el-table-column>
        <!-- 时效列 -->
        <el-table-column width="90" align="center">
          <template #header>
            <p class="pd0-mg0">时效</p>
            <p class="pd0-mg0">workDays</p>
          </template>
        </el-table-column>
        <!-- 动态数量列组 -->
        <template v-for="(batch, batchIdx) in formData.quantitys">
          <el-table-column
            :key="'sticky-col-' + batchIdx"
            align="center"
            :label="`${batch}${getDictLabel(formData.quantityUnit, unitOptions, 'dictValue', 'dictLabel')}`"
          >
            <el-table-column label="申报价" width="100" align="center"></el-table-column>
            <el-table-column label="税费" width="100" align="center"></el-table-column>
            <el-table-column label="运费利润率(%)" width="100" align="center"></el-table-column>
            <el-table-column label="运费" width="100" align="center"></el-table-column>
            <el-table-column label="总费用" width="100" align="center"></el-table-column>
          </el-table-column>
        </template>
        <!-- 操作列 -->
        <el-table-column
          v-if="!isDisabled"
          label="操作"
          fixed="right"
          align="center"
          width="115"
        >
        </el-table-column>
      </el-table>
    </div>

    <!-- 维护MOQ 弹窗 -->
    <el-dialog
      :visible.sync="moqDialog.show"
      title="维护MOQ"
      width="46vw"
      append-to-body
      :close-on-click-modal="false"
      :before-close="cancelMoqDialog"
    >
      <!-- 新增moq行按钮 -->
      <div style="margin-bottom:10px;text-align:right;">
        <el-button
          type="primary"
          size="mini"
          plain
          :disabled="moqDialog.loading"
          @click="addMoqRow"
        >新增</el-button>
      </div>
      <div v-if="moqDialog.loading" style="text-align:center;padding:30px 0;">
        <i class="el-icon-loading" style="font-size:24px;color:#409EFF;"></i>
        <p style="margin-top:8px;color:#999;font-size:13px;">加载中...</p>
      </div>
      <el-table
        v-else
        :data="moqDialog.tableData"
        border
        size="mini"
        style="width:100%"
        :header-cell-style="{ background: '#f5f5f5', color: '#333' }"
      >
        <el-table-column label="MOQ" align="center">

          <template slot-scope="scope">
            <div style="display:flex;align-items:center;gap:4px;">
              <el-input
                v-model.trim="scope.row.moqStart"
                size="mini"
                placeholder="如: 10"
                style="flex:1;min-width:0;"
                @input="scope.row._moqError = ''"
                @blur="syncMoqRowError(scope.row)"
              />
              <span style="color:#999;flex-shrink:0;">-</span>
              <el-input
                v-model.trim="scope.row.moqEnd"
                size="mini"
                placeholder="如: 50（可空）"
                style="flex:1;min-width:0;"
                @input="scope.row._moqError = ''"
                @blur="syncMoqRowError(scope.row)"
              />
            </div>
            <div v-if="scope.row._moqError" style="color:#F56C6C;font-size:11px;line-height:1.4;margin-top:2px;">{{ scope.row._moqError }}</div>
          </template>
        </el-table-column>
        <el-table-column label="产品费" align="center">
          <template slot-scope="scope">
            <el-input
              v-model="scope.row.productFee"
              size="mini"
              type="number"
              placeholder="请输入费用"
            />
          </template>
        </el-table-column>
        <el-table-column label="操作" align="center" width="100">
          <template slot-scope="scope">
            <el-button

              type="text"
              size="mini"
              style="color:#F56C6C;"
              @click="removeMoqRow(scope.$index)"
            >删除</el-button>
            <el-button
              v-if="scope.$index === moqDialog.tableData.length - 1"
              type="text"
              size="mini"
              style="color:#409EFF;"
              @click="addMoqRow"
            >添加</el-button>
          </template>
        </el-table-column>
      </el-table>
      <span slot="footer" class="dialog-footer">
        <el-button size="mini" @click="cancelMoqDialog">取 消</el-button>
        <el-button size="mini" type="primary" @click="saveMoqData">确 定</el-button>
      </span>
    </el-dialog>

    <!-- 图片上传对话框 -->
    <el-dialog
      :visible.sync="modelImgInfo.show"
      title="使用URL地址上传"
      width="500px"
      append-to-body
      :before-close="handleCloseModeImg"
    >
      <el-form
        ref="modelImgInfoForm"
        :model="modelImgInfo.form"
        label-width="80px"
      >
        <el-form-item label="图片地址">
          <el-input
            v-model="modelImgInfo.form.imgurl"
            type="textarea"
            :rows="5"
            placeholder="请输入图片地址"
            clearable
          />
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button size="mini" @click="handleCloseModeImg">取 消</el-button>
        <el-button size="mini" type="primary" @click="handleSaveModeImg">确 定</el-button>
      </span>
    </el-dialog>

    <!-- 运费表头筛选面板（fixed 定位，不受任何父级 overflow 影响） -->
    <div
      v-if="yfFilterPanel.visible"
      class="yf-filter-panel"
      :style="{ top: yfFilterPanel.top + 'px', left: yfFilterPanel.left + 'px' }"
      @click.stop
    >
      <div class="yf-filter-popover">
        <el-input
          v-model="yfFilter[yfFilterPanel.type].searchText"
          :placeholder="yfFilterPanel.type === 'countryCode' ? '搜索国家' : '搜索发货方式'"
          size="mini"
          clearable
          prefix-icon="el-icon-search"
        />
        <div class="yf-filter-actions">
          <el-button type="text" size="mini" @click="handleYfFilterSelectAll(yfFilterPanel.type)">全选</el-button>
          <el-button type="text" size="mini" @click="handleYfFilterInverse(yfFilterPanel.type)">反选</el-button>
        </div>
        <div class="yf-filter-list">
          <el-checkbox-group v-model="yfFilter[yfFilterPanel.type].tempSelected">
            <el-checkbox
              v-for="opt in (yfFilterPanel.type === 'countryCode' ? yfCountryFilterOptions : yfShippingFilterOptions)"
              :key="opt"
              :label="opt"
            >{{ yfFilterPanel.type === 'shippingChannel' ? getShipChannelLabel(opt) : opt }}</el-checkbox>
          </el-checkbox-group>
        </div>
        <div class="yf-filter-btns">
          <el-button size="mini" @click="handleYfFilterReset()">重置</el-button>
          <el-button type="primary" size="mini" @click="handleYfFilterConfirm(yfFilterPanel.type)">确定</el-button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import ArrayUniqueUtils from "@/utils/arrayUniqueUtils.js";
import editableCell from "@/components/PageComponents/editableCell.vue";
import imgUpload from "@/components/ImgUpload/indexByCud.vue";
import imgUpload2 from "@/components/ImgUpload/index.vue";
import {listUser} from "@/api/system/user";
import { listCountry, getCalcAllByCountry, getCountryPartition } from "@/api/product/country";
import {
  getAverageProfitApi,
  getCombosDetailApi,
  getCustomerByCodeApi,
  getExchangeRateApi,
  getStepCostApi
} from "@/api/productLib/quotation";
import { listMerchantApi, listShippingMethodApi } from "@/api/pub/pubApi";
import {listAllDefaultChannel, getShippingTimeliness} from "@/api/business/shippingMethod"
import {
  getDetailInfoById,
  analysisUrl,
  addOrUpdate,
  getFinallCecal,
  getDeclareAmountApi,
  collectCountryChannelsFromBjyf,
  buildCalcDeclaredPriceNewBody,
  getCalcAllByShipMethods,
  getCalcWithCountryQty,
  shipFeeCheckApi,
  calcBestByAttr,
  getLatestPriceCardAndExchangeRateApi,
  recalculationApi,
  getMoqListApi,
  saveMoqApi,
  previewArchive,
  cancalChangeSingle,
  parse1688UrlApi
} from "@/api/productLib/quotation.js";
import { listDistinctCode } from "@/api/system/customer";
import channelSelector from "@/views/productsLib/quotation/components/ChannelSelector.vue";
import {compareArrayChanges} from "@/utils/rice";
export default {
  name: "CudQuotationNew",
  props: {
    visibleShow: {
      type: Boolean,
      default: false
    },
    detailObj: {
      type: Object,
      default: () => {
        return null
      }
    }
  },
  components: { imgUpload, channelSelector, imgUpload2, editableCell },
  data() {
    return {
      diableInput: false, // 禁止修改 特殊时才开启
      focusedFields: {}, // 关键字段聚焦状态映射（key:fieldName -> true/false）用于禁用保存按钮
      /** calcDeclaredPriceNew 进行中计数：>0 时税费列 loading、保存禁用 */
      declaredPriceApiPending: 0,
      // 币种 / 客户代码 切换时异步联动未完成前禁止保存（与 focusedFields 并列）
      saveLinkagePending: {
        currency: false,
        cusCode: false,
        // 数量/价格/重量/国家等表单字段异步联动期间禁止保存
        formLinkage: false,
      },
      formLinkageLockDepth: 0,
      loadings: false,
      urlTableLoading: false, // 多采购链接管理表格

      // 维护MOQ 弹窗
      moqDialog: {
        show: false,
        loading: false,      // 查询接口加载中
        currentIndex: -1,   // 当前操作的 productFees 下标
        currentItem: null,   // 当前操作的 productFees item
        tableData: []        // 弹窗内编辑中的临时数据
      },

      // 总费用明细 popper
      totalFeePopperData: {
        loading: false,
        list: []             // [{ moq: '10', totalFee: '5.20' }, ...]
      },
      currentSection: 'basic', // 当前激活的导航项
      activeCollapse: [ 'basic','requirement', 'product', 'productFee', 'otherFee', 'shipping', 'other'], // 默认展开的面板
      productAttr: ["Common"], // 产品属性

      // 左侧导航配置
      navItems: [
        { key: 'basic', title: '基础信息', icon: 'el-icon-info' },
        { key: 'requirement', title: '报价需求', icon: 'el-icon-document' },
        { key: 'product', title: '商品信息', icon: 'el-icon-goods' },
        { key: 'productFee', title: '产品费', icon: 'el-icon-money' },
        { key: 'otherFee', title: '其他费用', icon: 'el-icon-coin' },
        { key: 'shipping', title: '运费', icon: 'el-icon-truck' },
        { key: 'other', title: '其他信息', icon: 'el-icon-more' }
      ],
      nationalZoning: [], // 国家分区
      cusOptions: [], // 客户列表Option
      modelImgInfo: {
        show: false,
        form: {
          imgurl: "",
          imgType: "images" // 图片url来源是产品图片还是尺码表
        }
      },

      // 表单数据
      formData: {
        largeCargo: false,
        quotationNo: "",
        status: "0",
        cusCode: "",
        styleCusCode: "",
        busUserId: "",
        productUrlPlate: "", // 平台链接
        acceptSimilarProducts: false,
        plateSku: "",
        targetPrice: "",
        dailyAverageOrders: "",
        taxesRequired: false,
        cooperationType: "",
        otherDes: "", // 其他描述

        location: "CN", //Location
        styleCode: "", // 款式代号
        productUrl1688: "", // 1688链接
        subjectTrans: "", // 英文标题
        subject: "", // 中文标题
        images: [], // 产品图片
        sizeImgUrls: [], // 产品尺码
        productAttr: ["Common"], // 产品属性
        packingMethod: "opp", // 打包方式
        multiAttr: "", // 多属性
        quantitys: [1], // 报价数量
        quantityUnit: "pc", // 单位
        length: "",
        width: "",
        height: "", // 高度
        volume: 0, // 体积
        packageWeight: "", // 报价重量
        packageFinalWeight: "0", //报价重量附加重量
        volumeWeight: "", // 报价抛重
        volumeFinalWeight: "0", //抛重附加重量
        currency: "USD", // 报价币种
        productPrice: "0", // 报价采购价
        domesticShippingCosts: "2", // 国内运费
        minOrderQuantity: "2", // 起批量
        productFeeProfitRate: "15", // 产品利润率
        productFees: [
          { qus: 1, cost: '' }
        ], // 报价产品费
        packingFee: "", // 报价打包费
        customizeFee: '', // 报价定制费
        overSizeFee: "", // 超尺寸费
        otherFee: "", // 其他费
        operateCost: "", // 报价操作费
        stepCosts: [
          { qus: 1, cost: '' }
        ], // 报价续件费
        shippingFeeProfitRate: "15", // 运费利润
        countryCode: [], // 报价国家
        bjyf: [], // 报价运费
        note: "", //报价备注
        internalNote: "", //采购备注
        internalUrlNotes: [], // 内部图片备注
        exchangeRate: "", // 汇率
        exchangeRMBRate: '', // 人民币汇率
        quotationMoqList: [], // 各数量对应的MOQ暂存数据，格式：[{ quantity, moqs: [...] }]
      },
      BaseFormData: {
        largeCargo: false,
        quotationNo: "",
        status: "0",
        cusCode: "",
        styleCusCode: "",
        busUserId: "",
        productUrlPlate: "", // 平台链接
        acceptSimilarProducts: false,
        plateSku: "",
        targetPrice: "",
        dailyAverageOrders: "",
        taxesRequired: false,
        cooperationType: "",
        otherDes: "", // 其他描述

        location: "CN", //Location
        styleCode: "", // 款式代号
        productUrl1688: "", // 1688链接
        subjectTrans: "", // 英文标题
        subject: "", // 中文标题
        images: [], // 产品图片
        sizeImgUrls: [], // 产品尺码
        productAttr: ["Common"], // 产品属性
        packingMethod: "opp", // 打包方式
        multiAttr: "", // 多属性
        quantitys: [1], // 报价数量
        quantityUnit: "pc", // 单位
        length: "",
        width: "",
        height: "", // 高度
        volume: 0, // 体积
        packageWeight: "", // 报价重量
        packageFinalWeight: "0", //报价重量附加重量
        volumeWeight: "", // 报价抛重
        volumeFinalWeight: "0", //抛重附加重量
        currency: "USD", // 报价币种
        productPrice: "0", // 报价采购价
        domesticShippingCosts: "2", // 国内运费
        minOrderQuantity: "2", // 起批量
        productFeeProfitRate: "15", // 产品利润率
        productFees: [
          { qus: 1, cost: '' }
        ], // 报价产品费
        packingFee: "", // 报价打包费
        customizeFee: '', // 报价定制费
        overSizeFee: "", // 超尺寸费
        otherFee: "", // 其他费
        operateCost: "", // 报价操作费
        stepCosts: [
          { qus: 1, cost: '' }
        ], // 报价续件费
        shippingFeeProfitRate: "15", // 运费利润
        countryCode: [], // 报价国家
        bjyf: [], // 报价运费
        note: "", //报价备注
        internalNote: "", //采购备注
        internalUrlNotes: [], // 内部图片备注
        exchangeRate: "", // 汇率
        exchangeRMBRate: '', // 人民币汇率
        quotationMoqList: [], // 各数量对应的MOQ暂存数据
      }, // 初始化备份form

      rules: {
        cusCode: [
          { required: true, message: "请选择客户", trigger: "change" },
        ]
      },
      plateSkus: [], // sku标签tag 数组
      businessOptions: [], // 业务开发人员
      collaborationModeOptions: [], // 合作方式option
      productAttriOptions: [], // 产品属性option
      packingMethodOptions: [], // 包装方式option
      locationOptions: [], // location
      quantityOptions: [
        { dictLabel: "1", dictValue: 1 },
        { dictLabel: "2", dictValue: 2 },
        { dictLabel: "3", dictValue: 3 },
        { dictLabel: "4", dictValue: 4 },
        { dictLabel: "5", dictValue: 5 },
        { dictLabel: "6", dictValue: 6 },
        { dictLabel: "7", dictValue: 7 },
        { dictLabel: "8", dictValue: 8 },
        { dictLabel: "9", dictValue: 9 },
        { dictLabel: "10", dictValue: 10 },
      ], // 数量option
      quoStatusOptions: [], // 报价单状态option
      unitOptions: [], // 单位option
      currenOptions: [], // 币种option
      cuntryOptions: [], // 国家option
      cuntryOptionsBase: [], // 国家option备份
      countryList: [], // 国家option 检索用
      isEdit: false,
      costListByCountryWeight: null, // 按国家重量批量试算运费
      shipMethodOptions: [], // 发货方式list
      filled: false, // 客户是否已成交
      errorInfo: {
        cgError: ""
      },
      deClassInfoObj: {
        productMultiColumnHeadDTO: [], // 表头信息
        rows: [] // 表格数据
      }, // 详细属性表格
      pageType: "add", // 页面类型
      productUrlData: [], // 多采购链接表格
      productUrlInfo: '', // 采购链接pover弹框中
      oldCountryCode: [], // 报价运费 国家 备份: 记录修改前

      // 运费表格表头筛选
      yfFilter: {
        countryCode: {
          searchText: '',
          tempSelected: [],
          applied: []
        },
        shippingChannel: {
          searchText: '',
          tempSelected: [],
          applied: []
        }
      },
      yfFilterPanel: {
        visible: false,
        type: 'countryCode',
        top: 0,
        left: 0
      },

      // 运费表格吸顶表头相关
      showStickyHeader: false,
      stickyHeaderLeft: 0,
      stickyHeaderTop: 0,
      stickyHeaderWidth: 0,

      // 汇率与价卡更新提醒
      updateReminderVisible: false,
      updateConfirmLoading: false,
      updateReminderInfo: {
        exchangeRateChanged: false,
        exchangeRMBRateChanged: false,
        oldExchangeRate: '',
        newExchangeRate: '',
        oldExchangeRMBRate: '',
        newExchangeRMBRate: '',
        priceCardChanges: [],
      },
      latestPriceCardData: null,

      // 一键重算
      recalcLoading: false,

      replaceArchiveLoading: false
    };
  },

  watch: {
    visibleShow: {
      handler(newInfo) {
        if (newInfo) {
          // 可分区国家获取
          this.nationalZoning = [];
          const countryLc = getCountryPartition();
          Object.keys(countryLc).forEach(key => {
            this.nationalZoning.push(key);
          });
          this.getBusinesOptions();
          this.getMerchantOptions();
          this.getDictData();
          this.getShipMethodOptions();
          this.$nextTick(() => {
            // 安全重置滚动位置（组件在 Drawer 内，DOM 就绪时机不固定，需守卫）
            const mainContentEl = this.$el ? this.$el.querySelector('.main-content') : null;
            if (mainContentEl) mainContentEl.scrollTop = 0;
            this.resetModelForm();
            if (this.detailObj && this.detailObj.id) {
              this.isEdit = true;
              this.getDetailById();
            } else if (
              this.detailObj.type === "previewArchive" &&
              this.detailObj.archiveId != null
            ) {
              this.isEdit = true;
              this.getPreviewArchiveById();
            } else {
              this.isEdit = false;
              // 新增时默认添加"无国家"行
              this.ensureNoCountryRow();
            }
            // 初始化滚动监听（延迟到下一个 tick，确保 DOM 与 refs 全部就绪）
            this.$nextTick(() => {
              this.initScrollListener();
            });
          })
        }
      },
      immediate: true
    },
// 深度监听表单数据变化
//     'formData.countryCode': {
//       handler(newVal, oldVal) {
//         if (newVal === oldVal) return;
//         this.oldCountryCode = oldVal;
//       },
//       deep: true,
//     },
    'formData.largeCargo'(newVal, oldVal) {
      if (newVal === oldVal) return;
      this.formData.overSizeFee = '';
      this.formData.otherFee = '';
      this.handleTotalFeeUpdate();
    },
  },
  computed: {
    // 国内直发(CN)、海外仓(US)且非大货时显示超尺寸费、其他费
    showOverSizeAndOtherFee() {
      return (this.formData.location === 'CN' || this.formData.location === 'US') && !this.formData.largeCargo;
    },
    // 超尺寸费 + 其他费（大货或不可见时为 0）
    overSizeAndOtherFeeSum() {
      if (!this.showOverSizeAndOtherFee) return 0;
      return Number(this.formData.overSizeFee || 0) + Number(this.formData.otherFee || 0);
    },
      isDisabled() {
      if (!this.detailObj) return false;
      const pageType = this.detailObj && this.detailObj.type;
      return pageType === "detail" || pageType === "previewArchive";
    },
isPreviewArchiveMode() {
      return !!(this.detailObj && this.detailObj.type === "previewArchive");
    },
    navTitleText() {
      return this.isPreviewArchiveMode ? "报价预览" : "报价单详情";
    },
    filteredBjyf() {
      let list = this.formData.bjyf;
      const countryFilter = this.yfFilter.countryCode.applied;
      const shippingFilter = this.yfFilter.shippingChannel.applied;
      if (countryFilter.length > 0) {
        list = list.filter(row => row.isNoCountry || countryFilter.includes(row.countryCode));
      }
      if (shippingFilter.length > 0) {
        list = list.filter(row => row.isNoCountry || shippingFilter.includes(row.shippingChannel));
      }
      return list;
    },
    yfCountryFilterOptions() {
      const searchText = this.yfFilter.countryCode.searchText.toLowerCase();
      const shippingApplied = this.yfFilter.shippingChannel.applied;
      let source = this.formData.bjyf.filter(r => !r.isNoCountry && r.countryCode);
      if (shippingApplied.length > 0) {
        source = source.filter(r => shippingApplied.includes(r.shippingChannel));
      }
      const dataSet = new Set(source.map(r => r.countryCode));
      this.yfFilter.countryCode.applied.forEach(v => dataSet.add(v));
      this.yfFilter.countryCode.tempSelected.forEach(v => dataSet.add(v));
      const codes = [...dataSet];
      if (!searchText) return codes;
      return codes.filter(c => c.toLowerCase().includes(searchText));
    },
    yfShippingFilterOptions() {
      const searchText = this.yfFilter.shippingChannel.searchText.toLowerCase();
      const countryApplied = this.yfFilter.countryCode.applied;
      let source = this.formData.bjyf.filter(r => !r.isNoCountry && r.shippingChannel);
      if (countryApplied.length > 0) {
        source = source.filter(r => countryApplied.includes(r.countryCode));
      }
      const dataSet = new Set(source.map(r => r.shippingChannel));
      this.yfFilter.shippingChannel.applied.forEach(v => dataSet.add(v));
      this.yfFilter.shippingChannel.tempSelected.forEach(v => dataSet.add(v));
      const channels = [...dataSet];
      if (!searchText) return channels;
      return channels.filter(c => {
        if (c.toLowerCase().includes(searchText)) return true;
        const opt = this.shipMethodOptions.find(o => o.smCode === c);
        return opt && opt.smNameCn.toLowerCase().includes(searchText);
      });
    },
    // 运费表格中是否存在 shippingFeeFlg 或 totalFeeFlag 处于 loading 状态的批次
    hasLoadingShippingRow() {
      const list = this.formData.bjyf || [];
      for (const row of list) {
        const batches = row.batches || [];
        for (const batch of batches) {
          if (batch.shippingFeeFlg === 'loading' || batch.totalFeeFlag === 'loading') {
            return true;
          }
        }
      }
      return false;
    },
    // 保存按钮是否禁用（关键字段聚焦中、运费 loading、或各类异步联动进行中）
    saveDisabled() {
      const focusing = Object.keys(this.focusedFields).some(k => this.focusedFields[k]);
      const linkage =
        this.saveLinkagePending.currency
        || this.saveLinkagePending.cusCode
        || this.saveLinkagePending.formLinkage;
      return focusing || this.hasLoadingShippingRow || linkage;
    },
    isShowStyleCusCode() {
       let isShowFlg = true;
       // 只有当前styleCusCode 和 cusCode 都为空时，才隐藏
      if(!this.formData.styleCusCode && !this.formData.cusCode) {
        isShowFlg = false;
      }
       return isShowFlg;
    },
    /** 历史报价替换二次确认文案（xxxx = 历史报价创建时间） */
    archiveReplaceConfirmMessage() {
      const d = this.detailObj || {};
      let t = (d.archiveSnapTime && String(d.archiveSnapTime).trim()) || "";
      if (t === "—") t = "";
      const timeLabel = t || "未知时间";
      return `该操作会使用${timeLabel}的历史报价替换当前报价，请谨慎操作`;
    }
  },

  methods: {
    // ===== 关键字段聚焦/失焦：用于禁用保存按钮 =====
    onFieldFocus(key) {
      this.$set(this.focusedFields, key, true);
    },
    onFieldBlur(key) {
    // 延迟800ms 再设置为 false
    let _this = this;
      let ts =  setTimeout(() => {
        clearTimeout(ts);
        _this.$set(_this.focusedFields, key, false);
      }, 800);
      // this.$set(this.focusedFields, key, false);
    },

    /** 币种 / 客户切换等异步联动期间禁用保存 */
    setSaveLinkagePending(key, val) {
      this.$set(this.saveLinkagePending, key, val);
    },

    /** 产品数量/价格/重量/国家等表单联动（可嵌套调用，引用计数） */
    beginFormLinkageSaveBlock() {
      const d = (this.formLinkageLockDepth || 0) + 1;
      this.formLinkageLockDepth = d;
      if (d === 1) {
        this.setSaveLinkagePending('formLinkage', true);
      }
    },
    endFormLinkageSaveBlock() {
      if (!this.formLinkageLockDepth) {
        return;
      }
      this.formLinkageLockDepth -= 1;
      if (this.formLinkageLockDepth === 0) {
        this.setSaveLinkagePending('formLinkage', false);
      }
    },

    /** 运费利润率失焦：等运费批量计算完成后再允许保存 */
    async handleShippingFeeProfitRateBlur() {
      this.onFieldBlur('shippingFeeProfitRate');
      this.beginFormLinkageSaveBlock();
      try {
        // 统一修改运费利润率 为当前输入的值
        this.formData.bjyf.forEach(e => {
          e.batches.forEach(batch => {
            batch.shippingFeeProfitRate = this.formData.shippingFeeProfitRate;
          });
        });
        await this.handleCalcShippingFee('byInpt');
      } finally {
        this.endFormLinkageSaveBlock();
      }
    },

    // ===== 运费表格表头筛选 =====
    getBjyfRealIndex(row) {
      return this.formData.bjyf.indexOf(row);
    },
    getShipChannelLabel(smCode) {
      const opt = this.shipMethodOptions.find(o => o.smCode === smCode);
      return opt ? `(${smCode})${opt.smNameCn}` : smCode;
    },
    openYfFilterPanel(type, e) {
      if (this.yfFilterPanel.visible && this.yfFilterPanel.type === type) {
        this.closeYfFilterPanel();
        return;
      }
      const icon = e.currentTarget;
      const iconRect = icon.getBoundingClientRect();
      this.yfFilter[type].searchText = '';
      this.yfFilter[type].tempSelected = [...this.yfFilter[type].applied];
      this.yfFilterPanel.type = type;
      this.yfFilterPanel.top = iconRect.bottom + 4;
      this.yfFilterPanel.left = iconRect.left - 60;
      this.yfFilterPanel.visible = true;
      this.$nextTick(() => {
        if (this._yfFilterCloseHandler) {
          document.removeEventListener('click', this._yfFilterCloseHandler);
        }
        this._yfFilterCloseHandler = (evt) => {
          const panelEl = this.$el && this.$el.querySelector('.yf-filter-panel');
          if (panelEl && panelEl.contains(evt.target)) return;
          this.closeYfFilterPanel();
        };
        document.addEventListener('click', this._yfFilterCloseHandler);
      });
    },
    closeYfFilterPanel() {
      this.yfFilterPanel.visible = false;
      if (this._yfFilterCloseHandler) {
        document.removeEventListener('click', this._yfFilterCloseHandler);
        this._yfFilterCloseHandler = null;
      }
    },
    handleYfFilterSelectAll(type) {
      const options = type === 'countryCode' ? this.yfCountryFilterOptions : this.yfShippingFilterOptions;
      const current = new Set(this.yfFilter[type].tempSelected);
      options.forEach(opt => current.add(opt));
      this.yfFilter[type].tempSelected = [...current];
    },
    handleYfFilterInverse(type) {
      const options = type === 'countryCode' ? this.yfCountryFilterOptions : this.yfShippingFilterOptions;
      const current = new Set(this.yfFilter[type].tempSelected);
      const result = [];
      this.yfFilter[type].tempSelected.forEach(v => {
        if (!options.includes(v)) result.push(v);
      });
      options.forEach(opt => {
        if (!current.has(opt)) result.push(opt);
      });
      this.yfFilter[type].tempSelected = result;
    },
    handleYfFilterConfirm(type) {
      this.yfFilter[type].applied = [...this.yfFilter[type].tempSelected];
      this.closeYfFilterPanel();
    },
    handleYfFilterReset() {
      this.yfFilter.countryCode = { searchText: '', tempSelected: [], applied: [] };
      this.yfFilter.shippingChannel = { searchText: '', tempSelected: [], applied: [] };
      this.closeYfFilterPanel();
    },
    /** 国家分区后：若当前行国家在国家筛选中已勾选，则把分区国家一并并入 applied（面板打开时同步 tempSelected） */
    mergeCountryPartitionIntoYfFilter(parentCountryCode, partitionCodes) {
      const applied = this.yfFilter.countryCode.applied;
      if (!applied || applied.length === 0 || !parentCountryCode || !partitionCodes || !partitionCodes.length) return;
      if (!applied.includes(parentCountryCode)) return;
      const merged = new Set([...applied, ...partitionCodes]);
      this.yfFilter.countryCode.applied = [...merged];
      if (this.yfFilterPanel.visible && this.yfFilterPanel.type === 'countryCode') {
        const ts = this.yfFilter.countryCode.tempSelected;
        this.yfFilter.countryCode.tempSelected = [...new Set([...ts, ...partitionCodes])];
      }
    },
    /** 已开启发货方式筛选时，行内改渠道会把行筛没；把新渠道并入筛选条件并保持勾选 */
    ensureShippingChannelInYfFilter(val, row) {
      if (!val || !row || row.isNoCountry) return;
      const applied = this.yfFilter.shippingChannel.applied;
      if (!applied || applied.length === 0) return;
      if (applied.includes(val)) return;
      this.yfFilter.shippingChannel.applied = [...applied, val];
      if (this.yfFilterPanel.visible && this.yfFilterPanel.type === 'shippingChannel') {
        const ts = this.yfFilter.shippingChannel.tempSelected;
        if (!ts.includes(val)) {
          this.yfFilter.shippingChannel.tempSelected = [...ts, val];
        }
      }
    },

    // ===== 无国家行辅助方法 =====
    // 创建"无国家"默认行
    createNoCountryRow() {
      const row = {
        countryCode: '',
        isNoCountry: true,
        shippingChannel: '',
        shippingTimeliness: '',
        otherListByCountry: [],
        batches: []
      };
      for (let i = 0; i < this.formData.quantitys.length; i++) {
        row.batches.push({
          quantity: this.formData.quantitys[i],
          declaredPrice: 0,
          tax: 0,
          shippingFee: 0,
          totalFee: 0,
          countryCode: '',
          shippingChannel: '',
          shippingTimeliness: '',
          shippingFeeProfitRate: this.formData.shippingFeeProfitRate || 0
        });
      }
      return row;
    },
    // 确保有且只有一行"无国家"行，并同步运费利润率，同时计算总费用
    ensureNoCountryRow() {
      const noCountryRows = this.formData.bjyf.filter(r => r.isNoCountry);
      if (noCountryRows.length === 0) {
        this.formData.bjyf.unshift(this.createNoCountryRow());
      } else {
        // 同步运费利润率
        noCountryRows[0].batches.forEach(b => {
          b.shippingFeeProfitRate = this.formData.shippingFeeProfitRate || 0;
        });
        // 移除多余的无国家行，只保留第一行
        let found = false;
        this.formData.bjyf = this.formData.bjyf.filter(r => {
          if (r.isNoCountry) {
            if (!found) { found = true; return true; }
            return false;
          }
          return true;
        });
      }
      // 计算无国家行的总费用
      this.calcNoCountryTotalFee();
    },
    // 移除所有"无国家"行
    removeNoCountryRows() {
      this.formData.bjyf = this.formData.bjyf.filter(r => !r.isNoCountry);
    },
    // 计算无国家行的总费用（总费用 = 产品费 + 打包费 + 定制费 + 超尺寸费 + 其他费 + 操作费 + 续件费 + 税费 + 运费）
    calcNoCountryTotalFee() {
      const noCountryRow = this.formData.bjyf.find(r => r.isNoCountry);
      if (!noCountryRow || !noCountryRow.batches) return;
      noCountryRow.batches.forEach(batch => {
        const itemProductFeesObj = this.formData.productFees.find(item => item.qus === batch.quantity);
        const itemStepCostsObj = this.formData.stepCosts.find(item => item.qus === batch.quantity);
        let hWXJCost = 0;
        if (this.formData.location !== 'CN') {
          hWXJCost = Number(this.formData.operateCost || 0) + (itemStepCostsObj ? Number(itemStepCostsObj.cost) : 0);
        }
        const totalFinallNum = (itemProductFeesObj ? Number(itemProductFeesObj.cost) : 0)
          + Number(this.formData.packingFee || 0)
          + Number(this.formData.customizeFee || 0)
          + this.overSizeAndOtherFeeSum
          + hWXJCost
          + Number(batch.tax || 0)
          + Number(batch.shippingFee || 0);
        batch.totalFee = Number.isFinite(totalFinallNum) ? totalFinallNum.myToFixed(2) : '0';
      });
    },
    // ===========================

    // 报价运费表格行复制
    handleCopyTableRow(row, index){
      // 在当前index 下面 复制插入一行相同的
      this.formData.bjyf.splice(index + 1, 0, JSON.parse(JSON.stringify(row)));
    },
    //重置表单内容
    resetModelForm(){
      this._cusCodeSeq = (this._cusCodeSeq || 0) + 1;
      this._currencyChangeSeq = (this._currencyChangeSeq || 0) + 1;
      this._urlResetSeq = (this._urlResetSeq || 0) + 1;
      this.saveLinkagePending.currency = false;
      this.saveLinkagePending.cusCode = false;
      this.saveLinkagePending.formLinkage = false;
      this.formLinkageLockDepth = 0;
      if (this.$refs.ruleForm) this.$refs.ruleForm.resetFields();
      this.formData = JSON.parse(JSON.stringify(this.BaseFormData));
      this.pageType = (this.detailObj && this.detailObj.type) || 'add';
      // 无论 detailObj 是否存在，都必须先重置采购链接相关状态，防止提前 return 导致旧链接残留
      this.productUrlData = [];
      this.productUrlInfo = '';
      this.plateSkus = [];
      this.deClassInfoObj = {
        productMultiColumnHeadDTO: [],
        rows: []
      };
      this.errorInfo.cgError = '';
      if (!this.detailObj) return;
      if (this.$refs.ruleForm) this.$refs.ruleForm.resetFields();
      this.formData.bjyf = [];
      this.yfFilter.countryCode = { searchText: '', tempSelected: [], applied: [] };
      this.yfFilter.shippingChannel = { searchText: '', tempSelected: [], applied: [] };
      this.closeYfFilterPanel();
    },
    /**
     * 统一计算单个批次的总费用
     * 总费 = 产品费 + 打包费 + 定制费 + 超尺寸费 + 其他费 + 操作费(海外仓) + 续件费(海外仓) + 税费 + 运费
     */
    calcBatchTotalFee(batch) {
      const productFeeObj = this.formData.productFees.find(f => Number(f.qus) === Number(batch.quantity));
      const stepCostObj = this.formData.stepCosts.find(f => Number(f.qus) === Number(batch.quantity));
      let overseasCost = 0;
      if (this.formData.location !== 'CN') {
        overseasCost = Number(this.formData.operateCost || 0) + (stepCostObj ? Number(stepCostObj.cost) : 0);
      }
      const total = (productFeeObj ? Number(productFeeObj.cost) : 0)
        + Number(this.formData.packingFee || 0)
        + Number(this.formData.customizeFee || 0)
        + this.overSizeAndOtherFeeSum
        + overseasCost
        + Number(batch.tax || 0)
        + Number(batch.shippingFee || 0);
      batch.totalFee = total.myToFixed(2);
      return batch.totalFee;
    },
    /** 将详情/历史报价接口返回写入表单（与 /detail 一致） */
    applyQuotationDetailPayload(resData) {
      if (!resData) return;
      const fees = resData.countryShippingFees || [];
      fees.forEach(ite => {
        ite.batches = ite.quotationShippingFeeDTOList;
      });
      Object.assign(this.formData, resData);
      this.formData.bjyf = fees;
      this.filled = resData.filled;
      this.plateSkus = resData.plateSkus || [];
      resData.cusExchangeRate &&
        (this.formData.exchangeRate = resData.cusExchangeRate);
      resData.cusLatsStyleCode &&
        (this.formData.latsStyleCode = resData.cusLatsStyleCode);
      if (
        resData.businessMans &&
        resData.businessMans.length > 0 &&
        resData.filled &&
        !resData.busUserId
      ) {
        this.formData.busUserId = resData.businessMans[0].userId;
      }
      this.analyze1688ByDetail(resData.productUrl1688);
      this.handleCallByCountry(this.formData.countryCode, true);
      const _this = this;
      const t = setTimeout(() => {
        clearTimeout(t);
        _this.oldCountryCode = resData.countryCode;
      }, 1000);
    },
    // 根据ID获取详情
    getDetailById() {
      const urlParams = this.detailObj;
      if (!urlParams || !urlParams.id) {
        this.$message.warning("请通过报价单ID进行查询");
        return;
      }
      this.loadings = true;
      getDetailInfoById({ id: urlParams.id }).then(res => {
        this.loadings = false;
        if (res.data) {
          res.data.countryShippingFees.forEach(ite=>{
            ite.batches = ite.quotationShippingFeeDTOList;
            // 恢复"无国家"行标记
            if(ite.countryCode === '' || ite.countryCode === null || ite.countryCode === undefined){
              ite.countryCode = '';
              ite.isNoCountry = true;
            }
          });
          Object.assign(this.formData, res.data);
          this.formData.bjyf = res.data.countryShippingFees;
          this.filled = res.data.filled;
          this.plateSkus = res.data.plateSkus || [];
          // res.data.cusCurrency && (this.formData.currency = res.data.cusCurrency); // 客户默认币种
          res.data.cusExchangeRate && (this.formData.exchangeRate = res.data.cusExchangeRate); // 客户初始汇率
          res.data.cusLatsStyleCode && (this.formData.latsStyleCode = res.data.cusLatsStyleCode)
          // this.formData.exchangeRMBRate = res.data.exchangeRMBRate; // RMB 对其他币种汇率
          if(res.data.businessMans && res.data.businessMans.length > 0 && res.data.filled && !res.data.busUserId){
            this.formData.busUserId = res.data.businessMans[0].userId;
          }
          this.productUrlData = res.data.productUrl1688s || [];
          this.analyze1688ByDetail(res.data.productUrl1688); // 获取产品属性
          this.handleCallByCountry(this.formData.countryCode, true); // 获取运费模板运费
          this.oldCountryCode = [...(res.data.countryCode || [])];
          // 检测汇率和价卡是否有更新
          this.$nextTick(() => {
            this.checkUpdateReminder();
          });
        }
      }).catch(err=>{
        this.loadings = false;
      });
    },
    getPreviewArchiveById() {
      const aid =
        this.detailObj && this.detailObj.archiveId != null
          ? this.detailObj.archiveId
          : null;
      if (aid == null) {
        this.$message.warning("请通过历史报价ID进行查询");
        return;
      }
      this.loadings = true;
      previewArchive(aid)
        .then(res => {
          this.loadings = false;
          if (res.data) {
            this.applyQuotationDetailPayload(res.data);
            this.$nextTick(() => {
              this.emitArchivePreviewDrawerTitle();
            });
          }
        })
        .catch(() => {
          this.loadings = false;
        });
    },
    emitArchivePreviewDrawerTitle() {
      if (!this.isPreviewArchiveMode) return;
      const d = this.detailObj || {};
      const no =
        (this.formData && this.formData.quotationNo) ||
        d.archiveQuotationNo ||
        "";
      let time = (d.archiveSnapTime && String(d.archiveSnapTime).trim()) || "";
      if (time === "—") time = "";
      const prefix = [no, time].filter(t => t && String(t).trim()).join(" ");
      const title = prefix ? `${prefix} 历史报价预览` : "历史报价预览";
      this.$emit("archive-preview-drawer-title", title);
    },
    confirmReplaceWithArchive() {
      const aid = this.detailObj && this.detailObj.archiveId;
      if (aid == null) {
        this.$message.warning("缺少历史报价ID");
        return;
      }
      this.$confirm(this.archiveReplaceConfirmMessage, "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      })
        .then(() => {
          this.replaceArchiveLoading = true;
          cancalChangeSingle(aid)
            .then(() => {
              this.$message.success("替换成功");
              this.$emit("archiveReplaceSuccess");
              this.back();
            })
            .catch(() => {})
            .finally(() => {
              this.replaceArchiveLoading = false;
            });
        })
        .catch(() => {});
    },
    rowClassName({ row }) {
      return row.isTitle ? "table-title-row" : "";
    },
    // 详情1688链接获取数据
    analyze1688ByDetail(url) {
      if (!url) {
        return;
      }
      analysisUrl({ url: url })
        .then(res => {
          this.deClassInfoObj = res.data?res.data.productMultiColumnDTO : null;
        })
        .catch(err => {
          this.$message.error(err.message);
        });
    },
    // 采购链接清空：同步删除多采购链接管理中对应的数据
    handleProductUrlClear(){
      this.syncRemoveCurrentProductUrl('');
    },
    // 根据传入的 oldUrl 在 productUrlData 中找到并删除该条；
    // 如果删除后仍有数据，把第一条设置为默认，并赋值给 formData.productUrl1688
    syncRemoveCurrentProductUrl(oldUrl){
      if(!this.productUrlData || this.productUrlData.length === 0){
        this.formData.productUrl1688 = '';
        this.errorInfo.cgError = '';
        return;
      }
      let targetUrl = oldUrl;
      // 没有传入旧链接时，优先删除当前默认的那一条
      if(!targetUrl){
        const defaultItem = this.productUrlData.find(o => o.isDefault);
        targetUrl = defaultItem ? defaultItem.productUrl1688 : '';
      }
      if(targetUrl){
        const idx = this.productUrlData.findIndex(o => o.productUrl1688 === targetUrl);
        if(idx > -1){
          this.productUrlData.splice(idx, 1);
        }
      }
      // 删除后还有剩余 -> 第一条置为默认 并同步到表单
      if(this.productUrlData.length > 0){
        this.productUrlData.forEach(o => { o.isDefault = false; });
        this.productUrlData[0].isDefault = true;
        this.formData.productUrl1688 = this.productUrlData[0].productUrl1688;
      }else{
        this.formData.productUrl1688 = '';
      }
      this.errorInfo.cgError = '';
    },
    // 采购链接失焦 加入到 采购链接管理列表
    handleProductUrlBlur(){
      if(!this.formData.productUrl1688){
        // 失焦时为空：同步删除多采购链接管理中对应的数据
        this.syncRemoveCurrentProductUrl('');
        return;
      }
      // 提取 URL 主干，去掉查询参数，并回填到表单
      const cleanUrl = this.getUrlBase(this.formData.productUrl1688);
      this.formData.productUrl1688 = cleanUrl;
      // 失焦时不再调用解析接口，直接插入/更新到多采购链接管理数组
      this.errorInfo.cgError = this.is1688Url(cleanUrl) ? '' : '非1688链接';
      if(this.productUrlData.length === 0){
        this.productUrlData.push({
          productUrl1688: cleanUrl,
          companyName: '',
          isDefault: true
        });
        return;
      }
      this.productUrlData = ArrayUniqueUtils.byProperty(this.productUrlData, 'productUrl1688');
      const existIdx = this.productUrlData.findIndex(o => o.productUrl1688 === cleanUrl);
      if(existIdx > -1){
        this.productUrlData.forEach(o => { o.isDefault = false; });
        this.productUrlData[existIdx].isDefault = true;
      }else{
        this.productUrlData.forEach(o => { o.isDefault = false; });
        this.productUrlData.unshift({
          productUrl1688: cleanUrl,
          companyName: '',
          isDefault: true
        });
      }

    },
    // 多采购链接popver 展开时
    handlePopverShow(){
      this.$nextTick(()=>{
        if(this.formData.productUrl1688){
          // 展开多采购链接管理时不再自动调用解析接口，仅做本地数据同步
          if(this.productUrlData.length === 0){
            this.productUrlData.push({
              productUrl1688: this.formData.productUrl1688,
              companyName: '',
              isDefault: true
            });
            return;
          }
          this.productUrlData = ArrayUniqueUtils.byProperty(this.productUrlData, 'productUrl1688');
          const existIdx = this.productUrlData.findIndex(o => o.productUrl1688 === this.formData.productUrl1688);
          if(existIdx > -1){
            this.productUrlData.forEach(o => { o.isDefault = false; });
            this.productUrlData[existIdx].isDefault = true;
          }else{
            this.productUrlData.forEach(o => { o.isDefault = false; });
            this.productUrlData.unshift({
              productUrl1688: this.formData.productUrl1688,
              companyName: '',
              isDefault: true
            });
          }
        }
      })
    },
    // 获取 URL 主干部分（去除查询参数与哈希，保留协议+域名+路径；若含 id 参数则额外保留 ?id=xxx）
    getUrlBase(url) {
      try {
        const u = new URL(url);
        const base = (u.origin + u.pathname).replace(/\/+$/, '');
        const id = u.searchParams.get('id');
        return id !== null ? `${base}?id=${id}` : base;
      } catch(e) {
        const withoutHash = url.split('#')[0];
        const [path, query = ''] = withoutHash.split('?');
        const base = path.replace(/\/+$/, '');
        const idMatch = query.match(/(?:^|&)id=([^&]*)/);
        return idMatch ? `${base}?id=${idMatch[1]}` : base;
      }
    },
    // 校验是否为 1688 链接
    is1688Url(url) {
      try {
        const host = new URL(url).hostname;
        return /(?:^|\.)1688\.com$/.test(host);
      } catch(e) {
        return false;
      }
    },
    // 多采购链接添加
    addProductUrl(){
      // 请求进行中时拒绝重复调用，防止连续点击重复添加
      if(this.urlTableLoading) return;
      if(this.productUrlInfo){
        // 提取 URL 主干并回填输入框
        const cleanUrl = this.getUrlBase(this.productUrlInfo);
        this.productUrlInfo = cleanUrl;

        const isDuplicate = this.productUrlData.some(item => this.getUrlBase(item.productUrl1688) === cleanUrl);
        if(isDuplicate){
          this.$message.warning('重复添加');
          return;
        }

        this.urlTableLoading = true;
        // 记录当前重置序号，防止表单重置后旧的异步响应仍写入数据
        const currentResetSeq = this._urlResetSeq || 0;
        parse1688UrlApi({ url: cleanUrl })
          .then(res => {
            this.urlTableLoading = false;
            // 表单已被重置（新建或切换），丢弃本次响应
            if ((this._urlResetSeq || 0) !== currentResetSeq) return;
            const { urlType, product1688DetailDTO } = res.data || {};
            if(urlType === 2){
              this.$message.error('当前1688链接解析失败');
              return;
            }
            // urlType: 0=非1688链接 1=1688链接
            this.errorInfo.cgError = urlType === 1 ? '' : '非1688链接';
            // 将已有条目全部取消默认，新增条目自动设为默认
            this.productUrlData.forEach(o => { o.isDefault = false; });
            let obj = {
              productUrl1688: cleanUrl,
              companyName: product1688DetailDTO ? product1688DetailDTO.companyName : '',
              isDefault: true
            };
            this.productUrlData.unshift(obj);
            // 回填采购链接表单字段
            this.formData.productUrl1688 = cleanUrl;
            this.productUrlInfo = '';
          })
          .catch(err => {
            this.urlTableLoading = false;
            if ((this._urlResetSeq || 0) !== currentResetSeq) return;
            this.$message.error(err.message);
            this.errorInfo.cgError = err.message;
          });


      }
    },
    // 多采购链接删除
    handleRemovePop(item, index){
     this.productUrlData.splice(index, 1);
     // 删除以后自动设置第一条为默认，并回填到采购链接字段（不再自动调用解析接口）
      if(this.productUrlData.length > 0){
        this.productUrlData.forEach(o => { o.isDefault = false; });
        this.productUrlData[0].isDefault = true;
        const defaultUrl = this.productUrlData[0].productUrl1688;
        this.formData.productUrl1688 = defaultUrl;
        this.errorInfo.cgError = this.is1688Url(defaultUrl) ? '' : '非1688链接';
      }else{
        this.formData.productUrl1688 = '';
        this.errorInfo.cgError = '';
      }
    },
    // 多采购链接设置默认
    handleChangeRadio(item){
      this.productUrlData.forEach((o)=>{
        o.isDefault = false;
      })
      item.isDefault = true;
      this.formData.productUrl1688 = item.productUrl1688;
      // 将设为默认的链接移到列表顶部
      const index = this.productUrlData.indexOf(item);
      if (index > 0) {
        this.productUrlData.splice(index, 1);
        this.productUrlData.unshift(item);
      }
    },

    // 初始化滚动监听
    initScrollListener() {
      this.$nextTick(() => {
        const mainContent = this.$el ? this.$el.querySelector('.main-content') : null;
        if (mainContent) {
          mainContent.addEventListener('scroll', this.handleScroll);
        }
        // 监听运费主表格横向滚动，同步吸顶表头横向位置
        this._addYfTableHScrollListener();
      });
    },
    _addYfTableHScrollListener() {
      this.$nextTick(() => {
        const mainTable = this.$refs.yfTableRef;
        if (!mainTable) return;
        const bodyWrapper = mainTable.$el.querySelector('.el-table__body-wrapper');
        if (bodyWrapper) {
          bodyWrapper.addEventListener('scroll', this.syncStickyHorizontalScroll);
        }
      });
    },

    // 滚动监听处理
    handleScroll() {
      const sections = this.navItems;
      const mainContentEl = this.$el ? this.$el.querySelector('.main-content') : null;
      if (!mainContentEl) return;
      const scrollTop = mainContentEl.scrollTop;

      let current = sections[0].key;
      for (let i = 0; i < sections.length; i++) {
        const section = sections[i];
        const el = this.$refs[section.key];
        if (el && el.$el) {
          const offsetTop = el.$el.offsetTop;
          if (scrollTop + 100 >= offsetTop) {
            current = section.key;
          }
        }
      }
      this.currentSection = current;

      // 检测运费表格表头是否需要吸顶
      this.updateStickyYfHeader();
    },

    // 滚动到指定区域
    scrollToSection(key) {
      const el = this.$refs[key];
      if (el && el.$el) {
        const mainContent = this.$el ? this.$el.querySelector('.main-content') : null;
        if (!mainContent) return;
        mainContent.scrollTo({
          top: el.$el.offsetTop - 80,
          behavior: 'smooth'
        });
        this.currentSection = key;

        // 确保对应面板展开
        if (!this.activeCollapse.includes(key)) {
          this.activeCollapse.push(key);
        }
      }
    },

    // ──────────────────────────────────────────────
    // 运费表格吸顶表头逻辑
    // ──────────────────────────────────────────────

    /**
     * 判断运费主表格表头是否已滚出可视区域
     * 是则显示 fixed 吸顶表头，否则隐藏
     */
    updateStickyYfHeader() {
      const mainTable = this.$refs.yfTableRef;
      const mainContent = this.$el.querySelector('.main-content');
      if (!mainTable || !mainContent) {
        this.showStickyHeader = false;
        return;
      }

      const tableEl = mainTable.$el;
      const tableRect = tableEl.getBoundingClientRect();
      const contentRect = mainContent.getBoundingClientRect();

      // 取表头区域高度
      const headerWrapperEl = tableEl.querySelector('.el-table__header-wrapper');
      const headerHeight = headerWrapperEl ? headerWrapperEl.offsetHeight : 40;

      // 当表格顶部已滚出可视区顶部，且表格底部仍在可视区内（至少留两行高度）时，显示吸顶表头
      const shouldShow =
        tableRect.top < contentRect.top &&
        tableRect.bottom > contentRect.top + headerHeight * 2;

      this.showStickyHeader = shouldShow;

      if (shouldShow) {
        // 实时更新 fixed 定位坐标（跟随 mainContent 左边缘 + 表格宽度）
        this.stickyHeaderTop = contentRect.top;
        this.stickyHeaderLeft = tableRect.left;
        this.stickyHeaderWidth = tableRect.width;

        this.$nextTick(() => {
          this.syncStickyColumnWidths();
          this.syncStickyHorizontalScroll();
        });
      }
    },

    /**
     * 将主表格各列的实际宽度同步给吸顶表头，保证列宽完全一致
     */
    syncStickyColumnWidths() {
      const mainTable = this.$refs.yfTableRef;
      const stickyTable = this.$refs.stickyYfTableRef;
      if (!mainTable || !stickyTable) return;

      // 同步 colgroup col 宽度
      const mainCols = mainTable.$el.querySelectorAll('.el-table__header colgroup col');
      const stickyCols = stickyTable.$el.querySelectorAll('.el-table__header colgroup col');
      mainCols.forEach((col, idx) => {
        if (stickyCols[idx]) {
          stickyCols[idx].style.width = col.style.width || col.getAttribute('width') + 'px';
          stickyCols[idx].style.minWidth = col.style.minWidth || '';
        }
      });

      // 同步表头 table 元素整体宽度
      const mainHeaderTable = mainTable.$el.querySelector('.el-table__header');
      const stickyHeaderTable = stickyTable.$el.querySelector('.el-table__header');
      if (mainHeaderTable && stickyHeaderTable) {
        stickyHeaderTable.style.width = mainHeaderTable.offsetWidth + 'px';
      }

      // 同步 fixed-right 列的 col 宽度
      const mainFixedRightCols = mainTable.$el.querySelectorAll('.el-table__fixed-right .el-table__header colgroup col');
      const stickyFixedRightCols = stickyTable.$el.querySelectorAll('.el-table__fixed-right .el-table__header colgroup col');
      mainFixedRightCols.forEach((col, idx) => {
        if (stickyFixedRightCols[idx]) {
          stickyFixedRightCols[idx].style.width = col.style.width || col.getAttribute('width') + 'px';
        }
      });
    },

    /**
     * 将主表格的横向滚动位置同步给吸顶表头
     */
    syncStickyHorizontalScroll() {
      if (!this.showStickyHeader) return;
      const mainTable = this.$refs.yfTableRef;
      const stickyTable = this.$refs.stickyYfTableRef;
      if (!mainTable || !stickyTable) return;

      const mainBodyWrapper = mainTable.$el.querySelector('.el-table__body-wrapper');
      const stickyHeaderWrapper = stickyTable.$el.querySelector('.el-table__header-wrapper');
      if (mainBodyWrapper && stickyHeaderWrapper) {
        stickyHeaderWrapper.scrollLeft = mainBodyWrapper.scrollLeft;
      }
    },

    // ──────────────────────────────────────────────

    // 产品图片
    handleImgChange(imgList, formItem){
      this.formData[formItem] = imgList;
    },
    //平台SKU 回车 添加
    addPlateSku(){
      if(this.formData.plateSku){
        this.plateSkus.push(this.formData.plateSku);
        this.formData.plateSku = '';
      }
    },
    // 平台SKU 删除
    handleCloseBySkutag(tag){
      const idx = this.plateSkus.indexOf(tag);
      if (idx >= 0) this.plateSkus.splice(idx, 1);
    },
     // 设置发货方式
    handleSetshippingChannel(item){
      // 当前行的发货方式自动覆盖并填充到全表格
      if(item.shippingChannel){
        const srcTplId = (item.batches && item.batches[0]) ? item.batches[0].shipTplId : '';
        this.formData.bjyf.forEach(ite=>{
          if(ite.countryCode != item.countryCode){
            ite.shippingChannel = item.shippingChannel;
            ite.shippingTimeliness = item.shippingTimeliness;
            ite.batches.forEach((ite2)=>{
              ite2.shipTplId = srcTplId;
            })
          }
        })
        this.ensureShippingChannelInYfFilter(item.shippingChannel, item);
        // 批量重算运费
        this.handleCalcShippingFee('byInpt');


      }else {
        this.$message.warning('请选择发货方式')
      }
    },

    /**
     * 同重量不同运费 单行 运费一致
     * sorceType: 如果来自copy 不做任何处理 ,inputButton 来自行内点击
     * **/
    handleSetShipfeeYb(item, parantItem, sorceType){
      parantItem.shippingFee = item.shippingFee;
      // 总费loading
      this.$set(parantItem, 'totalFeeFlag', 'loading');
      this.simulateDocumentClick();
      this.calcBatchTotalFee(parantItem);
      // 总费loading = false
      this.$set(parantItem, 'totalFeeFlag', 'true');
      // 重算当前批次下 运费利润率
      // 根据公式反推算运费利润率  试算运费 * (1 + 运费利润率 %) / 汇率 = 运费
      if (parantItem.shippingFeeOriginal) {
        let shippingFeeProfitRate = ((((parantItem.shippingFee * parantItem.shippingFeeExchangeRate) / parantItem.shippingFeeOriginal) - 1) * 100).myToFixed(2);
        const refKey = `sfeeRef${item.countryCode}${parantItem.quantity}`;
        if (this.$refs[refKey] && this.$refs[refKey][0]) {
          this.$refs[refKey][0].handleEditValue(shippingFeeProfitRate);
        }
        parantItem.shippingFeeProfitRate = shippingFeeProfitRate;
      }
       if(sorceType === 'inputButton'){
         this.handleIsagereeShippingFee('byRow', parantItem, item)
       }



    },

    // ============  ============

    back() {
      this.$emit('closeDialog', false);
    },

    save() {
      this.loadings = true;
      if(this.formData.location === 'CN'){
        this.formData.operateCost = '';
        this.formData.stepCosts = [{qus: 1, cost: ''}];
      }
      this.$refs['ruleForm'].validate((valid) => {
        if (valid) {
          const params = JSON.parse(JSON.stringify(this.formData));
          params.bjyf.forEach(ite=>{
            ite.quotationShippingFeeDTOList = ite.batches;
          })
          params.countryShippingFees = params.bjyf;
          params.productUrl1688s = this.productUrlData;
          params.plateSkus = this.plateSkus;

          // 处理内部图片备注：转换为纯URL字符串数组
          if (params.internalUrlNotes && Array.isArray(params.internalUrlNotes)) {
            params.internalUrlNotes = params.internalUrlNotes.map(item => {
              // 如果是对象格式，提取url字段；如果已经是字符串，直接返回
              return typeof item === 'object' && item !== null ? (item.url || '') : item;
            }).filter(url => url && url.trim()); // 过滤空值
          }
          // console.log(params, '记得保存打开注释');
          // this.loadings = false;
          // return
          const doSave = () => {
            addOrUpdate(params).then(res => {
              this.loadings = false;
              this.$message.success(
                this.pageType === "add" ? "新增成功" : "修改成功"
              );
              this.back();
            }).catch(err=>{
              this.loadings = false;
            });
          };

          const warnings = [];
          this.formData.bjyf.forEach(row => {
            if (row.isNoCountry || !row.countryCode || !row.shippingChannel) return;
            row.batches && row.batches.forEach((batch, batchIdx) => {
              const zeroItems = [];
              if (Number(batch.shippingFee) === 0) zeroItems.push('运费');
              if (Number(batch.totalFee) === 0) zeroItems.push('总费');
              if (zeroItems.length > 0) {
                warnings.push(
                  `国家 <b>${row.countryCode}</b>，渠道 <b>${row.shippingChannel}</b>，第${batchIdx + 1}批次的 ${zeroItems.join('和')} 为0`
                );
              }
            });
          });

          if (warnings.length > 0) {
            const msg = `以下运费数据存在异常：<br><br>${warnings.join('<br>')}<br><br>是否继续保存？`;
            this.$confirm(msg, '提示', {
              confirmButtonText: '继续保存',
              cancelButtonText: '取消',
              type: 'warning',
              dangerouslyUseHTMLString: true,
              customClass: 'errormag-box'
            }).then(() => {
              doSave();
            }).catch(() => {
              this.loadings = false;
            });
          } else {
            doSave();
          }
        } else {
          this.loadings = false;
          return false;
        }
      });
    },

    // 是否需要税费 change 事件
    handleChangeTaxesraquired(val){
      // val = false, 运费表格中的所有tax 需要改为0
      let _this = this;
      if(!val){
        if(this.formData.bjyf.length > 0){
          this.formData.bjyf.forEach(items=>{
             if(items.batches && items.batches.length > 0){
               items.batches.forEach(item=>{
                this.$set(item, 'totalFeeFlag', 'loading')
                 item.tax = 0;
                 this.calcBatchTotalFee(item);
                 _this.$set(item, 'totalFeeFlag', 'true')
               })
             }
          })
        }
      }else {
        // 独立使用change时, 需要重新计算总费用
        this.getDeclaredPriceByTable('isInpt');
      }

    },

    // 通过URL地址上传
    uploadByURL(type) {
      this.modelImgInfo.show = true;
      this.modelImgInfo.form.imgType = type;
    },

    // ==================== 总费用明细 popper ====================

    /**
     * 悬浮"总费用"单元格时调用，拉取当前数量下的 MOQ 费用明细列表
     * GET /admin/quotation/moq/list
     * @param {Object} row      bjyf 行数据（含 id / countryCode）
     * @param {Number} batchIdx 数量列下标
     */
    async fetchTotalFeeDetail(row, batchIdx) {
      this.totalFeePopperData.loading = true;
      this.totalFeePopperData.list = [];
      try {
        const batch = row.batches[batchIdx];
        const res = await getMoqListApi({
          quotationId: this.formData.id,
          quantity: batch.quantity,
          quantityUnit: this.formData.quantityUnit,
          shippingFeeId: batch.shippingFeeId
        });
        if (res && res.code === 200) {
          this.totalFeePopperData.list = res.data || [];
        }
      } catch (e) {
        console.error('获取MOQ费用明细失败', e);
      } finally {
        this.totalFeePopperData.loading = false;
      }
    },

    // ==================== END 总费用明细 ====================

    // ==================== 维护MOQ 相关方法 ====================

    /** 打开 MOQ 弹窗，先展示弹窗再请求接口 */
    async openMoqDialog(item, index) {
      this.moqDialog.currentIndex = index;
      this.moqDialog.currentItem = item;
      this.moqDialog.tableData = [];
      // this.moqDialog.loading = true;
      this.moqDialog.show = true;
      // 如果quotationMoqList为空，直接插入一行
      if(this.formData.quotationMoqList.length === 0){
        this.moqDialog.tableData.push({ moqStart: '', moqEnd: '', productFee: '', _moqError: '' });
        return;
      }
      // quotationMoqList 如果数量大于1
      if(this.formData.quotationMoqList.length > 0){
        let formMoqArray = JSON.parse(JSON.stringify(this.formData.quotationMoqList));
        let itempp = formMoqArray.find(m => Number(m.quantity) === Number(item.qus));
        if(itempp){
          itempp.moqs.forEach(m=>{
            m.moqStart = String(m.moqMin || '');
            m.moqEnd = String(m.moqMax || '');
            m.productFee = m.productFee != null ? String(m.productFee) : '';
            m.sort = m.sort || 0;
            m._moqError = '';
          })
          this.moqDialog.tableData = itempp.moqs;
        }
      }



      // try {
      //   // 有报价单 ID 时从后端拉取最新 MOQ 数据
      //   if (this.formData.id) {
      //     const res = await getMoqListApi({
      //       quotationId: this.formData.id,
      //       quantity: item.qus,
      //       quantityUnit: this.formData.quantityUnit,
      //       shippingFeeId: undefined   // 仅查列表，不需要总费用计算
      //     });
      //     if (res && res.code === 200 && res.data && res.data.length) {
      //       this.moqDialog.tableData = res.data.map(r => ({
      //         id: r.id || undefined,
      //         moqStart: String(r.moqMin || ''),
      //         moqEnd: (r.moqMax && r.moqMax !== r.moqMin) ? String(r.moqMax) : '',
      //         productFee: r.productFee != null ? String(r.productFee) : '',
      //         sort: r.sort || undefined,
      //         _moqError: ''
      //       }));
      //       return;
      //     }
      //   }
      //   // 无 ID 或接口无数据 → 回退到 quotationMoqList 本地暂存或空行
      //   const localEntry = this.formData.quotationMoqList.find(m => Number(m.quantity) === Number(item.qus));
      //   const existList = localEntry && localEntry.moqs && localEntry.moqs.length
      //     ? localEntry.moqs.map(r => ({
      //         id: r.id || undefined,
      //         moqStart: String(r.moqMin || ''),
      //         moqEnd: (r.moqMax && r.moqMax !== r.moqMin) ? String(r.moqMax) : '',
      //         productFee: r.productFee != null ? String(r.productFee) : '',
      //         sort: r.sort || undefined,
      //         _moqError: ''
      //       }))
      //     : [{ moqStart: '', moqEnd: '', productFee: '', _moqError: '' }];
      //   this.moqDialog.tableData = existList;
      // } catch (e) {
      //   console.error('查询MOQ列表失败', e);
      //   this.moqDialog.tableData = [{ moqStart: '', moqEnd: '', productFee: '', _moqError: '' }];
      // } finally {
      //   this.moqDialog.loading = false;
      // }
    },

    /** 添加一行 */
    addMoqRow() {
      this.moqDialog.tableData.push({ moqStart: '', moqEnd: '', productFee: '', _moqError: '' });
    },

    /** 删除某行 */
    removeMoqRow(idx) {
      this.moqDialog.tableData.splice(idx, 1);
    },

    /** 关闭弹窗（取消） */
    cancelMoqDialog() {
      this.moqDialog.show = false;
      this.moqDialog.tableData = [];
      this.moqDialog.currentIndex = -1;
    },

    /** 校验单行 MOQ：开始/结束须为正整数；若填结束值则须 ≥ 开始值 */
    _validateMoqValue(row) {
      const start = String(row.moqStart || '').trim();
      const end = String(row.moqEnd || '').trim();
      if (!start) return '请输入MOQ开始值';
      if (!/^\d+$/.test(start) || parseInt(start) <= 0) return 'MOQ开始值必须为正整数';
      if (end !== '') {
        if (!/^\d+$/.test(end) || parseInt(end) <= 0) return 'MOQ结束值必须为正整数';
        if (parseInt(end) < parseInt(start)) return 'MOQ结束值不能小于开始值';
      }
      return '';
    },

    /** MOQ 弹窗内输入失焦时刷新单行错误提示 */
    syncMoqRowError(row) {
      row._moqError = this._validateMoqValue(row);
    },

    /** 将行数据组合成 moq 字符串（有结束值则为区间，否则为单值） */
    _buildMoqStr(row) {
      const start = String(row.moqStart || '').trim();
      const end = String(row.moqEnd || '').trim();
      return end ? `${start}-${end}` : start;
    },

    /** 保存 MOQ 数据 */
    async saveMoqData() {
      const list = this.moqDialog.tableData;
      let hasError = false;

      // 1. 逐行格式校验
      list.forEach(row => {
        row._moqError = this._validateMoqValue(row);
        if (row._moqError) hasError = true;
      });

      if (hasError) {
        this.$message.warning('请检查MOQ填写是否正确');
        return;
      }

      // 2. 重复校验
      const seen = []; // 已处理行的 { start, end, rowIdx }
      for (let i = 0; i < list.length; i++) {
        const curStart = parseInt(list[i].moqStart);
        const curEnd = list[i].moqEnd ? parseInt(list[i].moqEnd) : parseInt(list[i].moqStart);

        // 规则1：同行 moqStart 与 moqEnd 完全相同（即填了结束值且与开始值相同）
        if (list[i].moqEnd && curStart === curEnd) {
          list[i]._moqError = 'MOQ开始值与结束值不能相同';
          hasError = true;
          continue;
        }

        // 规则2：行与行之间起止值完全相同
        for (let j = 0; j < seen.length; j++) {
          const { start: ps, end: pe } = seen[j];
          if (curStart === ps && curEnd === pe) {
            list[i]._moqError = `与第${j + 1}行的MOQ范围完全相同`;
            hasError = true;
            break;
          }
        }
        seen.push({ start: curStart, end: curEnd });
      }

      if (hasError) {
        this.$message.warning('存在重复的MOQ值，请检查');
        return;
      }

      // 3. 校验通过 → 暂存到 formData.quotationMoqList
      const idx = this.moqDialog.currentIndex;
      if (idx < 0 || idx >= this.formData.productFees.length) return;

      const feeItem = this.formData.productFees[idx];
      const moqs = list.map((r, i) => ({
        ...(r.id ? { id: r.id } : {}),
        moqMin: parseInt(r.moqStart),
        moqMax: r.moqEnd ? parseInt(r.moqEnd) : '',
        productFee: r.productFee !== '' ? parseFloat(r.productFee) : undefined,
        sort: r.sort || (i + 1)
      }));

      // 写入 quotationMoqList：quantity 统一存为 Number，避免字符串/数字类型不一致
      const saveQuantity = Number(feeItem.qus);
      const existIdx = this.formData.quotationMoqList.findIndex(m => Number(m.quantity) === saveQuantity);
      if (existIdx >= 0) {
        this.$set(this.formData.quotationMoqList, existIdx, { quantity: saveQuantity, quantityUnit: this.formData.quantityUnit, moqs });
      } else {
        this.formData.quotationMoqList.push({ quantity: saveQuantity, quantityUnit: this.formData.quantityUnit, moqs });
      }

      this.$message.success('MOQ保存成功');
      this.cancelMoqDialog();
    },

    // ==================== END 维护MOQ ====================

    handleCloseModeImg() {
      this.modelImgInfo.form.imgurl = "";
      this.modelImgInfo.show = false;
    },

    handleSaveModeImg() {
      if (!this.modelImgInfo.form.imgurl) {
        this.$message.error("请输入图片地址");
        return;
      }

      let targetArray;
      switch (this.modelImgInfo.form.imgType) {
        case "images": // 产品图片
          targetArray = this.formData.images;
          break;
        case "internalUrlNotes": // 内部图片备注
          targetArray = this.formData.internalUrlNotes;
          break;
        case "sizeImgUrls":
          targetArray = this.formData.sizeImgUrls;
          break;
        default:
          return;
      }

      if (targetArray.length >= 10) {
        this.$message.error("最多只能上传10张图片");
        return;
      }

      targetArray.push(this.modelImgInfo.form.imgurl);
      this.handleCloseModeImg();
    },

    // 获取业务开发人员list
    getBusinesOptions() {
      listUser({
        pageNum: 1,
        pageSize: 300,
        deptId: 204
      }).then(res=>{
        this.businessOptions = res.rows || [];
      })

    },

    // 业务开发人员切换
   changeCusCode(cusCodes) {
      if (!cusCodes) {
        return;
      }
      this.formData.styleCusCode = cusCodes;
      this._cusCodeSeq = (this._cusCodeSeq || 0) + 1;
      const seq = this._cusCodeSeq;
      this.setSaveLinkagePending('cusCode', true);
      getCustomerByCodeApi({ cusCode: cusCodes })
        .then(async res => {
          if (seq !== this._cusCodeSeq) {
            return;
          }
          try {
            this.formData.busUserId = "";
            this.filled = res.data.filled;
            if (res.data.busUserId) {
              this.formData.busUserId = res.data.busUserId;
            } else {
              let prefixMatch = cusCodes.match(/^[a-zA-Z]+/);
              if (!prefixMatch) {
                this.formData.busUserId = '';
              } else {
                let prefix = prefixMatch[0].toLowerCase();
                const prefixPriorityMap = [
                  { prefix: 'je', nickName: 'jessa' },
                  { prefix: 'lm', nickName: 'luca' },
                  { prefix: 'd', nickName: 'dalal' },
                  { prefix: 's', nickName: 'sackod' },
                  { prefix: 'l', nickName: 'luca' },
                  { prefix: 'j', nickName: 'jovana' },
                  { prefix: 'm', nickName: 'mohamed' },
                ];
                let matched = null;
                for (let entry of prefixPriorityMap) {
                  if (prefix.startsWith(entry.prefix)) {
                    matched = this.businessOptions.find(
                      item => item.nickName.toLowerCase().startsWith(entry.nickName)
                    );
                    if (matched) break;
                  }
                }
                if (!matched) {
                  let bestMatchLen = 0;
                  for (let item of this.businessOptions) {
                    let name = item.nickName.toLowerCase();
                    let matchLen = 0;
                    for (let i = 0; i < Math.min(prefix.length, name.length); i++) {
                      if (prefix[i] === name[i]) matchLen++;
                      else break;
                    }
                    if (matchLen > bestMatchLen) {
                      bestMatchLen = matchLen;
                      matched = item;
                    }
                  }
                }
                this.formData.busUserId = matched ? matched.userId : '';
              }
            }

            this.formData.currency = res.data.currency;
            this.formData.exchangeRate = res.data.exchangeRate;
            this.formData.exchangeRMBRate = res.data.exchangeRMBRate;
            this.formData.operateCost = res.data.foreignOpFee;
            this.formData.latsStyleCode = res.data.latsStyleCode;
            if (!this.formData.latsStyleCode) {
              this.formData.styleCode = "K1";
            } else {
              // 从数字部分分离数字和非数字部分，数字自动加1 填充
              const str = this.formData.latsStyleCode.toUpperCase();
              this.formData.styleCode = "K" + (Number(str.split("K").pop()) + 1);
            }
            // 打包费，币种为美元的默认0.5，币种为EUR默认为0.46，其他货币默认0.5
            if (this.formData.currency === "EUR") {
              this.formData.packingFee = 0.46;
            } else {
              this.formData.packingFee = 0.5;
            }
            if (seq !== this._cusCodeSeq) {
              return;
            }
            await this.calcProductFee();
            if (seq !== this._cusCodeSeq) {
              return;
            }
            await this.calcStepCost();
            if (seq !== this._cusCodeSeq) {
              return;
            }
            await this.getDeclaredPriceByTable();
            if (seq !== this._cusCodeSeq) {
              return;
            }
            await this.handleCalcShippingFee();
            if (seq !== this._cusCodeSeq) {
              return;
            }
            this.calcNoCountryTotalFee();
          } catch (e) {
            console.error('客户代码变更联动失败:', e);
            this.$message.error('客户代码变更处理失败');
          } finally {
            if (seq === this._cusCodeSeq) {
              this.setSaveLinkagePending('cusCode', false);
            }
          }
        })
        .catch(err => {
          console.error('获取客户信息失败:', err);
          if (seq === this._cusCodeSeq) {
            this.setSaveLinkagePending('cusCode', false);
            this.$message.error('获取客户信息失败');
          }
        });
    },

    // 清空客户，清空成交状态
    clearCusCode() {
      this._cusCodeSeq = (this._cusCodeSeq || 0) + 1;
      this.setSaveLinkagePending('cusCode', false);
      this.filled = "";
      this.formData.busUserId = '';
    },

    // 获取商户列表 / 币种列表 / 客户列表
    getMerchantOptions() {
      listMerchantApi().then(res => {
        res.data.forEach(item => {
          item.value = item.cusCode;
        })
        this.cusOptions = res.data;
      });
      listDistinctCode().then(res => {
        this.currenOptions = res.data;
      });
    },

    // 获取发货渠道列表
    getShipMethodOptions() {
      listAllDefaultChannel().then(res => {
        this.shipMethodOptions = res.data;
      });
    },

    // 字典数据
    getDictData() {
      this.getDicts('location_type').then(res=>{
        this.locationOptions = res.data || [];
      })
      // 合作方式
      this.getDicts('collaboration_mode').then(res=>{
        this.collaborationModeOptions = res.data || [];
      })
      // 产品属性
      this.getDicts('product_attribute').then(res=>{
        this.productAttriOptions = res.data || [];
      })
      // 打包方式
      this.getDicts('packing_method').then(res=>{
        this.packingMethodOptions = res.data || [];
      })
      // 数量单位
      this.getDicts('product_unit').then(res=>{
        this.unitOptions = res.data || [];
      })
      // 报价单状态
      this.getDicts('quotation_status').then(res=>{
        this.quoStatusOptions = res.data || [];
      })
      // 获取国家
      listCountry().then(res => {
        this.cuntryOptions = res.data;
        this.cuntryOptionsBase = res.data;
        this.countryList = res.data;
      });

    },

    // 平台产品链接跳转
    openUrl(data) {
      if (data) {
        window.open(data, "_blank");
      } else {
        return this.$message.warning("链接为空，无法跳转");
      }
    },

    // 解析采购链接
    analyze1688(data) {
      if (!data) {
        return this.$message.warning("链接为空，无法解析");
      }
      this.loadings = true;
      parse1688UrlApi({ url: data })
        .then(res => {
          this.loadings = false;
          const { urlType, product1688DetailDTO } = res.data || {};
          if(urlType === 2){
            this.$message.error('当前1688链接解析失败');
            return;
          }
          if(!product1688DetailDTO){
            this.errorInfo.cgError = '采购链接解析失败';
            return;
          }
          this.errorInfo.cgError = '';
          product1688DetailDTO.packageWeight = product1688DetailDTO.weight || 0;
          // 图片数组初始化
          if(product1688DetailDTO.images){
            product1688DetailDTO.images.forEach((e,i)=>{
              if(i === 0){
                product1688DetailDTO.images[i] = {firest: true, url: e, name: e}
              }else {
                product1688DetailDTO.images[i] = {firest: false, url: e, name: e}
              }
            })
          }
          Object.assign(this.formData, product1688DetailDTO);
          this.deClassInfoObj = product1688DetailDTO.productMultiColumnDTO;
          // 解析后将供应商名称回填到多采购链接管理数组中对应链接的条目
          if(this.productUrlData && this.productUrlData.length > 0){
            const idx = this.productUrlData.findIndex(o => o.productUrl1688 === data);
            if(idx > -1){
              this.$set(this.productUrlData[idx], 'companyName', product1688DetailDTO.companyName || '');
            }
          }
          this.calcProductFee()
        })
        .catch(err => {
          this.loadings = false;
          this.$message.error(err.message);
          this.errorInfo.cgError = err.message;
        });
    },



    // Location 切换
   async handleChangeLocation(val) {
      if(val === "US"){
        this.calcStepCost();
      }
      // 切换location 重新计算重量/ 抛重 附加中
      if(this.formData.packageWeight){
        await getFinallCecal({
          location: this.formData.location,
          weight: this.formData.packageWeight,
        }).then(res=>{
          this.formData['packageFinalWeight'] = res.data || 0;
        })
      }
      if(this.formData.volumeWeight){
        await getFinallCecal({
          location: this.formData.location,
          weight: this.formData.volumeWeight,
        }).then(res=>{
          this.formData['volumeFinalWeight'] = res.data || '0';
        })
      }
      // 国家切换
      this.handleCallByCountry(this.formData.countryCode, true);
    },


    // 添加缺失的方法

    // 切换数量
    async quantityChange(newQuantitys) {
      this.beginFormLinkageSaveBlock();
      try {
        if (newQuantitys.length === 0) {
          this.$message.warning("数量不能为空");
          this.formData.quantitys = [1];
          await this.quantityChange([1]);
          return;
        }

        // 运费插入列
        this.formData.bjyf.forEach(row => {
          // 1. 缓存原有batches
          const batchMap = {};
          row.batches.forEach(batch => {
            batchMap[batch.quantity] = { ...batch };
          });
          row.batches = newQuantitys.map(q => {
            if (batchMap[q]) {
              return { ...batchMap[q], quantity: q }; // 保留原有内容
            } else {
              const firstBatch = row.batches && row.batches[0] ? row.batches[0] : {};
              return {
                declaredPrice: 0,
                tax: 0,
                shippingFee: 0,
                totalFee: 0,
                quantity: q,
                countryCode: row.countryCode,
                shippingChannel: row.shippingChannel,
                shippingTimeliness: row.shippingTimeliness,
                shipTplId: firstBatch.shipTplId || '',
                shippingFeeExchangeRate: firstBatch.shippingFeeExchangeRate || this.formData.exchangeRate,
                shippingFeeProfitRate: firstBatch.shippingFeeProfitRate || this.formData.shippingFeeProfitRate,
              };
            }
          });
        });
        this.$nextTick(()=>{
          this.$refs['yfTableRef'].doLayout();
        })
        // 产品费处理
        const feeMap = {};
        this.formData.productFees.forEach(item => {
          feeMap[item.qus] = item.cost;
        });
        this.formData.productFees = newQuantitys.map(q => ({
          qus: q,
          cost: feeMap[q] !== undefined ? feeMap[q] : ''
        }));

        // 进行产品费排序
        this.formData.productFees.sort((a, b) => a.qus - b.qus);
        // 同步 quotationMoqList：移除已不存在数量的条目，保留仍存在的（用 Number 转换避免字符串/数字类型不一致）
        this.formData.quotationMoqList = this.formData.quotationMoqList.filter(
          m => newQuantitys.some(q => Number(q) === Number(m.quantity))
        );
        // 续件费 必须location为海外仓时才可以操作
        if (this.formData.location === 'CN') {
          this.formData.stepCosts = [{ cost: 0, qus: 1 }];
        } else {
          await this.calcStepCost();
        }
        try {
          await this.calcProductFee();
          await this.getDeclaredPriceByTable();
          await this.handleCalcShippingFee();
        } catch (error) {
          console.error('数量变更处理过程中出错:', error);
          this.$message.error('数量变更处理失败');
        }
      } finally {
        this.endFormLinkageSaveBlock();
      }
    },
   // 产品利润率输入修改
    async calcChange(val, attr) {
      this.beginFormLinkageSaveBlock();
      try {
        this.formData[attr] = val;
        await this.calcProductFee();
        await this.handleTotalFeeUpdate();
      } finally {
        this.endFormLinkageSaveBlock();
      }
    },
    /**
     * 抛重 / 重量 修改触发 isInpt: 来自输入框修改时 不再执行 获取利润率
     * **/
    async handleGetFinalFee(info, formItem, isInpt) {
      if (!info) {
        return;
      }
      this.beginFormLinkageSaveBlock();
      try {
        let isEmpty = false;
        if (this.formData.packageWeight && this.formData.countryCode.length === 0) {
          this.formData.countryCode = ['US', 'AU', 'CA', 'GB'];
          // 自动填充国家时移除"无国家"行
          this.removeNoCountryRows();
          isEmpty = true;
        }
        try {
          const res = await getFinallCecal({
            location: this.formData.location,
            weight: info,
          });
          this.formData[formItem] = res.data || 0;
          await this.getDeclaredPriceByTable();
          if (isEmpty) {
            console.log(`抛重 / 重量 修改触发`, isEmpty);
            await this.handleCallByCountry(this.formData.countryCode, false, 'isInpt');
          } else {
            if (!this.costListByCountryWeight) {
              this.$message.warning('暂无可用的运费模板数据');
              return;
            }
            const listArr = this.formData.bjyf.filter(e => e.shippingChannel);
            if (listArr.length === 0) {
              return;
            }
            await this.handleCalcShippingFee(isInpt);
            this.calcTempShippingCosts();
          }
        } catch (error) {
          console.error('处理最终费用时出错:', error);
        }
      } finally {
        this.endFormLinkageSaveBlock();
      }
    },

    countryDataFilter(val) {
      this.value = val;
      if (val) {
        //val存在
        this.cuntryOptions = this.countryList.filter(item => {
          if (
            item.countryNameCN.indexOf(val) > -1 ||
            item.countryCode.toUpperCase().indexOf(val.toUpperCase()) > -1
          ) {
            return true;
          }
        });
      } else {
        //val为空时，还原数组
        this.cuntryOptions = this.countryList;
      }
    },
   // 国家批量匹配
    async handleKeyEnter(event){
      // 防抖：清除上一次尚未执行的定时器，避免快速多次按回车时重复触发
      if(this._keyEnterDebounceTimer) {
        clearTimeout(this._keyEnterDebounceTimer);
        this._keyEnterDebounceTimer = null;
      }

      const resultString = event.target.value;
      // 按空格进行分割 并筛除空字符
      const resultArray = resultString.split(' ').filter(item => item.trim() !== '');
      const countryCodeArray = resultArray.map(item => item.toUpperCase()).filter(item => this.cuntryOptionsBase.some(option => option.countryCode === item));

      // 在加入formData.countryCode 前,先与formData.countryCode 进行比对, 只增加不同的值
      const newCountryCodeArray = countryCodeArray.filter(item => !this.formData.countryCode.includes(item));
      this.formData.countryCode = [...this.formData.countryCode, ...newCountryCodeArray];
      let _this = this;
      this._keyEnterDebounceTimer = setTimeout(async ()=>{
        _this._keyEnterDebounceTimer = null;
        // 关键修复：延迟执行前再次校验，只处理仍在 formData.countryCode 中的国家
        // 防止 el-select 原生回车多次触发 toggle 导致国家被取消勾选，但表格仍添加行的数据不一致问题
        const validCountryCodes = newCountryCodeArray.filter(item => _this.formData.countryCode.includes(item));
        if(validCountryCodes.length === 0) return;

        _this.beginFormLinkageSaveBlock();
        try {
          _this.oldCountryCode = _this.formData.countryCode;
          // //获取客户国家平均利润率
          // await _this.getProfitByCountryCode2(validCountryCodes);
          await _this.handleCallByCountry2ByEnter(validCountryCodes);
        } finally {
          _this.endFormLinkageSaveBlock();
        }
      },400)

    },
    /**
     * 国家change 事件
     * @isDetail 区分编辑还算新增
     * @isInpt 区分是否是输入框触发
     * **/
    async handleCallByCountry(val, isDetail, isInpt) {
      if (val.length === 0) {
        this.formData.bjyf = [];
        // 国家为空时恢复"无国家"默认行
        this.ensureNoCountryRow();
        return;
      }
      // 有国家时移除"无国家"行
      this.removeNoCountryRows();
      // 如果重量入参不存在时，禁止调用；实重和抛重进行比较，取最大值
      if (
        !this.formData.packageFinalWeight ||
        !this.formData.volumeFinalWeight
      ) {
        !isDetail && this.$message.warning("请获取附加重量信息");
        return;
      }
      const maxNumbers = Math.max(
        Number(this.formData.packageFinalWeight),
        Number(this.formData.volumeFinalWeight)
      );
      !isDetail && this.setTableLoading('shipFee', 'totalFee', 'loading');

      console.log(isDetail, '**//**');
      if (!isDetail) {
        await this.creatTableRows(val);
        await this.getMatchByAtt(val);
        await this.getProfitByCountryCode(val);
      }
      // if (!isDetail && !isInpt) {
      //   await this.getProfitByCountryCode();
      // }
      const fqlist = this.getCountryFqList(val);
      try {
        const res = await getCalcAllByCountry({
          countryCode: val.concat(fqlist),
          weight: maxNumbers,
          location: this.formData.location,
        });
        this.costListByCountryWeight = res.data;
        if (!isDetail) {
          await this.handleCalcShippingFee();
        }
      } catch (err) {
        this.costListByCountryWeight = null;
      }
    },
    // 表单国家change新的
    // 只针对差异国家的行进行修改
    async handleCallByCountry2(flg, val) {
       // flg 展开时 禁止修改运费利润率, false 时才运行
      if(flg){
        this.diableInput = true;
      }else {
        this.diableInput = false;
      }

      if(flg){
        this.oldCountryCode = this.formData.countryCode;
        return
      }
      let _this = this;
      if(val.length === 0){
        this.formData.bjyf = [];
        // 国家全部清空时恢复"无国家"默认行
        this.ensureNoCountryRow();
        return;
      }

      // 如果重量入参不存在时，禁止调用；实重和抛重进行比较，取最大值
      if (
        !this.formData.packageFinalWeight ||
        !this.formData.volumeFinalWeight
      ) {

       this.$message.warning("请获取附加重量信息");
        return;
      }
      let maxNumbers = Math.max(
        Number(this.formData.packageFinalWeight),
        Number(this.formData.volumeFinalWeight)
      );
      if (this._countryChangeTimer) {
        clearTimeout(this._countryChangeTimer);
        this._countryChangeTimer = null;
      }
      this._countryChangeTimer = setTimeout(async () => {
        _this._countryChangeTimer = null;
        _this.beginFormLinkageSaveBlock();
        try {
          const diffObject = compareArrayChanges(_this.oldCountryCode, _this.formData.countryCode);
          if (diffObject.removed.length > 0) {
            diffObject.removed.forEach(item => {
              _this.formData.bjyf = _this.formData.bjyf.filter(e => {
                return e.countryCode !== item && e.countryCode.indexOf(item) === -1;
              });
              if (_this.costListByCountryWeight) {
                delete _this.costListByCountryWeight[item];
              }
            });
          }
          if (diffObject.added.length > 0) {
            _this.removeNoCountryRows();
            await _this.creatTableRows2(diffObject.added);
            await _this.getMatchByAtt(diffObject.added, 'byRow');
            const fqlist = _this.getCountryFqList(diffObject.added);
            const res = await getCalcAllByCountry({
              countryCode: diffObject.added.concat(fqlist),
              weight: maxNumbers,
              location: _this.formData.location,
            });
            Object.keys(res.data).forEach(item => {
              if (!_this.costListByCountryWeight) {
                _this.costListByCountryWeight = {};
              }
              _this.costListByCountryWeight[item] = res.data[item];
            });
          }
          await _this.handleCalcShippingFee();
        } finally {
          _this.endFormLinkageSaveBlock();
        }
      }, 400);



    },
    async handleCallByCountry2ByEnter(newCountryCodeArray) {
      if(newCountryCodeArray.length === 0){
        return;
      }

      // 如果重量入参不存在时，禁止调用；实重和抛重进行比较，取最大值
      if (
        !this.formData.packageFinalWeight ||
        !this.formData.volumeFinalWeight
      ) {

       this.$message.warning("请获取附加重量信息");
        return;
      }
      let maxNumbers = Math.max(
        Number(this.formData.packageFinalWeight),
        Number(this.formData.volumeFinalWeight)
      );
      if(newCountryCodeArray.length > 0){
        await this.creatTableRows2(newCountryCodeArray);
        // //获取客户国家平均利润率
        // await this.getProfitByCountryCode2(newCountryCodeArray);
        await this.getMatchByAtt(newCountryCodeArray, 'byWeight');
        const fqlist = this.getCountryFqList(newCountryCodeArray);
        const res = await getCalcAllByCountry({
          countryCode: newCountryCodeArray.concat(fqlist),
          weight: maxNumbers,
          location: this.formData.location,
        });
        Object.keys(res.data).forEach(item=>{
          if(!this.costListByCountryWeight){
            this.costListByCountryWeight = {};
          }
          this.costListByCountryWeight[item] = res.data[item];
        });
        await this.handleCalcShippingFee();
      }
    },
    /**
     * 国家编码移除
     * **/
    handleRemoveCountryCode(val){
      // 从this.formData.bjyf中删除对应的countryCode , 或者是包含关系
      // this.costListByCountryWeight也要同步删除
      let _this = this;
      const list = [val];
      list.forEach(item=>{
        _this.formData.bjyf = _this.formData.bjyf.filter(e =>{
          return e.countryCode !== item && e.countryCode.indexOf(item) === -1
        });
        if(_this.costListByCountryWeight){
          delete _this.costListByCountryWeight[item];
        }
      })
      // 国家全部移除后，恢复"无国家"默认行
      if(this.formData.countryCode.length === 0){
        this.ensureNoCountryRow();
      }
    },
    // 清空国家
    handleClearCountryCode(){
      this.formData.bjyf = [];
      this.ensureNoCountryRow();
    },

    setHeadCellStyle() {
      return { padding: "0", background: '#E1F1FF !important',color: '#2998FF' };
    },
    // 发货方式切换
    async handleShippCel(val, row){
      this.ensureShippingChannelInYfFilter(val, row);
      /**
       * 增加对当前row 的判断, 判断当前row行的batchs中是否存在 autoFilled = true
       * 为true 的国家批次 需要独立请求一次申报价 税费 运费利润率的填充
       * **/

      let declareApiFlg = false; // 解决autoFilled 为true 时, 重复请求的问题
      if (row.batches && row.batches.length > 0) {
        const declareBatches = row.batches.filter(b => b.autoFilled);
        if (declareBatches.length > 0) {
          this.beginDeclaredPriceApi([row]);
          try {
            for (const batch66 of declareBatches) {
              const params = buildCalcDeclaredPriceNewBody(this.formData, {
                countryChannels: [
                  {
                    countryCode: row.countryCode,
                    shippingChannel: val || row.shippingChannel
                  }
                ]
              });
              batch66.shippingFeeProfitRate = this.formData.shippingFeeProfitRate;
              try {
                const resShippCel = await getDeclareAmountApi(params);
                declareApiFlg = true;
                if(resShippCel.data && resShippCel.data.length > 0){
                  for(let i = 0; i< this.formData.bjyf.length; i++){
                    let objA = this.formData.bjyf[i];
                    for(let j = 0; j < resShippCel.data.length; j++){
                      let objB = resShippCel.data[j];
                      // 获取相同国家下的对象内容
                      if(objA.countryCode.includes(objB.countryCode)){
                        objA.batches.forEach(batch=>{
                          objB.declaredPriceDetailDTOList.forEach(item=>{
                            // 获取相同数量值下的对象内容
                            if(batch.quantity === item.qty){
                              batch.declaredPrice = item.declaredPrice;
                              this.formData.exchangeRate = item.exchangeRate;
                              batch.taxRate = item.taxRate;
                              // 处理税费 税费=对应数量的申报价*税率/汇率(不用除100) 是否需要税费，否直接置为0
                              batch.tax =  this.formData.taxesRequired?(item.tax || 0):0 ;
                            }
                          })
                        })
                      }
                    }
                  }
                }
              } catch (err) {
                console.error('获取申报金额失败:', err);
              }
            }
          } finally {
            this.endDeclaredPriceApi([row]);
          }
        }
      }
      // 调用新版的获取申报价
      if(!declareApiFlg) {
        await this.getDeclaredPriceByTable2([row])
      }

      // 从运费模板中获取模板运费 还有tplID 计算数量下的运费/总费用
      if(this.costListByCountryWeight && val){
        const shipTimes = await getShippingTimeliness({smCode: val});
        if(shipTimes.data && shipTimes.code === 200){
          row.shippingTimeliness = shipTimes.data;
        }
        console.log(`发货方式切换方法:`, this.costListByCountryWeight);
        const costItemList = this.costListByCountryWeight[row.countryCode] || [];
        let tplId = '';
        let isExit = false; // 如果勾选模板是不可达的运费默认 0 直接
        let shippingFeeOriginal = 0; // 获取试算运费
        costItemList.forEach((e)=>{
          if(e.smCode === val){
            tplId = e.tplId;
            shippingFeeOriginal = e.fee || 0;
            if(e.canReach){
              isExit = true;
            }
          }
        })
        if(!isExit){
          row.batches.forEach(batch=>{
            batch.autoFilled = false; // 自动填充只要数据被修改 就置为false
            batch.shipTplId = tplId;
            batch.shippingFeeExchangeRate = this.formData.exchangeRMBRate || 0; // 汇率
            batch.shippingFeeOriginal = (shippingFeeOriginal * 1).myToFixed(2);
            batch.shippingChannel = row.shippingChannel;
            batch.shippingFee = 0;
            this.$set(batch, 'totalFeeFlag', 'loading');
            this.calcBatchTotalFee(batch);
            this.$set(batch, 'totalFeeFlag', 'true');
          })
          console.log('当前模板不可达', costItemList);
          return;
        }

        if(!tplId || !this.formData.packageFinalWeight || !this.formData.quantitys || !this.formData.location || !this.formData.currency || !this.formData.volumeFinalWeight){
          this.$message.warning('获取数量预估运费失败.')
          return
        }

        //总费 运费loading
        // this.setTableLoading('shipFee', 'totalFee', 'loading');
        this.$set(row, 'shippingFeeFlg', 'true');
        let params = {
          countryCode: row.countryCode, // 国家
          currency: this.formData.currency, // 币种
          weight: this.formData.packageWeight, // 实际重量
          volume: this.formData.volumeWeight, // 抛重重量
          qtys: this.formData.quantitys, // 数量
          shipTplId: tplId, // 运费模板id
          location: this.formData.location, // 仓库
        };
        try {
          const res = await getCalcAllByShipMethods(params);
          const result = res.data;
          row.batches.forEach(batch => {
            batch.autoFilled = false; // 自动填充只要数据被修改 就置为false
            batch.shipTplId = tplId;
            batch.shippingFeeExchangeRate = result[batch.quantity].exchangeRate; // 汇率
            batch.shippingFeeOriginal = result[batch.quantity].fee;
            batch.shippingChannel = row.shippingChannel;
            //运费 = 对应数量的商品的运费模板预估运费*（1 + 运费利润率 %）/ 汇率
            batch.shippingFee = (((result[batch.quantity].fee * 1) * (1 + Number(batch.shippingFeeProfitRate || this.formData.shippingFeeProfitRate) / 100)) / (result[batch.quantity].exchangeRate)).myToFixed(2);
            this.$set(batch, 'shippingFeeFlg', 'true');
            this.calcBatchTotalFee(batch);
            this.$set(batch, 'totalFeeFlag', 'true');
          });

          if (!this.formData.cusCode) {
            return;
          }
          const paramsByFee = {
            countryCode: row.countryCode,
            cusId: '',
            location: this.formData.location,
            shippingChannel: row.shippingChannel,
            qtyShipFees: [],
            weight: this.formData.packageWeight,
            volume: this.formData.volumeWeight,
          };
          this.cusOptions.forEach(es1 => {
            if (es1.cusCode === this.formData.cusCode) {
              paramsByFee.cusId = es1.id;
            }
          });
          row.batches.forEach(item => {
            paramsByFee.qtyShipFees.push({
              qty: item.quantity,
              shippingFee: isFinite(item.shippingFee) ? item.shippingFee : 0
            });
          });
          const checkRes = await shipFeeCheckApi([paramsByFee]);
          if (checkRes.data.length === 0) {
            return;
          }
          row.batches.forEach(tr => {
            this.$set(tr, 'hasDiff', false);
          });
          for (let i = 0; i < row.batches.length; i++) {
            const item = row.batches[i];
            const arrs = checkRes.data.filter(eq => eq.countryCode === row.countryCode && eq.shippingChannel === row.shippingChannel && eq.qty === item.quantity);
            this.$set(item, 'hasDiff', arrs.length > 0);
            this.$set(item, 'diffObj', arrs);
          }
        } catch (err) {
          this.setTableLoading('shipFee', 'totalFee', 'err');
        }

      }
    },
    // 运费利润率修改 运费和总费用
    /**
     * @val: // 运费利润率
     * @parantRow // 当前行最外层
     * @batchIdx, // 当前行索引
     * @item, // 当前行
     * @isFlg // 是否重算运费 总费
     * **/
    handleTbRowsBlurByRate(val, parantRow, batchIdx, item, isFlg){
      // 无国家行：只保存利润率，重算总费用，不走运费模板计算
      if(parantRow.isNoCountry) {
        item.shippingFeeProfitRate = val;
        this.calcNoCountryTotalFee();
        return;
      }
      //运费 loading
      this.$set(item, 'shippingFeeFlg', 'loading');
      // 公式: 试算运费 * (1 + 运费利润率 %) / 汇率
      let numsFee = (((item.shippingFeeOriginal * 1) * (1 + Number(val) / 100)) / (item.shippingFeeExchangeRate))
      item.shippingFee = Number.isFinite(numsFee)?numsFee.myToFixed(2):0;
      //运费 loading = false
      this.$set(item, 'shippingFeeFlg', 'true');
      item.shippingFeeProfitRate = val;
      if(isFlg){
        return
      }
      //总费loading
      this.$set(parantRow.batches[batchIdx], 'totalFeeFlag', 'loading');

      this.calcBatchTotalFee(parantRow.batches[batchIdx]);
      //总费loading = false
      this.$set(parantRow.batches[batchIdx], 'totalFeeFlag', 'true');
      // 单一数量运费利润率修改
      this.getShippingFeeResult(item, parantRow, 'shippingFeeProfitRate')
    },
    // 运费表格行 单元格编辑失去焦点触发
    handleTbRowsBlur(val, item, batchIdx, keys){
      // 无国家行禁止编辑申报价、税费
      if(item.isNoCountry && ['declaredPrice', 'tax'].includes(keys)) return;
      // 无国家行编辑运费后，保存值并重算总费用
      if(item.isNoCountry && keys === 'shippingFee') {
        item.batches[batchIdx][keys] = val;
        this.calcNoCountryTotalFee();
        return;
      }
      item.batches[batchIdx][keys] = val;
      if(keys === 'declaredPrice' && item.batches[batchIdx].taxRate){
        item.batches[batchIdx].tax = this.formData.taxesRequired? ((item.batches[batchIdx].declaredPrice * (item.batches[batchIdx].taxRate / 100)) / this.formData.exchangeRate).myToFixed(2) : 0;
        this.calcBatchTotalFee(item.batches[batchIdx]);

      }
      if(keys === 'declaredPrice' && !item.batches[batchIdx].taxRate){
        console.log('💱:没有税率, 不自动计算tax税费');
        return;
      }
      // 当前数量的pc下的总费用
      // 总费=对应数量的产品费+打包费+操作费+对应数量的续件费+税费+运费+定制费+超尺寸费+其他费
      // 如果修改的是申报价declaredPrice 则自动修改对应数量的税费，再计算总费用
      if(keys !== 'declaredPrice'){
        this.calcBatchTotalFee(item.batches[batchIdx]);
        if(keys === 'shippingFee'){
          // 根据公式反推算运费利润率  试算运费 * (1 + 运费利润率 %) / 汇率 = 运费
          const batchItem = item.batches[batchIdx];
          if (batchItem.shippingFeeOriginal) {
            let feeRatenum = ((((batchItem.shippingFee * batchItem.shippingFeeExchangeRate) / batchItem.shippingFeeOriginal) - 1) * 100);
            let shippingFeeProfitRate = Number.isFinite(feeRatenum) ? feeRatenum.myToFixed(2) : 0;
            const refKey = `sfeeRef${item.countryCode}${item.shippingChannel}${batchItem.quantity}`;
            if (this.$refs[refKey] && this.$refs[refKey][0]) {
              this.$refs[refKey][0].handleEditValue(shippingFeeProfitRate);
            }
            batchItem.shippingFeeProfitRate = shippingFeeProfitRate;
          }
          item.batches[batchIdx].isEditing = false;
          // 单一数量运费修改
          this.getShippingFeeResult(batchItem, item, 'shippingFee')
        }



      }
    },
    // 删除运费表格行
    handleDelTableRow(row, index) {
      this.formData.bjyf.splice(index, 1);
      // 检查当前运费表格国家是否还存在和当前删除行国家相同或者包含的国家编码,无任何匹配项时, 清除formData.countryCode
      let contryKey = row.countryCode.substr(0,2);
      let isIncludes = this.formData.bjyf.some(item => {
        return item.countryCode.includes(contryKey);
      })
      if(!isIncludes){
        this.formData.countryCode = this.formData.countryCode.filter(e=>{return e !== row.countryCode && row.countryCode.indexOf(e) === -1})
      }

    },
    // 处理数组匹配 获取数据差异值
    partialIncludes(arr, searchElement) {
      return arr.some(item =>
        item.includes(searchElement) || searchElement.includes(item)
      );
    },
    // 处理数组匹配
    partialMatchArrays(a, b) {
      function isPartialMatch(itemA, itemB) {
        return itemA.includes(itemB) || itemB.includes(itemA);
      }

      const onlyInA = a.filter(itemA =>
        !b.some(itemB => isPartialMatch(itemA, itemB))
      );

      const onlyInB = b.filter(itemB =>
        !a.some(itemA => isPartialMatch(itemA, itemB))
      );

      return {
        onlyInA,
        onlyInB,
        allDifferences: [...onlyInA, ...onlyInB]
      };
    },
    /*********************
     费用联动计算 和 运费表格生成
     *************************/
    // 运费表格总费用更新
    async handleTotalFeeUpdate(key, item) {
      this.beginFormLinkageSaveBlock();
      try {
        console.log('运费表格总费用更新');
        // 如果修改的是数量1起始数量, 要先修改后续的2/3/4数量产品费再调用下列总费修改
        // productFees:产品费 stepCosts:续件费
        if(key && ['productFees', 'stepCosts'].includes(key)){
          if(item.qus === 1){
            this.formData[key].forEach(ou=>{
              if(ou.qus !== 1){
                const val = item.cost * ou.qus;
                ou.cost = Number.isFinite(val) ? val.myToFixed(2) : '0';
              }
            })

          }
        }

        if(this.formData.bjyf.length === 0)return
        this.formData.bjyf.forEach(item => {
          if(item.batches && item.batches.length > 0){
            item.batches.forEach(batch => {
              if(!item.isNoCountry) this.$set(batch, 'shippingFeeFlg', 'loading');
              this.calcBatchTotalFee(batch);
              if(!item.isNoCountry) this.$set(batch, 'shippingFeeFlg', 'true');
            })
          }

        })
      } finally {
        this.endFormLinkageSaveBlock();
      }
    },

    // 运费table插入行
    async creatTableRows(rows) {
      if (rows.length === 0) {
        this.formData.bjyf = [];
        this.ensureNoCountryRow();
        return;
      }
      // 有国家时先移除"无国家"行
      this.removeNoCountryRows();
      let batchMap = {};
      let contyList = [];
      // 数组删除多余项
      this.formData.bjyf = this.formData.bjyf.filter(item => {
        return this.partialIncludes(rows, item.countryCode);
      });
      this.formData.bjyf.forEach(item=>{
        batchMap[item.countryCode] = item;
      })
      let batchMapList = [];
      for(let i in batchMap){
        batchMapList.push(i)
      }
      contyList = this.partialMatchArrays(batchMapList, rows).allDifferences;
      contyList.forEach(item => {
        if(!batchMap[item]){
          const obj = {
            countryCode: item,
            shippingChannel: "",
            shippingTimeliness: "6-12",
            batches: []
          };
          // 插入对应数量
          for (let i = 0; i < this.formData.quantitys.length; i++) {
            obj.batches.push(
              {
                quantity: this.formData.quantitys[i],
                declaredPrice: 0,
                tax: 0,
                shippingFee: 0,
                totalFee: 0,
                countryCode: item,
                shippingChannel: "",
                shippingTimeliness: "6-12",
                shippingFeeProfitRate: this.formData.shippingFeeProfitRate || 0
              }
            )
          }
          this.formData.bjyf.push(obj);
        }
      })

      // bjyf 和当前rows  通过for循环比对找到 新增的此项
      for(let i = 0; i < this.formData.bjyf.length; i++){
        let obj1 = this.formData.bjyf[i];
        for(let j = 0; j < rows.length; j++){
          let obj2 = rows[j];
          if(obj1.countryCode === obj2){
            obj1.batches.forEach(batch=>{
              this.$set(batch, 'totalFeeFlag', 'true');
            })
          }
        }
      }
      // 获取申报价格
      await this.getDeclaredPriceByTable('isinput')

    },
    // 运费table插入行 - 只插入差异数据
    async creatTableRows2(rows) {

      if (rows.length === 0) {
        return;
      }
      // 有国家时先移除"无国家"行
      this.removeNoCountryRows();
      rows.forEach(item => {
        const obj = {
          countryCode: item,
          shippingChannel: "",
          shippingTimeliness: "6-12",
          batches: []
        };
        // 插入对应数量
        for (let i = 0; i < this.formData.quantitys.length; i++) {
          obj.batches.push(
            {
              quantity: this.formData.quantitys[i],
              declaredPrice: 0,
              tax: 0,
              shippingFee: 0,
              totalFee: 0,
              countryCode: item,
              shippingChannel: "",
              shippingTimeliness: "6-12",
              shippingFeeProfitRate: this.formData.shippingFeeProfitRate || 0
            }
          )
        }
        this.formData.bjyf.push(obj);
      })

        // bjyf 和当前rows  通过for循环比对找到 新增的此项
      for(let i = 0; i < this.formData.bjyf.length; i++){
        let obj1 = this.formData.bjyf[i];
        for(let j = 0; j < rows.length; j++){
          let obj2 = rows[j];
          if(obj1.countryCode === obj2){
            obj1.batches.forEach(batch=>{
              this.$set(batch, 'totalFeeFlag', 'true');
            })
          }
        }
      }
      // 获取申报价格
      await this.getDeclaredPriceByTable2(rows)
      //获取客户国家平均利润率
      await this.getProfitByCountryCode2(rows)
    },
    // 指定国家表格行分区插入
    async handleCountryPartition(row, rowIndex) {
      let _this = this;
      const partitionList = {};
      let initoBksProfitRate = 0;
      if(row.batches && row.batches.length > 0){
        initoBksProfitRate = row.batches[0].shippingFeeProfitRate;
      }
      const countryData = getCountryPartition(); // { AU: ['AU1', "AU2"], US: ['US1', "US2"] }
      for (let i in countryData){
        const items = countryData[i];
        if (i === row.countryCode) {
          items.forEach((os=>{
            partitionList[os] = {
              batches: [],
              countryCode: os,
              shippingChannel: "",
              shippingTimeliness: "6-12",
            };
            for (let j = 0; j < this.formData.quantitys.length; j++) {
              const parantItems = row.batches.find(e=> {
                return e.quantity === this.formData.quantitys[j]
              } )
              if (!parantItems) continue;
              partitionList[os].batches.push(
                {
                  quantity: this.formData.quantitys[j],
                  declaredPrice: parantItems.declaredPrice,
                  tax: parantItems.tax,
                  taxRate: parantItems.taxRate,
                  shippingFee: 0,
                  totalFee: 0,
                  countryCode: os,
                  shippingChannel: "",
                  shippingTimeliness: "6-12",
                  shippingFeeProfitRate: initoBksProfitRate || this.formData.shippingFeeProfitRate
                }
              )
            }
          }))
          break;
        }
      }
      if (Object.getOwnPropertyNames(partitionList).length === 0) {
        this.$message.warning("当前国家下暂无分区");
        return;
      }
      // 在当前行位置的下一行插入partitionList
      this.formData.bjyf.splice(rowIndex + 1, 0, ...Object.values(partitionList));
      // 调用获取最优渠道接口
      let diffCountryCode = Object.keys(partitionList).map(e => e);
      this.mergeCountryPartitionIntoYfFilter(row.countryCode, diffCountryCode);
      if(diffCountryCode.length > 0){
        let maxNumbers = Math.max(
          Number(this.formData.packageFinalWeight),
          Number(this.formData.volumeFinalWeight)
        );
        await this.getMatchByAtt(diffCountryCode, 'byRow');
        // 获取对应的国家分区
        let fqlist = this.getCountryFqList(diffCountryCode);
        await getCalcAllByCountry({
          countryCode: diffCountryCode.concat(fqlist),
          weight: maxNumbers,
          location: this.formData.location,
        }).then(res=> {
          Object.keys(res.data).forEach(item => {
            if (!_this.costListByCountryWeight) {
              _this.costListByCountryWeight = {};
            }
            _this.costListByCountryWeight[item] = res.data[item];
          })
        })
      }

    },
    // 数量/国家等批量change 计算运费（返回 Promise，便于 await 串联联动）
    handleCalcShippingFee(type) {
      console.log(`handleCalcShippingFee 运费表格:${this.formData.bjyf.length}`);
      if (!this.formData.bjyf || this.formData.bjyf.length === 0) {
        return Promise.resolve();
      }
      console.log('运费表格数据:', this.formData.bjyf);
      const listArr = this.formData.bjyf.filter(e => e.shippingChannel);
      if (listArr.length === 0) {
        if (type) {
          this.formData.bjyf.forEach(e => {
            e.batches.forEach(batch => {
              // batch.shippingFeeProfitRate = this.formData.shippingFeeProfitRate || batch.shippingFeeProfitRate;
              if(!batch.shippingFeeProfitRate || batch.shippingFeeProfitRate == 0){
                batch.shippingFeeProfitRate = this.formData.shippingFeeProfitRate;
              }
            });
          });
        }
        this.calcNoCountryTotalFee();
        console.log(`handleCalcShippingFee计算运费,可用数据为0`, this.formData.bjyf, listArr);
        return Promise.resolve();
      }
      let params = [];
      this.formData.bjyf.forEach(e => {
        e.batches.forEach(batch => {
          batch.autoFilled = false;
          batch.shippingFeeExchangeRate = this.formData.exchangeRMBRate || batch.shippingFeeExchangeRate;
          if (type) {
            // batch.shippingFeeProfitRate = this.formData.shippingFeeProfitRate || batch.shippingFeeProfitRate;
            if(!batch.shippingFeeProfitRate || batch.shippingFeeProfitRate == 0){
              batch.shippingFeeProfitRate = this.formData.shippingFeeProfitRate;
            }
          }
        });
      });

      listArr.forEach((e) => {
        let obj = {
          countryCode: e.countryCode,
          shippingChannel: e.shippingChannel,
          location: this.formData.location,
          qtys: this.formData.quantitys,
          currency: this.formData.currency,
          weight: this.formData.packageWeight,
          volume: this.formData.volumeWeight,
        };
        if (e.shippingChannel && this.costListByCountryWeight && !e.isNoCountry) {
          let abs = [];
          if (this.costListByCountryWeight[e.countryCode]) {
            abs = this.costListByCountryWeight[e.countryCode].filter(os => {
              return (os.smCode === e.shippingChannel);
            });
          }

          if (abs.length > 0) {
            obj.shipTplId = abs[0].tplId;
          } else {
            obj.shipTplId = '';
          }
        }
        params.push(obj);
      });
      params = params.filter(obj => {
        return obj.shipTplId;
      });
      let notplIdLsit = this.formData.bjyf.filter(obj => {
        return !obj.shippingChannel;
      });
      if (notplIdLsit.length > 0) {
        for (let i = 0; i < notplIdLsit.length; i++) {
          let obj1 = notplIdLsit[i];
          obj1.batches.forEach((e3) => {
            this.$set(e3, 'shippingFeeFlg', '');
          });
        }
      }
      if (params.length === 0) {
        console.log('批量获取预估运费失败，没有可计算的参数:', params);
        console.log('listArr:', listArr);
        console.log('按国家重量批量试算运费costListByCountryWeight:', this.costListByCountryWeight);
        return Promise.resolve();
      }
      type && this.setTableLoading('shipFee', 'totalFee', 'loading');
      const diffArrayList = this.getArrayDifferencesOptimized(listArr, params, 'countryCode');
      if (diffArrayList.allDifferences.length > 0) {
        diffArrayList.allDifferences.forEach((e1) => {
          this.formData.bjyf.forEach((e2) => {
            if (e1.countryCode === e2.countryCode) {
              e2.batches.forEach((e3) => {
                this.$set(e3, 'shippingFeeFlg', '');
                this.$set(e3, 'totalFeeFlag', '');
              });
            }
          });
        });
      }
      // 更新运费表格中的TPLID
      this.changeTPLIdByCalcAll(this.costListByCountryWeight);
      return getCalcWithCountryQty(params).then(res => {
        const result = res.data;

        this.formData.bjyf.forEach(row => {
          let tplID = row.shippingChannel || (row.batches[0] && row.batches[0].shippingChannel) || '';
          if (tplID) {
            let strs = `${row.countryCode}_${tplID}`;
            const qutObj = result[strs];
            if (qutObj && Object.getOwnPropertyNames(qutObj).length > 0) {
              row.batches.forEach(batch => {
                batch.autoFilled = false;
                batch.shippingFee = (((qutObj[batch.quantity].fee * 1) * (1 + Number(batch.shippingFeeProfitRate) / 100)) / (qutObj[batch.quantity].exchangeRate)).myToFixed(2);
                this.$set(batch, 'shippingFeeFlg', 'true');
                batch.shippingFeeOriginal = qutObj[batch.quantity].fee;
                batch.shippingFeeExchangeRate = qutObj[batch.quantity].exchangeRate;
                this.calcBatchTotalFee(batch);
                this.$set(batch, 'totalFeeFlag', 'true');
              });
            }
            if (qutObj && Object.getOwnPropertyNames(qutObj).length === 0) {
              // 对应国家/渠道的 运费/总费loading 置为 true
              row.batches.forEach(batch => {
                this.$set(batch, 'shippingFeeFlg', 'true');
                this.$set(batch, 'totalFeeFlag', 'true');
              });
            }
            if (!qutObj) {
              row.batches.forEach(batch => {
                this.$set(batch, 'shippingFeeFlg', '');
                this.$set(batch, 'totalFeeFlag', '');
              });
            }
          }
        });

        if (!this.formData.cusCode) {
          return Promise.resolve();
        }
        const cusObj = this.cusOptions.find(item => item.cusCode === this.formData.cusCode);
        if (!cusObj) {
          console.warn('shipFeeCheck: 未找到客户信息', this.formData.cusCode);
          return Promise.resolve();
        }
        let feeCheckParams = [];
        this.formData.bjyf.forEach(row => {
          let paramsByFee = {
            countryCode: row.countryCode,
            cusId: cusObj.id,
            location: this.formData.location,
            shippingChannel: row.shippingChannel,
            qtyShipFees: [],
            weight: this.formData.packageWeight,
            volume: this.formData.volumeWeight,
          };
          row.batches.forEach(item => {
            paramsByFee.qtyShipFees.push({
              qty: item.quantity,
              shippingFee: isFinite(item.shippingFee) ? item.shippingFee : 0
            });
          });
          feeCheckParams.push(paramsByFee);
        });
        const feeParamsObj = [...feeCheckParams];
        feeParamsObj.forEach((item) => {
          item.id = this.formData.id || '';
        });
        return shipFeeCheckApi(feeParamsObj).then(res => {
          const checkResult = res.data;
          if (checkResult.length === 0) return;
          this.formData.bjyf.forEach(row => {
            row.batches.forEach(ones => {
              this.$set(ones, 'hasDiff', false);
            });
            const countryList = checkResult.filter(item => (item.countryCode === row.countryCode && item.shippingChannel === row.shippingChannel));
            if (countryList && countryList.length > 0) {
              row.batches.forEach(item2 => {
                const qtyObj = countryList.filter(item3 => item3.qty === item2.quantity);
                if (qtyObj && qtyObj.length > 0) {
                  this.$set(item2, 'hasDiff', true);
                  this.$set(item2, 'diffObj', qtyObj);
                }
              });
            }
          });
        });
      }).catch(() => {
        // 运费和总费接口失败
      });
    },
    handleShowPopover(row) {
      this.onFieldFocus('shippingChannelPopover');
      if (this.costListByCountryWeight) {
        Object.keys(this.costListByCountryWeight).forEach(e => {
          if (e === row.countryCode) {
            const dataListCount = this.costListByCountryWeight[e];
            row.otherListByCountry = dataListCount.filter(e => e.smName);
          }
        });
      }else {
        this.$message.warning('推荐运费模板正在加载中，请稍后查看')
      }
    },
    // 根据获取的国家 差异值 进行运费重算 - 暂时无用
    handleCalcShippingFee2(countryCode){
      return;
    },
    //运费发货方式 pover 模板运费选择（联动完成前禁止保存）
    async changeSelectorConfirm(item, rows, index) {
      if (item.type === "confirm") {
        rows.shippingChannel = item.value.smCode;
        this.calcFeeByItemRow(rows, item.value);
        this.beginFormLinkageSaveBlock();
        try {
          await this.handleShippCel(item.value.smCode, rows);
        } finally {
          this.endFormLinkageSaveBlock();
        }
      }
      this.simulateDocumentClick();
    },
    /** 运费表格内发货方式 el-select 变更：与 Popover 一致，等 handleShippCel 全链路完成后再允许保存 */
    async handleShippCelChangeFromTable(val, row) {
      this.beginFormLinkageSaveBlock();
      try {
        await this.handleShippCel(val, row);
      } finally {
        this.endFormLinkageSaveBlock();
      }
    },
    // 运费发货方式 pover 模拟点击其他空白处关闭
    simulateDocumentClick() {
      // 创建一个 click 事件
      const event = new MouseEvent('click', {
        bubbles: true,
        cancelable: true,
        view: window
      });
      // 派发到 document 上
      document.dispatchEvent(event);
    },
    // 采购价 国内运费输入失焦 重新计算
    async handleDomesticShippingCostsBlur() {
      this.beginFormLinkageSaveBlock();
      try {
        await this.calcProductFee();
        await this.handleTotalFeeUpdate();
      } catch (err) {}
      finally {
        this.endFormLinkageSaveBlock();
      }
    },


    // 计算产品费
    async calcProductFee() {
      // 如果是组合品情况下不计算产品费
      if (this.formData.isCombos) {
        console.log('✌️组合品标注使用✌️');
        const baseFeeItem = this.formData.productFees[0];
        const baseFee0 = parseFloat(baseFeeItem.cost || 0);
        this.formData.productFees = this.formData.productFees.map(q => {
          return {
            qus: q.qus,
            cost: !isNaN(baseFee0)?((baseFee0 * q.qus).myToFixed(2)): q.cost
          };
        });
        return;
      }

      let productPrice = this.formData.productPrice || 0;
      let domesticShippingCosts = this.formData.domesticShippingCosts || 0;
      let exchangeRMBRate = this.formData.exchangeRMBRate || 0;
      let productFeeProfitRate = this.formData.productFeeProfitRate || 0;
      if (!productPrice || !domesticShippingCosts || !productFeeProfitRate) {
        // this.$message.warning("请填写完整的计算条件");
        // this.formData.productFees[0]= 0;
        console.log('产品费计算字段缺失: 默认为0');
      }
      const rmbRate = parseFloat(exchangeRMBRate);
      const baseFeeRaw = rmbRate
        ? (((parseFloat(productPrice) + parseFloat(domesticShippingCosts)) / rmbRate) *
          (1 + parseFloat(productFeeProfitRate) / 100))
        : 0;
      const baseFee = Number.isFinite(baseFeeRaw) ? baseFeeRaw.toFixed(2) : '0';
      console.log(baseFee,domesticShippingCosts, productFeeProfitRate,'pppccc');
      this.formData.productFees = this.formData.productFees.map(q => {
        const val = baseFee * q.qus;
        return {
          qus: q.qus,
          cost: Number.isFinite(val) ? val.myToFixed(2) : q.cost
        };
      });
    },
    // 计算续件费
    calcStepCost(){
      const params = {
        currency: this.formData.currency,
        cusCode: this.formData.cusCode,
        qtys: this.formData.quantitys
      }
      if(!this.formData.currency || !this.formData.cusCode || !this.formData.quantitys){
        this.$message.warning('请检查币种,客户是否有选择');
        return Promise.resolve();
      }
      return getStepCostApi(params).then(res => {
        res.data.sort((a, b) => a.qty - b.qty);
        this.formData.stepCosts = res.data.map(item => ({
          cost: item.stepCost,
          qus: item.qty
        }));
      });
    },
    /** calcDeclaredPriceNew 请求开始：计数 + 税费列 loading（仅首次嵌套置标） */
    /**
     * targetRows 有值：仅这些行的税费列转圈（增量试算）
     * 无值：整表转圈；并发时用 pending，仅在最后一次整表请求结束时统一关掉
     */
    beginDeclaredPriceApi(targetRows = null) {
      this.declaredPriceApiPending++;
      const scoped = Array.isArray(targetRows) && targetRows.length > 0;
      if (scoped) {
        this.setTaxFlgForDeclaredPriceCalc(true, targetRows);
      } else if (this.declaredPriceApiPending === 1) {
        this.setTaxFlgForDeclaredPriceCalc(true, null);
      }
    },
    endDeclaredPriceApi(targetRows = null) {
      const scoped = Array.isArray(targetRows) && targetRows.length > 0;
      if (scoped) {
        this.declaredPriceApiPending = Math.max(0, this.declaredPriceApiPending - 1);
        this.setTaxFlgForDeclaredPriceCalc(false, targetRows);
      } else {
        this.declaredPriceApiPending = Math.max(0, this.declaredPriceApiPending - 1);
        if (this.declaredPriceApiPending === 0) {
          this.setTaxFlgForDeclaredPriceCalc(false, null);
        }
      }
    },
    /**
     * 税费列 loading；targetRows 有值时只作用于这些运费行，否则整表（不含无国家行）
     */
    setTaxFlgForDeclaredPriceCalc(loading, targetRows = null) {
      const rows =
        targetRows != null && targetRows.length
          ? targetRows
          : this.formData.bjyf.filter(r => !r.isNoCountry);
      rows.forEach(row => {
        if (row.isNoCountry) {
          return;
        }
        (row.batches || []).forEach(batch => {
          if (loading) {
            this.$set(batch, "taxFlg", "loading");
          } else if (batch.taxFlg === "loading") {
            this.$set(batch, "taxFlg", "");
          }
        });
      });
    },
    /**
     * getDeclaredPriceByTable2 入参可能是：① 国家代码字符串数组（creatTableRows2） ② 运费表行对象数组（如 [row]）
     */
    resolveBjyfRowsForDeclaredPrice(rows) {
      if (!rows || !rows.length) {
        return [];
      }
      const first = rows[0];
      if (typeof first === "string") {
        const codeSet = new Set(rows);
        return this.formData.bjyf.filter(
          r => !r.isNoCountry && codeSet.has(r.countryCode)
        );
      }
      return rows;
    },
    // 获取运费表格的申报价格
    async getDeclaredPriceByTable(isinput){
      if(this.formData.bjyf.length === 0){
        return
      }
      // 参数必填校验，否则提示对应值
      if(!this.formData.currency || !this.formData.cusCode || !this.formData.packageWeight || !this.formData.quantitys || !this.formData.countryCode){
        console.log('申报价格更新失败: 缺少必填项:',`currency: ${this.formData.currency}, cusCode:${this.formData.cusCode}, packageWeight: ${this.formData.packageWeight}, quantitys:${this.formData.quantitys}, countryCode: ${this.formData.countryCode}`);
        return ;
      }
      const countryChannels = collectCountryChannelsFromBjyf(this.formData.bjyf);
      if (countryChannels.length === 0) {
        console.log("申报价格更新失败: 无有效的国家+发货渠道（请为每行选择发货方式）");
       return
      }

      const params = buildCalcDeclaredPriceNewBody(this.formData, { countryChannels });
      this.beginDeclaredPriceApi();
      try {
        const res = await getDeclareAmountApi(params);
        if(res.data && res.data.length > 0){
          for(let i = 0; i< this.formData.bjyf.length; i++){
            let objA = this.formData.bjyf[i];
            for(let j = 0; j < res.data.length; j++){
              let objB = res.data[j];
              // 获取相同国家下的对象内容
              if(objA.countryCode.includes(objB.countryCode)){
                objA.batches.forEach(batch=>{
                  objB.declaredPriceDetailDTOList.forEach(item=>{
                    // 获取相同数量值下的对象内容
                    if(batch.quantity === item.qty){
                      batch.declaredPrice = item.declaredPrice;
                      this.formData.exchangeRate = item.exchangeRate;
                      batch.taxRate = item.taxRate;
                      // 处理税费 税费=对应数量的申报价*税率/汇率(不用除100) 是否需要税费，否直接置为0
                      batch.tax =  this.formData.taxesRequired?(item.tax || 0):0 ;
                      // //运费 = 对应数量的商品的运费模板预估运费*（1+运费利润率 %）/汇率
                      // batch.shippingFee = ((batch.shippingFee * (1 + this.formData.shippingFeeProfitRate / 100)) / this.formData.exchangeRate).myToFixed(2);
                      // // 总费=对应数量的产品费+打包费+操作费+对应数量的续件费+税费+运费
                      // // 获取当前数量下的产品费， 续件费
                      if(isinput){
                        this.calcBatchTotalFee(batch);
                        this.$set(batch, 'totalFeeFlag', 'true');
                      }



                    }
                  })
                })
              }
            }
          }
        }
      } catch (err) {
        console.error("申报金额试算失败:", err);
      } finally {
        this.endDeclaredPriceApi();
      }
    },
    // 获取运费表格的申报价格 - 只获取差异的新增行
    async getDeclaredPriceByTable2(rows){
      if(this.formData.bjyf.length === 0){
        return
      }
      // 参数必填校验，否则提示对应值
      if(!this.formData.currency || !this.formData.cusCode || !this.formData.packageWeight || !this.formData.quantitys || !this.formData.countryCode){
        console.log('申报价格更新失败: 缺少必填项:',`currency: ${this.formData.currency}, cusCode:${this.formData.cusCode}, packageWeight: ${this.formData.packageWeight}, quantitys:${this.formData.quantitys}, countryCode: ${this.formData.countryCode}`);
        return ;
      }
      const targetRows = this.resolveBjyfRowsForDeclaredPrice(rows);
      const countryChannels = collectCountryChannelsFromBjyf(targetRows);
      if (countryChannels.length === 0) {
        console.log("申报价格更新失败: 增量国家无有效的国家+发货渠道");
       return
      }

      const params = buildCalcDeclaredPriceNewBody(this.formData, { countryChannels });
      this.beginDeclaredPriceApi(targetRows);
      try {
        const res = await getDeclareAmountApi(params);
        if(res.data && res.data.length > 0){
          for(let i = 0; i< this.formData.bjyf.length; i++){
            let objA = this.formData.bjyf[i];
            for(let j = 0; j < res.data.length; j++){
              let objB = res.data[j];
              // 获取相同国家下的对象内容
              if(objA.countryCode.includes(objB.countryCode)){
                objA.batches.forEach(batch=>{
                  objB.declaredPriceDetailDTOList.forEach(item=>{
                    // 获取相同数量值下的对象内容
                    if(batch.quantity === item.qty){
                      batch.declaredPrice = item.declaredPrice;
                      this.formData.exchangeRate = item.exchangeRate;
                      batch.taxRate = item.taxRate;
                      // 处理税费 税费=对应数量的申报价*税率/汇率(不用除100) 是否需要税费，否直接置为0
                      batch.tax =  this.formData.taxesRequired?(item.tax || 0):0 ;
                      this.calcBatchTotalFee(batch);
                      this.$set(batch, 'totalFeeFlag', 'true');

                    }
                  })
                })
              }
            }
          }
        }
      } finally {
        this.endDeclaredPriceApi(targetRows);
      }
    },
    // 运费表格行计算费用
    calcFeeByItemRow(row, itemObj) {
      row.batches.forEach((obj)=>{
        obj.shippingFeeYb = Number(itemObj.fee || 0).myToFixed(2);

      })
    },
    // 切换币种获取新的汇率 isDetail true 只获取汇率
    async currencyChange(val) {
      this._currencyChangeSeq = (this._currencyChangeSeq || 0) + 1;
      const seq = this._currencyChangeSeq;
      this.setSaveLinkagePending('currency', true);
      const params = {
        cusCode: this.formData.cusCode,
        currencyTarget: val
      };
      try {
        const res = await getExchangeRateApi(params);
        if (seq !== this._currencyChangeSeq) {
          return;
        }
        this.formData.exchangeRate = res.data.exchangeRate;
        this.formData.exchangeRMBRate = res.data.exchangeRMBRate;
        // 产品费计算
        await this.calcProductFee();
        if (seq !== this._currencyChangeSeq) {
          return;
        }
        await this.calcStepCost();
        if (seq !== this._currencyChangeSeq) {
          return;
        }
        await this.getDeclaredPriceByTable();
        if (seq !== this._currencyChangeSeq) {
          return;
        }
        await this.handleCalcShippingFee();
      } catch (error) {
        if (seq === this._currencyChangeSeq) {
          console.error('币种变更处理过程中出错:', error);
          this.$message.error('币种变更处理失败');
        }
      } finally {
        if (seq === this._currencyChangeSeq) {
          this.setSaveLinkagePending('currency', false);
        }
      }
    },
    /**
     * 批量试算运费：根据国家+较大重量（实重和抛重进行比较）算出运费模板维护内所有渠道的运费
     * **/
    getCalcShippingFee() {
      // let params = {
      //   countryCode: this.formData.countryCode,
      //   weight: maxNumbers,
      //   location: this.formData.location,
      // }
    },

    /*********************
     费用联动计算 和 运费表格生成 end
     *************************/

    /*********************
     汇率与价卡更新检测 start
     *************************/

    // 格式化价卡显示名称：smCode + dtBegin日期
    formatPriceCardDisplayName(smCode, dtBegin) {
      if (!dtBegin) return smCode;
      const date = dtBegin.substring(0, 10).replace(/-/g, '.');
      return `${smCode}-${date}`;
    },

    // 检测汇率和价卡是否有更新
    async checkUpdateReminder() {
      if (!this.isEdit) return;
      const smCodes = [...new Set(
        this.formData.bjyf
          .map(row => row.shippingChannel)
          .filter(Boolean)
      )];
      if (!this.formData.currency) return;

      try {
        const res = await getLatestPriceCardAndExchangeRateApi({
          cusCurrency: this.formData.currency,
          smCodes: smCodes
        });
        if (!res || !res.data) {
          this.$message.error('价卡/汇率获取失败');
          return;
        }
        const data = res.data;
        // 校验汇率变化
        const oldExchangeRate = isNaN(parseFloat(this.formData.exchangeRate)) ? '': String(parseFloat(this.formData.exchangeRate));
        const newExchangeRate = String(parseFloat(data.exchangeRate) || '');
        const oldExchangeRMBRate = isNaN(parseFloat(this.formData.exchangeRMBRate)) ? '': String(parseFloat(this.formData.exchangeRMBRate));
        const newExchangeRMBRate = String(parseFloat(data.exchangeRMBRate) || '');
        const currencyName = String(data.currencyName || '');

        const exchangeRateChanged = this.formData.exchangeRate &&
          data.exchangeRate &&
          parseFloat(this.formData.exchangeRate) !== parseFloat(data.exchangeRate);
        const exchangeRMBRateChanged = this.formData.exchangeRMBRate &&
          data.exchangeRMBRate &&
          parseFloat(this.formData.exchangeRMBRate) !== parseFloat(data.exchangeRMBRate);

        // 校验价卡变化
        const priceCardChanges = [];
        smCodes.forEach(smCode => {
          const latestCard = data.latestPriceCard && data.latestPriceCard[smCode];
          if (!latestCard) return;
          const row = this.formData.bjyf.find(r => r.shippingChannel === smCode);
          if (!row) return;
          const currentTplId = row.batches && row.batches[0] && row.batches[0].shipTplId;
          if (currentTplId && String(currentTplId) !== String(latestCard.id)) {
            priceCardChanges.push({
              smCode,
              oldTplId: currentTplId,
              newTplId: latestCard.id,
              newName: latestCard.name,
              dtBegin: latestCard.dtBegin,
              newDisplayName: this.formatPriceCardDisplayName(smCode, latestCard.dtBegin),
            });
          }
        });

        if (!exchangeRateChanged && !exchangeRMBRateChanged && priceCardChanges.length === 0) return;

        this.updateReminderInfo = {
          exchangeRateChanged: !!exchangeRateChanged,
          exchangeRMBRateChanged: !!exchangeRMBRateChanged,
          oldExchangeRate,
          newExchangeRate,
          oldExchangeRMBRate,
          newExchangeRMBRate,
          priceCardChanges,
          currencyName
        };
        this.latestPriceCardData = data;
        this.updateReminderVisible = true;
      } catch (e) {
        console.error('检测汇率/价卡更新失败:', e);
        this.$message.error('价卡/汇率获取失败');
      }
    },

    // 确定更新：仅同步最新汇率、价卡 ID 到 formData，不调重算接口
    async handleConfirmUpdate() {
      this.updateConfirmLoading = true;
      try {
        const latest = this.latestPriceCardData;

        // 1. 更新 formData 汇率
        if (this.updateReminderInfo.exchangeRateChanged) {
          this.formData.exchangeRate = latest.exchangeRate;
        }
        if (this.updateReminderInfo.exchangeRMBRateChanged) {
          this.formData.exchangeRMBRate = latest.exchangeRMBRate;
        }

        // 2. 更新 bjyf 中对应价卡的模板 ID
        this.updateReminderInfo.priceCardChanges.forEach(change => {
          this.formData.bjyf.forEach(row => {
            if (row.shippingChannel !== change.smCode) return;
            if (row.batches) {
              row.batches.forEach(batch => {
                batch.shipTplId = change.newTplId;
              });
            }
          });
        });

        this.updateReminderVisible = false;
        const rateChanged = this.updateReminderInfo.exchangeRateChanged || this.updateReminderInfo.exchangeRMBRateChanged;
        const cardChanged = this.updateReminderInfo.priceCardChanges && this.updateReminderInfo.priceCardChanges.length > 0;
        if (rateChanged && cardChanged) {
          this.$message.success('汇率与价卡已更新');
        } else if (rateChanged) {
          this.$message.success('汇率已更新');
        } else if (cardChanged) {
          this.$message.success('价卡已更新');
        }
      } catch (e) {
        console.error('确定更新失败:', e);
        this.$message.error('更新失败，请重试');
      } finally {
        this.updateConfirmLoading = false;
      }
    },

    // 一键重算：调重算接口 → 直接更新页面数据 → console 输出差异字段
    async handleOneKeyRecalc() {
      if (!this.formData.cusCode) {
        this.$message.warning('请先选择客户代码');
        return;
      }
      this.recalcLoading = true;
      try {
        console.log("开始重算formData.bjyf：",`${this.formData.bjyf}`);
        const countryShippingFees = this.formData.bjyf
          .filter(row => !!row.shippingChannel)
          .map(row => ({
            countryCode: row.countryCode,
            shippingChannel: row.shippingChannel,
            shippingTimeliness: row.shippingTimeliness,
            quotationShippingFeeDTOList: (row.batches || []).map(batch => ({
              countryCode: row.countryCode,
              quantity: batch.quantity,
              shipTplId: batch.shipTplId,
              shippingChannel: row.shippingChannel,
              shippingFee: batch.shippingFee,
              shippingFeeProfitRate: Number(batch.shippingFeeProfitRate || this.formData.shippingFeeProfitRate || 15),
              shippingTimeliness: row.shippingTimeliness,
            })),
          }));

        if (countryShippingFees.length === 0) {
          this.$message.warning('暂无可重算的运费行（请先选择渠道）');
          return;
        }

        const recalcParams = {
          countryShippingFees,
          currency: this.formData.currency,
          cusCode: this.formData.cusCode,
          customizeFee: this.formData.customizeFee,
          location: this.formData.location,
          operateCost: this.formData.operateCost,
          packageWeight: this.formData.packageWeight,
          packingFee: this.formData.packingFee,
          productFees: this.formData.productFees,
          quantitys: this.formData.quantitys,
          stepCosts: this.formData.stepCosts,
          taxesRequired: this.formData.taxesRequired,
          volumeWeight: this.formData.volumeWeight,
        };

        const recalcRes = await recalculationApi(recalcParams);
        if (!recalcRes || !recalcRes.data) throw new Error('重算接口返回数据为空');
        const resData = recalcRes.data;

        // 需要对比和更新的字段及其中文名
        const batchFieldNameMap = {
          declaredPrice:       '申报价',
          tax:                 '税费',
          shippingFee:         '运费',
          shippingFeeOriginal: '试算运费',
          totalFee:            '总费用',
          shippingFeeProfitRate:            '运费利润率'
        };
        const compareBatchFields = Object.keys(batchFieldNameMap);

        // 第一步：遍历接口数据，检测与页面的差异（仅用于确认提示，不写页面）
        const changedLabels = new Set();
        let hasDiff = false;
        (resData.countryShippingFees || []).forEach(resRow => {
          const pageRow = this.formData.bjyf.find(r => r.countryCode === resRow.countryCode);
          if (!pageRow) return;
          (resRow.quotationShippingFeeDTOList || []).forEach(resBatch => {
            const pageBatch = (pageRow.batches || []).find(b => String(b.quantity) === String(resBatch.quantity));
            if (!pageBatch) return;
            compareBatchFields.forEach(field => {
              if (resBatch[field] === undefined || resBatch[field] === null) return;
              if (parseFloat(pageBatch[field]) !== parseFloat(resBatch[field])) {
                changedLabels.add(batchFieldNameMap[field]);
                hasDiff = true;
              }
            });
          });
        });

        if (!hasDiff) {
          this.$message.success('重算完成，所有数据与当前页面一致，无需更新');
          return;
        }

        // 第二步：弹出确认框，展示具体变更字段
        const labelStr = [...changedLabels].map(n => `【${n}】`).join('');
        this.recalcLoading = false;
        await this.$confirm(
          `检测到${labelStr}页面计算结果与后台计算结果不一致，是否更新为后台最新结果？`,
          '重算提示',
          {
            confirmButtonText: '一键更新',
            cancelButtonText: '取消',
            type: 'warning',
          }
        );
        // 第三步：用户确认 —— 用索引替换批次对象，确保 Vue 2 响应式更新
        (resData.countryShippingFees || []).forEach(resRow => {
          const pageRow = this.formData.bjyf.find(r => r.countryCode === resRow.countryCode);
          if (!pageRow) return;
          (resRow.quotationShippingFeeDTOList || []).forEach(resBatch => {
            const batchIndex = (pageRow.batches || []).findIndex(b => String(b.quantity) === String(resBatch.quantity));
            if (batchIndex === -1) return;
            // 浅拷贝原批次对象再覆盖字段，然后用 $set 替换数组索引触发响应式
            const merged = Object.assign({}, pageRow.batches[batchIndex]);
            compareBatchFields.forEach(field => {
              if (resBatch[field] !== undefined && resBatch[field] !== null) {
                merged[field] = resBatch[field];
              }
            });
            this.$set(pageRow.batches, batchIndex, merged);
          });
        });
        this.$message.success('页面数据已更新');

      } catch (e) {
        if (e === 'cancel' || e === 'close') return; // 取消或关闭弹窗不处理
        console.error('一键重算失败:', e);
        this.$message.error('重算失败，请稍后重试');
      } finally {
        this.recalcLoading = false;
      }
    },

    /*********************
     汇率与价卡更新检测 end
     *************************/

    // 款式代号失焦 查询组合品内容
     handleBlurZhp(info){
      if(info.indexOf('+') === -1){
        this.$set(this.formData, 'isCombos', false);
        return;
      }else {
        this.$set(this.formData, 'isCombos', true); // 是组合品
        console.log('✌️组合品标注', this.formData.isCombos);
      }

      const strList = info.split('+');
      // 对strList 循环 获取每个值 筛除空字符, 每个值再去除所有前后以及中间的空格,再判断,每一项需要包含*, 其中一项不满足,则是失败提示 组合品格式有误
      const styleCodeList = strList.filter(item => item).map(item => item.replace(/\s+/g, ''));
      if (styleCodeList.some(item => !item.includes('*'))) {
        this.$message.warning('组合品格式有误,数量自动改为"1"');
        styleCodeList.forEach((rt, rdx)=> {
          if(rt.indexOf('*') === -1){
            styleCodeList[rdx] =  rt + '*1'
          }
        })
        let sre2 = styleCodeList.join('+');
        this.formData.styleCode = sre2;
      }
      // 国家已勾选时候 不查询
      if(this.formData.countryCode && this.formData.countryCode.length > 0)return;

      let params = {
        cusCode: this.formData.cusCode,
        styleCusCode: this.formData.styleCusCode,
        location : this.formData.location,
        styleCodes : this.formData.styleCode,
      };
      if(!params.cusCode || !params.styleCodes || !params.location){
        return;
      }
      this.loadings = true;
       getCombosDetailApi(params).then(async res=>{
        this.loadings = false;
        if(!res.data){
          this.$message.warning('组合品获取失败')
        }else {
          if(!res.data.quantity){
            res.data.quantity = 1;
          }
          // handleGetFinalFee(formData.packageWeight, 'packageFinalWeight')
          const resGetWeight = await getFinallCecal({
            location: this.formData.location,
            weight: res.data.weight || 0,
          });
          this.formData.packageFinalWeight = resGetWeight.data || '0';
          this.formData.packageWeight = res.data.weight || '0';
          this.formData.volumeWeight = '0';
          this.formData.volumeFinalWeight = '0';
          // 赋值前 需要重新获取国家的模板费率
          // 获取对应的国家分区
          let fqlist = this.getCountryFqList(res.data.countryCode);
          getCalcAllByCountry({
            countryCode: res.data.countryCode.concat(fqlist),
            weight: resGetWeight.data || 0,
            location: this.formData.location,
          }).then(result=>{
            this.costListByCountryWeight = result.data;
            if(res.data.countryShippingFees){
              res.data.countryShippingFees.forEach(ite=>{
                if(!ite.shippingTimeliness){
                  ite.shippingTimeliness = '6-12';
                }
                if(ite.quotationShippingFeeDTOList.length === 0){
                  let objs = {
                    shipTplId: ite.shipTplId || '',
                    quantity: res.data.quantity,
                    declaredPrice: 0,
                    tax: 0,
                    shippingFee: 0,
                    totalFee: 0,
                    countryCode: ite.countryCode,
                    shippingChannel: ite.shippingChannel,
                    shippingTimeliness: "6-12",
                    shippingFeeProfitRate: res.data.shippingFeeProfitRate || 0,
                  }
                  ite.quotationShippingFeeDTOList.push(objs);
                }
                ite.batches = ite.quotationShippingFeeDTOList;
              });
            }else {
              res.data.countryShippingFees = [];
            }

            Object.assign(this.formData, res.data)
            this.formData.bjyf = res.data.countryShippingFees;
            this.productUrlData = res.data.productUrl1688s;
            this.handleCalcShippingFee()
          })

        }
      }).catch(err=>{
        console.log(err);
        this.loadings = false;
        this.$message.warning('组合品获取失败API')
      })

    },
    // 国家change获取客户国家平均利润率
     async getProfitByCountryCode(countryCodes){
      if(countryCodes.length === 0 || !this.formData.cusCode || !this.formData.location){
        console.log('缺少参数:getProfitByCountryCode:',countryCodes, this.formData.cusCode, this.formData.location)
        return
      }
      let params = {
        countryCodes: countryCodes,
        cusCode: this.formData.cusCode,
        location: this.formData.location
      };
      await getAverageProfitApi(params).then(res=>{
        if(res.data && res.data.length > 0){
          // 数组处理为对象模式
          let obj = {};
          res.data.forEach(item=>{
            obj[item.countryCode] = item.averageProfit;
          })

          this.formData.bjyf.forEach(item=>{
            item.batches.forEach(item2=>{
              Object.keys(obj).forEach(abs=>{
                if(item2.countryCode.startsWith(abs)){
                  item2.shippingFeeProfitRate = obj[abs] || 0;
                }
              })

            })
          })
        }

      })
    },
    // 国家change获取客户国家平均利润率 只针对 差异新增的值
     async getProfitByCountryCode2(newCountryCodeArray){
      if(newCountryCodeArray.length === 0 || !this.formData.cusCode || !this.formData.location){
        console.log('缺少参数:getProfitByCountryCode:',this.formData.countryCode, this.formData.cusCode, this.formData.location)
        return
      }
      let params = {
        countryCodes: newCountryCodeArray,
        cusCode: this.formData.cusCode,
        location: this.formData.location
      };
     await getAverageProfitApi(params).then(res=>{
        if(res.data && res.data.length > 0){
          // 数组处理为对象模式
          let obj = {};
          res.data.forEach(item=>{
            obj[item.countryCode] = item.averageProfit;
          })
          for(let i = 0; i < this.formData.bjyf.length; i++){
            let obj1 = this.formData.bjyf[i];
            for(let j = 0; j < newCountryCodeArray.length; j++){
              let obj2 = newCountryCodeArray[j];
              if(obj1.countryCode === obj2){
                obj1.batches.forEach(item2=>{
                  Object.keys(obj).forEach(abs=>{
                    if(item2.countryCode.startsWith(abs)){
                      item2.shippingFeeProfitRate = obj[abs] || 0;
                    }
                  })

                })
              }
            }
          }
        }

      })
    },
    // 设置运费表格 运费和总费loading
    setTableLoading(shipFee, totalFee, type = 'loading'){
       if(this.formData.bjyf.length === 0)return;
       this.formData.bjyf.forEach(item=>{
          item.batches.forEach(item2=>{
            if(shipFee && item.shippingChannel){
              this.$set(item2, 'shippingFeeFlg', type);
            }
            if(totalFee && item.shippingChannel){
              this.$set(item2, 'totalFeeFlag', type);
            }
          })
       })
    },
    // 运费编辑框打开时,设置隐藏后面的icon
    hidenShipFeeCon(item){
       this.$set(item, 'isEditing', true)
    },
    // 运费表格单一数量运费利润率修改 获取它的运费检测结果
    getShippingFeeResult(item, parantRow, type){
      let objs = {
        "countryCode": parantRow.countryCode,
        "cusId": '',
        "location": this.formData.location,
        "shippingChannel": parantRow.shippingChannel,
        "qtyShipFees": [
          {
            "qty": item.quantity,
            "shippingFee": isFinite(item.shippingFee)?item.shippingFee:0
          }
        ],
        weight: this.formData.packageWeight,
        volume: this.formData.volumeWeight,
      };
      this.cusOptions.forEach(es1=>{
        if(es1.cusCode === this.formData.cusCode){
          objs.cusId = es1.id;
        }
      })

      // 根据item 和 parantRow 从 formData中找到当前行
      console.log(`${type},单一运费 / 运费率修改`,item, parantRow);
      shipFeeCheckApi([objs]).then(res=>{
        // res.data 数组和当前行进行匹配 国家一致 发货方式一致 数量一致
        this.$set(item, 'hasDiff', false);
        if(res.data.length === 0)return
        for(let i = 0; i < parantRow.batches.length; i++){
          let item = parantRow.batches[i];
          let arrs = res.data.filter(eq => eq.countryCode === item.countryCode && eq.shippingChannel === item.shippingChannel && eq.qty === item.quantity);
          this.$set(item, 'hasDiff', arrs.length > 0);
          this.$set(item, 'diffObj', arrs);
        }

        // res.data.forEach(eq=>{
        //   parantRow.batches.forEach(item=>{
        //     if(eq.countryCode === parantRow.countryCode && eq.shippingChannel === parantRow.shippingChannel && eq.qty === item.quantity) {
        //       this.$set(item, 'hasDiff', true);
        //       this.$set(item, 'diffObj', [eq]);
        //     }
        //   })
        // })

      })

    },
    /**
     * 独立计算模板运费
     * **/
    calcTempShippingCosts(){
      // 如果重量入参不存在时，禁止调用；实重和抛重进行比较，取最大值
      if (
        !this.formData.packageFinalWeight ||
        !this.formData.volumeFinalWeight
      ) {
        console.log('独立计算模板运费失败');
        return;
      }
      let maxNumbers = Math.max(
        Number(this.formData.packageFinalWeight),
        Number(this.formData.volumeFinalWeight)
      );
      // 调用getCalcAllByCountry 获取到的结果集 整合进this.costListByCountryWeight
      // 获取对应的国家分区
      let fqlist = this.getCountryFqList(this.formData.countryCode);
      getCalcAllByCountry({
        countryCode: this.formData.countryCode.concat(fqlist),
        weight: maxNumbers,
        location: this.formData.location,
      }).then(res=>{
        this.costListByCountryWeight = res.data;
      })

    },
    /**
     * 组合品刷新
     * **/
    handleResetCombos(){
      this.formData.countryCode = [];
      this.formData.bjyf = [];
      const strList = this.formData.styleCode.split('+');
      // 对strList 循环 获取每个值 筛除空字符, 每个值再去除所有前后以及中间的空格,再判断,每一项需要包含*, 其中一项不满足,则是失败提示 组合品格式有误
      const styleCodeList = strList.filter(item => item).map(item => item.replace(/\s+/g, ''));
      if (styleCodeList.some(item => !item.includes('*'))) {
        this.$message.warning('组合品格式有误');
        return;
      }
      let params = {
        cusCode: this.formData.cusCode,
        location : this.formData.location,
        styleCodes : this.formData.styleCode,
        styleCusCode : this.formData.styleCusCode,
      };
      if(!params.cusCode || !params.styleCodes || !params.location){
        return;
      }
      this.loadings = true;
      getCombosDetailApi(params).then(async res=>{
        this.loadings = false;
        if(!res.data){
          this.$message.warning('组合品获取失败')
        }else {
          if(!res.data.quantity){
            res.data.quantity = 1;
          }
          // handleGetFinalFee(formData.packageWeight, 'packageFinalWeight')
          const resGetWeight = await getFinallCecal({
            location: this.formData.location,
            weight: res.data.weight || 0,
          });
          this.formData.packageFinalWeight = resGetWeight.data || '0';
          this.formData.packageWeight = res.data.weight || '0';
          this.formData.volumeWeight = '0';
          this.formData.volumeFinalWeight = '0';
          this.formData.isCombos = true; // 是组合品
          console.log('✌️组合品标注', this.formData.isCombos);
          // 赋值前 需要重新获取国家的模板费率
          // 获取对应的国家分区
          let fqlist = this.getCountryFqList(res.data.countryCode);
          getCalcAllByCountry({
            countryCode: res.data.countryCode.concat(fqlist),
            weight: resGetWeight.data || 0,
            location: this.formData.location,
          }).then(result=>{
            this.costListByCountryWeight = result.data;
            if(res.data.countryShippingFees){
              res.data.countryShippingFees.forEach(ite=>{
                if(!ite.shippingTimeliness){
                  ite.shippingTimeliness = '6-12';
                }
                if(ite.quotationShippingFeeDTOList.length === 0){
                  let objs = {
                    shipTplId: ite.shipTplId || '',
                    quantity: res.data.quantity,
                    declaredPrice: 0,
                    tax: 0,
                    shippingFee: 0,
                    totalFee: 0,
                    countryCode: ite.countryCode,
                    shippingChannel: ite.shippingChannel,
                    shippingTimeliness: "6-12",
                    shippingFeeProfitRate: res.data.shippingFeeProfitRate || 0,
                  }
                  ite.quotationShippingFeeDTOList.push(objs);
                }
                ite.batches = ite.quotationShippingFeeDTOList;
              });
            }else {
              res.data.countryShippingFees = [];
            }

            Object.assign(this.formData, res.data)
            this.formData.bjyf = res.data.countryShippingFees;
            this.productUrlData = res.data.productUrl1688s;
            this.handleCalcShippingFee()
          })

        }
      }).catch(err=>{
        console.log(err);
        this.loadings = false;
        this.$message.warning('组合品获取失败API')
      })
    },
    /**
     * 款式代号 - 客户代码编辑
     * **/
    handleStyleCodeBlur(val){
      this.formData.styleCusCode = val;
    },
    /**
     * 时效编辑替换
     * **/
    handleTbRowShippingTimeliness(info, row, key){
      if(!info){
        row[key] = '6-12';
      }
      if(info){
        row[key] = info;
      }
    },
    /**
     * 获取数组差异内容
     * **/
    getArrayDifferencesOptimized(arr1, arr2, key) {
      const map1 = new Map(arr1.map(item => [item[key], item]));
      const map2 = new Map(arr2.map(item => [item[key], item]));

      const onlyInArr1 = arr1.filter(item => !map2.has(item[key]));
      const onlyInArr2 = arr2.filter(item => !map1.has(item[key]));

      return {
        onlyInArr1,
        onlyInArr2,
        allDifferences: [...onlyInArr1, ...onlyInArr2]
      };
    },
    /**
     * 一键处理当前批次下 所有行的 运费一致问题
     * **/
    handleCopyShipFee(column){
      // {"batchIdx": 0, "code": "shippingFee"}
      const substrObj = JSON.parse(column.column.label);
      if(this.formData.bjyf.length === 0)return;
      for(let i = 0; i < this.formData.bjyf.length; i++){
        let row = this.formData.bjyf[i];
        if(row.batches[substrObj.batchIdx].hasDiff){
          const chilrRow = row.batches[substrObj.batchIdx];
          const diffArrTableRow = chilrRow.diffObj[0] || [];
          console.log(`同步当前列的所有运费不一致行`, diffArrTableRow, `diffobj是否大于0:`, chilrRow.diffObj.length > 0);
          this.handleSetShipfeeYb(diffArrTableRow,chilrRow, 'byCopy')
          // this.$set(row.batches[substrObj.batchIdx], 'hasDiff', chilrRow.diffObj.length > 0);

        }
      }
      this.handleIsagereeShippingFee('global');
    },
     /**
      * 根据属性获取最优渠道
      * @diffCountry 国家数组
      * @type 调用来源类型 byRow:通过国家勾选调用  byWeight: 通过重量新增调用 默认 ''
      * **/
    async getMatchByAtt(diffCountry, type){
       if(this.formData.productAttr && typeof this.formData.productAttr === 'string'){
         this.formData.productAttr = [this.formData.productAttr];
       }
       console.log(`获取最优渠道${diffCountry}, 产品属性:${this.formData.productAttr}`)
      if(!this.formData.productAttr || this.formData.productAttr.length === 0){
        console.log(`获取最优渠道失败: 缺少产品属性`)
        return
      }
      let arr = this.formData.productAttr;
       let maxNumbers = Math.max(
         Number(this.formData.packageFinalWeight),
         Number(this.formData.volumeFinalWeight)
       );
      let parmas = {
        countryCode: diffCountry,
        weight: maxNumbers,
        location: this.formData.location,
        attr: arr,
      };

      await calcBestByAttr(parmas).then(res=>{
        // calcAll 结果集: this.costListByCountryWeight
        // 新增国家 diffCountry
        //  console.log('获取最优渠道返回结果', res.data);
        const result = res.data;
        // diffCountry [] 和 formData.bjyf [] 匹配找到相同项
        // 结果{} 对象 与this.costListByCountryWeight {}比较, 不包含当前国家时,要先插入
        Object.keys(result).forEach(item=>{
          if(!this.costListByCountryWeight){
            this.costListByCountryWeight = {};
          }
          if(!this.costListByCountryWeight[item]){
            this.costListByCountryWeight[item] = [result[item]]; // 需要转为[]
          }else {
            const ars = this.costListByCountryWeight[item];
            const alreadyExists = Array.isArray(ars) && ars.some(lh => lh.smCode === result[item].smCode);
            if (!alreadyExists) {
              this.costListByCountryWeight[item].push(result[item]);
            }
          }

        })




       for(let i = 0; i < this.formData.bjyf.length; i++){
         let obj1 = this.formData.bjyf[i];
         for(let j = 0; j < diffCountry.length; j++){
           let obj2 = diffCountry[j];
           // 国家编码相同 是有渠道 且 最近渠道中包含了当前国家
           if(obj1.countryCode === obj2 && !obj1.shippingChannel && result[obj2]){
             this.formData.bjyf[i].shippingChannel = result[obj2]?.smCode;
             this.formData.bjyf[i].shipTplId = result[obj2]?.tplId;
             this.formData.bjyf[i].batches.forEach(lk => {
               this.$set(lk, 'shippingFeeFlg', 'loading');
               lk.shippingChannel = result[obj2]?.smCode;
               lk.shipTplId = result[obj2]?.tplId;
             })
             // 调用渠道切换方法自动计算运费
             if(type === 'byRow'){
               console.log(`调用渠道切换方法加入`);
               this.handleShippCel(this.formData.bjyf[i].shippingChannel, this.formData.bjyf[i])
             }
           }
         }
       }

       // // 最优渠道返回为空时关闭 运费loading
       //  if(Object.getOwnPropertyNames(result).length === 0 && this.formData.bjyf.length > 0){
       //    this.formData.bjyf.forEach(item=>{
       //      item.batches.forEach(lk => {
       //        this.$set(lk, 'shippingFeeFlg', 'true');
       //      })
       //    })
       //  }

       // 编辑下清空国家再加入
        if(type === 'byWeight'){
          console.log(`清空加入`);
          this.handleCalcShippingFee('byInput')
        }
        this.$message.success('已按产品属性匹配最优渠道')
       }).catch(err=>{
         console.error(err)
      })
     },
    /**
     * 产品数量移除标签时，清空该数量下的 MOQ 数据（moqs = []）
     * @param {number|string} val 被移除的数量值
     * **/
    handleRemoveTag(val) {
      // 从 quotationMoqList 中移除对应数量的条目
      const idx = this.formData.quotationMoqList.findIndex(m => Number(m.quantity) === Number(val));
      if (idx >= 0) {
        this.formData.quotationMoqList.splice(idx, 1);
      }
    },
 // 切换产品属性 重新计算
    handleProductAttrChange(val){
      if(val.length === 0)return
      if(this.formData.bjyf.length === 0)return;
      this.getMatchByAtt(this.formData.countryCode, 'byWeight')
    },
    // 运费表格行清空渠道重新计算运费
    handleClearShippByRow(row){
      // 运费清0 , 重新计算总费
      row.batches.forEach(item99 => {
        item99.shippingFee = 0;
        this.$set(item99, 'isEditing', '');
        this.$set(item99, 'shippingFeeFlg', '');
        this.$set(item99, 'hasDiff', false);
        this.$set(item99, 'totalFeeFlag', 'loading');
        this.calcBatchTotalFee(item99);
        this.$set(item99, 'totalFeeFlag', 'true');
      })
    },
    // 根据国家编码 得到对应的分区数据
    getCountryFqList (countryList) {
      let coutry = getCountryPartition();
      let arrSublist = [];
      /**
       * 返回格式
       * let countryPartition = {
       *   AU: ['AU1', 'AU2', 'AU3', 'AU4'],
       *   CA: ['CA1', 'CA2', 'CA3', 'CA4'],
       *   US: ['US1', 'US2', 'US3', 'US4', 'US5', 'US6', 'US7', 'US8', 'US9'],
       *   AR: ['AR1', 'AR2', 'AR3', 'AR4'],
       *   NZ: ['NZ1', 'NZ2', 'NZ3', 'NZ4'],
       * }
       * **/
      if (countryList.length === 0) {
        return arrSublist;
      }
      countryList.forEach(item => {
        if (coutry[item]) {
          arrSublist.push(...coutry[item]);
        }
      })
      arrSublist = [...new Set(arrSublist)]
      return arrSublist;
    },
    // 复制一口价ID（Clipboard API + execCommand 回退，兼容多浏览器/旧版）
    handleCopyYkjId(row) {
      const raw = row && row.fixedPriceId;
      if (raw === undefined || raw === null || String(raw).trim() === '') {
        this.$message.warning('暂无一口价ID可复制');
        return;
      }
      const text = String(raw);
      const onOk = () => this.$message.success('一口价ID已复制到剪贴板');
      const onFail = () => this.$message.error('复制失败，请手动复制');

      const fallbackCopy = () => {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', 'readonly');
        ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0;font-size:12pt;';
        document.body.appendChild(ta);
        ta.focus();
        if (typeof ta.setSelectionRange === 'function') {
          ta.setSelectionRange(0, text.length);
        } else {
          ta.select();
        }
        let ok = false;
        try {
          ok = document.execCommand('copy');
        } catch (e) {
          ok = false;
        }
        document.body.removeChild(ta);
        if (ok) onOk();
        else onFail();
      };

      if (
        typeof navigator !== 'undefined' &&
        navigator.clipboard &&
        typeof navigator.clipboard.writeText === 'function' &&
        window.isSecureContext
      ) {
        navigator.clipboard.writeText(text).then(onOk).catch(fallbackCopy);
        return;
      }
      fallbackCopy();
    },
    /**
     * 全局公共调用运费表格同重量不同运费
     * type: byRow, global
     * row: 运费表格行数据包含所有的pc
     * rowBatchs: 当前pc 下的数据
     * **/
    handleIsagereeShippingFee(type, row, rowBatchs) {
      if(this.formData.bjyf.length === 0) return;
      if(!this.formData.cusCode) return;
      const cusObj = this.cusOptions.find(item => item.cusCode === this.formData.cusCode);
      if (!cusObj) return;
      if(type === 'global'){
        let params = [];
        this.formData.bjyf.forEach(row => {
          let paramsByFee = {
            countryCode: row.countryCode,
            cusId: cusObj.id,
            location: this.formData.location,
            shippingChannel: row.shippingChannel,
            qtyShipFees: [],
            weight: this.formData.packageWeight,
            volume: this.formData.volumeWeight,
            // quotationNo: this.formData.quotationNo || '',
          }
          row.batches.forEach(item => {
            paramsByFee.qtyShipFees.push({
              qty: item.quantity,
              shippingFee: isFinite(item.shippingFee)?item.shippingFee:0
            })
          })
          params.push(paramsByFee)
        })
        const feeParamsObj = [...params];
        // 插入表单ID
        feeParamsObj.forEach((item)=>{
          item.id = this.formData.id || '';
        })
        shipFeeCheckApi(feeParamsObj).then(res => {
          // res.data 数组和bjyf 的每行进行匹配 国家一致 发货方式一致 数量一致
          const result = res.data;
          this.formData.bjyf.forEach(row => {
            row.batches.forEach(ones=>{
              this.$set(ones, 'hasDiff', false);
            })
            if(result.length === 0)return
            const countryList = result.filter(item => (item.countryCode === row.countryCode && item.shippingChannel === row.shippingChannel));
            if (countryList && countryList.length > 0) {
              row.batches.forEach(item2 => {
                const qtyObj = countryList.filter(item3 => item3.qty === item2.quantity);
                if (qtyObj && qtyObj.length > 0) {
                  this.$set(item2, 'hasDiff', true);
                  this.$set(item2, 'diffObj', qtyObj);
                }
              })

            }
          })


        })
      }
      if(type === 'byRow' && row && rowBatchs) {
        // console.log(row, rowBatchs, '22');
        // return;
        let paramsByFee = {
          id: this.formData.id || '',
          countryCode: row.countryCode,
          cusId: cusObj.id,
          location: this.formData.location,
          shippingChannel: row.shippingChannel,
          qtyShipFees: [
            {
              qty: rowBatchs.qty,
              shippingFee: isFinite(rowBatchs.shippingFee)?rowBatchs.shippingFee:0
            }
          ],
          weight: this.formData.packageWeight,
          volume: this.formData.volumeWeight,
        }
        shipFeeCheckApi([paramsByFee]).then(res=>{
          // res.data 数组和当前行进行匹配 国家一致 发货方式一致 数量一致
          if(res.data.length === 0){
            this.formData.bjyf.forEach((oprt, oprtIndex) => {
              if(oprt.countryCode === row.countryCode && oprt.shippingChannel === row.shippingChannel){
                oprt.batches.forEach(btcItem => {
                  if(btcItem.quantity === row.quantity) {
                    this.$set(btcItem, 'hasDiff', false);
                  }
                })

              }
            })
            return
          }
          this.formData.bjyf.forEach((oprt, oprtIndex) => {
            if(oprt.countryCode === row.countryCode && oprt.shippingChannel === row.shippingChannel){
              oprt.batches.forEach(btcItem => {
                if(btcItem.quantity === row.quantity) {
                  this.$set(btcItem, 'hasDiff', res.data.length > 0);
                  this.$set(btcItem, 'diffObj', res.data);
                }
              })

            }
          })

        })
      }


    },
    /**
     * 费用计算时cacallALl 接口的返回结果要去替换当前运费表格的tplID
     * @param dataListObj {Object} 费用计算结果数据: {US: []}
     * **/
    changeTPLIdByCalcAll(dataListObj) {
      if(!dataListObj) return;
      this.formData.bjyf.forEach((item) => {
          if(dataListObj[item.countryCode] && item.shippingChannel) {
             const tplObj = dataListObj[item.countryCode].find(item2 => item2.smCode === item.shippingChannel);
             if(tplObj) {
               item.shipTplId = tplObj.tplId;
               if(item.batches && item.batches.length > 0) {
                 item.batches.forEach(item3 => {
                   item3.shipTplId = tplObj.tplId;
                 })
               }
             }
          }
      })
    }

  },

  beforeDestroy() {
    this.closeYfFilterPanel();
    if (this._countryChangeTimer) {
      clearTimeout(this._countryChangeTimer);
      this._countryChangeTimer = null;
    }
    if (this._keyEnterDebounceTimer) {
      clearTimeout(this._keyEnterDebounceTimer);
      this._keyEnterDebounceTimer = null;
    }
    const mainContent = this.$el ? this.$el.querySelector('.main-content') : null;
    if (mainContent) {
      mainContent.removeEventListener('scroll', this.handleScroll);
    }
    // 清理运费表格横向滚动监听
    const mainTable = this.$refs.yfTableRef;
    if (mainTable) {
      const bodyWrapper = mainTable.$el.querySelector('.el-table__body-wrapper');
      if (bodyWrapper) {
        bodyWrapper.removeEventListener('scroll', this.syncStickyHorizontalScroll);
      }
    }
  },
};
</script>

<style scoped lang="scss">
.yf-filter-header {
  display: inline-flex;
  align-items: center;
  gap: 2px;
}
.yf-filter-icon {
  cursor: pointer;
  font-size: 15px;
  color: #909399;
  font-weight: bold;
  transition: color .2s;
  box-sizing: border-box;
  margin-left: 5px;
  &:hover {
    color: #409EFF;
  }
  &.yf-filter-icon--active {
    color: #409EFF;
  }
}
.yf-filter-panel {
  position: fixed;
  z-index: 9999;
  background: #fff;
  border: 1px solid #EBEEF5;
  border-radius: 4px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  padding: 12px;
  min-width: 220px;
}
.collagebox-item{
  display: flex;
  justify-content: space-between;
  width: 100%;
  .collagebox-item-ri{
    color: #1890FF;
    text-align: center;
    font-size: 12px;
  }
}
.quotation-page {
  //display: flex;
  width: 100%;
  height: 100%;
  background: #ffffff;
position: relative;
    // 左侧导航
    .sidebar-nav {
      width: 120px;
      position: absolute;
      left: 20px;
      top: 50px;
      z-index: 100;
      background: #fff;
      border-radius: 4px;
      overflow: hidden;

      .nav-title {
        border-radius: 10px 10px 0 0;
        padding: 8px 16px;
        font-size: 14px;
        // font-weight: bold;
        color: #fff;
        background: #1890ff;
        text-align: center;
        margin: 0;
      }

      .nav-list {
        padding: 0;

        .nav-item {
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 12px 8px;
          cursor: pointer;
          color: #666;
          background: #f8f8f8;
          border-bottom: 1px solid #e8e8e8;
          transition: all 0.3s;
          font-size: 13px;
          text-align: center;

          &:hover {
            background: #e6f7ff;
            color: #1890ff;
          }

          &.active {

            color: #1890ff;
            box-sizing: border-box;
            border-bottom: 1px solid #1890ff;
            font-weight: 500;
          }

          &:last-child {
            border-bottom: none;
          }

          // 隐藏图标
          i {
            display: none;
          }

          span {
            font-size: 13px;
            line-height: 1.2;
          }
        }
      }
    }

  // 主内容区域
  .main-content {
    flex: 1;
    margin-left: 150px;
    padding: 0 20px 60px;
    overflow-y: auto;
    height: 100%;
    box-sizing: border-box;
    // 顶部报价类型和币种选择
    .header-section {
      background: #fff;
      padding: 20px;
      border-radius: 4px;
      // 移除阴影
      // box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);

      .section-title {
        font-size: 14px;
        font-weight: bold;
        color: #0D8AFF;
        margin-bottom: 10px;
      }
    }

    // 折叠面板样式
    .quotation-collapse {
      background: transparent;
      border: none;

      ::v-deep .el-collapse-item {
        background: #fff;
        border-radius: 4px;
        margin-bottom: 10px;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
        border: none;

        &:last-child {
          margin-bottom: 0;
        }

        .el-collapse-item__header {
          height: 40px;
          line-height: 40px;
          padding: 0 20px;
          background: #e6f3ff;
          border-bottom: none;
          border-radius: 4px 4px 0 0;

          .collapse-title {
            display: flex;
            align-items: center;
            font-size: 16px;
            font-weight: bold;
            color: #0F0B09;

            &::before {
              content: '';
              width: 4px;
              height: 16px;
              background: #1890ff;
              margin-right: 10px;
              border-radius: 2px;
            }
          }

          // 隐藏原来的图标
          .el-collapse-item__arrow {
            display: none;
          }
        }

        .el-collapse-item__content {
          padding: 20px 20px 0 20px;
          border-radius: 0 0 4px 4px;
        }

        // 折叠状态下的样式
        &.is-active .el-collapse-item__header {
          border-radius: 4px 4px 0 0;
        }

        &:not(.is-active) .el-collapse-item__header {
          border-radius: 4px;
        }
      }
    }

    // 表单样式
    .quotation-form {
      ::v-deep .el-form-item__label{
        font-weight: 400;
        line-height: 30px;
        padding: 4px 12px 0 0;
        line-height: 28px;
      }
      .form-input {
        width: 100%;
      }

      .form-select {
        width: 100%;
      }

      .form-tip {
        margin-left: 10px;
        color: #409eff;
        font-size: 12px;
      }



      .error-text {
        margin: 0;
        padding: 0;
        color: #f56c6c;
        font-size: 12px;
      }

      .productFeeStyle,.shippingStyle {
        ::v-deep .el-form-item__content{
          line-height: 28px;
        }

        ::v-deep .el-form-item__label{
          padding: 0 12px 0 0;
        }
      }

    }

    // SKU输入组
    .sku-input-group {
      display: flex;
      align-items: center;
      gap: 10px;

      .sku-input {
        width: 50%;
      }
    }

    // 款式代号输入组
    .style-code-input {
      display: flex;
      align-items: center;
      gap: 10px;

      .customer-prefix {
        min-width: 60px;
        color: #606266;
        font-weight: bold;
      }
    }

    // 图片上传区域
    .image-upload-section {
      .upload-grid {
        ::v-deep .el-upload--picture-card{
          width: 130px;
          height: 130px;
        }
      }
      .upload-actions {
      }

      .upload-tip {
        color: #9D9D9D;
        font-size: 12px;
        line-height: 12px;
      }
    }

    // 详情按钮
    .detail-btn {
      margin-left: 10px;
    }

    // 产品费按钮组
    .product-fee-buttons {
      display: flex;
      gap: 10px;
      flex-wrap: wrap;
    }

    // 续件费按钮组
    .step-cost-buttons {
      display: flex;
      gap: 10px;
      flex-wrap: wrap;
    }

    // 运费区域
    .shipping-section {
      .product-attrs {

      }

      .weight-additional {
        font-size: 12px;
        color: #909399;
        margin-top: 5px;
      }

      .country-name {
        float: left;
      }

      .country-name-cn {
        float: right;
        color: #8492a6;
        font-size: 13px;
      }

      // 运费表格
      .tftable-box {
        width: 100%;
        ::v-deep .el-table__fixed-right {
          background: #ffffff !important;
          .el-table__fixed-header-wrapper{
            .el-table__header tr th:last-child{
              background: rgb(225, 241, 255) !important;
            }
          }

        }
        ::v-deep .el-table__header-wrapper {
          background: #E1F1FF !important;
          color: #2998FF;
        }
      }
    }

    // 底部操作按钮
    .footer-actions {
      position: absolute;
      right: 0;
      bottom: 0;
      left: 0;
      height: 50px;
      display: flex;
      justify-content: flex-end;
      align-items: center;
      gap: 10px;
      background: #fff;
      border-top: 1px solid #e6e6e6;
      padding: 0 20px;
      z-index: 100;

      .btn-archive-replace {
        background-color: #9b7fd4;
        border-color: #9b7fd4;
        &:hover,
        &:focus {
          background-color: #8a6bc9;
          border-color: #8a6bc9;
        }
      }
    }
  }

  /* 历史报价预览紫色主题（写在默认蓝色之后，避免被覆盖） */
  &.is-preview-archive {
    .collagebox-item .collagebox-item-ri {
      color: #9254de;
    }
    .sidebar-nav {
      .nav-title {
        background: #722ed1;
      }
      .nav-list .nav-item {
        &:hover {
          background: #f9f0ff;
          color: #722ed1;
        }
        &.active {
          color: #722ed1;
          border-bottom-color: #722ed1;
        }
      }
    }
    .main-content {
      .header-section .section-title {
        color: #722ed1;
      }
      .quotation-collapse ::v-deep .el-collapse-item .el-collapse-item__header {
        background: #f3e8ff;
        .collapse-title::before {
          background: #722ed1;
        }
      }
    }
  }

  ::v-deep .el-form-item  {
    margin-bottom: 10px;
  }
}
// ── 运费表格吸顶表头 ──────────────────────────────
.sticky-yf-header-box {
  position: fixed;
  z-index: 300;
  overflow: hidden;
  background: #fff;
  box-shadow: 0 3px 10px rgba(0, 0, 0, 0.12);

  // 只显示表头，隐藏主体和空数据占位
  ::v-deep .el-table__body-wrapper {
    display: none !important;
  }
  ::v-deep .el-table__fixed-body-wrapper {
    display: none !important;
  }
  ::v-deep .el-table__empty-block {
    display: none !important;
  }

  // 复用主表格表头样式
  ::v-deep .el-table__header-wrapper {
    background: #E1F1FF !important;
    color: #2998FF;
    overflow: hidden !important; // 防止吸顶表头横向出现滚动条
  }
  ::v-deep .el-table__fixed-right {
    background: #ffffff !important;
    .el-table__fixed-header-wrapper {
      .el-table__header tr th:last-child {
        background: rgb(225, 241, 255) !important;
      }
    }
  }
}
// ────────────────────────────────────────────────

.padingbottom-0{
  margin-bottom: 0 !important;
}
.edpwidth {
  width: 88%;
}
.width50{
  width: 50%;
}
.fitem-span {
  margin-left: 10px;
  color: #FFC218;
}
.primary-btn{
  color: #FFF !important;
  background-color: #409EFF !important;
  border-color: #409EFF !important;
  line-height: 14px;
}
.cpljbox{
  align-items: center;
  .form-checkbox {
    margin-left: 8px;
    ::v-deep .el-switch__label{
      font-weight: 400;
    }
  }
  .cpljbox-inp{
    width: 50%;
    display: flex;
  }
  ::v-deep .el-input-group__append{
    display: inline-block !important;
    height: 28px !important;
    width: 40px;
    padding: 0;
    line-height: 28px;
    text-align: center;
    background: #1890FF;
  }
  .cpljbox-btn{
     cursor: pointer;
     color: #FFFFFF;
  }
}
.feelabel-box{
  border-radius: 20px;
  background: #FFC218;
  color: #FFFFFF;
  text-align: center;
  line-height: 24px;
}
.width80{
  width: 80%;
}
.mglf8 {
  margin-left: 5px;
}
.icons {
  margin-left: 5px;
  font-size: 22px;
  color: #409eff;
  cursor: pointer;
}
.fhbox-1 {
  align-items: center;
}
.fhfsselect-box{
  width: 88%;
  ::v-deep .el-input__inner{
    background-color: #DFEDFB;
    border: 0;
    border-radius: 13.5px;
  }

}
.bjyftable-btn{
  width: 70px;
  height: 27px;
  border-radius: 13.5px;
  border: 0;
  background: #DFEDFB;
  color: #1890FF;
  text-align: center;
  font-size: 14px;
  font-style: normal;
  font-weight: 400;
  padding: 0;
  line-height: 27px;
}
.iconsdiff{
   cursor: pointer;
  margin-left: 5px;
  color: #ff4949;
}
// 响应式设计
@media screen and (max-width: 1200px) {
  .quotation-page {
    .sidebar-nav {
      width: 160px;
    }

    .main-content {
      margin-left: 160px;
    }

    .footer-actions {
      left: 160px;
    }
  }
}
</style>
<style lang="scss">
.dhbox-checkout-btn {
  margin-left: 20px;
}
.errormag-box{
  .el-message-box__content{
    max-height: 40vh;
    overflow-x: hidden;
    overflow-y: auto;
  }
}
.copyivon{
  color: #409EFF;
  margin-left: 5px;
  cursor: pointer;
}
.inputbox-feebox{
  .el-input-group__prepend{
    color: #FFF !important;
    background-color: #409EFF !important;
    border-color: #409EFF !important;
  }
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
.suceicon{
  color: #67C23A;
  margin-left: 3px;
}
.loadicon{
  color: #409EFF;
  margin-left: 3px;
}
.erricon{
  color: #F56C6C;
  margin-left: 3px;
}

/* 去掉删除时的淡出动画 */
.upload-prubox{
  .el-upload-list__item {
    transition: none !important;
  }

  /* 或者只针对删除动作 */
  .el-upload-list__item.is-deleting {
    transition: none !important;
    animation: none !important;
  }

  /* 去掉图片缩略图的过渡效果 */
  .el-upload-list__item-thumbnail {
    transition: none !important;
  }
}
.shipf-copyicon{
  margin-left: 3px;
  font-size: 16px;
  cursor: pointer;
}

/* 汇率与价卡更新提醒卡片 */
.update-reminder-card {
  position: sticky;
  top: 0;
  z-index: 100;
  background: #e8f4ff;
  border: 1px solid #91caff;
  border-radius: 6px;
  padding: 12px 16px 10px;
  margin-bottom: 12px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.06);
}
.update-reminder-header {
  display: flex;
  align-items: center;
  margin-bottom: 8px;
}
.update-reminder-icon {
  font-size: 16px;
  color: #1890ff;
  margin-right: 6px;
}
.update-reminder-title {
  font-size: 14px;
  font-weight: 600;
  color: #1a1a1a;
  flex: 1;
}
.update-reminder-close {
  cursor: pointer;
  color: #999;
  font-size: 14px;
  &:hover { color: #333; }
}
.update-reminder-body {
  font-size: 13px;
  color: #333;
  margin-bottom: 10px;
}
.update-reminder-label {
  font-weight: 500;
  margin-bottom: 4px;
  color: #1a1a1a;
}
.update-reminder-list {
  margin: 0 0 6px 0;
  padding-left: 18px;
  li {
    margin-bottom: 2px;
    line-height: 1.6;
    color: #333;
  }
}
.update-reminder-confirm-text {
  color: #555;
  font-size: 12px;
  margin-top: 4px;
}
.update-reminder-footer {
  display: flex;
  justify-content: flex-end;
}
/* 过渡动画 */
.update-reminder-fade-enter-active,
.update-reminder-fade-leave-active {
  transition: all 0.3s ease;
}
.update-reminder-fade-enter,
.update-reminder-fade-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}

.yf-filter-popover {
  .el-input {
    margin-bottom: 8px;
  }
  .yf-filter-actions {
    display: flex;
    gap: 8px;
    margin-bottom: 6px;
    padding-bottom: 6px;
    border-bottom: 1px solid #EBEEF5;
  }
  .yf-filter-list {
    max-height: 220px;
    overflow-y: auto;
    margin-bottom: 8px;
    .el-checkbox-group {
      display: flex;
      flex-direction: column;
      .el-checkbox {
        margin-left: 0;
        margin-bottom: 4px;
        &:last-child {
          margin-bottom: 0;
        }
      }
    }
  }
  .yf-filter-btns {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
    padding-top: 8px;
    border-top: 1px solid #EBEEF5;
  }
}
</style>

<style>
/* 总费用明细 popper —— 全局样式，覆盖 el-popover */
.totalfee-detail-popper {
  padding: 10px !important;
}
.totalfee-detail-popper .tf-popper-wrap {
  min-width: 220px;
}
</style>
