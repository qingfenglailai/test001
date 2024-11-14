<template>
  <div style="margin-top: 6px">
    <el-form
      :model="queryParams"
      ref="queryForm"
      :inline="true"
      class="formbox-sty"
      label-width="100px"
    >
      <el-form-item label="客户"  prop="cusIds">
        <el-select
          v-model="queryParams.cusIds"
          placeholder="请选择客户"
          clearable
          multiple
          filterable
          size="small"
        >
          <el-option
            v-for="item in merchantOptions"
            :key="item.id"
            :label="item.cusCode"
            :value="item.id"
          />
        </el-select>
      </el-form-item>
      <!-- <el-form-item >
          <el-row>
            <el-col :span="8">
              <el-dropdown
              @command="(cmd,...args) => this.handleCommand(cmd,'skuType' )">
                <span class="el-dropdown-link">
                 {{ labelObj.skuType }}<i class="el-icon-arrow-down el-icon--right"></i>
                </span>
                <el-dropdown-menu slot="dropdown">
                  <el-dropdown-item
                    v-for="item in selectSkuTypes"
                    :key="item.command"
                    :command="item">
                    {{ item.label }}
                  </el-dropdown-item>
                </el-dropdown-menu>
              </el-dropdown>
            </el-col>
            <el-col :span="16">
              <el-input
                v-model.trim="queryParams.sku"
                placeholder="请输入对应SKU"
                clearable
                size="small"
                @keyup.enter.native="handleQuery"
              />
            </el-col>
          </el-row>
        </el-form-item> -->
      <el-form-item label="店铺" prop="storeIds">
        <el-select
          v-model="queryParams.storeIds"
          placeholder="请选择店铺"
          clearable
          size="small"
          filterable
          multiple
        >
          <el-option
            v-for="item in storeOptions"
            :key="item.id"
            :label="item.codeName"
            :value="item.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-row>
          <el-col :span="8">
            <el-dropdown
              @command="
                (cmd, ...args) => this.handleCommand(cmd, 'orderNoType')
              "
            >
              <span class="el-dropdown-link">
                {{ labelObj.orderNoType
                }}<i class="el-icon-arrow-down el-icon--right"></i>
              </span>
              <el-dropdown-menu slot="dropdown">
                <el-dropdown-item
                  v-for="item in selectNumTypes"
                  :key="item.command"
                  :command="item"
                >
                  {{ item.label }}
                </el-dropdown-item>
              </el-dropdown-menu>
            </el-dropdown>
          </el-col>
          <el-col :span="16">
            <el-input
              v-model.trim="queryParams.number"
              placeholder="请输入搜索内容"
              clearable
              size="small"
              @keyup.enter.native="handleQuery"
            />
          </el-col>
        </el-row>
      </el-form-item>
      <el-form-item>
        <div class="display-flex">
          <div style="width: 100px; text-align: right">
            <el-dropdown
              @command="(cmd, ...args) => this.handleCommand(cmd, 'timeType')"
            >
              <span class="el-dropdown-link">
                {{ labelObj.timeType
                }}<i class="el-icon-arrow-down el-icon--right"></i>
              </span>
              <el-dropdown-menu slot="dropdown">
                <el-dropdown-item
                  v-for="item in selectTimeTypes"
                  :key="item.command"
                  :command="item"
                >
                  {{ item.label }}
                </el-dropdown-item>
              </el-dropdown-menu>
            </el-dropdown>
          </div>
          <div class="display-flex">
            <el-date-picker
              v-model="dateRange" style="width: 180px;"
              size="small" placeholder="开始时间"
              value-format="yyyy-MM-dd HH:mm:ss"
              type="datetime"
            ></el-date-picker>
            <span style="box-sizing: border-box;margin: 0 6px;">-</span>
            <el-date-picker
              v-model="dateRange" style="width: 180px;"
              size="small" placeholder="结束时间"
              value-format="yyyy-MM-dd HH:mm:ss"
              type="datetime"
            ></el-date-picker>
          </div>
        </div>
      </el-form-item>
      <el-form-item v-if="isSeniorFlg"
        label-width="100px"
        label="是否首次出单"
        prop="isFirstAppear"
      >
        <el-select
          v-model="queryParams.isFirstAppear"
          placeholder="请选择"
          clearable
          size="small"
        >
          <el-option label="是" value="1"></el-option>
          <el-option label="否" value="0"></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="运费模板" prop="shipTplIds" v-if="isSeniorFlg">
        <el-select
          v-model="queryParams.shipTplIds"
          placeholder="请选择运费模板"
          clearable
          multiple
          filterable
          size="small"
        >
          <el-option
            v-for="item in shipTplOptions"
            :key="item.id"
            :label="item.name"
            :value="item.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="发货方式" prop="shippingMethod" v-if="isSeniorFlg">
        <el-select
          v-model="queryParams.shippingMethods"
          placeholder="请选择发货方式"
          clearable
          multiple
          filterable
          size="small"
        >
          <el-option
            v-for="item in shipMethodOptions"
            :key="item.id"
            :label="item.smNameCn + '(' + item.smCode + ')'"
            :value="item.smCode"
          />
        </el-select>
      </el-form-item>

      <el-form-item label-width="100px" label="结算类型" prop="type" v-if="isSeniorFlg">
        <el-select
          v-model="queryParams.types"
          placeholder="请选择结算类型"
          multiple
          clearable
          filterable
          size="small"
        >
          <el-option
            label="AfterSales-Refund"
            value="AfterSales-Refund"
          ></el-option>
          <el-option
            label="AfterSales-Redo"
            value="AfterSales-Redo"
          ></el-option>
          <el-option
            label="AfterSales-Return"
            value="AfterSales-Return"
          ></el-option>
          <el-option label="Redelivery" value="Redelivery"></el-option>
          <el-option label="Send" value="Send"></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label-width="100px" label="结算情况" prop="billAbnormal" v-if="isSeniorFlg">
        <el-select
          v-model="queryParams.billAbnormal"
          placeholder="请选择结算情况"
          clearable
          size="small"
        >
          <el-option label="结算成功" value="1"></el-option>
          <el-option label="结算失败" value="0"></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label-width="100px" label="是否有货" prop="hasGoods" v-if="isSeniorFlg">
        <el-select
          v-model="queryParams.hasGoods"
          placeholder="请选择"
          clearable
          size="small"
        >
          <el-option label="是" value="1"></el-option>
          <el-option label="否" value="0"></el-option>
        </el-select>
      </el-form-item>
      <el-form-item style="margin-right: 0;">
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
        <el-button type="primary" size="mini" @click="isSeniorFlg = !isSeniorFlg;">{{ isSeniorFlg?'收起高级检索':'展开高级搜索' }}</el-button>
      </el-form-item>
    </el-form>
    <div ref="boxCeilingRef" style="margin-top: 5px;">
      <!--  功能按钮区 -->
      <div style="margin: 0 0 10px 0" ref="FunButtonConter">
        <el-button type="primary" plain size="mini" @click="generateBill"
          >生成账单</el-button
        >
        <el-button
          type="primary"
          plain
          size="mini"
          @click="recalculateSelectedOrders"
          >手动重算费用</el-button
        >
        <el-button
          type="primary"
          plain
          size="mini"
          @click="syncOrdersDialogData.show = true"
          >手动同步订单</el-button
        >
        <el-button type="primary" plain size="mini" @click="updateOrder"
          >更新订单</el-button
        >
        <el-button
          type="primary"
          plain
          size="mini"
          @click="fixedPriceGenerate(multipleSelection)"
          >批量生成一口价</el-button
        >
        <el-button
          type="primary"
          plain
          size="mini"
          @click="markInvalidHandle(multipleSelection)"
          >标记无效</el-button
        >
        <el-button type="primary" plain size="mini" @click="exportBill"
          >导出</el-button
        >
      </div>
      <!-- 列表切换 -->
      <el-tabs v-model="activeName" @tab-click="handleClick">
        <el-tab-pane label="全部" name=""></el-tab-pane>
        <el-tab-pane label="已结算" name="1"></el-tab-pane>
        <el-tab-pane label="已完结" name="2"> </el-tab-pane>
        <el-tab-pane label="无效" name="3"></el-tab-pane>
      </el-tabs>
    </div>
    <!-- 列表 max-height="465px" -->
<!--    <virtual-list :size="40" :remain="10" :bench="10">-->
    <el-table
      v-loading="loading"
      :data="tableData"
      ref="mainTableRef"
      height="540"
      class=" billcolumnhead-self tbls-box"
      @selection-change="handleSelectionChange"
    >
      <el-table-column
        type="selection"
        fixed="left"
        width="55"
      ></el-table-column>
      <el-table-column
        label="客户"
        align="center"
        prop="cusCode"
        width="120"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        label="订单|平台单号|售后"
        align="center"
        width="200"
        :show-overflow-tooltip="true"
      >
        <template slot-scope="scope">
          <span>{{ scope.row.orderNo }}</span
          ><br />
          <span>{{ scope.row.outerOrderNo }}</span
          ><br />
          <span>{{ scope.row.afterSaleOrderNo }}</span>
        </template>
      </el-table-column>
      <el-table-column
        label="店铺|别名"
        align="center"
        width="200"
        :show-overflow-tooltip="true"
      >
        <template slot-scope="scope">
          <span>{{ scope.row.storeName }}</span
          ><br />
          <span>{{ scope.row.storeCodeName }}</span>
        </template>
      </el-table-column>
      <el-table-column
        label="类型"
        align="center"
        prop="type"
        width="100"
        :show-overflow-tooltip="true"
      />

      <el-table-column
        label="仓库SKU数量"
        align="center"
         width="100"
        :show-overflow-tooltip="true"
      >
        <template slot-scope="scope">
          <span>{{ scope.row.stockSkuTotal }}</span
          >
        </template>
      </el-table-column>
      <el-table-column
        label="仓库SKU"
        align="center"
        width="200"
        :show-overflow-tooltip="true"
      >
        <template slot-scope="scope">
          <p
            v-for="item in scope.row.stockSkuItems.slice(
              0,
              scope.row.isExpand ? scope.row.stockSkuItems.length : 1
            )"
          >
            <span>{{ item }}</span
            ><br />
          </p>
          <el-button
            type="text"
            v-if="scope.row.stockSkuItems.length > 1"
            @click="scope.row.isExpand = !scope.row.isExpand"
          >
            <template v-if="!scope.row.isExpand">
              展开<i class="el-icon-caret-bottom"></i>
            </template>
            <template v-else> 收起<i class="el-icon-caret-top"></i> </template>
          </el-button>
          <div v-if="scope.row.isFirstAppear" class="first_order_badge">
            首次出单
          </div>
        </template>
      </el-table-column>
      <el-table-column
        label="平台SKU数量"
        align="center"
        width="100"
        :show-overflow-tooltip="true"
      >
        <template slot-scope="scope">
          <span>{{ scope.row.platSkuTotal }}</span
          >
        </template>
      </el-table-column>
      <el-table-column
        label="平台SKU"
        align="center"
        width="200"
        :show-overflow-tooltip="true"
      >
        <template slot-scope="scope">
          <p
            v-for="item in scope.row.platSkuItems.slice(
              0,
              scope.row.isExpand1 ? scope.row.platSkuItems.length : 1
            )"
          >
            <span>{{ item }}</span
            ><br />
          </p>
          <el-button
            type="text"
            v-if="scope.row.platSkuItems.length > 1"
            @click="scope.row.isExpand1 = !scope.row.isExpand1"
          >
            <template v-if="!scope.row.isExpand1">
              展开<i class="el-icon-caret-bottom"></i>
            </template>
            <template v-else> 收起<i class="el-icon-caret-top"></i> </template>
          </el-button>
        </template>
      </el-table-column>
      <el-table-column
        label="国家"
        align="center"
        width="200"
        :show-overflow-tooltip="true"
      >
        <template slot-scope="scope">
          <span>{{ scope.row.countryCode }}</span
          ><br />
          <span>{{ scope.row.country }}</span>
        </template>
      </el-table-column>
      <el-table-column label="订单重量(kg)" align="center" width="120">
        <template slot-scope="scope">
          <el-input
            style="width: 80px"
            type="number"
            class="no-spinner"
            size="mini"
            v-if="scope.row.isEditing"
            v-model="scope.row.weight"
            @change="edit(scope.row)"
          ></el-input>
          <span v-else>{{ scope.row.weight }}</span>
        </template>
      </el-table-column>
      <el-table-column label="最终重量(kg)" align="center" width="120">
        <template slot-scope="scope">
          <el-input
            style="width: 80px"
            type="number"
            class="no-spinner"
            size="mini"
            v-if="scope.row.isEditing"
            v-model="scope.row.weightFinal"
            @change="edit(scope.row)"
          ></el-input>
          <span v-else>{{ scope.row.weightFinal }}</span>
        </template>
      </el-table-column>
      <el-table-column
        label="订单发货渠道"
        align="center"
        width="240"
        :show-overflow-tooltip="true"
      >
        <template slot-scope="scope">
          <!-- <el-select
            size="mini"
            v-if="scope.row.isEditing"
            v-model="scope.row.shippingMethod"
            placeholder="请选择渠道"
            clearable
            filterable
          >
            <el-option
              v-for="item in shipMethodOptions"
              :key="item.id"
              :label="item.smNameCn"
              :value="item.smCode"
            >
            </el-option>
          </el-select> -->
          <!-- <div v-else> -->
          <span>{{ scope.row.shippingMethodCn }}</span
          ><br />
          <span>{{ scope.row.shippingMethod }}</span>
          <!-- </div> -->
        </template>
      </el-table-column>
      <el-table-column
        label="计费渠道"
        align="center"
        width="240"
        :show-overflow-tooltip="true"
      >
        <template slot-scope="scope">
          <span>{{ scope.row.shippingMethodCnCalc }}</span
          ><br />
          <span>{{ scope.row.shippingMethodCalc }}</span>
          <!-- </div> -->
        </template>
      </el-table-column>
      <el-table-column
        label="物流单号"
        align="center"
        prop="trackNo"
        width="180"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        label="运费模板"
        align="center"
        width="220"
        :show-overflow-tooltip="true"
      >
        <template slot-scope="scope">
          <el-select
            size="mini"
            v-if="scope.row.isEditing"
            v-model="scope.row.shipTplId"
            filterable
            clearable
            placeholder="请选择运费模板"
            @change="changeShippingTpl(scope.row, scope.$index)"
          >
            <el-option
              v-for="item in shipTplOptions"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            >
            </el-option>
          </el-select>
          <span v-else>{{ scope.row.shipTplName }}</span>
        </template>
      </el-table-column>
      <el-table-column label="订单申报金额" align="center" width="180">
        <template slot-scope="scope">
          <div
            style="display: flex; align-items: center; justify-content: center"
          >
            <el-input
              v-if="scope.row.isEditing"
              v-model="scope.row.declaredPrice"
              style="width: 80px"
              type="number"
              class="no-spinner"
              size="mini"
              @input="updateTax(scope.row)"
              @change="edit(scope.row)"
            ></el-input>
            <span v-else>{{ scope.row.declaredPrice }}</span>
            <span>USD</span>
          </div>
        </template>
      </el-table-column>
      <el-table-column
        label="付款时间"
        align="center"
        prop="paidAt"
        width="160"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        label="创建时间"
        align="center"
        prop="createAt"
        width="160"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        label="审核时间"
        align="center"
        prop="reviewAt"
        width="160"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        label="币种"
        align="center"
        prop="currency"
        width="120"
        :show-overflow-tooltip="true"
      />
      <el-table-column label="产品费" align="center" width="120">
        <template slot-scope="scope">
          <el-input
            style="width: 80px"
            type="number"
            class="no-spinner"
            v-if="scope.row.isEditing"
            size="mini"
            v-model.number="scope.row.productCost"
            @change="edit(scope.row)"
          ></el-input>
          <span v-else>{{ scope.row.productCost }}</span>
        </template>
      </el-table-column>
      <el-table-column label="打包费" align="center" width="120">
        <template slot-scope="scope">
          <el-input
            style="width: 80px"
            type="number"
            class="no-spinner"
            v-if="scope.row.isEditing"
            size="mini"
            v-model.number="scope.row.packingCost"
            @change="edit(scope.row)"
          ></el-input>
          <span v-else>{{ scope.row.packingCost }}</span>
        </template>
      </el-table-column>
      <el-table-column label="定制费" align="center" width="120">
        <template slot-scope="scope">
          <el-input
            style="width: 80px"
            type="number"
            class="no-spinner"
            v-if="scope.row.isEditing"
            size="mini"
            v-model.number="scope.row.customizedCost"
            @change="edit(scope.row)"
          ></el-input>
          <span v-else>{{ scope.row.customizedCost }}</span>
        </template>
      </el-table-column>
      <el-table-column label="税费" align="center" width="180">
        <template slot-scope="scope">
          <el-input
            v-if="scope.row.isEditing"
            size="mini"
            style="width: 80px"
            type="number"
            class="no-spinner"
            v-model="scope.row.tax"
            @input="updateTaxRate(scope.row)"
          ></el-input>
          <span v-else>{{ scope.row.tax }}</span>
          <p v-if="scope.row.isEditing">
            税率：
            <el-input
              v-if="scope.row.isEditing"
              size="mini"
              style="width: 80px"
              type="number"
              class="no-spinner"
              v-model="scope.row.taxRate"
              @input="updateTax(scope.row)"
            ></el-input>
            <span v-else>{{ scope.row.taxRate }}</span>
            <span>%</span>
          </p>
          <p v-if="scope.row.isEditing">
            汇率：
            <el-input
              v-if="scope.row.isEditing"
              size="mini"
              style="width: 80px"
              type="number"
              class="no-spinner"
              v-model="scope.row.taxExchangeRate"
              @input="updateTax(scope.row)"
              @blur="updateTax(scope.row)"
            ></el-input>
            <span v-else>{{ scope.row.taxExchangeRate }}</span>
          </p>
        </template>
      </el-table-column>
      <el-table-column label="运费" align="center" width="220">
        <template slot-scope="scope">
          <el-input
            v-if="scope.row.isEditing"
            size="mini"
            style="width: 80px"
            type="number"
            class="no-spinner"
            v-model="scope.row.shippingCost"
            @input="updateShippingCostProfitRate(scope.row)"
          ></el-input>
          <p v-else>{{ scope.row.shippingCost }}</p>
          <p>
            {{ scope.row.shippingCostCalc }} * (1 +
            {{ scope.row.shippingCostProfitRate }} %) /
            {{ scope.row.shippingExchangeRate }}
          </p>
          <p v-if="scope.row.isEditing">
            利润率：
            <el-input
              v-if="scope.row.isEditing"
              size="mini"
              style="width: 80px; text-align: center !important"
              type="number"
              class="no-spinner"
              v-model="scope.row.shippingCostProfitRate"
              @input="updateShippingCost(scope.row)"
              @blur="updateShippingCost(scope.row)"
            ></el-input>
            <span v-else>{{ scope.row.shippingCostProfitRate }}</span>
            <span>%</span>
          </p>
          <p v-if="scope.row.isEditing">
            汇率：
            <el-input
              v-if="scope.row.isEditing"
              size="mini"
              style="width: 80px"
              type="number"
              class="no-spinner"
              v-model="scope.row.shippingExchangeRate"
              @input="updateShippingCost(scope.row)"
              @blur="updateShippingCost(scope.row)"
            ></el-input>
            <span v-else>{{ scope.row.shippingExchangeRate }}</span>
          </p>
        </template>
      </el-table-column>
      <el-table-column
        label="总费用"
        align="center"
        width="120"
        prop="totalCost"
      >
        <template slot-scope="scope">
          {{ totalCost[scope.$index] }}
        </template>
      </el-table-column>
      <!-- <el-table-column
        label="采购利润|利润率"
        align="center"
        width="220"
        :show-overflow-tooltip="true"
      >
        <template slot-scope="scope">
          <p>{{ scope.row.purchaseProfit }}</p>
          <p>{{ scope.row.purchaseProfitRate }} %</p>
        </template>
      </el-table-column>
      <el-table-column
        label="运费利润|利润率"
        align="center"
        width="220"
        :show-overflow-tooltip="true"
      >
        <template slot-scope="scope">
          <p>{{ scope.row.shippingCostProfit }}</p>
          <p>{{ scope.row.shippingCostProfitRate }} %</p>
        </template>
      </el-table-column> -->
      <el-table-column label="状态" width="120" align="center" prop="status" />
      <el-table-column
        label="是否有货"
        align="center"
        prop="hasGoods"
        width="120"
      >
        <template slot-scope="scope">
          {{ scope.row.hasGoods ? "有货" : "无货" }}
        </template>
      </el-table-column>
      <el-table-column
        label="异常信息"
        align="center"
        prop="abnormalNote"
        width="180"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        label="账单批次号"
        align="center"
        prop="billGroupNo"
        width="180"
        :show-overflow-tooltip="true"
      />
      <el-table-column label="对账财务" align="center" prop="billBy" />
      <el-table-column
        label="账单生成时间"
        align="center"
        prop="billAt"
        width="180"
      />
      <el-table-column
        fixed="right"
        label="操作"
        align="center"
        width="220"
        class-name="small-padding fixed-width"
      >
        <template slot-scope="scope">
          <el-button
            v-show="!scope.row.isAbandon"
            size="mini"
            type="text"
            @click="edit(scope.row)"
            >{{ scope.row.isEditing ? "保存" : "编辑" }}</el-button
          >
          <el-button
            v-show="!scope.row.isAbandon && scope.row.isFirstAppear"
            size="mini"
            type="text"
            @click="fixedPriceGenerate(scope.row.id)"
            >生成一口价模板</el-button
          >
          <el-button
            v-show="!scope.row.isAbandon && !scope.row.billed"
            size="mini"
            type="text"
            @click="markInvalidHandle(scope.row.id)"
            >标记无效</el-button
          >
          <el-button
            v-show="scope.row.isAbandon"
            size="mini"
            type="text"
            @click="activateSettlementHandle(scope.row.id)"
            >激活结算</el-button
          >
        </template>
      </el-table-column>
    </el-table>
<!--    </virtual-list>-->
    <!-- 分页 -->
    <div class="width100 fixpagenation">
      <pagination
        v-show="total > 0"
        :total="total"
        :page.sync="queryParams.current"
        :limit.sync="queryParams.size"
        @pagination="getList"
      />
    </div>

    <!-- 手动同步订单弹窗 -->
    <SyncOrdersDialog
      :customerList="merchantOptions"
      :show.sync="syncOrdersDialogData.show"
      @save="handleQuery"
    ></SyncOrdersDialog>

    <!-- 生成账单提示 -->
    <CreateBillDialog
      :show.sync="createBillDialogData.show"
      :billAns="createBillDialogData.billAns"
      @close="closeCreatBillDialog"
    ></CreateBillDialog>
  </div>
</template>

<script>
import {
  billOrderApi,
  abandonBillApi,
  activeBillApi,
  reCalcApi,
  fixedPriceGenerateApi,
  createBillApi,
  exportBillApi,
  updateBillListApi,
  updateOrderApi
} from "@/api/billManage/billDetails";
import {
  listMerchantApi,
  listStoreApi,
  listShipTplApi,
  listShippingMethodApi
} from "@/api/pub/pubApi";
import SyncOrdersDialog from "./syncOrdersDialog";
import CreateBillDialog from "./createBillDialog";
import { handleTableLRMove } from "@/utils/index";
// import VirtualList from 'vue-virtual-scroll-list';
export default {
  components: {
    SyncOrdersDialog,
    CreateBillDialog,
    // VirtualList
  },
  data() {
    return {
      isSeniorFlg: false, // 是否展开高级搜索
      loading: false, // 加载
      total: 1,
      queryParams: {
        current: 1,
        size: 30,
        cusIds: "",
        types: "", // 结算类型
        // skuType: '1', // 1:库存sku 2.平台sku
        storeIds: "",
        orderNoType: "1", // 1:订单号，2物流单号，3 平台单号，4库存sku，5平台sku 6.售后单号
        isFirstAppear: "",
        shipTplIds: "",
        shippingMethods: "",
        timeType: "1", // 时间类型 1审核时间 2 付款时间
        billAbnormal: "",
        hasGoods: "",
        sku: "", // sku值
        occurdateTime: "",
        number: "" // 单号
      },
      cloneQueryParams: {},
      merchantOptions: [],
      storeOptions: [],
      shipTplOptions: [], // 运费模板
      shipMethodOptions: [], // 发货方式
      tableData: [], // 列表数据
      // selectSkuTypes:[
      //   { label: '仓库SKU', command: '1'},
      //   { label: '平台SKU', command: '2' }
      // ],
      selectNumTypes: [
        { label: "订单号", command: "1" },
        { label: "物流单号", command: "2" },
        { label: "平台单号", command: "3" },
        { label: "仓库SKU", command: "4" },
        { label: "平台SKU", command: "5" },
        { label: "售后单号", command: "6" }
      ],
      selectTimeTypes: [
        { label: "审核时间", command: "1" },
        { label: "付款时间", command: "2" },
        { label: "创建时间", command: "3" }
      ],
      labelObj: {
        // skuType: '仓库SKU',
        orderNoType: "订单号",
        timeType: "审核时间"
      },
      dateRange: [], // 审核、付款时间数据
      activeName: "", // tab切换
      multipleSelection: [],
      syncOrdersDialogData: {
        show: false
      },
      createBillDialogData: {
        show: false,
        billAns: {}
      }
    };
  },
  methods: {
    getList() {
      const params = Object.assign({}, this.queryParams);
      this.updateDateRange(params, "occurDateTimeStart", "occurDateTimeEnd");
      // this.convertArraysToStrings(params)
      for (const key in params) {
        if (params[key] == "") {
          delete params[key];
        }
      }
      billOrderApi(params).then(res => {
        this.tableData = res.data.records;
        this.total = parseInt(res.data.total);
        this.tableData = this.tableData.map(obj => ({
          ...obj,
          isEditing: false,
          isExpand: false,
          isExpand1: false
        }));
      });
      // this.tableData = this.tableData.map(obj =>({...obj, isEditing:false,isExpand:false}))
    },
    handleQuery() {
      this.queryParams.current = 1;
      this.getList();
    },
    resetQuery() {
      this.resetForm("queryForm");
      this.dateRange = [];
      this.queryParams.occurDateTimeStart = "";
      this.queryParams.occurDateTimeEnd = "";
      this.queryParams = this._.cloneDeep(this.cloneQueryParams);
      this.labelObj.timeType = "审核时间";
      this.labelObj.orderNoType = "订单号";
      this.handleQuery();
    },
    // 获取商户列表
    getMerchantOptions() {
      listMerchantApi().then(res => {
        this.merchantOptions = res.data;
      });
    },
    // 获取店铺列表
    getStoreOptions() {
      listStoreApi().then(res => {
        this.storeOptions = res.data;
      });
    },
    // 获取运费模板列表
    getShipTplOptions() {
      listShipTplApi().then(res => {
        this.shipTplOptions = res.data;
      });
    },
    // 获取渠道列表
    getShipMethodOptions() {
      listShippingMethodApi().then(res => {
        this.shipMethodOptions = res.data;
      });
    },
    handleClick(tab) {
      this.queryParams.status = tab._props.name;
      // if(this.queryParams.status == 3){
      //   this.queryParams.status = ''
      //   this.queryParams.isAbandon = true
      // }
      this.handleQuery();
    },
    handleCommand(command, p1) {
      this.labelObj[p1] = command.label;
      this.queryParams[p1] = command.command;
    },
    handleSelectionChange(data) {
      this.multipleSelection = data.map(item => item.id).join(",");
    },
    // 生成账单
    generateBill() {
      const params = Object.assign({}, this.queryParams);
      this.updateDateRange(params, "occurDateTimeStart", "occurDateTimeEnd");
      for (const key in params) {
        if (params[key] == "") {
          delete params[key];
        }
      }
      const excludeFields = ["current", "size", "orderNoType", "timeType"];
      const result = this.checkRequiredFields(params, excludeFields);
      if (this.multipleSelection.length == 0 && !result) {
        this.$message.warning("请选择要生成账单的订单");
      } else {
        const billParams =
          this.multipleSelection == ""
            ? params
            : { ids: this.multipleSelection.split(",") };
        createBillApi(billParams).then(res => {
          this.createBillDialogData.billAns = res.data;
          this.createBillDialogData.show = true;
        });
      }
    },
    // 导出
    exportBill() {
      const params = Object.assign({}, this.queryParams);
      this.updateDateRange(params, "occurDateTimeStart", "occurDateTimeEnd");
      for (const key in params) {
        if (params[key] == "") {
          delete params[key];
        }
      }
      const excludeFields = ["current", "size", "orderNoType", "timeType"];
      const result = this.checkRequiredFields(params, excludeFields);
      if (this.multipleSelection.length == 0 && !result) {
        this.$message.warning("请选择要导出的账单");
      } else {
        const exportParams =
          this.multipleSelection == ""
            ? params
            : { ids: this.multipleSelection.split(",") };
        const that = this;
        that
          .$confirm("是否确认导出所选账单?", {
            confirmButtonText: "确定",
            cancelButtonText: "取消",
            type: "warning"
          })
          .then(function () {
            exportBillApi(exportParams).then(res => {
              that.exportFile(res, "账单.xlsx", "application/vnd.ms-excel");
              // that.resetQuery();
            });
          });
      }
    },
    closeCreatBillDialog() {
      this.createBillDialogData.show = false;
      this.createBillDialogData.billAns = {};
      // this.resetQuery()
    },
    // 列表数据编辑  true save    false edit
    edit(row) {
      if (row.isEditing) {
        const targetObject = this.shipMethodOptions.find(
          item => item.smCode == row.shippingMethod
        );
        row.shippingMethodCn = targetObject ? targetObject.smNameCn : "";

        updateBillListApi(row).then(res => {
          this.$message.success("更新成功");
          this.handleQuery();
        });
        this.$set(row, "isEditing", false);
      } else {
        this.$set(row, "isEditing", true);
      }
    },
    // 标记无效
    markInvalidHandle(data) {
      if (data.length == 0 || !data) {
        this.$message.warning("请选择要标记无效的订单");
        return;
      }
      const that = this;
      that
        .$confirm("是否确认将所选结算订单标记无效?", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning"
        })
        .then(function () {
          abandonBillApi(data).then(res => {
            that.$message.success("订单标记无效成功！");
            that.handleQuery();
            // that.$refs.mainTableRef.clearSelection()
            // that.multipleSelection = ''
          });
        });
    },
    // 激活计算
    activateSettlementHandle(data) {
      const that = this;
      that
        .$confirm("是否确认将所选结算订单激活结算?", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning"
        })
        .then(function () {
          activeBillApi(data).then(res => {
            that.$message.success("结算订单激活成功！");
            that.handleQuery();
          });
        });
    },
    // 手动重算
    recalculateSelectedOrders() {
      if (this.multipleSelection.length == 0 || !this.multipleSelection) {
        this.$message.warning("请选择要重算的订单");
        return;
      } else {
        this.$message.success("订单重算中,请稍后刷新查看");
      }
      reCalcApi(this.multipleSelection).then(res => {
        this.$message.success("订单重算成功");
      });
      this.$refs.mainTableRef.clearSelection();
    },
    updateOrder() {
      if (this.multipleSelection.length == 0 || !this.multipleSelection) {
        this.$message.warning("请选择要更新的订单");
        return;
      } else {
        this.$message.success("订单更新需要些时间，耐心等待");
      }
      updateOrderApi(this.multipleSelection).then(res => {
        this.$message.success("订单更新成功");
        this.$refs.mainTableRef.clearSelection();
      });
    },
    // 生成一口价
    fixedPriceGenerate(data) {
      if (data.length == 0 || !data) {
        this.$message.warning("请选择要生成一口价的订单");
        return;
      }
      fixedPriceGenerateApi(data).then(res => {
        this.$message.success("生成一口价成功");
        this.handleQuery();
      });
    },
    // 税费计算
    updateTax(row) {
      if (
        !Number(row.declaredPrice) ||
        !Number(row.taxRate) ||
        !Number(row.taxExchangeRate)
      )
        return;
      row.tax = (
        (parseFloat(row.declaredPrice) * parseFloat(row.taxRate) * 0.01) /
        parseFloat(row.taxExchangeRate)
      ).toFixed(2);
    },
    updateTaxRate(row) {
      if (
        !Number(row.declaredPrice) ||
        !Number(row.tax) ||
        !Number(row.taxExchangeRate)
      )
        return;
      row.taxRate = (
        (parseFloat(row.tax) * parseFloat(row.taxExchangeRate) * 100) /
        parseFloat(row.declaredPrice)
      ).toFixed(2);
    },
    // 运费计算
    updateShippingCost(row) {
      if (!Number(row.shippingCostCalc) || !Number(row.shippingExchangeRate))
        return;
      row.shippingCost = (
        (parseFloat(row.shippingCostCalc) *
          (1 + parseFloat(row.shippingCostProfitRate) * 0.01)) /
        parseFloat(row.shippingExchangeRate)
      ).toFixed(2);
    },
    updateShippingCostProfitRate(row) {
      if (
        !Number(row.shippingCostCalc) ||
        !Number(row.shippingCost) ||
        !Number(row.shippingExchangeRate)
      )
        return;
      if (
        Number(row.shippingCostCalc) == 0 ||
        Number(row.shippingExchangeRate) == 0
      ) {
        row.shippingCostProfitRate = "0.0";
      } else {
        row.shippingCostProfitRate =
          // ((parseFloat(row.shippingCost) / parseFloat(row.shippingCostCalc / row.shippingExchangeRate)) - 1) * 100).toFixed(2)
          (
            ((parseFloat(row.shippingCost) *
              parseFloat(row.shippingExchangeRate)) /
              parseFloat(row.shippingCostCalc) -
              1) *
            100
          ).toFixed(2);
      }
    },
    // 更新列表中下拉切换
    updateOptionsName(scope, options, valueKey, nameKey) {},
    // 运费模板切换
    changeShippingTpl(row, index) {
      const selectedOption = this.shipTplOptions.find(
        option => option.id === row.shipTplId
      );
      if (selectedOption) {
        this.tableData[index].shipTplName = selectedOption.name;
      }
    },
    changeShippingMethod(scope) {},

    // 页面监听滚动事件
    handleBoxScroll() {
      let boxMenuWidth = document.querySelector(".sidemenu-box").scrollWidth; // 右侧菜单宽度
      let boxOffsetTop = this.$refs.mainTableRef
        ? this.$refs.mainTableRef.$el.getBoundingClientRect().top
        : 0; //实时距离顶部距离
      let dmsTableHeadColumn = document.querySelector(
        ".billcolumnhead-self .el-table__header-wrapper"
      ); // 获取基础表格head内容
      let table_width = dmsTableHeadColumn ? dmsTableHeadColumn.offsetWidth : 0; // 获取表格width 宽度
      let dmsTableHeadColumn2 = document.querySelector(
        ".billcolumnhead-self .el-table__fixed .el-table__fixed-header-wrapper"
      ); // 获取左侧三个fixed表格头部
      let dmsTableBody2 = document.querySelector(
        ".billcolumnhead-self .el-table__fixed .el-table__fixed-body-wrapper"
      ); // 获取左侧三个fixed表格主体
      let dmsTableHeadColumn2Cell = document.querySelector(
        ".billcolumnhead-self .el-table__fixed .el-table__fixed-header-wrapper tr"
      ); // 获取左侧三个fixed表格头部 tr

      let dmsTableHeadColumn2Right = document.querySelector(
        ".billcolumnhead-self .el-table__fixed-right .el-table__fixed-header-wrapper"
      ); // 获取左侧三个fixed表格头部
      let dmsTableBody2Right = document.querySelector(
        ".billcolumnhead-self .el-table__fixed-right .el-table__fixed-body-wrapper"
      ); // 获取左侧三个fixed表格主体
      let dmsTableHeadColumn2CellRight = document.querySelector(
        ".billcolumnhead-self .el-table__fixed-right .el-table__fixed-header-wrapper tr"
      ); // 获取左侧三个fixed表格头部

      if (boxOffsetTop <= 100 && dmsTableHeadColumn) {
        this.$refs.boxCeilingRef.style.left = boxMenuWidth + 20 + "px";
        this.$refs.boxCeilingRef.classList.add("boxCeiling-fixed");
        dmsTableHeadColumn &&
          dmsTableHeadColumn.classList.add("tableHeadColumn-fixed");
        dmsTableHeadColumn.style.width = table_width + "px";
        //左侧定位元素
        dmsTableBody2 && dmsTableBody2.classList.add("dmsTableBody2-fiexd");
        dmsTableHeadColumn2 &&
          dmsTableHeadColumn2.classList.add("tableHeadColumn-fixed2-zdex10000");
        dmsTableHeadColumn2.style.left = boxMenuWidth + 20 + "px";
        dmsTableHeadColumn2Cell.childNodes.forEach(item => {
          item.classList.forEach(items => {
            if (items === "is-hidden") {
              item.style.visibility = "hidden";
            }
          });
        });

        // 右侧定位元素
        dmsTableBody2Right &&
          dmsTableBody2Right.classList.add("dmsTableBody2-fiexd");
        dmsTableHeadColumn2Right &&
          dmsTableHeadColumn2Right.classList.add("tableHeadColumn-fixed2");
        dmsTableHeadColumn2Right.style.right = 20 + "px";
        dmsTableHeadColumn2CellRight.childNodes.forEach(item => {
          item.classList.forEach(items => {
            if (items === "is-hidden") {
              item.style.visibility = "hidden";
            }
          });
        });
      } else {
        this.$refs.boxCeilingRef.classList.remove("boxCeiling-fixed");
        dmsTableHeadColumn &&
          dmsTableHeadColumn.classList.remove("tableHeadColumn-fixed");
        dmsTableHeadColumn2 &&
          dmsTableHeadColumn2.classList.remove(
            "tableHeadColumn-fixed2-zdex10000"
          );
        dmsTableBody2 && dmsTableBody2.classList.remove("dmsTableBody2-fiexd");
        dmsTableHeadColumn2Right &&
          dmsTableHeadColumn2Right.classList.remove("tableHeadColumn-fixed2");
        dmsTableBody2Right &&
          dmsTableBody2Right.classList.remove("dmsTableBody2-fiexd");
        if (dmsTableHeadColumn2 || dmsTableHeadColumn2Right) {
          dmsTableHeadColumn2.style.left = 0;
          dmsTableHeadColumn2Right.style.right = 0;
        }
      }
    }
  },

  mounted() {
    this.handleBoxScroll();
    window.addEventListener("scroll", this.handleBoxScroll);
    handleTableLRMove(this.$refs.mainTableRef);
  },
  destroyed() {
    window.removeEventListener("scroll", this.handleBoxScroll);
  },

  computed: {
    totalCost() {
      return this.tableData.map(row => {
        const totalFee =
          Number(row.productCost) +
          Number(row.packingCost) +
          Number(row.customizedCost) +
          Number(row.tax) +
          Number(row.shippingCost);
        return parseFloat(totalFee.toFixed(2));
      });
    },
    visibleData(){
      return this.tableData.slice(0,5)
    },
  },
  // watch: {
  //   // 监听费用项的变化，实时更新总费用
  //   'tableData': {
  //     handler: function (newVal, oldVal) {
  //       newVal.forEach((row, index) => {
  //         row.totalCost = this.totalCosts[index]
  //       })
  //     },
  //     deep: true
  //   }
  // },
  created() {
    this.getMerchantOptions();
    this.getStoreOptions();
    this.getList();
    this.getShipTplOptions();
    this.getShipMethodOptions();
    this.cloneQueryParams = this._.cloneDeep(this.queryParams);
  }
};
</script>

<style lang="scss" scoped>
.el-dropdown-link {
  cursor: pointer;
  font-size: 14px;
  color: #606266;
  font-weight: 700;
  width: 100px;
  display: inline-block;
  text-align: right;
}
.first_order_badge {
  position: absolute;
  top: 6%;
  right: 20px;
  transform: translateY(50%) rotate(25deg);
  background-color: orange;
  opacity: 0.6;
  color: white;
  padding: 0 4px;
  font-size: 10px;
  border-radius: 2px;
}
.no-spinner ::v-deep.el-input__inner::-webkit-inner-spin-button,
.no-spinner ::v-deep.el-input__inner::-webkit-outer-spin-button {
  -webkit-appearance: none !important;
  margin: 0 !important;
}
</style>
<style lang="scss">
.tbls-box {
  p{
    padding: 0 !important;
    margin: 0 !important;
  }
  .el-table__cell{
    padding: 3px 0 !important;
  }

}
.formbox-sty{
  .el-form-item{
    margin-bottom: 5px !important;
  }
}
</style>
