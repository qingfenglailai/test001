<template>
    <div style="margin-top: 6px">
      <el-form
        :model="queryParams"
        ref="queryForm"
        :inline="true"
        class="formbox-sty"
        label-width="70px"
      >
        <el-form-item label="客户" prop="cusIds">
          <el-select
            v-model="queryParams.cusIds"
            placeholder="请选择客户"
            clearable
            multiple
            collapse-tags
            filterable
            reserve-keyword
            size="small"
            @change="getCusOrders"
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
            class="inpsele-search-width"
            collapse-tags
            @change="handleQuery"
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
          <div class="display-flex">
            <div style="width: 100px; text-align: right">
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
            </div>
            <div style="margin-left: 3px">
              <el-input
                v-model.trim="queryParams.number"
                :placeholder="placeholderVal"
                clearable
                size="small"
                @keyup.enter.native="mulHandleQuery(queryParams.number)"
              />
            </div>
          </div>
        </el-form-item>
        <el-form-item>
          <div class="display-flex">
            <div style="width: 108px; text-align: right">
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
            <div class="display-flex" style="margin-left: 3px">
              <el-date-picker
                v-model="queryParams.occurDateTimeStart"
                style="width: 180px"
                size="small"
                placeholder="开始时间"
                value-format="yyyy-MM-dd HH:mm:ss"
                type="datetime"
                @change="handleQuery"
              ></el-date-picker>
              <span style="box-sizing: border-box; margin: 0 6px">-</span>
              <el-date-picker
                v-model="queryParams.occurDateTimeEnd"
                style="width: 180px"
                size="small"
                placeholder="结束时间"
                value-format="yyyy-MM-dd HH:mm:ss"
                type="datetime"
                @change="handleQuery"
              ></el-date-picker>
            </div>
          </div>
        </el-form-item>
        <el-form-item label="国家" prop="countryCodes">
          <el-select
            v-model="queryParams.countryCodes"
            placeholder="请选择国家"
            size="small"
            :filter-method="countryDataFilter"
            clearable
            multiple
            collapse-tags
            filterable
            @change="handleQuery"
          >
            <el-option
              v-for="item in bindCountryList"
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
        <el-form-item label="是否有货" prop="hasGoods" v-if="isSeniorFlg">
          <el-select
            v-model="queryParams.hasGoods"
            placeholder="请选择"
            clearable
            size="small"
            @change="handleQuery"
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
            collapse-tags
            class="inpsele-search-width"
            filterable
            size="small"
            @change="handleQuery"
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
        <el-form-item
          label-width="100px"
          label="售后类型"
          prop="type"
          v-if="isSeniorFlg"
        >
          <el-select
            v-model="queryParams.types"
            placeholder="请选择售后类型"
            multiple
            collapse-tags
            clearable
            filterable
            size="small"
            style="width: 220px;"
            @change="handleQuery"
          >
            <el-option
              v-for="item in afterSalesTypeOptions"
              :key="item.dictValue"
              :label="item.dictLabel"
              :value="item.dictValue"
            />
          </el-select>
        </el-form-item>
        <el-form-item
          label-width="80px"
          label="结算情况"
          prop="billAbnormal"
          v-if="isSeniorFlg"
        >
          <el-select
            v-model="queryParams.billAbnormal"
            placeholder="请选择结算情况"
            clearable
            size="small"
            @change="handleQuery"
          >
            <el-option label="结算成功" value="1"></el-option>
            <el-option label="结算失败" value="0"></el-option>
            <el-option label="无需结算" value="4"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="对账财务" v-if="isSeniorFlg">
          <el-select
            size="small"
            v-model="queryParams.billBy"
            filterable
            multiple
            collapse-tags
            clearable
            @change="handleQuery"
          >
            <el-option
              v-for="item in billByOptions"
              :key="item.userId"
              :label="item.nickName"
              :value="item.nickName"
            />
          </el-select>
        </el-form-item>
        <el-form-item
          v-if="isSeniorFlg"
          label-width="100px"
          label="是否首次出单"
          prop="isFirstAppear"
        >
          <el-select
            v-model="queryParams.isFirstAppear"
            placeholder="请选择"
            clearable
            size="small"
            @change="handleQuery"
          >
            <el-option label="是" value="1"></el-option>
            <el-option label="否" value="0"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="邮编">
          <el-input
            type="text"
            v-model="queryParams.zipCode"
            size="small"
            placeholder="请输入邮编"
            clearable
            @keyup.enter.native="handleQuery"
          ></el-input>
        </el-form-item>
        <el-form-item label="Location" prop="type">
          <el-select
            v-model="queryParams.location" class="width100"
            placeholder="请选择"
            clearable size="small" @change="handleQuery">
            <el-option
              v-for="item in locationTypeOptions"
              :key="item.dictValue"
              :label="item.dictLabel"
              :value="item.dictValue"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="归档订单" v-if="isSeniorFlg">
          <el-switch
            v-model="queryParams.isArchive"
            active-text="是"
            inactive-text="否"
          ></el-switch>
        </el-form-item>

        <el-form-item style="margin-right: 0">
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
      <div ref="boxCeilingRef" style="margin-top: 5px">
        <!--  功能按钮区 -->
        <div style="margin: 0 0 10px 0" ref="FunButtonConter">
          <el-button type="primary" plain size="mini" @click="generateBill" :disabled="createBillLoading || isArchiveToolbarDisabled" :loading="createBillLoading"
            >生成账单</el-button
          >
          <el-button
            type="primary"
            plain
            size="mini"
            @click="recalculateSelectedOrders"
            :disabled="isArchiveToolbarDisabled"
            >手动重算费用</el-button
          >
          <!-- <el-button type="primary" plain size="mini" @click="updateOrder"
            >按单号拉取订单</el-button
          > -->
          <!-- <el-button
            type="primary"
            plain
            size="mini"
            @click="fixedPriceGenerate(multipleSelection)"
            >批量生成一口价</el-button
          > -->
          <el-button
            type="primary"
            plain
            size="mini"
            @click="markInvalidHandle(multipleSelection)"
            :disabled="isArchiveToolbarDisabled"
            >标记无效</el-button
          >
          <el-button type="primary" plain size="mini" @click="exportBill"
            >导出</el-button
          >
          <el-button type="primary" plain size="mini" @click="handleBatchModify" :disabled="isArchiveToolbarDisabled"
            >批量修改</el-button
          >

          <RightToolbar class="rbarButton-box-icon ml8"  :showRefresh="false" :search="false"
                        :columns="columns"
                        :showColumnsType = "'transfer'"
                        @rightBarChangeById="rightBarChangeById"
          ></RightToolbar>
          <ExportCurrencySelect v-model="exportTargetCurrency" />
        </div>
        <!-- 列表切换 -->
        <div class="tabsrelave">
          <el-tabs v-model="activeName" @tab-click="handleClick">
            <el-tab-pane label="全部" name=""></el-tab-pane>
            <el-tab-pane label="已结算" name="1"></el-tab-pane>
            <el-tab-pane label="已完结" name="2"> </el-tab-pane>
            <el-tab-pane label="无效" name="3"></el-tab-pane>
          </el-tabs>
          <el-popover
            v-if="isShowCgbz"
            class="tabsrelave-box"
            placement="top-start"
            popper-class="poperbox"
            trigger="hover"
            @show="handleHoverPopver"
          >
            <template #default>
              {{ popoverContent  }}
            </template>
            <el-button type="text" slot="reference"> {{ tableData[0].cusCode + ': ' }}采购备注</el-button>
          </el-popover>
        </div>


      </div>
      <!-- 列表 max-height="465px" -->
      <!--    <virtual-list :size="40" :remain="10" :bench="10">-->
      <el-table
        v-loading="loading"
        :data="tableData"
        ref="mainTableRef"
        :height="tableHeight"
        highlight-selection-row
        :class="['billcolumnhead-self', 'tbls-box', { 'archive-table-readonly': isArchiveRowDisabled }]"
        @selection-change="handleSelectionChange"
        @select-all="handleSelectAll"
      >
        <el-table-column
          type="selection"
          fixed="left"
          width="55"
          :selectable="isRowSelectable"
        ></el-table-column>
        <el-table-column
          label="客户"
          align="center"
          prop="cusCode"
          width="120"
          :show-overflow-tooltip="true"
          :key="columns[0].key" v-if="columns[0].visible"
        >
          <template slot-scope="scope">
            <p class="pd0-mg0">{{ scope.row.cusCode }}</p>
          </template>
        </el-table-column>
        <el-table-column
          label="订单|平台单号|售后"
          align="center"
          width="220"
          :show-overflow-tooltip="true"
          :key="columns[1].key" v-if="columns[1].visible"
        >
          <template slot-scope="scope">
            <div>
              <img v-if="scope.row.location === 'US'" style="width:20px;height:20px;vertical-align: sub;margin-right: 2px;" src="../../../../assets/images/hwcIcon.png"></img>
              <span>{{ scope.row.orderNo }} </span>
              <br />
              <span>{{ scope.row.outerOrderNo }}</span
              ><br />
              <span style="color: #F56C6C">{{ scope.row.afterSaleOrderNo }}</span>
            </div>


          </template>
        </el-table-column>
        <el-table-column
          label="店铺|别名"
          align="center"
          width="200"
          :show-overflow-tooltip="true"
          :key="columns[2].key" v-if="columns[2].visible"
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
          :key="columns[3].key" v-if="columns[3].visible"
        />
        <el-table-column
          label="一口价id"
          align="center"
          prop="fixedPriceId"
          width="120"
          :show-overflow-tooltip="true"
          :key="columns[4].key" v-if="columns[4].visible"
        />

        <el-table-column
          label="仓库SKU数量"
          align="center"
          width="100"
          :show-overflow-tooltip="true"
          :key="columns[5].key" v-if="columns[5].visible"
        >
          <template slot-scope="scope">
            <span>{{ scope.row.stockSkuTotal }}</span>
          </template>
        </el-table-column>
        <el-table-column
          label="仓库SKU"
          align="center"
          width="200"
          :show-overflow-tooltip="true"
          :key="columns[6].key" v-if="columns[6].visible"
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
              @click="handleOpenEend(scope.row)"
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
          label="款式信息"
          align="center"
          prop="styleCodes"
          width="120"
          :show-overflow-tooltip="true"
          :key="columns[7].key" v-if="columns[7].visible"
        />
        <el-table-column
          label="平台SKU数量"
          align="center"
          width="100"
          :show-overflow-tooltip="true"
          :key="columns[8].key" v-if="columns[8].visible"
        >
          <template slot-scope="scope">
            <span>{{ scope.row.platSkuTotal }}</span>
          </template>
        </el-table-column>
        <el-table-column
          label="平台SKU"
          align="center"
          width="200"
          :show-overflow-tooltip="true"
          :key="columns[9].key" v-if="columns[9].visible"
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
          :key="columns[10].key" v-if="columns[10].visible"
        >
          <template slot-scope="scope">
            <span>{{ scope.row.countryCode }}</span>
            <span v-show="scope.row.zipCode">/ {{ scope.row.zipCode }}</span>
            <br />
            <span>{{ scope.row.country }}</span>
          </template>
        </el-table-column>
        <el-table-column label="订单重量(kg)" align="center" width="120" :key="columns[11].key" v-if="columns[11].visible">
          <template slot-scope="scope">
            <div v-if="scope.row.isEditing">
              <img v-if="scope.row.weightType === 1"  style="width:14px;height:14px;vertical-align: text-bottom;margin-right: 2px;margin-bottom: 2px;" src="../../../../assets/images/pzIcon.png"></img>
              <el-input
                style="width: 80px"
                type="number"
                class="no-spinner"
                size="mini"
                v-model="scope.row.weight"
                @change="edit(scope.row)"
              ></el-input>
              </div>
            <div v-else>
              <img v-if="scope.row.weightType === 1"  style="width:14px;height:14px;vertical-align: text-bottom;margin-right: 2px;margin-bottom: 2px;" src="../../../../assets/images/pzIcon.png"></img>
              <span >{{ scope.row.weight }}</span>
            </div>

          </template>
        </el-table-column>
        <el-table-column label="最终重量(kg)" align="center" width="120" :key="columns[12].key" v-if="columns[12].visible">
          <template slot-scope="scope">
            <span>{{ scope.row.weightFinal }}</span>
            <!-- <el-input
              style="width: 80px"
              type="number"
              class="no-spinner"
              size="mini"
              v-if="scope.row.isEditing"
              v-model="scope.row.weightFinal"
              @change="edit(scope.row)"
            ></el-input>
            <span v-else>{{ scope.row.weightFinal }}</span> -->
          </template>
        </el-table-column>
        <el-table-column
          label="订单发货渠道"
          align="center"
          width="240"
          :show-overflow-tooltip="true"
          :key="columns[13].key" v-if="columns[13].visible"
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
          :key="columns[14].key" v-if="columns[14].visible"
        >
          <template slot-scope="scope">
            <span>{{ scope.row.shippingMethodCnCalc }}</span
            ><br />
            <span style="color: #F69A3C;">({{ scope.row.shippingLevel || '无' }}) </span>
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
          :key="columns[15].key" v-if="columns[15].visible"
        />
        <el-table-column
          label="运费模板"
          align="center"
          width="220"
          :show-overflow-tooltip="true"
          :key="columns[16].key" v-if="columns[16].visible"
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
        <el-table-column label="订单申报金额" align="center" width="180" :key="columns[17].key" v-if="columns[17].visible">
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
          :key="columns[18].key" v-if="columns[18].visible"
        />
        <el-table-column
          label="创建时间"
          align="center"
          prop="createAt"
          width="160"
          :show-overflow-tooltip="true"
          :key="columns[19].key" v-if="columns[19].visible"
        />
        <el-table-column
          label="审核时间"
          align="center"
          prop="reviewAt"
          width="160"
          :show-overflow-tooltip="true"
          :key="columns[20].key" v-if="columns[20].visible"
        />
        <el-table-column
          label="币种"
          align="center"
          prop="currency"
          width="120"
          :show-overflow-tooltip="true"
          :key="columns[21].key" v-if="columns[21].visible"
        />
        <el-table-column label="产品费" align="center" width="120" :key="columns[22].key" v-if="columns[22].visible">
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
        <el-table-column label="备货产品费" align="center" width="120" :key="columns[23].key" v-if="columns[23].visible">
          <template slot-scope="scope">
            <span>{{ scope.row.stockedProductFee }}</span>
          </template>
        </el-table-column>
        <el-table-column label="打包费" align="center" width="120" :key="columns[24].key" v-if="columns[24].visible">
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
        <el-table-column label="定制费" align="center" width="120" :key="columns[25].key" v-if="columns[25].visible">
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
        <el-table-column label="操作费" align="center" width="120" :key="columns[26].key" v-if="columns[26].visible">
          <template slot-scope="scope">
            <el-input
              style="width: 80px"
              type="number"
              class="no-spinner"
              v-if="scope.row.isEditing"
              size="mini"
              v-model.number="scope.row.operateCost"
              @change="edit(scope.row)"
            ></el-input>
            <span v-else>{{ scope.row.operateCost }}</span>
          </template>
        </el-table-column>
        <el-table-column label="续件费" align="center" width="120" :key="columns[27].key" v-if="columns[27].visible">
          <template slot-scope="scope">
            <el-input
              style="width: 80px"
              type="number"
              class="no-spinner"
              v-if="scope.row.isEditing"
              size="mini"
              v-model.number="scope.row.stepCost"
              @change="edit(scope.row)"
            ></el-input>
            <span v-else>{{ scope.row.stepCost }}</span>
          </template>
        </el-table-column>
        <el-table-column label="税费" align="center" width="180" :key="columns[28].key" v-if="columns[28].visible">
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
        <el-table-column label="运费" align="center" width="235" :key="columns[29].key" v-if="columns[29].visible">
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
            <p
              v-else
              :style="{ color: scope.row.shippingCost == 0 ? 'red' : '' }"
            >
              {{ scope.row.shippingCost }}
            </p>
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
          label="附加费"
          align="center"
          width="120"
          prop="additionalFee"
          :key="columns[39].key" v-if="columns[39].visible"
        >
          <template slot-scope="scope">
            <EditableCell
              :inputValue="scope.row.additionalFee"
              :readonly="isArchiveRowDisabled"
              @hdBlur="handleAdifeeBlur($event, scope.row, 'additionalFee')"
            ></EditableCell>
          </template>
        </el-table-column>
        <el-table-column
          label="总费用"
          align="center"
          width="120"
          prop="totalCost"
          :key="columns[30].key" v-if="columns[30].visible"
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
        <el-table-column label="状态" width="120" align="center" prop="status" :key="columns[31].key" v-if="columns[31].visible" />
        <el-table-column
          label="是否有货"
          align="center"
          prop="hasGoods"
          width="120"
          :key="columns[32].key" v-if="columns[32].visible"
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
          :key="columns[33].key" v-if="columns[33].visible"
        />
        <el-table-column
          label="结算备注"
          align="center"
          prop="remark"
          width="180"
          :show-overflow-tooltip="true"
          :key="columns[37].key" v-if="columns[37].visible"
        >
        <template slot-scope="scope">
            <div v-if="scope.row.isEditing">
              <el-input
                style="width: 100px"
                class="no-spinner"
                size="mini"
                v-model="scope.row.remark"
                @change="edit(scope.row)"
              ></el-input>
              </div>
            <div v-else>
              <span >{{ scope.row.remark }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column
          label="账单批次号"
          align="center"
          prop="billGroupNo"
          width="180"
          :show-overflow-tooltip="true"
          :key="columns[34].key" v-if="columns[34].visible"
        />
        <el-table-column label="对账财务" align="center" prop="billBy" :key="columns[35].key" v-if="columns[35].visible" />
        <el-table-column
          label="账单生成时间"
          align="center"
          prop="billAt"
          width="180"
          :key="columns[36].key" v-if="columns[36].visible"
        />
        <el-table-column
          label="修改时间"
          align="center"
          prop=""
          width="180"
          :show-overflow-tooltip="true"
          :key="columns[38].key" v-if="columns[38].visible"
        >
        <template slot-scope="scope">
          <div>{{scope.row.gmtModified}}</div>
        </template>
        </el-table-column>
        <el-table-column
          fixed="right"
          label="操作"
          align="center"
          width="220"
          class-name="small-padding fixed-width"
        >
          <template slot-scope="scope">
            <template v-if="!isArchiveRowDisabled">
              <el-button
                v-show="!(scope.row.isAbandon)"
                size="small"
                type="text"
                @click="edit(scope.row)"
                >{{ scope.row.isEditing ? "保存" : "编辑" }}</el-button
              >
              <!-- <el-button slot="reference" size="mini" type="text"
                         v-show="!scope.row.isAbandon && scope.row.isFirstAppear"
                         @click="fixedPriceGenerateByItem(scope.row)"
                >生成一口价</el-button
              > -->
              <el-button
                v-show="!scope.row.isAbandon"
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
            <span v-else>—</span>
          </template>
        </el-table-column>
      </el-table>
      <!--    </virtual-list>-->
      <!-- 分页 -->
      <div class="width100 fixpagenation">
        <pagination
          :total="total"
          :page.sync="queryParams.current"
          :page-sizes="pageSizes"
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

      <!-- 订单号，物流单号，售后单号多选弹窗 -->
      <MulSearchDialog
        mulTitle="批量查询"
        :show.sync="mulSearchDialogData.show"
        @save="saveMulSearch"
      ></MulSearchDialog>

      <!-- 按单号拉取订单 -->
      <MulSearchDialog
        mulTitle="按单号拉取订单"
        ref="updateOrderDialogRefs"
        :show.sync="updateOrderDialogData.show"
        @save="saveUpdateOrder"
      ></MulSearchDialog>
      <!--批量修改 -->
      <batchModify
        :show="batchModifyInfo.show"
        :paramsInfo="batchModifyInfo.formInfo"
        @handleClose="batchModifyClose"
      ></batchModify>
      <!-- 批量生成一口价财务提示弹窗 -->
      <!-- 生成一口价提示弹窗 -->
      <FixedPriceTipDialog
        :show.sync="fixedPriceTipDialog.show"
        :tipData="fixedPriceTipDialog.tipData"
        @confirm="handleFixedPriceTipConfirm"
        @cancel="handleFixedPriceTipCancel"
      />
    </div>
  </template>

  <script>
  import { listUser } from "@/api/system/user";
  import { listCountry } from "@/api/product/country";
  import {
    billOrderApi,
    abandonBillApi,
    activeBillApi,
    reCalcApi,
    fixedPriceGenerateApi,
    fixedPriceGeneratePromptApi,
    createBillApi,
    exportBillApi,
    updateBillListApi,
    updateOrderApi,
    getCusBillOrderApi
  } from "@/api/billManage/billDetails";
  import ExportCurrencySelect from "@/components/ExportCurrencySelect";
  import {
    listMerchantApi,
    listStoreApi,
    listShipTplApi,
    listShippingMethodApi
  } from "@/api/pub/pubApi";
  import SyncOrdersDialog from "./syncOrdersDialog";
  import CreateBillDialog from "./createBillDialog";
  import MulSearchDialog from "./mulSearchDialog";
  import FixedPriceTipDialog from "./fixedPriceTipDialog.vue";
  import batchModify from "./batchModify.vue";
  import {quotationPurchaseNoteById} from  '@/api/productLib/quotation'
  import EditableCell
  from "@/components/PageComponents/editableCell.vue";
  import { handleTableLRMove } from "@/utils/index";
  // import VirtualList from 'vue-virtual-scroll-list';
  export default {
    components: {
      SyncOrdersDialog,
      CreateBillDialog,
      MulSearchDialog,
      batchModify,
      EditableCell,
      FixedPriceTipDialog,
      ExportCurrencySelect,
    },
    data() {
      return {
        exportTargetCurrency: '',
        popoverContent: '',
        isAllCountry: false, // 是否全选国家
        isAllCountryData: [], // 全选国家数据 用于实现下拉的是否全选
        tableHeight: 100,
        isSeniorFlg: true, // 是否展开高级搜索
        loading: false, // 加载
        total: 0,
        pageSizes: [100, 200, 300],
        queryParams: {
          current: 1,
          size: 100,
          cusIds: [],
          types: "", // 售后类型
          isSend: false, // 是否为订单结算
          // skuType: '1', // 1:库存sku 2.平台sku
          storeIds: "",
          orderNoType: "1", // 1:订单号，2物流单号，3 平台单号，4库存sku，5平台sku 6.售后单号 7.账单批次号
          isFirstAppear: "",
          shipTplIds: "",
          shippingMethods: "",
          timeType: "1", // 时间类型 1审核时间 2 付款时间
          billAbnormal: "",
          hasGoods: "",
          sku: "", // sku值
          occurdateTime: "",
          number: "", // 单号
          billBy: "",
          zipCode: "",
          occurDateTimeStart: "", // 审核开始时间
          occurDateTimeEnd: "", // 审核结束时间
          location: '',
          isArchive: false,
        },
        cloneQueryParams: {},
        merchantOptions: [],
        storeOptions: [],
        billByOptions: [],
        shipTplOptions: [], // 运费模板
        shipMethodOptions: [], // 发货方式
        tableData: [], // 列表数据
        isArchiveList: false, // 当前列表是否为归档查询结果（与开关状态解耦）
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
          { label: "售后单号", command: "6" },
          { label: "账单批次号", command: "7" },
          { label: "一口价ID", command: "8" },
          { label: "款式信息", command: "9" },
          { label: "结算备注", command: "10" },
        ],
        selectTimeTypes: [
          { label: "审核时间", command: "1" },
          { label: "付款时间", command: "2" },
          { label: "创建时间", command: "3" },
          { label: "账单生成时间", command: "4" },
          { label: "售后结算时间", command: "5" },
        ],
        labelObj: {
          // skuType: '仓库SKU',
          orderNoType: "订单号",
          timeType: "审核时间"
        },
        dateRange: [], // 审核、付款时间数据
        countryList: [],
        bindCountryList: [],
        activeName: "", // tab切换
        multipleSelection: [],
        syncOrdersDialogData: {
          show: false
        },
        mulSearchDialogData: {
          show: false
        },
        updateOrderDialogData: {
          show: false
        },
        createBillDialogData: {
          show: false,
          billAns: {}
        },
        placeholderVal: "回车Enter批量搜索",
        orderNos: [],
        ids: [],
        batchModifyInfo: {
          show: false,
          formInfo: null
        },
        locationTypeOptions:[],// location 海外仓/国内仓
        // 表头列
        columns:[
          { key: 0, label: `客户`, visible: true },
          { key: 1, label: `订单|平台单号|售后`, visible: true },
          { key: 2, label: `店铺|别名`, visible: true },
          { key: 3, label: `类型`, visible: true },
          { key: 4, label: `一口价ID`, visible: true },
          { key: 5, label: `仓库SKU数量`, visible: true },
          { key: 6, label: `仓库SKU`, visible: true },
          { key: 7, label: `款式信息`, visible: true },
          { key: 8, label: `平台SKU数量`, visible: true },
          { key: 9, label: `平台SKU`, visible: true },
          { key: 10, label: `国家`, visible: true },
          { key: 11, label: `订单重量`, visible: true },
          { key: 12, label: `最终重量`, visible: true },
          { key: 13, label: `订单发货渠道`, visible: true },
          { key: 14, label: `计费渠道`, visible: true },
          { key: 15, label: `物流单号`, visible: true },
          { key: 16, label: `运费模板`, visible: true },
          { key: 17, label: `订单申报金额`, visible: true },
          { key: 18, label: `付款时间`, visible: true },
          { key: 19, label: `创建时间`, visible: true },
          { key: 20, label: `审核时间`, visible: true },
          { key: 21, label: `币种`, visible: true },
          { key: 22, label: `产品费`, visible: true },
          { key: 23, label: `备货产品费`, visible: true },
          { key: 24, label: `打包费`, visible: true },
          { key: 25, label: `定制费`, visible: true },
          { key: 26, label: `操作费`, visible: true },
          { key: 27, label: `续件费`, visible: true },
          { key: 28, label: `税费`, visible: true },
          { key: 29, label: `运费`, visible: true },
          { key: 30, label: `总费用`, visible: true },
          { key: 31, label: `状态`, visible: true },
          { key: 32, label: `是否有货`, visible: true },
          { key: 33, label: `异常信息`, visible: true },
          { key: 34, label: `账单批次号`, visible: true },
          { key: 35, label: `对账财务`, visible: true },
          { key: 36, label: `账单生成时间`, visible: true },
          { key: 37, label: `结算备注`, visible: true },
          { key: 38, label: `修改时间`, visible: true },
          { key: 39, label: `附加费`, visible: true },
        ], // 表头
        // 生成一口价提示弹窗数据
        fixedPriceTipDialog: {
          show: false,
          tipData: []
        },
        afterSalesTypeOptions:[], // 售后类型下拉列表
        createBillLoading:false, // 生成账单loading
      };
    },
    methods: {
      handleOpenEend(row) {
        row.isExpand = !row.isExpand;
        this.resetPageHeight();
      },
      isRowSelectable() {
        return !this.isArchiveRowDisabled;
      },

      // 发货方式筛选
      handleFilterByshippingMethods(query) {
        if (query !== "") {
          this.isAllCountryData = this.shipMethodOptions.filter(item => {
            return (
              item.smNameCn.toLowerCase().includes(query.toLowerCase()) ||
              item.smCode.toLowerCase().includes(query.toLowerCase())
            );
          });
        } else {
          this.isAllCountryData = this.shipMethodOptions;
        }
      },
      //发货方式国家是否全选
      handleChekAllCountry(val) {
        if (val) {
          this.queryParams.shippingMethods = this.isAllCountryData.map(
            item => item.smCode
          );
        } else {
          this.queryParams.shippingMethods = [];
        }
        this.resetPageHeight();
      },
      // 清空发货渠道方式
      handleClear(){
        console.log('清空');
        this.isAllCountry =false;
        this.handleFilterByshippingMethods('');
      },

      // 下拉回车事件
      handleEntByKey(e) {
        e.stopPropagation();
        console.log(e);
      },

      getList() {
        const params = Object.assign({}, this.queryParams);
        // this.convertArraysToStrings(params)
        const reservedKeys = ['isSend'];
        for (const key in params) {
          if (params[key] == "" && !reservedKeys.includes(key)) {
            delete params[key];
          }
        }
        if (!params.isArchive) {
          delete params.isArchive;
        }
        const isArchiveRequest = !!params.isArchive;
        // params.isSend = false;
        this.loading = true;
        this.$nextTick(() => {
          billOrderApi(params)
            .then(res => {
              this.loading = false;
              this.isArchiveList = isArchiveRequest;
              this.tableData = res.data.records;
              this.total = parseInt(res.data.total);
              this.tableData = this.tableData.map(obj => ({
                ...obj,
                isEditing: false,
                isExpand: false,
                isExpand1: false
              }));
            })
            .catch(err => {
              this.loading = false;
            });
        });
        // this.tableData = this.tableData.map(obj =>({...obj, isEditing:false,isExpand:false}))
      },
      handleQuery() {
        this.queryParams.current = 1;
        this.getList();
        this.resetPageHeight();
      },
      countryDataFilter(val) {
        this.value = val;
        if (val) {
          this.bindCountryList = this.countryList.filter(item => {
            if (
              item.countryNameCN.indexOf(val) > -1 ||
              item.countryCode.toUpperCase().indexOf(val.toUpperCase()) > -1
            ) {
              return true;
            }
          });
        } else {
          this.bindCountryList = this.countryList;
        }
      },
      // 获取国家
      async getCountry() {
        const resp = await listCountry();
        this.countryList = resp.data;
        this.bindCountryList = resp.data;
      },
      // 回车批量（订单号，物流单号，售后单号支持多选）
      mulHandleQuery(val) {
        if (!val && ["1", "2","3","6"].includes(this.queryParams.orderNoType)) {
          this.mulSearchDialogData.show = true;
        } else {
          this.handleQuery();
        }
      },
      saveMulSearch(data) {
        this.queryParams.number = data.replace(/[，\n]/g, ",");
        this.handleQuery();
        this.mulSearchDialogData.show = false;
      },
      resetQuery() {
        this.resetForm("queryForm");
        this.queryParams.occurDateTimeStart = "";
        this.queryParams.occurDateTimeEnd = "";
        this.queryParams = this._.cloneDeep(this.cloneQueryParams);
        this.labelObj.timeType = "审核时间";
        this.labelObj.orderNoType = "订单号";
        this.handleQuery();
        this.resetPageHeight();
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
      // 获取对账财务列表
      getBillByOptions() {
        listUser().then(response => {
          this.billByOptions = response.rows;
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
          this.isAllCountryData = res.data;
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
        if (["1", "2","3", "6"].includes(command.command)) {
          this.placeholderVal = "回车Enter批量搜索";
        } else {
          this.placeholderVal = "请输入相应内容";
        }
      },
      handleSelectAll() {
        if (this.isArchiveRowDisabled) {
          this.$nextTick(() => {
            if (this.$refs.mainTableRef) {
              this.$refs.mainTableRef.clearSelection();
            }
            this.multipleSelection = "";
          });
        }
      },
      handleSelectionChange(data) {
        if (this.isArchiveRowDisabled) {
          this.$nextTick(() => {
            if (this.$refs.mainTableRef) {
              this.$refs.mainTableRef.clearSelection();
            }
            this.multipleSelection = "";
          });
          return;
        }
        this.multipleSelection = data.map(item => item.id).join(",");
      },
      // 生成账单
      generateBill() {
        const params = Object.assign({}, this.queryParams);
        // this.updateDateRange(params, "occurDateTimeStart", "occurDateTimeEnd");
        const reservedKeys = ['isSend'];
        for (const key in params) {
          if (params[key] == "" && !reservedKeys.includes(key)) {
            delete params[key];
          }
        }
        const excludeFields = ["current", "size", "orderNoType", "timeType","isSend"];
        const result = this.checkRequiredFields(params, excludeFields);
        if (this.multipleSelection.length == 0 && !result) {
          this.$message.warning("请选择要生成账单的订单");
        } else {
          this.$confirm('请确认要生成账单吗？', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          const billParams =
            this.multipleSelection == ""
              ? params
              : { ids: this.multipleSelection.split(",") };
          this.createBillLoading = true;
          createBillApi(billParams).then(res => {
            this.createBillDialogData.billAns = res.data;
            this.createBillDialogData.show = true;
          }).finally(()=>{
            this.createBillLoading = false;
          });
        });
        }
      },
      // 导出
      exportBill() {
        const params = Object.assign({}, this.queryParams);
        // this.updateDateRange(params, "occurDateTimeStart", "occurDateTimeEnd");
        const reservedKeys = ['isSend'];
        for (const key in params) {
          if (params[key] == "" && !reservedKeys.includes(key)) {
            delete params[key];
          }
        }
        if (!params.isArchive) {
          delete params.isArchive;
        }
        const excludeFields = ["current", "size", "orderNoType", "timeType","isSend"];
        const result = this.checkRequiredFields(params, excludeFields);
        if (this.multipleSelection.length == 0 && !result) {
          this.$message.warning("请选择要导出的账单");
        } else {
          const exportParams =
            this.multipleSelection == ""
              ? { ...params, targetCurrency: this.exportTargetCurrency }
              : { ids: this.multipleSelection.split(","), targetCurrency: this.exportTargetCurrency, isArchive: this.queryParams.isArchive || undefined };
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
        if (this.isArchiveRowDisabled) {
          return;
        }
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
        if (this.isArchiveRowDisabled) {
          return;
        }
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
        if (this.isArchiveRowDisabled) {
          return;
        }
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
        let _this = this;
        const params = Object.assign({}, this.queryParams);
        // this.updateDateRange(params, "occurDateTimeStart", "occurDateTimeEnd");
        const reservedKeys = ['isSend'];
        for (const key in params) {
          if (params[key] == "" && !reservedKeys.includes(key)) {
            delete params[key];
          }
        }
        const excludeFields = ["current", "size", "orderNoType", "timeType","isSend"];
        const result = this.checkRequiredFields(params, excludeFields);
        if (this.multipleSelection.length == 0 && !result) {
          this.$message.warning("请选择要重算的订单");
          return;
        } else {
          this.$message.success("订单重算中,请稍后刷新查看");
          const reCalcParams =
            this.multipleSelection == ""
              ? params
              : { ids: this.multipleSelection.split(",") };
          reCalcApi(reCalcParams).then(res => {
            _this.getList();
            const notMessage = this.$notify({
              title: "提示",
              type: "success",
              message: "订单重算成功!",
              customClass: "notibox-content",
              duration: 0,
              onClick: () => {
                notMessage.close();
              }
            });
          });
          this.$refs.mainTableRef.clearSelection();
        }
      },
      updateOrder() {
        if (this.multipleSelection.length == 0 || !this.multipleSelection) {
          this.updateOrderDialogData.show = true;
          return;
        } else {
          this.$message.success("订单更新需要些时间，耐心等待");
        }
        updateOrderApi({ ids: this.multipleSelection.split(",") }).then(res => {
          const notMessage = this.$notify({
            title: "提示",
            type: "success",
            message: "订单更新成功!",
            customClass: "notibox-content",
            duration: 0,
            onClick: () => {
              notMessage.close();
            }
          });
          this.$refs.mainTableRef.clearSelection();
        });
      },
      saveUpdateOrder(data) {
        this.orderNos = data.replace(/[，\n]/g, ",").split(",");
        this.$message.warning("订单更新需要些时间，耐心等待");
        updateOrderApi({ orderNos: this.orderNos }).then(res => {
          const notMessage = this.$notify({
            title: "提示",
            type: "success",
            message: "订单更新成功!",
            customClass: "notibox-content",
            duration: 0,
            onClick: () => {
              notMessage.close();
            }
          });
          this.updateOrderDialogData.show = false;
          this.orderNos = "";
          this.$refs.updateOrderDialogRefs.closeLoading();
        });
      },
      // 批量生成一口价
      // fixedPriceGenerate() {
      //   const params = Object.assign({}, this.queryParams);
      //   for (const key in params) {
      //     if (params[key] == "") {
      //       delete params[key];
      //     }
      //   }
      //   const excludeFields = ["current", "size", "orderNoType", "timeType"];
      //   const result = this.checkRequiredFields(params, excludeFields);
      //   if (this.multipleSelection.length == 0 && !result) {
      //     this.$message.warning("请选择要生成一口价的订单");
      //     return;
      //   } else {
      //       const fixedPriceParams =
      //       this.multipleSelection == ""
      //           ? params
      //           : { ids: this.multipleSelection.split(",") };
      //       fixedPriceGeneratePromptApi(fixedPriceParams).then(res => {
      //         if (res.data && res.data.length > 0) {
      //           this.fixedPriceTipDialog.tipData = res.data;
      //           this.fixedPriceTipDialog.show = true;
      //         } else {
      //           this.$message.warning("暂无数据");
      //         }
      //       })

      //         // fixedPriceGenerateApi(fixedPriceParams).then(res => {
      //         //   this.$message.success("生成一口价成功");
      //         //   this.handleQuery();
      //         // });
      //   }
      // },
      // 财务提示确认
      handleFixedPriceTipConfirm() {
        const params = Object.assign({}, this.queryParams);
        const reservedKeys = ['isSend'];
        for (const key in params) {
          if (params[key] == "" && !reservedKeys.includes(key)) {
            delete params[key];
          }
        }
        const fixedPriceParams =
          this.multipleSelection == ""
            ? params
            : { ids: this.multipleSelection.split(",") };

        fixedPriceGenerateApi(fixedPriceParams).then(res => {
          this.$message.success("生成一口价成功");
          this.handleQuery();
          this.fixedPriceTipDialog.show = false;
        });
      },

      // 处理生成一口价提示弹窗取消
      handleFixedPriceTipCancel() {
        this.fixedPriceTipDialog.show = false;
      },
      // 表格里面生成一口价
      // fixedPriceGenerateByItem(item) {
      //   this.$confirm("是否确认生成一口价模板?", "提示", {
      //     confirmButtonText: "确定",
      //     cancelButtonText: "取消",
      //     type: "warning"
      //   })
      //     .then(() => {
      //       let params = {
      //         ids: [item.id]
      //       };
      //       fixedPriceGenerateApi(params).then(res => {
      //         this.$message.success("生成一口价成功");
      //         this.handleQuery();
      //       })
      //     })
      // },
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
          row.shippingCost === '' || row.shippingCost === null || row.shippingCost === undefined ||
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

      // 高级检索按钮展开/收起
      handleToggleSenior() {
        this.isSeniorFlg = !this.isSeniorFlg;
        this.$nextTick(() => {
          let hnum = this.$refs.queryForm.$el.offsetHeight;
          this.tableHeight = `calc(100vh - ${323 + hnum}px)`;
          this.$refs.mainTableRef.doLayout();
        });
      },
      // 选择客户后获取该客户当天待出账的订单
      getCusOrders(row) {
        if (row.length == 1) {
          getCusBillOrderApi({ cusIds: row }).then(res => {
            this.queryParams.orderNoType = "1";
            this.labelObj.orderNoType = "订单号";
            this.queryParams.number = res.data;
            this.handleQuery();
          });
        } else {
          this.handleQuery();
          this.queryParams.orderNoType = "1";
          this.labelObj.orderNoType = "订单号";
          this.queryParams.number = "";
        }
      },
      // 批量修改报价
      handleBatchModify() {
        const params = Object.assign({}, this.queryParams);
        const reservedKeys = ['isSend'];
        for (const key in params) {
          if (params[key] == "" && !reservedKeys.includes(key)) {
            delete params[key];
          }
        }
        const excludeFields = ["current", "size", "orderNoType", "timeType","isSend"];
        const result = this.checkRequiredFields(params, excludeFields);
        if (this.multipleSelection.length == 0 && !result) {
          this.$message.warning("请选择批量修改订单");
          return;
        }
        this.batchModifyInfo.show = true;
        let billParams =
          this.multipleSelection == ""
            ? params
            : { ids: this.multipleSelection.split(",") };
        this.batchModifyInfo.formInfo = billParams;
      },
      batchModifyClose(isFlg) {
        this.batchModifyInfo.show = false;
        this.batchModifyInfo.formInfo = null;
        // isflg = true 执行getlist
        if (isFlg) {
          this.getList();
        }
      },
  // 重置页面高度
      resetPageHeight() {
        let _this = this;
        let t = setTimeout(() => {
          clearTimeout(t);
          let hnum = _this.$refs.queryForm.$el.offsetHeight;
          _this.tableHeight = `calc(100vh - ${323 + hnum}px)`;
          _this.$refs.mainTableRef.doLayout();
        }, 300);
      },
      // 采购备注
      handleHoverPopver(){
        if(this.tableData.length > 0){
          let item = this.tableData[0];
          quotationPurchaseNoteById(item.cusId).then(res=>{
            if(res.data){
              this.popoverContent = res.data;
            }else {
              this.popoverContent = '暂无信息';
            }
          })
        }

      },
      // 获取location字典
      getDictData() {
        this.getDicts('location_type').then(res=>{
          this.locationTypeOptions = res.data;
        });
        this.getDicts('after_sales_type').then(res=>{
          this.afterSalesTypeOptions = res.data;
        });
      },
      // 控制表格展示列
      rightBarChangeById(){
        this.$nextTick(()=>{
          this.$refs.mainTableRef.doLayout()
        })
      },
      // 附加费双击修改确认回调
      handleAdifeeBlur(val, row, keys){
        if (this.isArchiveRowDisabled) {
          return;
        }
        row[keys] = (val?val: '0.00');
        updateBillListApi(row).then(res => {
          this.$message.success("更新成功");
          this.handleQuery();
        });
      },
    },

    mounted() {
      // 动态根据当前屏幕大小计算表格
      window.onresize = () => {
        this.$nextTick(() => {
          let hnum = this.$refs.queryForm.$el.offsetHeight;
          this.tableHeight = `calc(100vh - ${323 + hnum}px)`;
          this.$refs.mainTableRef.doLayout();
        });
      };
    },

    computed: {
      isArchiveToolbarDisabled() {
        return !!this.queryParams.isArchive;
      },
      isArchiveRowDisabled() {
        return this.isArchiveList || !!this.queryParams.isArchive;
      },
      totalCost() {
        return this.tableData.map(row => {
          const totalFee =
            Number(row.productCost) +
            Number(row.packingCost) +
            Number(row.customizedCost) +
            Number(row.tax) +
            Number(row.shippingCost) +
            Number(row.stepCost) +
            Number(row.operateCost)+
            Number(row.additionalFee)
            ;
          return parseFloat(totalFee.toFixed(2));
        });
      },
      // 是否展示采购备注按钮
      isShowCgbz(){
        let isflg = false;
        if(this.tableData.length > 0 && this.queryParams.cusIds && this.queryParams.cusIds.length === 1){
          isflg = true;
        }
        return isflg;
      }
    },
    watch: {
      isArchiveRowDisabled(val) {
        if (val) {
          if (this.tableData && this.tableData.length) {
            this.tableData.forEach(row => {
              if (row.isEditing) {
                this.$set(row, "isEditing", false);
              }
            });
          }
          if (this.$refs.mainTableRef) {
            this.$refs.mainTableRef.clearSelection();
          }
          this.multipleSelection = "";
        }
      },
      $route: {
        handler(newVal, oldVal) {
          if (newVal.query.No) {
            this.queryParams.orderNoType = "7";
            this.labelObj.orderNoType = "账单批次号";
            this.queryParams.number = newVal.query.No;
            this.handleQuery();
            this.$router.replace({ query: {} });
          }
        },
        immediate: true
      }
    },

    created() {
      this.getMerchantOptions();
      this.getStoreOptions();
      this.getCountry();
      // this.getList();
      this.getBillByOptions();
      this.getShipTplOptions();
      this.getShipMethodOptions();
      this.cloneQueryParams = this._.cloneDeep(this.queryParams);
      this.handleToggleSenior();
      this.getDictData();
      // 表格列的显隐控制根据缓存进行调整
      let tableColumns = localStorage.getItem("fiexePriceColumns");
      if (tableColumns) {
        let columnsBylocal = JSON.parse(tableColumns);
        const routName = this.$route.name;
        if(columnsBylocal[routName]){
          const hcColums = columnsBylocal[routName];
          if(hcColums.length < this.columns.length){
            columnsBylocal[routName] = this.columns;
            localStorage.setItem("fiexePriceColumns", JSON.stringify(columnsBylocal));
          }
          this.columns = columnsBylocal[routName];
          this.$nextTick(()=>{
            this.resetPageHeight();
          })
        }

      }
    },
    beforeDestroy() {
      window.onresize = null;
    }
  };
  </script>

  <style lang="scss" scoped>
  .el-dropdown-link {
    cursor: pointer;
    font-size: 14px;
    color: #606266;
    font-weight: 700;
    width: 103px;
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
  .tabsrelave{
    position: relative;
  }
  .tabsrelave-box{
    display: inline-block;
    position: absolute;
    right: 10px;
    top: 0;
    z-index: 999;
  }
  </style>
  <style lang="scss">
  .tbls-box {
    p {
      padding: 0 !important;
      margin: 0 !important;
    }
    .el-table__cell {
      padding: 3px 0 !important;
    }
  }
  .tbls-box.archive-table-readonly {
    .el-table__header-wrapper .el-checkbox {
      pointer-events: none;
      cursor: not-allowed;
      opacity: 0.45;
    }
  }
  .formbox-sty {
    .el-form-item {
      margin-bottom: 5px !important;
    }
  }
  .contryallbox {
    box-sizing: border-box;
    padding-left: 20px;
    .el-divider {
      margin: 8px 0 !important;
    }
  }

  </style>
