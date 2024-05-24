<template>
  <div id="orderDetailDialog">
    <el-dialog
      title="提示"
      ref="orderDetailDialogRef"
      :visible.sync="orderDetailDialogVisible"
      :before-close="handleClose"
      width="1200px"
    >
      <div slot="title" class="order_title" style="font-size: 16px">
        <p>单号：{{ detailform.orderNo }}</p>
        <div class="title_button">
          <el-button size="small" type="primary" plain @click="panelChange(false)"
            >全部折叠</el-button
          >
          <el-button size="small" type="primary" plain @click="panelChange(true)"
            >全部展开</el-button
          >
          <el-button size="small" type="primary" plain @click="init" icon="el-icon-refresh"
            >刷新订单</el-button
          >
        </div>
      </div>
      <div v-loading="loading" class="detailCon">
        <el-collapse v-model="activeNames">
          <el-form ref="form" :model="detailform" label-width="90px">
            <div class="part1">
              <el-collapse-item class="part2" name="1">
                <template slot="title">
                  <span class="wenzi">交易信息</span>
                </template>
                <el-row>
                  <el-col :span="6">
                    <el-form-item label="买家ID:">
                      <span>{{ detailform.buyerId }}</span>
                    </el-form-item>
                  </el-col>
                  <el-col :span="6">
                    <el-form-item label="买家姓名:">
                      <span>{{ detailform.buyerName }}</span>
                    </el-form-item>
                  </el-col>
                  <el-col :span="6">
                    <el-form-item label="E-mail:">
                      <span>{{ detailform.email }}</span>
                    </el-form-item>
                  </el-col>
                  <el-col :span="6">
                    <el-form-item label-width="120px" label="订单结算金额:">
                      <span>{{ detailform.ccPayTotalFee }} USD</span>
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row>
                  <el-col :span="6">
                    <el-form-item label="拉取时间:">
                      <span>{{ detailform.gmtCreate }}</span>
                    </el-form-item>
                  </el-col>
                  <el-col :span="6">
                    <el-form-item label="交易时间:">
                      <span>{{ detailform.transactionTime }}</span>
                    </el-form-item>
                  </el-col>
                  <el-col :span="6">
                    <el-form-item label="追踪号:">
                      <span>{{ "" }}</span>
                    </el-form-item>
                  </el-col>
                  <el-col :span="6">
                    <el-form-item label="客服备注:">
                      <span>{{ "" }}</span>
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row>
                  <el-col :span="24">
                    <el-form-item label="订单备注:">
                      <span>{{ detailform.exceptionReason }}</span>
                    </el-form-item>
                  </el-col>
                </el-row>
              </el-collapse-item>
            </div>
            <!-- <div class="part1">
            <span class="wenzi">收件信息</span>
            <el-form ref="form" :model="form1" label-width="130px">
            <el-row>
              <el-col :span="8">
                <el-form-item label="买家ID:">
                  <span>{{ detailform.buyerId }}</span>
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="买家姓名:">
                  <span>{{ detailform.buyerName }}</span>
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="E-mail:">
                  <span>{{ detailform.email }}</span>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row>
              <el-col :span="8">
                <el-form-item label="总金额:">
                  <span
                    >{{ detailform.totalPrice }} {{ detailform.currency }}</span
                  >
                  <el-input size="mini" v-model="detailform.totalPrice"></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="交易额/运费:" label-width="108px">
                  <span
                    >{{ detailform.subTotalPrice }}/{{
                      detailform.shippingPrice
                    }}</span
                  >
                  <el-input size="mini" v-model="detailform.name"></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="手续费/交易费:" label-width="133px">
                  <span
                    >{{ detailform.serviceFee }}/{{
                      detailform.transactionFee
                    }}</span
                  >
                  <el-input size="mini" v-model="detailform.name"></el-input>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row>
              <el-col :span="8">
                <el-form-item label="拉取时间:">
                  <span>{{ detailform.gmtCreate }}</span>
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="交易时间:">
                  <span>{{ detailform.transactionTime }}</span>
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="追踪号:">
                  <span>{{ detailform.trackNo }}</span>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row>
              <el-col :span="24">
                <el-form-item label="客服备注:">
                  <span>{{ detailform.serviceRemark }}</span>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row>
              <el-col :span="24">
                <el-form-item label="订单备注:">
                  <span>{{ detailform.remark }}</span>
                </el-form-item>
              </el-col>
            </el-row> -->
            <!-- </el-form> -->
            <!-- </div> -->

            <div class="part1">
              <el-collapse-item class="part2" name="2">
                <template slot="title">
                  <span class="wenzi">收件地址</span>
                </template>
                <el-row>
                  <el-col :span="8">
                    <el-form-item label="收件人:">
                      <span>{{ detailform.receiverName }}</span>
                    </el-form-item>
                  </el-col>
                  <el-col :span="8">
                    <el-form-item label="手机/电话:">
                      <span>{{ detailform.phone }}</span>
                    </el-form-item>
                  </el-col>
                  <el-col :span="8">
                    <el-form-item label="收件人邮箱:">
                      <span>{{ detailform.email }}</span>
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row>
                  <el-col :span="8">
                    <el-form-item label="国家:">
                      <span
                        >{{ detailform.country }}({{
                          detailform.countryCode
                        }})</span
                      >
                    </el-form-item>
                  </el-col>
                  <el-col :span="8">
                    <el-form-item label="省/州:">
                      <span>{{ detailform.province }}</span>
                    </el-form-item>
                  </el-col>
                  <el-col :span="8">
                    <el-form-item label="城市:">
                      <span>{{ detailform.city }}</span>
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row>
                  <el-col :span="8">
                    <el-form-item label="邮编:">
                      <span>{{ detailform.zipCode }}</span>
                    </el-form-item>
                  </el-col>
                  <el-col :span="8">
                    <el-form-item label="地址:">
                      <span>{{ detailform.address1 }}</span>
                    </el-form-item>
                  </el-col>
                  <el-col :span="8">
                    <el-form-item label="门牌号:">
                      <span>{{ detailform.address2 }}</span>
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row>
                  <el-col :span="24">
                    <el-form-item label="说明:">
                      <span>{{ detailform.remark }}</span>
                    </el-form-item>
                  </el-col>
                </el-row>
                <!-- </el-form> -->
              </el-collapse-item>
            </div>
          </el-form>

          <div class="part1">
            <el-collapse-item class="part2" name="3">
              <template slot="title">
                <span class="wenzi"
                  >订单明细 (共 {{ tableDataDetail.length }} 行)
                  <el-button
                    v-show="detailform.payStatus === 0"
                    :disabled="orderRefreshDisabled"
                    type="primary"
                    plain
                    icon="el-icon-refresh"
                    size="mini"
                    style="margin-left: 20px"
                    @click="refreshOrder"
                    >同步易仓订单{{
                      countdown > 0 ? `（${countdown}）` : ""
                    }}</el-button
                  ></span
                >
                <span class="wenzi_right"
                  >商品合计：$ {{ detailform.ccPrdDeclaredPrice }}</span
                >
              </template>
                <!-- max-height="300" -->
              <el-table
                :data="tableDataDetail"
                empty-text="暂无数据"
                :header-cell-style="{ textAlign: 'center' }"
                :cell-style="{ textAlign: 'center', lineHeight: '33px' }"
              >
                <el-table-column
                  label="序号"
                  fixed="left"
                  type="index"
                  show-overflow-tooltip
                  width="50"
                />
                <el-table-column
                  label="图片"
                  min-width="150"
                  fixed
                  class="imgClass"
                >
                  <template slot-scope="scope">
                    <div style="height: 100px">
                      <el-image
                        :src="scope.row.imgUrl"
                        :style="`width:100px;height:100px;`"
                      ></el-image>
                    </div>
                  </template>
                </el-table-column>
                <el-table-column
                  label="产品名称"
                  prop="title"
                  width="200"
                  fixed
                ></el-table-column>
                <el-table-column
                  label="易仓 sku"
                  prop="innerSku"
                  width="200"
                ></el-table-column>
                <!-- <el-table-column
              label="包装方式"
              prop="packingMethod"
            ></el-table-column>
            <el-table-column
              label="包装重量"
              prop="pkgWeight"
            ></el-table-column> -->
                <el-table-column label="数量" prop="quantity">
                </el-table-column>
                <!-- <el-table-column label="单价" prop="ccProductDeclaredValue">
                </el-table-column> -->
                <!-- <el-table-column label="毛利润" prop="key1" min-width="90">
              <template slot-scope="scope">
                <el-input
                  size="small"
                  style="width:70px"
                  placeholder="毛利润"
                  v-model="scope.row.key1"
                  :disabled="false"
                  @input="e => formatValue(e, scope.row, 'key1')"
                >
                </el-input>
              </template>
            </el-table-column> -->
                <!-- <el-table-column
                  label="小计"
                  prop="ccSumCcProductDeclaredValue"
                ></el-table-column> -->
                <el-table-column
                  label="shopify sku"
                  prop="outerSku"
                  width="160"
                ></el-table-column>
              </el-table>
            </el-collapse-item>
          </div>

          <div class="part1">
            <el-collapse-item class="part2" name="4">
              <template slot="title">
                <span class="wenzi">运费明细</span>
                <span class="wenzi_right"
                  >运费合计：$ {{ priceObj.ccSpWeightFee }}</span
                >
              </template>

              <el-table
                :data="freightData"
                empty-text="暂无数据"
                :header-cell-style="{ textAlign: 'center' }"
                :cell-style="{ textAlign: 'center', lineHeight: '33px' }"
              >
                <el-table-column
                  label="产品名称"
                  prop="title"
                  min-width="120"
                ></el-table-column>
                <el-table-column label="图片" width="150" fixed class="imgClass">
                  <template slot-scope="scope">
                    <div style="height: 100px">
                      <el-image
                        :src="scope.row.imgUrl"
                        :style="`width:100px;height:100px;`"
                      ></el-image>
                    </div>
                  </template>
                </el-table-column>
                <el-table-column
                  label="易仓 sku"
                  prop="innerSkuDes"
                  min-width="120"
                ></el-table-column>
                <el-table-column label="数量" prop="quantity">
                  <template slot-scope="scope">
                    {{ scope.row.orderItemQuantity }}
                  </template>
                </el-table-column>
                <el-table-column label="产品重量（kg)" prop="ccProductWeight">
                  <template slot-scope="scope">
                    {{ scope.row.ccProductWeight }}kg
                  </template>
                </el-table-column>
                <el-table-column label="总重量">
                  <template slot-scope="scope">
                    {{ scope.row.ccSumProductWeight }}kg
                  </template>
                </el-table-column>
                <el-table-column label="sku运费毛利率">
                  <template slot-scope="scope">
                    {{ scope.row.ccSkuCountryProfit }}%
                  </template>
                </el-table-column>
                <el-table-column
                  label="对客户报价"
                  prop="ccProductDeclaredValue"
                ></el-table-column>
              </el-table>
              <!-- 汇总 -->
              <el-form
                style="margin-top: 20px"
                ref="freightform"
                :model="freightform"
                label-width="auto"
              >
                <el-row>
                  <el-col :span="8">
                    <el-form-item label="附加重量:">
                      <span>{{ freightform.ccProductWeightExtra }} kg</span>
                    </el-form-item>
                  </el-col>
                  <el-col :span="8">
                    <el-form-item label="运费(单位):">
                      <span>{{
                        `${freightform.ccSpWeightPrice}（元 / kg)`
                      }}</span>
                    </el-form-item>
                  </el-col>
                  <el-col :span="8">
                    <el-form-item label="订单总重量:">
                      <span>{{ freightform.ccTotalWeight }} kg</span>
                    </el-form-item>
                  </el-col>
                  <el-col :span="8">
                    <el-form-item label="渠道费:">
                      <span>{{ freightform.ccSpDealPrice }}</span>
                    </el-form-item>
                  </el-col>
                  <el-col :span="8">
                    <el-form-item label="汇率:">
                      <span>{{ freightform.ccExchangeRate }} : 1.00</span>
                    </el-form-item>
                  </el-col>
                  <el-col :span="8">
                    <el-form-item label="运费毛利率:">
                      <template #label>
                        <el-tooltip
                          class="item"
                          effect="dark"
                          content="订单只有一个sku时为sku运费毛利率，多个时为商户运费毛利率"
                          placement="bottom-start"
                          :open-delay="100"
                        >
                          <span>
                            运费毛利率<i
                              style="color: #888; margin-left: 2px"
                              class="el-icon-question"
                            />:
                          </span>
                        </el-tooltip>
                      </template>
                      <span>{{ freightform.ccSpCountryProfit }}%</span>
                      <el-button
                        v-show="detailform.payStatus === 0"
                        type="primary"
                        plain
                        icon="el-icon-edit"
                        size="mini"
                        style="margin-left: 20px"
                        @click="editShipping"
                        >编辑</el-button
                      >
                    </el-form-item>
                  </el-col>

                  <el-col :span="8">
                    <el-form-item label="运费模版:">
                      <el-select
                        :disabled="!(detailform.payStatus === 0)"
                        v-model="freightform.shipTplId"
                        filterable
                        size="small"
                        placeholder="请选择运费模板"
                        @change="changeFreightTem"
                      >
                        <el-option
                          v-for="item in shipList"
                          :key="item.id"
                          :label="item.name"
                          :value="item.id"
                        >
                        </el-option>
                      </el-select>
                    </el-form-item>
                  </el-col>

                  <el-col :span="8">
                    <el-form-item label="运费(元):">
                      <span>{{ freightform.ccSpWeightFeeRmb }} </span>
                    </el-form-item>
                  </el-col>
                  <el-col :span="8">
                    <el-form-item label="运费($):">
                      <span>{{ freightform.ccSpWeightFee }} </span>
                    </el-form-item>
                  </el-col>
                </el-row>
              </el-form>
            </el-collapse-item>
          </div>

          <div class="part1">
            <el-collapse-item class="part2" name="5">
              <template slot="title">
                <span class="wenzi">总打包费</span>
                <span class="wenzi_right"
                  >总打包费合计：$ {{ priceObj.ccTotalPackingChargeReal }}</span
                >
              </template>

              <el-table
                :data="packData"
                max-height="300"
                empty-text="暂无数据"
                :header-cell-style="{ textAlign: 'center' }"
                :cell-style="columnbackgroundStyle"
              >
                <!-- :cell-style="{ textAlign: 'center', lineHeight: '33px' }" -->
                <el-table-column
                  label="产品名称"
                  prop="title"
                ></el-table-column>
                <el-table-column label="易仓SKU" prop="innerSku" />
                <el-table-column label="打包费($)" prop="ccPackingCharge">
                  <template slot-scope="scope">
                    <template v-if="scope.$index == packData.length - 1">
                      <el-tooltip
                        class="item"
                        effect="dark"
                        content="取所有sku中最高值"
                        placement="bottom-start"
                        :open-delay="100"
                      >
                        <span class="table_label">
                          打包费<i
                            style="color: #888; margin-left: 2px"
                            class="el-icon-question"
                          />:
                        </span>
                      </el-tooltip>
                      {{ detailform.ccSumPackingCharge }}
                    </template>
                    <span v-else>{{ scope.row.ccPackingCharge }}</span>
                  </template>
                </el-table-column>
                <el-table-column label="定制费($)" prop="ccPackingChargeExtra">
                  <template slot-scope="scope">
                    <template v-if="scope.$index == packData.length - 1">
                      <span class="table_label"> 定制费: </span>
                      {{ detailform.ccPackingChargeExtra }}
                    </template>
                    <span v-else>{{ scope.row.ccPackingChargeExtra }}</span>
                  </template>
                </el-table-column>
              </el-table>
              <!-- 汇总 -->
              <el-form
                style="margin: 20px 0 0 50px"
                ref="freightform"
                :model="freightform"
                label-width="auto"
              >
                <el-row>
                  <!-- <el-col :span="8">
                <el-form-item label="打包费:">
                  <template #label>
                    <el-tooltip
                      class="item"
                      effect="dark"
                      content="取所有sku中最高值"
                      placement="bottom-start"
                      :open-delay="100"
                    >
                      <span>
                        打包费<i
                          style="color: #888; margin-left: 2px"
                          class="el-icon-question"
                        />:
                      </span>
                    </el-tooltip>
                  </template>
                  <span>{{ detailform.ccSumPackingCharge }}</span>
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="定制费:">
                  <span>{{ detailform.ccPackingChargeExtra }}</span>
                </el-form-item>
              </el-col>-->
                  <el-col :span="12">
                    <el-form-item label="计算总打包费($):">
                      <span>{{ detailform.ccTotalPackingCharge }}</span>
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item label="实际总打包费($):">
                      <span>{{ detailform.ccTotalPackingChargeReal }}</span>
                      <el-button
                        v-show="detailform.payStatus === 0"
                        type="primary"
                        plain
                        icon="el-icon-edit"
                        size="mini"
                        style="margin-left: 20px"
                        @click="
                          $refs.EditPack.open(
                            detailform.ccTotalPackingChargeReal
                          )
                        "
                        >编辑</el-button
                      >
                    </el-form-item>
                  </el-col>
                </el-row>
              </el-form>
            </el-collapse-item>
          </div>

          <div
            class="part1"
            :class="{ part3: detailform.exceptions.length === 0 }"
          >
            <el-collapse-item class="part2" name="6">
              <template slot="title">
                <span class="wenzi">税费</span>
                <span class="wenzi_right"
                  >税费合计：$ {{ priceObj.totalTax }}</span
                >
              </template>

              <el-table
                :data="taxeData"
                max-height="300"
                empty-text="暂无数据"
                :header-cell-style="{ textAlign: 'center' }"
                :cell-style="{ textAlign: 'center', lineHeight: '33px' }"
              >
                <el-table-column
                  label="商品合计"
                  prop="ccPrdDeclaredPrice"
                  width="150"
                />
                <el-table-column label="税率(%)" prop="ccTaxRate" width="150" />
                <el-table-column
                  label="申报价($)"
                  prop="ccPrdDeclaredPriceReal"
                  width="200"
                >
                  <template slot-scope="scope">
                    <el-input
                      size="small"
                      style="width: 150px"
                      placeholder="申报价"
                      v-model="scope.row.ccPrdDeclaredPriceReal"
                      :disabled="
                        scope.row.isFreeTax || !(detailform.payStatus === 0)
                      "
                      @input="
                        (e) =>
                          formatValue(e, scope.row, 'ccPrdDeclaredPriceReal')
                      "
                      @blur="changeDeclaredPrice(scope.row)"
                    >
                    </el-input>
                  </template>
                </el-table-column>
                <el-table-column label="是否免税" prop="isFreeTax" width="150">
                  <template slot-scope="scope">
                    <el-switch
                      :disabled="!(detailform.payStatus === 0)"
                      v-model="scope.row.isFreeTax"
                      @change="changeFreeTax"
                    >
                    </el-switch>
                  </template>
                </el-table-column>
              </el-table>
            </el-collapse-item>
          </div>

          <div v-show="detailform.exceptions.length" class="part1 part3">
            <el-collapse-item class="part2" name="7">
              <template slot="title">
                <span class="wenzi">异常原因</span>
              </template>
              <ul>
                <li v-for="item in detailform.exceptions" :key="item">
                  {{ item }}
                </li>
              </ul>
            </el-collapse-item>
          </div>
        </el-collapse>
      </div>

      <FixBottom
        ref="FixBottom"
        :payStatus="detailform.payStatus"
        :priceObj="priceObj"
        :id="id"
        @submitOrder="submitOrder"
      ></FixBottom>

      <!-- 毛利率 -->
      <ShippingAddDialog
        :countryList="countryList"
        @init="init"
        ref="ShippingAddDialog"
      ></ShippingAddDialog>
      <ProfirAddDialog
        :countryList="countryList"
        @init="init"
        ref="ProfirAddDialog"
      ></ProfirAddDialog>

      <!-- 打包费 -->
      <EditPack :id="id" @editCalcOpts="editCalcOpts" ref="EditPack">
      </EditPack>

      <!-- 退款 -->
      <RefundBottom
        @handleClose="handleClose"
        ref="RefundBottom"
        :priceObj="priceObj"
        :id="id"
      >
      </RefundBottom>
      <RefundBottomPreview
        v-if="detailform.payStatus === 2"
        ref="RefundBottomPreview"
        :refundCalcResult="detailform.refundCalcResult"
      ></RefundBottomPreview>

      <span slot="footer" class="dialog-footer">
        <el-button @click="handleClose">关闭</el-button>
        <!-- <el-button type="primary" @click="sureDialog">确 定</el-button> -->
      </span>
    </el-dialog>
  </div>
</template>

<script>
import { allTpl } from "@/api/product/shiptpl";
import {
  payDetail,
  updateShipTpl,
  isFreeTax,
  updateTaxPrice,
  payOrder,
  updateCalcOpts,
  updateOrder
} from "@/api/business/order";
import { listCountry } from "@/api/product/country";
import { getMerchantDetail } from "@/api/business/merchant.js";

import ShippingAddDialog from "@/views/freight/shipping/AddDialog";
import ProfirAddDialog from "@/views/freight/profit/AddDialog";
import FixBottom from "./ProductOrderBottom.vue";
import EditPack from "./EditPack.vue";
import RefundBottom from "./RefundBottom.vue";
import RefundBottomPreview from "./RefundBottomPreview.vue";

export default {
  name: "OrderDetailDialog",
  components: {
    FixBottom,
    ShippingAddDialog,
    ProfirAddDialog,
    EditPack,
    RefundBottom,
    RefundBottomPreview
  },
  created() {
    this.getCountry();
  },
  data() {
    return {
      loading: true,
      activeNames: ["1", "2", "3", "4", "5", "6", "7"],
      orderDetailDialogVisible: false,
      id: "",
      merchantId: "",
      merchantName: "",
      // 运费数据
      mchEcSkuRltId: "",
      productSku: "",
      countryList: [],
      shipList: [],
      // 数据
      detailform: {
        exceptions: []
      },
      freightform: {},
      tableDataDetail: [],
      freightData: [],
      packData: [],
      taxeData: [],
      priceObj: {
        ccPayTotalFee: "",
        ccSpWeightFee: "",
        totalTax: "",
        ccTotalPackingChargeReal: "",
        balance: ""
      },
      orderRefreshDisabled: false,
      countdown: 0,
      showType: ""
    };
  },
  filters: {
    statusFilter(status) {
      const statusMap = {
        TO_BE_SUBMITTED: "待确认",
        SUBMITTED: "已确认",
        COMPLETED: "已完成"
      };
      return statusMap[status];
    }
  },
  methods: {
    panelChange(type) {
      if (type) {
        this.activeNames = ["1", "2", "3", "4", "5", "6", "7"];
      } else {
        this.activeNames = [];
      }
    },
    open(item, type) {
      this.activeNames = ["1", "2", "3", "4", "5", "6", "7"];
      const { id, merchantId, merchantName } = item;
      this.orderDetailDialogVisible = true;
      this.id = id;
      this.merchantId = merchantId;
      this.merchantName = merchantName;
      this.init();
      this.getallTpl();
      this.getBalance();
      this.showType = type;
    },
    init() {
      this.loading = true;
      payDetail(this.id).then((dt) => {
        const { data } = dt;
        console.log(1, data);
        console.log("订单结算验算");
        console.log(data["calcRemark"]);
        const {
          orderItems, // 订单item
          skuItems, // 运费item
          // 费用
          ccPayTotalFee, //支付费用
          ccSpWeightFee, //运费 外币
          ccSpWeightFeeRmb, //运费 rmb
          totalTax, //税费
          ccTotalPackingChargeReal, //总打包费用 real
          // 运费
          ccProductWeightExtra, //附加重量
          ccTotalWeight, //总重量
          ccSpWeightPrice, // 公斤价
          ccSpDealPrice, //渠道费
          shipTplId, //运费模版id,
          ccExchangeRate, //汇率
          countryCode,
          ccSpCountryProfit,
          //税费
          ccPrdDeclaredPriceReal,
          ccPrdDeclaredPrice,
          ccTaxRate,
          isFreeTax
        } = data;
        this.detailform = data;
        if (skuItems.length === 1) {
          this.mchEcSkuRltId = skuItems[0].mchEcSkuRltId;
          this.productSku = skuItems[0].innerSku;
        }
        this.freightform = {
          ccSpWeightFeeRmb,
          ccProductWeightExtra,
          ccTotalWeight,
          ccSpWeightPrice,
          ccSpWeightFee,
          ccSpDealPrice,
          shipTplId,
          ccExchangeRate,
          countryCode,
          ccSpCountryProfit
        };
        this.tableDataDetail = orderItems.map((item) => {
          return { ...item };
        });

        this.freightData = skuItems.map((item) => {
          return { ...item };
        });

        this.packData = skuItems.map((item) => {
          return {
            title: item.title,
            innerSku: item.innerSku,
            ccPackingCharge: item.ccPackingCharge,
            ccPackingChargeExtra: item.ccPackingChargeExtra
          };
        });
        this.packData.push({
          title: "总计: ",
          innerSku: "",
          ccPackingCharge: "",
          ccPackingChargeExtra: ""
        });
        this.taxeData = [
          {
            ccPrdDeclaredPriceReal,
            ccPrdDeclaredPrice,
            ccTaxRate,
            isFreeTax
          }
        ];

        this.priceObj.ccPayTotalFee = +ccPayTotalFee;
        this.priceObj.ccSpWeightFee = +ccSpWeightFee;
        this.priceObj.totalTax = +totalTax;
        this.priceObj.ccTotalPackingChargeReal = +ccTotalPackingChargeReal;

        setTimeout(() => {
          if (this.showType === "refund") {
            // this.$refs.FixBottom.visible = false;
            this.$refs.RefundBottom.open();
          } else if (this.showType === "refundpreview") {
            // this.$refs.FixBottom.visible = false;
            this.$refs.RefundBottomPreview.open();
          }
          this.$refs.FixBottom.visible = true;

          this.loading = false;
        }, 200);
      });
    },
    startCountdown() {
      this.countdown = 10; // 设置倒计时为59秒
      const timer = setInterval(() => {
        if (this.countdown > 0) {
          this.countdown--;
          if (this.countdown === 0) {
            this.orderRefreshDisabled = false;
          }
        } else {
          clearInterval(timer);
        }
      }, 1000);
    },
    // 订单易仓刷新
    async refreshOrder() {
      this.orderRefreshDisabled = true;
      this.startCountdown();
      await updateOrder(this.id);
      this.init();
    },
    // 订单结算
    submitOrder() {
      if (this.detailform.exceptions.length) {
        this.$message({
          type: "error",
          message: "订单异常，请查看异常原因 (页面最底部) !"
        });
        return;
      }
      this.$confirm("是否确认结算?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消"
      })
        .then(async () => {
          await payOrder({
            id: this.id
          });
          this.$message({
            type: "success",
            message: "结算成功!"
          });
          this.handleClose();
        })
        .catch(() => {
          this.$message({
            type: "info",
            message: "取消结算"
          });
          // this.handleClose();
        });
    },
    // 修改是否免税
    async changeFreeTax(item) {
      this.loading = true;
      await isFreeTax({
        id: this.id,
        isFreeTax: item
      });
      this.init();
    },
    // 修改总打包费
    async editCalcOpts(value) {
      this.loading = true;
      await updateCalcOpts({
        id: this.id,
        ccTotalPackingChargeReal: value
      });
      this.init();
    },
    // 修改申报价
    async changeDeclaredPrice(item) {
      // this.loading = true;
      // item.ccPrdDeclaredPriceReal = item.ccPrdDeclaredPriceReal.toFixed(2);
      await updateTaxPrice({
        id: this.id,
        ccPrdDeclaredPriceReal: item.ccPrdDeclaredPriceReal
      });
      this.init();
    },
    // 修改运费模版
    async changeFreightTem(item) {
      this.loading = true;
      await updateShipTpl({
        id: this.id,
        shipTplId: item
      });
      this.init();
    },
    columnbackgroundStyle({ rowIndex }) {
      // 第一行不显示
      if (rowIndex === this.packData.length - 1) {
        console.log(0);
        return {
          background: "#f5f7fa",
          textAlign: "center",
          lineHeight: "33px"
        };
      }
      return { textAlign: "center", lineHeight: "33px" };
    },
    formatValue(value, row, item) {
      let val = (value && value.split("")) || [];
      let sNum = val.toString(); //先转换成字符串类型
      if (sNum.indexOf(".") === 0) {
        //第一位就是 .
        sNum = "0" + sNum;
      }
      sNum = sNum.replace(/[^\d.]/g, ""); //清除“数字”和“.”以外的字符
      sNum = sNum.replace(/\.{2,}/g, "."); //只保留第一个. 清除多余的
      sNum = sNum.replace(".", "$#$").replace(/\./g, "").replace("$#$", ".");
      sNum = sNum.replace(/^(-)*(\d+)\.(\d\d).*$/, "$1$2.$3"); //只能输入两个小数
      //以上已经过滤，此处控制的是如果没有小数点，首位不能为类似于 01、02的金额
      if (sNum.indexOf(".") < 0 && sNum !== "") {
        sNum = parseFloat(sNum);
      }
      this.$set(row, item, sNum);
    },

    // 获取国家
    async getCountry() {
      const resp = await listCountry();
      this.countryList = resp.data;
    },
    async getBalance() {
      const { data } = await getMerchantDetail(this.merchantId);
      const { balance, name } = data;
      this.merchantName = name
      this.priceObj.balance = +balance;
    },

    getallTpl() {
      allTpl().then((resp) => {
        this.shipList = resp.data;
      });
    },
    // 编辑国家毛利率
    editShipping() {
      if (this.freightData.length === 1) {
        // 修改sku运费毛利率
        this.$refs.ProfirAddDialog.open({
          mchEcSkuRltId: this.mchEcSkuRltId,
          profit: this.freightform.ccSpCountryProfit,
          productSku: this.productSku,
          merchantId: this.merchantId,
          merchantName: this.merchantName,
          countryCode: this.freightform.countryCode
        });
      } else if (this.freightData.length > 1) {
        // 修改商户运费毛利率
        this.$refs.ShippingAddDialog.open({
          profit: this.freightform.ccSpCountryProfit,
          merchantId: this.merchantId,
          merchantName: this.merchantName,
          countryCode: this.freightform.countryCode
        });
      }
    },

    handleClose() {
      this.orderDetailDialogVisible = false;
      this.$refs.FixBottom.visible = false;
      this.$refs.RefundBottom.handleClose();
      this.$refs.RefundBottomPreview?.handleClose();
    }
  },
  directives: {
    focus: {
      inserted: function (el) {
        if (el.tagName.toLocaleLowerCase() == "input") {
          el.focus();
        } else {
          if (el.getElementsByTagName("textarea")) {
            el.getElementsByTagName("textarea")[0].focus();
          }
        }
      }
    }
  }
};
</script>

<style rel="stylesheet/scss" lang="scss">
//   .detailCon /deep/.el-form-item{
//       margin-bottom: 0;
//   }
.order_title {
  display: flex;
  justify-content: space-between;
  align-content: center;
  margin-right: 50px;
}
.title_button{
  padding-top: 15px;
}
.part1 {
  // width:200px;
  // height:80px;
  padding: 20px;
  border: 1px dashed #7367f0;
  position: relative;
  margin-bottom: 30px;
}
// .part2 {
//   width: 1000px;
//   padding: 20px;
//   border: 1px dashed #7367f0;
//   position: relative;
//   margin-bottom: 30px;
// }
.part3 {
  margin-bottom: -100px;
}
.wenzi {
  color: #7367f0;
  position: absolute;
  left: 10px;
  top: -26px;
  background-color: #fff;
  padding: 0 10px;
  font-size: 18px;
}
.wenzi_right {
  color: #7367f0;
  position: absolute;
  right: 38px;
  top: -26px;
  background-color: #fff;
  padding: 0 10px;
  font-size: 18px;
}
.table_label {
  font-weight: 700;
  color: #999;
}
.part2 .el-collapse-item__header {
  height: 10px !important;
  border-bottom: 0px !important;
}
.part2 .el-collapse-item__wrap {
  border-bottom: 0px !important;
}
.detailCon .el-collapse {
  border: 0px !important;
}
::-webkit-scrollbar {
  width: 10px;
  height: 10px;
  background-color: #ebeef5;
}
::-webkit-scrollbar-thumb {
  background-color: #ccc;
  border-radius: 4px;
}
::-webkit-scrollbar-track {
  box-shadow: inset 0 0 5px rgba(0, 0, 0, 0.2);
  border-radius: 1px;
  background: rgba(255, 255, 255, 1);
}

</style>
