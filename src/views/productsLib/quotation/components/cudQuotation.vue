<!--报价单新增/编辑/详情-->
<template>
  <div class="width100 edit-page2" v-loading="loadings">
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
      <el-form
        :model="formData"
        :rules="rules"
        ref="ruleForm"
        label-width="100px"
        class="demo-ruleForm"
      >
        <div ref="ProductBaseInfo">
          <div class="section-title">基础信息</div>
          <el-row>
            <el-col :span="24">
              <el-form-item label="报价编号" prop="quotationNo" v-if="isEdit">
                <el-input
                  v-model="formData.quotationNo"
                  size="small"
                  placeholder="请输入报价编号"
                  clearable
                  disabled
                  class="edpwidth"
                ></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="客户代码" prop="cusCode">
                <el-select
                  v-model="formData.cusCode"
                  filterable
                  placeholder="请输入客户代码"
                  clearable
                  :disabled="isDisabled"
                  class="edpwidth"
                  allow-create
                  @change="changeCusCode"
                  @clear="clearCusCode"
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
            <el-col :span="24">
              <el-form-item label="业务开发人员" prop="busUserId">
                <el-select
                  v-model="formData.busUserId"
                  placeholder="请选择业务开发人员"
                  class="edpwidth"
                  clearable
                  :disabled="isDisabled"
                  filterable
                  size="small"
                >
                  <el-option
                    v-for="item in businessOptions"
                    :key="item.userId"
                    :label="item.nickName"
                    :value="item.userId"
                  />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="产品链接" prop="productUrlPlate">
                <el-input
                  v-model="formData.productUrlPlate"
                  placeholder="请输入需要报价的产品链接"
                  clearable
                  class="edpwidth"
                  :readonly="isDisabled"
                  size="small"
                >
                  <el-button
                    slot="append"
                    v-if="!isDisabled"
                    icon="el-icon-s-promotion"
                    @click="openUrl(formData.productUrlPlate)"
                  ></el-button>
                </el-input>
                <span class="fitem-span" v-if="!isDisabled">
                  <el-checkbox v-model="formData.acceptSimilarProducts"
                    >是否接受类似产品</el-checkbox
                  >
                </span>
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="平台SKU" prop="plateSku">
                <el-input
                  v-model="formData.plateSku"
                  size="small"
                  placeholder="请输入平台SKU"
                  clearable
                  :readonly="isDisabled"
                  class="edpwidth"
                ></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <div class="colbox-item">
                <el-form-item label="目标价格" prop="targetPrice">
                  <el-input
                    v-model="formData.targetPrice"
                    size="small"
                    placeholder="请输入目标价格"
                    clearable
                    :readonly="isDisabled"
                    style="width: 260px"
                  ></el-input>
                </el-form-item>
                <el-form-item label="日均单量" prop="dailyverageOrders">
                  <el-input
                    v-model="formData.dailyverageOrders"
                    size="small"
                    placeholder="请输入日均单量"
                    clearable
                    :readonly="isDisabled"
                    style="width: 260px"
                  ></el-input>
                </el-form-item>
              </div>
            </el-col>
            <el-col :span="24">
              <div class="colbox-item">
                <el-form-item label="是否需要税费" prop="taxesRequired">
                  <el-select
                    v-model="formData.taxesRequired"
                    size="small"
                    placeholder="是否需要税费"
                    style="width: 260px"
                    :disabled="isDisabled"
                    clearable
                  >
                    <el-option key="0" label="否" :value="false"></el-option>
                    <el-option key="1" label="是" :value="true"></el-option>
                  </el-select>
                </el-form-item>
                <el-form-item label="合作方式" prop="cooperationType">
                  <el-select
                    v-model="formData.cooperationType"
                    size="small"
                    placeholder="请选择业合作方式"
                    style="width: 260px"
                    clearable
                    :disabled="isDisabled"
                    filterable
                  >
                    <el-option
                      v-for="item in collaborationModeOptions"
                      :key="item.dictValue"
                      :label="item.dictLabel"
                      :value="item.dictValue"
                    />
                  </el-select>
                </el-form-item>
              </div>
            </el-col>
            <el-col :span="24">
              <el-form-item label="其他描述" prop="otherDes">
                <el-input
                  type="textarea"
                  clearable
                  class="edpwidth"
                  :autosize="{ minRows: 3, maxRows: 8 }"
                  placeholder="请输入其他描述"
                  v-model="formData.otherDes"
                  :maxlength="1000"
                  show-word-limit
                  :readonly="isDisabled"
                >
                </el-input>
              </el-form-item>
            </el-col>
          </el-row>
        </div>
        <div ref="QuotationInfo">
          <div class="section-title">报价信息</div>
          <el-row>
            <el-col :span="24">
              <el-form-item label="Location" prop="location">
                <el-select
                  v-model="formData.location"
                  clearable
                  placeholder="请选择"
                  size="small"
                  class="edpwidth"
                  :disabled="isDisabled"
                  @change="handleChangeLocation"
                >
                  <el-option
                    v-for="item in locationOptions"
                    :key="item.dictValue"
                    :label="item.dictLabel"
                    :value="item.dictValue"
                  >
                  </el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="款式代号" prop="styleCode">
                <div style="display: flex; width: 80%">
                  <span style="min-width: 12%;margin-right: 5px;">{{ formData.cusCode }}</span>
                  <el-input
                    v-model="formData.styleCode"
                    size="small"
                    placeholder="请输入款式代号"
                    clearable
                    :readonly="isDisabled"
                    style="flex: 1"
                  ></el-input>
                  <span
                    class="fitem-span"
                    v-if="formData.latsStyleCode"
                    style="color: #f56c6c"
                    >已存在{{ formData.latsStyleCode }}</span
                  >
                </div>
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="采购链接" prop="productUrl1688">
                <el-input
                  v-model="formData.productUrl1688"
                  size="small"
                  placeholder="请输入1688链接"
                  clearable
                  :readonly="isDisabled"
                  class="edpwidth"
                >
                  <!-- <template slot="append">解析</template> -->
                  <el-button
                    slot="append"
                    type="primary"
                    v-if="!isDisabled"
                    @click="analyze1688(formData.productUrl1688)"
                    >解析</el-button
                  >
                </el-input>
                <p
                  class="fitem-span pd0-mg0"
                  style="color: #f56c6c"
                  v-if="errorInfo.cgError"
                >
                  {{ errorInfo.cgError }}
                </p>
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="英文标题" prop="subjectTrans">
                <el-input
                  v-model="formData.subjectTrans"
                  size="small"
                  placeholder="请输入英文标题"
                  clearable
                  class="edpwidth"
                  :readonly="isDisabled"
                >
                </el-input>
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="中文标题" prop="subject">
                <el-input
                  v-model="formData.subject"
                  size="small"
                  placeholder="请输入中文标题"
                  clearable
                  class="edpwidth"
                  :readonly="isDisabled"
                >
                </el-input>
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="产品图片" prop="images">
                <imgUpload
                  v-model="formData.images"
                  isSetFirst
                  :limit="10"
                  :disabled="isDisabled"
                  @change="handleImgChange($event, 'images')"
                ></imgUpload>
                <el-button type="text" @click="uploadByURL('images')" v-if="!isDisabled && formData.images.length < 10"
                  >使用URL地址上传</el-button
                >
                <span class="imgtipbox" v-if="!isDisabled"
                  >您最多可以上传 10 张图片，格式为 JPG、JPEG、PNG、HELF</span
                >
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="尺码表" prop="sizeImgUrls">
                <imgUpload2
                  v-model="formData.sizeImgUrls"
                  isSetFirst
                  :limit="5"
                  :disabled="isDisabled"
                  @change="handleImgChange($event, 'sizeImgUrls')"
                ></imgUpload2>
                <el-button type="text" @click="uploadByURL('sizeImgUrls')" v-if="!isDisabled && formData.sizeImgUrls.length < 5"
                  >使用URL地址上传</el-button
                >
                <span class="imgtipbox" v-if="!isDisabled"
                  >您最多可以上传 5 张图片，格式为 JPG、JPEG、PNG、HELF</span
                >
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="多属性" prop="multiAttr">
                <el-input
                  v-model="formData.multiAttr"
                  size="small"
                  placeholder="请输入多属性"
                  clearable
                  class="edpwidth"
                  :readonly="isDisabled"
                >
                </el-input>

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
                    class="mglf8"
                    type="text"
                    slot="reference"
                    >查看详细属性</el-button
                  >
                </el-popover>
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <div class="colbox-item">
                <el-form-item label="尺寸(cm)" prop="length">
                  <el-input
                    v-model="formData.length"
                    size="small"
                    type="number"
                    placeholder="长"
                    clearable
                    title=""
                    :readonly="isDisabled"
                  />
                </el-form-item>
                <el-form-item prop="width">
                  <el-input
                    v-model="formData.width"
                    size="small"
                    type="number"
                    placeholder="宽"
                    clearable
                    title=""
                    :readonly="isDisabled"
                  />
                </el-form-item>
                <el-form-item prop="height">
                  <el-input
                    v-model="formData.height"
                    type="number"
                    size="small"
                    placeholder="高"
                    clearable
                    title=""
                    :readonly="isDisabled"
                  />
                </el-form-item>
              </div>
            </el-col>

<!--            <el-col :span="24">-->
<!--              <el-form-item label="产品属性" prop="productAttr">-->
<!--                <el-checkbox-group v-model="formData.productAttr" :disabled="isDisabled">-->
<!--                  <el-checkbox-->
<!--                    v-for="(item, index) in productAttriOptions"-->
<!--                    :key="index"-->
<!--                    :label="item.dictValue"-->
<!--                    >{{ item.dictLabel }}</el-checkbox-->
<!--                  >-->
<!--                </el-checkbox-group>-->
<!--              </el-form-item>-->
<!--            </el-col>-->
<!--            <el-col :span="24">-->
<!--              <el-form-item label="打包方式" prop="packingMethod">-->
<!--                <el-select-->
<!--                  v-model="formData.packingMethod"-->
<!--                  size="small"-->
<!--                  placeholder="请选择业打包方式"-->
<!--                  class="edpwidth"-->
<!--                  clearable-->
<!--                  filterable-->
<!--                  :disabled="isDisabled"-->
<!--                >-->
<!--                  <el-option-->
<!--                    v-for="item in packingMethodOptions"-->
<!--                    :key="item.dictValue"-->
<!--                    :label="item.dictLabel"-->
<!--                    :value="item.dictValue"-->
<!--                  />-->
<!--                </el-select>-->
<!--              </el-form-item>-->
<!--            </el-col>-->
            <el-col :span="24">
              <div class="colbox-item">
                <el-form-item label="数量" prop="quantitys">
                  <el-select
                    v-model="formData.quantitys"
                    placeholder="请选择数量"
                    size="small"
                    multiple
                    clearable
                    allow-create
                    filterable
                    :disabled="isDisabled"
                    style="width: 260px"
                    @change="quantityChange"
                  >
                    <el-option
                      v-for="item in quantityOptions"
                      :key="item.dictValue"
                      :label="item.dictLabel"
                      :value="item.dictValue"
                    />
                  </el-select>
                </el-form-item>
                <el-form-item label="单位" prop="quantityUnit">
                  <el-select
                    v-model="formData.quantityUnit"
                    size="small"
                    placeholder="请选择单位"
                    clearable
                    filterable
                    :disabled="isDisabled"
                    style="width: 260px"
                  >
                    <el-option
                      v-for="item in unitOptions"
                      :key="item.dictValue"
                      :label="item.dictLabel"
                      :value="item.dictValue"
                    />
                  </el-select>
                </el-form-item>
              </div>
            </el-col>
            <el-col :span="24">
              <el-form-item label="重量(Kg)" prop="packageWeight">
                <el-input
                  v-model="formData.packageWeight"
                  size="small"
                  type="number"
                  placeholder="请输入重量"
                  clearable
                  title=""
                  class="width80"
                  :readonly="isDisabled"
                  @blur="handleGetFinalFee(formData.packageWeight, 'packageFinalWeight')"
                />
                <span class="mglf8"
                  >附加重：{{ formData.packageFinalWeight }}</span
                >
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="抛重(Kg)" prop="volumeWeight">
                <el-input
                  v-model="formData.volumeWeight"
                  size="small"
                  type="number"
                  placeholder="请输入抛重"
                  clearable
                  class="width80"
                  title=""
                  :readonly="isDisabled"
                  @blur="handleGetFinalFee(formData.volumeWeight, 'volumeFinalWeight')"
                />
                <span class="mglf8"
                  >附加重：{{ formData.volumeFinalWeight }}</span
                >
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <div class="colbox-item">
                <el-form-item label="币种" prop="currency">
                  <el-select
                    v-model="formData.currency"
                    size="small"
                    placeholder="请选择币种"
                    clearable
                    filterable
                    :disabled="isDisabled"
                    style="width: 260px"
                    @change="currencyChange"
                  >
                    <el-option
                      v-for="item in currenOptions"
                      :value="item"
                      :label="item"
                      :key="item"
                    />
                  </el-select>
                </el-form-item>
                <el-form-item label="采购价" prop="productPrice">
                  <el-input
                    v-model="formData.productPrice"
                    size="small"
                    type="number"
                    placeholder="请输入采购价"
                    clearable
                    title=""
                    :readonly="isDisabled"
                    style="width: 260px"
                    @change="calcChange($event, 'productPrice')"
                  >
                    <template slot="append">RMB</template>
                  </el-input>
                </el-form-item>
              </div>
            </el-col>
            <el-col :span="24">
<!--              <div class="colbox-item"  style="width: 260px">-->
                <el-form-item label="国内运费" prop="domesticShippingCosts">
                  <el-input
                    v-model="formData.domesticShippingCosts"
                    type="number"
                    size="small"
                    placeholder="请输入国内运费"
                    clearable
                    title=""
                    :readonly="isDisabled"
                    class="edpwidth"
                    @change="calcChange($event, 'domesticShippingCosts')"
                  >
                    <template slot="append">RMB</template>
                  </el-input>
                  <span style="margin-left: 10px;">起批数量：{{ formData.minOrderQuantity || 1 }}</span>
                </el-form-item>
<!--              </div>-->
            </el-col>
            <el-col :span="24">
              <el-form-item label="产品利润率" prop="productFeeProfitRate">
                <el-input
                  v-model="formData.productFeeProfitRate"
                  size="small"
                  type="number"
                  placeholder="请输入国内运费"
                  clearable
                  title=""
                  class="edpwidth"
                  :readonly="isDisabled"
                  @change="calcChange($event, 'productFeeProfitRate')"
                >
                  <template slot="append">%</template>
                </el-input>
                <!-- <span class="imgtipbox"
                  >（1688最高价格+国内价格）/汇率*（1+产品利润率）</span
                > -->
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="产品费" class="cpbox-flex-grid">
                <template #label>
                  <span>产品费</span>
                  <el-tooltip
                    content="产品费=（采购价+国内运费）/汇率*（1+产品利润率）"
                    placement="top"
                  >
                    <i
                      class="el-icon-question"
                      style="margin-left: 5px; cursor: pointer"
                    ></i>
                  </el-tooltip>
                </template>
                <el-row :gutter="2">
                  <el-col
                    :span="8"
                    v-for="(item, index) in formData.productFees"
                    :key="index"
                  >
                    <el-input
                      v-model="item.cost"
                      size="small"
                      type="number"
                      title=""
                      style="width: 100%"
                      clearable
                      :readonly="isDisabled"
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
                  </el-col>
                </el-row>
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="打包费" class="cpbox-flex-grid">
                <el-input
                  v-model="formData.packingFee"
                  size="small"
                  type="number"
                  placeholder="请输入打包费"
                  clearable
                  title=""
                  class="edpwidth"
                  :readonly="isDisabled"
                >
                </el-input>
              </el-form-item>
            </el-col>
            <!-- 定制费 -->
            <el-col :span="24">
              <el-form-item label="定制费" class="cpbox-flex-grid">
                <el-input
                  v-model="formData.customizeFee"
                  size="small"
                  type="number"
                  placeholder="请输入定制费"
                  clearable
                  title=""
                  class="edpwidth"
                  :readonly="isDisabled"
                >
                </el-input>
              </el-form-item>
            </el-col>
            <!--操作费-->
            <el-col :span="24" v-if="formData.location !== 'CN'">
              <el-form-item label="操作费" prop="operateCost">
                <el-input
                  v-model="formData.operateCost"
                  type="number"
                  size="small"
                  title=""
                  placeholder="请输入操作费"
                  clearable
                  class="edpwidth"
                  :readonly="isDisabled"
                >
                </el-input>
              </el-form-item>
            </el-col>
            <!--续件费-->
            <el-col :span="24" v-if="formData.location !== 'CN'">
              <el-form-item label="续件费" class="cpbox-flex-grid">
                <el-row :gutter="2">
                  <el-col
                    :span="8"
                    v-for="(item, index) in formData.stepCosts"
                    :key="index"
                  >
                    <el-input
                      v-model="item.cost"
                      size="small"
                      type="number"
                      placeholder="请输入续件费"
                      clearable
                      title=""
                      :readonly="isDisabled"
                      style="width: 100%"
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
            <el-col :span="24">
              <el-form-item label="运费利润率" prop="shippingFeeProfitRate">
                <el-input
                  v-model="formData.shippingFeeProfitRate"
                  size="small"
                  type="number"
                  placeholder="请输入运费利润率"
                  clearable
                  title=""
                  class="edpwidth"
                  :readonly="isDisabled"
                  @blur="handleBlurByshprate"
                >
                  <template slot="append">%</template>
                </el-input>
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="国家" prop="countryCode">
                <el-select
                  v-model="formData.countryCode"
                  size="small"
                  placeholder="请选择国家"
                  class="edpwidth"
                  clearable
                  filterable
                  multiple
                  reserve-keyword
                  :filter-method="countryDataFilter"
                  @change="handleCallByCountry"
                  :disabled="isDisabled"
                >
                  <el-option
                    v-for="item in cuntryOptions"
                    :key="item.countryCode"
                    :label="item.countryCode"
                    :value="item.countryCode"
                  >
                    <span
                      style="float: right; color: #8492a6; font-size: 13px"
                      >{{ item.countryNameCN }}</span
                    >
                    <span style="float: left">{{ item.countryCode }}</span>
                  </el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="运费" class="formcontbox">
                <el-table
                  :data="formData.bjyf"
                  ref="yfTableRef"
                  class="tftable-box"
                  :header-cell-style="setHeadCellStyle"
                  :row-class-name="rowClassName"
                >
                  <el-table-column prop="countryCode" label="国家" width="80">
                    <template slot-scope="scope">
                      <span>{{ scope.row.countryCode }}</span>
                      <!--- 支持分区 -->
                      <span
                        v-if="
                          ['AU', 'CA', 'US', 'AR'].includes(
                            scope.row.countryCode
                          )
                        "
                      >
                        <i
                          class="el-icon-share icons"
                          v-if="!isDisabled"
                          style="font-size: 16px"
                          @click="
                            handleCountryPartition(scope.row, scope.$index)
                          "
                        ></i>
                      </span>
                    </template>
                  </el-table-column>
                  <el-table-column
                    prop="shippingChannel"
                    label="发货方式"
                    width="260"
                  >
                    <template slot-scope="scope">
                      <div class="display-flex fhbox-1">
                        <el-select
                          v-model="scope.row.shippingChannel"
                          placeholder="请选择发货方式"
                          clearable
                          filterable
                          size="small"
                          :disabled="isDisabled"
                          @change="handleShippCel($event, scope.row)"
                        >
                          <el-option
                            v-for="item in shipMethodOptions"
                            :key="item.smCode"
                            :label="'(' + item.smCode + ')' + item.smNameCn"
                            :value="item.smCode"
                          />
                        </el-select>
                        <el-popover
                          v-if="!isDisabled"
                          placement="top-start"
                          width="500"
                          trigger="click"
                          :ref="`popRef${scope.row.countryCode}`"
                          @show="handleShowPopover(scope.row)"
                        >
                          <template #default>
                            <channelSelector
                              :dataList="scope.row.otherListByCountry"
                              :valueInfo="scope.row.shippingChannel"
                              @changeSelectorConfirm="
                                changeSelectorConfirm($event, scope.row,  scope.$index)
                              "
                            ></channelSelector>
                          </template>
                          <i class="el-icon-truck icons" slot="reference"></i>
                        </el-popover>
                      </div>
                    </template>
                  </el-table-column>
                  <el-table-column
                    prop="shippingTimeliness"
                    label="时效"
                    width="120"
                  >
                  </el-table-column>

                  <template v-for="(batch, batchIdx) in formData.quantitys">
                    <el-table-column
                      :key="batch"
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
                        width="80"
                      >
                        <template slot-scope="scope">
                          <editableCell
                            class="tabcellbox"
                            :inputValue="scope.row.batches[batchIdx].declaredPrice + ''"
                            @hdBlur="handleTbRowsBlur($event, scope.row, batchIdx, 'declaredPrice')"
                          ></editableCell>
                        </template>
                      </el-table-column>
                      <el-table-column
                        :prop="'batches[' + batchIdx + '].tax'"
                        label="税费"
                        width="80"
                      >
                        <template slot-scope="scope">
                          <editableCell
                            class="tabcellbox"
                            :inputValue="scope.row.batches[batchIdx].tax + ''"
                            @hdBlur="handleTbRowsBlur($event, scope.row, batchIdx, 'tax')"
                          ></editableCell>
                        </template>
                      </el-table-column>
                      <el-table-column
                        :prop="'batches[' + batchIdx + '].shippingFee'"
                        label="运费"
                        width="80"
                      >
                        <template slot-scope="scope">
                          <editableCell
                            class="tabcellbox"
                            :inputValue="scope.row.batches[batchIdx].shippingFee + ''"
                            @hdBlur="handleTbRowsBlur($event, scope.row, batchIdx, 'shippingFee')"
                          ></editableCell>
                        </template>
                      </el-table-column>
                      <el-table-column
                        :prop="'batches[' + batchIdx + '].totalFee'"
                        label="总费用"
                        width="80"
                      />
                    </el-table-column>
                  </template>

                  <el-table-column
                    v-if="!isDisabled"
                    :fixed="formData.quantitys.length > 1 ? 'right' : false"
                    label="操作"
                    prop="settab"
                    width="55"
                  >
                    <template slot-scope="scope">
                      <el-button
                        type="text"
                        size="small"
                        @click="handleDelTableRow(scope.row, scope.$index)"
                        >删除</el-button
                      >
                    </template>
                  </el-table-column>
                </el-table>
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="报价备注">
                <el-input
                  v-model="formData.note"
                  type="textarea"
                  :rows="5"
                  class="edpwidth"
                  placeholder="请输入报价备注"
                  :readonly="isDisabled"
                  clearable
                ></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="内部备注">
                <el-input
                  v-model="formData.internalNote"
                  type="textarea"
                  :rows="5"
                  class="edpwidth"
                  placeholder="请输入内部备注"
                  :readonly="isDisabled"
                  clearable
                ></el-input>
              </el-form-item>
            </el-col>
          </el-row>
        </div>
      </el-form>
    </div>

    <div class="footer">
      <el-button type="default" @click="back">返回列表</el-button>
      <el-button type="primary" v-if="!isDisabled" @click="save">保存</el-button>
    </div>

    <el-dialog
      :visible.sync="modelImgInfo.show"
      title="使用URL地址上传"
      width="500"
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
          ></el-input>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="handleCloseModeImg">取 消</el-button>
        <el-button type="primary" @click="handleSaveModeImg">确 定</el-button>
      </span>
    </el-dialog>
  </div>
</template>
<script>
import editableCell from "@/components/PageComponents/editableCell.vue";
import imgUpload from "@/components/ImgUpload/indexByCud.vue";
import imgUpload2 from "@/components/ImgUpload/index.vue";
import { listCountry,getCalcAllByCountry , getCountryPartition } from "@/api/product/country";
import {
  getCustomerByCodeApi,
  getExchangeRateApi,
  getStepCostApi
} from "@/api/productLib/quotation";
import { listMerchantApi, listShippingMethodApi } from "@/api/pub/pubApi";
import {
  getDetailInfoById,
  analysisUrl,
  addOrUpdate,
  getFinallCecal,
  getDeclareAmountApi,
  getCalcAllByShipMethods,
  getCalcWithCountryQty,
} from "@/api/productLib/quotation.js";
import { listDistinctCode } from "@/api/system/customer";
import channelSelector from "@/views/productsLib/quotation/components/ChannelSelector.vue";
export default {
  name: "CudQuotation",
  props:{
    visibleShow:{
      type: Boolean,
      default: false
    },
    detailObj:{
      type: Object,
      default: ()=> {
        return null
      }
    }
  },
  components: { imgUpload, channelSelector, imgUpload2, editableCell },
  data() {
    return {
      loadings: false,
      cusOptions: [], // 客户列表Option
      modelImgInfo: {
        show: false,
        form: {
          imgurl: "",
          imgType: "images" // 图片url来源是产品图片还是尺码表
        }
      },
      components: [
        {
          compName: "ProductBaseInfo",
          key: "basic",
          name: "基础信息",
          anchorPoint: true
        },
        {
          compName: "QuotationInfo",
          key: "quota",
          name: "报价信息",
          anchorPoint: true
        }
      ],
      currentPoint: "ProductBaseInfo",
      formData: {
        quotationNo: "",
        cusCode: "",
        busUserId: "",
        productUrlPlate: "", // 平台链接
        acceptSimilarProducts: false,
        plateSku: "",
        targetPrice: "",
        dailyverageOrders: "",
        taxesRequired: true,
        cooperationType: "",
        otherDes: "", // 其他描述

        location: "CN", //Location
        styleCode: "", // 款式代号
        productUrl1688: "", // 1688链接
        subjectTrans: "", // 中文标题
        subject: "", // 英文标题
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
        productPrice: "", // 报价采购价
        domesticShippingCosts: "2", // 国内运费
        minOrderQuantity: "", // 起批量
        productFeeProfitRate: "15", // 产品利润率
        productFees: [
          {qus: 1, cost: ''}
        ], // 报价产品费
        packingFee: "", // 报价打包费
        customizeFee: 0, // 报价定制费
        operateCost: "", // 报价操作费
        stepCosts: [
          {qus: 1, cost: ''}
        ], // 报价续件费
        shippingFeeProfitRate: "15", // 运费利润
        countryCode: [], // 报价国家
        bjyf: [], // 报价运费
        note: "", //报价备注
        internalNote: "", //采购备注
        exchangeRate: "", // 汇率
        exchangeRMBRate:'', // 人民币汇率
      },
      formDataCopy: {
        quotationNo: "",
        cusCode: "",
        busUserId: "",
        productUrlPlate: "", // 平台链接
        acceptSimilarProducts: false,
        plateSku: "",
        targetPrice: "",
        dailyverageOrders: "",
        taxesRequired: true,
        cooperationType: "",
        otherDes: "", // 其他描述

        location: "CN", //Location
        styleCode: "", // 款式代号
        productUrl1688: "", // 1688链接
        subjectTrans: "", // 中文标题
        subject: "", // 英文标题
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
        productPrice: "", // 报价采购价
        domesticShippingCosts: "2", // 国内运费
        minOrderQuantity: "", // 起批量
        productFeeProfitRate: "15", // 产品利润率
        productFees: [
          {qus: 1, cost: ''}
        ], // 报价产品费
        packingFee: "", // 报价打包费
        customizeFee: 0, // 报价定制费
        operateCost: "", // 报价操作费
        stepCosts: [
          {qus: 1, cost: ''}
        ], // 报价续件费
        shippingFeeProfitRate: "15", // 运费利润
        countryCode: [], // 报价国家
        bjyf: [], // 报价运费
        note: "", //报价备注
        internalNote: "", //采购备注
        exchangeRate: "", // 汇率
        exchangeRMBRate:'', // 人民币汇率
      },
      rules: {
        cusCode:[
          { required: true, message: "请选择客户", trigger: "change" }
        ]
      },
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
      unitOptions: [], // 单位option
      currenOptions: [], // 币种option
      cuntryOptions: [], // 国家option
      countryList: [], // 国家option 检索用
      isEdit: false,
      costListByCountryWeight: null, // 按国家重量批量试算运费
      shipMethodOptions: [], // 发货方式list
      filled: "", // 客户是否已成交
      errorInfo: {
        cgError: ""
      },
      deClassInfoObj: {
        productMultiColumnHeadDTO: [], // 表头信息
        rows: [] // 表格数据
      }, // 详细属性表格
      pageType: "add", // 页面类型
    };
  },
  watch:{
    visibleShow:{
      handler(newInfo){
        if(newInfo){
          this.$nextTick(()=>{
            let doms = document.getElementsByClassName('el-drawer__body');
            doms[0].scrollTo(0, 0);
            window.addEventListener('scroll', this.handleScroll, true);
            this.pageType = this.detailObj.type;
            if(this.pageType === 'add'){
              this.formData = Object.assign({}, this.formDataCopy);
              this.$nextTick(()=>{
                this.$refs.ruleForm && this.$refs.ruleForm.resetFields();
                this.formData.bjyf = [];
              })
            }
            if (this.detailObj.id) {
              this.isEdit = true;
              this.getDetailById();
            } else {
              this.isEdit = false;
            }
            this.getBusinesOptions();
            this.getMerchantOptions();
            this.getDictData();
            this.getShipMethodOptions();
          })
        }
      },
      immediate:true
    }
  },
  computed: {
    isDisabled(){
      let isEixt = false;
      const pageType = this.detailObj.type
      if(pageType === 'detail'){
        isEixt = true;
      }
      return isEixt;
    },
  },
  methods: {
    // 根据ID获取详情
    getDetailById() {
      const urlParams = this.detailObj;
      if (urlParams === null || urlParams.id === null) {
        this.$message.warning("请通过报价单ID进行查询");
        return;
      }
      this.loadings = true;
      getDetailInfoById({ id: urlParams.id }).then(res => {
        this.loadings = false;
        if (res.data) {
          // 处理运费表格 quotationShippingFeesCommandList
          this.formData.bjyf = [];
          this.formData.bjyf = this.setQuotationSpFeeToNew(
            res.data.quotationShippingFeesCommandList
          );
          Object.assign(this.formData, res.data);
          this.changeCusCode(this.formData.cusCode, true); // 获取汇率
          this.analyze1688ByDetail(res.data.productUrl1688); // 获取产品属性
          this.handleCallByCountry(this.formData.countryCode, true); // 获取运费模板运费
        }
      });
    },
    handleScroll() {
      // 你的锚点列表
      const anchorList = this.components.filter(item => item.anchorPoint);
      let scrollTop = window.pageYOffset || document.documentElement.scrollTop || document.body.scrollTop;
      let current = anchorList[0].compName;
      for (let i = 0; i < anchorList.length; i++) {
        const refName = anchorList[i].compName;
        const el = this.$refs[refName];
        if (el) {
          // 兼容 ref 可能是数组
          const dom = Array.isArray(el) ? el[0] : el;
          const offsetTop = dom.getBoundingClientRect().top + window.pageYOffset;
          if (scrollTop + 100 >= offsetTop) { // 100为偏移量，可根据实际调整
            current = refName;
          }
        }
      }
      this.currentPoint = current;
    },
    jumpAnchorPoint(refName) {
      let domParant = document.getElementsByClassName('el-drawer__body')[0];
      const el = this.$refs[refName];
      if (el) {
        const dom = Array.isArray(el) ? el[0] : el;
        domParant.scrollTo({
          top: dom.getBoundingClientRect().top + window.pageYOffset - 80, // 80为顶部偏移量
          behavior: 'smooth'
        });
        this.currentPoint = refName;
      }
    },
    back() {
      this.$emit('closeDialog', false);
    },
    save() {

      const listYf = this.setQuotationSpFeeToOld(this.formData.bjyf);
      this.formData.quotationShippingFeesCommandList = listYf;
      this.loadings = true;
      if(this.formData.location === 'CN'){
        this.formData.operateCost = '';
        this.formData.stepCosts = [{qus: 1, cost: ''}];
      }
      this.$refs['ruleForm'].validate((valid) => {
        if (valid) {
          addOrUpdate(this.formData).then(res => {
            this.loadings = false;
            this.$message.success(
              this.pageType === "add" ? "新增成功" : "修改成功"
            );
            this.back();
          });
        } else {
          this.loadings = false;
          return false;
        }
      });

    },
    // 通过URL地址上传
    uploadByURL(type) {
      this.modelImgInfo.show = true;
      this.modelImgInfo.form.imgType = type;
    },
    handleCloseModeImg() {
      this.modelImgInfo.form.imgurl = "";
      this.modelImgInfo.show = false;
    },
    handleSaveModeImg() {
      if (!this.modelImgInfo.form.imgurl) {
        this.$message.error("请输入图片地址");
        return;
      }
      switch (this.modelImgInfo.form.imgType) {
        case "images": // 产品图片
          this.formData.images.push(this.modelImgInfo.form.imgurl);
          break;
        case "sizeImgUrls":
          this.formData.sizeImgUrls.push(this.modelImgInfo.form.imgurl);
          break;
        default:
          return;
      }
      this.handleCloseModeImg();
    },

    setHeadCellStyle({ row, column, rowIndex, columnIndex }) {
      return {
        padding: "0"
      };
    },
    //国家编码和中文筛选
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
    // 国家change事件 批量试算运费
    // isDetail true 只进行pover弹框赋值
    handleCallByCountry(val, isDetail) {
      if(val.length === 0){
        return;
      }
      // 如果重量入参不存在时，禁止调用；实重和抛重进行比较，取最大值
      if (
        !this.formData.packageFinalWeight ||
        !this.formData.volumeFinalWeight
      ) {
        !isDetail && this.$message.warning("请获取附加重量信息");
        return;
      }
      let maxNumbers = Math.max(
        Number(this.formData.packageFinalWeight),
        Number(this.formData.volumeFinalWeight)
      );
      getCalcAllByCountry({
        countryCode: val,
        weight: maxNumbers,
        location: this.formData.location,
      })
        .then(res => {
          this.costListByCountryWeight = res.data;
          // 运费重计算
          !isDetail && this.handleCalcShippingFee();
          if(isDetail){
            this.handleCalcShippingFee();
          }
        })
        .catch(err => {
          this.costListByCountryWeight = null;
        });
      !isDetail && this.creatTableRows(val);
    },
    //运费发货方式 pover 隐藏方法
    changeSelectorConfirm(item, rows, index) {
      if (item.type === "confirm") {
        rows.shippingChannel = item.value.smCode;
        this.calcFeeByItemRow(rows, item.value);
        this.handleShippCel(item.value.smCode, rows)
      }
      this.simulateDocumentClick();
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
    // 运费表格行计算费用
    calcFeeByItemRow(row, itemObj) {
      row.batches.forEach((obj)=>{
        obj.shippingFeeYb = Number(itemObj.fee || 0).myToFixed(2);

      })
    },
    // 运费table插入行
    creatTableRows(rows) {
      if (rows.length === 0) {
        this.formData.bjyf = [];
        return;
      }
      let batchMap = {};
      let contyList = [];
      // 数组删除多余项
        this.formData.bjyf.forEach((item, index)=>{
          if(!this.partialIncludes(rows, item.countryCode)){
            this.formData.bjyf.splice(index, 1);
          }
        })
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
             shippingTimeliness: "3-12 workdays",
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
                 shippingTimeliness: "3-12 workdays"
               }
             )
           }
           this.formData.bjyf.push(obj);
        }
      })

      // 获取申报价格
      this.getDeclaredPriceByTable()

    },
    // 指定国家表格行分区插入
    handleCountryPartition(row, rowIndex) {
      const partitionList = {};
      const countryData = getCountryPartition(); // { AU: ['AU1', "AU2"], US: ['US1', "US2"] }
      for (let i in countryData){
        const items = countryData[i];
        if (i === row.countryCode) {
          items.forEach((os=>{
            partitionList[os] = {
              batches: [],
              countryCode: os,
              shippingChannel: "",
              shippingTimeliness: "3-12 workdays",
            };
            for (let j = 0; j < this.formData.quantitys.length; j++) {
              const parantItems = row.batches.find(e=> {
                return e.quantity === this.formData.quantitys[j]
              } )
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
                  shippingTimeliness: "3-12 workdays"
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
    },

    // 推荐运费模板pover 打开时用
    handleShowPopover(row) {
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
    // 运费表格列删除
    handleDelTableRow(row, rowIndex) {
      this.formData.bjyf.splice(rowIndex, 1);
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
          this.formData['volumeFinalWeight'] = res.data || 0;
        })
      }
      this.handleCallByCountry(this.formData.countryCode, true);
      this.handleCalcShippingFee(this.formData.countryCode, 'refrash');

      // if (val === "CN") {
      //   this.formData.operateCost = "";
      //   // 国内默认初始化
      //   this.formData.stepCosts = [
      //     {qus: 1, cost: ''}
      //   ];
      //   return
      // } else {
      //   this.calcStepCost();
      // }
    },
    rowClassName({ row }) {
      return row.isTitle ? "table-title-row" : "";
    },
    // 依据客户代码获取客户币种，获取是否成交与否，该客户的最大的款式代号，客户的操作费 isDetail = true 详情时只获取部分数据
    // 获取业务开发人员list
    getBusinesOptions(){
      getCustomerByCodeApi({ cusCode: '' }).then(res=>{
        this.businessOptions = res.data.businessMans;
      })
    },
    changeCusCode(cusCodes, isDetail) {
      if (cusCodes) {
        getCustomerByCodeApi({ cusCode: cusCodes }).then(res => {
          !isDetail && (this.formData.busUserId = "");
          // this.businessOptions = res.data.businessMans;
          // 修改后默认自动填充第一个
          this.filled = res.data.filled; // 已成交未成交
          if(res.data.businessMans.length > 0 && res.data.filled){
            !isDetail && (this.formData.busUserId = res.data.businessMans[0].userId);
          }else {
            !isDetail && (this.formData.busUserId = '');
          }

          this.formData.currency = res.data.currency; // 客户默认币种
          this.formData.exchangeRate = res.data.exchangeRate; // 客户初始汇率
          this.formData.exchangeRMBRate = res.data.exchangeRMBRate; // RMB 对其他币种汇率
          // if(this.formData.location !== 'CN'){
          !isDetail && (this.formData.operateCost = res.data.foreignOpFee); // 客户操作费
          // }
          !isDetail && (this.formData.latsStyleCode = res.data.latsStyleCode); // 款式代号
          // 款式最大代号相关计算
          if(!isDetail){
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
            // 运费表格申报加
            !isDetail && this.getDeclaredPriceByTable();
          }
          isDetail && this.calcProductFee(); //详情获取对应汇率后再执行重算
        });

      }
    },
    // 清空客户，清空成交状态
    clearCusCode() {
      this.filled = "";
      this.formData.busUserId = '';
    },
    // 获取商户列表和币种列表
    getMerchantOptions() {
      listMerchantApi().then(res => {
        this.cusOptions = res.data;
      });
      listDistinctCode().then(res => {
        this.currenOptions = res.data;
      });
    },
    // 获取发货渠道列表
    getShipMethodOptions() {
      listShippingMethodApi().then(res => {
        this.shipMethodOptions = res.data;
      });
    },
    // 字典数据
    getDictData() {
      this.getDicts("collaboration_mode").then(res => {
        this.collaborationModeOptions = res.data || [];
      });
      this.getDicts("location_type").then(res => {
        this.locationOptions = res.data || [];
      });
      this.getDicts("product_attribute").then(res => {
        this.productAttriOptions = res.data || [];
      });
      this.getDicts("packing_method").then(res => {
        this.packingMethodOptions = res.data || [];
      });
      this.getDicts("product_unit").then(res => {
        this.unitOptions = res.data || [];
      });
      // 获取国家
      listCountry().then(res => {
        this.cuntryOptions = res.data;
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
      analysisUrl({ url: data })
        .then(res => {
          this.loadings = false;
          if(!res.data){
            this.errorInfo.cgError = ('采购链接解析失败')
            return
          }
          res.data.packageWeight = res.data.weight || 0;
          // 图片数组初始化
        if(res.data && res.data.images){
          res.data.images.forEach((e,i)=>{
            if(i === 0){
              res.data.images[i] =  {firest: true, url: e, name: e}
            }else {
              res.data.images[i] = {firest: false, url: e, name: e}
            }
          })
        }
          Object.assign(this.formData, res.data);
          this.deClassInfoObj = res.data.productMultiColumnDTO;
          this.calcProductFee()
        })
        .catch(err => {
          this.$message.error(err.message);
          this.errorInfo.cgError = err.message;
        });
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
    // 处理运费表格逻辑
    setQuotationSpFeeToNew(data) {
      const arrs = [];
      if (!data || data.length === 0) {
        return arrs;
      }
      let rowLen = data[0].quotationShippingFeeDTOList.length; // 获取表格行数
      for (let i = 0; i < rowLen; i++) {
        const newObj = {
          batches: [],
        };
        for(let j = 0; j < data.length; j++){
          const itms = data[j];
          itms.quotationShippingFeeDTOList[i].quantity = itms.quantity;
          newObj.countryCode = itms.quotationShippingFeeDTOList[i].countryCode;
          newObj.shippingChannel = itms.quotationShippingFeeDTOList[i].shippingChannel;
          newObj.shippingTimeliness = itms.quotationShippingFeeDTOList[i].shippingTimeliness;
          itms.quotationShippingFeeDTOList.forEach(eso => {
            eso.declaredPrice = eso.declaredPrice || 0;
            eso.tax = eso.tax || 0;
            eso.shippingFee = eso.shippingFee || 0;
            eso.totalFee = eso.totalFee || 0;
          })
          newObj.batches.push(itms.quotationShippingFeeDTOList[i]);
        }
        arrs.push(newObj);
      }
      return arrs;
    },
    // 逆向处理运费表格
    setQuotationSpFeeToOld(data) {
      if (!data || data.length === 0) {
        return;
      }
      const arrs = [];
      const dtaLen = data[0].batches.length;
      for (let i = 0; i < dtaLen; i++) {
        const newObj = {
          quantity: 1,
          quotationShippingFeeDTOList: []
        };
        for(let j = 0; j < data.length; j++){
          const itms = data[j];
         newObj.quantity = itms.batches[i].quantity;
         newObj.quotationShippingFeeDTOList.push(itms.batches[i]);
        }
        arrs.push(newObj);
      }
      return arrs;
    },
    // 切换币种获取新的汇率 isDetail true 只获取汇率
    async currencyChange(val, isDetail) {
      const params = {
        cusCode: this.formData.cusCode,
        currencyTarget: val
      };

      try {
        const res = await getExchangeRateApi(params);
        this.formData.exchangeRate = res.data.exchangeRate;
        this.formData.exchangeRMBRate = res.data.exchangeRMBRate;
        if (!isDetail) {
          // 产品费计算
          await this.calcProductFee();
          // 计算续件费
          await this.calcStepCost();
          // 运费表格申报加
          await this.getDeclaredPriceByTable();
          // 运费表格整体change（等待前面两个方法完成后再执行）
          this.handleCalcShippingFee();
        }
      } catch (error) {
        console.error('币种变更处理过程中出错:', error);
        this.$message.error('币种变更处理失败');
      }
    },
    // 计算产品费
    calcProductFee() {
      const {
        productPrice,
        domesticShippingCosts,
        exchangeRate,
        exchangeRMBRate,
        productFeeProfitRate,
        quantitys
      } = this.formData;
      if (!productPrice || !domesticShippingCosts || !productFeeProfitRate) {
        // this.$message.warning("请填写完整的计算条件");
        // this.formData.productFees[0]= 0;
        console.log('产品费计算字段缺失');
        return;
      }

      const baseFee =
        (((parseFloat(productPrice) + parseFloat(domesticShippingCosts)) /
          parseFloat(exchangeRMBRate)) *
        (1 + parseFloat(productFeeProfitRate) / 100)).toFixed(2);
         // baseFee 详情可能为NaN
        this.formData.productFees = this.formData.productFees.map(q => {
          return {
            qus: q.qus,
            cost: !isNaN(baseFee)?((baseFee * q.qus).myToFixed(2)): q.cost
          };
        });
    },
    // 修改采购价,运费，产品利润率，切换币种重新计算产品费
    calcChange(val, attr) {
      this.formData[attr] = val;
      this.calcProductFee();
    },
    // 切换数量
    async quantityChange(newQuantitys) {
      // 数量最少要有一个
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
            return {
              declaredPrice: 0,
              tax: 0,
              shippingFee: 0,
              totalFee: 0,
              quantity: q,
              countryCode: row.countryCode,
              shippingChannel: row.shippingChannel,
              shippingTimeliness: row.shippingTimeliness,
            };
          }
        });
      });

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

      // 续件费 必须location为海外仓时才可以操作
      if (this.formData.location === 'CN') {
        this.formData.stepCosts = [{ cost: 0, qus: 1 }];
      } else {
        this.calcStepCost();
      }

      try {
        // 产品费重新计算
        await this.calcProductFee();

        // 运费表格申报加
        await this.getDeclaredPriceByTable();

        // 运费重计算（等待前面两个方法完成后再执行）
        this.handleCalcShippingFee();
      } catch (error) {
        console.error('数量变更处理过程中出错:', error);
        this.$message.error('数量变更处理失败');
      }
    },
    // 计算续件费
    calcStepCost(){
      const params = {
        currency: this.formData.currency,
        cusCode: this.formData.cusCode,
        qtys: this.formData.quantitys
      }
      if(!this.formData.currency || !this.formData.cusCode || !this.formData.quantitys){
        return this.$message.warning('请检查币种,客户是否有选择');
      }
      getStepCostApi(params).then(res => {
        res.data.sort((a, b) => a.qty - b.qty);
        this.formData.stepCosts = res.data.map(item => ({
          cost: item.stepCost,
          qus: item.qty
        }));
      })
    },
    // 获取抛重最终重量
    async handleGetFinalFee(info, formItem) {
      if (info) {
        // 重量和抛重全部满足时，国家默认 英，美，澳，加
        if (this.formData.packageWeight && this.formData.countryCode.length === 0) {
          this.formData.countryCode = ['US', 'AU', 'CA', 'GB'];
        }
        // 计算最终附加重量
        try {
          const res = await getFinallCecal({
            location: this.formData.location,
            weight: info,
          });
          this.formData[formItem] = res.data || 0;
          // 先执行运费表格申报
          await this.getDeclaredPriceByTable();
          // 再执行刷新运费获取模板以及批量change计算运费
          const isFlg = this.formData.bjyf.length > 0;
          this.handleCallByCountry(this.formData.countryCode, isFlg);
        } catch (error) {
          console.error('处理最终费用时出错:', error);
        }
      }
    },
    // 产品图片
    handleImgChange(imgList, formItem){
      this.formData[formItem] = imgList;
    },
    // 获取运费表格的申报价格
    getDeclaredPriceByTable(){
      if(this.formData.bjyf.length === 0){
        return
      }
      // 参数必填校验，否则提示对应值
      if(!this.formData.currency || !this.formData.cusCode || !this.formData.packageWeight || !this.formData.quantitys || !this.formData.countryCode){
        console.log('申报价格更新失败: 缺少必填项');
        return ;
      }
      let params = {
        "countryCodes": this.formData.countryCode,
        "currency":this.formData.currency,
        "weight": this.formData.packageWeight,
        "volume": this.formData.volumeWeight,
        "qtys":this.formData.quantitys,
        "location": this.formData.location,
        "cusCode": this.formData.cusCode,
      };
      getDeclareAmountApi(params).then(res=>{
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
                         batch.tax = item.tax || 0;
                         // //运费 = 对应数量的商品的运费模板预估运费*（1+运费利润率 %）/汇率
                         // batch.shippingFee = ((batch.shippingFee * (1 + this.formData.shippingFeeProfitRate / 100)) / this.formData.exchangeRate).myToFixed(2);
                         // // 总费=对应数量的产品费+打包费+操作费+对应数量的续件费+税费+运费
                         // // 获取当前数量下的产品费， 续件费
                         //  const itemProductFeesObj = this.formData.productFees.find(item => item.qus === batch.quantity);
                         //  const itemStepCostsObj = this.formData.stepCosts.find(item => item.qus === batch.quantity);
                         //  const totalFinallNum = (itemProductFeesObj ? Number(itemProductFeesObj.cost) : 0) + Number(this.formData.packingFee || 0) + Number(this.formData.operateCost || 0) + (itemStepCostsObj ? Number(itemStepCostsObj.cost) : 0) + Number(batch.tax) + Number(batch.shippingFee);
                         // batch.totalFee = totalFinallNum.myToFixed(2);



                     }
                   })
                 })
               }
             }
           }
         }
       })
    },
    // 发货方式change
    handleShippCel(val, row){
      // 从运费模板中获取模板运费 还有tplID 计算数量下的运费/总费用
      if(this.costListByCountryWeight && val){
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
            batch.shipTplId = tplId;
            batch.shippingFeeExchangeRate = this.formData.exchangeRMBRate || 0; // 汇率
            batch.shippingFeeOriginal = (shippingFeeOriginal * 1).myToFixed(2);
            batch.shippingChannel = row.shippingChannel;
            batch.shippingFee = 0;
            // 总费=对应数量的产品费+打包费+操作费+对应数量的续件费+税费+运费+定制费
            // 获取当前数量下的产品费， 续件费
            // 操作费 海外仓时候再去添加 否则不添加
             const itemProductFeesObj = this.formData.productFees.find(item => item.qus === batch.quantity);
             const itemStepCostsObj = this.formData.stepCosts.find(item => item.qus === batch.quantity);
             const totalFinallNum = (itemProductFeesObj ? Number(itemProductFeesObj.cost) : 0) + Number(this.formData.packingFee || 0) + Number(this.formData.customizeFee || 0) + (this.formData.location !== 'CN'?Number(this.formData.operateCost || 0):0 ) + (itemStepCostsObj ? Number(itemStepCostsObj.cost) : 0) + Number(batch.tax) + Number(batch.shippingFee);
            batch.totalFee = totalFinallNum.myToFixed(2);
          })
          console.log('当前模板不可达');
          return;
        }

        if(!tplId || !this.formData.packageFinalWeight || !this.formData.quantitys || !this.formData.location || !this.formData.currency || !this.formData.volumeFinalWeight){
          this.$message.warning('获取数量预估运费失败.')
          return
        }
        let params = {
          countryCode: row.countryCode, // 国家
          currency: this.formData.currency, // 币种
          weight: this.formData.packageWeight, // 实际重量
          volume: this.formData.volumeWeight, // 抛重重量
          qtys: this.formData.quantitys, // 数量
          shipTplId: tplId, // 运费模板id
          location: this.formData.location, // 仓库
        }
        getCalcAllByShipMethods(params).then(res=> {
          const result = res.data;
          row.batches.forEach(batch=>{
            batch.shipTplId = tplId;
            batch.shippingFeeExchangeRate = result[batch.quantity].exchangeRate; // 汇率
            batch.shippingFeeOriginal = (shippingFeeOriginal * 1).myToFixed(2);
            batch.shippingChannel = row.shippingChannel;
            //运费 = 对应数量的商品的运费模板预估运费*（1 + 运费利润率 %）/ 汇率
            batch.shippingFee = (((result[batch.quantity].fee * 1) * (1 + Number(this.formData.shippingFeeProfitRate) / 100)) / (result[batch.quantity].exchangeRate)).myToFixed(2);

            // 总费=对应数量的产品费+打包费+操作费+对应数量的续件费+税费+运费+定制费
            // 获取当前数量下的产品费， 续件费
            const itemProductFeesObj = this.formData.productFees.find(item => item.qus === batch.quantity);
            const itemStepCostsObj = this.formData.stepCosts.find(item => item.qus === batch.quantity);
            const totalFinallNum = (itemProductFeesObj ? Number(itemProductFeesObj.cost) : 0) + Number(this.formData.packingFee || 0) + Number(this.formData.customizeFee || 0) + (this.formData.location !== 'CN'?Number(this.formData.operateCost || 0):0) + (itemStepCostsObj ? Number(itemStepCostsObj.cost) : 0) + Number(batch.tax) + Number(batch.shippingFee);
            batch.totalFee = totalFinallNum.myToFixed(2);

          })
        })

      }
    },
    // 运费利润率修改调整运费
    handleBlurByshprate(){
      this.handleCalcShippingFee();
    },
    // 数量/国家等批量change 计算运费
    handleCalcShippingFee(){
      if(this.formData.bjyf.length > 0){
        const listArr = this.formData.bjyf.filter(e=> e.shippingChannel);
        if(listArr.length === 0){
          return
        }
        let params = [];
        listArr.forEach((e)=>{
          let obj = {
            countryCode: e.countryCode,
            location: this.formData.location,
            qtys: this.formData.quantitys,
            currency: this.formData.currency,
            weight: this.formData.packageFinalWeight,
            volume: this.formData.volumeFinalWeight,
          };
          if(e.shippingChannel){
            const abs =  this.costListByCountryWeight[e.countryCode].filter(os=>{
              return (os.smCode === e.shippingChannel && os.canReach);
            })
            if(abs.length > 0){
              obj.shipTplId = abs[0].tplId;
            }else{
              obj.shipTplId = '';
            }
          }
          params.push(obj);
        })

          params = params.filter(obj =>
            Object.values(obj).every(val => val !== '' && val !== null && val !== undefined)
          );
        if(params.length === 0){
          console.log('批量获取预估运费失败，没有可计算的参数');
          return;
        }
          getCalcWithCountryQty(params).then(res=>{
            const result = res.data;
            this.formData.bjyf.forEach(row=>{
              const qutObj = result[row.countryCode];
              if(qutObj && Object.getOwnPropertyNames(qutObj).length > 0){
                row.batches.forEach(batch=>{
                  //运费 = 对应数量的商品的运费模板预估运费*（1 + 运费利润率 %）/ 汇率
                  batch.shippingFee = (((qutObj[batch.quantity].fee * 1) * (1 + Number(this.formData.shippingFeeProfitRate) / 100)) / (qutObj[batch.quantity].exchangeRate)).myToFixed(2);

                  // 总费=对应数量的产品费+打包费+操作费+对应数量的续件费+税费+运费+定制费
                  // 获取当前数量下的产品费， 续件费
                  const itemProductFeesObj = this.formData.productFees.find(item => item.qus === batch.quantity);
                  const itemStepCostsObj = this.formData.stepCosts.find(item => item.qus === batch.quantity);
                  const totalFinallNum = (itemProductFeesObj ? Number(itemProductFeesObj.cost) : 0) + Number(this.formData.packingFee || 0) + Number(this.formData.customizeFee || 0) + (this.formData.location !== 'CN'?Number(this.formData.operateCost || 0):0 ) + (itemStepCostsObj ? Number(itemStepCostsObj.cost) : 0) + Number(batch.tax) + Number(batch.shippingFee);
                  batch.totalFee = totalFinallNum.myToFixed(2);

                })
              }
            })
          })


      }
    },
    // 运费申报价 / 税费 / 运费重计算
    handleTbRowsBlur(val, item, batchIdx, keys){
      console.log(val, item, batchIdx, keys);
      item.batches[batchIdx][keys] = val;
      if(keys === 'declaredPrice' && item.batches[batchIdx].taxRate){
        item.batches[batchIdx].tax = this.formData.taxesRequired? ((item.batches[batchIdx].declaredPrice * (item.batches[batchIdx].taxRate / 100)) / this.formData.exchangeRate).myToFixed(2) : 0;
        // 获取当前数量下的产品费， 续件费
        let batch =  item.batches[batchIdx];
        const itemProductFeesObj = this.formData.productFees.find(item => item.qus === batch.quantity);
        const itemStepCostsObj = this.formData.stepCosts.find(item => item.qus === batch.quantity);
        const totalFinallNum = (itemProductFeesObj ? Number(itemProductFeesObj.cost) : 0) + Number(this.formData.packingFee || 0) + Number(this.formData.customizeFee || 0) + (this.formData.location !== 'CN'?Number(this.formData.operateCost || 0):0 ) + (itemStepCostsObj ? Number(itemStepCostsObj.cost) : 0) + Number(batch.tax) + Number(batch.shippingFee);
        item.batches[batchIdx].totalFee = totalFinallNum.myToFixed(2);

      }
      if(keys === 'declaredPrice' && !item.batches[batchIdx].taxRate){
        console.log('💱:没有税率, 不自动计算tax税费');
        return;
      }
      // 当前数量的pc下的总费用
      // 总费=对应数量的产品费+打包费+操作费+对应数量的续件费+税费+运费+定制费
      // 如果修改的是申报价declaredPrice 则自动修改对应数量的税费，再计算总费用
      if(keys !== 'declaredPrice'){
        let batch =  item.batches[batchIdx];
        const itemProductFeesObj = this.formData.productFees.find(item => item.qus === batch.quantity);
        const itemStepCostsObj = this.formData.stepCosts.find(item => item.qus === batch.quantity);
        const totalFinallNum = (itemProductFeesObj ? Number(itemProductFeesObj.cost) : 0) + Number(this.formData.packingFee || 0) + Number(this.formData.customizeFee || 0) + Number(this.formData.operateCost || 0) + (itemStepCostsObj ? Number(itemStepCostsObj.cost) : 0) + Number(batch.tax) + Number(batch.shippingFee);
        item.batches[batchIdx].totalFee = totalFinallNum.myToFixed(2);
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
}

/*************************** methods ending **********************************/
  },
  beforeDestroy() {
    window.removeEventListener('scroll', this.handleScroll, true);
  },
};
</script>

<style scoped lang="scss">
.edit-page2 {
  padding: 0 0 80px 150px;
  box-sizing: border-box;
  background: #efefef;
  min-height: calc(100vh - 84px);
  position: relative;
  .anchor-points {
    position: fixed;
    right: calc(60% - 118px);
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
    background: #fff;
    margin: 0 auto;
    padding: 10px 32px;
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
    right: 0;
    bottom: 0;
    width: 60%;
    height: 80px;
    display: flex;
    justify-content: flex-end;
    align-items: center;
    border-top: 1px solid #ddd;
    background: #fff;
    padding-right: 20px;
    z-index: 999;
  }
  .edpwidth {
    width: 80%;
  }
  .fitem-span {
    margin-left: 10px;
    color: #409eff;
  }
}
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
.imgtipbox {
  color: #f56c6c;
  font-size: 12px;
  float: right;
}
.mglf8 {
  margin-left: 5px;
}
.cpbox-flex {
  ::v-deep .el-form-item__content {
    display: flex;
    align-items: center;
  }
}
.cpbox-flex-grid {
  ::v-deep .el-form-item__content {
    display: grid;
    align-items: center;
  }
}
.formcontbox {
  ::v-deep .el-form-item__content {
    //margin-left: 0 !important;
  }
}
.width80 {
  width: 80%;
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
/* 让标题行的单元格有完整边框和特殊样式 */
.table-title-row td {
  border-top: 1px solid #ebeef5 !important;
  border-bottom: 1px solid #ebeef5 !important;
  border-left: 1px solid #ebeef5 !important;
  border-right: 1px solid #ebeef5 !important;
  background: #f5f7fa !important;
  font-packageweight: bold;
  color: #409eff;
}
.tftable-box {
  width: 100%;
  ::v-deep .el-table__fixed-right {
    background: #ffffff !important;
  }
  ::v-deep .el-table__header-wrapper {
    background: #f5f7fa !important;
  }
}
.colbox-item {
  display: flex;
  justify-content: space-between;
  width: calc(80% + 20px);
}
.tabcellbox{
  height: 23px;
  ::v-deep .cellspan-p{
    min-height: 23px;
  }
}
</style>
