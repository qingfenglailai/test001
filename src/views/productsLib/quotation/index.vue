<!--报价单列表管理-->
<template>
  <div class="app-container">
    <el-form
      :model="queryParams"
      ref="queryForm"
      :inline="true"
      class="formbox-sty"
      label-width="75px"
    >
      <el-form-item label="客户">
        <el-select
          v-model="queryParams.cusCodes"
          placeholder="请选择客户"
          clearable
          collapse-tags
          multiple
          filterable
          allow-create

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
      <el-form-item >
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
              @keyup.enter.native="mulHandleQuery(queryParams.nameKeys,'nameKeys')"
            />
          </div>
        </div>
      </el-form-item>
      <el-form-item label="国家" label-width="47px">
        <el-select
          v-model="queryParams.countryCodes"
          :filter-method="countryDataFilter"
          placeholder="请选择国家"
          clearable
          collapse-tags
          multiple
          filterable
          size="small"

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
      <el-form-item label="发货方式" prop="shippingChannel" >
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
          @visible-change="handleOpClose"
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
      <el-form-item label="运费变化" prop="shipFeeChange" v-if="isSeniorFlg">
        <el-select
          v-model="queryParams.shipFeeChange"
          class="width100"
          placeholder="请选择"
          clearable
          size="small"

        >
          <el-option
            v-for="item in shippingChangeOptions"
            :key="item.dictValue"
            :label="item.dictLabel"
            :value="item.dictValue"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="Location" v-if="isSeniorFlg">
        <el-select
          v-model="queryParams.location"
          class="width100"
          placeholder="请选择"
          clearable
          size="small"

        >
          <el-option
            v-for="item in locationTypeOptions"
            :key="item.dictValue"
            :label="item.dictLabel"
            :value="item.dictValue"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="最终重量" prop="weight" v-if="isSeniorFlg">
        <el-input type="text" size="small"   placeholder="请输入最终重量" v-model="queryParams.weight" clearable
                  @keyup.enter.native="handleQuery" ></el-input>
      </el-form-item>

      <el-form-item label="邮编" v-if="isSeniorFlg">
        <el-input type="text" size="small"   placeholder="回车Enter批量搜索" v-model="queryParams.zipCodes" clearable
                  @keyup.enter.native="mulHandleQuery(queryParams.zipCodes,'zipCodes')" ></el-input>
      </el-form-item>
      <el-form-item v-if="isSeniorFlg" label-width="0">
        <div class="display-flex" style="align-items: center;">
          <div style="width: 100px; text-align: right; flex-shrink: 0;">
            <el-dropdown @command="handleProfitRateTypeCommand">
              <span class="el-dropdown-link">
                {{ profitRateSearchLabel
                }}<i class="el-icon-arrow-down el-icon--right"></i>
              </span>
              <el-dropdown-menu slot="dropdown">
                <el-dropdown-item
                  v-for="item in profitRateSearchTypes"
                  :key="item.command"
                  :command="item.command"
                >
                  {{ item.label }}
                </el-dropdown-item>
              </el-dropdown-menu>
            </el-dropdown>
          </div>
          <el-input
            v-model="queryParams.profitMarginStart"
            placeholder="利润率开始值"
            size="small"
            clearable
            style="width: 150px; margin-left: 3px;"
            @keyup.enter.native="handleQuery"
          ></el-input>
          <span style="margin: 0 4px;">~</span>
          <el-input
            v-model="queryParams.profitMarginEnd"
            placeholder="利润率截止值"
            size="small"
            clearable
            style="width: 150px;"
            @keyup.enter.native="handleQuery"
          ></el-input>
          <span style="margin-left: 4px; flex-shrink: 0;">%</span>
        </div>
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

        >
          <el-option
            v-for="item in productAttrOptions"
            :key="item.dictValue"
            :label="item.dictLabel"
            :value="item.dictValue"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="1688链接" v-if="isSeniorFlg">
        <searchByImg
          ref="searchByImgRef"
          :input-value="queryParams.productUrl1688"
          @inputInfo="getInputInfo"
          @imgSrcHandle="getImgBySearch"
          @clearImg="clearImgHandle"
          :placeholder="'请输入1688商品链接'"
          :is-clearable="true"
          :size="'small'"
        ></searchByImg>
      </el-form-item>
      <el-form-item v-if="isSeniorFlg">
        <div class="display-flex">
          <div style="width: 100px; text-align: right">
            <el-dropdown @command="handleCommand1">
              <span class="el-dropdown-link">
                {{ selectNoteLabel
                }}<i class="el-icon-arrow-down el-icon--right"></i>
              </span>
              <el-dropdown-menu slot="dropdown">
                <el-dropdown-item
                  v-for="item in selectNoteTypes"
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
              v-model.trim="queryParams.note"
              placeholder="请输入备注"
              clearable
              size="small"
              @keyup.enter.native="handleQuery"
            />
          </div>
        </div>
      </el-form-item>
      <el-form-item label="商品种类" v-if="isSeniorFlg">
        <el-select
          v-model="queryParams.productCate"
          placeholder="请选择商品种类"
          clearable
          collapse-tags
          filterable
          size="small"

        >
          <el-option
            v-for="item in productTypeOptions"
            :key="item.dictValue"
            :label="item.dictLabel"
            :value="item.dictValue"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="报价员" v-if="isSeniorFlg">
        <el-select
          v-model="queryParams.quotationBy"
          placeholder="请选择报价员"
          clearable
          collapse-tags
          multiple
          filterable
          size="small"

        >
          <el-option
            v-for="item in quoteOptions"
            :key="item.userId"
            :label="item.nickName"
            :value="item.nickName"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="运费模板" v-if="isSeniorFlg">
        <el-select
          v-model="queryParams.tplIds"
          placeholder="请选择运费模板"
          clearable
          collapse-tags
          multiple
          filterable
          class="inpsele-search-width"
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
          v-show="queryParams.status!== '9'"
          v-hasPermi="['quotation:manage:add']"
          @click="handleTableOperate('add', '')"
          >新增报价单</el-button
        >
        <el-button
          type="primary"
          plain
          size="mini"
          @click="handleButtonByType('1')"
          v-show="queryParams.status!== '9'"
          v-hasPermi="['quotation:manage:import']"
          >导入更新报价</el-button
        >
        <el-button
          type="primary"
          plain
          size="mini"
          :loading="completeLoading"
          :disabled="completeLoading"
          @click="handleButtonByType('15')"
          v-show="queryParams.status === '0' && tableType === 'tableConsolidation'"
          v-hasPermi="['quotation:manage:complete']"
          >完成报价</el-button
        >
        <el-button
          type="primary"
          plain
          size="mini"
          :loading="exLoading"
          :disabled="exLoading"
          v-show="queryParams.status !== '0'"
          v-hasPermi="['quotation:manage:output']"
          @click="handleButtonByType('2')"
          >导出报价</el-button
        >
<!--        <el-button-->
<!--          type="primary"-->
<!--          plain-->
<!--          size="mini"-->
<!--          :loading="bgLoading2"-->
<!--          v-hasPermi="['quotation:manage:outpeo']"-->
<!--          @click="handleButtonByType('8')"-->
<!--          >导出客户报价</el-button-->
<!--        >-->

        <el-button
            type="primary"
            plain
            size="mini"
            :loading="exportJSTLoading"
            :disabled="exportJSTLoading"
            v-show="queryParams.status !== '9' && queryParams.status !== '0'"
            v-hasPermi="['quotation:manage:outJST']"
            @click="handleButtonByType('14')"
          >导出为聚水潭SKU</el-button
          >


        <el-button
          type="primary"
          plain
          size="mini"
          :loading="bgLoading2"
          v-show="queryParams.status !== '9' && queryParams.status !== '0'"
          v-hasPermi="['quotation:manage:outpeo']"
          @click="handleButtonByType('3')"
        >导出客户报价</el-button
        >
        <el-button
          type="primary"
          plain
          size="mini"
          v-show="queryParams.status!== '9'"
          v-hasPermi="['quotation:manage:delete']"
          @click="handleButtonByType('4')"
          >删除报价</el-button
        >
        <el-button
          type="primary"
          plain
          size="mini"
          v-show="queryParams.status !== '9' && queryParams.status !== '0' && tableType === 'tableConsolidation'"
          v-hasPermi="['quotation:manage:invalid']"
          @click="handleButtonByType('13')"
          >失效报价</el-button
        >
        <el-button
          type="primary"
          plain
          size="mini"
          v-show="queryParams.status !== '9' && queryParams.status !== '0' && tableType === 'tableConsolidation'"
          v-hasPermi="['quotation:manage:tobs']"
          @click="handleButtonByType('5')"
          >提交BS确认</el-button
        >
        <el-button
          type="primary"
          plain
          size="mini"
          v-show="queryParams.status !== '9' && queryParams.status !== '0'"
          v-hasPermi="['quotation:manage:batmod']"
          @click="handleButtonByType('6')"
          >批量修改</el-button
        >
        <el-button
          type="primary"
          plain
          size="mini"
          v-show="queryParams.status == '2' && queryParams.status!== '9'  && tableType === 'tableConsolidation'"
          v-hasPermi="['quotation:manage:syncPrice']"
          @click="handleButtonByType('9')"
          >同步一口价</el-button
        >
        <el-button
          type="primary"
          plain
          size="mini"
          v-if="queryParams.status === '0' || queryParams.status === '1' || queryParams.status === '2' || queryParams.status === '3' || queryParams.status === '10'"
          v-hasPermi="['quotation:manage:backPrice']"
          @click="handleButtonByType('11')"
          >一键取消改价</el-button
        >
        <el-button
          type="primary"
          plain
          size="mini"
          :loading="noticeBillLoading"
          :disabled="noticeBillLoading"
          v-show="queryParams.status !== '9' && queryParams.status !== '0'"
          v-hasPermi="['quotation:manage:noticeBill']"
          @click="handleButtonByType('10')"
          >通知财务出账</el-button
        >
        <el-button
          type="primary"
          plain
          size="mini"
          :loading="noticeBillLoading"
          :disabled="noticeBillLoading"
          v-show="queryParams.status !== '9' && queryParams.status !== '0'"
          v-hasPermi="['quotation:manage:addAQuote']"
          @click="handleButtonByType('12')"
        >添加多国家报价</el-button
        >
<!--        <el-button-->
<!--          type="primary"-->
<!--          plain-->
<!--          size="mini"-->
<!--          @click="handleButtonByType('7')"-->
<!--          >导入报价需求</el-button-->
<!--        >-->
        <div class="vibtn-box">
          <span
            class="vibtn-item"
            :class="{ 'is-active': tableType === 'tableConsolidation' }"
            @click="changeTableLayout('tableConsolidation')"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 14 14" fill="currentColor">
              <rect x="1" y="1" width="5" height="5" rx="0.8"/>
              <rect x="8" y="1" width="5" height="5" rx="0.8"/>
              <rect x="1" y="8" width="5" height="5" rx="0.8"/>
              <rect x="8" y="8" width="5" height="5" rx="0.8"/>
            </svg>
            合并
          </span>
          <span
            class="vibtn-item"
            :class="{ 'is-active': tableType === 'table' }"
            @click="changeTableLayout('table')"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 14 14" fill="currentColor">
              <rect x="1" y="2" width="12" height="2" rx="1"/>
              <rect x="1" y="6" width="12" height="2" rx="1"/>
              <rect x="1" y="10" width="12" height="2" rx="1"/>
            </svg>
            明细
          </span>
        </div>
        <RightToolbar class="rbarButton-box-icon ml8"  :showRefresh="false" :search="false"
                      :columns="columns"
                      :showColumnsType = "'transfer'"
                      @rightBarChangeById="rightBarChangeById"
        ></RightToolbar>
        <ExportCurrencySelect v-model="exportTargetCurrency" />
      </div>
      <!--切换表格区 -->
      <div class="tabsrelave">
        <el-tabs v-model="queryParams.status" @tab-click="handleTabsClick">
          <el-tab-pane
            v-for="(item, index) in tabsMenus"
            :key="index"
            :name="item.name"
          >
            <template #label>
              <span>{{ item.label }}</span>
              <el-tooltip
                v-if="item.name === '0'"
                content="请完成点击完成报价后解锁报价单更多操作"
                placement="top"
              >
                <i class="el-icon-lock" style="cursor: pointer; color: #409EFF; margin-left: 4px; font-size: 14px;"></i>
              </el-tooltip>
            </template>
          </el-tab-pane>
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
            {{ popoverContent }}
          </template>
          <template #reference>
            <el-button type="text" slot="reference">
              {{ quotationList[0].cusCode + ": " }}采购备注</el-button
            >
          </template>
        </el-popover>
      </div>
    </div>
    <div class="tableBox">
        <el-table
          v-if="tableType === 'tableConsolidation'"
          v-loading="loading"
          :data="quotationList"
          :height="tableHeight"
          highlight-selection-row
          border
          :key="tableKeys"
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
            width="180"
            class-name="czlist-sticky-col czlist-sticky-col-text"
            show-overflow-tooltip
          >
            <template slot-scope="scope">
              <div class="czlist-sticky-inner">
                <p class="text-overflow">{{ scope.row.quotationNo }}</p>
                <!-- <p>{{ scope.row.status === 0 ? "待报价" :(scope.row.status === 1 ? "待确认" : "已报价")  }} </p> -->
                <p style="line-height: 0.9;">{{ statusMap[scope.row.status] }}</p>
                <p v-if="scope.row.subList && scope.row.subList.length > 0 && !scope.row.isExpend" style="color: #409eff; cursor: pointer;font-size: 12px" @click="handleOpenRowItem(scope.row, scope.$index)">
                  展开({{ scope.row.subList.length }})</p>
                <p v-if="scope.row.isExpend" style="color: #409eff; cursor: pointer;"
                  @click="handleCloseRowItem(scope.row, scope.$index)"
                >收起</p>
              </div>
            </template>
          </el-table-column>
          <el-table-column
            label="Location"
            prop="location"
            width="120"
            align="center"
            :key="columns[1].key" v-if="columns[1].visible"
          >
            <template slot-scope="scope">
              {{ scope.row.location === "US" ? "海外仓" : "国内直发" }}
              <span v-if="scope.row.largeCargo" style="color: #409EFF;">(大货)</span>
            </template>
          </el-table-column>
          <el-table-column
            label="款式"
            align="center"
            prop="styleCode"
            width="140"
            show-overflow-tooltip
            :key="columns[2].key" v-if="columns[2].visible"
          >
            <template slot-scope="scope">
              <editableCell
                :inputValue="scope.row.styleCode"
                :readonly="scope.row.status == 9"
                @hdBlur="handleTbRowsBlur($event, scope.row, 'styleCode')"
              ></editableCell>
            </template>
          </el-table-column>
          <el-table-column label="客户" align="center" prop="cusCode" width="160"
                          :key="columns[3].key" v-if="columns[3].visible"
          >
            <template slot-scope="scope">
              <p class="pd0-mg0">{{ scope.row.cusCode }}</p>
              <el-button v-show="scope.row.status !== 4" type="text" size="mini" @click="showProfit(scope.row.cusId,scope.row.status)">各国平均</el-button>
            </template>
          </el-table-column>
          <el-table-column
            label="产品图片"
            align="center"
            width="140"
            prop="mainImgUrl"
            :key="columns[4].key" v-if="columns[4].visible"
          >
            <template slot-scope="scope">
              <div
                v-loading="imgClickLoadingId === scope.row.id"
                element-loading-spinner="el-icon-loading"
                style="display: inline-block; width: 60px; height: 60px;"
              >
                <el-image
                  style="width: 60px; height: 60px; cursor: pointer;"
                  :src="scope.row.mainImgUrl"
                  :ref="'imgViewRef' + scope.$index"
                  fit="fill"
                  referrerPolicy="no-referrer"
                  @click.stop="handleImgClick(scope.row, scope.$index)"
                />
              </div>
            </template>
          </el-table-column>

          <el-table-column
            label="重量/最终(kg)"
            align="center"
            prop="weight"
            width="140"
            show-overflow-tooltip
            :key="columns[12].key" v-if="columns[12].visible"
          >
            <template slot-scope="scope">
              <p>{{ scope.row.weight }}</p>
              <!--              <editableCell-->
              <!--                :inputValue="scope.row.weight"-->
              <!--                @hdBlur="handleTbRowsBlur($event, scope.row, 'weight')"-->
              <!--              ></editableCell>-->
              <p class="width100">{{ scope.row.weightFinal }}</p>
            </template>
          </el-table-column>
          <el-table-column
            label="抛重/最终(kg)"
            align="center"
            prop="volume"
            width="140"
            show-overflow-tooltip
            :key="columns[11].key" v-if="columns[11].visible"
          >
            <template slot-scope="scope">
              <p>{{ scope.row.volume }}</p>
              <!-- <editableCell
                :inputValue="scope.row.volume"
                @hdBlur="handleTbRowsBlur($event, scope.row, 'volume')"
              ></editableCell> -->
              <p>{{ scope.row.volumeFinal }}</p>
            </template>
          </el-table-column>

          <el-table-column
            label="产品费"
            align="center"
            prop="productFee"
            width="220"
            :key="columns[14].key" v-if="columns[14].visible"
          >
            <template slot-scope="scope">
              <editableCell
                :size="'mini'"
                :inputValue="scope.row.productFee"
                :readonly="scope.row.status == 9"
                @hdBlur="handleTbRowsBlur($event, scope.row, 'productFee')"
              ></editableCell>
              <template v-if="scope.row.quantity == 1">
                <p style="line-height: 0.9;font-size: 12px;color: #999;">
                  ({{ scope.row.productPrice || 0 }}+{{ scope.row.domesticShippingCosts || 0 }})
                  * (1 + {{ scope.row.productFeeProfitRate || 0 }} %)
                  / {{ scope.row.exchangeRmbRate || 0 }}
                </p>
                <editableCell
                  :size="'mini'"
                  :inputValue="scope.row.productFeeProfitRate"
                  :readonly="scope.row.status == 9"
                  @hdBlur="handleTbRowsBlur($event, scope.row, 'productFeeProfitRate')"
                ></editableCell>
              </template>
            </template>
          </el-table-column>
          <el-table-column
            label="国家"
            align="center"
            prop="countryCode"
            show-overflow-tooltip
            :key="columns[19].key" v-if="columns[19].visible"
          />
          <el-table-column
            label="发货渠道"
            align="center"
            width="160"
            prop="shippingChannel"
            show-overflow-tooltip
            :key="columns[21].key" v-if="columns[21].visible"
          >
            <template slot-scope="scope">
              <span>{{ scope.row.shippingChannel }}</span>
              <span>( {{ scope.row.shippingTimeliness }} workdays)</span>
            </template>
          </el-table-column>
          <el-table-column
            label="运费"
            align="center"
            prop="shippingFee"
            width="220"
            :key="columns[23].key" v-if="columns[23].visible"
          >
            <template slot-scope="scope">
              <!-- <p>{{ scope.row.shippingFee }}</p> -->
              <editableCell
                :size="'mini'"
                :inputValue="scope.row.shippingFee"
                :readonly="scope.row.status == 9"
                @hdBlur="handleTbRowsBlur($event, scope.row, 'shippingFee')"
              ></editableCell>
              <p style="line-height: 0.9;font-size: 12px;color: #999;">
                {{ scope.row.shippingFeeOriginal }} * (1 +
                {{ scope.row.shippingFeeProfitRate }} % ) /
                {{ scope.row.shippingFeeExchangeRate }}
              </p>
              <!-- <p>{{ scope.row.shippingFeeProfitRate }} %</p> -->
              <editableCell
                :size="'mini'"
                :inputValue="scope.row.shippingFeeProfitRate"
                :readonly="scope.row.status == 9"
                @hdBlur="
                  handleTbRowsBlur($event, scope.row, 'shippingFeeProfitRate')
                "
              ></editableCell>
              <p></p>
            </template>
          </el-table-column>
          <el-table-column label="运费变化"
                           align="center"
                           width="180"
                           show-overflow-tooltip
                           :key="columns[31].key" v-if="columns[31].visible">
            <template slot="header" slot-scope="scope">
              <span>运费变化</span>
              <el-tooltip placement="top">
                <div  slot="content">
                  运费变化率( % ) = ( 本期运费 - 上期运费 ) ÷ 上期运费 × 100%
                </div>
                <i
                  class="el-icon-question"
                  style="cursor: pointer; color: #909399; margin-left: 5px"
                ></i>
              </el-tooltip>
            </template>
            <template slot-scope="scope">
              <div class="fee-change">
                <span :class="getChangeClass(scope.row.shipFeeChangeRate)">
                {{ getChangeText(scope.row.shipFeeChangeRate) }}
                </span> <br/>
                <span>{{ scope.row.shipFeeChangeAt }}</span>
              </div>

            </template>
          </el-table-column>
          <el-table-column
            label="运费模板"
            align="center"
            width="160"
            prop="shipTplName"
            show-overflow-tooltip
            :key="columns[22].key" v-if="columns[22].visible"
            :tooltip-options="{
              placement: 'top',
            }"
          >
            <template slot-scope="scope">
              <span class="ship-template-text">{{ scope.row.shipTplName }}</span>
            </template>
          </el-table-column>

          <el-table-column
            label="平台SKU"
            align="center"
            width="160"
            prop="plateSku"
            :key="columns[5].key" v-if="columns[5].visible"
          >
            <template slot-scope="scope">
              <!-- <p>{{ scope.row.plateSku }}</p> -->
              <el-link
                type="primary"
                style="font-size: 12px;;"
                @click="handleOpenSkuUrl(scope.row.productUrlPlate)"
              >
                {{ scope.row.plateSku }}
              </el-link>
              <!-- <el-link
                type="primary"
                :href="scope.row.productUrlPlate"
                target="_blank"
                >{{ scope.row.productUrlPlate }}</el-link
              > -->
            </template>
          </el-table-column>
          <el-table-column
            label="产品中文名"
            align="center"
            prop="productNameCn"
            width="160"
            :key="columns[6].key" v-if="columns[6].visible"
          >
            <template slot-scope="scope">
              <editableCell
                :inputValue="scope.row.productNameCn"
                :readonly="scope.row.status == 9"
                @hdBlur="handleTbRowsBlur($event, scope.row, 'productNameCn')"
              ></editableCell>
            </template>
          </el-table-column>
          <el-table-column
            label="产品英文名"
            align="center"
            prop="productNameEn"
            width="160"
            :show-overflow-tooltip="true"
            :key="columns[7].key" v-if="columns[7].visible"
            ><template slot-scope="scope">
              <editableCell
                :inputValue="scope.row.productNameEn"
                :readonly="scope.row.status == 9"
                @hdBlur="handleTbRowsBlur($event, scope.row, 'productNameEn')"
              ></editableCell>
            </template>
          </el-table-column>
          <el-table-column
            label="币种"
            align="center"
            prop="currency"
            show-overflow-tooltip
            :key="columns[8].key" v-if="columns[8].visible"
          />
          <el-table-column
            label="产品属性/尺寸"
            align="center"
            prop="productAttr"
            width="140"
            :key="columns[9].key" v-if="columns[9].visible"
          >
            <template slot-scope="scope">
              <p class="pd0-mg0">{{ getDictLabel(scope.row.productAttr.split(','), productAttrOptions, 'dictValue', 'dictLabel', true) }}</p>
              <p class="pd0-mg0">{{ scope.row.size }}</p>
            </template>
          </el-table-column>
          <el-table-column
            label="数量"
            align="center"
            prop="quantity"
            show-overflow-tooltip
            :key="columns[10].key" v-if="columns[10].visible"
            >
            <template slot-scope="scope">
              {{ scope.row.quantity }}
              {{ scope.row.quantityUnit }}
            </template>
          </el-table-column>




          <el-table-column
            label="定制费"
            align="center"
            prop="customizeFee"
            show-overflow-tooltip
            :key="columns[13].key" v-if="columns[13].visible"
          >
            <template slot-scope="scope">
              <editableCell
                :inputValue="scope.row.customizeFee"
                :readonly="scope.row.status == 9"
                @hdBlur="handleTbRowsBlur($event, scope.row, 'customizeFee')"
              ></editableCell>
            </template>
          </el-table-column>

          <el-table-column
            label="超尺寸费"
            align="center"
            prop="overSizeFee"
            show-overflow-tooltip
            :key="columns[32].key" v-if="columns[32].visible"
          >
            <template slot-scope="scope">
              <editableCell
                :inputValue="scope.row.overSizeFee"
                :readonly="scope.row.status == 9"
                @hdBlur="handleTbRowsBlur($event, scope.row, 'overSizeFee')"
              ></editableCell>
            </template>
          </el-table-column>

          <el-table-column
            label="欧盟操作费"
            align="center"
            prop="euProcessCost"
            show-overflow-tooltip
            width="140"
            :key="columns[33].key" v-if="columns[33].visible"
          >
            <template slot-scope="scope">
              <editableCell
                :inputValue="scope.row.euProcessCost"
                :readonly="scope.row.status == 9"
                @hdBlur="handleTbRowsBlur($event, scope.row, 'euProcessCost')"
              ></editableCell>
            </template>
          </el-table-column>

          <el-table-column
            label="操作费"
            align="center"
            prop="operateCost"
            width="110"
            :key="columns[15].key" v-if="columns[15].visible"
          >
            <template slot-scope="scope">
              <editableCell
                :inputValue="scope.row.operateCost"
                :readonly="scope.row.status == 9"
                @hdBlur="handleTbRowsBlur($event, scope.row, 'operateCost')"
              ></editableCell>
            </template>
          </el-table-column>
          <el-table-column
            label="续件费"
            align="center"
            prop="stepCost"
            width="110"
            :key="columns[16].key" v-if="columns[16].visible"
          >
            <template slot-scope="scope">
              <editableCell
                :inputValue="scope.row.stepCost"
                :readonly="scope.row.status == 9"
                @hdBlur="handleTbRowsBlur($event, scope.row, 'stepCost')"
              ></editableCell>
            </template>
          </el-table-column>
          <el-table-column
            label="打包费"
            align="center"
            prop="packingFee"
            show-overflow-tooltip
            :key="columns[17].key" v-if="columns[17].visible"
          />
    <!--      <el-table-column-->
    <!--        label="打包方式"-->
    <!--        align="center"-->
    <!--        prop="packingMethodPicUrl"-->
    <!--        width="110"-->
    <!--        :key="columns[18].key" v-if="columns[18].visible"-->
    <!--      >-->
    <!--        <template slot-scope="scope">-->
    <!--          <el-image-->
    <!--            style="width: 80px; height: 80px"-->
    <!--            :src="scope.row.packingMethodPicUrl"-->
    <!--            fit="fill"-->
    <!--          />-->
    <!--        </template>-->
    <!--      </el-table-column>-->

          <el-table-column label="税费" align="center" prop="tax"
                          width="180"
                          :key="columns[20].key" v-if="columns[20].visible"
          >
            <template slot-scope="scope">
              <editableCell
                :inputValue="scope.row.tax"
                :readonly="scope.row.status == 9"
                @hdBlur="handleTbRowsBlur($event, scope.row, 'tax')"
              ></editableCell>
              <!-- <p>
                {{ scope.row.declaredPrice }} * ({{ scope.row.taxRate }} % ) /
                {{ scope.row.taxExchangeRate }}
              </p>
              <editableCell
                :inputValue="scope.row.declaredPrice"
                @hdBlur="handleTbRowsBlur($event, scope.row, 'declaredPrice')"
              ></editableCell> -->
            </template>
          </el-table-column>

          <!-- <el-table-column
            label="运费模板"
            align="center"
            width="160"
            prop="shipTplName"
            show-overflow-tooltip
          >
          </el-table-column> -->



          <el-table-column
            label="总费用"
            align="center"
            prop="totalFee"
            show-overflow-tooltip
            :key="columns[24].key" v-if="columns[24].visible"
          >
            <template slot-scope="scope">
              <span>{{ scope.row.totalFee }}</span>
              <!-- 总费用值 + i 图标触发 popover -->
              <el-popover
                placement="left"
                width="260"
                trigger="hover"
                v-if="scope.row.hasMoq"
                @show="fetchTotalFeeDetail(scope.row, scope.$index)"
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
<!--                          <span>{{ s.row.moqMin === s.row.moqMax ? s.row.moqMin : (s.row.moqMin + '-' + s.row.moqMax) }}</span>-->
                          <span v-if = "s.row.moqMin"> {{ s.row.moqMin }}</span>
                          <span v-if = "s.row.moqMin && s.row.moqMax"> - </span>
                          <span v-if = "s.row.moqMax"> {{ s.row.moqMax }}</span>
                        </template>
                      </el-table-column>
                      <el-table-column prop="totalFee" label="总费用" align="center" />
                    </el-table>
<!--                    <div v-if="!totalFeePopperData.list.length" style="text-align:center;color:#999;padding:8px 0;font-size:12px;">暂无数据</div>-->
                  </template>
                </div>
                <!-- 触发区（费用值 + i） -->
                <span slot="reference" style="display:inline-flex;align-items:center;gap:3px;cursor:pointer;" >

                                    <i class="el-icon-info quotpage-popper" style="color:#409EFF;font-size:14px;flex-shrink:0;"></i>
                                  </span>
              </el-popover>
            </template>
          </el-table-column>
          <el-table-column
            label="1688链接"
            align="center"
            prop="productUrl1688"
            width="160"
            :key="columns[25].key" v-if="columns[25].visible"
          >
            <template slot-scope="scope">
              <div v-if="scope.row.productUrl1688">
                <el-link
              v-for="(item,index) in scope.row.productUrl1688.replace('；', ';').split(';')"
                :key="index"
                type="primary"
                :href="item"
                target="_blank"
                style="font-size: 12px;"
              >
                1688链接<span v-if="index > 0">{{index}}</span>
              </el-link>
              </div>
              <span v-else> -- </span>
            </template>
          </el-table-column>
          <el-table-column
            label="报价员"
            align="center"
            prop="quotationBy"
            show-overflow-tooltip
            :key="columns[26].key" v-if="columns[26].visible"
          />
          <el-table-column
            label="创建人/创建时间"
            align="center"
            prop="createBy"
            width="160"
            show-overflow-tooltip
            :key="columns[27].key" v-if="columns[27].visible"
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
            :key="columns[28].key" v-if="columns[28].visible"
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
            :key="columns[29].key" v-if="columns[29].visible"
          />
          <el-table-column
            label="内部备注"
            align="center"
            prop="internalNote"
            width="200"
            :key="columns[30].key" v-if="columns[30].visible"
          >
            <template slot-scope="scope">
              <div v-if="scope.row.internalNote || (scope.row.internalUrlNotes && getInternalImageList(scope.row).length > 0)" class="internal-note-cell">
                <el-tooltip v-if="scope.row.internalNote" :content="scope.row.internalNote" placement="top">
                  <p class="pd0-mg0 internal-note-text text-overflow">{{ scope.row.internalNote }}</p>
                </el-tooltip>
                <div v-if="scope.row.internalUrlNotes && getInternalImageList(scope.row).length > 0" class="internal-img-box">
                  <div
                    v-loading="internalImgClickLoadingId === scope.row.id"
                    element-loading-spinner="el-icon-loading"                    style="display: inline-block; width: 60px; height: 60px;"
                  >
                    <el-image style="width: 60px; height: 60px; cursor: pointer;"
                              :src="getFirstInternalImageUrl(scope.row)"
                              fit="fill"
                              referrerPolicy="no-referrer"
                              @click.stop="handleInternalImgClick(scope.row, scope.$index)"
                    >
                      <div slot="error" class="image-slot">
                        <i class="el-icon-picture-outline"></i>
                      </div>
                    </el-image>
                  </div>
                  <span v-if="getInternalImageList(scope.row).length > 1" class="img-count-tag">
                    +{{ getInternalImageList(scope.row).length - 1 }}
                  </span>
                </div>
              </div>
              <span v-else></span>
            </template>
          </el-table-column>

          <el-table-column
            fixed="right"
            label="操作"
            align="center"
            prop="czlist"
            width="300"
            class-name="small-padding fixed-width"
          >
            <template slot-scope="scope">
              <div class="czlist-sticky-inner">
                <el-button
                  size="mini"
                  type="text"
                  v-show="scope.row.status !== 9"
                  v-hasPermi="['quotation:manage:edit']"
                  @click="handleTableOperate('edit', scope.row)"
                  >编辑</el-button
                >
                <el-button
                  size="mini"
                  type="text"
                  v-show="scope.row.status !== 9"
                  v-hasPermi="['quotation:manage:copy']"
                  @click="handleTableOperate('copy', scope.row)"
                  >复制</el-button
                >
                <el-button
                  size="mini"
                  type="text"
                  v-hasPermi="['quotation:manage:detail']"
                  @click="handleTableOperate('detail', scope.row)"
                  >详情</el-button
                >
              </div>

              <el-button
                size="mini"
                type="text"
                v-show="quotationRowHasArchive(scope.row)"
                v-hasPermi="['quotation:manage:detail']"
                @click="openQuotationArchiveDialog(scope.row)"
                >查看历史报价</el-button
              >
            </template>
          </el-table-column>
        </el-table>
      <!-- 明细 表格  报价编号 和国家都相同时候 才合并; -->
        <el-table
          v-if="tableType === 'table'"
          v-loading="loading"
          :data="quotationList"
          :height="tableHeight"
          highlight-selection-row
          border
          :key="tableKeys"
          ref="mainTableRef"
          class="mainTable"
          :span-method="params => arraySpanMethod2(params, quotationList)"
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
            width="180"
            class-name="czlist-sticky-col czlist-sticky-col-text"
            show-overflow-tooltip
          >
            <template slot-scope="scope">
              <div class="czlist-sticky-inner">
                <p class="text-overflow">{{ scope.row.quotationNo }}</p>
                <!-- <p>{{ scope.row.status === 0 ? "待报价" :(scope.row.status === 1 ? "待确认" : "已报价")  }} </p> -->
                <p style="line-height: 0.9;">{{ statusMap[scope.row.status] }}</p>
                <p v-if="scope.row.subList && scope.row.subList.length > 0 && !scope.row.isExpend" style="color: #409eff; cursor: pointer;font-size: 12px" @click="handleOpenRowItem(scope.row, scope.$index)">
                  展开({{ scope.row.subList.length }})</p>
                <p v-if="scope.row.isExpend" style="color: #409eff; cursor: pointer;"
                   @click="handleCloseRowItem(scope.row, scope.$index)"
                >收起</p>
              </div>
            </template>
          </el-table-column>
          <el-table-column
            label="Location"
            prop="location"
            width="120"
            align="center"
            :key="columns[1].key" v-if="columns[1].visible"
          >
            <template slot-scope="scope">
              {{ scope.row.location === "US" ? "海外仓" : "国内直发" }}
              <span v-if="scope.row.largeCargo" style="color: #409EFF;">(大货)</span>
            </template>
          </el-table-column>
          <el-table-column
            label="款式"
            align="center"
            prop="styleCode"
            width="140"
            show-overflow-tooltip
            :key="columns[2].key" v-if="columns[2].visible"
          >
            <template slot-scope="scope">
              <editableCell
                :inputValue="scope.row.styleCode"
                :readonly="scope.row.status == 9"
                @hdBlur="handleTbRowsBlur($event, scope.row, 'styleCode')"
              ></editableCell>
            </template>
          </el-table-column>
          <el-table-column label="客户" align="center" prop="cusCode" width="160"
                          :key="columns[3].key" v-if="columns[3].visible"
          >
            <template slot-scope="scope">
              <p class="pd0-mg0">{{ scope.row.cusCode }}</p>
              <el-button v-show="scope.row.status !== 4" type="text" size="mini" @click="showProfit(scope.row.cusId,scope.row.status)">各国平均</el-button>
            </template>
          </el-table-column>
          <el-table-column
            label="产品图片"
            align="center"
            width="140"
            prop="mainImgUrl"
            :key="columns[4].key" v-if="columns[4].visible"
          >
            <template slot-scope="scope">
              <div
                v-loading="imgClickLoadingId === scope.row.id"
                element-loading-spinner="el-icon-loading"
                style="display: inline-block; width: 60px; height: 60px;"
              >
                <el-image
                  style="width: 60px; height: 60px; cursor: pointer;"
                  :src="scope.row.mainImgUrl"
                  :ref="'imgViewRef' + scope.$index"
                  fit="fill"
                  referrerPolicy="no-referrer"
                  @click.stop="handleImgClick(scope.row, scope.$index)"
                />
              </div>
            </template>
          </el-table-column>

          <el-table-column
            label="重量/最终(kg)"
            align="center"
            prop="weight"
            width="140"
            show-overflow-tooltip
            :key="columns[12].key" v-if="columns[12].visible"
          >
            <template slot-scope="scope">
              <p>{{ scope.row.weight }}</p>
              <!--              <editableCell-->
              <!--                :inputValue="scope.row.weight"-->
              <!--                @hdBlur="handleTbRowsBlur($event, scope.row, 'weight')"-->
              <!--              ></editableCell>-->
              <p class="width100">{{ scope.row.weightFinal }}</p>
            </template>
          </el-table-column>
          <el-table-column
            label="抛重/最终(kg)"
            align="center"
            prop="volume"
            width="140"
            show-overflow-tooltip
            :key="columns[11].key" v-if="columns[11].visible"
          >
            <template slot-scope="scope">
              <p>{{ scope.row.volume }}</p>
              <!-- <editableCell
                :inputValue="scope.row.volume"
                @hdBlur="handleTbRowsBlur($event, scope.row, 'volume')"
              ></editableCell> -->
              <p>{{ scope.row.volumeFinal }}</p>
            </template>
          </el-table-column>

          <el-table-column
            label="产品费"
            align="center"
            prop="productFee"
            width="220"
            :key="columns[14].key" v-if="columns[14].visible"
          >
            <template slot-scope="scope">
              <editableCell
                :size="'mini'"
                :inputValue="scope.row.productFee"
                :readonly="scope.row.status == 9"
                @hdBlur="handleTbRowsBlur($event, scope.row, 'productFee')"
              ></editableCell>
              <template v-if="scope.row.quantity == 1">
                <p style="line-height: 0.9;font-size: 12px;color: #999;">
                  ({{ scope.row.productPrice || 0 }}+{{ scope.row.domesticShippingCosts || 0 }})
                  * (1 + {{ scope.row.productFeeProfitRate || 0 }} %)
                  / {{ scope.row.exchangeRmbRate || 0 }}
                </p>
                <editableCell
                  :size="'mini'"
                  :inputValue="scope.row.productFeeProfitRate"
                  :readonly="scope.row.status == 9"
                  @hdBlur="handleTbRowsBlur($event, scope.row, 'productFeeProfitRate')"
                ></editableCell>
              </template>
            </template>
          </el-table-column>
          <el-table-column
            label="国家"
            align="center"
            prop="countryCode"
            show-overflow-tooltip
            :key="columns[19].key" v-if="columns[19].visible"
          />
          <el-table-column
            label="发货渠道"
            align="center"
            width="160"
            prop="shippingChannel"
            show-overflow-tooltip
            :key="columns[21].key" v-if="columns[21].visible"
          >
            <template slot-scope="scope">
              <span>{{ scope.row.shippingChannel }}</span>
              <span>( {{ scope.row.shippingTimeliness }} workdays)</span>
            </template>
          </el-table-column>
          <el-table-column
            label="运费"
            align="center"
            prop="shippingFee"
            width="220"
            :key="columns[23].key" v-if="columns[23].visible"
          >
            <template slot-scope="scope">
              <!-- <p>{{ scope.row.shippingFee }}</p> -->
              <editableCell
                :size="'mini'"
                :inputValue="scope.row.shippingFee"
                :readonly="scope.row.status == 9"
                @hdBlur="handleTbRowsBlur($event, scope.row, 'shippingFee')"
              ></editableCell>
              <p style="line-height: 0.9;font-size: 12px;color: #999;">
                {{ scope.row.shippingFeeOriginal }} * (1 +
                {{ scope.row.shippingFeeProfitRate }} % ) /
                {{ scope.row.shippingFeeExchangeRate }}
              </p>
              <!-- <p>{{ scope.row.shippingFeeProfitRate }} %</p> -->
              <editableCell
                :size="'mini'"
                :inputValue="scope.row.shippingFeeProfitRate"
                :readonly="scope.row.status == 9"
                @hdBlur="
                  handleTbRowsBlur($event, scope.row, 'shippingFeeProfitRate')
                "
              ></editableCell>
              <p></p>
            </template>
          </el-table-column>
          <el-table-column label="运费变化"
                           align="center"
                           width="180"
                           show-overflow-tooltip
                           :key="columns[31].key" v-if="columns[31].visible">
            <template slot="header" slot-scope="scope">
              <span>运费变化</span>
              <el-tooltip placement="top">
                <div  slot="content">
                  运费变化率( % ) = ( 本期运费 - 上期运费 ) ÷ 上期运费 × 100%
                </div>
                <i
                  class="el-icon-question"
                  style="cursor: pointer; color: #909399; margin-left: 5px"
                ></i>
              </el-tooltip>
            </template>
            <template slot-scope="scope">
              <div class="fee-change">
                <span :class="getChangeClass(scope.row.shipFeeChangeRate)">
                {{ getChangeText(scope.row.shipFeeChangeRate) }}
                </span> <br/>
                <span>{{ scope.row.shipFeeChangeAt }}</span>
              </div>

            </template>
          </el-table-column>
          <el-table-column
            label="运费模板"
            align="center"
            width="160"
            prop="shipTplName"
            show-overflow-tooltip
            :key="columns[22].key" v-if="columns[22].visible"
            :tooltip-options="{
              placement: 'top',
            }"
          >
            <template slot-scope="scope">
              <span class="ship-template-text">{{ scope.row.shipTplName }}</span>
            </template>
          </el-table-column>

          <el-table-column
            label="平台SKU"
            align="center"
            width="160"
            prop="plateSku"
            :key="columns[5].key" v-if="columns[5].visible"
          >
            <template slot-scope="scope">
              <!-- <p>{{ scope.row.plateSku }}</p> -->
              <el-link
                type="primary"
                style="font-size: 12px;;"
                @click="handleOpenSkuUrl(scope.row.productUrlPlate)"
              >
                {{ scope.row.plateSku }}
              </el-link>
              <!-- <el-link
                type="primary"
                :href="scope.row.productUrlPlate"
                target="_blank"
                >{{ scope.row.productUrlPlate }}</el-link
              > -->
            </template>
          </el-table-column>
          <el-table-column
            label="产品中文名"
            align="center"
            prop="productNameCn"
            width="160"
            :key="columns[6].key" v-if="columns[6].visible"
          >
            <template slot-scope="scope">
              <editableCell
                :inputValue="scope.row.productNameCn"
                :readonly="scope.row.status == 9"
                @hdBlur="handleTbRowsBlur($event, scope.row, 'productNameCn')"
              ></editableCell>
            </template>
          </el-table-column>
          <el-table-column
            label="产品英文名"
            align="center"
            prop="productNameEn"
            width="160"
            :show-overflow-tooltip="true"
            :key="columns[7].key" v-if="columns[7].visible"
            ><template slot-scope="scope">
              <editableCell
                :inputValue="scope.row.productNameEn"
                :readonly="scope.row.status == 9"
                @hdBlur="handleTbRowsBlur($event, scope.row, 'productNameEn')"
              ></editableCell>
            </template>
          </el-table-column>
          <el-table-column
            label="币种"
            align="center"
            prop="currency"
            show-overflow-tooltip
            :key="columns[8].key" v-if="columns[8].visible"
          />
          <el-table-column
            label="产品属性/尺寸"
            align="center"
            prop="productAttr"
            width="140"
            :key="columns[9].key" v-if="columns[9].visible"
          >
            <template slot-scope="scope">
              <p class="pd0-mg0">{{ getDictLabel(scope.row.productAttr.split(','), productAttrOptions, 'dictValue', 'dictLabel', true) }}</p>
              <p class="pd0-mg0">{{ scope.row.size }}</p>
            </template>
          </el-table-column>
          <el-table-column
            label="数量"
            align="center"
            prop="quantity"
            show-overflow-tooltip
            :key="columns[10].key" v-if="columns[10].visible"
            >
            <template slot-scope="scope">
              {{ scope.row.quantity }}
              {{ scope.row.quantityUnit }}
            </template>
          </el-table-column>




          <el-table-column
            label="定制费"
            align="center"
            prop="customizeFee"
            show-overflow-tooltip
            :key="columns[13].key" v-if="columns[13].visible"
          >
            <template slot-scope="scope">
              <editableCell
                :inputValue="scope.row.customizeFee"
                :readonly="scope.row.status == 9"
                @hdBlur="handleTbRowsBlur($event, scope.row, 'customizeFee')"
              ></editableCell>
            </template>
          </el-table-column>

          <el-table-column
            label="超尺寸费"
            align="center"
            prop="overSizeFee"
            show-overflow-tooltip
            :key="columns[32].key" v-if="columns[32].visible"
          >
            <template slot-scope="scope">
              <editableCell
                :inputValue="scope.row.overSizeFee"
                :readonly="scope.row.status == 9"
                @hdBlur="handleTbRowsBlur($event, scope.row, 'overSizeFee')"
              ></editableCell>
            </template>
          </el-table-column>

          <el-table-column
            label="欧盟操作费"
            align="center"
            prop="euProcessCost"
            show-overflow-tooltip
            width="140"
            :key="columns[33].key" v-if="columns[33].visible"
          >
            <template slot-scope="scope">
              <editableCell
                :inputValue="scope.row.euProcessCost"
                :readonly="scope.row.status == 9"
                @hdBlur="handleTbRowsBlur($event, scope.row, 'euProcessCost')"
              ></editableCell>
            </template>
          </el-table-column>

          <el-table-column
            label="操作费"
            align="center"
            prop="operateCost"
            width="110"
            :key="columns[15].key" v-if="columns[15].visible"
          >
            <template slot-scope="scope">
              <editableCell
                :inputValue="scope.row.operateCost"
                :readonly="scope.row.status == 9"
                @hdBlur="handleTbRowsBlur($event, scope.row, 'operateCost')"
              ></editableCell>
            </template>
          </el-table-column>
          <el-table-column
            label="续件费"
            align="center"
            prop="stepCost"
            width="110"
            :key="columns[16].key" v-if="columns[16].visible"
          >
            <template slot-scope="scope">
              <editableCell
                :inputValue="scope.row.stepCost"
                :readonly="scope.row.status == 9"
                @hdBlur="handleTbRowsBlur($event, scope.row, 'stepCost')"
              ></editableCell>
            </template>
          </el-table-column>
          <el-table-column
            label="打包费"
            align="center"
            prop="packingFee"
            show-overflow-tooltip
            :key="columns[17].key" v-if="columns[17].visible"
          />
    <!--      <el-table-column-->
    <!--        label="打包方式"-->
    <!--        align="center"-->
    <!--        prop="packingMethodPicUrl"-->
    <!--        width="110"-->
    <!--        :key="columns[18].key" v-if="columns[18].visible"-->
    <!--      >-->
    <!--        <template slot-scope="scope">-->
    <!--          <el-image-->
    <!--            style="width: 80px; height: 80px"-->
    <!--            :src="scope.row.packingMethodPicUrl"-->
    <!--            fit="fill"-->
    <!--          />-->
    <!--        </template>-->
    <!--      </el-table-column>-->

          <el-table-column label="税费" align="center" prop="tax"
                          width="180"
                          :key="columns[20].key" v-if="columns[20].visible"
          >
            <template slot-scope="scope">
              <editableCell
                :inputValue="scope.row.tax"
                :readonly="scope.row.status == 9"
                @hdBlur="handleTbRowsBlur($event, scope.row, 'tax')"
              ></editableCell>
              <!-- <p>
                {{ scope.row.declaredPrice }} * ({{ scope.row.taxRate }} % ) /
                {{ scope.row.taxExchangeRate }}
              </p>
              <editableCell
                :inputValue="scope.row.declaredPrice"
                @hdBlur="handleTbRowsBlur($event, scope.row, 'declaredPrice')"
              ></editableCell> -->
            </template>
          </el-table-column>

          <!-- <el-table-column
            label="运费模板"
            align="center"
            width="160"
            prop="shipTplName"
            show-overflow-tooltip
          >
          </el-table-column> -->



          <el-table-column
            label="总费用"
            align="center"
            prop="totalFee"
            show-overflow-tooltip
            :key="columns[24].key" v-if="columns[24].visible"
          />
          <el-table-column
            label="1688链接"
            align="center"
            prop="productUrl1688"
            width="160"
            :key="columns[25].key" v-if="columns[25].visible"
          >
            <template slot-scope="scope">
              <div v-if="scope.row.productUrl1688">
                <el-link
              v-for="(item,index) in scope.row.productUrl1688.replace('；', ';').split(';')"
                :key="index"
                type="primary"
                :href="item"
                target="_blank"
                style="font-size: 12px;"
              >
                1688链接<span v-if="index > 0">{{index}}</span>
              </el-link>
              </div>
              <span v-else> -- </span>
            </template>
          </el-table-column>
          <el-table-column
            label="报价员"
            align="center"
            prop="quotationBy"
            show-overflow-tooltip
            :key="columns[26].key" v-if="columns[26].visible"
          />
          <el-table-column
            label="创建人/创建时间"
            align="center"
            prop="createBy"
            width="160"
            show-overflow-tooltip
            :key="columns[27].key" v-if="columns[27].visible"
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
            :key="columns[28].key" v-if="columns[28].visible"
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
            :key="columns[29].key" v-if="columns[29].visible"
          />
          <el-table-column
            label="内部备注"
            align="center"
            prop="internalNote"
            width="200"
            :key="columns[30].key" v-if="columns[30].visible"
          >
            <template slot-scope="scope">
              <div v-if="scope.row.internalNote || (scope.row.internalUrlNotes && getInternalImageList(scope.row).length > 0)" class="internal-note-cell">
                <el-tooltip v-if="scope.row.internalNote" :content="scope.row.internalNote" placement="top">
                  <p class="pd0-mg0 internal-note-text text-overflow">{{ scope.row.internalNote }}</p>
                </el-tooltip>
                <div v-if="scope.row.internalUrlNotes && getInternalImageList(scope.row).length > 0" class="internal-img-box">
                  <div
                    v-loading="internalImgClickLoadingId === scope.row.id"
                    element-loading-spinner="el-icon-loading"                    style="display: inline-block; width: 60px; height: 60px;"
                  >
                    <el-image  style="width: 60px; height: 60px; cursor: pointer;"
                               :src="getFirstInternalImageUrl(scope.row)"
                               fit="fill"
                               referrerPolicy="no-referrer"
                               @click.stop="handleInternalImgClick(scope.row, scope.$index)"
                    >
                      <div slot="error" class="image-slot">
                        <i class="el-icon-picture-outline"></i>
                      </div>
                    </el-image>
                  </div>
                  <span v-if="getInternalImageList(scope.row).length > 1" class="img-count-tag">
                    +{{ getInternalImageList(scope.row).length - 1 }}
                  </span>
                </div>
              </div>
              <span v-else></span>
            </template>
          </el-table-column>

          <el-table-column
            fixed="right"
            label="操作"
            align="center"
            prop="czlist"
            width="300"
            class-name="small-padding fixed-width czlist-sticky-col"
          >
            <template slot-scope="scope">
              <div class="czlist-sticky-inner">
                <el-button
                  size="mini"
                  type="text"
                  v-show="scope.row.status !== 9"
                  v-hasPermi="['quotation:manage:edit']"
                  @click="handleTableOperate('edit', scope.row)"
                >编辑</el-button
                >
                <el-button
                  size="mini"
                  type="text"
                  v-show="scope.row.status !== 9"
                  v-hasPermi="['quotation:manage:copy']"
                  @click="handleTableOperate('copy', scope.row)"
                >复制</el-button
                >
                <el-button
                  size="mini"
                  type="text"
                  v-hasPermi="['quotation:manage:detail']"
                  @click="handleTableOperate('detail', scope.row)"
                >详情</el-button
                >
              </div>
              <el-button
                size="mini"
                type="text"
                v-show="quotationRowHasArchive(scope.row)"
                v-hasPermi="['quotation:manage:detail']"
                @click="openQuotationArchiveDialog(scope.row)"
                >查看历史报价</el-button
              >
            </template>
          </el-table-column>
        </el-table>
    </div>


    <div class="width100 fixpagenation">
      <pagination
        :total="total"
        :page.sync="queryParams.current"
        :page-sizes="pageSizes"
        :limit.sync="queryParams.size"
        @pagination="getList"
      />
    </div>

<!--    报价单修改编辑详情-->
    <el-drawer
      :title="drawerTitle"
      :visible.sync="drawer"
      size="70%"
      class="drawbox"
      :custom-class="quotationDrawerPanelClass"
      :wrapperClosable="false"
      :close-on-press-escape="false"
      >
      <template slot="title">
        <span class="quotation-el-drawer-title">{{ drawerTitle }}</span>
      </template>
      <cudQuotation ref="cudQuotation" :detailObj="detailObj"
                    @closeDialog="closeDialog"
                    @archiveReplaceSuccess="handleArchiveReplaceSuccess"
                    @archive-preview-drawer-title="handleArchivePreviewDrawerTitle"
                    :visibleShow="drawer"></cudQuotation>
    </el-drawer>

    <!-- 报价历史历史报价 -->
    <el-dialog
      title="历史报价"
      :visible.sync="archiveDialog.visible"
      width="640px"
      append-to-body
      @closed="onArchiveDialogClosed"
    >
      <el-table
        v-loading="archiveDialog.loading"
        :data="archiveDialog.list"
        border
        size="small"
        max-height="440"
      >
        <el-table-column type="index" label="序号" width="70" align="center" />
        <el-table-column
          label="历史报价时间"
          min-width="200"
          align="center"
          show-overflow-tooltip
        >
          <template slot-scope="scope">
            {{ archiveTimeDisplay(scope.row) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="100" align="center" fixed="right">
          <template slot-scope="scope">
            <el-button
              type="text"
              size="mini"
              @click="openArchivePreview(scope.row)"
              >预览</el-button
            >
          </template>
        </el-table-column>
      </el-table>
      <span slot="footer" class="dialog-footer">
        <el-button size="small" @click="archiveDialog.visible = false"
          >关 闭</el-button
        >
      </span>
    </el-dialog>

    <!--导出PDF新版-->
    <modelPDFFile :modelInfo="confirmModelInfoPDF" @closeModel="handleOutPdfNewClose"></modelPDFFile>
    <!--完成报价-预览报价-->
    <modelPDFFile :modelInfo="previewQuotationPDF" :isPreviewOnly="true" @closeModel="handlePreviewPdfClose"></modelPDFFile>
    <!--完成报价确认弹窗-->
    <el-dialog title="提示" :visible.sync="completeConfirmDialog.visible" width="420px" :close-on-click-modal="false" custom-class="complete-confirm-dialog">
      <div style="display: flex; align-items: flex-start;">
        <i class="el-icon-warning" style="color: #E6A23C; font-size: 24px; margin-right: 12px; margin-top: 2px;"></i>
        <span style="font-size: 14px; word-break: break-all;">请确定是否完成报价？完成报价后系统将自动将您的报价发给采购经理审核。</span>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button size="mini" @click="completeConfirmDialog.visible = false">取 消</el-button>
        <el-button size="mini" type="warning" :loading="completeConfirmDialog.previewLoading" @click="handleCompletePreview">预览报价</el-button>
        <el-button size="mini" type="primary" :loading="completeLoading" @click="handleCompleteConfirm">确 定</el-button>
      </span>
    </el-dialog>
    <!-- 批量查询订单 -->
    <MulSearchDialog
      mulTitle="批量查询"
      :show.sync="mulSearchDialogData.show"
      labelText="请输入对应查询内容"
      tipText="提示：每行一个查询内容,换行输入或者逗号分隔多个内容"
      @save="saveMulSearch"
    ></MulSearchDialog>
    <!--    导入更新报价-->
    <importUpdatedQuotation
      :show.sync="modalImportUpdated.show"
      :quotationType="'1'"
    ></importUpdatedQuotation>
    <!-- 导入报价需求 -->
    <importUpdatedQuotation
      :show.sync="modalImportNeed.show"
      :quotationType="'2'"
    ></importUpdatedQuotation>
    <!-- 批量修改-->
    <multipleUpdateTable
      :show.sync="modelMultipleUpdate.show"
      :sure-loading="modelMultipleUpdate.sureLoading"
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
    <!-- 同步一口价提示窗 -->
    <el-dialog
      title="同步一口价提示"
      :visible.sync="fixedPricedialogVisible"
      width="30%"
      :before-close="handleClose">
      <div v-show="content">
        {{content}}
      </div>
      <span slot="footer" class="dialog-footer">
        <el-checkbox v-show="showCheck" style="color: #F56C6C;float: left;" v-model="doInvalidFixedPrice"> 先失效所有一口价</el-checkbox>
        <el-button size="small" @click="handleClose">关 闭</el-button>
        <el-button size="small" type="primary" :loading="syncLoading"
        :disabled="syncLoading" @click="confirmSnycPrice">同步一口价</el-button>
      </span>
    </el-dialog>
    <!-- 各国平均利润率 -->
    <AverageProfitCountry
      :show.sync="averageProfitCountryDialog.show"
      :profitTableData="averageProfitCountryDialog.countryProfitTableData"
    ></AverageProfitCountry>

    <!-- 快速添加多国家报价弹框 -->
    <QuickAddMultiCountryQuoteDialog
      :visible.sync="addAQuoteModal.show"
      @save="handleSaveMultiCountryQuote"
      @cancel="handleCancelMultiCountryQuote"
    ></QuickAddMultiCountryQuoteDialog>

  </div>
</template>

<script>
import cudQuotation
  from "@/views/productsLib/quotation/components/cudQuotationNew.vue";
import editableCell from "@/components/PageComponents/editableCell.vue";
import searchByImg from "@/components/PageComponents/searchByImg.vue";
import importUpdatedQuotation from "@/views/productsLib/quotation/components/importUpdatedQuotation.vue";
import multipleUpdateTable from "@/views/productsLib/quotation/components/multipleUpdateTable.vue";
import copyModelInfo from "@/views/productsLib/quotation/components/copyModelInfo.vue";
import MulSearchDialog from "../../billManage/billDetails/components/mulSearchDialog.vue";
import AverageProfitCountry from "./components/averageProfitCountry.vue";
import QuickAddMultiCountryQuoteDialog from "./components/QuickAddMultiCountryQuoteDialog.vue";


import { getCustomerList } from "@/api/system/customer";
import { listCountry } from "@/api/product/country"; //国家
import { listUser } from "@/api/system/user";
import { listShippingMethodApi, listShipTplApi } from "@/api/pub/pubApi"; // 发货渠道, 运费模板
import {listAllDefaultChannel} from "@/api/business/shippingMethod"
import {
  quotationPage,
  quotationPurchaseNoteById,
  quotationImagesById,
  purchaseNoteUpdate,
  batchDelByView,
  bsConfirm,
  batchUpdate,
  updateSingle,
  outputFile,
  outputForCusFile,
  syncToFixedPriceCheckApi,
  syncToFixedPriceApi,
  quotationAddCountry,
  batchExpired,
  cancalChangeApi,
  exportJstSkuAPi,
  completeQuotationApi,
  syncFixedPriceCheckApi,
  syncFixedPriceMultiChannelShipFeeCheck,
  getQuotationArchiveList,
  getMoqListApi
} from "@/api/productLib/quotation"; // 报价接口
import { notcieOutBillApi } from "@/api/billManage/fixedPrice";

import {systemCustomerCountryProfitList,} from "@/api/billManage/fixedPrice";

import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
import {
  getTableFootKH,
  getClinetInfoKH,
  createEmptyObjectsOut,
  getDayTime,
  getPackMethodImg
} from "@/api/productLib/testindex";
import modelPDFFile
  from "@/views/billManage/fixedPrice/components/modelPDFFile.vue";
import ExportCurrencySelect from "@/components/ExportCurrencySelect";

export default {
  name: "Quotation",
  computed: {
    // 是否展示采购备注按钮
    isShowCgbz() {
      let isflg = false;
      if (
        this.quotationList.length > 0 &&
        this.queryParams.cusCodes &&
        this.queryParams.cusCodes.length === 1
      ) {
        isflg = true;
      }
      return isflg;
    },
    isArchivePreviewDrawer() {
      return !!(this.detailObj && this.detailObj.type === "previewArchive");
    },
    quotationDrawerPanelClass() {
      const base = "quotation-cud-drawer";
      return this.isArchivePreviewDrawer
        ? `${base} quotation-cud-drawer--archive-preview`
        : base;
    }
  },
  components: {
    editableCell,
    searchByImg,
    importUpdatedQuotation,
    multipleUpdateTable,
    copyModelInfo,
    MulSearchDialog,
    modelPDFFile,
    cudQuotation,
    AverageProfitCountry,
    QuickAddMultiCountryQuoteDialog,
    ExportCurrencySelect,
  },
  props: {},
  data() {
    return {
      // 总费用明细 MOQ popper
      totalFeePopperData: {
        loading: false,
        list: []             // [{ moq: '10', totalFee: '5.20' }, ...]
      },
      tableType: 'tableConsolidation', // 表格视图, table 为平铺 / tableConsolidation 为合并
      tableKeys: 0,
      drawerTitle: '报价单详情', // 报价单修改编辑详情标题
      drawer: false, // 报价单修改编辑详情
      detailObj: null, // 报价单修改编辑详情 参数
      statusMap: {},
      popoverContent: "", // 鼠标悬停采购备注显示的内容
      loading: false,
      imgClickLoadingId: null, // 图片点击预览时的loading标识
      internalImgClickLoadingId: null, // 内部图片点击预览时的loading标识
      // activeName: "1", //报价单tabs选中状态
      tabsMenus: [], // 报价单tabs列表
      tableHeight: 100,
      isSeniorFlg: false, // 是否展开高级搜索
      cloneQueryParams: {}, // 深拷贝查询参数
      queryParams: {
        current: 1,
        size: 20,
        flatQuery: false, // 表格视图, true为平铺 / false 为合并

        cusCodes: "",
        queryType: "1", // 查询类型
        nameKeys: "", // 查询内容
        quotationBy: "", // 报价员
        productUrl1688: "", //  1688商品链接
        countryCodes: "", // 国家
        productCate: "", // 商品种类
        productAttr: "", // 产品属性
        shippingChannel: "", // 发货方式
        status: "0", // 状态
        image: null,
        weight: '', // 最终重量
        zipCodes: '', // 邮编
        noteType: "1", // 备注类型
        note: "", // 备注内容
        shipFeeChange: '', // 运费变化
        profitMarginStart: '', // 利润率区间-最小值
        profitMarginEnd: '', // 利润率区间-最大值
        profitMarginType: '1', // 利润率搜索类型：1=运费利润率, 2=产品利润率
        tplIds: '', // 运费模板
      },
      pageSizes: [20, 30, 50],
      total: 0,
      merchantOptions: [], // 客户列表
      quoteOptions: [], // 报价员列表
      contryOptions: [], // 国家列表
      contryOptionsBase: [], // 国家列表
      productTypeOptions: [], // 商品种类列表
      productAttrOptions: [], // 产品属性列表
      shipMethodOptions: [], // 发货方式列表
      shipTplOptions: [], // 运费模板列表
      profitRateSearchLabel: '运费利润率', // 利润率搜索下拉显示标签
      profitRateSearchTypes: [
        { label: "运费利润率", command: "1" },
        { label: "产品利润率", command: "2" },
      ],
      selectNumLabel: "款式",
      selectNoteLabel: "报价备注",
      selectNumTypes: [
        { label: "报价编号", command: "0" },
        { label: "款式", command: "1" },
        { label: "产品中文名", command: "2" },
        { label: "产品英文名", command: "3" },
        { label: "平台SKU", command: "4" },
        { label: "产品链接", command: "5" },
      ], // 款式条件
      selectNoteTypes:[
        { label: "报价备注", command: "1" },
        { label: "内部备注", command: "2" },
      ], // 备注
      multipleSelection: [], // 多选框选中的数据
      mergeColumns: [
        "quotationNo",
        "location",
        "styleCode",
        "cusCode",
        "productAttr",
        "plateSku",
        "mainImgUrl",
        "productNameCn",
        "quantity",
        "productNameEn",
        "packingMethodPicUrl",
        "currency",

        "productUrl1688",
        "quotationBy",
        "createBy",
        "modifyBy",
        "note",
        "selection1",
        "operateCost",
        "stepCost",
        "czlist",
        'internalNote',
        'internalUrlNotes',

      ], // 合并单元格列
      mergeColumnsQuality: [
        "volume",
        "weight",
        "productFee",
        "customizeFee",
        "overSizeFee",
        "packingFee",
         'moq_text'
      ], // 数量之后的合并列
      quotationList: [], // 报价单列表
      modalImportUpdated: {
        show: false
      }, // 导入更新报价弹窗
      modalImportNeed: {
        show: false
      }, // 导入报价需求
      modelMultipleUpdate: {
        show: false,
        formInfo: null,
        sureLoading: false,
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
      archiveDialog: {
        visible: false,
        loading: false,
        list: [],
        quotationId: null,
        quotationNo: ""
      },
      tableItemInfo: null,
      modelImgListInfo: {
        show: false,
        srcList: []
      },
      // 各国平均
      averageProfitCountryDialog: {
        show: false,
        countryProfitTableData: [],
      },
      isAllCountry: false, // 是否全选国家
      isAllCountryData: [], // 全选国家数据 用于实现下拉的是否全选
      mulSearchDialogData: {
        show: false
      },
      exportTargetCurrency: '',
      bgLoading1: false, // 导出报价loading
      bgLoading2: false, // 导出客户报价loading
      exportJSTLoading: false, // 导出聚水潭SKU
      pdfWidth: [
        "8%",
        "12%",
        "8%",
        "8%",
        "8%",
        "8%",
        "8%",
        "8%",
        "8%",
        "8%",
        "8%",
        "8%",
        "8%",
        "8%",
        "8%",
        "8%",
        "8%",
        "10%",
        "8%"
      ],
      locationTypeOptions:[],// location 海外仓/国内仓
      columns:[
        { key: 0, label: `报价单编号`, visible: true },
        { key: 1, label: `Location`, visible: true },
        { key: 2, label: `款式`, visible: true },
        { key: 3, label: `客户`, visible: true },
        { key: 4, label: `产品图片`, visible: true },
        { key: 5, label: `平台SKU`, visible: true },
        { key: 6, label: `产品中文名`, visible: true },
        { key: 7, label: `产品英文名`, visible: true },
        { key: 8, label: `币种`, visible: true },
        { key: 9, label: `产品属性/尺寸`, visible: true },
        { key: 10, label: `数量`, visible: true },
        { key: 11, label: `抛重/最终(kg)`, visible: true },
        { key: 12, label: `重量/最终(kg)`, visible: true },
        { key: 13, label: `定制费`, visible: true },
        { key: 32, label: `超尺寸费`, visible: true },
        { key: 33, label: `其他费`, visible: true },
        { key: 14, label: `产品费`, visible: true },
        { key: 15, label: `操作费`, visible: true },
        { key: 16, label: `续件费`, visible: true },
        { key: 17, label: `打包费`, visible: true },
        { key: 18, label: `打包方式`, visible: true },
        { key: 19, label: `国家`, visible: true },
        { key: 20, label: `税费`, visible: true },
        { key: 21, label: `发货渠道`, visible: true },
        { key: 22, label: `运费模板`, visible: true },
        { key: 23, label: `运费`, visible: true },
        { key: 24, label: `总费用`, visible: true },
        { key: 25, label: `1688链接`, visible: true },
        { key: 26, label: `报价员`, visible: true },
        { key: 27, label: `创建人/创建时间`, visible: true },
        { key: 28, label: `修改人/修改时间`, visible: true },
        { key: 29, label: `报价备注`, visible: true },
        { key: 30, label: `内部备注`, visible: true },
        { key: 31, label: `运费变化`, visible: true },
      ], // 表头
      confirmModelInfoPDF:{
        visible: false,
        data: null,
        formInfo: {
          clientId: '', // 客户id
          location: '', // 海外仓/国内仓
          currency: '', // 币种
          preparedFor: '', // 报价人
        }
      }, // 确认一口价弹窗
      fixedPricedialogVisible: false, // 一口价弹窗
      doInvalidFixedPrice: false, // 是否先失效所有一口价
      content: '', // 同步一口价提示内容
      showCheck: false, // 是否显示同步一口价勾选框
      syncConfirmParams: {}, // 同步一口价确认参数
      syncLoading: false, // 同步一口价按钮状态
      exLoading: false, // 导出按钮状态
      mulType:"", // 批量查询字段
      noticeBillLoading: false,
      completeLoading: false, // 完成报价按钮状态
      completeConfirmDialog: {
        visible: false,
        previewLoading: false,
      },
      completeRequestParamsCache: null, // 缓存完成报价请求参数
      previewQuotationPDF: {
        visible: false,
        data: null,
        formInfo: {
          clientId: '',
          location: '',
          currency: '',
          preparedFor: '',
        }
      },
      shippingChangeOptions: [], // 运费变化选项
      addAQuoteModal:{
        show: false
      }, // 添加多国报价弹框
    };
  },
  mounted() {
    this.resetPageHeight();
    this.$nextTick(() => {
      this.bindCzlistStickyScroll();
      this.updateCzlistStickyOffsets();
    });
    // this.exportToPDF();
  },
  beforeDestroy() {
    this.unbindCzlistStickyScroll();
  },
  deactivated() {
    this.unbindCzlistStickyScroll();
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
    this.getShipTplOptions();
    this.getDictData();
    // 表格列的显隐控制根据缓存进行调整
    let tableColumns = localStorage.getItem("fiexePriceColumns");
    if (tableColumns) {
      let columnsBylocal = JSON.parse(tableColumns);
      const routName = this.$route.name;
      if(columnsBylocal[routName]){
        // 比对两个columns，解决新增列
       for(let i = 0; i < this.columns.length; i++){
         let obj = this.columns[i];
         let isFlg = false;
         for(let j = 0; j < columnsBylocal[routName].length; j++){
           let ob2 = columnsBylocal[routName][j];
           if(obj.key === ob2.key){
             isFlg = true;
             break;
           }
         }
         if(!isFlg){
           columnsBylocal[routName].push(obj);
         }
       }
        this.columns = columnsBylocal[routName];
        this.$nextTick(()=>{
          this.resetPageHeight();
        })
      }
    }

  },
  activated() {
    this.handleQuery();
    this.$nextTick(() => {
      this.bindCzlistStickyScroll();
      this.updateCzlistStickyOffsets();
    });
  },
  methods: {
    /** 固定列外层 overflow:hidden 会导致 sticky 失效，用 transform 把操作按钮压在表格可视区内 */
    bindCzlistStickyScroll() {
      this.unbindCzlistStickyScroll();
      if (!this._czlistStickyOnScroll) {
        this._czlistStickyOnScroll = () => {
          if (this._czlistStickyRafPending) return;
          this._czlistStickyRafPending = true;
          requestAnimationFrame(() => {
            this._czlistStickyRafPending = false;
            this.updateCzlistStickyOffsets();
          });
        };
      }
      const table = this.$refs.mainTableRef;
      if (table && table.bodyWrapper) {
        this._czlistStickyBodyWrapper = table.bodyWrapper;
        table.bodyWrapper.addEventListener(
          "scroll",
          this._czlistStickyOnScroll,
          { passive: true }
        );
      }
      window.addEventListener("scroll", this._czlistStickyOnScroll, {
        passive: true
      });
      window.addEventListener("resize", this._czlistStickyOnScroll, {
        passive: true
      });
    },
    unbindCzlistStickyScroll() {
      if (this._czlistStickyBodyWrapper && this._czlistStickyOnScroll) {
        this._czlistStickyBodyWrapper.removeEventListener(
          "scroll",
          this._czlistStickyOnScroll
        );
      }
      this._czlistStickyBodyWrapper = null;
      if (this._czlistStickyOnScroll) {
        window.removeEventListener("scroll", this._czlistStickyOnScroll);
        window.removeEventListener("resize", this._czlistStickyOnScroll);
      }
    },
    updateCzlistStickyOffsets() {
      const table = this.$refs.mainTableRef;
      const wrap = table && table.bodyWrapper;
      const root = table && table.$el;
      if (!wrap || !root) return;
      const wrapRect = wrap.getBoundingClientRect();
      const inners = root.querySelectorAll(".czlist-sticky-inner");
      const list = Array.prototype.slice.call(inners);
      list.forEach(el => {
        el.style.transform = "";
      });
      void wrap.offsetHeight;
      list.forEach(el => {
        const td = el.closest("td");
        if (!td) return;
        const tdRect = td.getBoundingClientRect();
        const innerRect = el.getBoundingClientRect();
        const innerH = innerRect.height;
        if (!innerH) return;
        let shift = wrapRect.top - innerRect.top;
        const maxShift = Math.max(0, tdRect.bottom - innerH - innerRect.top);
        shift = Math.max(0, Math.min(shift, maxShift));
        el.style.transform = shift ? `translateY(${shift}px)` : "";
      });
    },
    getFilenameFromContentDisposition(cd) {
      if (!cd) return '';
      const star = cd.match(/filename\*\s*=\s*([^;]+)/i)?.[1];
      if (star) {
        const v = star.trim().replace(/^utf-8''/i, '').replace(/^["']|["']$/g, '');
        try { return decodeURIComponent(v); } catch { return v; }
      }
      const plain = cd.match(/filename\s*=\s*([^;]+)/i)?.[1];
      return plain?.trim().replace(/^["']|["']$/g, '') || '';
    },
    handleKeyEnter(event){
      const resultString = event.target.value;
      // 按空格进行分割 并筛除空字符
      const resultArray = resultString.split(' ').filter(item => item.trim() !== '');
      const countryCodeArray = resultArray.map(item => item.toUpperCase()).filter(item => this.contryOptionsBase.some(option => option.countryCode === item));
      // 在加入formData.countryCode 前,先与formData.countryCode 进行比对, 只增加不同的值
      const newCountryCodeArray = countryCodeArray.filter(item => !this.queryParams.countryCodes.includes(item));
      this.queryParams.countryCodes = [...this.queryParams.countryCodes, ...newCountryCodeArray];
      this.handleQuery();
    },
    // 表格行展开更多
    handleOpenRowItem(row, rowIndex){
      // 在rowindex的下面插入 row的subList 中的数据
      this.quotationList.forEach((items,index)=>{
        if(items.mainImgUrl){
          // 判断当前地址是否有?,去除?及后面的内容,只保留主体
          let mainImgUrl = items.mainImgUrl.split('?')[0];
          items.mainImgUrl = mainImgUrl;
        }
      })

      this.quotationList.splice(rowIndex + 1, 0, ...row.subList);
      if(this.tableType === 'tableConsolidation'){
        this.pictureMergingCells();
      }else {
        this.pictureMergingCellsByDetail();
      }

       row.isExpend = true;
      this.$nextTick(() => {
        if (this.$refs.mainTableRef) {
          this.$refs.mainTableRef.doLayout();
        }
        this.updateCzlistStickyOffsets();
      });
    },
    // 收起更多
    handleCloseRowItem(row, rowIndex){
      this.quotationList.forEach((items,index)=>{
        if(items.mainImgUrl){
          // 判断当前地址是否有?,去除?及后面的内容,只保留主体
          let mainImgUrl = items.mainImgUrl.split('?')[0];
          items.mainImgUrl = mainImgUrl;
        }
      })
      this.quotationList.splice(rowIndex + 1, row.subList.length);
      if(this.tableType === 'tableConsolidation'){
        this.pictureMergingCells();
      }else {
        this.pictureMergingCellsByDetail();
      }
      delete  row.isExpend;
      this.$nextTick(() => {
        if (this.$refs.mainTableRef) {
          this.$refs.mainTableRef.doLayout();
        }
        this.updateCzlistStickyOffsets();
      });
    },
    closeDialog(){
      this.drawer = false;
      this.getList();
    },
    // 先同国家多渠道最低运费检测，再同步一口价运费（同克重）检测，通过后打开同步一口价弹窗
    checkMultiChannelAndSync(syncparams1) {
      syncFixedPriceMultiChannelShipFeeCheck(syncparams1).then(res => {
        const multiList = res.data;
        const afterMultiChannel = () => {
          this.runSyncFixedPriceYfCheckThenOpenDialog(syncparams1);
        };
        if (multiList && multiList.length > 0) {
          let strsHTML = ``;
          multiList.forEach(item => {
            strsHTML += `<p class="text-overflow22" title="${item}" style="color: red; margin-bottom: 4px;">${item}</p>`;
          });
          this.$confirm(`
            <div style="width: 100%">
              ${strsHTML}
            </div>
          `, '同国家多渠道最低运费提示', {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            customClass: 'syncyf-boxmd',
            dangerouslyUseHTMLString: true,
            callback: (action) => {
              if (action === 'confirm') {
                afterMultiChannel();
              } else {
                this.$message.info('已取消操作');
              }
            }
          });
        } else {
          afterMultiChannel();
        }
      }).catch(() => {});
    },
    runSyncFixedPriceYfCheckThenOpenDialog(syncparams1) {
      syncFixedPriceCheckApi(syncparams1).then(res => {
        const resultYF = res.data;
        if (resultYF && resultYF.length > 0) {
          let strsHTML = ``;
          resultYF.forEach(item => {
            strsHTML += `<p class="text-overflow22"
title="${item}" style="color: red; margin-bottom: 4px;">${item}</p>`;
          });
          this.$confirm(`
            <div style="width: 100%">
              ${strsHTML}
            </div>
            `, '同克重运费不一致提示', {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            customClass: 'syncyf-boxmd',
            dangerouslyUseHTMLString: true,
            callback: (action, instance) => {
              if (action === 'confirm') {
                this.openSyncToFixedPriceCheckDialog(syncparams1);
              } else {
                this.$message.info('已取消同步');
              }
            }
          });
        }
        if (resultYF && resultYF.length === 0) {
          this.openSyncToFixedPriceCheckDialog(syncparams1);
        }
      }).catch(err => {

      });
    },
    openSyncToFixedPriceCheckDialog(syncparams1) {
      syncToFixedPriceCheckApi(syncparams1).then(r => {
        this.fixedPricedialogVisible = true;
        this.content = r.data.content;
        this.showCheck = r.data.showRadio;
        this.syncConfirmParams = { ...syncparams1 };
      });
    },
    handleArchiveReplaceSuccess() {
      this.getList();
      this.archiveDialog.visible = false;
    },
    handleArchivePreviewDrawerTitle(title) {
      if (this.detailObj && this.detailObj.type === "previewArchive") {
        this.drawerTitle = title;
      }
    },
    // pdf新版弹框关闭
    handleOutPdfNewClose(){
      this.bgLoading2 = false;
      this.confirmModelInfoPDF.visible = false;
    },
    // 预览报价弹框关闭
    handlePreviewPdfClose(){
      this.previewQuotationPDF.visible = false;
    },
    // 完成报价-确定
    handleCompleteConfirm(){
      this.completeLoading = true;
      this.completeConfirmDialog.visible = false;
      completeQuotationApi(this.completeRequestParamsCache).then(() => {
        this.$message.success("完成报价成功");
        this.handleQuery();
      }).finally(() => {
        this.completeLoading = false;
      });
    },
    // 完成报价-预览报价
    handleCompletePreview(){
      const params = JSON.parse(JSON.stringify(this.queryParams));
      if (this.multipleSelection.length > 0) {
        params.ids = this.multipleSelection.map(e => e.id);
      }
      params.targetCurrency = this.exportTargetCurrency;
      this.completeConfirmDialog.previewLoading = true;
      outputForCusFile(params).then(res => {
        const reuslt = res.data;
        if (!reuslt) {
          return this.$message.error('获取预览数据失败');
        }
        this.previewQuotationPDF.visible = true;
        const lengs = Object.getOwnPropertyNames(reuslt).length;
        if (lengs > 1) {
          this.$message.warning('客户报价单预览不支持客户多选, 默认预览第一个');
        }
        Object.keys(reuslt).forEach((itkey, index) => {
          reuslt[itkey].forEach(items => {
            items.styleCode = items.styleCode.replace(/;/g, "\n");
          });
          if (index === 0) {
            const dataListByCus = reuslt[itkey];
            const newDataBycus = [];
            dataListByCus.forEach(item => {
              const obj = {};
              if (item.size) {
                if (item.size === '0*0*0' || item.size === '0.0*0.0*0.0') {
                  item.size = '';
                }
              }
              if (item.shippingChannel && item.shippingChannel.toUpperCase() === 'G2G') {
                item.shippingChannel = 'usps/gofo/uni';
              }
              obj.number = item.styleCode || '';
              obj.product_name = item.productNameEn || item.styleCode;
              obj.product_picture = item.productUrlPlate || '';
              obj.product_price = item.productFee || '';
              obj.size = (item.multiAttr ? item.multiAttr + (item.size ? '\n' : '') : '') + item.size || '';
              obj.quantity = item.quantity || '';
              obj.shipping_country = item.countryCode || '';
              obj.shipping_channel = item.shippingChannel || '';
              obj.tax_fee = item.tax || '';
              obj.packing_fee = item.packingFee || '';
              obj.customization_fee = item.customizeFee || '';
              obj.shipping_fee = item.shippingFee || '';
              obj.total = item.total || '';
              obj.local_fulfillment = item.local_fulfillment || '';
              obj.more_details = (item.moreDetail || '') + (item.note ? (';' + item.note) : '');
              obj.processing_fee = item.operateCost || '';
              obj.renewal_fee = item.stepCost || '';
              obj.the_cost_of_shipping_to_overseas_warehouses_in_the_us = item.otherFee || '';
              obj.note = item.note || '';
              obj.currency = item.currency || 'USD'; // 币种
              obj.moq_text = item.moqText || ''; // MOQ信息
              obj.oversize_fee = item.overSizeFee || ''; // 超尺寸费
              obj.eu_process_cost = item.euProcessCost || ''; // 欧盟操作费
              newDataBycus.push(obj);
            });
            if (dataListByCus.length > 0) {
              this.previewQuotationPDF.formInfo = dataListByCus[0];
              // 要求:当前导出所有报价数据中，有[超尺寸费]、[其他费]字段金额大于0时，导出的报
              // 价单才显示该字段，为空为0，导出报价单不显示该字段
              const isOverSizeFeeFlg = dataListByCus.some(item => Number(item.overSizeFee) > 0);
              const isOtherFeeFlg = dataListByCus.some(item => Number(item.euProcessCost) > 0);
              this.previewQuotationPDF.formInfo.isOverSizeFeeFlg = isOverSizeFeeFlg;
              this.previewQuotationPDF.formInfo.isOtherFeeFlg = isOtherFeeFlg;
            }
            this.previewQuotationPDF.data = newDataBycus;
          }
        });
      }).catch(() => {
        this.$message.error('获取预览数据失败');
      }).finally(() => {
        this.completeConfirmDialog.previewLoading = false;
      });
    },
    // 单元格合并
    arraySpanMethod(params, table) {
      const { row, column, rowIndex, columnIndex } = params;

      // 首先打印一下以便调试
      // console.log('当前列名:', column.property, '列索引:', columnIndex, '行数据:', row, '行索引:', rowIndex);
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
      // 根据数量进行二次合并
      const mergeColumnsQuality = this.mergeColumnsQuality;
      if (mergeColumnsQuality.includes(column.property) && row.mergnum && row.mergnumQ) {
        const value = row[column.property];
        if (rowIndex === 0) {
          let count = 1;
          for (let i = 1; i < table.length; i++) {
            if (
              table[i][column.property] === value &&
              row.mergnumQ === table[i].mergnumQ && row.mergnum === table[i].mergnum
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
          const prevValue = table[rowIndex - 1][column.property];
          const prevObj = table[rowIndex - 1];
          if (value === prevValue && row.mergnumQ === prevObj.mergnumQ && row.mergnum === prevObj.mergnum) {
            return {
              rowspan: 0,
              colspan: 0
            };
          } else {
            let count = 1;
            for (let i = rowIndex + 1; i < table.length; i++) {
              if (
                table[i][column.property] === value &&
                row.mergnumQ === table[i].mergnumQ && row.mergnum === table[i].mergnum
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
    // 明细下单元格合并逻辑
    arraySpanMethod2(params, table) {
      const { row, column, rowIndex, columnIndex } = params;

      // 首先打印一下以便调试
      // console.log('当前列名:', column.property, '列索引:', columnIndex, '行数据:', row, '行索引:', rowIndex);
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
      // 根据数量进行二次合并
      const mergeColumnsQuality = this.mergeColumnsQuality;
      if (mergeColumnsQuality.includes(column.property) && row.mergnum && row.mergnumQ) {
        const value = row[column.property];
        if (rowIndex === 0) {
          let count = 1;
          for (let i = 1; i < table.length; i++) {
            if (
              table[i][column.property] === value &&
              row.mergnumQ === table[i].mergnumQ && row.mergnum === table[i].mergnum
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
          const prevValue = table[rowIndex - 1][column.property];
          const prevObj = table[rowIndex - 1];
          if (value === prevValue && row.mergnumQ === prevObj.mergnumQ && row.mergnum === prevObj.mergnum) {
            return {
              rowspan: 0,
              colspan: 0
            };
          } else {
            let count = 1;
            for (let i = rowIndex + 1; i < table.length; i++) {
              if (
                table[i][column.property] === value &&
                row.mergnumQ === table[i].mergnumQ && row.mergnum === table[i].mergnum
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
      // // 处理数据合并根据是否上下行同一 id 合并
      for (let i = 0; i < products.length; i++) {
        let row = products[i];
        row.mergnum = row.id + "i";
        if (i >= 1) {
          let preRow = products[i - 1];
          if (row.id === preRow.id) {
            row.mergnum = row.id + "i";
            preRow.mergnum = preRow.id + "i";
            if (row.quantity === preRow.quantity) {
              row.mergnumQ = row.quantity + "Q";
              preRow.mergnumQ = preRow.quantity + "Q";
            }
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
              : [];
            let rowImgList = row.mainImgUrl ? row.mainImgUrl.split(",") : [];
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
      });
    },
    // 处理合并 明细表格 单元格时图片问题
    pictureMergingCellsByDetail() {
      let _this = this;
      const products = this.quotationList;
      // // 处理数据合并根据是否上下行同一 id + 国家 合并
      for (let i = 0; i < products.length; i++) {
        let row = products[i];
        const mergKeys = `${row.id}_${row.countryCode?row.countryCode:'HBY'}`;
        row.mergnum = mergKeys + "i";
        row.mergKeys = mergKeys;
        if (i >= 1) {
          let preRow = products[i - 1];
          const mergKeysPre = `${preRow.id}_${preRow.countryCode?preRow.countryCode:'HBY'}`;
          preRow.mergKeys = mergKeysPre;
          if (row.mergKeys === preRow.mergKeys) {
            row.mergnum = row.mergKeys + "i";
            preRow.mergnum = preRow.mergKeys + "i";
            if (row.quantity === preRow.quantity) {
              row.mergnumQ = row.quantity + "Q";
              preRow.mergnumQ = preRow.quantity + "Q";
            }
          }
        }
      }
      for (let i = 0; i < products.length; i++) {
        if (i > 0) {
          let row = products[i];
          // 获取上一行的数据
          const prevRow = products[i - 1];
          if (row.mergKeys === prevRow.mergKeys) {
            // 判断前一条数据中是否包含了当前图片地址
            let prevImgList = prevRow.mainImgUrl
              ? prevRow.mainImgUrl.split(",")
              : [];
            let rowImgList = row.mainImgUrl ? row.mainImgUrl.split(",") : [];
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
      });
    },
    // 多张图片合成
    getImgs(list, row, targetProperty = "productUrlPlate") {
      let _this = this;
      if (list.length === 0) {
        row.imgLen = 0;
        row[targetProperty] = "";
        return;
      }
      let imageUrls = list;
      // 用于存储加载完成的图片
      let images = [];
      let loadedCount = 0;
      list.forEach((url, index) => {
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.referrerPolicy = "no-referrer";
        img.src = url;
        img.onload = async () => {
          images[index] = img;
          loadedCount++;
          if (loadedCount === list.length) {
            // 所有图片加载完成后，合成图片
            await _this.combineImages(images, row, targetProperty);
          }
        };
      });
    },
    combineImages(images, row, targetProperty = "productUrlPlate") {
      let _this = this;
      let len = images.length;
      if (len === 0) {
        return;
      }
      row.imgLen = len;
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");

      // 设置画布大小 - 每行最多2个图片
      let gridNum = len > 1 ? 2 : 1;
      let gutterNum = 10;
      let cpy = Math.ceil(len / gridNum);

      // 找到所有图片中的最大宽度和高度作为统一尺寸
      let maxWidth = 0;
      let maxHeight = 0;
      images.forEach(img => {
        maxWidth = Math.max(maxWidth, img.width);
        maxHeight = Math.max(maxHeight, img.height);
      });

      // 🔥 关键修改：根据图片类型和数量动态调整最大尺寸
      let MAX_SIZE = 300; // 默认最大尺寸

      if (targetProperty === "productUrlPlate") {
        // 产品主图固定高度45对应的尺寸
        MAX_SIZE = 200; // 产品主图较小
      } else if (targetProperty === "moreDetailUrlPlate") {
        // moreDetail根据数量调整：数量大于4张时，增大尺寸
        if (len > 4) {
          MAX_SIZE = Math.min(400, 250 + (len - 4) * 30); // 数量越多，尺寸越大，最大400px
        } else {
          MAX_SIZE = 250; // 4张及以下时的默认尺寸
        }
      }

      // 限制最大尺寸，避免图片过大
      if (maxWidth > MAX_SIZE || maxHeight > MAX_SIZE) {
        const scale = Math.min(MAX_SIZE / maxWidth, MAX_SIZE / maxHeight);
        maxWidth = Math.floor(maxWidth * scale);
        maxHeight = Math.floor(maxHeight * scale);
      }

      const imageSizeX = maxWidth;
      const imageSizeY = maxHeight;

      // 计算画布大小
      canvas.width = imageSizeX * gridNum + (gridNum + 1) * gutterNum;
      canvas.height = imageSizeY * cpy + (cpy + 1) * gutterNum;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      images.forEach((e, i) => {
        let py = Math.floor(i / gridNum);
        let px = Math.floor(i % gridNum);

        // 计算图片绘制位置
        const drawX = gutterNum + px * (imageSizeX + gutterNum);
        const drawY = gutterNum + py * (imageSizeY + gutterNum);

        // 计算缩放后的图片尺寸
        let drawWidth = e.width;
        let drawHeight = e.height;

        // 如果原图片超过限制尺寸，按比例缩放
        if (e.width > MAX_SIZE || e.height > MAX_SIZE) {
          const scale = Math.min(MAX_SIZE / e.width, MAX_SIZE / e.height);
          drawWidth = Math.floor(e.width * scale);
          drawHeight = Math.floor(e.height * scale);
        }

        // 计算图片在单元格中的居中位置
        const imgCenterX = drawX + (imageSizeX - drawWidth) / 2;
        const imgCenterY = drawY + (imageSizeY - drawHeight) / 2;

        // 绘制图片，可能进行适当缩放
        ctx.drawImage(e, imgCenterX, imgCenterY, drawWidth, drawHeight);
      });

      // 使用较低的质量导出，减小文件大小
      const combinedImageUrl = canvas.toDataURL("image/jpeg", 0.7);

      row[targetProperty] = combinedImageUrl;

      // 🔥 关键修改：根据图片类型设置不同的高度策略
      if (targetProperty === "productUrlPlate") {
        // 产品主图固定高度45
        row.imgHeight = 45;
      } else if (targetProperty === "moreDetailUrlPlate") {
        // moreDetail根据实际canvas高度和图片数量设置
        const baseHeight = 45;
        const extraHeight = len > 4 ? (len - 4) * 15 : 0; // 超过4张时每张额外增加15px
        row.moreDetailImgHeight = Math.min(
          canvas.height,
          baseHeight + extraHeight
        );
      }
    },
    // 检查图片是否加载成功
    checkImage(url) {
      return new Promise((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.referrerPolicy = "no-referrer";
        img.onload = () => resolve(url);
        img.onerror = () => resolve(false);
        img.src = url;
      });
    },
    getList() {
      const params = { ...this.queryParams };
      if (!params.profitMarginStart && !params.profitMarginEnd) {
        delete params.profitMarginType;
      }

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
        if(this.tableType === 'table'){
          this.pictureMergingCellsByDetail();
        }else {
          this.pictureMergingCells();
        }
        this.$nextTick(() => {
          if (this.$refs.mainTableRef) {
            this.$refs.mainTableRef.doLayout();
          }
          this.bindCzlistStickyScroll();
          this.updateCzlistStickyOffsets();
        });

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
      this.queryParams = this._.cloneDeep(this.cloneQueryParams);
      this.profitRateSearchLabel = '运费利润率';
      this.handleCommand("1");
      this.handleCommand1("1");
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
    handleProfitRateTypeCommand(command) {
      const selectedItem = this.profitRateSearchTypes.find(
        item => item.command === command
      );
      if (selectedItem) {
        this.profitRateSearchLabel = selectedItem.label;
      }
      this.queryParams.profitMarginType = command;
    },
    handleCommand1(command) {
      const selectedItem = this.selectNoteTypes.find(
        item => item.command === command
      );
      if (selectedItem) {
        this.selectNoteLabel = selectedItem.label;
      }
      this.queryParams.noteType = command;
    },

    // 批量款式条件触发
    mulHandleQuery(data,type) {
      if(!data){
        this.mulType = type;
        this.mulSearchDialogData.show = true;
      } else {
        this.handleQuery();
      }
    },
    // 功能按钮通过type区分
    handleButtonByType(type) {
      switch (type) {
        case "1": //导入更新报价
          this.modalImportUpdated.show = true;
          break;
        case "2": //导出报价
        const exportParamsObj = { ...this.queryParams };
          for (const key in exportParamsObj) {
            if (exportParamsObj[key] === "") {
              delete exportParamsObj[key];
            }
          }
          const exportExcludeFields = ["current", "size", "queryType", "status" ,"noteType","profitMarginType"];
          const exportResult = this.checkRequiredFields(
            exportParamsObj,
            exportExcludeFields
          );
          if (this.multipleSelection.length === 0 && !exportResult) {
            this.$message.warning("请选择条件或者勾选数据后再导出");
            return;
          } else {
            const Exids = [...new Set(this.multipleSelection.map(e => e.id))];
            const exportParams =
            this.multipleSelection.length === 0 ? exportParamsObj : { ids: Exids };
            exportParams.targetCurrency = this.exportTargetCurrency;
            // 明细视角下 需要添加勾选项所涉及的国家
            if (this.tableType === 'table' && this.multipleSelection.length > 0) {
              exportParams.countryCodes = this.multipleSelection.map(e => e.countryCode);
              exportParams.flatQuery = true;
              exportParams.shippingChannel = this.multipleSelection.map(e => e.shippingChannel);
              // let quantityAndUnit = [];
              // this.multipleSelection.forEach(e=>{
              //   let obj = `${e.quantity}_${e.quantityUnit}`;
              //   quantityAndUnit.push(obj)
              // })
              // exportParams.quantityAndUnit = quantityAndUnit;

            }
            const that = this;
            if(that.exLoading) return;
            that.exLoading = true;
            that.$confirm("是否确认导出所选报价单?", {
                confirmButtonText: "确定",
                cancelButtonText: "取消",
                type: "warning"
              })
              .then(function () {
                outputFile(exportParams).then(res => {
                  that.exportFile(res, "报价单.xlsx", "application/vnd.ms-excel");
                }).finally(() => {
                  that.exLoading = false;
                });
              }).catch( () => {
                that.exLoading = false;
            });
          }
          // let params2 = JSON.parse(JSON.stringify(this.queryParams));
          // let isFlg = this.checkRequiredFields(params2, [
          //   "current",
          //   "size",
          //   "queryType",
          //   "status"
          // ]);
          // let isEmtMultiple2 = true;
          // if (this.multipleSelection.length > 0) {
          //   isEmtMultiple2 = false;
          //   params2.ids = this.multipleSelection.map(e => e.id);
          // }
          // if (!isFlg && isEmtMultiple2) {
          //   this.$message.warning("请先选择报价单或填写检索条件");
          //   return;
          // }
          // if (isEmtMultiple2) {
          //   this.$message.warning("请先选择报价单");
          //   return;
          // }
          // this.$confirm("确定要导出报价单吗?", "提示", {
          //   confirmButtonText: "确定",
          //   cancelButtonText: "取消",
          //   type: "warning"
          // })
          //   .then(() => {
          //     let ids = this.multipleSelection.map(e => e.id);
          //     this.bgLoading1 = true;
          //     outputFile({ ids: ids }).then(data => {
          //       this.bgLoading1 = false;
          //       this.$message.success("导出完成");
          //       let name = "报价单";
          //       let blob = new Blob([data], {
          //         type: "application/vnd.ms-excel"
          //       }); // 构造一个blob对象来处理数据，并设置文件类型
          //       let a = document.createElement("a"); // 生成一个a标签
          //       let href = window.URL.createObjectURL(blob); //创建下载的链接
          //       a.href = href; //指定下载链接
          //       a.download = name + ".xls"; //指定下载文件名
          //       document.body.appendChild(a); //把a标签加到页面中
          //       a.click(); //触发a标签下载
          //       document.body.removeChild(a); //下载完成移除元素
          //       window.URL.revokeObjectURL(href); //释放掉blob对象
          //     });
          //   })
          //   .catch(() => {
          //     this.$message({
          //       type: "info",
          //       message: "已取消操作"
          //     });
          //   });

          break;
        case "3": //导出客户报价
          let params3 = JSON.parse(JSON.stringify(this.queryParams));
          params3.targetCurrency = this.exportTargetCurrency;
          let isFlg2 = this.checkRequiredFields(params3, [
            "current",
            "size",
            "queryType",
            "status",
            "noteType"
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
          this.$confirm("确定要导出客户报价单吗?", "提示", {
            confirmButtonText: "确定",
            cancelButtonText: "取消",
            type: "warning"
          })
            .then(() => {
              this.bgLoading2 = true;

              // 构建聚水潭导出参数（与客户报价参数一致）（先注释）
              // const jstParams = JSON.parse(JSON.stringify(params3));
              // for (const key in jstParams) {
              //   if (jstParams[key] == "" || (Array.isArray(jstParams[key]) && jstParams[key].length === 0)) {
              //     delete jstParams[key];
              //   }
              // }

              outputForCusFile(params3).then(res => {
                this.bgLoading2 = false;
                const reuslt = res.data;
                if(!reuslt){
                  return this.$message.error('导出失败')
                }
                this.confirmModelInfoPDF.visible = true;
                const lengs = Object.getOwnPropertyNames(reuslt).length;
                if(lengs > 1){
                  this.$message.warning('客户报价单导出PDF不支持客户多选, 默认导出第一个');
                }
                Object.keys(reuslt).forEach((itkey, index) => {
                  reuslt[itkey].forEach(items => {
                    items.styleCode = items.styleCode.replace(/;/g, "\n");
                  });
                  if(index === 0){
                    const dataListByCus = reuslt[itkey];
                    // 数组字段统一转化
                    const newDataBycus = [];
                    dataListByCus.forEach(item => {
                      const obj = {};
                      if(item.size){
                        if(item.size === '0*0*0' || item.size=== '0.0*0.0*0.0'){
                          item.size = '';
                        }
                      }
                      // 如果渠道代码为G2G 转为 usps/gofo/uni
                      if(item.shippingChannel && item.shippingChannel.toUpperCase() === 'G2G'){
                        item.shippingChannel = 'usps/gofo/uni';
                      }
                      // 数量通过productInfo 的内容进行截取，取*后面的内容；当出现多个拼接如+ 或者；时不处理
                      obj.number = item.styleCode || ''; // sku信息
                      obj.product_name = item.productNameEn || item.styleCode; // 图片
                      obj.product_picture = item.productUrlPlate || ''; // 图片
                      obj.product_price = item.productFee || ''; // 产品费
                      obj.size = (item.multiAttr?item.multiAttr + (item.size?'\n':''):'') + item.size || ''; // 产品尺寸
                      obj.quantity = item.quantity || ''; // 产品数量
                      obj.shipping_country = item.countryCode || ''; // 国家
                      obj.shipping_channel = item.shippingChannel || ''; // 渠道
                      obj.tax_fee = item.tax || ''; // 税费
                      obj.packing_fee = item.packingFee || ''; // 打包费
                      obj.customization_fee = item.customizeFee || ''; // 定制费
                      obj.shipping_fee = item.shippingFee || ''; // 运费
                      obj.total = item.total || ''; // 总费用
                      obj.local_fulfillment = item.local_fulfillment || '';
                      obj.more_details = (item.moreDetail || '') + (item.note?(';'+ item.note):''); // 更多详情
                      obj.processing_fee = item.operateCost || ''; // 操作费
                      obj.renewal_fee = item.stepCost || ''; // 续件费
                      // obj.product_fee = item.productFee || ''; // 产品费
                      obj.the_cost_of_shipping_to_overseas_warehouses_in_the_us = item.otherFee || '';
                      obj.note = item.note || ''; // 备注
                      obj.currency = item.currency || 'USD'; // 币种
                      obj.moq_text = item.moqText || ''; // MOQ信息
                      obj.oversize_fee = item.overSizeFee || ''; // 超尺寸费
                      obj.eu_process_cost = item.euProcessCost || ''; // 欧盟操作费
                      newDataBycus.push(obj);
                    })
                    if(dataListByCus.length > 0){
                      this.confirmModelInfoPDF.formInfo = dataListByCus[0];
                      // 要求:当前导出所有报价数据中，有[超尺寸费]、[欧盟操作费]字段金额大于0时，导出的报
                      // 价单才显示该字段，为空为0，导出报价单不显示该字段
                      const isOverSizeFeeFlg = dataListByCus.some(item => Number(item.overSizeFee) > 0);
                      const isOtherFeeFlg = dataListByCus.some(item => Number(item.euProcessCost) > 0);
                      this.confirmModelInfoPDF.formInfo.isOverSizeFeeFlg = isOverSizeFeeFlg;
                      this.confirmModelInfoPDF.formInfo.isOtherFeeFlg = isOtherFeeFlg;
                    }
                    this.confirmModelInfoPDF.data = newDataBycus;
                  }


                });

                // this.exportToPDF(res.data);
              }).catch(err=>{
                this.bgLoading2 = false;
              });

              // 2. 聚水潭SKU（额外导出）（先注释）
              // exportJstSkuAPi(jstParams).then(res => {
              //   const d = new Date();
              //   const mmdd = String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0');
              //   this.exportFile(res, `聚水潭SKU${mmdd}.xlsx`, "application/vnd.ms-excel");
              // }).catch(() => {
              //   console.log("聚水潭SKU导出失败");
              // }).finally(() => {
              //   // this.bgLoading2 = false;
              // });


            })
            .catch(() => {
              this.bgLoading2 = false;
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
              // 明细视角下 需要添加勾选项所涉及的国家
              let mulcofirmParams = {};
              if (this.tableType === 'table' && this.multipleSelection.length > 0) {
                mulcofirmParams.countryCodes = this.multipleSelection.map(e => e.countryCode);
                mulcofirmParams.flatQuery = true;
                mulcofirmParams.shippingChannel = this.multipleSelection.map(e => e.shippingChannel);
                // let quantityAndUnit = [];
                // this.multipleSelection.forEach(e=>{
                //   let obj = `${e.quantity}_${e.quantityUnit}`;
                //   quantityAndUnit.push(obj)
                // })
                // mulcofirmParams.quantityAndUnit = quantityAndUnit;
              }
              mulcofirmParams.ids = ids;
              batchDelByView(mulcofirmParams).then(res => {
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
          let excludeFields = ["current", "size", "queryType", "status","noteType"];
          let result = this.checkRequiredFields(params, excludeFields);
          if (this.multipleSelection.length == 0 && !result) {
            this.$message.warning("请选择要推送BS的订单");
            return;
          } else {
            this.$confirm("确认将所选报价提交给BS？提交后状态变更为【待BS确认】，不会同步到一口价!", "提示", {
              confirmButtonText: "确定",
              cancelButtonText: "取消",
              type: "warning"
            }).then(() => {
              const ids = [...new Set(this.multipleSelection.map(e => e.id))];
              const bsConfirmParams =
                this.multipleSelection.length === 0 ? params : { ids: ids };
              bsConfirm(bsConfirmParams).then(res => {
                this.$message.success("提交成功!");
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
          const mulExcludeFields = ["current", "size", "queryType", "status","noteType"];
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
            // 明细视角下 需要添加勾选项所涉及的国家
            if (this.tableType === 'table' && this.multipleSelection.length > 0) {
              mulcofirmParams.countryCodes = this.multipleSelection.map(e => e.countryCode);
              mulcofirmParams.flatQuery = true;
              mulcofirmParams.shippingChannel = this.multipleSelection.map(e => e.shippingChannel);
              // let quantityAndUnit = [];
              // this.multipleSelection.forEach(e=>{
              //   let obj = `${e.quantity}_${e.quantityUnit}`;
              //   quantityAndUnit.push(obj)
              // })
              // mulcofirmParams.quantityAndUnit = quantityAndUnit;
            }
            this.modelMultipleUpdate.show = true;
            this.modelMultipleUpdate.formInfo = mulcofirmParams;
          }
          break;
        case "7": //导入报价需求
          this.modalImportNeed.show = true;
          break;
        case "8": //导出报价需求 - 旧版
          let params4 = JSON.parse(JSON.stringify(this.queryParams));
          let isFlg3 = this.checkRequiredFields(params4, [
            "current",
            "size",
            "queryType",
            "status",
            "noteType"
          ]);
          let isEmtMultiple4 = true;
          if (this.multipleSelection.length > 0) {
            isEmtMultiple4 = false;
            params4.ids = this.multipleSelection.map(e => e.id);
          }
          if (!isFlg3 && isEmtMultiple4) {
            this.$message.warning("请先选择报价单或填写检索条件");
            return;
          }
          this.$confirm("确定要导出客户报价单吗?", "提示", {
            confirmButtonText: "确定",
            cancelButtonText: "取消",
            type: "warning"
          })
            .then(() => {
              this.bgLoading2 = true;
              outputForCusFile(params4).then(res => {
                this.bgLoading2 = false;
                const reuslt = res.data;
                if(!reuslt){
                  return this.$message.error('导出失败')
                }
                this.exportToPDF(res.data);
              });
            })
            .catch(() => {
              this.$message({
                type: "info",
                message: "已取消操作"
              });
            });

          break;
        case "9": //同步一口价
        let syncparams = { ...this.queryParams };
          for (const key in syncparams) {
            if (syncparams[key] == "") {
              delete syncparams[key];
            }
          }
          let syncExcludeFields = ["current", "size", "queryType", "status","noteType"];
          let syncResult = this.checkRequiredFields(syncparams, syncExcludeFields);
          if (this.multipleSelection.length == 0 && !syncResult) {
            this.$message.warning("请选择要同步的订单");
            return;
          } else {
            const ids = [...new Set(this.multipleSelection.map(e => e.id))];
            const countryCodestt = this.multipleSelection.map(e => e.countryCode);
            const syncparams1 = this.multipleSelection.length === 0 ? syncparams : { ids: ids, countryCodes: countryCodestt };
            this.checkMultiChannelAndSync(syncparams1);

          }

          break;
        case "10": // 通知财务出账
          if(!this.queryParams.cusCodes || this.queryParams.cusCodes.length == 0){
            this.$message.warning('请在搜索条件中选择需要通知的客户');
            return;
          }
          this.$confirm('请确认是否通知财务出账?', '提示', {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning',
          }).then(() => {
            this.noticeBillLoading = true;

            const cusIds = this.queryParams.cusCodes.map(cusCode => {
              const customer = this.merchantOptions.find(item => item.cusCode === cusCode);
              return customer ? customer.id : null;
            }).filter(id => id !== null);
            const noticeBillparams = {
              cusIds: cusIds,
            };
            notcieOutBillApi(noticeBillparams).then(()=>{
              this.$message.success('通知成功');
            }).finally(()=>{
              this.noticeBillLoading = false;
            })
           }).catch(() => {
            // this.$message('用户取消了操作');
            });
          break;
        case "11": // 一键取消改价
        const cancelPriceParamsObj = { ...this.queryParams };
          for (const key in cancelPriceParamsObj) {
            if (cancelPriceParamsObj[key] == "") {
              delete cancelPriceParamsObj[key];
            }
          }
          const cancelPriceExcludeFields = ["current", "size", "queryType", "status" ,"noteType"];
          const cancelPriceResult = this.checkRequiredFields(
            cancelPriceParamsObj,
            cancelPriceExcludeFields
          );
          if (this.multipleSelection.length == 0 && !cancelPriceResult) {
            this.$message.warning("请选择条件或者勾选数据后再取消改价");
            return;
          } else {
            const cancelPriceIds = [...new Set(this.multipleSelection.map(e => e.id))];
            const cancelPriceParams =
            this.multipleSelection.length === 0 ? cancelPriceParamsObj : { ids: cancelPriceIds };
            if (this.tableType === 'table' && this.multipleSelection.length > 0) {
              cancelPriceParams.flatQuery = true;
              cancelPriceParams.countryCodes = this.multipleSelection.map(e => e.countryCode);
            }
            const that = this;
            that.$confirm("是否确认取消改价?<br/>取消后将恢复为最近一次的报价单金额", '提示',{
                confirmButtonText: "确定",
                cancelButtonText: "取消",
                type: "warning",
                dangerouslyUseHTMLString: true,
              })
              .then(function () {
                cancalChangeApi(cancelPriceParams).then(res=>{
                  that.$message.success('取消改价成功');
                  that.getList();
                });
              }).catch(() => {});
          };
          break;
        case '12': //添加多国家报价
          this.addAQuoteModal.show = true;
          break;

        case '13': // 失效报价
          let isEmtMultipleIsvalid = true;
          if (this.multipleSelection.length > 0) {
            isEmtMultipleIsvalid = false;
          }
          if (isEmtMultipleIsvalid) {
            this.$message.warning("请先选择报价单");
            return;
          }
          this.$confirm("确定要失效此报价单吗?", "提示", {
            confirmButtonText: "确定",
            cancelButtonText: "取消",
            type: "warning"
          })
            .then(() => {
              let ids = this.multipleSelection.map(e => e.id);
              batchExpired(ids).then(res => {
                this.$message.success("失效成功");
                this.handleQuery();
              });
            })
            .catch(() => {
              this.$message({
                type: "info",
                message: "已取消失效"
              });
            });
          break;
        case '15': // 完成报价
          const completeParamsObj = { ...this.queryParams };
          for (const key in completeParamsObj) {
            if (completeParamsObj[key] == "" || (Array.isArray(completeParamsObj[key]) && completeParamsObj[key].length === 0)) {
              delete completeParamsObj[key];
            }
          }
          const completeExcludeFields = ["current", "size", "queryType", "status", "noteType", "flatQuery"];
          const completeHasSearch = this.checkRequiredFields(completeParamsObj, completeExcludeFields);
          const completeHasSelected = this.multipleSelection.length > 0;

          if (!completeHasSelected && !completeHasSearch) {
            this.$message.warning("请选择条件或者勾选数据后再操作");
            return;
          }
          {
            const completeIds = [...new Set(this.multipleSelection.map(e => e.id))];
            const completeRequestParams = completeHasSelected
              ? { ids: completeIds }
              : completeParamsObj;
            this.completeRequestParamsCache = completeRequestParams;
            this.completeConfirmDialog.visible = true;
          }
          break;

        case '14':// 导出为聚水潭SKU
          const jstExportParamsObj = { ...this.queryParams };
          for (const key in jstExportParamsObj) {
            if (jstExportParamsObj[key] == "" || (Array.isArray(jstExportParamsObj[key]) && jstExportParamsObj[key].length === 0)) {
              delete jstExportParamsObj[key];
            }
          }
          const jstExportExcludeFields = ["current", "size", "queryType", "status", "noteType"];
          const jstExportResult = this.checkRequiredFields(jstExportParamsObj, jstExportExcludeFields);
          if (this.multipleSelection.length == 0 && !jstExportResult) {
            this.$message.warning("请选择条件或者勾选数据后再导出");
            return;
          }
          // 按条件导出且当前查询无数据：不发起导出，避免空结果
          if (this.multipleSelection.length === 0 && Number(this.total) === 0) {
            this.$message.warning("当前没有可导出的数据，请重新选择后重试");
            return;
          }
          const jstIds = [...new Set(this.multipleSelection.map(e => e.id))];
          const jstExportParams = this.multipleSelection.length === 0 ? jstExportParamsObj : { ids: jstIds };
          const that = this;
          if (that.exportJSTLoading) return;
          that.exportJSTLoading = true;
          that.$confirm("是否确认导出所选报价单为聚水潭SKU?", {
            confirmButtonText: "确定",
            cancelButtonText: "取消",
            type: "warning"
          })
            .then(function () {
              exportJstSkuAPi(jstExportParams).then(res => {
                const d = new Date();
                const mmdd = String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0');
                const cd = res?.headers?.['content-disposition'] || res?.headers?.['Content-Disposition'];
                const serverFilename = that.getFilenameFromContentDisposition(cd);
                const filename = serverFilename || `聚水潭SKU${mmdd}.xlsx`;
                that.exportFile(res.data, filename, "application/vnd.ms-excel");
                that.$message.success("导出成功");
              }).catch(() => {
                // that.$message.error("导出失败");
                console.log('导出失败')
              }).finally(() => {
                that.exportJSTLoading = false;
              });
            })
            .catch(() => {
              that.exportJSTLoading = false;
            });
          break;
        default:
          return;
      }
    },
    // 平台SKU点击跳转
    handleOpenSkuUrl(urlInfo) {
      if (urlInfo) {
        const urlList = urlInfo.split(";");
        urlList.forEach(item => {
          window.open(item);
        });
      }
    },
    // tabs切换
    handleTabsClick(tab) {
      // this.activeName = tab.name;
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
        case "add":
         this.drawerTitle = '新增报价单';
          this.drawer = true;
          this.detailObj = {
            type: "add"
          }
          break;
        case "edit": //编辑
          this.drawerTitle = '编辑报价单';
          this.drawer = true;
          this.detailObj = {
            id: item.id,
            type: "edit"
          }
          break;
        case "copy": //复制
          this.modelCopyInfo.show = true;
          this.modelCopyInfo.item = item;
          break;
        case "detail": // 详情
          this.drawerTitle = '报价单详情';
          this.drawer = true;
          this.detailObj = {
            id: item.id,
            type: "detail"
          }
          break;
        default:
          return;
      }
    },
    /** 列表行是否展示「查看历史报价」（与后端 QuotationListDTO.hasArchive 对齐） */
    quotationRowHasArchive(row) {
      if (!row) return false;
      const v = row.hasArchive;
      if (v === true || v === 1) return true;
      if (typeof v === "string") {
        const s = v.trim().toLowerCase();
        return s === "1" || s === "true";
      }
      return false;
    },
    openQuotationArchiveDialog(row) {
      if (!row || row.id == null) {
        this.$message.warning("缺少报价单ID");
        return;
      }
      this.archiveDialog.quotationId = row.id;
      this.archiveDialog.quotationNo =
        row.quotationNo || row.quotation_no || "";
      this.archiveDialog.list = [];
      this.archiveDialog.visible = true;
      this.fetchQuotationArchiveList();
    },
    fetchQuotationArchiveList() {
      const id = this.archiveDialog.quotationId;
      if (id == null) return;
      this.archiveDialog.loading = true;
      getQuotationArchiveList(id)
        .then(res => {
          const raw = res && res.data;
          this.archiveDialog.list = Array.isArray(raw)
            ? raw
            : raw && Array.isArray(raw.records)
              ? raw.records
              : [];
        })
        .catch(() => {
          this.archiveDialog.list = [];
        })
        .finally(() => {
          this.archiveDialog.loading = false;
        });
    },
    onArchiveDialogClosed() {
      this.archiveDialog.quotationId = null;
      this.archiveDialog.quotationNo = "";
      this.archiveDialog.list = [];
    },
    archiveTimeDisplay(row) {
      const r = row || {};
      return (
        r.gmtCreate ||
        r.createTime ||
        r.archiveTime ||
        r.snapshotTime ||
        r.gmtModified ||
        "—"
      );
    },
    openArchivePreview(row) {
      if (!row || row.id == null) {
        this.$message.warning("缺少历史报价ID");
        return;
      }
      const qNo =
        row.quotationNo ||
        row.quotation_no ||
        this.archiveDialog.quotationNo ||
        "";
      const snapTime = this.archiveTimeDisplay(row);
      const timePart =
        snapTime && String(snapTime).trim() && snapTime !== "—"
          ? snapTime
          : "";
      const prefix = [qNo, timePart].filter(t => t && String(t).trim()).join(" ");
      this.drawerTitle = prefix ? `${prefix} 历史报价预览` : "历史报价预览";
      this.detailObj = {
        type: "previewArchive",
        archiveId: row.id,
        archiveSnapTime: snapTime,
        archiveQuotationNo: qNo
      };
      this.drawer = true;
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

      // 产品费 = (采购价 productPrice + 国内运费 domesticShippingCosts) * (1 + 产品利润率 productFeeProfitRate%) / 产品汇率 exchangeRmbRate
      if (key === 'productFeeProfitRate') {
        const productPrice = parseFloat(row.productPrice) || 0;
        const domesticShippingCosts = parseFloat(row.domesticShippingCosts) || 0;
        const exchangeRmbRate = parseFloat(row.exchangeRmbRate) || 1;
        const profitRate = parseFloat(info) || 0;
        row.productFee = ((productPrice + domesticShippingCosts) / exchangeRmbRate * (1 + profitRate / 100)).toFixed(2);
      }

      if (key === 'productFee') {
        const productPrice = parseFloat(row.productPrice) || 0;
        const domesticShippingCosts = parseFloat(row.domesticShippingCosts) || 0;
        const exchangeRmbRate = parseFloat(row.exchangeRmbRate) || 1;
        const productFee = parseFloat(info) || 0;
        const costSum = productPrice + domesticShippingCosts;
        if (costSum > 0 && exchangeRmbRate > 0) {
          row.productFeeProfitRate = ((productFee * exchangeRmbRate / costSum - 1) * 100).toFixed(2);
        }
      }

      const containkey = [
        "styleCode",
        "productNameCn",
        "productNameEn",
        "volume",
        "weight",
        "operateCost",
        "stepCost",
        "customizeFee",
        "overSizeFee",
      ];
      const containkeyByQuantity = [
        "productFee"
      ];
      if (containkey.includes(key)) {
        const updatedRows = this.quotationList.filter(
          item => item.quotationNo === row.quotationNo
        );
        updatedRows.forEach(item => {
          item[key] = info;
        });
        this.quotationList = [...this.quotationList, ...updatedRows];
        delete row.countryCode;
      }
      if (containkeyByQuantity.includes(key)) {
        const updatedRows = this.quotationList.filter(
          item => item.quotationNo === row.quotationNo && item.quantity === row.quantity
        );
        updatedRows.forEach(item => {
          item[key] = info;
        });
        this.quotationList = [...this.quotationList, ...updatedRows];
        delete row.countryCode;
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
        this.contryOptionsBase = res.data;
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
    // 获取运费模板列表
    getShipTplOptions() {
      listShipTplApi().then(res => {
        this.shipTplOptions = res.data || [];
      });
    },
    // 获取发货渠道列表
    getShipMethodOptions() {
      listAllDefaultChannel().then(res => {
        this.shipMethodOptions = res.data;
        this.isAllCountryData = res.data;
      });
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

    // 图片点击预览/更多
    handleImgClick(item, index, type) {
      this.imgClickLoadingId = item.id;
      quotationImagesById(item.id).then(res => {
        const result = res.data || [];
        // 确保主图在列表中，若 API 未返回则手动补充到首位
        const mainImg = item.mainImgUrl;
        let imgList = [...result];
        if (mainImg && !imgList.includes(mainImg)) {
          imgList.unshift(mainImg);
        }
        if (imgList.length > 0) {
          this.$hevueImgPreview({
            multiple: true,
            nowImgIndex: 0,
            imgList,
            keyboard: true,
            clickMaskCLose: true
          });
        } else {
          this.$message.warning("暂无图片");
        }
      }).finally(() => {
        this.imgClickLoadingId = null;
      });
    },

    // 获取内部备注的第一张图片URL
    getFirstInternalImageUrl(row) {
      if (!row.internalUrlNotes || row.internalUrlNotes.length === 0) {
        return '';
      }
      // internalUrlNotes 可能是数组或逗号分隔的字符串
      if (Array.isArray(row.internalUrlNotes)) {
        return row.internalUrlNotes[0] || '';
      }
      if (typeof row.internalUrlNotes === 'string') {
        const urls = row.internalUrlNotes.split(',').filter(url => url.trim());
        return urls[0] || '';
      }
      return '';
    },

    // 获取内部备注的所有图片URL列表
    getInternalImageList(row) {
      if (!row.internalUrlNotes || row.internalUrlNotes.length === 0) {
        return [];
      }
      // internalUrlNotes 可能是数组或逗号分隔的字符串
      if (Array.isArray(row.internalUrlNotes)) {
        return row.internalUrlNotes.filter(url => url && url.trim());
      }
      if (typeof row.internalUrlNotes === 'string') {
        return row.internalUrlNotes.split(',').filter(url => url.trim());
      }
      return [];
    },

    // 内部备注图片点击预览
    handleInternalImgClick(item, index) {
      const imgList = this.getInternalImageList(item);
      if (imgList.length > 0) {
        this.internalImgClickLoadingId = item.id;
        this.$hevueImgPreview({
          multiple: true,
          nowImgIndex: 0,
          imgList,
          keyboard: true,
          clickMaskCLose: true
        });
        // 延迟清除loading状态，让图片加载动画有时间显示
        setTimeout(() => {
          this.internalImgClickLoadingId = null;
        }, 500);
      } else {
        this.$message.warning("暂无内部图片");
      }
    },

    // 采购备注
    handleHoverPopver() {
      if (
        !this.queryParams.cusCodes ||
        this.queryParams.cusCodes.length === 0
      ) {
        return;
      }
      const items = this.merchantOptions.find(
        e => e.cusCode === this.queryParams.cusCodes[0]
      );
      quotationPurchaseNoteById(items.id).then(res => {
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
      if(this.mulType === 'nameKeys') {
        this.queryParams.nameKeys = data.replace(/[，\n]/g, ",");
      } else {
        this.queryParams.zipCodes = data.replace(/[，\n]/g, ",");
      }
      this.handleQuery();
      this.mulSearchDialogData.show = false;
    },
    // 保存批量更新报价
    mulUpdateSave(data) {
      this.modelMultipleUpdate.sureLoading = true;
      const mulparams = {
        item: data,
        query: this.modelMultipleUpdate.formInfo
      };

      batchUpdate(mulparams).then(res => {
        const resultData = res.data;
        if(resultData && resultData.errorNum && resultData.errorNum > 0){
          let contentStr = `<div class="result-content">
      <div class="result-summary">
        <span style="display: inline-block; width: 4px; height: 16px; background-color: #409EFF;vertical-align: sub;margin-right: 8px;"></span>
        <span>提交结果:</span>
        ( 成功: <span style="color: #409eff;font-weight: 600;">${resultData.successNum}</span> 条;
         失败: <span style="color: #f56c6c; font-weight: 600;">${resultData.errorNum}</span> 条 )
      </div>`;
          if(resultData.errorDTOList.length > 0) {
            let str = `<div class="fail-list">
        <ul style="list-style-type: none; padding-left: 10px;">`
            let str1 = '';
            resultData.errorDTOList.forEach(itr=>{
              str1 += `<li style="padding: 5px 0; color: #F56C6C;">${itr.errorMessage}</li>`
            })
            let strEnd = str + str1 + `</ul></div>`
            contentStr = contentStr + strEnd
          }else{
            contentStr = contentStr + `</div>`
          }
          this.$alert(contentStr, '提示', {
            confirmButtonText: '确定',
            dangerouslyUseHTMLString: true,
            callback: action => {
              this.modelMultipleUpdate.show = false;
              this.modelMultipleUpdate.formInfo = null;
              this.handleQuery();
              this.modelMultipleUpdate.sureLoading = false;
            }
          });
         return
        }

        this.$message.success("批量更新成功");
        this.modelMultipleUpdate.show = false;
        this.modelMultipleUpdate.formInfo = null;
        this.handleQuery();
      }).catch(error => {
        this.$message.error("批量更新失败");
      }).finally(() => {
        this.modelMultipleUpdate.sureLoading = false;
      });
    },
    // 导出pdf
    exportToPDF(result) {
      let _this = this;
      pdfMake.vfs = pdfFonts.vfs;
      let columnsData = [
        { title: "Number", dataKey: "styleCode" },
        { title: "Product picture", dataKey: "productUrlPlate" },
        { title: "Product name", dataKey: "productNameEn" },
        { title: "Product type", dataKey: "productAttr" },
        { title: "Yes/No", dataKey: "yesOrNo" },
        { title: "Size", dataKey: "size" },
        { title: "Quantity", dataKey: "quantity" },
        { title: "Product price", dataKey: "productFee" },

        { title: "Operation Fee", dataKey: "operateCost" },
        { title: "Renewal Fee", dataKey: "stepCost" },

        { title: "Packing method", dataKey: "packingMethod" },
        { title: "Packing fee", dataKey: "packingFee" },
        { title: "Shipping country", dataKey: "countryCode" },
        { title: "TAX Fee", dataKey: "tax" },
        { title: "Shipping channel", dataKey: "shippingChannel" },
        { title: "Shipping fee", dataKey: "shippingFee" },
        { title: "Total", dataKey: "total" },
        { title: "More details", dataKey: "moreDetail" },
        { title: "Note", dataKey: "note" }
      ];
      let datas = result;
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
          Object.keys(keyObj).forEach(e => {
            if (keyObj[e] === e) {
              obj[e] = item[e];
            }
          });
          listArr.push(obj);
        });
        listArr.forEach(obj => {
          if (obj.productAttr === "普货") {
            obj.productAttr = "Common";
          }
        });

        for (let i = 0; i < listArr.length; i++) {
          let row = listArr[i];
          row.mergnum = row.styleCode + "i";
          if (i >= 1) {
            let preRow = listArr[i - 1];
            if (row.styleCode === preRow.styleCode) {
              row.mergnum = row.styleCode + "i";
              preRow.mergnum = preRow.styleCode + "i";
            }
          }
        }
        for (let i = 0; i < listArr.length; i++) {
          if (i > 0) {
            let row = listArr[i];
            // 获取上一行的数据
            const prevRow = listArr[i - 1];
            if (row.styleCode === prevRow.styleCode) {
              // 判断前一条数据中是否包含了当前图片地址
              let prevImgList = prevRow.productUrlPlate
                ? prevRow.productUrlPlate.split(",")
                : [];
              let rowImgList = row.productUrlPlate
                ? row.productUrlPlate.split(",")
                : [];
              let arr1 = rowImgList.concat(prevImgList);
              let arr2 = arr1.filter(
                (item, index) => arr1.indexOf(item) === index
              );
              row.productUrlPlate = arr2.join(",");
              prevRow.productUrlPlate = arr2.join(",");

              // 合并 moreDetail 字段（如果内容为图片，去重合并）
              let isImg = url =>
                /\.(jpg|jpeg|png|gif|webp|svg|bmp|ico)(\?.*)?$/i.test(url);
              let prevDetailList = prevRow.moreDetail
                ? prevRow.moreDetail.split(";")
                : [];
              let rowDetailList = row.moreDetail
                ? row.moreDetail.split(";")
                : [];
              // 判断是否都是图片
              let allImg = prevDetailList
                .concat(rowDetailList)
                .every(url => isImg(url));
              if (allImg) {
                let merged = rowDetailList.concat(prevDetailList);
                let unique = merged.filter(
                  (item, idx) => merged.indexOf(item) === idx
                );
                row.moreDetail = unique.join(",");
                prevRow.moreDetail = unique.join(",");
              }
            }
          }
        }
        // 当 listArr 只有一条时，处理 moreDetail
        if (listArr.length === 1) {
          let singleRow = listArr[0];
          if (singleRow.moreDetail) {
            // 判断 moreDetail 是否为图片URL格式
            const isImageUrl =
              /\.(jpg|jpeg|png|gif|webp|svg|bmp|ico)(\?.*)?$/i.test(
                singleRow.moreDetail
              );
            if (isImageUrl) {
              // 如果是图片，检查是否包含多个图片（用;分隔）
              if (singleRow.moreDetail.includes(";")) {
                // 多个图片用;分隔，需要处理成数组格式
                let moreDetailList = singleRow.moreDetail.split(";");
                // 过滤空值
                moreDetailList = moreDetailList.filter(
                  url => url && url.trim() !== ""
                );
                // 重新组合，保持;分隔符
                singleRow.moreDetail = moreDetailList.join(",");
              }
            }
          }
        }
        const proxyList = ["cdn.shopify.com"];

        const promises2 = listArr.map(async (e, i) => {
          let pclist = e.productUrlPlate.split(",");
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
          e.productUrlPlate = pclist.join(";");
          let pclist2 = e.productUrlPlate.split(";");
          const validUrls = await Promise.all(
            pclist2.map(url => _this.checkImage(url))
          );
          const imgPcList = validUrls.filter(item => item);
          // 获取图片数据
          await _this.getImgs(imgPcList, e);

          // 处理 moreDetail 图片（如果存在且为图片格式）
          if (e.moreDetail) {
            // 判断 moreDetail 是否为图片URL格式
            const isImageUrl =
              /\.(jpg|jpeg|png|gif|webp|svg|bmp|ico)(\?.*)?$/i.test(
                e.moreDetail
              );
            if (isImageUrl) {
              let moreDetailList = e.moreDetail.split(",");
              for (let i = 0; i < moreDetailList.length; i++) {
                const url = moreDetailList[i];
                if (url && url.includes("/noimg")) {
                  moreDetailList[i] = "";
                }
                const containsAny = proxyList.some(item => url.includes(item));
                if (url.indexOf("?") === -1) {
                  if (containsAny) {
                    moreDetailList[i] = url
                      ? url + "?width=300&height=300"
                      : "";
                  } else {
                    moreDetailList[i] = url
                      ? url + "?x-oss-process=image/resize,m_pad,w_300,h_300"
                      : "";
                  }
                } else {
                  if (containsAny) {
                    moreDetailList[i] = url
                      ? url.split("?")[0] + "?width=300&height=300"
                      : "";
                  } else {
                    moreDetailList[i] = url
                      ? url.split("?")[0] +
                        "?x-oss-process=image/resize,m_pad,w_300,h_300"
                      : "";
                  }
                }
              }
              moreDetailList = moreDetailList.filter(url => url);
              e.moreDetail = moreDetailList.join(";");
              let moreDetailList2 = e.moreDetail.split(";");
              const validMoreDetailUrls = await Promise.all(
                moreDetailList2.map(url => _this.checkImage(url))
              );
              const validMoreDetailList = validMoreDetailUrls.filter(
                item => item
              );
              await _this.getImgs(validMoreDetailList, e, "moreDetail");
            }
          }
          // 返回处理后的对象
          return e;
        });
        Promise.all(promises2).then(res => {
          const mergeColumns = [
            "styleCode",
            "productUrlPlate",
            "productNameEn",
            "productAttr",
            "yesOrNo",
            "size",
            "quantity",
            "packingMethod",
            "packageFee",
            "moreDetail"
          ]; // 需要合并的列的 property 名称
          listArr = res;
          let t = setTimeout(() => {
            clearTimeout(t);
            const bodytable = _this.processMerge(listArr, mergeColumns);
            // 插入合并尾部内容
            const footSpan = getTableFootKH();
            const clintInfo = getClinetInfoKH();
            clintInfo[0][0].text = `Client\'s name: (${e})`;
            clintInfo[0][8].text = `Quotation validity period: ${getDayTime()}`;
            const tableDataSet = [...bodytable, ...footSpan];
            docDefinition = {
              pageSize: "A4",
              pageOrientation: "portrait",
              pageMargins: [20, 40, 225, 40], //  [left, top, right, bottom]
              // header: { text: 'Header', fontSize: 14, bold: true }, // 页眉
              // footer: { text: 'Footer', fontSize: 10 }, // 页脚
              content: [
                {
                  table: {
                    headerRows: 0,
                    widths: _this.pdfWidth,
                    body: [
                      ...[
                        [
                          {
                            image:
                              "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAykAAAE0CAYAAAAovXwGAAAAAXNSR0IArs4c6QAAIABJREFUeF7snQeAHUd9/787W1+9olM59WpLcu8yYGOMMRakEIhJaImB0GNajE0MBiXEOGAMBkNISEI6zZDgAgYDxtiAsXHvsmRZ5aTT6fq9tnXm///N7rt7J3csnU6638LxdPf27c58ZvYx3/k1A3wwASbABJgAE2ACTIAJMAEmwASmEQFjGrWFm8IEmAATYAJMgAkwASbABJgAEwCLFJ4ETIAJMAEmwASYABNgAkyACUwrAixSptVwcGOYABNgAkyACTABJsAEmAATYJHCc4AJMAEmwASYABNgAkyACTCBaUWARcq0Gg5uDBNgAkyACTABJsAEmAATYAIsUngOMAEmwASYABNgAkyACTABJjCtCLBImVbDwY1hAkyACTABJsAEmAATYAJMgEUKzwEmwASYABNgAkyACTABJsAEphUBFinTaji4MUyACTABJsAEmAATYAJMgAmwSOE5wASYABNgAkyACTABJsAEmMC0IsAiZVoNBzeGCTABJsAEmAATYAJMgAkwARYpPAeYABNgAkyACTABJsAEmAATmFYEWKRMq+HgxjABJsAEmAATYAJMgAkwASbAIoXnABNgAkyACTABJsAEmAATYALTigCLlGk1HNwYJsAEmAATYAJMgAkwASbABFik8BxgAjOIwIYN68v1+uiFhgrOKZS8PhkIc8+ekfm5fOe3Qpm/4qqrbghmEA7uKhNgAkyACTABJjBNCbBImaYDw81iAvuKwN9f8odHGWb1TUpWTty546Fjz3n1S2Z1tHkoFT0I4WCwv4r+/jq++92fVFauOumXhll60M7N+qdL/u7bj++rNvB1mAATYAJMgAkwASbwfAiwSHk+tPhcJnAQEPjQh85c0FkQ5YE9m77TllPe8UcvSxxRP3zh/DIOWzkXQWMI+ZyBKKxlvTFRrQCzu1dh0+MDuP2eLUhUsefO+zdX5y04/OJ6YGwKVGn3FVdcN3AQdJ+byASYABNgAkyACRwCBFikHAKDyF1gAkTg4o+uvygJ+1b71Z2vXDDX6zjx2OXeymVdKDkx8k4Cy/BhxFUYIkFYG4MpYpiOCQgbMDz4DSAxilBWWb8OVyS29o7gmh/8oholpbDYseQWYXTdetnnfvh5Js4EmAATYAJMgAkwgf1JgEXK/qTL12YC+5HAB9730lfYYujw7Y8/cOHhq+cFa9csWdk928OqFXNQKgJ5O0LcGIUhfUi/Ac+zoXwfRhJDxQmMUgnwa4ijBFauACUlDNcDDAvx/xc9obIgzRwMpw279vh4fOswdvTU8fCjfT2eO/v2YmnBf8T23F9t2PCvQ/uxm3xpJsAEmAATYAJMYAYSYJEyAwedu3zwErjoohPaBnbsubq7u90eHtiy7qUnL/NWLu3E6jXLoVQNAg1E0SiQVKESH44FeLYFSIXYD2CZLmCagOkA9Tpg20AUpa/0bSATQChEUQQ772G05qPcMQfVBuC4nfBDD5Ua0NMzgl//5hFY+aWP9PUH0fwFK/56oL7rxg0bbiZ9wwcTYAJMgAkwASbABF4QARYpLwgff5gJ7H8CF75r3WvnzrHLmx6742OLF+XKp6xbO2fe3ALmtDvocCRMFaDRqCKRPhxbwck7kFEDwhZQSQIoASklkABmoYSoUoFlCSRJAiEEhGUBykjPIwuLYcCwbMgohPBcRI06LMdBECYQlgfHKyCKFWyvEz17ItRDD7t31/D97/+s56STz/nK1h1jdSnLOz7+uWv+b//T4TswASbABJgAE2AChyIBFimH4qhynw5qAh/60O8tKInwrG2P33fJCces6Js7211X8Bri5JNWwHWqMEUNthXCiOswg1ALDcgYsAzANpHUK1BKaWEBy0bYaMDJFyHjGEolME0TcRKm7ysDUZTANh0E9QBuoQSEoXb5QhxByRBG3kXSqMH0XKg4hoRCGIbIFTsRI496IJDLz0EYedjV28DDj/Zi+87a8OBoMmQ5nXd5uTkfHa4m/qev/N/eg3pguPFMgAkwASbABJjAlBFgkTJlqPlGTODpCWzYcJ433Hv/FbM6jfbNG+86e92JK7uOP3Y5Fs0voehIeFYEQ9agkjoEIghDAlJCQAAqu66h0n/Te0iNI2QVSQ8JGOSJpdJXI4GEAQUSKiYMJcjLa+JQIv2Mav2jgDKyH7ov3Yoki1KQyoQyHAirgMTMwQ8NVHwTu/tquOnWe2q339mP40448fqeXbXe7mVzP8JuYfw0MAEmwASYABNgAs9EgEUKzw8mcIAIfOTi1x7foUYLmx75zT8fd9zqUnd3YX7XLBMnn3g4DDWMJBpB4o8g5xiwSHjEobaYkOFEixEtICwtRsaFSFOvGGZLr1LRkoqUJBMxMaRBAseCAokUZLKDrpsKEH3oe2TXMkQqbAySLxYEYogkgGEkoE/rdggLUtiIlYEgNiGsMmKVR6yKuPveJ7B1WwV9fY0d27YN+ivXnvzuYeWNffbSa+88QEPAt2UCTIAJMAEmwASmKQEWKdN0YLhZhyaBj1949muC2sD7584vPD46vPmPXnx096wj18xH3hPwPAHLjFGvDcK2KIYkhKk9uAwYSkElkRYTWn+QhUQpJFCZxYTEBEmIprggoZH9tIoOLVaktppIbXGRUIbUlpT0IItK87OpOUZmF1V0c0j9O1loSLKQS5ig96lRkhzBhBY/9H6ixY2AEg78wEC5oxthaGJktIHBoTp+/sv7saVX7uleetTt1bFo6ycv+9UHqFeH5shzr5gAE2ACTIAJMIHnQ4BFyvOhxecygedJYMOGDZYx9Mu3OLZ/xKZNd73pJS9Z27F8aafb2eVg5bJOiKgXKhql0BHIOIJUETzHgpQxkiiGTTVMskMHv9Oyn7JzGRIyc8VKLSnkzpWKCK1DFAkFASVToUAuXS22kuYVocgKkrmHpZ/L3MS0VMiESyZgxu/TbJAWNxKi6VImDZ3GOG2AoYUKZQkzHRdKGvCDGIbpwnFygGHD8jpRi9vxyGO96NtTxd13b+q13bnbiqXurwyPCu8TV/zwX54nbj6dCTABJsAEmAATOEQIsEg5RAaSuzF9CHzoQ+fm/D0b/63gBUevWtJW9+s7jzz+2IXusUcvgZCjcN0IpilRGeqD51qwcw7ioKEtE+TKFVFWLSFgUlpgSWpBIMkEic68Jch6oiATBUtlImY83kRCCaVFSuoR1nTpsnQEyYQrVxZzQrKGREomVoSKIYWCUBNip/k5IxM8RuZfRm2ge6WWGNIlJgypdIyK1kta56i0/gpZVdyc7k8SkPXFgTQMxDDg5suAKKBeBRqBh9/cuRH3P7SrmqC0dVd/I5q/4sg3JNa6TRs2bMgU0PQZa24JE2ACTIAJMAEmsH8IsEjZP1z5qjOMwIaP/NE5fjx6xthgzx/69d55Z5x2ZPvRa7sxt8vEvO4CkrEdMFCDjKpA3NCB7yKfBwJyt6IFvtIpgSmUXZA4oWD0ROqFPx2qGWOio9uldvMiQWAptyVYfkJspPjNzHmK5A+lGW66dBmZu5dWEZn1hQQHxaykQfXj1pVEB5pAkCWGrDOSxE4zKl8hMSViI4GQ5KpmpmKEBBXVW6HDMqCiQP8zjiVsK63TkoQxTJfSHNe1qIkTE06uHbF0YVhtEE4Hdu2po3ePj3sf2hbe8+ATfYcfse5r/QNBB1Thmkuv+OEtM2yKcXeZABNgAkyACcwoAixSZtRwc2f3JYENG85da9Z3/enAjgf/+PA1i1Z2dtr2qpVdOOzwufAcH/VKH0wEiPwxeLYJ1xRIwghWztUWhajh6xTBputkwfAKitL+KgUhLMRxnFondGwHPaqp1aLVPQuJRWHvLa5e2fuTIjtaMoBpAK0GiUy8NK+bxanoOJSW2JQ0TqUZsE+1V9ImSdNAotKYFkptPC5SFAkdEl4hTB1YYyOJQu32JSyTwldgmVRk0tCpkYXrwq/XIEwbyjRh2Tn4MRAmFto6FmF4VGLjo7146JHd6NtdD3f1DG+ft/Tof6+Irus+97lr79+X48rXYgJMgAkwASbABA48ARYpB34MuAUHEYHPfe51q/v37Lqsq6tcHOh59PT1L1rlHL6kE/mCQrFsIAqHIFUFCnUII4RtmlBRrEWJRdYQYSFqhLBtL/WiMgWCmNILK1iWpV250oKKpl70Nw0SqUhJVQLZUYSRCpkkq+9OBhZK1jUhQFqEyCTBkgbLj6sMRZYRMSF8tFhJBUoaIJ9acgytWrLP6uul5ylhalFF19CuaJm7l/4MtceEdmUztDChzxiwbVfHqtC1tbuaYUAmEYQp9fkhZTHTRiABYToIY/qlCNfrQuA7sK0yenqGcOf9W/HLB3YHcxau+c3QULXS1jn//A0bvr/1IJpO3FQmwASYABNgAkzgaQiwSOGpwQSegcCGi199ZGfZXFIqhPl77vnZ3537uld0RtFA1+yuEg5bPg9qbACm9CFVCKXiNC2vmdYiIReuNKbkadL76niQJ998Ur2SicTA4ydSDMnEOS3pgvUZzyVso/WcvT//dDAmYlie94RpCczPQv9TJs3g/PE6L6kVSJ9jUKYw8hyjlMc2DFiQIKFDosqCMEwokYdTmoc7792EPX011BtW/82/eHB0zdoXXzw0iHik6tz3ha//YMvzbi9/gAkwASbABJgAEzjgBFikHPAh4AZMNwJUWDGsPnaRKUdfYRsjC8qFZN76c9Z5nR0CrqhDCB/5vInR/l6UXAtCJpk1IU3NO15AMUsTPN36N63a8xTpkbXUahE2qfRKv6rGY3P0LyZq9RjtcxdDhhaGhkMIuwvbdlRw3Q9/3QiTUnWsZm0tz170Dbscf5kLSE6rkefGMAEmwASYABN4RgIsUniCMAEAH37vS98xr8tzlOp7aaWy5fQzzzx67qw2ie55BbhGANeWUJGPoNFAznYRNkLkcy4MbUHJgsR15t0WkcJknwOBp7YENUUK8SQ3MRIpmm1WWFJXudceZ462tpi2g2rDR6HchkiaqAUCkXSxbfswHtncj1/ftnHbipUn3FxvuHebovitDZ+7cc9zaByfwgSYABNgAkyACRwgAixSDhB4vu2BJbDhvWcUK4aYFY/1XD2rwy55brR6+YpZWLtmNhYs9BBHfch7ASzhQ0UNJGEARAqeWwBEHrIW6GBvJEEazJ4d41aUA9u9g+juzyxSmh1pipRmhjISKaQNbWHpmJZYhbqeZKximI4Nw7K1WIljD7EswHbm4qEHe3Dv/TtQKs7vve+ex3oXLj3yI7vHcpvs8mgvW1kOoinDTWUCTIAJMIEZQYBFyowYZu5kk8CnP3H62xuNgdX1eu/vL+zOr3zJcSvMuZ0e2sp55HMCfmMYrqsQBWNwLIop8ZEEPlyHArypiAlZTaiYYhpQrkvCtx7Nwoa0iKZ6Ic3feQiekgBVp0+PvWNp0t+bDMdTMY9zzVIzRyHMQg5JrQbTMZGQchEKkUxgmS4UHAQBWVqKEKII0yrDUB62b+vFzv4avv2DX++RZnGoWJrzn/nOP/sM12LhicoEmAATYAJMYHoQYJEyPcaBW7GfCPzVO896iW1VV27edPenTj15VXzEUQuWFvIhli6fjVIugdFI0wQXCgU06hUYtBOvM+aaqFZGYQnAy+UBytBFld4T8jEyocIQRqFAZeLTllOGq1ZBwiLlOY3ocxUplMlMW09aRIrQ6cUAJSMYlkVmFaiggYSqwtg2At/XwtItlJD49FcTpshheHgEpWIHTK+MyC5j2+5R9GwfhmG2P3j99b9228qLbwzi0jcrdRl8+et33PmcOsInMQEmwASYABNgAvuUAIuUfYqTLzYdCPzTO0+wN9vJ/xQKoRrqe+wV605a2fHiU9ags91C0BhAW9lBvTICzxFwLAex34CUsRYmUkVQMs3MRcUGEcdQSaJdi4STQ1T3YXs5wLBSoWKRZWUvKwAHzD/nafBU2c1aP6wzgLXwTNMdp4dh2IjlRJxKIiM4nqPHkn5My4BhWqiOjGgRGsaRLphJqZ6dfAmhH0DYLoSdRxAK7RoGqw2PbNyF225/JHjo0T1BoTz350GcH/jqfzzxjixv83PuG5/IBJgAE2ACTIAJ/O4EWKT87uz4k9OIwMc/+gfn2Gbd3dO78bK1a7pnzZttzVm2qA0rlrbBRhVJMII4GEP7rDKC4WG4JEikhB8myLe3wx8bg+e5kCq1jCRUt0MIfY6uX2KYiKP031EUwyJxE4ewsgrwE25JurhISqZlQT2NUE2rpjyrSCF3MLKeSDnJfU5XbVEmhJlDEMV6rCxLIAx9uDkHMRWOJGWpEtg5F1Ej0CKU6rPYtp3VaTH0eAZBALfYiUbNR2y4sL02SORQjxw8sX0YGx/vx/0P7uiv1L2R7nmHX9Lwnf6/v/LGm6YVSG4ME2ACTIAJMIFDjACLlENsQGdKd84991zziCOqBRH2XV5wo9XFgjp+/oJC8bBVszF7lgOR1CCUD4tql8gYFtUJVJJ8g9LaJfQqEsAiN6DmIXQBwfSg14kCiunfZFrXJAuU1wUUVbPex0whv2/7+XQiZXKtmKe7p4CEgBr/FkvrrEwuaNkynjrd8cS46rHTdWzoM0L/l/6VUEYxIRAZNiynhDB2ANGOnX013HXX4+jZObonjuzNtcD9lTdrxYYNG66r71sqfDUmwASYABNgAkyARQrPgYOGwDvfeYLd5vofL5TRuXnzQ2/6g1ef1r5yQdnoarfRVrZg2yGUHEMcj8FEhJxtIQkjmFJA0AKVVrO62LouE6gLLsKK04WtrrCuS6inC1ZlZYtfXX49lSi6GntzEZwWVDRUdu2DhuL0augLEympYJzkbLdXfZXx8dRjmgoWRamM9bjRuGciZVx8pkKUpkpCokWZ2tpm2m1wnHYEsQsKdRkbDbC738cvbn9s0HBm/1Im9u2DQw3nyn988G+mF2FuDRNgAkyACTCBg5MAi5SDc9xmRKs3bNggGv2/WBMHY5+o13tOPu64JfWcW127clUXDj+8G47RgAjHYEQUIC0hBK0uE131XSmJJA513Em6Mm0uZVP3oXRHnawp5N6VvaddiyZ22mmXvqVWfMuOvZYsmRXluVZsnxFD9rw7OVG0MeU4YUF56tTEEzdoisVkXGSOW0loDJtjOZ49LB2zptgcv0+rqNmrsCSJFXIj04fO5mYiJsFr2BCGg8S0MBxGiI0c7r9/K3p21DDQb27atHnEX3v06W/q2d0Y+fw/3LjjeUPhDzABJsAEmAATYALj/iyMgglMGwIfveCMsxojA+9xLX+VXx1YetqLjy0df8xSeE4dXZ0mLLOOMByEimvIOSZUUNM74xQLQrELhm0DlO0pjoEkahEhehmcGVMM/S9DW0nIJKK32CcYjP/zWUTI3hXTpw3Fg6MhL1ik6KxqqSUsHcRMaI6LlCaHzAo2LkqagkWlw65S6wp9fpKrGfmEUbq3OIaMSAhTljGaZwbgCiROjMiwYFntiMMSRkYt1Op5/Pr2zXjgwV07Zs1bdc2uvvoCyMIVX/6Pn//q4BgVbiUTYAJMgAkwgQNPgC0pB34MuAX/f3n5NxedvV6YlSN373zgL489dtmC9jZlHr1mCZYumI0krMCIGxAyRNAYQ6nkQiUNxIEPyxQ6QFqQxURInYKWFq2GsLNQAzuzhqQLUO3t1Zz1UsEcj0GhYZjIHKU/PGlBS78332+xylDNFBYqv/scbjIeZ/g0orCJftKYkD+WNfnek9y9WhzB9hInqXWEXLpUGmdEs0NnCsusOc37kQgyM8GrLMArAmR880MooVBPRlGY24HKwAiEyKPQNgeVChWWbINpd2DL9hHcfd9WbN/RGLv/4d6xxUuP+1LD9x75yr/97PrfHRp/kgkwASbABJjAoU+ARcqhP8bTtodf2PCapQN9W76+5rB5Y7t6N/7hS884Ft3zbZSKCXJugDgYQRI2YCFBznaBOIFBdUok/VA8CRVVtBBrawmlnFUwaBtcr3Op8CLtstuZiEiL/6ULUto9JysKLUzp73sVFNRihHbnm0HyrcHYrUKGMnlNxDpMW9DTuWEvVKQoEqGZvmwVkXuLlUnfdM2xpSD5dE7omCUa7ub0aV6T5pnrApRpmgp5GmZWGkdA5Bxd7BOI0qxhOQ9RECNKJGw3h1jaiJUHrzgPQZhH3c/ht3dtw02/uLfuel13xSonC6U5f7rh8h/uns5DxG1jAkyACTABJnAgCLBIORDUZ+g9L7vk7BOqtZ4Xrz1q2Z6ND//20hefctSSuXlhdpUtzOkuwm/0w3EDKNRhyAYs04CpC/YJ+FUfnpvPdrUptWwM2G6qQywLSiaQcQRDZ+5SME0TpuWmRRjHj6Z1hILltQKhsn86o1f6IDR33tPXSXv6zZ3+vXf8J2WTmqED+4K63WqVIrHRjAF5uos244cyd63MMpbqk+caH5RGG02Mcio0xbiJLXvXUDrNNIWlkFuaMKHrqtD8ipIYBllepKUNbiLvIRwdg1MqAHGQqiYlESvAsnOohxJhYsErdMJ2y+jpHcL2nVVs3h723ftQz8ic2UsuHehvzDKd2T+64ss3P/qCkPKHmQATYAJMgAkcAgRYpBwCgzhdu3DRRWe1WZEom9bYG+uV7W9buqjU1d6BzrVrFmLx4i5YaKCoAgTVIXgOWSUCQATwG6PIlwqIG3VYloc4kLBcqu5uIPZ9WJ6nRQZl7kpsF4Zl6yJ9NJldEiZSIqasXjC0oSP14soESjP1cKpRdBVypU9Kl6ypdmnGOGTL3lZh0hJYn37gKYo5TtcBmZbt+t1FSuq615rba0KkUHwJaQ792pJMeu/0xGn8STOjWzO7W/MDUmsmss4pFUEiQdJ0CdQZiy2YiQODbH2hDzPnAeRuqOdcJqQtQ9dssRwb8HK6FoshLAjThbTLqEWzIEU7HnzoCWx6rBc9u8Z27+xt+IsWH/2FODK/d+kXbto5LYeNG8UEmAATYAJMYD8TYJGynwHPxMt/6G0nX5zPhbN7tj/wllXLO9wXnXp48bCVs1EqSOTzVCixhoY/ipxtwogibcvQ9Q8zqwTZN2iRRxm6xoOhxwXE5OD2hIKYsx301sncDH42moUVWxPVahGSXVqnHp4YpbTC+YRIefL4PVvWqZk44geuzxOB902xkbaFxjF145p4feZWPpMVZiIr2ORrPFX66VbRlKY4bhpoWu1zNGdJIAu3hHqo4LklQORQrSkMjya47/4n8JOfPzCweMkRN/SPyIHYXbrhqqtuGDtwpPnOTIAJMAEmwASmlgCLlKnlfUje7eN/efayxIgWh+HAZ0pe3L1gnrt41fJZWLq4hFntAsV8grAxhCAYhedQqHqCOAnhUExJIjAuJCZVak8rjO996JiTlkNnWXqGY0KkHJLouVPTnMBTzeHWJkdSQSoDnpdDokzU6gHcfAfc/CzUAgubtgxid3+IoRGr7+e3PhCb7twtXbOWXnjp56/7zTTvOjePCTABJsAEmMALIsAi5QXhm9kf/sRFZ73HjHevt8XoMe1t5uITj1+BxYuLsI0x5L0EthlARQ0oCj6OEliGBWM8CDkCTFPHkrwQkcKZtWb2HDy4ey8AJw80QkgVwzANJCTMRVrxPkgELLeMKHYRoYR63cHGTbux+Yndg6bdds2OHWOLTLHoWxs+f8PXD24O3HomwASYABNgAk8mwCKFZ8VzJnDRu17x5mJOdWx89I5L1h61TL143ao5xdwIFs7LYfbsAqrV3fCcCLblw68Pw6FsWzobl4JhuoCgQHYFGZErF8WLkG8+BQ5kTdjLkkJ/bd2J1mLmKSuKP+cu8IlMYBoREEBs6Dmupz7FZdHzIKM0e51pIlICibJgO+2oB5RcrIgwMhEmJh7f0o9du4Bf3/Fo/9y5y39QDXBbNbCHv/jVX149jTrJTWECTIAJMAEm8DsRYJHyO2GbOR965ztPyBfN2vWdRSMXVPuOXru6O3/Wy0+CMEZhGzW4dg0yqsK1PR3ILimAXSawPRuJX4fpmUBEKYIpfSvVtDAAywFItJCTfhxOiBSNtdWnf+Zw5p7OUAIJZamjmj4yfRboSVFJWr/HdfR70g/ghxL5tg7UKlW4uTyCMIaTLyI2XDRiF48+0osntldw97276rDmPjpat3fn2+acd9VVt/bPULLcbSbABJgAEzjICbBIOcgHcH81/13vesUqkfR8qOD0n3vWmUd2LeouYml3GTk7xNjIThQ9BVNEULKOOAxgmzkAVJOE6o6YkEGg07IiooUX7QqTWSROF2PC0lok8CO4lBFp0sEiZX+NKV93GhKgdHL0Q88FuXo5DrRZhVJnJ4n+e6IkTHKTpHNMSjdmQMoEjSiEk/fgRwZMqw22PQe1hoedu31s3jqCW297YFSZ5WEnN+dq0+747aV//yO2sEzDKcBNYgJMgAkwgacmwCKFZ8aTCHzknetXbN32s5v++PUnLD7rzBWQyU4IWUPeVohrDbi6oF0M0zBguRZ834cwLP17Eks4OkWwARmGaf0JW6RuLEkEqUItWAQVn6CfdPOYDyYwIwlQHRV6VuiLWFHa4kTqlMcmFWUx9YOSGhcNAyqIEcaJfnZsh54x6IKmg4ODmDVrLqIwgaTnjdJwU+0g4WH3YAV337cFQ2M2Ht08si1fXPm9eiX/X5f/w833zkjg3GkmwASYABM4aAiwSDlohmpqGvr+t59xpAi3XfPW8168fOlSiTjeCteqwEQEGUTwzDxkoGC5OSBM4CcRbMeB6Zho1KrItZUQ12qQUsKxPfJd0alg09gSCgpWUIh0vQlL17GwdJpYPpjATCMgDQFh2giiVPCbJhUVlZAUj6Krt0hIKreiY1ZMXUhSkuukIGcwEyEVL4WpXSujegOWJXQiCmFKKCPWz5gyHdi5TvhJCYMjFrZsi/CTmx7A8Jhza1/t+JddffXVVOiHDybABJgAE2AC044Ai5RpNyQHtkHn/V6TJhSWAAAgAElEQVRpy3vecday1assFPNjCP0+CEQQkupImDCko+NKUmGhIE1DV+PWLl1GAkGvunAiVdw20mJ6VCxRF0F8co0RmoBC10PhgwnMLAIkUhS5Rja7baj0WciSQ+jCouPvTjw7VGNFf3GPFxbN6rXQ77rCZZQVGY2gkMBwXCSGCz+xYThdCGURDz28A7fctvWndtea13zkIzfWZhZ57i0TYAJMgAkcDARYpBwMozRFbfzY+4778BErzCvO/aNjkdQ2Iw72IE+B73pBRPEmFqROQ0R+9LGu9q3IDUUn6KIVVbrASgWMTKu366O5wMpexxdXaUk7DpafogHm20w7AqlQmTgmfyFPLgyZPmey5XyhNwHo+RLS1M+nFi4yfT71xoEgywtZLw2EiQHYBZ3WuFKLsb3XwtXXbf31xt7jT2eLyrSbGtwgJsAEmMCMJ8AiZcZPgRTA+W86pbxqlbrj985acnh3Zx2eMQJEFcp5mooMnZkLSMwQkhY+RiOrzE4LIxNCL5Dox84WTqm7SmphoWVYZmHRK7IWq8reKYWfdTy44vuzIuITDg4Ceu6TtxW9krVRB5mkQuNJ38wSUsQQitwnJ6wtE5+lTQRHP4uU3js9JIQwkMhACxVyGSP3MdN0IEwPAebi37+7GQ9tNq696l/v/8ODAxq3kgkwASbABGYKARYpM2Wkn6WfGy468/SSvfUX73jjySh5g4hGd8LOWQBlD6ZId3LZMiQSM8pESqCvKCibl7JgyNTSQucKmQoa7bai3VdoIZaJlNQfJXtfO3s9hRvYMzWWRQpP2UOFAD0L+gHLDprbFMBFz9re8zx7nlqen1SspPErSosbE9Kw9L+1B6WhdJxKFPo6/t4xLcg40UkvyAITYg56Kovxo5/3/vj9H//ZOYcKVe4HE2ACTIAJHBoEWKQcGuP4gnvxyQtP+cLL1nV88OSjHIhwG1xRT0WGjkVJF0/0z8kx7uRukgqSVl/6SSdpd5Tmke0c08JKCxddwS4VQc1j0vmt3XqKRZt+m+NZXvDg8wUOHIHWuBNtWWkK+JYmactI9hzq5y0TMoJqD4WQBoXIp1/lOkmFISB1ogrAtAxEUaSjWGzT0sVVU3dMA6HqgCqcgM9c+cNIibWv33DFdd8/cCD4zkyACTABJsAEJhNgkcIzQhN47Tlu/2f/9k+6ls4bhfS3woyrELSaIV93KoKtFz9ajugd20kB9E13rnH3ldYFVlOA0CKrGX9CiyvaAaa/2ZMtKSxSeEbOGAJZQgmdhrhpFcmSTkxikIkULVDS5y+1tkxYKdPkFfSMkltYmrSCnlfKskeHJWwYFD9GKYwpQJ+q2Sdl1NRS/Oe370HdX/nav/776/9vxqDnjjIBJsAEmMC0J8AiZdoP0dQ08L1vXrTz0g2vnx9U7kR7vgrXTCADHxBk6aA1T9NdK0sbrN27qNZJlGX3am3nU1k3WoLnW4SIzgbWGpfCImVqBpzvMg0IUNRW5uI1bkFpTSTx9M9Rag3JBEv6hGbCv/n59HkjjUKxKIZpAyK1qpCgoVosQZyDVVyFq776U3juKa/9wN+ySJkGk4KbwASYABNgAhkBFik8FTSB97xp4a5PXvya7qL9OES0E46RpDuvsChPF5RIYIACdyVMijkhkaLXSRRET7EnE+5YZHVJj9ZFFmUxSrMRUdpVnZWIMoGRT37mV5+utZ7OrYvdvXiqHmoEJsdj7S1JyCqiD/2a/puyezUPoTN5uemv5N4lsoxezRMorkW4ULGEpGdOZ+ZLc2HQPxsyByN/OC7/4nXSs49584V//5NvHmqEuT9MgAkwASZw8BJgkXLwjt0+bfkb/7A0dPnf/nFHu/s4LLkLTlbnJBEeEh2MS6ubGIZMYErAbHU5aW2JnlF6+zYTL80olnTXmBZWJGL0AksfaeBv65EWfkyP5sJqn3aWL8YEpguBZqBX05VSvzbjS5R233qySEmfD0H+XDo1eFokFSZl/goRJYku+GiZLsJAwnMKSAKJOKJirGRRoQ8biGUHesOV+N6PHt7iOPPPeN9ffWvHdMHC7WACTIAJMAEmwCKF54Am8MF3H/bDN75m5fpjVkSwkh0Q0kcSS8AqQQo7q49Ca6EEpoohxjd097JwNEWKXkWRUzy5oextIdk7mP7Jg9AUKixSeIIe0gTGC5lmaYezRBTNFMRprMmEJSVN660frjTGnkRHEiGRSebGJaC0AEmQJArFYhvGRitwbQ9uvghV9WFQlq8ggHSX4trbQtz+4NiDn/38r446pDlz55gAE2ACTOCgI8AiZT8O2WEnnNHVXiiVxmrxN4Vb6I4N8fMkDC6pjgzafZt+uWU/3vp5X/rC8088edWC2u1v+9NjEI4+Cq9NIBkdgWnloJQNKdysmkMMA62V5VtuNW4dSUUILZYMSbu7E+eM+9LrPz1zIUcSKixSnvdQ8gcOEgIkQBKTMnPRYehyQlRvKH1tdiITJc3fs+KNzQKpiQoAU8A0KHaMhI6TWjFlDMhQ10gRtkCUhAgTiVyhA8OjdXTOmoe+kTb8y7e3DStr5es++bff+flBgo2byQSYABNgAjOEAIuU/TTQR5722kthOh+u1SMvX2xDxVdw8jk0ahWMDPehvWB/17WSL265/Ue/3E9NeF6X/eC7z1jaVdh18/lvP22JEWyGZw3DtmOAXEeo7oLKQVEArnbjojoLoX5t9aNPRUVrNq8nN6FZjT5dZHH64Oc1SHzyIUWAREpsSiidHS9NoUexWqYWLOQc2ZKSOEsbDIoHIxcvqotCVhYvjY4nTYKIrkEuldoXDDBjSNmAcG3UqTaKXYSy26GMEnYPBLj+xkdHA3Xi2Rd9/Oo7Dimw3BkmwASYABM4JAiwSNnHw9h9/PoPGk7hUgUjP7d7CWy7gKofwc63I4wjmKaBMKiiMrQbrhnBCGs3Fd3kkgdvuubX+7gpz/tyHzhv7Wdftm7OR9a/fBks9QSCxjbkKC6XXLZUDlAuYNhQOqA+hNKBuhPWkNRFS0yyfrQG+k40KFuU6bVUlob1ebeWP8AEDm4C42m9M+tIMxRL2yF1LaE4TSzRFPP6WXGzyvJpwHxihkgS2jQwYFt2GhVPLmTZJgJpn1ojRr5jIepJCSPVIh54dBDfv/a2PQuWn/KqT3zqxrsOborceibABJgAEzhUCbBI2Ycj233Cq/6id7D2zyvXHou2WXNQqTYgDRcxLAgrp92epExgiRhRfQwFF6gM7kHiV1B0rO8rI7rk8Zu//eA+bNLzvtRlF5z0lVefveK9q1dKWMYOqLgfQoZQsQ1DF170tBsX5QtKkMDUu8DpoS0p47+SWGn+0pqlaHI5SENSmbmWYo7Pu8X8ASZwEBPIYlDGc0UY5B4p02dHZ72jmkLp8yPIikLPinLSWimUdkJn4aPwL6WfP0SJro1CcSeGlYNhleDLPAbHLNxx90784Mf3JOVZa29ySvM/8dnP3/Cbg5gcN50JMAEmwAQOcQIsUvbRAJ9xxhnWVjX/XrM4+wiR60AjVHC9IgzhQDh5jNV9wDKhE/EaCRwkMKQP2zKhohBjQ3vQlrf9PTset7rbi38r4/q/PHLr//buo+Y958tc8oFzTurt+dUPLvyr9bO759ZgG7sh5CgQU3tJUDg6c5DeBZYkLyidcFpsjhZJ41m7msXm9J2bRecyqwsVnGsuvDJLCseePOch4hMPJQIJCQ96LjIxYpD7F9UlMnXl+DQldxrjpWNVms9TZl2RhoCwDMQq1nEnQlgwnRIS2Y5GWMKDDw/i1l9uQf+g/cisuas+OTpq3H351254/FBCyH1hAkyACTCBQ5MAi5R9NK6r1v3Ba3tr+N6yo05GQzqo+RJerogwBoI4Rr7cgXrgQ8UR8jlHW09IsNCKxLEtxGEdOcuAjRDbNj6IubOKQyoY+2+zEXzqsbuuG9hHzXxOl3nXeSedMzLw22+/991nlo9ZU4Yp+2EkVZiKdm0pLiVLjSoNWMqCSWlUM0tKczGVrqqaVbDJejIhULRsyWqrTKQi5nTDz2lw+KRDi8B4WNaExYTECYmUiWKNzWx4FKdCMWLkCkavBsLEhmG7SAxK7e0AdglDoxK/vXsnbr9j287u7hP/o3ePGv7Ml2/+3KEFjnvDBJgAE2AChzoBFin7aIRXvui1g96c5Z11UUZsFmDZHuphAtNMa4xQrRG9btfVQhJYMkwX9pTeVxm6UKKppC6diKQBRDX9M7J7J4qOfMxKGp9//M4f/dM+au6zXuYtbzn+96Pa5gsXz1cn/NmfnJmb32VBqDHkXYlqbRC5vIkkbMBOAJviUChQVxfPpsWTgox8CIeCew3EgQ9T0GKKajpohQKYJpKYyjqyq9ezDgafcGgSIKEulE4fbNKTT+VNLE9vXMRBACuXA5IYSRTAdMi8kkAmCYQlEAaBducKzSJgt0FYs/DY4yO45Veb8MAj/QO54pKbOhesecuGDVenXzR8MAEmwASYABM4yAiwSNlHA7b25W/epYrzuqsowszNQizT3DzkL65ImmSkyXpCmXuo1gj9iWqQkNtUqmAoDoTW+AmMJNLuYK6IUR8dRFwbRDA2sK27s/zeB2753g/3UbOf9TLv+4tjX1Ud3fLFk49ZiCNXz165sDuPJUs7MTqyC6WCgAiqiBoVeOUCGiMD8DwSIhEM10LiN2A6TpohTJAYMXX2IXKdV4atfectcmnhgwnMQAJkTYyMQLt3CeXAsfJAQEHvCrBsJLUxmDkLKgm1wE9iSlfsIpQCjpuH5c1C3wjw4GN78Ns7tyCI2293Cyu+ONTw7rj88u+zS9cMnFPcZSbABJjAoUSARco+Gs3j1r99R8PuXFgzSrDynfBDCdOmdKFkWUgNCFqHkCVFi5SsOgJlylJAolcqZlpbhJSNznwVa4uELRLYKoIlfeza9jjmtBd+Ewe1HabvX7Lxzms37qMuPOtlPvwXy7+QBL2vO2LN/EWnnXYs5nU5KLkVhI0B3S8v5yFoVOBYBgxLIParMA0DhkkZA0irJBCGM5Gm2DR1ITpORfys6PmEQ5BAIqQOfKdH3zQsWMpEUo8o4TeQozTDEsqvwCiUUav6MN1OeOVFGK0Y2qXr5lsfRi1s39Y/jM25Qsdn/3rDDTcegpi4S0yACTABJjBDCbBI2UcDf8wrz9sVuLO7Q6cLiVlAlCiYJgWVNxfh5DNOAiW9IYmU1PWL/ldBKqH9yhVZHHTQbHqebQpUK8OYVcohqFdgJgFMQ2KwbxeMoIqugnGtI8PP3f+ra27dR115xst8+vz1s0W+Mn9o8ImvLpyfP2r1qnJx3cmr4TkGKpV+5HMCSTQKgQCmmUDICJZjpyIlIreWNE2qjDLjikF8KIsRH0xgZhHQBlTHQhQH6fdAEMGljQ0hENZqcKhCvLJhOCWEaEM9LOLeh3fjznt34L6Ht/cee9IrLgvlrG9cfPF/Ds4sctxbJsAEmAATmAkEWKTso1E+7PTX7xHtS2YbpQWoBGQVSYutkTVEp+XJVActTEio6HxYWqjEOisWBcuSZIFhpWKFfjJri2UJyCSCIwBawzSqFbiUKSz2Ud2zA3lBFeDlr2US3R7buy/eevPN/j7q1jNe5q/ecfIro7D/fSODT7zsFWe/qHji8SuwYL6DOOqFJSoQRhWRP4K8a+k4FBkqOORDr1yoKA3AF1YD0EKFDyYw0wgIhLFMPSGNEBHFcZnk6eVCGnkkqgxhzcPuQRMPbRzGTbdsrJRnrfr2SN0a+vyXbrhoptHi/jIBJsAEmMDMIsAiZR+N9/JTX1tF26KC17UcI3UJy/GQkBVBZ+MhEULGhDRVLx3NyutaxNAZutiBqc/RqUd1DcXU9YssMrVaBaYQsG0TigJtyVUqDpCHhCkj1EaHMdS/EznbqMu49rEl5u6v3HXXXVOy+j///PXlkjn2+kZ994dL+eqal75kDY47Zj5k1I9CLtYZy1TcQBSEOuEX1dS24OjUqQDF9bIlZR9NQ77MQUWAnnOynAo0/DrsvAcJG7HIQ9hd2LK9hp/d/AgefHSoYruL71owb83rL77s6v6DqovcWCbABJgAE2ACvyMBFim/I7i9P3b4aa+9sIJZnynMXQXf8GCYdiZS0qrsqaWEAugpy5fIih6Soxel9Z2IT9GCRVExt3RowjBELpdDHCcQQuhgc/oU/ZsqwTuGidj3YQmJkmtieE8P4sYoHBHsEWHty0Zc/9KWu346uo+6+ayXOf8vTv2zouuvSBq733rCMYsXrTtxBXJ2DaViCNeuQ8ajkLIKU4QwtJMLZTNKM5/xwQRmHAFdT8hBpAqQZicqYQH3PNiL2+7ZguGKeZ9TWPC1Rpi/+aqrbnh4f7O55H0nHdG77b7/7p5lOycctXJMIm6EDdX5yKYdRbe88Gswuv7t4qtuZZG0vweCr88EmAATYAKaAIuUfTQRTjjjDV091WRjcd7KTrM4C1FCgkSn6hq3omgXLnLMgsjsKVQpOgus165dclLVdjKoCBIhcQzDFFqYNF3AgogW/R4CP0Ehl9fZwpKwhrwNJH4VRlRBrTIAkdT7HSP8ZqM6envPvbd8Yx919zld5v1vPvLaue1WMn+effbRR87Nr1peQi5XARStc8agpK9tKkJXz55cuG7yDVor1re8owvdPd1B76Wfa7rYpTN+vDBF+sFnvMZz6iafNF0J6Fo8e33LKYoNazZYjMeIpX95ivky8aRmH8quOf7tmWbxm1RksXnf7Hrpu+mPTkCuvxfou8CG45RR9x0Mj9m4+bbHsGfE6+kdMAas3PxPXXbFtf+7v9FuOP+U8vbtW65avrgkS3blLS85YZk5p2zAkhW4toHAlzCcWdi0vYJt/bJnS5/4xif+4T52NdvfA8PXZwJMgAkwARYp+3IOrDxu/ey6ld9TnrMUoXAhcm2IJGW6chFI8j2njD1Ciw6yiORzNlTgwzHJKUwhoqruFDSvndSzZZOOZZEQemHTXGDTUqcZ55LVX1EUjK9tNbrookAIw4iQxA3UKwMYG+yFa0SPOIn/lzvvv+WmfdnvZ7vWR/7ilafVRrd9eelit2PVivyiU05ahI72BIbqg20OIQkrsEQOSUxCxYGgmipSpRXsbfKTC1NxQcajONJWJsOyIYNYn5semWDJFqBpfE9aQJIQUtpnfbSIFO1yR1YcvZud8R5/f7KYGZdDzTRt44tfTqH8bOO/P9+niut69Jvj0vKMTMoa1zIvmu6UNPYC6fOjdOxY63zJCpRKoZ9JclHU+cSpmIkk62gaWKZETqcYF4ZEIgMoqndkRGlGu9CHkrTI9wBp6WKL0szp7wbbLWLMd/Dgw8MYq+bxzat/2nfEkad/tl7N/c+nv3ht3/5kRtf+6/PWvMqVI6fB7337sUfOmn3MUYsxu8MG4oou3GqpQGchlImFQFpwSnNQTfK4+Y7H8cQO8b+1uavetGHD1MS+7W8WfH0mwASYABOYngTYkrKPx+Wwdb/3YeWWPxRb5YVOqQtWoR0RbNT9CMJxIQRl84nhOA7qtQpoDU5rH8OggoiWfp8W4VTokFL2TkpJ3KzaPr4QIytBusgyszV1Myh/vCq1kcaDFHMClYFeDPVuQ87Az1zEV26/72fX7+PuP+vlLn7PcZ+uVre8Yc3hc5aefMICLFsoUcwnQCK1+xr9KEoS4Nq6PgT9m9zhqO5K3GjAcl1dRyIKAtieB8SpJWrcEqPd6rQayRaSWaX77K/Nd8dFjcxczZ4kUugaE0JlkkiZyCc9IY6eted8wv4gMFmkTB7rSfdrxnmRvG9+6ylyu0w3BEj0U/a99JiwjRgw9YaCyD6UeWGOz40oUDBtR39WqQSWTSnFI4iCBzk2AqHrBAn4oQU7NxtwZmNLzxge2NiD39y1teLmlt8wu3vtZz9wwTfu2h989r7mR9686gMjfZve2tWOY9afeTgOX5BH0fFhWjWouAYhYzhmkgq2mFLweTpupi4N+MjDa1+CW27biQcfFteUzVec+66vfW1K4t6mgg3fgwkwASbABKYXARYp+2E8lp3y8rlhnP+u8NpfEiobs7qXIJACwi4gkoCbK6BSq+u4FVp0x7pWiI6URxKHelfYaqmX0mxiuk5K3VXSdfLEgku0iJR0jZ4u2Awh4TpAozIKz5Yo2ib6tm2BY0jI0P9VklS/ZiF6YNudP71nP6B4uksa7zrviPfIqO+Dq5e1d609bFbHsccsh2NVkXNqkPEwVET/NiHDBLabB2IDSSJheh6iwNeub1ESwHGaC1Mzs4q0WlYkYCR6R3jcgkJWk+aP5pQtSvd6ElKXoBaRMr5Tn3VpbzeiKYTHt2oSaLpR0e9kCSELR6topUFsWspo3LVJLRMj6byZEJ+t10rHnoQHPT8kPmSW4MLSmwKU4AIQCT2oBhDRvR1EsYLl5VDzGwjjCB2dnajU6xAiD9vrxhPbffz27j4MjeY2PfrY6EChY+kbrvjKD7ft7/F89xuOPnN2yV9eH9v00ROOnLfi8GXtWLagDNtowIwbsBQlA6xr98s0Yo6stFG6ASBNIFdARFYVq4jRwIJXPBzXXfc4tuwpfukT/3b/B/Z3+/n6TIAJMAEmMDMJsEjZj+O+4qRXnQOn/a9qgXr5nAXLjLFGBCtXgnAK8MMYppdHQxoIKQDeNuFYJlQSw0jIZUTohREJFr1gVqkgoZ1jimshFxO9lKI0viRG9CI6Dcgf3ymmXEGuhdGRIcyZ3Qm/OgoZNFByLBhRhDCoY3hkD4QRholfvTrnRO/vcYMx3HzzlKXb+qvzX742qPS8rzq69c0vPX114cUnLzEXLfAgw344RgNJ2NA1ZShkhyxMURTBzXkQpLziBkLZ0H8XGlK6IDWyOBNDkftcpuh0nEC2JNWvtIOeiphU1E2eCBNxC+mCdcKdiEXKfnxknueln0qkZGpSPwQkTNJl9/gA6weFxj1LaIE4e3aclvMzkW/EUJR9jsyUep7Q9UwoWJCJqWsAUT0gfW27gMqYDzvXCbfYiWojhuWW0QhN7OgZwS2/fAi7+rCx1L7mKx/79E1XPc+O/k6nv/fcFSuj6vZ/XjBPvPSwFW3GqSeuwNwOA1GtH4ZsIA6qOvugJegngiCLpVQQZNHUj5OltZ+ub1QuY3isArvYhXrUgSRegf+55qHBPVh9yuVfu4Gr2/9OI8QfYgJMgAkwgWciwCJliubHynWv/5CZK79v12BlxcJlq6AMF2a+BN/yUI+kdu0yDaXFSXOxoN1MdEriVIC0ihUtUpoLriy58UQQeOZPbwBBHKCtrQ2jQ4M6XqWcK6TV7pMYUoV6EaaSAFF9DHt6t8NoVHblbfXF4Yd+/tkpQjN+m4vff87Lh/sf3tBebqw77UUrrHUnLkYxV0e1sgOOGaJQsBHHISzbwfCeARSLZcBMhUnqxhUTrQlBocFlO+lamBCz1l7RYmxvPdbcW58IhU7r3TQ/1+oSlI4LHweKQDPZQsvYjLtsPd24tLiEUbV3kDshWeHsCUucjlGi8xIoFVLpIq1pySCnJG0QODDgaGuDEHWdsML0ykhM2oCYjZGaDT9pxzXX34aBAbHdMLtuzQdz3/HhL1zdmApSH3zDoiu6O6K8aw6e9/LT13pzOoBSLtY1i/zKCNoKecR+CM8xYToJZFzVsTba7ZQ6Sl80JFS0+HKBIEKgQliFAqpBpK1CSbIE3/tJD3rqR6+85Krvs0iZioHlezABJsAEZhgBFilTOeDnnmsu2yFfF8L+R5i5jkjYyM1eoK0rtNAmFxGlDMhE6YWT7bmI43RRTPaSJx/NHeFMr+gTMhewzPJCMS0kgDzP07ukjVpdB+F7tqVdyyhgOF9wEDVq2hfdiH30PrEZVhJuQ1T9pOvlr95113X1qcT03vNOOmfVstLsRx666ZMvPmXRijNfegTa2yLYVgC/Noyi52ghF/hRWi+GllNkNVE6d1L6u7ag6MjmiR1yPduzKT8u8FpFSqtAaREpWV6mlEGL65geGBYpUzk3Jt/rqUTKM7WmNWaFBKqEFDT+dB0bQlpQ0hq3xJH1hFy9DDu1vqRhUyYMk0SKm84zkegtgkrDgF2Yj4cfHcT23hjX/+ju/gWLjvuHctuKr3/0b/5r+/5m9JdvPvaMUq56OoId71izpLBw3fGL0F4IkLcDJMEILIOss0ASUFZAB6ZpIwpqMEVE0ThUqoUK3QMkvrRIkWmcmElB/xGQd7SbZUwaBiVE8Tz0jC7CP143dNdXvnHnifu7f3x9JsAEmAATmHkEWKQcoDGff/zLL4zhvnMsMFbMmb8M+XIHpLBgOhS3YsCPANPNI0qoLooxvpNPlgKyiFCchV5A7b1GnvD10msNy3ExOjqKfD6frbGVXthThjFyp5cq0vVcci6JmARh0NCV7VXsY2j3TriGvD9pDP/WEfG3dt3z459ONa43va7j78LG8BuXL0Tba35/Xefaw7phJBWUXIEgGIFpNWDIVNxRh4W2qoxnIwAUiRYSFqk+SfOiNd2EJEzyZ2lm/hr/eyr20iMTK5OCqlPhqN9hkTLVU2Ly/TT/bHyzd1pTDOs/6TlBR2pt069kTaRscaahM+sJaWpxYlAMBhVRzeoVKbKiaSOcRCwllGXpLH1JotCITBhON8KkjLvv3YYf3HBnPVdc+ePZs9ZeesGnrp6SQPgL3nbc2+sjm97jGNUTXvnyFThiVRFFuwIPddgqgorIaqp0UjLqk5NzMDq8B6WyR3kGs+ciy1oWJ0hiW6c9NywTME0kVR9mewlJdQyGLSCKNgb7GygUVmHrUDe+ev1I35f+5555B3YS8N2ZABNgAkzgUCTAIuUAj+qSk89eVirPu6Qaxn8eJJYoz+nWriOVgIJyczptqU6ZmgX96iBwki3knqEtBk/ugNYpmViJZKKLQVJdFRInMqbd4SzsXgi9u5rWZ0njPbxCHipOEPhVlPMujKCOrZseQVfZQfhXbsgAACAASURBVLV/1y9Krrx0+70/+8lUYtuw4QxruK93RX1g66VFN3jpaS9a23Xk4YuwZHEZMtkDQUG/1CepdBpmihpIxRv1M0tKoEVG6hSWFtZMXcSovow+rynuNOvJAkUTGg+kn2xJIVHEQmUqZ0PLvTKXrFSIkDBNx3XykYqYSTFFLdnZyNKoDW5KZSIlfTN9Rih4nh4yE4p8vijdtUli30GtEWm3rtvuG8QDjww+Pjwq6rPnrHrLpz7z4/v2N40P/PlJp+fs+oIk7P3o2qWlo9csb8eq5R0w5RCieg+6ygL+2BA8y4aKKYUyWWQpYQBgOwKGmSAIxuCSEInJomSlXyT6GXAAYaVpvxNSNln2OxVDigQRQphOG5K4C7sqi3DF1f09X/nOQ4v2d5/5+kyACTABJjDzCLBImSZjfuSL1q/wpfWOoVpygVXqNK3CLLR1zcdILYBXbENCReio2jzFqWiX+cwiEibaSlJr1GHbtl5cURwKuXPQeU1BoruZVbZvLt91aPF43Q8qPpm6ipGlgU41EFOIMCwVwozrCGvD8EcGEdaGrjeiYLfpOh/su//G2lQiPP+tp6y1k8Hfd93w7LZCcPyrX3l8++JFJZTbTNQqVHelAd8fhmtKuB7FDdBOMhA0Qp1VTYFSO0cQFqV5DmGSlUqkZhZiS252RgpO7z5TFrHxg9yDNMfWrF8sUqZy/Cfdy4gAo5GOhyT3KxtSx4pkYzYpOD5JLSoGpbCm+BMKlKfQLF9rD4Oy7NXrsHI2ZNhATEkrLKGtmwlcRKGLXGkBxiouNj62Bw8/tBP3PTqwqTTvxH+/7IobPj0VDC54y9FzGsOb/nXhHLzsiNWdhaPWzkF7MYAl6zCofhDFtSWRDoanKW1QsL+eq1RQNs1Wpp99kSba0OnKJfFqukDSm8Sl6UZKwp++JMjklNYpIpGi4EKpOehrLMEXvju448pvPrB4KvrP92ACTIAJMIGZRYBFyjQb75Ur17u1Nvk1y+uYU4vEOe3zFkDYee0GVm2EyBfLCKJ4PObCNBzUag3k8nmElBksqwNpWRbCMMREXcjmwjrbKc7i7g2VupKNZw3LgvRTTSMRR4F2/3ItWv7Rgr8BvzqG2ugQotpokpfhpQgaX+t57KadU43y8gvOLkSq7zMy2rV+2bKu5WeccQxKhRB5L4KMRxAHY4ijEKVCQYuOJAy1QHFIvFBBPrJKaUDUr9SapGNZskVZKggn78xP1NJIe8uWlKke9Zb7kUgRWSy6crVQkUgLpqYLbXJl9GF7VIiRjGoJVGLDQA6QDmSsIByTtA3i2hhiGcIr5CARI6EsXpaHSOaQoA1jNQ+33PIo+ofN/rFR+3bXnveuiz577a6p6P1bX73kY43hbe8/9bj5s1+2bpkxd1aEkldBGPTBs3y9mWAkFkRCASNUdjL7Wqe85CKB0mIlbqkDk85bnQWPBFtmfUq/GchyQt8vZIEk8UfPA8Xq0LWoVCXFsZHQ68LuxnJ84XsDPVd+gy0pUzEP+B5MgAkwgZlGgEXKNB7xxSe98qxGaHzKa5u9LoKD9tnzdarTWhDBdPKQeqFhQVFkhaJ0ww7CKNLrCtNORYqVLbInihimO6qZ99jEYqWVA9WHyCwsFGBP8StJHOnFj2kZqXiJY4jQR6VnG4qO2jY8uGPE8+Sndz/48+9MNdIPfvCM9mhk19sG+h57/x+8et3iRQvzxpFr5sGxahBqDGFjCHnbQOiPIWebWoMkITF04YeJjtuxLFqsScg4TuN1KJDYtlOXl0nHXgH1HJMy1cM9cb+sFlDq4kVZ3EwInXKYDoq3iEB6JKyP6lpEju3CMvNIYqED5C2RhwwiGGRBsxMgb2rLSiMC3Hw3GnEZm7c0sGV7gm9++xeDS5ef+j/5jmVf/rvL/33T/u70W9cvXrtwjn0WgoHzlyzIrzz7pUehqxwj9nvhGmNAMgbLiiHjUAtrHU9DT2jTKkKWQEopbDYFW+YmOm451RI7EyXp/w00k3OQW5eAn1moSLiTSKHTKX4nQqxcGOjE7tpSXPm9URYp+3sy8PWZABNgAjOUAIuUg2DgV5z6qnNG6/IDA2PhOctXHw3DzUMJD5Zb1AuuMFIotpXRPzyCUkcb/DhGEAQwbXvcQz8VHWlGIx2DMp7kSmRCpVmnPStyly1maAGUuoxlKZDpirQoMkxYMkZZAJXBXthWiMc33Y+cFTxQzBlf77375isPBNoLP7huTRTs/jsj6l9/2ouOyJ103HK0lyRsowZTVgBJwsXXheuUNGDm2iGjRAsTqmyv13QUw6DzsZKJacK1azyYnlzvmpvVexd5PBCdnrH3JOlNrlsTiRC0GNc1TVKXpSjyYbkWDJ0Fjlz4MrdGCpBPDNhuG5JGpBfzoTTgFtsxUgXufaAPN970YOJ6y2/Pl1Z94qJPf/9nU4H5fX+y4k9Vdeefl0z/zFecvtY54rA5KLhUZLECFY1CqCo8N9HFTg1yR9OpgynQnwL+6dmk1/R5pWddR9aQMaRZS2lvkZK5eDaz3mnBZ1DNFCrwmHmIUkxOQqo9FSmJQS5ibeitLcMXvzO6/cpvPbpkKtjwPZgAE2ACTGBmEZjRImXtqa87Do5xMSx7vW07faZlR0oJK4ziziDwN0Wx/1E0gt3b7v7BI9NhWiw/9VVH1QP7xNi0Pma5pRXljjk6iNWyPVTCEEqYCEh9mJbODEYLj4SqYTdjT6jatl55kEjJRAn56WuLDOUQI4+ObMc121uN4wTCJOuDpV3CpDKQUPXpdN8WllAwkhCOkMi5CcYGe+FX+hFW+zfmbHnRrtt/es2BYPfON59wvF/r+1xH0Vi27qTDli5e4OGwlW1oK9VQr21Hzm0gikLI2INQLoQpYVlpIgHKnmZQxW0SKhSYkhLMXpvFAZu9aqa1PRC9nNn3lBQbIYvZgpzqnTTS4opNVyUaMzOHRGetovW7QCIUEkWCNIGwyVUyget1oZBbiIc39uPe+/vxwMMDPXW/XC2Wl7z7sq/e8Iv9Tfm88446qsOJut1kz4aVc61Tj1k5C6sXluGZVA0+ROyPQSYN2LaRxbGTK1aEMPThuNm81NntSKBkQfBpfjL9n2babL1R0Uz00BQrZipkJuow0QNAMS3kRpYpHIOKVxo6VisxQyTk+KmK6K0sxZeurrJI2d8ThK/PBJgAE5ihBGakSKG4DzG7+H+JlVtvFIpILBumsCHI5UcJvaseRr4OoJVhPTKV/415/hPvuOuuu7JUUQd+tiw66dUXRNK+KEycrnJnN9xyCaVZs7FndAyR4cB2cqg3IjiON55SNc12Rb+mLl86cFa7iUwsuNNA+gnrgWU5us5KJJUOLKedWorT0LEawkAjoiKLOUSNOuKwgVlFcqGpIKgMIq6PQMTVnzQqewZkfeTSoc33PXQgyJ3/ZydfvGxRvlQbe/xNp566cNFRR85FW5kESkVvupOjFwkTSsessxrpmuJZ0PEkS0nTrUjLubQr4wviA9GzmX1PsqIoRTEkFBAfwUAIQdncdMB8mrEtLb5Io2lqkU2OTNpziTJb2XnU4zx290tce82vBud3n/Df23fJ+JOX33zBVJB9zxuP6kj8bV/NeZX1x65eUH7ZKauRN4ZQNKtwkhqi+iBsQ8Is5oEoQhxFsBwHQeDDMg2Y5QKkX0mnoSSXL3LLSp9mHVuVvpE+9c1NCZm5w5Ggob/pmBXadCB3uXReEyUSfClDmudumrnZNhELn2rUpyKluhhfurq27cpvblw6Fbz4HkyACTABJjCzCMw4kbL2pFfNG5Xmr0brcvnKI09E3c7DpwWMLtRGbkyUspNSXMUQMoKlAlSGdsKKqo2OgnP54PYtPX0P3frP02GakNiKiur9ocj9gVUsHz0WxOU5i5dDuBRkH8OyC1kJECpQN5HEZyImJRMqWWfIJ53WOBOFIyeCxnVtFtqYJklDtUeSBCG95hzUgxgFr4SoHiHv5BHXaigVHC1SVDSG2B+EjMYQVIe+lfjVH+dMdc32B345PNUML7jg7IIcfeJLxbx/9No1C49Zs7LdPmyxCxsVxJGv4xFsWrvS7rSMkUR1mOOFaJpZvLLd6mZwtkmrt72r1k91z2bm/WgeJ2a6byCkrRfpVO9EH+TyRAt0qhjv2IjiBI3QQKG0EKbbhR3bBnDHvT24b0ttcLiWu6N70Zq3f+xj/9s7FSTf/6fL3jfY+8QlJx89N3/i0YXS6mVtKNhAbWQPPDOBTQUWVQO2Q49ZhASxTh9u2TaSgOQWuV9Bx5w5npu6c+kNB2p9i2WvJQudTmOuuaQixVDESUKJbN+F/q7/RpsWtBkRZIHzZJlxgJiKLhlIrAAJuYipvE5B/KXvVLdd+a3HWKRMxcThezABJjClBI5+0foz4zg4zDGt3ffeduP3p/TmfLP0/6tmGofVZ77hozv2VC879uQz0DNYgcy1I6ACf+TVIygdrZmV9KOCbxGECtGWc1Ad7EUwNojq4C4UbbHJRPKZclD6r4cfvpq23g/4sfSkVxxreG1v8w33/ELnfKj/x96bwNlRVmnjT+1Vd+s9nV7S2fcA2dgXQQVBERUHBQVHx8/RccVl3B2jjso47jLzOc7nf2bcUFFQUdkEUREEEiBkhezppDu93732qv+c89bt7oQlnT1gX80vdPreuvW+9dZb5znnOc+j5wDZgs9BW6Lkw2cp+lFqKlVK4plCS2F/kJLIEYdC4Yoc3tlAMgpEozFFRbKMWNOQL5dRn22G7wFOxUc2nUFMviyy/79sOg++O4J0SkG1NIi9u7ZDlaPdqqTcLFeCzw5vvb14IiZv1QcuuqJS2fF/ptQNXbLi1E5j6Wnz0VBnwndGEHolqBKdfygqK+OocSLIS5zsORO9P91rzEiwNiqi040bIf33uODx2ceeNDyfiMk51O+k8XA/xPj+nWc4yIREBmrmmbXPj5d7PuCYpN6l2qIyEhmQInKNJyniWvM84EUhYkWDajbAC1J4atsI1q7vxfCI9KCWmn6Pq7b/7IMf/f+OubfJO9+6fE6D6rzUzm9/z/zpjYvOXjEPHY0RzHg3NBQRewE0RWIKF/VFkSIXCc/RfarqCiv3ES0zcMn3KIPIDZiuFodicVE/laiUJuuRNrRxu7vwWhrv/yPoYKLqVDMlVSBRpYWvY6LuRepfEsmfkW/T/iBlb6EL3/pZaRKkHOr9Mvn+yRmYnIGTdgYWn3PZix0PNxqZujxk9ezu7m40NTUhkzIfDf3qxqJbun7vw/cMnbQDeIGd2F8dSJnxomttpa7TlKxmBGRylgSQFIDzcz6hQdWCzYhM3hBDlyUmjcReFW45D69aguxX9mThfXXTwz//2smyLmad8bIbugv+R+YvvxBFT4FEjcFEeSFwIZHcsHCqJ6dtrhhFBD7o7MeawcVYiCYzPs5JXNYPoIOxjOno+5NKTM34kDLZkc/9HYoUQSfzyDhiV/tygSsrnhEWPjMw2/wX3HzzgTJax2VKr3/b0qXF0vYvz+5qlhty0UWXXLQM06YaiP0hSDHhJwehX4KuqVAUFZ5NvQHCY0NSiB6oImRFtQga0WGikGlxRLMLeXEJJ3OeY567pKm7Vn1hixYKIMWcj73GqzLRv9aC9VpGvEY3OwgwOOazWAuKJwBSnma0OP7kkqZvWocx+XqMGSoSIGYBhzCAIsuIfPIw0UENRHHgcCXBcRykM1lANhF7EQLy+5BTiNUmlF0Dj63fh1/8+qFQS89Y29Kx6FMf/9RPf3vMpwbAx/5h6avzA5vfXqc555+7vD19+ildqLd8hPYIpKgMOa5ClkIoTM8S4xSgQdwOtd6x2rmSwLD4xYHr5QDwS71l++3uB5hc7gcqx9YWKQXy2q6ZoDIoT3xS1BghAUMyeIwa0FOZjm/cPDJJ9zoeC2nyOyZnYHIGjukMLFq0SK80zPpkiPSnYjUFM9cIzcghIiMt2hHtCtzSAKpDPagzo9fueuQ3txzTE5o8ePIs+iuaiKUXv+HGkSD1LmvKTNhKFrYLaKrCgTM1jjMXOwkGRVVBVBfoXyl4UGN6hJOyThVS5EOPPZQH9iCyC5syhvwxVQl6Njxw2yMnekrnnHflDVW96SN17fMYqESxlihXUYgTs1EdMdVpbKOeCodx0hR4q5EIfgSvHSARIA4wk59l6kQnDxICSfT+WILCqlkxpMjFSN8OKKG9zS3nfTm031vY9Ifj6mY/ftgfftdp1/XsXnvDpS89VZ7Wqk5dsWwWZKnMjvZRYPP5mpYOr1rmrDc1EntOCN0wOI4LQw+KRlSYGJ7rQtdMRBHRZ9Rxppk1hbXkb6YlJQHnqAlhktlOlNjEOZ7EIKVWKXpayoNrHGJ8+yPep6+2UYUuoUZFWX9aQ0RzooUTkDBEHDJADBwHqqZzQ7ysaJBMi+ldQyMj0I0sUtkWVF0DAyPAgw/txJq1PbtnLzr/a8WKuefjq378s8NY6of0kbe9/rR506bobZHT/ZmuqeqLFsysx9yuDDJU9XEHIEcVpnVRQ1ToC3UuBgY1gDIuOTDejFXQUA84lSNNM9WSDjVslFShyHtF3NiiEZ98UiQ1QihR4zx50jShpzwd3/j50O6v/+jJSXWvQ1ohk2+enIHJGTjZZqB95SUX9xX8u+YsOQO6WYeiE0Ax6+CR95Sqw60UkdMiNBgxtq97GBml8vodj9553C0XTrZ5O9bnc6SPuGN9fkf1+PPOe9WvbaXpFZm2OSiEBnuOkHoTm6ExSIn5bxF0s2gnm/2Fo8nqiCsCShQRZQm6FEMnuoTnYmSwF907n0Ln1MZbLVn64lMP3HJCwUrTGa990mjommfUdTDliySDhTFhRDArASlJj8lhzjKBFIWD8GcGKUmUk/g4iOywIoyruddDYUUwFYFbQmmoH8N9e5E24nsqI0O7Uhb+ue+JP+44zFM7oo9df/3SesMtfiE/uP3KSy85q3XFsjlobSZw0s/u3mZKQmWwF+mMKZoBYjKGDNn4UtVVkMlKZDuQDTKNTAJ1hr9CKne054f8aDgYTCL4cYE6UXtq4gb70ahqQGYU0JzgSsq4cx6d9NFdRYy9No4xKlztHqvRjJIqQERt7Ql1iTP9VD2hyhQxC2WWEY5DH1ImA3d4GEY6C0gmRso2zHQDrIYODI8E2PBUP1av3eumsjN/1tsbxp+54Z7rjmhBTPDDf//3KzRzeM+3U/Lw5UvmN0w5Y9l0NKZ8GEoVSlwBwgoUJYSuEaIlmXAbuiKqcgRG9gMpCWBhE8XkNQlSJnghJt82OQOTM3BcZmDpOZee7sbSx1Ujq8WxJCmaKUuBH8uKTM/D2NRNOK4ThbEUu44bKnBC3xm5Yfv6h1cflxOc4JfMWPHyMyuxfldL1/ycrNfBpuSRmiLDORSrLgwrA5kq/H4ZluTDkhzs2rQa9Zrz+h1rj7833ASH9YJ4218VSFl+ybU32Vrz1VG6GaU4jUijjKDgZQsfAaJ20UsEV4LoJSop7DzApmmkAEXBJYWcZP5HQYjMpcCOqU3o2bGNaEzImcqvvdLI99Om+dCmB27ZdbxXy+wLr7nUlupur2+bDTfUEVDbADfPCpDCfgqyBGlUYvfQz7CmDiYc62u9Lgk0SX6OuadFYpoOv6iqElJfC0mdClNITZGRMqii5aNaGEJfzy4YchjIkf8TU5O+uWf1rx8+9LM78k+s+vDF7emU3zjcv/N7ba3GsjOWz8aC2S3QpCosxUcY5BFHBYRhBaZuMDiB5wgne+rA5/GS2hTNtRBmYONNWk/cfBxD5bVXUzUQIKZmpDk2AgFvRDR7AG3nyId5BEeo9TnUtpEEbI0OgFTk9j/8gYUA/v2o0lwyzlp2v/Zmuk9JXrtUgWGlEVCSQDNRqYbQ66ai7MgoVRT84c9rsWuPXbbD+g2dXUvf9c73/WjNEQxuwh99xxXz31gZ2fn5M5Z3ZpYtbmma3WmgzqxCDkegBGXEQYXBKElcU73RDcjDSIZuWQgd6nurUdvEVwrfE/6PxPNk3KlMVlImfF0m3zg5A5MzcGxnoGXu+W/2JPO/rFwzP9skUkgNA67HhpHP1GdVVSGrRIu2oUQOIidf2bvxT6Qdf9K8Zp77hv8J1dyb6qZ0gYyzvSCER7pA6Qz8GPBDQFFkGArg2UXUmTJ6tq5Fo1T83lMP/epvT5qBvABP5K8KpCy44Mr/kXPT3+SbDbCVOoSyxhUFCiD2BylJPEg+I9wTTJQTQfkSMVXImXP6LEmCckuBF0AOPQ5Ss4aG0nA/8v37oMt+IWdpt8ph4X1bHzp+TeLTll28sresPLJw5YWwIx1hpLAqD8fNDFKoSnRkIIWOVVMVqplDjg9Kia5DdRYKxmt/+P2kXpyYQoahBMuyYFfK7LmiqwQWhbJa/75uRE7ZVSLnASV2HuyU+ledKBnoj3zgnGsH+ja/G8HwguuueUVdR0sWrS00/t1I6S68qgeVqkO13iZNQVQtQ6bKCgec4k9If6ivIpkwot+NvcT1kRMKXe1j4yWhx/83VVtO7CsxUaSxMDBJ+lMSiWs6txpdSVSPaqCG6yVJ47bQnSDiIY9ndOxJ83YUwPE9mLk6FmZwIw2KnkUUm1DMKVi7bRAPP7YTlaK2Jpbq/xwFLT/55Od/9sCxnpd3vHnBjErflh/PaJUxtUk582UXng5LsWHEBeR0H7CLUGMfkkyqWWPXH2oEKDGbIvqRDw0qJEqUJK/ahjy+qnJMx3KkdK+fDXV//aYnu47pOU4efHIGJmfgpJyB2ee84WpPrbupvqWDZd4pmUTAhHpfWfCdKuBSzIIgKUPmBO5A95PoW3f3SRN7Np55Wc4vWYWuRUvhSxYcH9A0A6quoVgsIpOrh+0H8Al8qTL31GZMHamoAGl4W9net3PRtvV/7D4pL9AL4KROmoVyPObynFe97daeEl5NPSnl0ESkmggTqVJunK+5Mid6vSKOFLQT+juMJQFmuKIiahIOB+AhUroBr1pBxjQhhQEip4psyoBXzmOofy80eDDh/pMC+xvHA6x0nPKis4dc64FZp50DO7YQkhuIrCCWBWhgQQBqSD4wM3sYF2K8etWBmXMKwgkU1YJV6oERAZhoso9CGYZholqtcK9KJmOiUi5xxSplkaqQh5H+HnilAcArViz4H+994p5vHsZpHpWPrFp1lV4ubPjXYr7nimltWtvrXrnc6GjVoRBo9StsaknVE1EviYAg8VsZ509D4DBOJi2Olf1AyfiTfPrNWaP+jFe8OhmACp01NWrXlM7EoqLqGlUnRX0kUURjP479QQqPgP16SIhgXFWGjqdKiGIyYTQRKVlEUj0cz8Rjj2/Dr+74C1y1devs+Wd9+kMfuuUmbiE7xq+PvnXxpb69582WUn7t8lPa1FPnN6IxR7LBLiSvCC22oYYe98pw+i2i+46AKjnc+wgiFzEBcZ3ug5j748ffP+Ov+XEBKi8gkLJs2YsviLLNp4fQpcbmhnjPrp44nWtEKIdSrHgyrSQ1MKgvTvLVpGtOHlelpI2+lkAh9h39P/SlyPMQhZ5WnzLvuP+uHz90jJfY5OEnZ+B5MwPtK99wtWs039Tc0UVC6VxNYT+1KISqUCoyYoCi6RIMutf8InY/+TjyG+46aWLPWSuuqnPMurzZ1AEt20I1b1SrVY6NUimTpd5J69C0LDYEJpGWwLeRkxzsWXMPGkx3Re+mvzz6vLloz7MTPWkWyvGYt+krL70dmbZLGzvnIe9pqAQyVKLpsG+AMPSjYEu4rovgj1WFOLCX2NSQginR2yFACtE22K/B92FQM68v6Euu7XBWXddI3cmDLkXo2bUFGUPqzejSjwojg9/tPYZO9gRSClH6ga7FZ8OGhYCM3mTqTaGxhE/jwB+t+d9PbpcnSSg1MbAbnUsyhiTWXARNVpjypVNFSop5c0jn0ghcCvQkBIGHjKlBich5u4Ce7U8i9irbm7LWv1VLI78a2HDf1qN17odyHOo/8KPSlc2W/9K0WnndmWctyC2eNxVpqwJTtVnGmOxWuAeHRAKoEZxlYSm77gPUOM1KVnriT/H0+HoMfoyBEwECTxKQMloxGTv3p11/AvGjMlPjKylJ8YUTAkymFB3zBGAJvFJIScIEVGMxGjCUByp+Bn9+cAfu++Om3lOWXXhjsah0f/ZLv/3+oVy3w3nv+99xWse0OrVxqH/TVxbOqLt4VnsdZnc2Iq3ZUJQCnGofUoYE3dTgFkdYH0uVZQROBNXMAl7MppKSqQMaZTc8BKGT0P3UE6sDf+QgZc/Xb3py2uHM69H+zLxlL//53mJ8ZVP7DDieDd1Iw/FIkYxuMeH7YoQ67/WhHAuRDzoJebR+NSZiQKA5BjSZVH1sDr+acrmSpSu9drmUDgPv/jor/U9Vv6is/+P3Nx3tsUweb3IGng8z0HrmG662taabWjpncu8rK//RnRb60BXhuaSqFAP5CJ0iZC+P4r7t6F/9K3q8HfOk0kTmkCopzU2zC8hOgaPkULEDZLNZHkPoOMz8YLpx6HPCzTAM6LoKyy9iZNODUIr9y/ZueeDxiXzX5HsOfQb+qkDKqRe89m8HXfm/69tnw1dzcGEgknXuO6lVFIQfdSJHPK6htdZDQCCFFYc4/g6YssGVlLSFcrnMwTZVDRTOnopAnPpW0oaKOHCJvoTQd9Dfswtm7DzWZIT/ufWR2//voV+65/7E9JWXLeut4NF5K16CSqjDi7hONCoSwHLERDs6wr7rWuJ7dP6SbefACk1NUpZcv0epcwRcwoCBjKrJCGmuIjKYI0AjemZc14UqSzA0GU65gNbGHMqFIVSKwxjq2Ymc5t+jR/Z/9qz/80+O9hxO9Hif/shLuwb7t/2/1lYtaG7wLzv3rPnoaE3DUn3IoQ2Fmr0jnylsJO0qkVEeCS4Q2CWQQmEtB+u1asS4b+YG8rGfx0BKTRL6BFZSGKRQz03ik0IkPr7Q3Xka2gAAIABJREFUHPkl9K4xZpdgeCXSuKOKYBqDkzimbg0KKCXEio5IthApaThBGk9tG8bqtd2IMOXuPb1h6cvfeui1E702R/K+VasuVIvbN3zNlIevmj8z27psUTumtaSgBRVEbgVpnfaJClyvCDOTQrlQQiZnsBKZoIaSdKVwcmchBLrZuNoUCp8hTo7UpKQPbN45Ts/vFxBImb38ip9KDTOvSjW1M2vQC2LEtI6kGJHscO+XFmh8LUKZlMrYNUokC0a7vkQypUZjpeKcFIdQ6bOShEohD12VELgOivlhDA32YXrXlNtUufLVzff9+L4jWW+Tn52cgefbDEw7/7qri3L9TU0dM+CElNAlMRkZse9zLwr1p1DcIyFE2gDi0gCG9mzC0GO/EW6yJ8Grcc6ZuYY5SwpSth1lKQPVysJzhRiOweV5wZ6h+EQ3ifVRhaZKSEdVdD9yLzoa1eVbV//usZNgKC/IU/irAil0Bedc8IZdoZbpauyYhaGyj1jLwvHA6JiCCAIgPjW2JrQkUtClV62nghvqEx8HrrrsZ6Im2Co113YRwFOwIioYlI2TwlAE5oEPJawgznfDKfRvN7T4vdvX3Pmbo7XKZp332r/rddTvTpm9DL6URsT5XYJjZApHwVIoAieOHA8/0K3FpNxyQf6OTwMpNYliMTIxN2MvFiDg8zkgKIslfi951dHMcdibGEpS4pPOXI1txJUBDPfvBgJntSrhI543PDiy/qEnjtY8HupxPvSO8y4cGNz8nXPPmRd3tmvzFs9tQnMDYMoVBHYekVuGSZLF1GBBVQNVgedUoKdM4Y1Ba4OmjHxAXBdQSAJWYcfvkHi+mjq6YfKVS9ToDvU8j8r7KeBWhC8MCSFIlEUj8z/m8VFFRBVAjHq1SAFNjZm+B5PeR1LeJL+bAT0PqMKgmiY8ciOSMugflvDo2n148KE9I4oxbWtD/aL3f/xzP/zzUTnvgxzkI29Z9KpK38YbF8+tx2mnTOnsaFXRXEeeLGS6WIGuCCltNixN1q6Q3Y7Zf4hFJHiPEA83AUbEvaEkoECq9d7UnOCPx8Ce6TuOEKR865aRvV/94abOE3X647+3a8UVPwiznW/MtHbBpWZCxUAAXSxH2eY9Qwt0BtIEXOilEIikau+oT5Twh+Jrlkgv0xImTQzyfGKvHimGqkicKfbcKoaH96HOUlAY3Fs1wvKXd6+589Mnw3xMnsPkDBzrGWg/75prKkruR83tM+HBgBdTwo1EcMQ3c88l+1vF0KIqZGcEI7ufRP9aegicGG+0A+ekfsbSeqlhykjDrFPhak3woENVyD6AYgxSdCV7gRCKSv01EkLPZaPvdGSjunOtb3hDC7euf2DbsZ7rv9bj/9WBlK7lL3tdf8H9ydwlyyGlGlDwZChmFq7jQTWIfyhMDykLwLQo6ilgJJ2YnCX9FGLBRKNBB4XeHJzIwi+EKi9MMyAjRYnKnuRkLzxZiP5DD0YtcqB4I9AkF/19vciltDuH+vZUUhn1+p5H7jqiRixp9gV7Zy27oN1V67kZrNaorMbUKyHGxKpcDACOHkhhMEHAYhRzCOd6nq0a4EvuNvHvSS9QEhqMmmrW5pBoUklWXuKAThxYzCh1UudRn9Yw3N+LajUPv1qwA7d8a0bV/r7vibsqJ+rGJjpYWx2+UMhvfuOpC5vblp06DafO70TsFhC4Rc7QBJ4NldmGIfuweL4NM6WLyQtDUXSQqDJHYgNkXkhqdBE834csK1A1ylQlzuAnYqBSxJVEvl/I8IpBCp0T3QFUCZMRuS5kTeMfaWHEno049iGnLXgVD6rZjKIdItfQgpID7Ogexp/+8hS8sHFdvpTdqOrTv73qn392zDPU17/5wvrmhuqrvMKOt01Ju+e+7EVL0FIXAsEADM2BAhtxQOcecmWPzReT+5h7bKjfizPzpNyWgPFETKCmBFgDKiKvkVSaOBo+ERevdhOKe7B2DvEh+qR865aRnq/+cFPHCRzB6Fd3rbzi+0G269r0lC44tMWpOvfisViFYjP1xPCJOioqKZSkIbIdVbOoR4+qvLVtizyyansNddWJZAAlpRKJbKr4Mn0zQDZjoTAwAIvUCkt5BMWhO9XY/uT2x357UsmsngzXaPIcXlgzMO28a64py5kfNbXPgiuRiqiGmOwOaokZ5u4G0KQIKsU7zjCGd29G3xPGSQNS6Iq0nn7xLdaUea9BrkPESySq5EecjAg8QV0jOfgocJFO6QjtKvz8XhhO/38/9cAtb3lhXdWTazQn8vF4wmbCnLb8u4Gk/R0BFaWuDb5souo4kHULjhdBkhWk02kUCgWusLATdFxr+BaBCL+I+jUakBNAEcF/TY6X1LSol4U4+VIsDP3ogUhZWJIzpqqGTowQUgEKfRSG9yHyqigO94bNGeOH8Jz/3L3m1/cf6kS1rbzk/SNx3Ve7Fp6OYkgPaZE9JHCiRsE4JabEefEIQQrHWQcUQp7WmzDO0b72VgrmhOKYACqsjEWtd/tx0CgXw3WTBOyMLVlqytZoD/RsWNQPUB2BoUYojuxDtTDgZgz125oc/NeO+29de6hzeLTe/6EPXZL28t1fRjj4osULWroWzm5Mn7akA4E3jJQZsNpJXYYWAckLuJC0GHZhmNcdN1/LBuByxAUQNTGkYIrifwGiSUHlxFXNKTinTLSoHPB5cL9TAoI5BU2gC3ArDvwoRjqTg+f50AwLoazDkdPwpBwefHA79u0LB55Yn883ty7+fGxUfrhq1X2Jo+DRuhpPP85H33HGi2W/9612ufvySy86LTdjqsLeJlqU5yZ4k3rOfEdk1Siw5fZrqgxRb9F4fMGND4BkcGJi9MX0LtoBaqICCUCh6RprhZjwAA8kgR3xBn6ElZQbb833fuUHG9snPIBj+MbpK674QZDtemO6ZRpc2lwUHcE4kEK7CIEU7g9LEiQsK0/BR1L1HtddJYQNWGAkqaokIim1/S6WA4SyL/byQEZaNiDbIRTPRt/OLUhr/u+3rf3Ji4/hkCcPPTkDJ3QGCKRUEpDixzp8qqQnfSkUExAjJY5CBimclHXyGOp+EvueoAfHyVFJoQmcfeYrLirJmXsbpi9ByaO+Y5NjN1VWYJomnGoVpq4hdKow1Ri+nUf35kfRngnevfXxe/7thF6EF/iXH/Ez7vk6PzOXvvgqRzG+GGjp2Wb9FNQ1TIEbK1B0C4WKDVVPjTZUjsqojkpXCf8UFtIdpW1QEEIAQARo3MPC8YjCGXHO/UeC68xUsuRpSLSEIPRQn80g8qtMBzLUEEP7dqPOZArBL5Uo+vu0Frnb1/yucLD5nnXBq04ZqeKnDdNPWeDrdawpxgKviXoZAwCipTDtSmQRj+R1YE/KgccSHipi/ONfPDcJSKHfc4WpJltYk/HlDyQghXWeDzxXCYZioWqX2SBPUyjLHSIOq1DgY6BnJ1JqPGCXR7bpUXBTK/r+74mSMKaRfOZD578il7E7fL//vbNmNCw+dXEnZnbk4FUH4QdlAA7qcirsah6GrjHvXZEI3BJdkACKJCiJ7BsSw/dcdr4/sSDF5KpPFAWQCbETpYt7VALRX0RXIlSg6WnuD4hjA64vc2WoZ9DGmk3duP+hLcMdHctuzmTmf/O9H/rhxiNZjxP57HuuWtYSSe71Sjj0hjOXNnV1NEvyovlTYaglRM4+mEqV1fiod4wVuuj+kXUoxPOigDak/oYALEbG1a4k6U5VpJp6GQGWUcp1AuD2221ra3msijGRc58EKc8+S9OXvvL7YW76tekp0xmkxCqBFKIPxlxJYSGTgCopqtj/SPCEQP64DMsoPa9G02OhkTEJddq0uN+It/+QQQpRQbTIhBqoUDwZaUWBEtjo270ZDZnodikYfMv6h37VN5HrO/meyRl4Ps0AgZSqJOhePu3t3F9JsuqE7AVbgzZJSiaSR4rq5jG8m0AKbZQnD0ihOW9a+spXaXVtv8g1dUC3KJkm6P/ca6wRHduHRWqT1QKqI32QvPyHdqy55SvPp+v1fDzXv1qQUrtYs8+69M1OKL+z4ManZxunwqprAfQUJNWAxwEI9QLUpklQj5h2xPQvUSmhFznVc7a0BlLod4mqFSeZawpitb4Nim5IftZMw2enxZCbsUK3CkUKkKKMenkE8KtwSkNwSoW8pcTf6Hn0t595NlWMuiUX31R0wqsXrjwHjpxl9TJJMXmjkOMASnIiAhyI4H9Udvkord7RqUqOl6g5jx59fMWFjTIJzLGgU1JJYaAyLhRj/ngtoBN/1/owWHHNV6EoGhQKjhHCtvMwDBWWKcF3qlBCF3LosG9N6BS7DVX6gS55D2194Le/PEpDPqzDfOID53zAqey9Lm3k57768nPTXV0t0DQbulxBPt+DlsY0CwVEYQBT0aBppAJGODhRZiPMFlNPx3FqsH7GUVK/SdIzo1DRg0B6gAgBSzaGERFlqJEyC8OcgnyRFmId9u4r4d57/wJozQ8PjGSKVuO0V6xadbMwTDmGr3943Yy/bc2FZ8HufeW0jmzHeSvnor2JnqXDcO0yLD2GovjwPcqaKbDtCgth0PriO4UAfijWqchREE2IQIygH/KLH8okglAbSPLv3LQl3ik2g+T3E0Qdz3aVj3gDP/JKyr6v/GBj2zG8bBM+9PSlV3w/ys64NtU6Ey5dK5V6UmREpOSVgBTNNxikkLIX0cAChRrohTFvbY8e220EICEQwsVdUnZUNf63gNZ25AAyKX9JMLUslEiDXwmhhDGyKQ1yUEZQ6cemdQ+grUl/y9519/73hAcz+cbJGXgezABXUqS6H5Ging8DPleT1TEhIt4PA+7pUmOXe1KGu7eg//HF/xtArTopGufHT/OM8699tRfrtyqqCd1MwzLT0Ax6htGYQo4jhvbuRNbEB3et+flXnweX6Hl/ikf8jHvez0AygBnLX3JppGe+q9W16gMFp7mtaxbTpIh2LqomVBEQIIX6ONi9fZQ2sL+EsVBqEtx0BjE1E0hJeNiTeRuBGjqG7UgwrTRcj+RMZaQsA6Fno1IuoLkxh0ppGCldQWCXMNC7lxxP95SHhwuZdOptVkZ3ZRfhkG3/Rzpb16Gl0p1N7dMxUHYRaVlEMmXhSXEpgkb0lERamQCKLxmcTSR/D0FFOTqvA0HKgUd9Wn98DcwlEtDjG8FFtnNcBYV9NxKQQnPJ5H8DiqZzJt/2HJiWoEG5bB6ls0NsMT8EUw5h6TIGe3ajUhqCpcoPGrJ//Z7Vd54QN/vavHz8+nNekU05Fw/2b7ty6dIZ0y44fyGmNOooFfYgY0mwqMXDteF7DlmGQNUUxL7D0syaSe6+R+e6Hd5RZO71l0jtjj1vhEFhrKhQqBKppOAGKehmC3bvrWLTlkE88PBTUb4Ub54757SPffBTd/zq8L730D71njfNfamf3/7trhZ9+mkLpqinzZ+K5hwAfwih2w9N9qHpOuxyiUv7tJZYwU9VEEYEBIUEeRSQXRmp4ikCiAQRIjIvS4QciE5JxrBJ6TSp/NHcHNB/Qr1rHBHTeq7p4CZjepYdeRKkHPyady1/1Q/CdNcbM62zGKTEmoYwVhFRxUNxGVySuheDFE6OUHM9Ub2EwiDt7Ezv4qoufR+RKalJXmdwQmko3w8RELphBcIYshRy/2IYxqwPQZ5PqiSxZ5apS1DDCoLKEPbt2IisEb9979o7vnPwkUy+Y3IGnh8zIHpSCKTMAlnTBpFonK8Bft7johBKAlIkqqR0b8bQo7eeNBLEB85054pXvcF2g683NU8tBxFmDhfLTL22Unp/Rte3xcHI+576w08eeX5coef/WU6ClAOu4YUXXqhu8do/U/G1DytWRq1vaBGN70ShVITXCIEU6g2mBxiZ+7CKT9KbMtaLIcwKawCnVi0Q/Re1xnWRibZ0C3QX54sFmOkUHKeKdDaDarWMbCaNSmkEKdNA4Ngs7UcBq1MpI6AG6jBG05QWWOkUqn6AQNIgW1mUnID7GkhJTI1C6JHHyVsS06T3uES9oaCXwAsFVof5qo13tCn+gOZ4Ibk6xqgYL1X8bIuPyTEJIKS5H4VQXD6u9a+EPOekzuO61ONgJCJYMYIwZnll+uN7HrLpFCLbgWUoqIwMIJfWUS6OYPeOzWisU34Nr/y1vkfvvfcwp+CofGzVKshD3bNu7Nm7/TUrl+WmXvHys9GYIzqbj4xBQKWCMLSRZmUsWgNlDqyZAvcclL0aVfHZTvKIDANJgjgQjfPUcB1T75OcQiyn4YYp2L6B4aKCu3//BPIlbVvvULBZT3V+6ys33nHnUZm05zgIUbog9980rRWu7O+75KXnL1Y7mlSYMlG4yMMmQuAXoSoBNFOGV65At1KATzUgLlON3r/j54g9kuhPEMIPybAsxetTlqgQJEAK1Y9EczxVmYgTNiZOwRaC3LtGVaeIm7j3u37PP5DS95UfbJx6rK/nRI7fyXSvrmtTrdMREM1UpSSTgpB6RxKQogc6FPZzIApsCKlaEHtg0lNFUti1PasmgEJJEJk8sCQVPlVvJZmDFqIAhh6Z15E6HeBHDsKY9l2hwBf5HixZRkqKUB3ah8FdT7r5zb8l/u3ka3IGXhAzwOpect2PmjtmsLpXyKqOlMoZZzwci34+qqRIzggG92xB/iTySXmuCzHrrNdcqaXSZ8SSsfupe7777y+Ii/Y8G8QkSHmWC9Z13hsaokhaJSnmS2XNmK3qKUMxLMiaiVgSmbiQHoD0MEroSAc6r4/SvRIJY5E5paSz4KhTgKIrBsrFEjLZOriBzzQEVdNQsR3ols5up6amsiyyoWnwbQeZlAXPqUJXNagJZ5I+Q8aUZVInUymjIbNUJpG6tIgarEl6mL6VQIoCX65VUgikHLySMtZbIiZMUMVq1CvxeQYWoxLD4zj343uEE3oJiwgkSmCCGyMkh2vHrgG8hEQnpFzHgRTuCiKOuaQxDcePIsiKApey4BScELhhLEhmUsSRDeFVKmiqz8KxS/xZKkQMDXUzVzZ27XvDysg3U6q3ecfq3z95ou7jj73rJU2ZlnLH7i2P/2Tl0lkjbU362SuXzkNzowqnOgCNpFSlKgKvCF0T/SqHBlLGWURSkJwoUHFAza/xfT8HrIsEcO43N2RaSIrakQlZzQFSAwolBVt3F7F7rz1w5z1r7BlzzvxqnM3+z6pVv8gf63n9xDsvOCcs7nmjFPS88ZR5U+qWLZqCOdMzyA9sQ1NGQegVWaSCFbeoNAUfnutCT6cBxxUAhNYaK3bxCmXAQv/jNZ6IOhBYkShpEYisIRKQwv437LNEVFB6WAvFM64IJs3zkyDl2KyCjuWXf8/LTb8uM2U6fNpfVKqkCLPdWCavhghqaEImuWzEMCIHTu8OmJG9iySImA4ri8oZb9mSEmlWulSx3baSH7TLholMYwuMVBZhJMN2AUNrJLyKSI0RyD4CUKXFhaZRgz5Rv0IYZGpHsqXVIvzBvbftfHj+qydKdVmy5JzZviovD2WT6t5cdxbF05BXGf235/ixRQkL8mRCCF0Khjc+8cg9zzLL0uxlL3m9YaXsyLEd3YglOFX/iccefLb3T/hiLTjr0hmR658lGUak6akgChU7VmWSy6SyI/8/jjw59P1MEAZqDFfa+eh9x8TfauGyCy6IVHNaJMlRJClxHMpSJKgEiIiHyvesFIe+E1u6QkmfOIzdp/asW7PumQY8f8XFV0Gl8r3mqZrpOlHsWVoqduyybuqyVq0UDc9z4j3r7791whN2lN644LzLXhm4kaVoimvqqTAgt+BQ8SU5Jk9cpVqxVUNTDNurqlLoa4ok7X1qze8OWZDnmU53FKS0z0LAjfNi3xSJz0QdhEAKJURhQ3KHke9+EoOrf/OMsefcZRdcIOlmu6qn7SCKPUXTyUHRi+VIln1YjltN+b6r5lLq3RsevHP4KE0hZi5cNh1m5nRZsdRQUmJF0eGHUWyY6UrFj1xfitVcKlcfeVWVlB5NIjS7lfz6h+/79UTOYd7yF78mlhWTavG6psFx3Fg3rNizSXWQ1hWVZQNJiaI4jgNZpSYD179n8+aHhw48/qkXXtYZuv4FQaR5upqrxJpm09M7kmIl9gI9gq/5oWfJode9+ZG7HpjI+Z3M7zlhIGXWuVd1hbr5Q1NXyPrHk+IolqVYK430Z+os65+e+MMvbztZJu7Ui/7mJUU7frukGldFqoVsXSOgWoCWRtmjLFtKGDhqCoYLeaQyFgnLMP1ISYxWiOIlUrMxFFIFo4ZoWorkYp8E/eOrEezSXQsgudeFHknCu1v4iggDPdH4LmAPb8AJUOAgaxw9avyFrvWC8D6dBE4iiKpJo9b+faz/Q/QGj1WHuLrEvg/k95EEcCy/OiYZPD7EZUeWBJjU5I9r15eCiGeTQa5VosRDZcxk8+n+IOLceAijfP+xgFv4sfAMJe0ABHLoWR9Ak6nPIET39s1oa8mUB3u2P24q7g961973Hyd6DX7iPWdfXynueNeiBU1zlp/WgXlzMtCUYcThMNTYg+xTHwWpgwkDLQ6wVJL/FQAt9H0oJAFMv6clQ1kuVp2jKiApFznwyJ1bzTLYID8WArwcqEc+WW6zt0kQBhy/y5aJ/OAA6puaKDiCpDUijFMI4yyG8hIeXdeL39zxyMC0WWf+TDLb/u2fPvfzDcd6Dle988JMsdj3fjXad9Wi2bnZ09u01KnzWmHEJShBmTPlymjFkMwnaaDEUxvftF5b/+PO9mC7Y3LvJasuycDvv+rHAKS4g8T6TN5To3sd6wl6ruMfYU/Kv99a7PvXH6w/KSopbcsv/55bN/O69NQZTL+S6MlCBD260eMgUaAzeR9S/TJ0Lw+10rN10++/P/e5pmjJistmBynjstgwq4Wqf4OWqm9JZxqgmXXwfQXQ0yh5PqtDEh8/DHymZJJyo6yFcMhPRzWZejq4YwsMJ/+r/tWLXjMRoNK5aNkX+/LBRxs7F8B2yK+FxhKycAabUSoW0xBVMgwm0ZDyMOCO7Onds2Ha+DHNuewyIxww3iYp2XcP5ovzVUNHS1Md5KiEnp2bBwu71rYczjKcM+fMnFLfeIluZD5eDeUZRdtvcCIZZqoeqUwdZMUQexJVrUKP9yhSY3TsMmynhPqmzOOuY5dSUfTWBqV359ESNmlddOFj1dBcilQWEYmOJAIyUkxGuoKOzU/NyIMuu6gM7EAuhZsHnlr7uto8tK+4vMvQ67/nhXHKD73TqUJgWGmY6SwiJcMU0KBSQRS6KFeHEAY2chnj7sCu2las/u3Ox49NUobYHtvy2b/Xc5m3eLIy4ATxZUFAQECFaVjQ9RRkiWjPQgXSc2xUK2V4ThGqFMDQpUBX8Igk+X+sVN3PHYlU/7TzX391UWq4qaV1LnyYvCbFg9URAkKgfj5FiAX5JejeIEZ2rUf/E3eN7q7N88/N1jc2flYxrHMH8uXlfqQo6YYmKKoBVTehqqROCjhVG9VigZkkhqZuy+hy//8C/1U71t521+Gs3fGfmbrwjH/cN1j5Uv30xXBZoUxBEBDtV+VRCJc7kiInpbIQUmBDqg72F7Y80Hqw725ZdGGmVK6WyGTWDiTIqiHEOIKQE82+70MzCSiTYEuA5pSB7qc2YV7XtNeuX/u7W2rHn3f2Ja8OlcxnsnXNbXt397XIioW6hqlQVCH77IcebNeB7xHw8aHJXmQp8VpDcu+Oh41Pbdx47Ps+DzYXh/P7gz2GD+eYz/mZOadf9iK9ru1dw4F0FTmUplIZlnmLI7Jxi1ApDqJaGsb0tikbnfLwv2x78PbvHfWTOMwDzlhxyQJoqa94ofzybEMTQikFLdsu+jtCwIsCZHI5zubniyPI1mXhkeMqScVSQC+pUKkBK5LIy5FvAk0XnPbxLxHK1DKvIjgXryRI36/7PMnkHuaYagpEzwVSxnp8CQgIEFIDUTIFyuwRI9DB/r0640BCYjpYOxaBjKeBivHx4bOQ8A+UNj5w7g5lGqhfh66Jb1dh6ES9q7Kyml0cxN6dm5Exot267H1p3+N/POESg5987zn/HHi7Lp03JzuzqT5sPOfshahLx5CcEgNFCowo+CZ8Qg9NWZHguzY0qhAQavNDdsylYImm1ifTSMosa5Fo/g5VqEaKXO9YrYuUxVRdhe9VBMVYkfmzFSdEpq4F5UIF6fpp6B0M0DcY4IG/bMTgSLS6qf3Uf6wOyGs+8qVflQ7lWhzOe9913TlXZ+KhFbHd8zcrl0+fsWBuFu3NJDRQApwhSEEVFjc81mR/E3BPuWgCKqPg+MgU7g7n3E+az7yAQMrUlZd/z83NvC7dOouTP1TtIpDCJrAE2Ml+SDZ5vyKAYrqDUKp7d274/U9nTvh6XHWVMr0v/Fhvb/5zbZ1z0Ng6DXk7hJSqQ9klYGRBjoCmrMG+TZWggIYpzRgouuzJkoljbFvzR8yqjz+9/ZHbPnuw713yopd/acjR/nHKzNPhhzrnDKTYR8xiABIKTohUKoUMVc2dMpTqEPZuX//k7o33Lagde86KF8/Oe9YjMOobmqZ2QTWyLAgRUmN/eR96t60bHHnqz4cEUmaf/Ypzqnb8D5WKd20q24BMfROsTAMkPcV0YqLGUdV+tGjBMv4+kUJBhGmiIQeRDy/24ZSLQKWMykCfl9XCT6te8PWdO++jKPewX3PPvXpdaDYvMZta4cspICavMEq+uVx/qvmekeeRigoKPRsRFHp/2v34va+n9zUvufjLHrIfbJw6C4qRhs6IkwxahehMAJKolaHzMUPeRyU4KAwPwi8XUR0axJT61I0o9n9768bfH7VEzbSVr32XG8sfhmZ2wbRQ39oOcj4jwERgQKXNmiq39CxOlEeZ+kwJKXpnZCPwq3ArRbh2ETGCUhTan+nv0L6Omw9dbYtASllquKmpdT7C2BDAmeisksvPlzBQYVHPbdVGg6kA5T3o3/pY1L/hLg5cFp575Vnbeob7SW/kAAAgAElEQVQeaG3vkvRMDrnmqWwISar7AVU8Veq7jLhnjPpaSCWMkmau7SB2aM3sgwH7kdAf+FrP5gdvOtwFM/30l31wyFO/PG3hmQgUE5JiCANHntuEN0JMDgr06HnrlBHn967fct/3TznYd85a8dI6V2/IN09bAJ+OrZn86GFBDvbhAye4w6AKU4lhhT62PvoIFszueNP9d/739y942XXvGnKdD/XlSzNaOufA9iS0NHWiZNM+oIgeUIV65miaAk68yjLpGgYIKiMo9O9BSgkcv5L/ePe6P3ztYOd7sv3+uIKUmUtedHGg19+lZpuRmdoOSc+hSokNaIgCB6oSQ6N+VTnE3l1bOFOc0qL1alx935N/vO2E9gyMv3AzT3/5BVXH/6RkZZepmebGWDPltqmdqLoxiiUHqVwDaHn7YQRJVYRRGAXy5FFCGWzS1adKikILlTjw+/uMsLpVTTUs+eLxzfv0T+LnWlXg4HStZ1944rMHq6TUKh0HghTe+PZzPR8HrkbpXKLCs/9rfzrYRG+MowlSeN4joYVOnFlylHareaR1GbmUjvJIH4b79lAmfmvsVz9hSN5j2x//45aJnuuxeN8/vvOcpRoqb+/r3Xn5ZZed2blwtoWprSpMPYCCChAU2XhQkjwoBDKKFaEMxu7vAtASb56y+ZShcj0ZhpmGVymxSaFEGWhal4EHLtCYKgMW2bSQL5PPyQz4UQOGhiXs3F3FvX/evK+n3xlpbZ72mc9/49hQNw6cx/e9bdbpxYHt/93eIs85c8EM/ZR5U5G2fBhKBaHXB1N1oVCGVJUQeyRUQcVwMXbuCSH/C4nWLcUdo7pcx+JynfzH/CsCKbRbBpIxDqQMQ63s3bH+vh/POtQL1X76K16aTjd+oeyrp7d0zkIhkBHrGehGDqV8GXLgwEqpiBUfZc+BpFMFVIfpB9C8EZS7H3d8z24+WBZ7/tmX/uuAl/pQ65wz4QUmB2khPUcSkCJnMhgcGUKTrkJ2yzCjKoZ6tu7seeQXDLxmvvjl00u2+qCeaW1rap2JkbIHI53j7K0uuQgGd8Hp3zG0b929zROcA6nzrFdeWiy7vzUyjZg6fT58kHAJPeFISU0ksViOhQJlpkwKJUKm68oyNBYdEGaoLEjhOEhBRkqOsGndalha+LBuVt7UcwS02/kveuM6KTN1SWjVIZRIPrYGUnzEILonZcYVyAr1oVWQ792AhnT4w/Jwz9cUzbi5GqZmTp+3DCOlCIqeFslEUi0MPXhxyIIZbNAc0FGIok3PUer7DGCQ2hsUbFn3GIy42m9p/mt3rz0yetWsFZd3uZL+8aGq//Y5C09j/6mS48MzTA5UKdnGBSKKG4LEmJSqRdRLm1wD4tsRWFFkvhMYuMOpom/3DqQkb3da9r+166FbvzzBdcBvGw9SaB2wgTVViBmkAJqaQuAG8BwXWSo0VvvRu+Vxp/zk3VbrnAt+GqY7r5o6cxHT5h0/QEysFI3uG6EaGURkaixiDE2SoCnEgAgQBQEk30O9rmFkYA92bVuLpjr5w/vW//lfD+X8a++dvvLSf8xH5pfaF5yOakgxm8JzqRBtPCJ1MlJ1JaEMYsKECOwigvyerbv++NxVWDr+nDMvy5WRLjR1zYcdaojpwRoRt4OuhfBDI8EZ16sgYygwoxADO7Zg5ZKF1wz07T334UdXv7tz3jw0tXeh6MVQ9Cyq5RB1LS0YqOZ5zpnaL8lcTROG2MRBDWHIEAqnfhV7t28k7697FK/ytr4nH95xOPN0Ij5z3EDKjGUXv0gx6u8z6ttg1jWh4LosWWdYzfBDoZQSE1ecaUw+lyXl2EVQyaMw2INpzdk7h/p39xoyPrflkXu2n4jJeqbvnHXRaz8Qyvrb93T3zZs971RoWg4eZaXNOpSqLhTd4BuON2tZgBVhdpe8RhvLx6hco83ltfcktBIW5+VGcpEhZPrTEZv5PTdIoVPYv9dGgAuupjAjbQwgCUpVjcpCmbP9Z4wt7Q6QEz5Uj4+jDVK4yOB60GijlwGLuORUNi3lYRnkSB3Bd4qsrrZn51bU11k3G5r8jd2rb//ziV6D//yxK68rFze8R5H651x6ydkNM6ZlMKU+QugNQJOq8Ow8Cy4wz4vSyBQYUCo2Im8eqryoiAIDOhkr+i4EMzFRgKBm+DAA+fiQ6aKkNyJWm9E7IOOOu57Anr3ezkzdjPtD69y/XbXq+EhJfvG9p19aLD755lyq/KoLL1xkdjZrUNwi6miIsQ2EZciocpbWNBW4lRCGKrxLRP5WYH8GKUSVjwEtnAQpR+I4fzLRvQ5WSeHdMqmkaO4ITPfwQQoHH5ddZhT26KuzU7uWqPVT4MoGbE+BZWagkRdV4EDSItg+mT6S6pdK+XdkYhv921ejXq98dNP9t/3Lc+0ji1/8N1/rt43rm2acAdvXqMNJUITlGIEqwWXrngAWVYeIjeCWUBzu6dn3p//qaD3vylm2799v5prbck1dsH0FeroRFdvm3isTNvTyPlT3bB7pWfu7xoPuZ1ddpbTs8P5SsoOVi09bipITIVDrEJLhbPKiZ5swmxW9CQReOElHfUHMP6qBFkrakd6AhpRuIqjYkEMfphLCqQxjx6bVaGowvzD0+J2fOOh5PcMbZp1z1Xop07ZYzjUjkInil0reRQIXVEWmZ6gGx1VgadQz1AensNd17bxkpTN6S8d8DJcDKEajqFTARxT7QgmOxkCCGNRxJmu8T1IeqFqmZ4bJlDZD0WBIgDOyDzs2rYEeVX5T2fPo5YczlikLLnpZNVZub+mcI6mZBqhWFlU3gpnLoeLRWhDUa35FFGOIJCglpVxfnG/IiVLR4UmXRqEkFSRYkgpDjmGP9KM8uBuaV/x+7Oe/0LPuvs0TOdfxIIUSACQbwnsrU6OAwJdE76wq8/Oozgix+8l1tuyVLs6k6u/Mts1PO5EOPZUGVBVVL4RimLB9l3v+QqoKUOKakrxEoww94XekKTCJNuDHiEkyXvOwa+sT0MPKR/at+/2XJnLu49/TtfKyDxfizL+0LViBskexjRC/4F7ciECXoAcyGKBSqW9DKvX0b7nrPw5K9yKQUpQzhcbO+agmIIXBhKwioOY5MmYmFc8oQEoh4Ouhb+c2dE5pDnZs36IuXLwA1TiCTQlVKwvbk5meXXAqQE5DQAwKqvqQ+SRd+4QRSudtGgbTK2PfRkrx4ZX7sX3Nn6Gl5Hf4O9edcDr7RK7TcQMp8y58w62ulH11uq4d0Ay65aEaaRQrAbw4hqFbVBzkzc3zRXO4b1dgqEBgF7hRyS0NAU4FaT3+eWGw74bu9fetnsggj8N75DkXXn7lwEDli23t88yRgt/ZOXMhc2HdSIYXxXBjMv4ilTCxeZMyGC0i/jGR3601g4tej/257SLIOnYgpVYpebZ+jqfPYWJWmYAO0W9SAynCOX6cLlcCrMZASq3x/sD+lAO/50joXAe77gyyFMBxaL1lEXghIj+AQUo+roMcrUHPpgUIFtLybQz074ahgzjVt6u+83U5cDfsWXvv3oN917H8/ac+eOnpVso/3y7vfMcpi5rmzp2RwZKFzXAqPVCiEjQl4M099D2uHDDwJFCmGZxpc2xqKhYlY7r/KANKv6PKoJZqRtVLY8OmPNZtHtr3uz9swPzFZ387NrI3fvGLtz6tqe9oj/P9bzrtNfUpZ0U1/+Rbr7x8+dSW+gBZ04MSVmBpAUw1gl0aJo4yBxKKLCFwfaj0sx9CoqwVN64nLWH8N8l/JyAlqvV1He0zf54c7wgrKf92a3Hfl3+w/qTwSTkUkCLoXsNQynsOq5JSu7pzLnuPUenr+1O2a9bpNgxkGtsxUqhCpXtIocDGE2pgWga+FyH2PTSmJAT53Sj1P9mbk6unbH74nme9jxa++Jqv91aV9zV2rYAda9CTfrJIEZnYQJG4MhE7DvelGLGLYmHftlKxcL6Rip4wU7nm1mkzMVT0ECsZyAoFgAEskrqvDMCq9MHu2ZTf+/jdDc+1YufMucxwptTfXQ6182fMW4CRQhFGuh5VnzLDFmeaKWlGgIn+MOeeAjqF5PrFvSdUAMWzjwELVTEjqgIozM/PplJw7RIHgPUZBVvXPYRMXPlc/9rb/+lQ76Z551+7Uc61LQysOq6exRAgRfSkEGVHRizLrM4nRz78cj92rn8U85YsRkQ0rmwLK2TKZooDb+qxkBVRCaLPhpHGLCQamB/YSKdNFrfhYJb22CCGqRIACKH4RWxd/xc06Lht79o7/lc0YQJKNcmApy279ApXtn45pXMOXEmHlmlEyQkB1eRqmKURfZxiCeGfJdQcJVDHPCUEKUtPUX6cCM8QFYjAFvcIxTJUOY3AIQtGF1pURXFwJwZ7tnRj5wNdE5lzAikVNNzU0DaX55lBSiJwQ3GNLhlwXZd9zGTacyMb29auQVtru9cydaoOigEdjxNlVcflhC6Bk6rrMY2xpk7JsQVLR1Alg1gPAWKqRsQqVKIiRzbC6giG920nk8WPDa373Q0TOf/ae9pPe9lH8lL2ho6FK1EJVUgyqfdpyToVhr7MhOEe1pi915RKX++WO29sP9j3UM9NVN9WbJlB/S46YkXnc6f5J3VSzw0gG8J/iaIqepL17doJt1pCV2c7VEODT/c7NTorJkoVH5l0E2zPhau4iOUQGol0xDFUAlS0tvk+IxkNiamdJJVOcy/5BaRVH5se/wsysv++4sYHvnmw8z/Rvz8uIGX22S+b01M0tkyfvxJeZMHMZFC1S/ACH1Y6JzIVEuB6xKWjDIDMqlYpk7h7PrKWgeLQPqToV76D0KkwgFHh3xO7ldV1YeOn1qz5juBNneDXvBWvbIZZ/56BkerHU/Utaq6plUFZrBkIaFwh6QmRdQIhaVr44oRrZpBCYlcE+LXsCAMHVqlJfjPanH706F7PBVL4/Mbtq7VqiaB+iQCwBlIE6Ni/OX1MtevpIOXpDfD7X8BjC1JI4UkRWSafLoTKD0yVZJxjGa5ThaFRWd9HGLjIpOmhFsGm6l5xEMN9PdADvz8lxz8bWH/Xu5/NZPN4LslPfOD070zrNPx93Y++7pWXndk8sysLU3cgRxXEgc0CNaS0EiUu8aK5UYVm1SPwZLiBwgGV4ykoOQo2bO7Dz39x/8i06Sv/0Na1/Ia3X/+dh471eFZdtUh3G6x3DPdtentGqy76myuWYma7BsnrR1anLGWAkLLBEYErj0MIKhDR85m4xPQKbA9qJkuNX/yzCJRqVUOifBHkJ5uMSZByJJWU5wNIEUaxIsO8f0/KMLTSnu1P/OHHs49kTc85++ple4qlR2cvPQsjNhUo00wjJfqFFJPeF609E5KsQ5eowjeI5myIXZseQYPp/58dD9723Wf7/vkvvubrPRX1fU2zVsCJyfeJJI/JMJWCkFC43csKDEmBEvqQfRv7enfDMFEKYjfbPm0myk4AqFnQX7FMXPsYuqkhJbmQR3bA6d2U7370zucAKavkKWc/eZ8nWee3TZ8L6AY/n0ndMo4tancbVb3TZOpdo14CIkFF/D52BRpVy0sAC1GlCCToOgqFAjt6h0HA3lbsN+RWkVZclHq3wwzyn9n6l1tWHco1mnfedZtQN3VBnKqHL1P/SEL3kjywzDSLe4l+A6oiN6R09O/bi9bmNu6FqHgSqEei4rsioSG5kKjXgihqESm3pTixI2sERsnvrMSglEAZza8s6dxzSgDIUiNkVBeP//kuNJvRHYOb/3TZRMYydfFLLiqE6r3T552KkAQS1BQ88v1RDPZAI2BnyRL3SQgtAJHxZ8ZXRBoopEnI7j9ivBxTkKIjUerpXHWMFF20TmlD4FcQuEXoqCLfvx2oDrx730O/PmgvZs3MsaFtNjxaW4ksDT3XFfJTlXQ4dgWZnAU/qPI8OZUK6tP1XO0JiWZNfUGqzuesmxYH35JMjevJeNi7iAAKeVQlPrjUN0kiRGaWx+aVi2jK6FC8EjasuQ8Zs/re/MYHvjWReab3zDjjlR8ZiTM3tC9YiZJHXyLAHVGmGDzQfNMeEpLfEjXOu9Cqvb1b7vjmQUEKNc7HuamlphkL4XDfji565mLAIsPZpHpE64V8mNKmwfLl5LWUzaXY5qLiOig7LlQzA8siwQ7qf1Ph0zOQQArvcYLCx2uBktqyAuoCoyS5bqiIQ4fFCwzZgxJU8dTjD6LVit/Wt+FP/2+i83Qi3ndcQErXGa98VG6YuyzdOhdDBVdkcCMbKVND1S5D0Qkfq+ziW/MicWwflmUJ7qxCPDtqfvT5hiROIt1sXqUAt7gPkV0IM5b8/h3TpH8/nOavYzHxp556XbqScm50QulqNVVnGjlRpqXNxg8VdrMnmWCVlBkS5/ea+o+oQNT+7N+wMhbw18DN0WmcH5uDMTpXLbgb2+CE2lcNRFGYN+Zc/0yz+PRemVqlZj+/lHG0sGczgzwWYIU2dQLKhmXB8yhDYkBVDLgU4Moab6JB6MHQqHweoVgahGHK7LcSx/R+CVG1imJ/H5zSUN5Qoi9oUXmg+/G7T7iz9Nc+f2Xbk1vW3KwpI0tOXz697oylMzC1SYMmVSCHZZDznETNdVoMP5Dgh6RI1wrbS6M/L+H2ux7BwHD8SGvngo8X3HjjqlW/6jkW98n4Y77jLWdf3py1Tyn2rn3b0sUNM5cuaMDcrgxiZwhK4MAguW/HQWC7sDIp0fwuB0R85qdy6EXM8SVpvdh1IRlkMJPQOxhFH3Bf8ZePM1o81gM8GY9/5JWU3i//YP1BH9THY+jPVkk51iCFxtZ55qvvqOrZlzVNWwg3UmEZOVTKZTZ2JOoIgRRKgrBculPA1GYDfbvWw3Tz/7XrgZ/83bPNz9wLX//1fbb+vobZy+DGhuhJCX0OBklWPZ0yURgcRmMmx1QPakLv2bsLXlDCshVLUahUIakWJJUoQjFUltAHXNdGWvGglLsxvP3x/NCm+54RpBClrZLP3Z1p6jpfTtejHFCES309AQmmwVBNRh38DEvk+CmY8wMBoIQ5KlG9BKVb9E2IvkwKvuzAZcBEQSBl3Ak/mIYOp1xCU8ZCWB5AdXAXVHfw8ztW3/bJia6jmedcvU7KdixBtlGAFCQghdUoqZIiMmtxVGXWRrVUhKmZUJU0/ECGF2twKWtOfUVwgdjhz8VETQ90qFKO9xrbLcPKko3ACDRNgZVJo1SqkKybkMAOfepORU6PkVVdPHr/nWg24s/2b/jDpw82lmnnXX2Lp6RfY9VPRaahFRUnYqBJstqqmWbAJFGVgoR5CBxQRa3W3M+i6SSTLpQcCRASOGGGRuAhJuoUeQWZGeTLFZimzucpRRWYqGLbuofQbsRLdq997qb/Gedde01RyvxIgBQNPst3y1CFTyrkUOJ+nopdRCprsZdQpewiYzUyCLEsotxVEJBRLlNzZY75UtkcMxzoGSxoVwJQ1pK6lAAglRhH8oWyaiRD9j3ktAhOvhv20NaNmYK/fOvW20VzzEFeXSte/tGRKP1F6kmpRBSTEdFb9E3xU4IqPDSnZHFAd1/gQa509+y488aOgx2bQIqbnlKaMmMRgxQCmTQmSlgEtg1NUaGZJryAQD0BYgU6cc+pOqICw8ODaGhpZtPqMrUQqCY8l645JVR1joVZ6ZOYSGSmTJwkSfg5QTNJsBNV20VDfY7ZICTBr0sBSgM7oXl9T+z40+JlE1EaPNg4j9XvjwtImX/RG9Z46enLI6sdilmPcqWCtCUjcImKIoZGF0jWdaac0ISmsznkiyUu+VE2hoFKYs5n6jpTwqiqklEDpoMN93WT8d1uHf6/qbH77a0P3V48VpN2KMede94rZuWLzlsrLt6tWvW5hildvOFQRsv1hW8J92kkDvUiGBcqIqNV4dHgirs6kq9PZHvHGcUdynmNvfdAIPFcIEVkJIXnSuKNQk2Tia+EyFaPo4HVSiyjX1ZzPRGVI6a5HWBEeHxBCtFBJX44aipl4EnNKoBOD/VEgpA2E8qQ0cNmVCFFjthwk6osJslbkoQvQgz27oSb74OOYLUclz/bt/n+Ey6j/bnPXX0h3IEVgb3nzfUZd8nyJZ1YekoXcmkFnlviBy9RQPoGXezYXcFtd6zpHSxo5Y7py7/6uS/d+e3DW1OH9ql3v/mUU4LK4HctrXTKilNazXOXdyBrDMOSCoi9IW6CN8ktj0TISHKZrhVRGyIXsSr6u2gM3JtLOSVyD9cthNUSJ0CEcaIwUN3vxTLd40x8Du20Xxjv/qsGKYPQS3u3r/3DT46okkILYda5V6wcdOJHpsw+Fb4kAl3KDpMAK2XmiZYiKRYCP1HUC0aQNTz0blrj5x/7BW0+z6hnOPfCa77W52jXN85Zzk23FDLHJMhCFBcZ8KjiQJlXlyyGCbhE/GzUdBJMJTU/jXn+kmRBImUhWWeAYpga9LjKIKXcvaHQs/au+gMXdOfZV1lBGN7jK+mzW6fNQzlUAT0lqpKhx2MjWpNMnNnEU4iy4Xw/kqoeeygJGhIF0RpRv+i+ZZ6UyA9ESgg38qARBZx6OXSLM8saZa59UkRzSZkIfbs2wohKn+9e/csJAZXZ5127Vq7vODWwcvAVC4gEOKOqeMzcDWrMJsVDG5aucV8iWwIEFCiTMbApKhAyvcdBLDlcfaDklUQUN5/4vyqgCpVEejbQ+ZMnFyW+ZN1krx4KvGmuYr8MS/JgxiV4w72O7BTO2frgrx57tk2k/dRL59tabnPrrIWAUYd8yYakGRygEh2NQmUKoKmfhM6YACtdcVbUon2OAQsNmK4B0e+ISpTIBdCwuCohMw09VikZR8CNevjIV81GVOiHN7zjl3se/g3R0571RSClIGd+1Dh1NlyFBHQFYCUdATKaphXL3lKKj1iNYQce92z5rs5BdhTbQpSAqoN+IDzNpOSZrNFeLipeNXqeiI4EA4VGSsrSlUoFLXVtqIwUkFUlZBQHO596AClp5OqeR++ZkA8PVVKGA+uGtvkr+T6LZPKaIyGn5PxZ5Yv6pUmCmGibLtTy3u7td3/roLS45vlXZOP6bLFl5mLYkQ6fKZsEUiSoFNuRh5tPkuIKGwoTFYxpblIAz67CtDSuTpYqFVhWFo7rwTAsRL4EJdIYDLIQAoEUAtLUD5fgK7oeciJR7HkkS0xXnkQIaJVXUerbALvU8/sBp+dSbNxIGb2T7nVcQMrci675g5eaeYGc6wS1+HlhBIPAhVMVi5JNBkV2ZXwgwRNd27sThC5M/sSLsgJq6MFSYy51u+U8N9qrsd2vS94PDTle/fjvb/7RyTLrU0695Dvp+pYpgyPuq5paOlDX2AZfUuH4MWRN43mJJA2KSSAsEBK9VM6lzSYO4bsE7iy4TpnLd0wBC8fcrI9snPsHcDUpYdHoL+T/TFVm6cJc2kS1lEfGSqFiu8hk6zGcL8NMZ+CwiRqVNCk7T9dUlP1ZgpmyPKHPJdP/n733gLPjLM/Fn+kzp27XarVqq2bLTZYs23KVCwZ3ijsdgoGEmwChJbm+EJM/HXJvAiGhJRTbgDEY29gYXGRjW25qliXLklZltb2dfqbP/HnfOWd3Je9KuyvJFuDDj58snTIz38x88z3v+xRNVXhSEjksL6rC8QR0wBU5UQflwI7MdI99JLOish+jeS2VQL/qD9PENJJIMzpWIdn6BgEnmGuCh8AuoJTrh1XIIHQK6wxF+k7H+t98Z7r7dyS/96m/Xf2hwOl9Z10qmBF6w43plJEIAlHo6svmqCGUrJu9Rq09/gOf+9zR91P/2MdWGf5Qz/dm1/qe4PS+bcUpc+Irls2Fb/XCKw0gpUrcUidQXKVC8jln84nKdcJOK1ThpPJsZL3JLl4MfGkyrgaKVeyGq1bEfK4r1RFGyofjjnckz9Br8FuHCVL+/a5szzdu33pMd1KihQWJh4lqq/JiU/fyUEq90EuduzY+9ovDBil05prOuPS3Us3cN8bqZsOrVGNpARERbVSEoVLJsfIgSBZU5OEN7C0kuvMNE2UYLDz7um8MuMbHCKRYnsxOUpy5RXx5oh9JDhdQhDByeKpSYvzQirolyTRKZQeyZMAm7ruk8eKUNFyBNQjD6UNm94Zc/4uPvgKktJ35li/1l/xPz1p4AiSjFjkrgKjH2fglcCzohgrbjCg5/IComKzQHcqV7gqlihepfqRPoe4KgTe2d+XwXRuaFukWuLosq8zRDwKR/z30bQgBPeNdbHnyd5gzr+a0jifuXneoO2XBOW/fLKRnnRgmauFQJ8UnXQo9Z6qalEgrQ85IFLxZKOSQSsS5k06dkJiR5uIoAyyJuhJkLCJweLKZLyEVq4PvU4iwB5VcFC2bx4OOtWxZHA5rez68IODflwkQWXmkFA+D+9qhBsWdXWvvmjCfZ+6qax72Y00XGo2z2S+Mrl1aI1cp1uzWSItNCWwlnI7HYJk5KHJYsaH1o/gDchpLpGGWo3NPAIGOT9djkbMof56OkXQSlKvlIElGAnYG2X3bcwk3f3n7xolNYriTIiUZpFgkBK9Q9xW6NIlK64E1EaZfRChHgc2ioMBzNL5eKQSXxpeuVUNXuYNQLFHxWuTrww0cBq4ly4x0K44DzYjx2oK1T4gAruhpkH0ZCl1fXgmh1YNc/7auvvX3th7qWqH356244jPZ0PjijEXLGUiQe5pH6xcG3FEwdKQZiWhVoefAH27fte+x7xxy7iCQgnQyXzf3OJghGSlRTYLuD4KaFXdXUWWY4fgEKiIqpOvSvSHAd8kUxuNOXaTRqe6PBHgSVFXnoimNs0ddMtKmaFSMsLm4z/dh5ZlI362aD1G4ZlLNY/3TD2Nuc/2/7H3qnlsmM1av9mdeFZBy8pve/VRJnrnK15tQ9ituQn4JGt3cXgVyUOuSLmC+zGlRS3UBei+qClQr9LT4jRaolUmQhUwi6LQTUCHQAqcMp5yBUxoi0fD2cm7wvd0vPn7MJG+2nX7VafmS/z+HVwsAACAASURBVC0tUX+aE0pi8+z5sLwQsVQNMkUTgaRwO7dA6V1k2UhJ89TKTBrcBqc+u67KMMs2ZAoQ2y8lfLqX0DgghZxkAiARi6NcKnCrMB1T0L1vD1W3c5oopltbWzGcyaO2sRlZClsi0ygtDo/cK1Qdjuvzw4a+HzfUyGecqnCSGLnURCvPar7WK3b+aIOUKigmDQpPoJXMzcj9Jbq5q4AoagyNBmdyEZ4X0T630lUSVpII0yUrYAsSHOSHB6EIXkdhsHuzERP/T8+6R9ZP9wwdqe995fPXL7DtwZOofuX7YiCIMclTEk9+7nN3DB6pbUz0O5981ylXpJPeGUN929916glNc1ad0ISkWkQqTQ+AItzyMCgBmrRBdpG6VUSTqdhak+EEi94jXjtVjigjhs9ItaNYEclH24+sNqPg08qcQZM1gZkRkFIJdTzaB36s/v7hg5Tub9y+9ZCUh1fj8Ceiex0CpOzc+NgvDhrmONl9n3feFdfvywU/XXjiKgShAcvh6Tu6fkOikJD5CWn4qLLsQBaKcAb3Qsh3frv76d/89XjbWXjWtV8fdGMfZ5Dik8w2mqB4oSd4CDUPpl2GLOhMVyJOu2tTJwUwYhpM04woMyEJgVUYehyZTAaJmAbfGoJh92B4z8ZM35bH93P3Im2lWNfU66tJSU83wPJVDqKTaXFLFrB2CbJC2giVF78UREcW7uSURYsqOlJFiirinAcRBIgZCciajrJpwdCTyBcLEFWNF6NUzOLMCCpgajpsErrQYowsikMHyZgCM7MP3vDetd1rf37Woc5J2zlv3yyOBSmeEXVSKiCFzgWBljKJ0AUB6ZoEiqUsm6ZQpkfCSPC+kKNUgp67dhEhBcL6PhKxBMr5Ei+aKWGdsmBoYVjMF5BKJ6GoKoqWFelyJJnPCblRBZYJQ3SRUEO0v7QBtZp/fcfTd//8wGNZtepaY6+PR5SGuWfKqSY4UBmYMk2OV5wS59AwfS6woVKHRgF6OnZCFpyOwCmHvmdJqqqKgqxbdiDMSde0yHKsBoVSgFRtE0qUsUGLWepwEF1MNnisWRckCRDtPAq9uxBzs9/Yte5Xfz/ReM897+03FYTUbUz3IiZCpdgoUWAqARVE4vNQZgNnBk6qYkAINH62ek4JokT/Rra8LjzHhq5JXJgizRXhWy8MYMQTGMzlEE/WsvGD7YeIxUm7Qdb5CkJHh+grUAIZuuBBCYZRzrQPBObek3Y/83DfIa+XFZd/ejiMfal54XKUw/FBCjl7MQOEVqa+jWB49+6ONd85pH15BFJS+QayIA4N+JT9UnmmiewaR88oAtEE8ioUPSryehYoh04h9y7qcpGZmWPxejAWT6JEjniiyMwjzUhEMRIEFP2QO5i07vIoZLYSos1rmxF6M5WHbSjIQQkL6NuzwxHKhfqBrWuKhxqrV/v9VwWkzDv98heDeOsJqZlLYHoaQlVj4Ty1IwVC8DyJ+1HbktAlOxUQj9WP0oK5nxIFCRLPjiabirQ8stujRFOypQNgEB9ScJkCRpZ3QBmZ/k5oov3d7nWP3PxqD/DBtrf4jCsus0Tl3LITXC+qsfmJdAMS9c0o2AEHGil6ktvzxbLJF5zjWMyJ1FWN6VaMtiucyeke16geppLITq3CSnI8z4eUWGuTfoiqFRbcch59+9pRE1Ou8R3rODHwP6vpupKqa4ISSzMvlSZVO6SQShl+SB0VChwzUCrmEdeoYuNyZYC6aBQ4xS4kI+Dg4EdyYKflQJvjqY5DtaoQeeXQ9Vel2lUWwkTVqFQFeawYtERdFgbTNJESv5darXJlMc0CRnoAgEEL2ReHZhF7t2/16w35Zy11qVs2P/HLY8ZGe6pjNp3P3/Le5TeHVteH3WLfsovPXYDTV7QBdg90YRiq5gGuC9uy2AVGZhU8oV3yyK+IbpmewXVk7qREJQoSjFZ1JmO0JSNUSQI0+7vkjXZbKiGPAm3n9U5KRe/KD0q+77kLRS0rGncKhqPMJ+I6O/CpJBTUo7s4F/9+V/ZPHKR0tG987JcLp3NNH/idtnMuWywkZj4UxmbMDiUK8pXYejUyPolc5oiUFZKFqehBFEw4Q50Qiz2/7XnyF+OKqReedc3XBj3j7xsWLIPpS2xtTGV1FmYLIRzJ4z9FQYdEv88BdFTwc+F5NjSJ7EoV1o8QjYpE3THd4EwGcvkRS/tgDe4a2vncg/vlpMw7661f8tSaTze0tLFDZdkhxyiFC09MfWV7ZRWuSPSTSHeRJv2GnYPoFUnJjI5dO9DQWLvRcpzvx+NxwXL9r/uCqlBobDxdh1iiFvmyxwJ8hRbdRPs2LcSpC0H6FDIDIE0LAYDsEJprNJR6todKqeuNO565//cHO2eTASns+kcWyIkEhjP9PN+kqJpPz9VCjheFhdwgTCuPXH4IiiLCYnpdHKqgYEbLbHhqjMXJMaKVuRShILGWQtbkaFxUoqaSpkLkcwHKnAot7rgX+ndv6H3+zuUHHsecU859R79l/Hjxaecj7+nwRFrAR+5N0XOSijXUNfN5rNO6gOGevRC8/DfTuv35F373q/6xv7ngzDe9J9TrPhJqdSu05Ey2wbU8CYlEEoFbZGcwWoeRUNz3KhQy34ST6YFb6P505/M/n9DSt/W8t99UHgNSOB+non2hTookqNyREmkwRVrPcTuIImWgcK6HA6uURXY4w4HeFKxMzJHAc9DQ0MDXWLq+kTsMEjE3KPdK1VG0XH5WCEGBu1tkpS/BgBTIkKm7FRRgZjoQ2j3/b8/auz56qPu7bcXln86E+peok1IOCHirvLai8a4aHEXObXQHU9KkDS+za3fHmu8eEqQsWXJVcjiVytfPjUAK5aREa4qATWyIjieElJun8nqJsobI6pocOWO6ADmwERPILKaMocFeLkIMZbLQyKEvsJGsSfO9BDWBUIpBEHXWLRHA0xgQjRoZjbhcEjWUjsMpolYXMLDvZcDMfKX3+Qc+faixerXff3VAyooLzugrKE8vPvlsFFwFvqxBjhtRO5ROOVvuRrCDRPGRECzi/1VTDEaBSTTpR50VCT4H1IkQ/IDFYGpALWNApQuY+KdeCZJgYu/2zUiq4re7nh2/YvVqD/zY7a1YsULJx+a8P1t2PlZysHjmnIXQk/UwfRGuTyMhQ6MHi+2yRocqU1bZhEyUqcM8g9WQyBH74MqqvwpUqLoik/2dYzGtLi4F2LTmdzAS2jnmyw88Wbvi4nSNFP98tmTd6ItKQ1PLfAhGEoFkQKT8DaFiJ2jEUSwSTY2cs8inPWqiEF97ok5QVWA5dqyOBkjhQx5ZqFZA8ci4Rsvh6DavVOHpv1nPEEAVKQcgqkqxLWg1uJOrdnSFkkrC5w4ftdGzXR2Q3bLX37G7XBNT/qkhHv/BunX3ll/L6+9obftj7115flzOLTaQ//i8Gfpxx7fVoK3ZQDohwC/2QRJIwJ/hELSAqsOyAfJ3Jo0PLbCUmMr0wGiVR6CiEgBarf5XF9ERuoxeYwBK9ZxGQCXKFxoRylc6KZXYuaM1BMf+7/7Fd1L2tW987K4jAlLoZB932QfWFLz4+UqikYs2tlsJTq8UbaiDFzWPqWbqwhnuhWL139352A/fMt7FsmjVNV/t99RPNC46BSbRWagAwsCdUt1FuKIf2baSNtClgh2gktFHYPHiL50wYJtlSIGEBNnpkiuX70NVJchhEebgLvTv25Id3LVpRDi/8IzVrWFywcZQr63XjBRsnxaeGlNguLNB4mGJtGwayo7M/HjBK7MzlJPvg+zmbbfY/yPZLf1LyRWHqoGVM866pEkW4zVFN3yw6LjzmlsXQY43sl6G8iKItkLaECpSOI4NRaOOBGkY4hHVxs5DKHbDHXj57s71D447XtUxbDvnxs1ievYo3euATgqfh0qHiwCREVM5/yKwiuCAhHwG2f59REvf4gf2PybT2vqh/j5RVDQ/lpBC+PqtPpS395u+vuSklcgXbQ7FJWodgyw2ZNGZ7UCdA6tsQ5eViJZVysJ3yujt2IIZpaJ+oLi77bQLb+wpa7fPOXEVTCEBj90maV1UsfWnBShpfhDAEB1k+/dCckq7O//wPxMvmFevlhcLc4dEozml185kwOt6AVQSnhMFW5QY+FLHi6ndRENy8hju3p7zhrpP7t71ZMd412cVpLAmhb7Pgn2ahqmARA94ckAjpyzAI3cpsokPPWhk3VzOY8/W51BTm7xLh/Rh3y5Joe+KdXU1wrBlh2k5JkFTf+CL6sVaogaCnoKvxNgaWkukuQDluRnuxAWBBlEwAJ9E+2TJa8HJdUM0ex/Y9eRPLj+U82YbCecrdK+JQUqkCab1aQRS9kwZpFihwUyZKkghZz7fpVUwGfUoJPFirQ0ZIAihBc/KoVaXMNTZDtmz4ZjFtbomv9MXQ8cslQRB9oKYoRglR/rvUEqcnWyYg3hNE2f1MRiqklVoPV3RqtC48bQvBGz+o3oOCr27odrZjR1rf/FHEf2x9TrMJe7kD+aUi2562BaTF8br52DY9uFQi5jcJZSKF3UlXomRKwuqo/An4oFGvs8jK5BoYc4VbZFtfamnTp0UqiJRi5bhi0wiMToRDiWGw5BcbNv4FFqS2v/d9cy9H5v8nr+6n5xxygXvk9X412Lpxtpc2UVdYwvUBPGKfYhUtfHAehU9FrX3KKn0cF4HgpRqJyECKRHdS5FpfH3ALrH4b+/LLyKwsqutnY8+Vt32rOMuqpcN6WpBi7/JE9RrA0lHfXMrTDeApMW5RRtP1nCLkmZB4pnmiyXIepXOM72jONxOCm11NCByNIjyFXtToaVF/x7paOgmpwdb1dIyAilR348qIkRTZDEo8WsBxImuVM6D3OQp06Brbzs0JdinScJP9JLwuYl46dMbmdfuW/9484qZgd39I8fsWXn6Kcn0aSe3oKVGRGhl+RqSyFqSKBDJ+IhrDgtv2b2FulCVjgnnCNGyix4OkUCV1fPMy43mAIRxBjDRq9JVIVAy4ua1vyJ5xB2P7WGrbnWv3Vi95ls+XJDyi2zXN+7YOine99E+1qnSveRSL4zyvvaNa44cSGlb/Y4NntKwLNEwF1nLhaxGNNJozoh0U1VtFYEUd3gQujv08z2P/Of1441PFaTULzoFViAySOFJhvIWaI6mOYaeeQJ110nQTS4/LuJawMGIdjmH/GA/ahJJ9Hf1IGYQILBgWUXoSgCvPOAYovuZPdvX/2t1+4tXX/c3Xbnwm/OOPxUWmbuElMxO1C7izEdzpEzgiOI65ATsUhFpQ0Khfy/sfOeg7pTP6Nj8mwk7xU1nXDQjode+L+/gC7HGeUjUzUK+QBlpRiWnibI8omwNSY3BovyMQOIij+pm0bn1STTpVuP2dWsmpKdOBqTQcZD4P8qGIiqXA0P0UOjtgOGV271S/+fbN/72hxNdt8ed+aZ5RVl/d84SPtc0awG0WC2gxDGcK0HVNbhBpL8J3YDNWEIK9XTJOTJEXV0cfR0vw83s/Frvut98cuw2Fpx60Q05teGOxrZlKAQ6563tX7wV4bHjKU2fJQhOHqJT/qvdD/+/Ca2s6fdrF61+UdBqT1ASDdAT9dzx0WU6j+SSKLHtL2e3UdAjU4ws7N6+GU3pxOLOlx7fMd44tJ53w01loea2uubFrPfiDJyRkGmaqhW2OrbYnEaALrvw6TlQLCK0BgeKmfZPDr3w5IRjTNtceOYVVw4X/Hua5x8HPd2EnEMpvAkUyyXoRjT3O37FNjgQ2TUrTjbYdgbb1q9BY8w7oXfLw1sPNv8QSBkO41+csWgZ072os8RW0pVOCoEH7lBW2BOCe7ggJdobmZ5DHv02/Y+K0lGRVCTnAViIyx66d2xBIrB+rgTWd7ZvuO/hiY6j7bQrLrMC/YO2oF/V0LoQopbkLigVM2h4uNBfNZCpFGUdO4Aa+phXH0P39nVQy4MXb3/utxNu42jP4eP9/qsGUk4489Irh0v+Pa2LT4Vn1GDvcBENLa0ol8ujgT286KgIqCt/0qmrvsamm/MaZYybVNQJiMRNkbNB5JDAoj7fQk1MhJfthZ3dl7H69yzv3fb0ntdiwCe7zaVLVyfc2tpvBlLsurIHo2nWfLZFDGUdFrk6aMSTdSt+9JP91f0/F9EQIgHeyM1X8VunB2pkXBC5W0m+x97acdHF9k3PIqF6Fwy++NCa8bY8++TVJ6rx9Jd6BrKXN7bMYS/zZP0MlN2QObzUMCXqALXCPeqAVfVF0ziMIwFSxtvswfNbKhV9giPEt+WuX3TdsrEDTTw0pXHFNHKlIy9+s5jD7JkzYBazAAkAKezNdzA80I3ALWcMNfh84GaHO56e+ME4jSF6Vb5y880rlLhZ+PL8lng41LP53Recu6i+bbaGGqMMVcgDbg6BbUKnqq+gAnYV0EWVI0WlcLUQvuNGoZIcqOlVxJUVcML6EgLlbARfuXaNyp9UkKgAmYNcFCP0r8okfaC73KsyWMfSRv7CQYpW7m5/Yc3Pj1gnZelF79tSCpJL5XQLRCMBMyTaUhSwFq0SiJQcVUaIIuVkhxALsj9s/9033zPeZbGAOimu9omGJctQHgEp1CkhGgfh9EoocEBWpPTvVB0lq/4CFwWI6mzIwoO6JNyStNMb1yW3h0v7G0XD2BXmck1iOt0frFu3br9K15xV1/xcrJt/baCloaikQWH1HRes2BdLltlFyKNFLulBycq9MAzfHCqG9sBJe56+e1LP1tlnXHWDq9fckaYgwDCJkhWyxpJdFCWLQxKJX69rCXiuBM8yUaeH8LJ7EWS2/c2u5x7+jwkXbOfe9IKYajkJiTq4ggE/INqVCHGMcJ6+S4wEQ5Mj3UtcRqFnL6zhrj3p0D5954YHBiZzqzYvf+N7Q73+BzUz5kPUapF3AigxnfUXlECfyWSRUNNMS6JsE+ooqAqQH9yNRs1+cusD3z1n7HbmL1/9jm4r9uO25Rcg79HCn6hdHhu0ENUosv6Pzj/lyRiyj86dL6HOEN7aufZHv5pwTE65aLEdyl814mmV8m7j8bgs+C63qAVJFiRBEFnzRxZ0gesLguNk+rsLmu29Z8+ejcSdf8WLQEpRrLmtsSkCKZzNwiCFLI5pPWbAtInarUKhQEEnixo9RGbfjk57cM+FAxOAnwM3tOist17uiPp9sYbZcCUdUFMcikidNy5h0TpPps6BwB2nuCJBpE7Q3q3wi70nDm99cMvBzuWocH4UpJC7FxeyKnl2xIzg/BfqEk0ZpCTz9SScJxOESpZXdX8oU0kjuMyhnKRXI5q9AwRFZHp3odi770fWzoffPZlrkT7TcspVP5NSzdclGlrhSDG4YtR1jZYoVMCLYjxonUIJK4YkQbaG0fHiM5hbI9y8/en7vjvZbb0an3vVQAodzJLlb7zO1mp+ptS3QmmYhaGCiThVGnjyroYVytGA8jpk1PUpWi4z4zFCmuxZTfWpiq0hvVdx/6E2V+RzTS1NIKZK8M0c4pJFnFaI5b7PdKx78MuvxgAf7jYWnHbJiZ6ofjBT8t8txmuTja3zue1ZdjymypEbyXSF85MBKeylTpONa3JrOCX7WP/kQ5iR0i/onQCkVI958YqLzyl7aKqZMfs/s6bfSJzJmubZnBWTLZoswqSHULW6TdSokRu3IsAbqZofMJBHCpyM0McOsEIeWbyO0MAq112kpue94RRl4gvzAsRny0WCL1XLxOh9cm9zoMUNXlDk88PQYzoC32VhaWA5SBsai+63b9mAmEQVvfIWNbA/JNnlnn0vPtV+uNfQ0fz+P33o3NObYvY5HXvW/e0ZK+fMnTdLQVurBg0FqKIJKfC40mpoMRbxxuJxruBFHROBgSrRNIm1SZxv6k8Hrs0c7kh1XC1cRHbB9AAMxp78yM2AD5FNNyrW2NE5qdK7xk5zkbXjKL3v9ZyU6MEVXSVT1qT8SXdS+qGUu9tfXPPTIwZSjjvvPVtCo3mpnJqJIjX2lQABUTe4kEHdu2i+IK2lFNqw8/1ICvnvbb//2x8Y7z5dsOq6r/Z6xicaFlc1KTTxUEemwjUXTF7UE2gh2ohKzmWyi3KmE32dL6M2Ln++65n7Jp3YPuPkS+IWlOKsE85C3ol48kyVJOcnzuJQINIDgZ7BvgnNyaMhLmPDs0+hJiF+uW/DA5+Zynwzc+WVm22l9sTmuaeiaEnwqKij0BxqIggtuL6HmFED11XY7jgm+rAyeyBanTv3Pv7zCQ0PFpxz0wtC+gCQwkcSad2qRhsUIkkdm0yuG3HNx8DeF8spNzO3+yBdmvGOb+5p134y52tfaZx7PEI9CVsM4QQ+7z/NfQoiEwOytCXDJUHyoYUF9GxZazeq5Uvbn3n40ervti2/6IqsVHdv/YLlKAtxBiRMga+E9fGiXKR1U4iYFECBDTM3hMHuXUiq4drQK30wDie3a91D41K0pnJ+DvXZuefdcFNuBKSQbbMf6SlEwr0iLFdEKtWActlC6JTRkAjQ+dJ6Cuj8Rf+G+6491O+Pfb/lzGsfCRN1F9Q1z0HWDBGIWgTWya6aCn6KzMCQ0kXJmpnogT07NnizE8LSXc/cNW4nqPr781ZewTkpTZVOCutDvDHuXvy82h+kuNk9u/c9emhNCuWkID6rMApSIuE8rQ/IHIDYQkogjYAUyi7zgzKs8hDKQ/sezq/9xcVTGSf6bPMZb31KjDWtMhrmwBYN7sZxwZnYSQS0Qpe1TZ4Sg09RHkERYa4LST/7yY2P3P61qW7vaH7+VQUpdCBzl7/pLTlX+qXeNAuxVCM0sqtlfmjkfEIWvFQ5IMYup5mz/zo9RCORMtE+Ir4jcdVp0qelrcQtVD7poVfh9WkIaUIVVRY2K+SA4RUhmj3o2bXBLmz7A/GM/mRebSsuTmcC7V8yRfMD6cYWzUjVobFpJiwziDoTJFIXoi5FtTNBY3boxfxoV4C7B2Ni7kc6KSyEI+GeBc0tYPdL61Cvhxd0bhy/kzLuJL7yqr83A+nmnBUsrp0xC+naJohGHAWHJrVKVWjEtpKOIVp2VsOU+K8j1W+GCCPgLFqnVkTrVSeoSZzZKkCpuniNfqU6JlWZdnV7ET1oLEjxGYlQv4/EkZEtdjSERCFg32Wmf5FnvkuwUhERSkQxAC/W44rBFULyp6eJg4CgW8qgNNSH7EAP6mPa9xXZvGXvuj/0TOKQXrWP/NNHV799uHPLh2LOwFkXn71EPG3FXAReH+JaHoE7iLgKuFaRffLhE5XAiGw0o+hgNhqgDAHfpcovFROI0uFCI7cB4pFQ2VaiLIDI6z9qtkcTe7UbEqXGR+1xBif0dx7/CkA5GEgZWZi/DlL+XEDKzOVX/Miqmf/O+Iy2KNGZQS4Vsca3IBbLvaBOyouPHsFOygXv3VxG8kS9YR7sUIErReYNI56AFS1UZGfqwi30ISkWv//yvf/xV+PdvPNXXffVfjf2iYYlp7KOgCBDSFTnkFLU6R4yOYeD+OyUfSB6LtNcrOxelIf3fXZ4y2O3TmVSWLr62oSlpAphohVCrB62G7AlqkzOT9QzDiV4RHQHmE6mOoMIS4Po3v1SofTyY6mpbIs+O2/56jP3DDhrTzzrzSgLCZhe5f4Oi9D0KMvDtGiBGNkDwzXhFnqQFjPPv3z/f66caHv7gxQSGNPjPhrzyCQluu/peWnZBaSTQGFoN5yh3d/MPvvg/5rqccw/9bK5ZTH1fKJlUUOgpeBQ9gizECLbZXoAkEUsHQ/N+8RordED7H3hcTQb9nW71/72zrHbnL/6nY87euO5cs0s1qREafFRECZLPYgcxFMp6SMc6FR9D0z0de7igqwUOKVETPo+HDOuiF5u77rHJnTomuqxjv38vPNvvDGP9O11zQsrdC+iiVdzqSiOII5iyUIiloRgF5FAEcX+XTAHd799cMujU4qHmHnm5ceXg8TWxrlL4KtJmI4ARYxFNh8071NEQuDwsyOhKFC8EsoDez0313n8wPp7dh7sOAmkDAXxLzZPAFJ8psFF9K8ocd7EVEBKmJhVIAtiCmT1qYheyZPzxahYR+GXYAE96akpbDWDcqYbsPsuHV57/2+neo5mnXrJNY5Wd2cthcsK5LZK7mFRGZj2n8wF6DpyaH0ceEhKHiQzg0zHi+jdcHeUG3GMvF51kELHveT0S+ariZov2YFw3WDJQWPLfOixNEybqqQxyFoC+ZLHNry0sGE6iCLBtkocUiWJ5KhkMXddCCNNA699RkJsBE5zp6lU4AWwB1XwIbk5JCUTPbtfKPc/f1/yWDoRk70e5q1c3RxKiZbhTO4/6+ubVkqijoaZ81CWdGSsEBJxTTnTKcokYTFgELAokQSCuhZjTr/v2JCpfF0VUVUWgLy8HiNMZoMCdqsSuHIWh4Udm55CjeJeMPjimnHpXgc7ltkrLlygKolPiIr23rwdaLVzT+BEYFGWYdNKnsRjATk8GcwJ9Qn100RP4jKyRqRz7DpQFbKvJtGoWgkPjkAKL1B5sTqabMwQ4wAHpwM7KKMhmZM9E6OfG1PMH6NvGX2/ykmvLq4riooId1U7OBUeL7eTqWJG13zgYaC7g0JLLV3yf6bB+bedT//yNbMw/trfvnmF4Oyal81v++xJy5tPaq4JsXxBE99XgWciDE2+NyWiZFE7mSbDSmIwPU7pGhptWFXmwGi9U3lVXUjG/FNVFF/54oHGCfvNpfuBcgIq1d8ZBZ2jn692D8a+N/Vz/yf/jcOke33zl7nur9+25ZiwIJ654oofWun570pUQAqFCTIiJm0A6cHG5KRofh4Sa1I62l949Mi4e9G1sOiC6zcHsRknBkoTQrWGA9pIsyaCrLKjYEOGLGQzTxkX2R6k/NyPt//22+8a71qae/Z1Xx10jE/MWLiMLYiphMdWsSJpFagp4ELTFFgOAXwBqlWC4efQte3JnKxps6qi9clepwvPuurXllJ7lTGjDWVa2FOnk12logUatcoR0gAAIABJREFUhw6HZIFLjpouYoqNru0bkJLMj3Q/8+tvTXY7Yz/XturqB8142yVKY+QkRov6mEITuM3GOXS8tMhyyHlKkRETLOR3r38pKdvn7/zDneNSsuafc+MmKT3r5DBZA0cwEFL2BdG9yFaKX8S0oG4tAQkXcamErWt/izrDXzX8wpNPT+c4Zqy86l+FeNNH6fpzQ4OBRJT/Fc3nVXBEQZIBEXxCC727n0G9Unrzvqfu/fXYbbYsv+wHvlb33hnzlqDki+z2KZDFNIV1eh4b0FDgpUdRJ9zNr1j7V2mEZp5z40LXgkB2+ILbWxjsM+bOaLzD9d17XbPk71z/0IPTOc6x35l3zo035oXU7bWt82Fzngt1HwhARVbxth+wkYCZK7AAXCkPoH/P5lz/pvtekctzqH2Ze8p5p/ab6vrWpaejLNdCNNLwHIvZNHRmqVzrMR04gB7K0AQX2d72UHOGFu176mcHZSREnRTji1ULYtKkjM1JGQtSuEjumfAzk++kBPGWQmPbCRwUSV0wWrtWbid2AKRQVkkUOdcktE2EZgaF/l2PDz9/5/mHGpeJ3p912ts2GI1ty8jGmnQ2ZI5ATmJkTEHFDJoeoxw8MvdR2Nyn2L8D3dLLCtasqdg7TnfrR+57rwlIqe7+yWe/aUlJVD/S1T/8kdbWBQjlGFK1LTwhlW2aUzTWMJC42qIwH12BY5cQ0A0JD7quw/NJWB9VsUeoQXQBsBAsWshqRPeyiixC0oM89r68wctsOuOPPKnPTRYtRqTcYwhd0hguPHX1NeWy82FPip+VaFmoB3oNwngtT2g00adSSbYPdhwPCnN9KUTJ57ZzbTLB3vaEraOAzMgKOHpRQGGVWlPhMlL71LdhwET7xrVIqs7q7OZR4fxUL8klp76hpQz/w3nf+JRWM0MVJAUzW+ehQMFjegK2zTnhANENCCCJMgPVYiEXVaTIKKGimRmz8h1Z9I+K4YGAbA9HXtHkWX2NahIOvBQO/PuBi9nRsZrqsY/9/EjXi/5xpFNUCb9ki0mHE9fN/DCUoEzWlQ8qovvsjid/+dlDOZYczn6N/e7n/np1wsz3/lQqd5+x8qRkw5krWxHIJMYNoFkFSH6UhcCHQEYXBEYoyZgWNlFQxJgB339c/+I1IUfqJE33d/6MQQpde1Q9nAikKKUeGCUSzh85kDLv/LdtCuMzThaNFgRyDfwgEvZKsNl+le4LKrxQvgiF21q5HiScobt2P/T9a8Y7hVWQMnPhMtiUUxLlbMMjIXuUmx5ZvKoK5NBDnehjcNcm1Cu5b2x+4u4pV8+PP+9t602l5lStcR7KQoxmIC6pygxSql1KAikkOaeKbB69uzahUbau2PvsPb+ZzmU4f/kbflSuWfJOqWEeIJMRBuCWc0jEjMjenRgCEoEU6urIMAIT2R3PokbI/a/dzz/wzfG2SSBFqJl1spAgkKIh4E4KGcDsD1K4CEZBjWYfrMH2p7VS/2Udm58gy8Gpv1avlpv81lJNy2LVDRLwSIDNDyKP81miZTSdMQJMBoO84d6NmBGzLn35wZ/sVy1vbV1l9MnyYNvxp8TkRD0KrggplmJNar5UZgo7FR01NRnpOtlkRGBnLuqusG6CtkuFypAoZzI8q4Tc0ACccgF9vd2Y39r8kODk+sWc9L4DHcYme/DzVr3jxrycuD3dOg8OCe+pa17p8tBveMyEdhGTFSQIQOR70bNzY2HwpYem3HUjnW7WSN2hNS+5Iky2IusEMEh7QvdBKLNax2dLeR9aoEAXXAz1tUPDwKLONXcevJNy+uWfzvijOSnjgRSmaHJtazogZVahsW0pR3CQ6UFkDoPIqEAmgx2y3xegEYBxLFiD3UCh+9zudXc+MdlzceDnWpdf9aYwNuOB2Iy5rMui7RLgp+2Ers0F7Chrh4rVcdbZ2LlOr+vhxFTWxtPdvUl/7zUFKdW9bF21ykjIDaeLUvyL/ZniqnTjLKTqZsIOZPYgL3sB9HgKRQqBiiVGXJ9LpRzUGE2WUZuMW6FEN6XLVlSigCgihHiU7usjITsIi/0o9O1BZyx3ULTYduqVN0qKkS6a5pdFTYlZvk3PvI6aRPwffctqEgLrl+3P/W7fpEf6KH5w6dJr1WI6/PtSqN3ky/qJ8VQ96hsbkCtQ4FQM7PcSUKK9AI00QJSQTrxiz45ulNcApIwMx4oVSiqnf2/GrDnzyo53npFsgBZPs0uKRXHA5AIXShFdiq6DWJxzSujBTJqOiP7HPKJI28RTVuQOFS2WR3NPotJ6JTujUnUfTWJ9bUDK/nqi6j5UTCDoSg58qPSgc0l07mOofx88u0BmEEVDEf9h99p7xn1IH6nL7ZM3t3zGNbs/ec0bTqubXSegwTAhBlkIks1JxzGyrqx671V1RFwviEALLxQrblzVP/mNCiCLfM9ef71mI/CXDFKKR97da+HF73xaSs86oxzEIWk1bCFPL4m6uwRSqNpLAllyzBI9OLleyIWuX/c8efubx7sGDgQp1Emm+4hACudvCAE7CKq6AVUCrN59SIRZ+Jnt79r5/O9/PNXr6sTVNzxnKTWnibWtsOQEW8SP5F5wcC3NohzVyItswemHaA7et+t3/3XlVLdV/fy81at1peasXlNvSNPznsLqzFwGyXiMnaeqIIWcjwikaF4J2R3PIY3MR/auf3Dc7s1kQAoVtxRFReDk4QzvgWD2/rhz7Z3jdrQmc2y0jimFreWG1uPhi7X8zCW6Oq9PSLBfoSiT45WAGI+fk98Fd7j9DX3P/fqhA7cx8+Q3vs305F80zV6EeMNsWKGGbNljcwFNUTilnYBvtQ5EhSIOZqTnIq+HfGgUIhmQVa/NAcp0rcR0HaqqYKi7A26uk+yji6IYfl2Xw75dTz/w7ckca/Uzs895x40loQJSBBKuR8Gc1SIh0bCIAaFQ4dPKI4UyOl5aVxra9vvEVLYzcq2cfc0/+InZX5Bq5yE0knDKxQlBigYHw/27oAXZxZ2P335wTcprBFKYoSIGcAMbEuXGUGaQ76Jn10vQ/OwVgxt/OS3gT+M1+9TLbiwI8dubFpwIV4hz2CbxDNkIgCy+KaRFoPUTdeI0hLYNwe63dyd2xHHnnftxHKZzro7Ud44JkDL2YOYtu+Bq2Uh9IW/5S6V4DRqJyuSFUON1KNsBd1ccT4DteKipS6PsZgFyM6EKLvu/0pJV5DAbWrSSxRsFB8bkAIpfhDPciUznzuHhbY/VjzeIbauuPslx5LuNeEObFypI19Ux35HApudZ8Owyhnu7kVZUJ6EKPw69wv/e+tz9vUfqhBzO76xevVreUqx5t2l5X6qpr29I1TexIxhVkkI1DZfTX0UYqgKrkENCV6I04NcSpIw54LbT3nDZH/V1n03UNSwT9JQqqAnoqQYMFy3UNszEYL4IkVreJLanhTDTAiK7anpgE2e6moMx4q6134BWLYZHAclr3UkZSVMf2c9o30ZTYulp43MoJC1CdE1AKTeERFzHzpdeQEIVeiWn+NV9mx7+xuFcO+N99+ufOvXTs2fnv7T8xBoSOqJRDwFzAKFdgEbW0YEAj6qbYmRwMQIK2VWvYhpeAYr0+wwYK4AlqjBGxhevv17DEXgdpBwxC+JFZ15+sa3V/16vmw1PTnOmAxVWmJZMpbXKPRE5AtKVT+5eXUQbuXfg2buumixI4awSStmmcgxPFAFLuAKrjEZdRLHz5W27n/je8dO5qk6+6Ka1ppQ+U0i1wiF7YdpWJZyPAFHEWIj0oxSaLJm90L2hX2+5/7vjgqzJ7sOcSz+at2MzkoKk85wS16nrT5RkHrmRToosK9BDE/n2dagTch/e8ex9/zneNuadfcNGoWbWKWKydsJOCoEUzyGzAQdupoNyL37et+neca2gJ3McbDqgxotN807aD6REelp7xDwh0gZQ+KaPoNwJxew5f8cjP3x8vG3MXnbpmwuW8KtE4xykGufApsRyKNBVcvcsIRCdyA2/Ov+yLjf6JfYjqsy5DBxEkYOgq46qhhQirfpwisMoZgcx2LcPLQ2p28Jc98fbX3hqv0DIiY4/Aikp7qS4AjE49gcpBNIIpHhkngIHcb+IjpeeK2V3PDItkHL8Re+6taQ03EIgJWP7iKlRKO/YTgoBN9WXMQJSjuFOShS8GsInsEBGMoEIHR7aX9yAlGJePbjhl/dM5tob7zMzl1/y9mIY/8nc405FOdBgBdTBIYBM3WWPQStZb4vUAfMUhJSFF2YLL997a/rVYmlM5tiOOZBS3eml5152tQ3xPVqi7uyugULjzDlL4AkGbJcSYuvhBRJKThnQqdJS7aREoISoQSzS9ULOTknHNXjlLLSghME9WxFH8T171j38Cm/u+cvfdHJZTKyLp1tkPd4A25e5E8HFMDKRkAKYuSyHGtYbcezZ/iKCoIhUXP5KNpe/dar838mcoOl+ZubJF363ZzDzV8vPvhiOWoO8p8GXEzBNBwkjhoDyKsbQoCZL94qFJnZuOny616GOa/7KK/63Jxnvt6HOS9Y1s+1gbVMLBnNFtl9msTrR1yyPH5w++39H1aNI+xF1UCJOMAGZSpelImoXg0pI48gYvDadlLG0tP3ZhNH+hX7AlUWrXISiRNafhi4jlydbSwGSVcDLm9ZiZq3xd50vPPpvhxrXyb7/9b9d8fH5rebXV61KQwm7IDt5dnYT7BI/BQMn5PRpqgsIUgRSqg/EiOY1OvbjdVJGzstkd+j1zx2dETh8kNLz9du2tBydnZvarx6oSTkU3Ys1KaV97S8coZyUeWddc8O+QeuOpSvOQzmUkbcc7nBwZ78y74xe9wGU0IY5tBdBdvf9fc/fS4Fzr3jNPfuarw468U8Q3YuE80S74n4MgRQSypN+jYoEsgQzn0UtuV/1t+/a++T/LJja6EWfXnbhTU+V5PSqUZBCgCQyBKG5J0o8j0xttNBBWNiFWJj79Zbf/uiwQMrS627J54JEktQbNLdTIY2StVmPSHOMqHIejCwp0GEi274OaSH34V2HCVIUWeaA4u72DVCdgZ93r/vVtEFKy4oVsTLmlJrmnQhPpi4amffQQ4g4Qm5kusKT+ihI8Ys98LMdqzvX/ngkc+zA89Z8wuprAjF5sxxrekPtzDYIYhwuObnpGnwtQNm2uJAqyZRYTo5aFLxBAdA6A2TOQ9ENpsyTuxgV9zhWgHpitG+ORRb4iCsh8v37UBzshOyWrhjc8dQhq/j7gRRSTFEob0WgTcdBhUPfd5HWdRayS6VBdG7fUM68/PuI1zfF16ILbrq1LNffEqZmI9ASzDRgPXJA5kF0X0SifcWTGKRkB/cgGfYvaj9G6V5UQOfnPhnnEPsjFBETAwYpNZp3dd/zP502SGk57cIb837s9ralp6MUqLB80sJQ10Tigr7EBQACKSICcqL2LGj+cG77fZ+nYNex0tkpnqUj+/FjFqRUD/O40y+ql2sb3tE3ZN9CqvC6pnkIRQO6kUbOMiEYCnwponlRV4DdC8iSjvQKng9DU2EXM2hKayj0d8Aa3NvuBz0nd69bd2DKtzBzxVVFOdkcSzXOhRsYkPQELNtj8ReBFN+zkDTI0dpHUCxElCnBRk/3HvLl7rVKWSF0ih/s2/zQfiK4I3vKJv9rzUtO/3Zv3vvQSWddgpKUQplMBiQdZMWtsSNW1ekkevCMUo8m1qQQSGnftBY1grN6cNv0NSmTOYrWVdcacK2bAlH/ohnKjaKeAOWueAK1LSOhvSjEo4ilSngfO4vQQ5wFdGNBCi0URIgBmS1UgtU4ZyDqJL1SbvTqaFIOBVLI8IAqX6KsQuPOlwvTLCEWNzgYMgYbYTmLrl0vIh0LPtG1Yc3XJzO2B/vMv3zgtLep7vb/fv87zkxC2oXA6kJDQkOhL4ukURkqNVHJKok0PhOBlP0oXmM2Wl2sTWQxfbjH8Pr3JzkCf+EgRSt3tL94hITzC85956dMqe7L6ea5PEe5HLRIiyYSz0dW+STwJe0ALa6koIxy/05fKHSd1LP+Ny+Nd8YIpAzbxidmLFo+LkghsXyBdHoxHTFS4ucGEQzv7dj1xA/nTvIK2O9jJ513/dOmnD5Dqp0DS0xyxkLUSYkCVSMtYARSVDLKKO6D4Wfv3PzgD6+bzvaq31n05n8cLCvJetVI8gLccx12/YtmZoHDJIkmR6BF88oY2v4MkkLuw/s2PDhBJ+X6DUJN67JDdVIc22ZHRckawEDH5juKLz1403SPgzopvpYq1s9dCk9Mw6JFQ0V7QKHSzPGoqqVDldcRdr4XsWDo4u2//69DBug1LL3ktkCuOc9I1LWSGqmuoR4mJbgbButvbTKaIaMShayAJViUyeIFkFSF10Sk71Flsqq2RzoqrhdCNzQkVJGs7yFYOSRlD1ueexy1SSzp2vTE9oONB4MU1Nyenj2HmRoHghRFJ+vlEmTfh0GfKA9jsGNLuX/L/dMDKeffdKuXmHmLF2+BK1NGFt1H44MUNbSRG9p7TIMUIahQ9NQoQ4eWMYbgY9/2zUiK9lV9639+73Svx5bTLroh7xt3zDvuNAYpIdlZhwoCMiYiN1ifXBeie0qwBHbA9QtdhV2/+8qU9ULT3cfJfO+YByljD2LBmW/9fNHyP67F6mIhFDS2tiHjAIKqR4F5RF2q5C/w98IAqiJAlTxYmV507tyEOY36B7Y/ef/3DhycJee++aNFGP/aNGcpBvPE8a1D2QUULQZRlZEr51FfX4fsYB90SYBBHRsEsH0SpQvcKrMKGWT7O5HUsK02rn5r6yO3H1W9wGROcOuJ533fjTW+r27uKSiJMUh6DYYyWcQ0HRrZ4Y7oUujBQ3qO6LFwoHCePcKrwvlXCaSMPb4ZJ17yD7HaxtqCZX+yrrGZA8aURB0sP8VON9zyphRk6qhQlgbLS6tAIwIoY0EK53BQpYfczw5w/prMuB65z0T7EVXZxiTeVzo/Jrn2qAb0WAwDg4PcVdFiRInwoJEG08xiRo2ObM9u9O19Cfmt5/3xyT5pQ4hxD+Pz725+/MbLjju3ubaIIOhE0vBgFUvQZdogJ6UicCmkSOTuIucOjHmNhKiO9+tjdCvRPXrMFGyO3Cn9U/qlv3CQopr72rc8ciQS5z8nNp+520w3L1HJjUnQFHg0o8pR3o9P+gS2jKX/BRACC5JXQKHnZQw+vXjCe3b+qrd9ddCNjYAUqn6zQ1hlAU+Fs0QyDst22LFHLg/D6tvZ2f38nbOncxkuPestGyy5bpnW2IYyYvAkg5kEbK1OMvqKYQk9K2gRmAyzGO7YnE8r/nlbnrhv03S2ecKFb/9AVm78TphohKgaHBbJTpS6DseOik0iLa69CkjxixjasR5p5P5uz4bfjts9nnf25EAKpY3FNQH53p3wcl0/HHrurnFDNSd3XJ8Tm1dt92tmLYFDGgCROikROI1iMCMbYWbokSEQQhSHuqA4w5d2PvH9SdvMLjrnuhszmaHjREX/mBeKyURdA7RYij3EyGBAiaXZmMF0PQiyykYzjk3Az4ZO7APXgU40KYp/UBL8Od8us+6xxhCgBSbyvXsg2pkf7H3m7vcf7NhZOC+9EqRIlWm96DiIxw1eL1nZXtTKLrZvfNI096wh7+Apv6iT4hrNt1ixZgRyjN0+x4KUUKLnvw/Zja7PYx2ksMNWELDDl2ezagQKXAx1tkP0MhcMPv+LKTuoVge1ZeUlV5pC8p6WtpNRcGVIZLIQEDgJoMkK63pDWYhcXm0PCQoY7d1W6nz8W+R8e8w8mP+kQAoN/sKFl2p6vVKjxOu+m7eFKy25BlqiDgZVEwSymYwWelFl14UQeMgOdfNkkJCs93dv+t0PDrwzFq9Y3WDH6p4U442LSaBWsESIchxuQF4qZHEeQCCHMArgE6XIj951I3qLJEe+8Z6DpC6x1XFhuBf5/i4kVeyWYf9veOW+Xc/9/pCVkinfsZP8woKz3/oHN9ZyjpCaiVBPo2T5SCaTKBcL0Ct0p6g6NgpSqjbEkQUxjedrC1Kqh9p86qWNEvBtSVMvNwNVr511PFzySidOrkSp5ZHRY7Tkr2hUKoBkxAVuhH4R8XarYZKTHM4j+LFq4GDk2B+BlEoOS8WCjDQ4FADsUu6DRADFQKlcjmylFRGq4MEvD6NWFzHYuR16UP7O7qd++cHp7uR/3Xyz0lf4YdenPnhho196CapSROgXoagqPMvmCkxAOhRN53tNCKlCGFlUV2686M8xYvlJvTfdHX79e4c3AocPUnq/ftuWmYe3E0fm29Ohex0pkDJ/1Q3fy4fJ99fOXAI5lkLBIlqqCC8gt6FIaB4GtDClQDVyBypDcjPIdm7dOrzhnhMnWhTMX/W2rww5sU82LV6Osk+pQxUb4wpIkSRyaywhmaqBVcgi7plwBnZ27l3702mBlONXXf1NT63/G71pMUhFQPbwnPfBXouUlUXln2hepTBKsjvu37UJScm6rmPd7/fL+pjsWa094Y1367OOv9pomM22rzY5cmoaF2JE7kIRb1/gIiRZtBqCjUz7+lJKKF6/49nfjEtJmgxI4Q6RQlSXInS/hN0vPuvUqM6qwRcemZbN+6zll14YxpofTjW3cYCeS1pQkehqTKaugJSqKUqUV5Hp3QMjzF3V/cSPp1wxn7dsdY0XinE3DFfIqv5ZI1UvOL7oZ0rmaVAMJGsaEUvVwrQcJFIpfo5QZ4XWSo5ls96IbIMha1BEgQuWpFMRvSLikoO9W9chITr/1LXxwS9MdC4PBVJAAImcWQHUaCLMgb3USTEz2347TZByw62m0nQL6qIcInYzG9NJGQtSlMBCfrhjcp2UlZdxmOPBLIiPhrsXPe+rERGebXEYK3X2ykPd8M2Bf+p68icTjv2h7q+ZK6/4IvT6z9TNXoQ8rWn1FByXihxg8wSiAdIyg0GK6aBWF9C3Z5PV9+wP6Ny8DlIONcCTef+Es966shQkP1yygvdqeownsniK2sUuNENHLpeJnJH88r3F7MB/DGx5cNxqxZyzrrimoy935ymrViNnCiDBNgnbfM5aIZFjVHEnsylOFGcOZLSgHzsJET84yrl3IPou54p079mOlC4itMsPq0Hpr/ZsXLNnMsd2JD8z47hzfx1rWXyVXDcbjpxmv32qooQkntqvhR9V9WnRWQUpUcowiaIPBCnl1YPb/jAhj/ZI7v94vzV/+bkne9CXe0b6Q2YgnWHEa9A0YxaKZgAvlKGoMbihACcQoBtRyjnxcMnNgri5RJ2SyQvdIU53ZBNafRjSdcSOKOQpzt2Do/WKgGF1zDnF+YBAzSiZNqKnsRCy4sZWQQL88CNgrIQmgtIgdL8IK9OzqH3twcOrDnZET33vkl1LGvvmp7V+iMgBoskfZzDHO0HBodG4KNS5PFrD8/rvHv0ROEyQ8q1f5Xu/9pMXjymQkmxeEFF/KVHZBwtE6U4juhB1XWkaUNwsVGsAcqGjfetjh9dJmXv6Rav0uuOe9ORGwVNqoMaTKNl52iJEmdKjaU1vcBihb1rQBA9pQ8DW5x5DcyJ4/77n73lF4ax64uefcfVXhoPkJ5sWns55GVR953uRijFhJdiYqa4SpMCFXMoiGN7dufupO6YFUq699lppy1A6EyZbk5acgq/F2VmRuf8kAA8oI5tAAwUo+4iLNrp3voAkSu/seObun0zngp177k13eMnWG5RUI+sqLMthjYWuGSNzcEAaDIXCX20EpWEknMFHtz703Qsn2t7cs67fINXNXnZQC2K6DjQZpfwAmpIq2l94DimpfFXf+gemDBhoP+addc3vin78DU1zj0PJpyBPFZAVPgZVjuhWtKimIqdLQb6GhK49W5FWrLd2Pnbbr6YzduN9Z/FZl37A8UTHDsX3BYJ6TigbopqogZFqgKjE4JADqqDA5dYeaX3GWMUHDjQxgOSbCPL9cPJdX+pee9c/TLRvbee856ackLwt1Tp7xJiHGQuVJS4FTLPNresiLvqQrWHs277Byr38wLQWwgvOv+5WL9FyixtvgSe+spMyVpMy2knJLWpf85ODWhC3nXHFZwZd/YszF62AJVABjkTl5B5KmcISPC4SAqJPtMfIgjjI7N3d8eh32g513ihxPoiPb0FMINkyHc6xo3WXZ5pIGiLCcgbduzYXipuX/TFPZnrMiPplV7lNc5bKFHwZkIkHZdD50dqGOjisRalEPEplC3WGiL3bnnEGNx73R1L39LZ5qLGYzvt/FuuLE1ZdW1c0ne8n06nAMh1T0bQwXyoahq5rCKzPHioAr+WMt1zta4m761sXAHISuaILXY+jXLK4VUrtbsraIJDCMCWkKhLRhyLUUrVbrS42yW1KDCjKiborMoqZAXbQKGX6wlpDvl0Jve+//MxvHp3OCZvOdyitXkjPyiIxE0JqBsqeDCcADE1H6JTH8IwrmRZCRPciGhTb+h6DIGXsOCw8/4or83nno/myf2HTzDYka5ohUBvbkxCSxaQQWUFG4vqAK5yZ3DA0RWXBHQv9xrhQVd2qaBsTaSqmcx5e+Z0xIIUmdSHifFcT7fnzFdpX5K9f+euYP70ggK4IXJmlNr010AGx1P9ve5679++mu4/P/ehNLy+s61yclrogCAXer9GOEzGraTqtgBSitkx3Q69/77UfgT9zkEJyVK5NhJH1L2VwkWNUFaRouY72zX84PJDSuuryzqJfN2ve8WdhsOizhtEwKKfLQxA4kFUNmbzNFAstBGoMCaWhDpQH90J3s+fv3vC7cZ2d6OJoO/OqLw/5qU8RSCn6RBWL7LujQkokEmbXsCMEUkhXoWmpYt28k2HJaeRdKpJIbHXMhSrm0IdcnJOkkJ9rrQ0J9OzYmO164jYS3E7pNWvlZcv689hw3OkXYaBo84K+pqaOxfJE+WIad+Dx4jD0baRTCbjZfjj9O7d1PHPnhA5mkwUpjmNBlUMk5RC53t3IdO3caW5/aNGUDgLArNNqO22SAAAgAElEQVTfUi8piefTM+bP85Q4qHfAPWbODiGgHOX1sBaJMscCH4po4+UXn8aslHBd19p7ptWFOtR+kuNnp5P+Z0cwTsi74tWz5i+FGcpwQhkQFX7ecCGWjBhI5M+ZPiHkwIJgZdCzfbMnOIX55s41neNtq+2cd92UE9KTAikxyYdiDqNrx0Y7s+1+UjdOuVq/4PxrbvUSrRWQolfoXuK4wvmjDlKye/d0PPKd+Yc6BxOBFH7kiyFcBrFGRKN2TMQUAaKXQ7Z3L8Li0H/0v3Dv3xxqGwe+33ziFatjDS2PqrUz4UtxeETtIx1KQFR40vJG3UnadlzRoLouZCuPgY5NXt+muygB/Zh5vb6+ANBy5nVXBmrynkRjCyxfgWrUwLfDiBPrWkzCibQL1ao2VQoiW0nyOmdOPls1RsiUnyPkf003v+9A8B3EVeqmFFDKDBBFxxd95xExMD8JPze4fe0jXUf5ihCbVr7Va1m8Qsg6MjtliYqBQqGAhBZVPap0r2jnJwYpNP3uYE3Ka9tJGW+8Zp1w9gVuqP27pKcbk7WtTYESh55uQCBrGMjlYaTTyJWKiKdTTNFjji49gJkhWHHTqlg2UneFKw3kMsCvidy/DiexPAIpI4n17FIXgZQRQX0FpET7QNdf9ch5qmG6oWub0EXAkFzoXh7Zzm1ux9N3UYd9Wq/nf3rZnkXpXXPjwT5IIl3f9P9q3kxkCVodL9L2TCqQcTRqfv99ek31QNManj+vLx0mSPmPX+X7vvqTF5uPhUGp0r3GdlLIYIPuqSpICSSDQYrsZKCbAzBKHTs3rLlryovS6vHOPePSWwOj/pZY/ULYQgo2dHZdcijkVKBOrAjH96DpSXarSqkSvOIgCt3t0PzcPXuev+/qg41d2+lXfTkTJD5Vt/hMlL1xQArdjdzep4Wac9idFMoscYaNfY1tyxqyvo6QnoU0hmxxG0LwCXhFz0LuTFO5wjeBQi/sob3f7n7u7r+e7LVAxiiyoj6lpFqWuXotQtng3/SJ8sXuVQYXAAPfQyqmITfUz2Y1YWkYYWbPw3ufu/fiibY1GZDCCfSEHRyT08ljoots9y4I1tCte9bdS2G5k3o1LDk7KSVnbo6lZsytmTkPQyUHSiyJEmlCyMSHjBKosEnrAceBLIbQlBC+NQyruO8pFHde3Ll2bdSuPoqvBedef0NvMbyjZeFJKDgitHgSomfxFkkNQcCTqF/EsKBriYKb921dD0Ox52bW3dcx3q5NBFKkynPTq9jTw4s6KQRSOndsdLLb7qd0zSmDlIXnXvvPbmrm/3ESLUzzps4isVrGc/c65kEKF4EJItK9pEVLDM9hDbUS2EzjNnMDoeKXL9iz9s5Js1ZmnnDRm1yp5oH6WQsgGjVwJQMe2UPTeqYaA1CxPKZVhBICatmEm+uF4Q7967a1t3/8KF6GU/7p10EK6VzOeeeVvQXrnvlLT4UjGBzCJAsqSqUSNJWoLQGDFAqViug5Ef2GqhByQIFKpIGg9wR4VJHnhWfkS05+1CTeJ1EjdVbk0IVnlVHO5+BZGShONq/D+cHO5x/62JTP3hS+UH/6dV7j3OOlQqDBhYp4IsXCKYE401yZH9VHHAqk7Ny4FjWSef7AS49PWAGcwq4dlY/OXnb5/2eF8vs8OdacbmqFlqqDL5LjjgqHAx7JZUfkNjRVMAiUVLUTUSgWhSyNBSBHD6REA0DgJFpMVTspI04w/P4r94VpYJIaZcY4JltpKnYGzvDegfbHf9I03YF97mdv2rEo3b4wEXTygzWy0Bzt4kR2qqOmBPvv2wRbfR2kTPd0HN3v/ZmDFDb2rICUKG/D4M4KgxSrH0p+z87Nj989ZZBy0ukXrSoH4icCve6tNbMXoxgkUfAUFi5T953sPEmvRRQfWghQgrUihCzmlZ0cOrc+gxTs1s7taw9aoDoQpLCjbUUDxp0Uug/5kSRC9g8fpNDFtnDllX9dEGu+NXPRMuQ8CR7ZlvJDIhLOR91lmSln1J1S4KBB87Ft/RNIy/a3ejc9+JFDXbQEUEzLesEVjIWtC0+CKydZI0FAjii2FFho2hbTUsi0zM5nUZc0IAs+in0d8IZ3z9q34ffdE21nsiBF1xSUKDNMkyB5JtNsunZtRcLwP9u96cFbD3UcqRNW1UGpf94PYvMXnXAqskUfciyBIrmGxQ04rh/RiQMBiiwisEnX58FQgdzAHviFjod7n94fbJ206uKT7DBxs66nGUEEoeBwgYrpOfScCpiZHAp+QInuxUIGzbWJWLG/Y3P7+jX/c7B9nnfh+24vIXZjesZ82D6gkm5XEmH5Ij8fyRnM96iwaiOlBNQhgxwUpghSIp0IvRikcBixi5gQQLEy6N65yc289Js/ppr/ZYMU1qOQ4ou6bKEaLQFY9+VCFmxooQfYZex4cb2riebFxR2HXm/VLTr/Da5o/LZh1iJRTzcioC6KIHGGDa9R+Vle1b9GJhyGJKFGCNG3czOSQv4DLz39i1cYSx3qPjia778OUgDMP/WKa/rM4M4Fp5wBC3GUHUry1aBpBnzqpIyAlKh6TRMG5WzQlCEGDrtKRRdAJUSShNnkR17NjvAjLqptlZDQiG6AitOGD8XJY7ivA75t5hOa9s+ajJ1bHr9z2t7Y410sM0+/+lxPq3s42bxAkYw0yk6E4Dk8iH33hREAxgvQQ3RS/hRACo3D0qWrE8Oq3mBD/L8zWtuuzpk+1EQD1FgKpuVxK57PEz90K6ClIgCP0uvHvo4GSInAB68Tx0wc1a3yHox0Uui6G9UK0XtEPwzI6tT1ETd0qL6FGEwM7dqMWrn0hRee/PU/TWfyeOaOi7Yuqdt1fCrsg+DTBBo5FI10fCoi2iqwivheh+govQ5SpnMqjv53/sxBSsCdvqiExPOzqPN/E0ghTYpa2rdzyxQ7Kcefd/X1w8P5/043tBhG7SxYYgKumoYJhW1gFUlgyoZbKkGlBQh34qnhbrEgOde1A8ju+3Tn5se+cqgTPDmQQsiFNCkOlGIW4fDurl1rb2s91G9P9P4JZ135tj5T/UVD2wmwKJODksQJaFFoHmsMqKtCakYBoawi9EwujiRkF107tyAm+9+LSf63dz5937gC9NbTrrw0b/v/DC21ctFxy1BwQmQtEZKmw1BEuJ6DUFK46ssLe8dCQhNg54cQuCaswc4BMTu4tHv7msGDgJSNUt3sUw6mSaF5LaRoREmEZ5kwiMFKz2hdQEf7lhBe8ctxVfrhnnX3bhtvO7NOuegKx6j9giXETpo7+ziUrBCCYkRdppiKklmOMqSo1OMDuqwAng2RbINDF8PdL0My9/1X34ZHPzT29+edfN67e7Lh/yw8YRnHaESaxIh2F0DlYiiVQmn+FwwVll1EcaATip3/XWbz/W882HlvW/2+p00pfkaqaTZscktjAC3CDiQOiSQNTVjR06bVEH3tm6B5hbndk+mkkMkBaXWpa0SPSyGIQAo9U8eAlJ72F7zhrfdRp/8vupPC1j4cRC4j8Cvuf2T+E1gQQwcGdQ0pBd41kR3sLDnl/g9lNp15+3h6kZYVV8Zcz79e0lI/IO1R7YzZKNqkwdPg0bXDMQ3V0E9WtrK9kOc5MIQQTn8v6jX/JWXIOWXduu9Eletj5PU6SKHF7MrLmj29/lmpbuZsX6uFL6XgegIcSqNVqWJE1rbEy69QuVg4H4mqQqrSERipiIqrQnN2yqqkwNK5ZjG/GlkrEt2AqGQhiQBNquKIkCUR3bt3YKC7Aw3p+HpDCb/Use43R4Snahz3hodjLUsuTDfPh+UTDzGATm5llOgrUyX+zxOkjL3HZp1x6ZlBqL9fUFN/pcVqkapr4OqRLWoIWDgfUbuiIMLRzJhRTcrRAinVvYzyRvaftyu0qqo7GX80Etfz5cbOcyJkVeFwJsExoTp5uJl9kPKdP2x/4ffTstN85vaLth1Xv2NJShgEXAIpxF+mxyI3VNjlB1Tlqdg9vw5SjpHZfDq78WcOUqqdlCpIoS4ygRYCKZqTAUrdO3au+enigw3dihU3K0NJRxKF4vtCqH+7p6NryWkrV6FYdKAlZqDkCchTLkUoobaxHuVCAV4xj5pYDHIooGyWIGkqdMnDYNdLUM3B3T3P3XtIwS3t04LTr/jycJBiulfRV6JFJaeUhPDoHmTzFgINlFZ9ZEAK/Wbbee94OkzOOENMNMARiZnDjv5MQxVJDxOS39f/z957gNl1VufC7+779DlTpdGoN1tykS33ghu2scEGXLCNMSG5BEgu9z65z09xAuTmQvJAICGFhARIILgEjI1p7qYXy0VylYt6n9Fo2qm7l/9Z6ztHGgnVmZGl0ezzWI+smbPb+r699/eu9a73FU7wgW+jlaRrYxthvYT+3i1QiOMcx09rUvREoYIvpVLFuJQZPtv2oi/27hy6cMb8k9DRPQelsgPFzCPSM6hbDtO6qE/ECWKmzbmOhbQuw5Q9kFrTru1bkAprH9+y4oG/O9iYzb7glsMCKR7RmlIGe1SEroMMMSfcGlIGMLRrGwK3VpXl4KnItVVdl94fhbhVipV3aorhl13vilR7N0vhG3oL4tjguJAaqEcLTVWsC5gOS5UUmajFPlfYPLuE6s71pfnxhs5Vq1bttShcdN41t/Rb6nfnLD6dn+80h1mshHxI2IyPEqSUpIpQj3xkMxqskV3QvHIlqg5cuX3F/c/uLzYzz33XI8OWfM3cJcu410jTTTYL5t4E0o0jWp9CVZ+QPXDSsoOda15CNqrN3fziY/sV/GG6l5y7Nz9jNmfrd4OUhsoqgRQ2VfWIPhZCd0vYufGVcOjVn1B5boqDFKIDBuQSjtCnNQj1edF4+4gjcp0hBTiKHRko11Ae3IHAKz2fNvSdfs3tHdS6/7To9P6nmcnNilVluh9g0YzZC2AHEUtQ8x4Undr8eX3TXI82RZHo/a0bMmKnDqk0TPrDz61bcc85Y3mNHM1tEpDSiO7pl936mV2u8tl8z8mwIhN6qgjXI6V7arYOGfFSAzF9aJFIPEh6WNBDg+ldDZnEZlMjUYhG+0WQv0XNqqOlpQXlUlUoRgQB0uk0l1cpW9SS0aFHPgb7tqA21Ie0Er1mqsHfbXzuoW+NdRLMWfauFiuTezo9fdHiwMijbvtoyWXh2yXOIEVU5qWHS1OC+ASqpOwvZtMWXNwRp9JfT6UL7zLbpqOuFSGli8K9PghYFUg0zit7e+4clZ4U8dLnsi/didT30ThpqsKJlYEAUPRh2soooMJbKgp8L4SuaZBcC50ZBcNbX4Pm7PzmmmcfPqjG/YHm1Mr/vnLt4tY1C7NSHxCQIZnExRQWKaLMNP0fpQb3209yoIrKAX6e9KSM9daemO1OcJDS7EmhVz/dPQRSaBFmRlXooQXZrTqxX7vTrtfjfNqMPbsa+74j5VoKkh9HoeNJ8nDZ+vtUvk1TDDKOVdA+bQZqdQemkYVrByQRhSCdRtm1uQlZjYGMDBjsJyQc4YnW4dQHYQ1tHslJ9qXbn/nxy4czgAxS4twnWheefxCQIoQ/BEgZJnWv3k0r7p1xOPs/0HfmXnTL6b11vDht3lLE5BUm66JhnuTSmF9Ki1oFgaIxJYtMAMkMsDVtALEPL/BRGh6GbVWQz6ZRKw2jvb0VXgBkW1oRKCYvun03gqpnuE/Ssm1kUlTZDuF6EVKZNPdHILSgeFXosYdd2zfuGHnu/kNWiQ4HpFB9jQRx3MCFJmssJEO9E77nsDywqoSc1Q4DF5XhIX5304O6Uq6irbWL68lGS4Yl/QOfpJJ1FtyJ5Rh1p4w0+1mRVQGgSEQBJLJWCClyUSvvJF+WTw+tvP9v9jcG099y+6+Mlq636Kk8g4eYTPhAC06DGRoiX0pUXCq1uGjNGRjcuQUjO7YgowRPKnB+mDFNuV61IjObIwLRFRU7unHGgiUIJFMocVFVLBbiMLFiiL7UMIIm0ZEcqEEVva8/BzMcnte/5tlN+zvP2W/5wHtryIwCKXRuxNAQ394bpPjQ3Qr6N62OBlf/mNbg+2b+DjllReN892eOpCclG44s2vjr/153sJ2PSd1rnI3z7J2jeOI1H6bBVV/GEzQowtiRutAoIRH6FWRJ9SusYPPGDShm25Ayc2GlUlWo7ylfbBHjp4j7UjVTbOYp9klJDKK9ivc309sbQj2B7MCUImx+/lnMLqRPWf/cd1495CC8yV9IQMqogOdOvqw26+TzMo6SQ9UBjHRLoxGeynLCybyZyaabUKif7w1SmH/Jq8eYF7ns5klSmEHARny2bSOVyghZQiPF9ADqDcmnU9yrQoaJaS3i3hWnMgi7MozKUN/znS2pT3qWvWHLy0/s92Gxv3lDTZClAeOldOfcRXr7bJawpF6UaqXEjfzUCEk5ORJNHt2T0lwI881Di9FGpm63meOLz6Co1I/rnpRD3UfzT7/k3X0j9jcyM09pM1tnIJXJw48klmeUVA0SZa2YJkKpsFFGiw2QwLHZh+bUKLTtPvRejLHm4r7xW2HeuOezB6SI6IvK3J6KDmdC9gIpQhKYM3XEuyc54NCDFtRhD2xCXhr51urf/OCPDhWH/f1+5b1XvbGodc3iXLwNYIV7cSp0PNEoz6+fA+w6ASljifkx22acIOV4kiCedtY7vu3m576fGucD0v1tuH3TvUGLTmFHKNZG5H5NfgTV4QFY9QpSuoJKeQSFXJZ9LajiragGci1t3B8BVYiNWLYPSWW3E17c0f/R87FOVDKiZ5D3Bj1VAw+qTwpOInvu+RbsSn8l9oaWD6y4/6ByqKPnAtO94swn2heei1qosmM9v3kk8X7htQatbEgMgHtSJgak0DlMv+C2J+Rcx5VKugWakeV+CGpqp4UPZANQSCUyZnEAIn8RSKJrJWBBZ0a9JXEoxEDSusI9nqphMkXVJvmuWGX6mE/XodHiXuHGYXpnMhklIPYB9XGU0GoC29e/CjWwP7pz5Y/+9VD3y5zzbnlRbZt5epxrgScZiCKqBtHT3GskhmgxB4RxwI7sFEO7Zot+osbCnXpJEflwnRpasmn4noeQWAhmFpYVQDM0OJENRSMPHB0KUWv8GLZnoVAgSnFVVBEa5nlE3SFXb1JiLA1tH07Z5VO2rHqwb3/X0n3RLS8EZmFZtm06K9KFMKnFmdcb9BHVdKqqeZBYijrgOW7IIUpDu2BVhplSHkcSUpkMMoVWEOCJVZMrHrKSgh82aJCUYGUQKiH0A6QUAVJiexCV3jXf3fn8Q7cdKN7NSkpL92x4lNhrVP2JRk6fkASESDzAC0BXobtl7Nr8SjT0yg8p+3bElZQmSGEJYsXkSiW9k4h+T++nQPH4DtECMnP0URncjEw0fBgg5Z13Dnrm57sWnQEPpugtZn5UBEXWdicvWYq7KUFc2rJl68+/PudQc1Goe3VXO+YthR1qCGSdQQO9Q2XJ5VYBSCZiotzRmoNaTQlwkEBFKCGlG/D8OjWeQlNcaBQ5PyY8jbSRY2NrAiTseWIaqLnUJ01UdkpCi+eDQolXAikkoUxjQ8wLEBC3URvuhenbj2781beuPdS1HIvfJyBlVNRnnHrJ+Wqu83dKplOSM+1QzCJqbgjFSPOAUyMfAQ1dVWA7daZt0YOUMiauSw2SEt/4ZJZE70gCHxqVT3fTZIRqFk18oahF/fc63wyczWiYPhFyZt40ZUl8G4Fd5j+7dqxHR1v2v2K7+vfbXv7l6oNNmNYF1+TlDFaZuekL9JZ2aJkiN0BSJotfpIzY+XYTHNcGym5Ky4qTJg/bkN66nBkzVQlaYGPL6lVoi2uX9L3+8+O2cf5wb6a2RRf8TWzmb1fTHbO75ixC2VWgZ9pQs8njQOPxzWZM1CrDME2dFwY+yUcaOlzf4weYqHTs4xdCZdq97q4myGjStcTzmeV8WZ6HPlyrED/f987cB+Q0r69ZxaOHkBK4yCguKn3rkAqG/2vtUz/6w8ONw+jvPXPXla8t6dh4clbupbe4OJ/fAymjQFbyFBlLmI+PbcYJUv7lwfLxY+Z4/g131fXOO4o9i9kLikAKPVPJgJA8rEbfV/y84yZVolwIOU7+Q37wzN0mqCFzTwA/I4WjrXjZNxYw5FNCmXFVV1F3fV700vuBnvtkykZiKboUMaVXcmsI3dKSLb+++/UjGfi557/7i0O++fGu+afDoYW2LIQyGKpQP6Hk80KYtKPo/tedEoLS5r4Nv7mr+0iOs7/vzj//2rdZvvZoqnU60sXp8Mg/Qk6j7tMLhEAFvTt8onZBJqARBhwfnRZH9Jx0BeDYfa6Ng3DVnn2WYm4gr5FATYaYC/QMVaDSs9Um0RoJkVtGMRWj1r8BXqlvIBWUl65/4TcDh7q2g4EUsa1wnJGlELZjIZvNsjwrVcpovGWiyYRNuWAPWuiK7DbPC0G94vc3HCgEEqmyRM/8iMw0aNEpepEYyJIreuiwSWJ7RsHG155HWvW+tOXZH3/iQNcx++xrP20p+c+1zDoZrpSDL6dgeSEyZorPOXLr0FWJ/WQokUhpKup75eQXJRYZyFKzvs4LXzLJJE4ZLWiFsI+Y67qmoFKpUFaeq/GRbUOTI2S1EJvfWAUjrvxt/wuP3nmg81zwlvfdXooL95CqGa0vfKa+i3QAJ2d9clM3IPky1DhgkDK0/bV48MX7KEBHDFIWXnbrZ91U12eQnw4vMqBz8o56zYRlQihTBUKCHugwogDOwGZk0b/o9UNUUuac/e47B4P056cvPgdWqCDmUhDNB6I20z2vcYJADoUPHoIqUNm+ZdPPDg+kxFnySVnK9g8EUhi40bipYBngkOiAhkhes7EztRpQfxD1+CgqgxCiZoWRA8SiZ8VQyWBZgGNqvqfUAM0HThEwOBQMH5ZbIEoZCVFEMfJZsteoI6uTX9QIdm19HRktumLNUz/4+aHuq2Px+2R5sU/U55991QW10PiebLbMoCbrTOs0WC4QKip0I4Oa5fDAm+kUZ4yIX0qTmZxczUwaURijZtnIZvJwPJcRMX320HT2mCVGJOmoULM9PcwaL8JGeY4eOpQtoxcAPZBIQSWlRti2eQ2V/YK0ofzYKw/+a0ryXl39zM/6m5cxZ/l1J/my9r+8SPuDVL41QyZOMhldqinuRSFzQ+4v2O0kL86MMx9s1Ee+Io2OB5KpoyY6LYasG3DsKlJxiI3P/w7Tdf+EACl07aeddlVmRxS935WyX+2YfTJCrQDZyMEPwdnAysgIiq1kEuqK11sDoMiq0MAfPb6jG8ibRo1707UESKFXIbMmeFE0dhljZqfTQowbc13kZBel3rXI+iPfWvP0j8ZUSXnmritfXdKxeUlW6uWMCz+sFVIioZdgA3Q3K0HJE+RYPLcn7pgnEEiZds677nKM9jtIbcuOdIAoNrSeboKUZqmTnrWNey4iiXj+Od1Ae9QbObtJyRvBv+CkEn+PgEEUImIqBdF1da660KOTFrquTYtW6t/w2GTVLg8gqA5XU3H97E2/u3/NkQ7c7Atv/OKwp3+8e97psCIdsWJytppqArSAiiW/IYCiQSVFMXsIUWnzzk2/u2dCDDZnn3H5NWq285FUWw9CLQ8HWSFpChOW6yBtNGT2aUGsqAKceAKc0IKaFl2ckRakaaY+8WuGEnMIEPh1BnaU2VdkHXXLY7d5XRWGgkpcR1jvR2XnRhSioHP9C48eEqDQsZogBdkW7juMI6pEiEoKg4eGzxMlAqkSRBQvocJmIIjIU4tAB633BRClKgAJ3gjqngq3UUkjwED9efT+JtMBpsWBzP9irjrRXMiYCiKnxMaX1Z0bEdsD921d+cith5gLcnbhFUNtC5a1xOlOKNk2WG7UWHMESBsyrFoZuplpVNREb0mTyEHnQmNAc1O84KnfpNHE3kAH9N5gX5pCDlbNZu+WnKbCq4/AgIMt614qFRVp3tZXHh45MEh57+2VqHAP9buGpJzZ6M+NqcIjxUibGVSGq0gZeRhSjKDch/LONfHgi/ePCaTMv/T2z/np9k8TSPEJpDTeR6RyxobbMinQUTLVQCoI4Q5sRkbqOzRIWf6OO4fC/OenLz4X9YjMrmmhL54CNGclkBiZxCBFlXzEfgWobt2y8clvHLKS0r74+hwKucr+QEoYCnU1RTVZqpzGkKpDGlWdJAWeR2u2GEa2BTXHhp6ivh+XQQrNTS0muxmV+8UCKWZASk8zqkrS+UfUUmDq8FwbuiQhpWmw6lWQqh0p2VW2vAo9qj+7ffWT5x7ps+nN+n6yxDhApBdeeMOHq074UV/ST0kX2rjJjwy5JDUNI53H4HAJ+UIRHkn4SRIc1+KHNCVRTE1nDxKuqIRiFSue043selPpiEAAm3TQw4fuWZGRaTY58eKXbpDQg6lRSdOHRkpivoOBnX2wKgOYVkz3qohW+oS00wVnpGq9faTmZGbMncd0NXJdp+YpKgh7gfC6IA6jMC8U5yb8XhpvD6Z/NU0dA+gy4Ph1kHNsSyEDzXex+tePY7rpXtJ3HEsQj+UGmnbaNTfJ6bYP1SPtykLbDGSKnahbLvR0Rgge6CJ7Rm8CGl/qJ2o21gtVtGYMxdGbCyFB22qCmb1d5Ud7jozlnI8SSFm9pGPz0gSkjGVEJtk2JxBI6Tnnursso+2Otp6TYEUam9XRQlE83xrZhEbNs3lvkixw0460WdXkhFEDpDQpu5Rsomc595hI4hmvmRoqjsXJKHrpk7wsGfUp1COQNbHhjZfJuLHq1wbP7Xv+4SOqoDRn0awLb/nisK8JkEIypUQpIl8Ial5nOVF6/9AxVQYpsjOMcGRr/+bffnvCvGu6l111pVnoekLJdkBKtUFJFTFUdZHN5+B5FcgN6mezEkV/U9yJOsSUr0aKbrfEeyOBTs9OI5XmBb1re2yuS/FViTbnWcgTyy6q4JWVv0FGdr5ZXvfMYffYHS5Iof6LwHdY2pgWjIaZhh9KkM0MbDoXqviQARzDkA8AACAASURBVCNV4jgxIwAM0a7oXUCeJywFTTx/NGwHuGJBVAnKYBM1p46U7DFI2bD6GSuj1N+645WnVhzqSbHg7OuWIjd9dbprDqq+JprbucpDC9UAuVwGni18a0abDvP/N5Od9F0G1sK0ca8PzR85hmPVYSgKciYBXRtKYGHLuldQSEWf3/rcQ39xsPNccOlt7ytFubtbp81l4Er9EKLC5EEh1SjbRyHbgsALEVlVGGEFQ9tXx7teeWhMmbm5l9/xOT/d8WkpNx1hbEKJxbqJjkkAJZQpcSxDDzWYQQinfyOMYNfCDSsO4Ti//No7R/zs57tPOptBSqyK+4t9TBiAEh1LYoGa3ZWU6tYtW37+zXGBlDgg+qgCTU+jUqvyPUCjTPOfgHOhUIRlu2zGqJkZDI2U0NJS4HnlWlWYqqiWkC0NxZ4qeFR5YTIgqeMpBJwjBimUcCaqGBmNm4aC/g1rkPJLr3tW6ZyB135ZO9R8PFa/T0DKISI/5+yrbrED+S/7B8pL5ixehmxrNyIYrDHuRwo8RUY6k0OtWoZhaAhcKscRH1f0ojAYaNxEzeZ0XujSwpX4jqBMR6OAzzfcaC8WetiHyGUzKI+UeGIS5SokGoFKLVUBImsEjl3jrA9l/ts6u6CnsxguUwk9D9fzEauqkDBkFa89/h9hRN4tzZc4C683elSaICWCQWwmKUDd9cQEdyz0vfECWqPqpTvf+MVhGwwdqwk+luPmF135X0ah820tXT1dVFGh8iwtDOqkfZ9Kc7aCuMsCXFLmZv9HaRLAdoOVBo4R3x7tMzKWs2wAoQNVUoLSN9es+OFhv9RHn8Ezd135ypKOzackIGXs4zJptjyRQMr5193lqm13FHsWMa2ClKeaL7imDPFoJUO6BzXi4zd068RtTCQwWmUJY15KPAnfJKLtkAqjWKj4gQvXF89WUoeiZUHg1GGq9GKw2S1aCeqrAmf4A/2HoOYebK7MvPA9Xxrx9Y9Nn386V4diieg74t3ClRRaDHLuXoFKVW9nGFF5265Nv/6vromcg7POue4dsZ7/SbFrHtxIxNaPgSDyoad0ztqTFDr5pjD9jCoRoaBH7TGgbfTPNE6M4u16IStMUtO6Xa2gJZMCfAtwqkSPw9rnf4diXvvGyPqnP3Qk13O4IEUk/ujlWcfGl19C97w5KLR1Ms07kjXRj0QwlqpnDAYY8iIkmi/1GzU6UzlJRUCY5grRCIn6xybzLiJq+o9s9G161UmhfsWu1b9+6nCvZfZZ7/p+74h9w0nLzkek52AHJHNswHaI0SFxFapZ7eO/ad42QAudCfVE0adJJ2eqOatXivcPVZGseg35lAo5sCA5VVT6t0INa5/dvOrhQxpazr30tveV49zdxWnzud4UCGct0SNDp0NJAhIR8mO05wz45R0o9b6Kbc//ZExrz9mX3/G5INX5aSnXhTDWocS8QAFVUmICmjL15lBPig4jDBikmOrQwg2/PBRIefsnR4L0F2YsOgv1mBRdiUoZCoEjDpXoaSIwypUUrwa5tm3rpie/NvtQY3mgSgorcrJkHq3LNG4nIPCgSSFK/dvgWiXMmDEDZjaHXWUb+eI0OD6YqZNLZ+C5FlSZ/JgaHn6k/EYKbQSguWdaUDCpqps2NcQ0vgR1pQCDO3eQGMVLHSWc89pr94vy4nH6GdNEOU6v5aie1ikXv+t9FTeeUXPlTxuZ1mzHtNkIVYPlGYdKVbS2tTTcyffwm4mbTBQC0eDceJxxlqFBJSCaDtU4mtQZeqAQr7VhNkgXROXYZvM93zCej0wmhXqthrShc4O9bdeRzeYZcUNR4PmEzg1IsqCSUXlHouPvNuKipL948TJ9lgrYTOvZA1JEQ3bErskOcXYLLfCcGvKGjFd/9RimZYPLd776q18c1aAfw53PP/P6Bb2V6ori9HntbTPnouYrSOfaUHMcfhETSKmUysiYtBASlKh9P7spJbuXSvv2qez2bRzzlR6okpLxh/9z7dM//uBYdpyAlLFEbZJuM36Q0vf397467v6HiYjejPPfdZejFe9onbGYRUKII8+Z8Ea1mBdrwt2KkzX8L+oVaArpjbpP6bsRNeU2qwCU4mlQHykJxb3qMZiaVCkPIZ/SeeES1EdglQfCrBb++YYVP/jSeK9r5oU3fankGh+bvuA0broluhfx13lBSlTgiPriADUWPimKSz0pWwc3/fqujvEee9/te5a97Von1h7OtXZjes8cDFs2kMpx8oZ6MQlsSIrG/Zgs50EeKrSop3ce91ySspUwh2W6GlelVSH74bvQ4hApOWBRg4EdG0ilaoNV6f305hd++d0jvZbDBSnUG0/sBFqYR271pdj31Ja21qXpQgfL9Vs+vZI1Vn/kZueY6kbcMco0XR4HoukQ4KXKBPU4RW5jkR5wI3vkVjGwfZ0TB9VLhl76+X7lgQ94fTffrCzY7D864uDKrlmLEJsEVIBUoQg/jPndLIQTmCC++5xENZBAEqlVUlspBbvRbE+0IBI4CASINKjXNHZZ7W5w+zpkNf9za3734788nJj3XPq+20vI3NNKICVOMVwWlYeQ6epEWQpcD/lMGiO7tqFFdzDS+zp6n39oTGvP2Zfe8bnAbP20XJiGgECKpAtgxnQv6jsTgrt6oMEIfTiDW6BLhwYps5a//ZPlIPOFnsVUSZERKdTvI9ZeLAZA4gtE/yQQTuPs16HUdmzf8vg/zzxUnA4GUqjOSLeLT0rEmspVlJQRYvuG1dTH9IhuytcW2trhy2lAzcL2FOhGHq4TIpPW4Ydl9ukjBg5Tx0Na51EEqM+YkiykMGgxPYzUwWTY2LJ5LRT4q7VM/bz+J56oH+r8j/XvxzRRjvVJH+PjSz1n3fgNL5ZvCmW9UJw2h/mClDUiyWLb85HNFVCxbKQzWQRNDm7j5cgvykbU2RyL+dL8ShyVcWoY/JFKhSGc74nvXKtZnDmhTAlvEUXcpOg7lOE3+Xe1uo1MJgPLZrNanvj8N/OBBTChB6qQ2ZV270tt7FOofTWM+xoghR5ydOtHgYPYqSIY2r5DL2+7ZNvqn284xmNxVA+/6JyrTx+w8VdGoeu6dNsMRU4VUHciKEaKs4Y0Jr5jM9JoMr0OpPC1b1WlWXzhx8kRtw/uuex9QUpWclDuW4fxgJRn77ry5ZM7Np+aVFKO6vQ6PnZ+AoGU7gvefU+otd7eMmMBrJAWbCLLykvm3feYeLaFIKUs0VDPIiKNDzWD0xea9BlunlYou9n4Gbu8U5Zc5qbjwKpw5cStluHUhrxU7D3oqcofbV9xvz0RAzz34pu+NOLqH+ueL5SBYuqv2K2qQX0IDboXV1I8lgL2yzuG1//q7raJOP6++5h52pXXq9nCnZ4Xn09CI45iwmWDQVoJq6wSRYCFEjkEVmhxz713jQZeoqbR+0dQw0jZ0kEmRY3VLnI6YA3uxI4Nr6I9o+2CU1u25fXf7Ff96lDXdngghRrdA6TlEMPb10Dxat/OZLQ/K+0aeDbb2rWwOG0mQjXNYJeeswHRamhe0fzg7B4Z8JEKWciUt5QuQVeocuDwwhCBhZ3bNsGpDdRzafnKXS/87JAUrwNd15zTr/mm2dJ5W6BlTb3QziZ9pAxKFGSa2lRd44Qkn5uotLEMwCggRd4bNOcVRfS7EgtAJ4W2eoUZGRvfeBFzOrOf3bzq8UNWUJrn2XPF+24vR9l7iO7F8sjsQ0T3UAA1juE5DrLpFGVboUvkdVPCtjXPYXD1T8e09px76R2fC1OFT6v5LhYvUEjtrNE4Tz0pLOtLYs0B2TkEsHZtQSoaWvzGb+9be7A5M+uc6z9R9lN/O+uk5bAjMuIW9DhunSeGC8lAUx8T0b3kiA0W5eq2vs1P/MshEzQHAynUL0dj5QYi4RF6NaT1ENvXvYRiDm+NYz8HOf5BvmMmnMAA1DyANBAbsFwbKv0vCSxRmwBhZGbjANTmT3S70LOQMalVwEJol7Fh3ctIG3h9uldcdrxXUJrjNaaJcqgHxFT4/cmX3zDbc+L5AYy/NDPFS8p1Gz1zF8CNZNS8CIqegc2WsAr3czRfls06Cmc12BSymasbJXNLXMjGm5VekjR5646NdCrDilLM5TVEv0voR8jnWlAqlUSZnUu5Atw4jsNZFP4wJ5sqI8Jvo+kF4jUKAHSz8Nca2RjB1KbsoQ9VU+ASP5dKoPVhqO7g1zY/+fW9XHJP5DGftvztn6kG+mfJXMuFAduLoZk5uAEtYESGqqnWthf1a/fKSND5BFdXNOI2qSUc43GAFHpRMm++0ThPIIUb54Ph/1j79E/+eCzjkoCUsURtkm5zAoGUnnOuu9fXWt7b1jOfn70x9d6RNOEo4ZImnbbZd0dqN/z7pi8R/2sPXZ6bqqkyTQ3UqiqASeChXqnCrgyiIyejOtRXMWXpe5rq/dPrTz18UNXFI50lc8995xdLAT4+c/5SViyLZRMR0UQYNEWs9EQLf+F/4EJ2a/AqO4fW/+Z77Ud6rCP5fs+pl93jy+kbPaPDbOnqQY4y+0GMmuPzO0TWTQYtpO7EgIQV1Og8aSUl3nVSTMpgAVOY66VBVAd2Im9IVdmufKpWGrmvf8NTu47knEZ/d875t7ygts5cdvDGeeoz8pFTY1g71yGs9N+/8/nvv2fuKVd02ZL2Aszc9LYZC1nqlg1/meXQoE8R91+mLDtlr32uHOhKCDlwEXpVxEEdcux4bn34q55b/vfelb84YtGEfa990fKrTnKlzC/KXjxt2pyFUFM5WKS0RudG74Hd4EnQxknpiTP/3P1N/jYEUmJoqszvcpD/y9AAshrgWUMr4JY/uenZh39zJDHvvuQ9t1lx+r9bu+Zxnw4t6IWXFgkOxDANA65V5/WGQspU/ghKO9ah98XHx7T2XHjJez4bGfnPqLl2RJIu5j1RNJmxInq06NKUSIMWBajv2god9ZPWHEK0YvaZ13685BtfnHnSMris0CYSuILuFXM1jet/LFJDlRQbcq2vb90TXzskSGk995q8HLeW922cJwphE7BHkaDtkXEj9S/1bngBrS3SDVt+df8Pupa/5b11D/e2tM9Evm0uC6grUhahoqEeeiwYQH04opYmKihSFHAPc5baA9wKBvs2QYktKJH1vtCoPrh9xYoJSaIcyVwZ63fHNFHGerATdbtTLnrXpb6kfXTbrtKNrdNno9DZAy8Wjp/UzyAk/5qGfE11rwY6aKhTNL042ChvFH2IZS4VnWUtFY2k60j7mtyGRTSJziDc7FNCNi+g/0g3M2IVKmrM4gZ5bhClzIqQOmYte3rAqsJN+EAgJQ5cBkmkPEFsbWuoF62qe/fax/71/SfqeO7vutpOufxTQ7Xor7sXnIZi1yzUHHovGPwiaIK70duJcRQ69KOlhQUnvglVG0DwqICUkW+sffrHR8Tjbp5/QveaQjP7BAIpM5Zd8W1fzby/c8ZcpurQ4o3NWVmdZ8+nmYhhONJomNgbpIjMP1dIGbxETLN1rBocuy7UHTVjIGfgAS0YfvL1FQ/94GjNmDlnXP6Fsh9/cubck+GxrHKjeboxbrQ45ucPnWboQfZt+NXBgfXPPtJ5tM6pud95y986q+Jn/twOlY8QtSubKyKdb2HJfpLwpfizYSBnYYSca0ziAwH5jXjsqu3WS6iWBpBLaTUl9v5529M/+tREnPfhghR6N5qSC2/neqju0IObn37gRjr+See9bU6pFnzSkVIfUdMt7DNCXlqGSipPQo2TehUIqLBNaOhxj4BVHoBVHYIcu2uLafns9c88WpmI69kLgJ3zzg/bsfyRXcP1ZV0980Amo+Qer2gGe/uQzxc1efPiOg4FKGFWGvXHuOz7YtdrcGojmJbPPOI7lX/e/Oz3Hx/Lec469+o7amHqrrau2aJxu6GaRgtkjgwn0IToREqTCAyhb+PrKG9+Xhj+HOFn0fnXfj7UM3cauTY2txTqk/SWlViGmIUkGKSoIHZIfXAH0oq99NVnHn3tYIfqWXrJJ8qe/LezFp/Gvb0iCSDuf3ZGaSr/kcknsVLIg6a+a/vGpx44JN3r4CCF1meSMNP0IpgKmcDW0bf+eRRN/6aNz/zw+3Tes869+KYgSn24aitvzRe7kTbboKXz8PQUU/xIbprypdxJ53vw7Crixnx0qkPIGdJDuuL+08YXfvbTIwz5Mf/6pAIpC857x3Vm2nQlU3esuqOYamz41bq59tknfjSWCT/R0V943ttPHq57/6Gkixe4sQF6WYYkraiTcRLg+SFM3RBKUZTekGWQuwpL2ZLKgwwuv1KPCX1PIYUJvwlmKFMgGuNEpm+0t4bI1LM+OftziOy80CsXS2h+ITcWzvT/ohiswmdKhCzUS3ZXUsQimqlIkVAvI1BEjYBuqQ/ZuHT3+se/PqVACsWmY+nlnw7N4of0wvSZ2faZCCSdM2xE89PNFCzLgqobwiuB5ALZDIyoAKJBjhYS7ArLRIc90tTjqaQQ0GQ99Cjghrt0bDHdy7QGvrFh1cNjAikrvv3WV5Z2bD4lRxLEjcVQIkE80U+L42R/JxBIWXT6Bf/fYNW+I9faGUqSpvlRLKlEQWow9UkRS5IktmaVJJlZKfRIjSRhpdp4UPIjUyafWymSXceJFFWWAs/X84XM3U7ZvStWA7mYb+1f9dP7y0d7FOcsPecPIs38mKSmApWc2hRdaUrNxrFEQj5UUeH6hO9aUejUo9irvbH9jZU3He1za+5/zrK3zXG9eKaZznzTD+IwnS9Wh0ZKZ7n0vkuloZkGXNtiYRmqOlB/gixFLzlWLRWF7pZIcT6aCdPDa1f9ZHCizrkJUuJMgSWIJaR3SxBzko4X04L6l4INb+dayLWdD2xZ+eObR59D12lXzfVj+YthLJ/U2taV7evtnUN06pSZ4cQhMQyoGtPZUVwburZsqNKvLKv0he3z85tw//17JOUm6sJG7afnzKsXhHruT10vfoeqGU42V+ja2ruzU9UM5HIFZlJQ9Y/UxwickIrZzO7OVx2rnopC/wuQ4l9sPwJj0f1dwvzTL7wsVox/ilVDhapLsqzIND9pPUErFqpEhD5Ez4hvB3697gV2eWTHhlcuG0tIFp5xwf/yoH0k09Ku1i2f87KxJEUNinocS9QHLMVyqMkqeSEFVmh49rWrV/+anIkP+Dnp9PNuGKy4nyl2zVaDMFINVeOSBBPXiNInUo0kA0HxjGLXjuSgvn7D6mfefajrYM+61tZy25yTBWVTS7Eal0RVUDIXJRAX6ZAjFQpVPyQfveueQ1au3bTlhUcYpDQ/Padffo4VKF/PpoqxZOQXD1bcVCqX5zEm4B8FLhvTZkzlOadWatFj/wuhU/3N9td/ve5Q53m8/n5SgJSll7znMifW/6/l+ZdolNUPQhRbW1lWrTo8iELGfNWqlAazaflja373yMpjHeyeM666Rk0XF0tG9uM1N+5O5VtRaOlEEMuoWR47zrMiRRzBV0Wju5nSYdctbsgmWjTd3KWhYeSzuT1Usd1StntACpXPuczZyKbtrYK7p5lbtNHRZ3SDN5VJhYOtACn8Zm4spMUimh1WGyBFlyO45T7kwtLda5+ceiCF4rFkyc36QFb9hZrvvKClazYqdoBY0QSIM1KQVZVfDpR5LRay8OzabpAixmhv2td4AAqP5gFAim73f33Tykc/PJZ7IQEpY4naJN3mBAIpk3QETsjT7ll6+QfzhULa8QI5CuLYMFT4UQDXqcu6oa3etPKJJ4/mhR8OSOFnMek2xQ7C/jVQ6tvv3/zcI+850HktWHCN4aSDj2QyeQwPD8f5fAaqYUiVyojU9/LP//FoXs/h7HvW2W+f54fR9ZlMThoulyNDT0kyeXAwbTtSdFXuXbfih985nH0l35m4CBwMpJDjPPXBRZHJCWYtCJGBh/51q5CTajdufOnhBw90Ju0LLj/TzLVe6AZhZBiqFIW+FIa2nFK1nZuff+i+ibuCY7un4xqkXHrpper6esuzkZI9I13sGlXWVNmnghbPhi7Tgw9WZQS+VYIeu79uz5pfefmX9z9wbEML4Oablfnbgv/pRsqHS1a0pGfuYuipPBw/Zq31gHC5brKUI2c8goCrLORgT+VRysjTYpc+YqCaTfYMH8TPR1lzsE9jw8leXPseQPJ7DubN4MScaTxMkBLDLfdOaZAiwvZXcvGMV3/tKqkL551E0qAKNzGS7y85+iqaxuNp1WowNcoqkQvuHiDZrKawtOURF7z3ntUJSDnmd/nkPoEEpEzu8UvOfr8ROHyQQjZ9NoL+NdBq27+3+blHbklCmkRgIiNwcJBiM0ghzxcpUqGFAqTsWrsKeal+w4aXjh6VdCKv8Wju67gGKXPPuu63JV+/sGPmItYINzMFVOsWUmYaITUGEc2FXDWjgP087PIgvNIgDCVAWBl5LptSPrj6N99/+WgG8HD33X3atbfVvPhfoGdb04V25IudgE6FZg2SZnJfCVGACJgQoCBFLyorN5W8moCj2eswWq1mdKMnnc++694DAhReJAu5QFFJIT2LphlTQxWMKylCK5waA/1SL9G97lnzxNfvONxrPxG/N2fOpaY0e+4T9ci4mPqQvFhBrBmo2D50M80Sp8S/JpMwji9jlNGUr0ZDbwJSTsTpMXmuKQEpk2eskjM97AgcLkihaooRWfD634Ba7f3e1lUPJyDlsKOcfPFwInA4lRTyfCGQooQhspKHXW+sREG2EpAySnLqcGL9pn5n/tlXXRCbHb8zW2chMgrw2M1Uhev4nKUmNSPqqqDqAYnFBbaNlpzJnD7SsHZrwxju34HOlvQDfm1kUI69Ozeu+ulR5xAfKkg9p7/9k6l88eSqG90u6Vk129rDzeumkWYPDjOVQ6lWZx4vudaS10nEtvPNRmz6mzq7iIVMIENI8O3vI8DJnt/t6+QhM0BhD92DgBTRPJaAlP1E+OablelbpV8FavbC7tkLUQ8AXzZZspL42Nm0ya6xe4OUJt1LaO4L0Dn2T1JJGXvski2bGQ0iSItoCK6+MGMTPyDlIAlxFEFSI4SSx1KjiNrQW5uNf3mwfNz4pCTjmUSgGYHDASn8bpRkaLHDIEWq7bhvx8qHbk2imERgIiNwcJAien59eu6SQhdVUiQP/W88j7xq3bDl+aSSclxWUloXnJv3Anlg/qnn6VK+C2VXQWxk4QUxVxrIcb3p9eEHVFFR2Tk18F2WijQ08g6pIp/RWdpwaMdmaJLnFk3l3xF5X1v39MOvT+QkHMu+Zi6/Zn4I/c5Iyd9ad6JsW+d05Irt8EJyT9UgqTprZ5OpEDdc88pB6IALjlAgpP4aLvUHPIcGgPn9akqTLiYk6xSQ6WgoeiZYgYosXOkP/U6AFFMOme6VVFJGRXv5cq3gdv40U+x+S9fsBRi2I4Bc6mMhXUrKKkT1UkgtqNE3JCy1SPlGCBiMh/KVgJSx3H3JNrsjkFRSkslwAkbgcEEKmRzrkQOnfy2ket99O1b+MAEpJ+B8OJaXdCCQQupnBE+oCZlBCvUGk2+P5GHnG8+jRanesOX5x46acuCxjMmRHPu4BCmLL7y+u1zDjq55J6MapxFoWZGdDiM20HOsCgKPKidZMnvlagGZKKbSadi2y5UWEs8KfJvdZNOahMgqY9e2dShmtAiBdU+sjXx48y9/KRwPj+FnztnXTvO8+EPtnTPO7R0oX0tOty1dM1FzY8SqyVrYLH+3F1BpVlUEXhnbIrfRfM+65lQtOQKQEo3cvebJb0w5da8DTpObb1ZmbJNelDOtpxS752NnyYGRybG5VtMRZTdIYalE4VjMuJO07MdRTUlAyjG8eU+EQycg5UQYxeQa9olA08zxUOpeBFKMyIHdvx6o77ivNwEpyVya4AgcHKSwzBd8lm+mhKUH8jrrW/M88pJ9w/YEpOwlHz/BQzP23c069e1FtbV9yCj2SKHZAkcyBdKkBiPXhWlI5EACz3agaCl4PpknGmxmJCsqHN+DaZpwXQcaOcAGDutPm0qIoDYCqzoM8v+wSzt35MzgLzY9+4u7xn62E7floguuO9sJtX+pOvE5mZZOtEybCTdUEcjkAk+mkKTQLQBL80O0jGZTdvNnuw0FD4BemsLErGkey8JHgEFK3JDJpQKK6I0hMyiqpESh6ElxyzuRjYbvXjNF1b0ONNozl1/9kW195X9beObF0LIdLDXoUs8POxNTxPeoUVJEmUbTkILeW3HtyOYTz3nyIwgjaLK/W4JYt3d+fdPKxxJ1ryML59T7dgJSpt6YT4ErnnvezS+qbTNPjzJFuHKKNLwE9Zncuck/pCHjv6eSsgGo997Xu/LBpJIyBebHm3mJ7YsvzKEwq9Ix+2TUI2OUBLGQat4DUihp6SEtOehfszIBKY1BOi4rKd3Lr0u3zVo0YstZ3VeLcCUdQayBdO7V2IMa+dBjUr2KWANdOLrvvXgXCz9y5CU+tc+L7aYLKme3I2pmdrD2lacwe0bHGrdW+Xy2U/ru+kcfdd/MCby/Y80847LrZSPz55YvLTPz7Wa2tRs+dMRKFl6ostNqLKm8ANa0EFa9jHQ2wz4dZLyoyopovDcNNpqKAqJxkS2LoHLxH1KhorhF5FLadLsXi2mieoUgkCKDXFEJpMRhAF2J2KwqF5XvXvvkvyWVlH0Gr+vkiz5V8dJ/PXvxWTCKs9BfsaHl0gikCH5Q4xdkxjBh1zxk9ByigEDhHgnpsc47UnOXJQ1SZCMr2Sj1vYG0P/iN9U8/OiaflMTMcawjMQm3GydI+cqDI31fvvf1Q7ouT8LIJKc8iSOw4MIbX0Sh5/Q42wlPSbMbOoMUyrbxh23v+J2oRS7cnRsgV3vv2/F8AlIm8bAfl6fevvj6HAqZSsecxbBDE9Ay8CLybIohxw6owTqMaV3X6EmRXfSvWYUWKelJEYnc4/Cz/Lrr0n7qlHIlNNRAFU3zsaSxAaIS+lADFypc9hKx975nggAAIABJREFUucKwT+N4wzeEL7DhsC6cScELbv4QxSn2kDEijOzajvrIMDJGvFHxa/+4/dmHv3KchEVaeOkNn6o50gecUJ9f7JwFM9sFN1AQyzqCiCQDXKRSBkAmkI7HamD0J03UN6sGjUxXKA6URGIzSOHPQgBEltgJrCFbTPLGvw9SKG7kcUxmgeSTUq8MIxuW7l6fgJT9TpH5Z7374yXP/GL7zFMQpVtQj2OEJENsxAgClziI0GIFhpRB4HrskNn0uRnrnNsNUkIXWbneACm7vrH+6ccTkDLWoE6V7cYDUuoz8ZXvlxOQMlXmyiS6zoUX3vCSVOg5Lc50cSWFTHdFj6UAKcQeoHUD9XzqkQuvb1MCUibR+E6mU22ClM7Zi2BzJYVAisLrMVrBxnIMUvdqgpSc5GPnGlL3qieN88crSCG6V9w+bbjQvQCDVgzJbBGGeUEEOfJhKjG02OcKAT18qHTLnsG7P3sUk1immABJA6TwQr0BUmJqaJZ8UN2gYOpsDFkv7YLsWTsKaePPzKr5o1Wrvi6MSo7hZ/GF1+fqbvyeUE59wY+0djPdgmk9c2C5AaR0Br0Dw0hnslBMEz51uEPmigpVU1SZsuxEMIqhyNQkHwogQ98iGlnDwZ4WyglImZhBnn/B7Z9CquuvzWI3S0w7kKGalCmJ4Np1pHQdSqhwY72sCsnn8Xz2B1Ky4cB/rH3qsT8ey36TSspYojZJt0lAyiQduOS0DxaBky5414sodJ+OBkihJCdxKag3kBytiAlNICVQVE54en2bWYJ426ofJBLEydSa0AgwSGlJVbpmnQQnNBDpGXjhHpDSbJwnqwc5CJCRCaQ8hxbFfvfmVT/54YSezCTc2TiXR0fnimeecX33kOPtWHD6eagEKnw1g0DSuRGZ+i80cmRn2dyYCgG7P/taTrC54UFACm3ouC6KLQWMDOxCztTQms3AqQxhZFcvpNBeAXhbU2r0d2t+9/1j7mRP57vk4lv+HzSjtVypfzTT0oHAzCPbOg0Vy4Gip2H7IVdVwlBqiAzUhRJaTNQ3UeRulrxZyYt7Twjk7QEp9C0SKmCFr6SSMqZJPuPsW19XMp0nZdpnsixxzQ1gpFPwQ4/ls4lGR29K6jUa76cJUuTIQ0aqcSUlASnjjeoU2X78IKX3y/e+PmOKRCu5zEkSgYUX3viSVJjBlRRPItpzY1HIawaxUqD1ga80+lv7NkKt9n1v26ofJiBlkozxZDlN6kmRCj2VztknwYk0QM3BiVRqRWG6F7WtMp2f1rUkQay42PnGKvZJSSSIj1O617zlby1Yob6ptWdhUS5MQ8kFPOhQzQzPS8eh3LSEjKEDntfoqRAPHfqMBitUOWk+lEZPavoqVWAUw0SlUkEulYZCNCjXhU5VYddFNqVi27Z1SOkxYq/ySEta+fLLv/juz46Hm2Pe8rfO0s30PwZ68d3DdoiZcxei6gTQ0nnYgYQqq5zpLCDAVLcwYOFbAm1KgwJH62TqbUlAysSP6EkXvWu5G2d/Kqe7Wgod8zBQ9SAbKciqBC9yAarg0TyLGipr4ziFBKSMI3hTfdMEpEz1GXBCXv+ci977MgozTiWQ4ssGJ4OYXkMApUH5oqkfyhEMOKKSUu+7f9tzP3zPCRmQ5KKOWQQ6llyalTNdVQIpVmRwT4oAKRKDFAIrJAxFlRQlcpGWXOxctwoFqZZIEB+vdC+aTfOWv+3OrYO1zy8643z4Wh6BkoEHBUGsQFIUSLGMOPBBORLR+L1HI+n3PUEEBWq0ihKBFCr3+pIETTWgSTLsuoWMqiPwfOiyhNh3YJoyDDVEf+8GeE4ZOR2/8r3qWtf2/0//y0/Uj9nMbxx40TlXn14LlD8eqtofzLd3G2a+HdliB8sX+7GMgMpPJCpAGSRWuyM1qMa/OVCin+dAlRQpjKFISU/KWMZ51rKr/spB4f/2zF8ON87BofqfQproPqB4iCQfSqTvZbg5luPsC1LKO9cg4+/6z7UrHvvgWPaX0L3GErVJuk0CUibpwCWnfbAI9Fz0/leklu5TqHE+4FWCwiI6gtK8p5oSyvRbDx5XUnbdv23V9xOQkkytCY1AE6S0z2nQvbQcCyARtYXEm6hBKoAmQPTeIOXGLc8/9uCEnswk3NlxSfdqxnHOmW/7fmAUbki39UDJdMAi6lesQDWynP13bQsmmeU1QEoTnPw+x//3QQo9rLjcK0nwPA9pI011FQYoGvVqBCFMndzcfbhWGVnSMKYMuGehv3crQs+K2gqp/5eRal955bcPjxzrse867apM5Lt3pYqdmRHLv7p92mzIZoZBnaybkGSdJYyDSEJMZpEN4EIeKQTymiCFaHTRKLpXAlLGN7LTTr36R0Zu1vXFaUtg0+uQlNO0GA7qXElRqIGuYbg51iONBinNxvmsP/ifa1Y8koCUsQZ1qmw3fpCy48v3vt4zVcKVXOfkiMCsi257RWrpOQWZDgSSsVvynfozqWmeknb0/qf3niYRSNkMxep/YPuzD9w8Oa4wOcvJEgECKch2VTtnnQwrNhGPAimkVBsr1DgvN0CKh7RsY+faVSgo1Ru3PJeAlOMapNAk7D7tqh8jVbwu29oDs9DF3L2K7bPal5lKIQjJ34O4W/s2z4+awuRTsZv2JaouBFJi8l2hpnJNg+/4UEjWV1IQBAHSJhlDWjBIfSnwodKTLfKghj50ReEG/k1rX0NHS2pAkfxve9bAl7eserzveLhxes665pog1v421lKnUt+KmipANjIcOy+k6pEGEFAh5B4Ge0kQN0FKKGmsNpGAlPGN6EnL33rq9qHw5blL34LYKMImsKgrqHplGCkDkk8GTvuo0x3hIY8CSFm9pGPz0qzUK6iCJNapNMQWmv4uVJajz3H/BDnCYE61rycgZaqN+JS43tkX3faKXOg+Bel2hDKBFMEaIJDCywWWyxG+YEbswe7fDKU28MD2ld9LQMqUmCFv3kUKkDK92jlr8e+BFIV87ljdi+YmIFMlRSa613Pkk3LjluceTiopb95Qjf1ISy6+8SseUn9SsmOlo3sOJD0DSCrTvyQ9DTeKYFsuK1qRchUpJskyqScJAEP0JkFxoiaMUKh9SaRTTTWYPSZ7zcXiaLpYRN8VhCkoMaCSv0hMsrwS+66EXhUjgzugydGwFrv3SkHljY3P/OSrY7/aidtywdnXvmfEdv94qOK8ddai0yCn8tCy7QglE3UP0HUTcSB6eqIo4Ae4pgBhLHHFihrwEZAC2h66V7UyjFxcunvD44lPyuGO1Pzlb/+DQOv4r0L3Ilgw4akaqoGNVCYNyRdKM+P5jFb3yikWN86Ph+713D1Xr15UXL80L/c1GrwSkDKe8Tmutx0nSPnn+0s7/uE7bySVlON6kKfeyc06/+ZXlEL3KUbLdHixQq8xJjbze59ld8Sjjf6tRh6i4V5Elb7vb3nuvpumXrSSKz6aESCQIuW6q12zT0LFVxEraShGBq7vQZNoLRrD9iNoqgwl9mHEVfStWYlW079hy7OP/eBonttk2PekyYOedsG7OwM99adDFeujdR9ts2bPY9UOR0pDTeWgqiSnK7GsaywrCMOQf0bgJAhD/jd9WFmpIUPMgIYAzO5FYqO3he1ERJaFFcWIy0oPtFhmkEJ/E2CRpZC9LzKmzC72vlWCUx2CUxnc2JrVP7pl5aOPHg+TYMG51yyxY/NqNdP2MTvWu818B1K5DtRdkl9WROyI5kUeNDIpTskMUiiO+1ZSEpAythFtXXrVxvaeJXOVXBer1TkSYPsBTJXoXmPbZ3Or/YGUtN//zXUrHv8fY9lzAlLGErVJuk0CUibpwCWnfbAILL78vS87SuHUVGEafPZI2bPUEaqWQlWRjI/V0IY3tBNhte/BLSsfuDGJbBKBiYwAgRQ131Vt71mESMvB8iWEZOZI7/7QZ78/N4yYtSPHHvSojp3rX0Sr4d+47umE7jVpQMroSdN9xhV/GQbSX5jFLkPKdcPMtcF2PSiKBs8PkcnlOXPiklke0bxkqqwIzh89q5iPGgmajUKN+Lt3HpA2LAMU4qryd8kRvNFcTrkYlbiDtB2rMkUIYg+qEnOjvWdVkDVUlAb6UO7vRXtLdoUcBf++YcV9d03kpB/7vv5KbjnlmV8o6ba3zJy/FKU68SEJ1af5OsPAg8LXrTBIIbqXHGF3JUVTItTKw8hGpXs2PvFvd4z9PKbelmdceX33iJNbpeZnTEOmjQ1KI1nZrTQznohMNEhZec/Vry4srl+SVFLGMyqTZNvxgpQHStv/4b/fmDlJrjY5zSkSgZnnvfOVSC+combaEMsiWckfEpOJgaBBsTWkGGrowRnqheKUfrT1lUfeNUVClFzmmxSB4rzlBaTaStm2GUi3dMKLZISRzOAk8G2oKiWFZWi0HohcKH4NA1teQ87wb9r+8lPff5NO87g9zKQEKRTN5cuXa/16oVM1ZnxnoOxe3NrWASOdQSqdQ83xISs6ZJV6MAhoKGy5Tj0o7P3R+MQRqSk0Mtmczib5q4ALwQxOaMGuSAhZV11IxVLVRWpUU2g3mqGiXC7BNDQUyeW9VkWKtNclCTu3bqKaBEw1fiNyap/d/Oz3vnM8zIT8wst+qqQKV8xbchaGPR2xmkYYB7xgHl1JkVSN6V6SHEIKAyQgZXyj13PuO/4JRsf/Lk5fhGEbyOTb4Hj2hJo5Nule46mkJCBlfOM8qbZOQMqkGq7kZA8vAnPOfOuXjWLXGbKZlSVJNRRZliVJiqIojqJIjkJaEMqSLAVRrCOQotqI75YHHl734uNfPLwjJN9KInB4EaC16lYn92D3nPmpGEY6gKykU3nZce0IkRvIqiqHoRJJiqzGIfU921a1f3Oc1cM/f/npXzxzeEc5cb81aUHK6CFZcNFNl0qK9n9qtne1kcoYRraIVLbIxoaqQcY5MTuxB9TDoqiQFOowIaNCQd2SuRRMvSdE9yKgsqeaQt1M9B4XXisC4AiQIirIrhcgm0vDc1woERC6LjLpNC/qye3drVe4hFevDCGl+k/VywMV1Yg/uH3FQzuO4bSS2hZd+njLjIVXqu0LYMcpBilEhaOeFD+MuZKi6AZi6plIQMqEDNWll16qvlFtqU+fe5puhym4ko6IjDfH1zePpJIyIcMzNXeSgJSpOe7JVScRSCKQRGASROCEACmj43zSxTd8QNbTH91Vspa3T5+FUElxc72kmwxS3BAIQqoONErADb1ibo5vvLAFABndnyKO0KS10u9FH4HMvMKIcA0pIIWEUohbqLNCGJkmplMmykO7kEnriL0a/PoIhga2o5gzv6V4zlc3PvvjY+JkTwvmDVaHm5l5hmzLOe5JIZBClRSPAZ0KWdMTkDLBN/Gss9/xeU9quXPajCXcm2Ihgt+kIozxWAlIGWPgks12CyM0Oa8kCcKJGFBFmR56qqDMEj1WjRBKHkIYQNSG3vpM/HNC90pmURKBJAJJBJIIHKUInHAgpRmnxZfe9raBcv3f9EzrHCXdAj0jZHgJqPgxe69zFz0rfjVqJAQ8RK9J8yfCxZ6/u/tDZlB7PkQZC+MIuiaki3Vd5b+p54Ua0h3HQj6ThVWvQJVCpBQZUuSgPLALeUOya7s21YtZ7R8QSP+5+pkf9x+lcd7vbmcuv3GT1H7SHOS6oGgyN86TMCP14JAEMfXyJHSviR2RUy96b3Fnub65Z85p+TpS8M3UcQdSnrvn6tcWFdefnPSkTOzYH5d7Syopx+WwJCeVRCCJQBKBJAJTwOVg5jnv/kgtwJ/40E8jGliutRNmNg8/BizPB/VdEBCRuSFe0L+Y1tVorBM0rz2KYEQFG/2h5ic/CLgxL6K+jobkMf3ctm1omoYg8ISKCDeiC0CDwEfsWVC9MgZ2bIDn2iOtLZlvbnr6wY+9WRNzzrk33VrRur+T7ZwD3TThejYQ+VA0A6GsI4hirhiRihnCADo1zleGkA3LSeP8OAZp8YW3fqnuaB+bNm8pRmIVrkJKMw0KImexm3Ms4uqeKPbJXMlrKoE1FekYRMcSZEmDFLqYiJ6UBKSMY3An26YJSJlsI5acbxKBJAJJBKZMBE7YSsq+IzjrzGuucyB9qdg+I79rpDZ91rx5bG5Yi3X40KCQJwg5rYcxq4SRiR17q0SiKqIoEqsxkMQx/VvXdXiBK76zTxSbC0muzOxVdxEASKiFSSC3dym0YCoRfLcGxxqBNdJn5Uz1z0PPvXfHsz8YOpozceZ5N3yghLZvtc88ma/HsiyoigSoGtyIrksmQhviyIOuSkDgwq2VkPHL967/6VffdzTP7UTe96Ll17X7krGppXte1jaLGHapna7A8aYqHKIQuZQOx7UZutDPQ6Lc0GgQmCYpbeIYMnaRWK1mX5CSDQa+ueapR8cqQZxUUk7kCTj62hKQMlVGOrnOJAJJBJIITLoITBmQ0hwZXiCaxocGBkt3plo6c8WeeZDMPGzHRxDJMDI5OJ4PTTVQr9eRMk2mcFWrVZimvlu+WNU1BisxOW9TdYV8Rbj/XiwiuQIRR5Abnix0fFpkRlARkYlkQ2VMRQxTlWFVhmHqEXTJxfZNa9BRMNZVBnv7W1LKX69f8djjR2NmLXrL7bcMRNnvtkxbAFUz4DjObpDixRoroiGOGKQYioQ4FCAl7Zfv2/DTr956NM5pquxz6QU3frUO809a5p6KIVcGxTtWNCGVGREtMIbv2VBUAU5CSWnQDlVIcQSVzckiRAlImSpT5uhcZwJSjk5ck70mEUgikEQgicC4IzDlQMruiN18szJ/e/TVqhfdVnXC3PRZ85BvnQYnVlB3QpiZPLWSw3VdhFEE0zRRrZSQyWQ4203mkIZBFRfqaREgRQCPPf0rQq64oRZG32LfFSAkOWSuUQgHe8+qo6WQg1UbYcnijCkhrQG9WzfCKg9Al8IXimntH9f+9qEJ9VuZfdY7vukX5v+hUeyBrGhcJaJKCvl30KJZYh+PPSCFKilOPQEp477reAd/JXcvf7lSmH1KJkwVUbICKHoKiqwijkIosQfEASQ5PiBI4XmXgJSJGY6pupcEpEzVkU+uO4lAEoEkAsd9BKYuSGkMzcwzruzWjdQf1d34/+iZYsqTUqnOmfNQ92M2fJIUneWLCZzUbAupVIoBCtNyiHZDIIRFikXGm4FKo5+FMt28kGRZY+HDQnKz4ntCLkwOBCVMIlMphUx+XOgqUCuPIJ81oUQeqqUBWCMDyKfUF+F4/3vTsz/6zUTMrJ5l1/jmzDPVKNUuqjtRxP4ufhzDi1XIJNdM0syhB43oXqENp1ZB2i/dt+Gn/5ZUUsY5CMuu/MBfbLfUv2mfvRg1nxxoU0ztIpU4OXI55jTXBLD9/UpKAlLGOQDJ5om6VzIHkggkEUgikETguI3AlAcpo0dm2RW3nD1ixZ8YqDg3dUyfg2xrByJJA1QdlaqNVDqLmuOwNG86nWV6VLM3gBaXeyuBiQqKhJBpX6Mb7qknpUkNMxTKnIMrNgRwUpk0XNdG2kwh9B1qqEdGl6FHLqzyIHZt3YSOlvzP5DBYHym1z2966pEtY5ldC8+68rZAbf1vc8YpcOQMgxT6UGeOF0UIJJ0rKXtASkwmMAlIGUuwD7DNnDPfdvWuIP3YjEXLEMgmfMlgJ1pJkiCFRL0TGyYgZQKDnuxq7wgklZRkRiQRSCKQRCCJwHEagQSk7GdgFpz7ziV2qPxHIGnnq2YWiplBW9cM+JECO6BKA/0BwjCGqemNqoiMpnoxOdVTlpsqKQRSiPKlCJGwRpWlCVIk+J7LYCCTL6BSrUMhj5Uo5gw64YaWbIYNIXVS2PJttOZMlAf6MNjfByWy/KIR3yfFzj+tefbJw/ZbaZl//vt1M/etmSefIdekFtjke0CmljI1ZocIESOSTMSyBIkatCOqpDRBSgnpcOS+DU98PamkTMBN3Xn2Tc+nO+eeoaSL8Nj7WIOmkYmmxVQ7alFJQMoEBDrZxf4jkICUZGaMMwJzT7vi4tgwvgBVO9WN4BlGKnKsmqlJ8ZcUv3735hd/uXmch0g2TyKQRGCKRiABKQcZ+FMuvP7KMFLPk9LZ26tOvFjSszCL06CkcnAjhSk4pAZGVRSmcjWiSSCF/EZISpa1vCKihTVkjiMhN0smaWQYGSshNF1H1bK5L0QmellEzSwKdFWDZddgqgqk0IehxAh9G7occyO7a5VRHuyFLnnU1P5gHONDh1IEa1t02fursfLteSefAQ86YBTYXV6WVJHBj0MGXQRSCKzQdWA33YsqKQlImchnxbyLb/2pJWWuyHfNQSCn4ZGJpqIh9j3INGkionsJuMtUMIjGefoV9zslPSkTORxTb18JSJl6Yz5BVzz95IvPNLPFv/Uj7a3ZtumIFANapoC65cBQY1SGdqAtI8WVwc3f3vr8r/5wgg6b7CaJQBKBKRSBBKQc5mAvPv/6P5LM4sd7R6yTWqbNRK5tOqq2C2hpIQ9LC/sGNUf4WggtL4XWkQ2AojAfjBaZBGpIDSxCpASwXAvZbJ4BD1VRojCGrpvwPDKH1BH6HnureE4dOgEWqnYELlKmCoX+36uhNtKPemlX2JKSvq3H/tfWrnjo2dGXtvj86/5H3VM7HNn4fOuMeYBZQCRR1QYIIwmyrAq529AXtDU5BT8K2YF+D0ixReN8QJWU/0gqKYc5dw72tcUXXt/dW5V2zJh/GiIjDyfSWVKYTEZNTUUUBo259fsghWYcActEgngCBmKq7iIBKVN15Md13TOWXbpMUvMvQMuhY/o8OLGBWE3DCRWomgYp9qBLFmKrDzs2vIi0VHuy79UXrhrXQZONkwgkEZhyEUhAyhEO+Zxzr7/Vg/H3Tih3p4rtyHdMgxOSMbsExTRRrljIFFqYo0M9K5qiQAb9IeqUhCiU2HxPNOLXRLYcJGXcNI1sNiLQVvRdcYJN4LPX6VLFhrLqMqlBOYicCiKnBDm0q1rkvCGHoRkGoey4fuxG6ilath2Z9hlQMm2oh4Bl+zB0lUGUUCWjDH3ExwphCJNLqqcELnQd7JNi1UvIRqXvbXjsG7ccYeiSrx8gAnMvuvVrodn2IaPQjdgswAliBilCwlrQvZqVFAa59C+qtjVACtXsJtLMceU9V7+6sLh+SeI4PwWmbAJS3tRBnr384un1yJRSSMGW1RhRVaS0IkP8HeuSJHlxWnbjKPRlzUCw+blf7nxTT/IwDrbwLTc/WAv0d3dMXwAPBjw0eurklHhvRC6UuA4jHEZBc7D2pd+iI6tdvHHV7357GLtPvpJEIIlAEgGOQAJSxjgR5p1/3Z8NV60PVPz4tLbps6TWjumszmSkW7CtbwCpVAF6Kg1q6SAlMFXRYbsOUqk0Z5r6dvWjWGzhygUvOjl7HlN9hQdFJmUxqtAQsKGFakMRLGZTPwItQuqYAIYi03YuENYhBRbk2GNVMDkMEQUxU8igprgc70KHr+iIFFP0oIRBw+FcFoCnAVICyeDjJCBljBPkCDZbetltf7plyPvX2ScvhxWZqHohisUC+/SQqBpNjogrb3t8eGisaL5Q39BEO84nIOUIBm+yfzUBKW/aCBJA6eu3NrdMn6VbvgSTqueeJ/y2iGrbsP6VohCaRJUIH/1b16K9YJy7c+1Le1XG37ST3s+B5i27cqGl5dd2zlkKJzYZpFBSK5A1BLIObqaMA6ixhYIWAM4AUN2F+uDml7at+tmyY3nuybGTCCQRmFwRSEDKOMdrzpmXnpdqbX9P3cEf11wp29E1F+lCF9xAge3F3F9CYMUJfKimDjf04Pge0tmUqJ54AhgQSKGXE2XOd/cbMH1MdE6ztwo7jxMpS2m41hNaCaDI9F4gBTEfkuSJDDw3vMeQSOZYViHJOiJu+JfAsISUu+QYckSN/Qx3dldS6F+/B1I0mSWIk0rKOCfMfjZfcM01hux1v+TprYuN4ixYPgkXCMrXwUAK7Up8L6mkTPyoTJE9nuAgZf5Z11zIzzNZiaBqYlBjRSIdQzWwofsjA6+/+Ot1b8Zok9y9nG3f0TV7MSq+BPf/Z+9N4O0qy3PxZ81r7fGcfeYp80SAhBBISMIkMg8ioFKn2tpavbWt9bZWaeut9rbaWqv/v+1trbe2OKGCWEVAQWYNJMQwJYTMyUnOPO1z9rTmtW7f99s7CRg4JyEhA2f7axOy11577e/71rfe532f93lCwFA1YRBMAEWSeBeWowAahf6SjR0vbECdJV+855mHj4ns/LH4nbPOvW4t6jpXJ5tmohLr3NvIfYyygoh8nqrZT3q2aJGLtBrDHetDZaQbZlT5rb0b7/vGsbiO6XNMj8D0CJz+IzANUo7RHC+58spkMW98tlDBx2WjXs41d0E2U5A1E24YIdZUlAMPkUbPR9rMKcKMoYYKFJKdJdhBYIUgCHuvCGsVyp6LKkrNeZweAsKxnqot1FhNn41J/YuM/+RYGMUTAApjKJLK1RTynKTKiaIo1JOPMPJZQUxRqFlegCH6s/bdBFL4Gmp0rwMgpYBUOH7nrgf+bZrudYzWDp1m5gXv2han2xfouRmwAxmypiIMfQYpgup3ULaa/qs2T9Mg5RhOwpvxVKcZSDlzxVVL7TD4K9XM+NAttXv/wM2UoCGAIskaYgqkSQskpARNGS1W7NQl5O/4vtcQRMHgrmce+8jxWgZdy97WHiZSvYmmLqbcOlF1741416/utwRSPK6kJCQHWzf+Al251CU7Ntz/xPG6riM976KL3jXoJduatfou2CFVT1SQWAwLwXB/pvAK42RbGEFxK2jJGNi75Rk06P5ntj95x2eP9Dunjz/9RmDJ6tXNlbL0FdVK6rKsSkHoR4i0MAQUKYZMAjKKolJkA4X6d8m2LpKkWJIkGYEUQY2jWA4jWnTENIiDmIqScRSFkRTFUhh8eu/Gn2w9/UbuzfWLpkHKMZ7vOcsvz0Ku++dIss43UnULI1WHYiYQUzNtyTycAAAgAElEQVShacKNIkSqirLrQdUsyCGBAwFSWLaYNnbORb38VSWBMTgh0FJj6mkEYKIQoRQyQInIMZ65zXEVxMhQJWqKJ7QT8rFS7AuDSYqAY9H0T0HwYUEKUYpCFzolIbmSMg1SjvGS4dN1LHvbd8NU22+o9Z2wsi1cbaPMKsKAA4BpkHI8Rn36nGKroSqsGAtSjxPJCWFWSz1QRN+hp7+kkoKhx9QeRA3oK3fhKz8Y7/nyHVu7TuRIzjr/0lbTqntvyXY/byQymhdKsFINKDkecs1tACkXElCRNa4mc+WCBE1CG3BGAb8E33Uxnh9BwjDcOHAHLEP6xLan7rvrWP4uqqSEqdbeuva5GPcVxKoFhUxa6Zpo3EnynURWIhcmHFhw0LPjGSTDyiX7Nz1y0oCUzvNu3Cs3zp0ZGA2QzQw/kyR6/vCaoZ5GUf2XJA1yKEHyXdQZMvp2vIBGw//z7Wu/9fljOa7T5zo1R2DW4uWbPbPjTCXZBFXVEFD2IFYp5SqsGhSFqfK1yhztQ7XYiMyvKUlL/xMvWoOktCrYhhwFSQFMFaHjFKLyxEhZVYKPwS+PDmx++r5Tc8TenFc9DVKO47wvWPH2twey9Uehqlzixaqca+lAoBrwYhleJEPWLcRcUhFUK44J4lgEp1wdqRrVH7jGgzck35ZU+aBKSRTBh8f9CZSQ45ucZY4JeCgMUhR6aJASWBgAsc8N+1RRYSUp0QXzMj+XA5WUKkgxNSraVBvnpyspx3zVLL70na09E2p/26LzUXBoOlSoOklPH3zw13pS6MunKynHfArenCc8hUHKnHPfen1gZm+LtURrybbntM+YzQImMRnwygaMZAYV2+OkTkyS8bzBVnv56BbjXKyDwCsjmUiwUqJvl1ApTsAujcOUo/UqnM/vXP+THx+LxUFKfgO22tt1xnKUYgNQTIS+qJTTHkxVHqb8IoQZO7CkCnY/vxZtKeWkqqQsuPS9e8O6mTOjRAu8UDy/5CpIITYAwRWJwBdltyMJmhRBC2yUhvYiFeX/fOfaO6dByrFYUKf4OeYvu2gkbji7Qcm2Q1Y1jmMoiUDricwbeA0dEqESCBEvYpxUXz75yR08iBkhEnNNmJkShjak0IUUuRge7Oa/I3Ae94LKJwtb1q0/xYfwTXH50yDlDZjmWedefkEA/QtuqF9kZFqRzLZC0dMIFRUuea1Ub76qzpcAG5zVPKhsIKhgArTU/k4gJSI+cBQhlAMGHTFlE2J+HFdVxVSS6qIiCrdlEr2LvFliapAHeaKIB+Q0SHkDFsJrfMXCNW9LF6XGjUbjnPlSogEVx4Nukqmjw5tuTShBVNGmQcqJna3T6NtPQZCyfPkNCVuL/tg30n87FJhomjEXnh9C0Q34gQiQdTOF/PgEkomsEJjgJI2YN5aE53SrBJ+6QRTaOMks14epyVAiF5LvoDw+CCWwEbnFTbFX/P+6n/3pf7yeme9cen1HlMr0pFrnwNOyKNg+TD3JgTy7ttIGHlFo70PnSoqNgZ3PwB3df0lp/7MnTSWl4ewr+zNzV7T6Zg5hKNQrVRC4itiAlsNI/j1EbZbg2wUk1QDD3S+h1Qz/auvjd//16xnH6c+eHiOw4PxLBr36s5qlbDsUVUcQUExSBSekhlqV168Bk9q9e+BGpqPJ46FqnR3HHACJHk1O0EbMG0sYGoJKEaYmIfIrGB7cj9B3oPqFn/c/e9+0LPZJvpymQcobOEEzl171lkSmuSVSUv8CJVHvSQb0unr4nHUCKCkVcFaNEn7i32ovkRkQZUy6Lw9QwmJqoqcHcwyF8QhRuoTyk0JlFbpxKbAVjQ18jkgOIBPlgX1ahJ4YUc5q52cLR8pGMig6SPci2pdLZo5R8c5dD/zLdE/KMV47Cy//vb8YsrW/ybbNBfQkHM9j5TY5DnjDZkB5QOFLbM70Ou6N8yzKICp7TP/hdVH9/ukd5Bivgjf4dKcYSJm59LovwjQ/LMlaKtM2A24ih3E3Yp+pYqkCzTARRTJ7TmmKiiAIOTlDoIRxCSd5aB2HLCDiQ+XP+K6DOHCQtCyEbgWGKjFY0eIAQaWAvr1b0d6c/ow70v/VPZsfHjyaWVqw6vqOUd/qaV+wFIVQh6InEXq0Y4t+Q2ompNtJCUXjfEJ2sOO5X6Izo12yY8M9Jw1ImXvBjbcWtNz36toXwg5odFWu1vP2wJr5VXMw0idQQoRuERbKKPTu6ElIleW7nnxw6GjGb/ozp9cIzDhrVb/UtaIVmQ5Isgo3EFUR6p3lh40sVSsr4ndXiezimVd77jB1nd4UcQ6tRRLFYMEgtn2I4XsuUgkdke8iChwkdDKvjjDRvxu6vW8oskf/ctemDf/39Brd0+fXTIcYJ2guF15w01+4kvHb4448N9PcgcamFpQcl8S+IBsJ6nmHS43tqs6VFWpyZ5BBnN8ogqFpCHxqrJaFpwZ3mlEsGSMgedqI1Ls0RBI12oseFn5A0yOR1L+4igI2ouRyPTuY080vOMUxNKZG0M1M4ETWY/ZJCYpk5jhx586ff3UapBzjtTPvguv/qYDcH2Q7F6MikeiCwaadCoEUmjfKLB0Ar0KimjPAZMYpaVzKTisVjPdvRcIf/I8dTz3wO0dziRvuuGrLouyuM1JyX/XjAqTww6HWszANUo5maE++z5xCIKXjvFv+ZqgQ/cWM+WfDtFKwQx+xLpQP6Q6BpCGu7XfVpIxC9wiLiwC6IsO1HZiWzvspU+ApoCFwIFNih/bYKvhW6N8l+I6PlKlBCW2M9OxCWOr3k7q7Zv+Gn2040snsXHV9hx/V99R3LYCrWUyV0iA4+AEXHiQoocRUTkodGZKLHS+sRYsVXLL/2ZOncb5j0YoFg4Vg25JVl2MiMGFm2zAx4SKVybI3mBvYUA16dviIQw9JzUdx/3ZYXv5vd6z76V8e6bhNH396jsDMpRf3yW3L2pDp4kQtMd8JakRRAJXERKmvVrN4Tem6hpj/XYLjuVDMJDxiG4RAOpXEeKkEVReUMV01IIcK4oAYI0JMqCYqRDp6LPEdS7BkD97EPoz0bENCin+7d9Njt5+eI31q/6ppkHIC52/x4sV6wZr/m9BTfzUyPtHZNXMOcs0dGJkoQjKSUHQLFc+HkUyjVClD10x4oXCh9zyP5YdVmfjWVH/hQik/3LgRk5oWFRUeP4hrjfYkSUyQpOaNEiPkDARYYazWByMUo4S6Fz1C/diFqh0EKSl/4s7tD02DlGO9dBaed/kfu1bbl9WGObD1BjiBAuoFIpBCfPkaqCQQWaN/cW/K8QYpBFDoe1hp7hWVFJHimn6dqiNwCoCUGWdesKYQpn6i13fVN884A3ZEXhyUgKGMjsu01YBk2WMZITfykeM5UT7IQ4qabSMErgNVESa64+Pj0DQNCiVxaFlTlUUmgEIhjEjy+KQAFiuw9AQC30VKV2DENqLKIMZ7d3iaUl6z/+mf/+pIpp3UvVw915vrmg9XtTghdQCkKEIZSwsIpLBWEQzJR8/2Z5AIJy7p33TygBT6zTPOWP134576yTNWXoZxX4cfmag4AXRDhWGo8KIKZBCdTYY3MYzeF9aV56fVrk2bfpk/kjGbPvb0HYGZSy/uVdqWtceZLnikvFftE6N4hkRQ6V70YiapczLOMg2UJ8ZgJBNwQgmmmUBU9qDKCkI5QhhHHBtRIoJAik7UkkiICYVqyAlYAj7EDlE5QeBBCScguwX07tyKOj3+vZ5ND01XVE6yJTcdXpwkEzJnxbUfL7vhp9xYaSb5YjNdjwoZMZppvlEjMsqqAg7NsFgJg25IyjrQTU0VFDaFJEjCdAbB6STAUpOwPfSnUl9LNdk4DVJOkjVAl7H4ig/tj9JdneNRktdA4NoMUg6tfNVASo2eNw1STqIJPNUu5RQAKWdccvOvhsrK8s4F56ASGnB9CmBUrhxHqpC+JVor01SpYgwFcnX/Y1psLChfqiqjVCoxUPF9n3tYAr9qigrymBLy7VyhPLQiQ15XSki9KUjILpSggJHeXbbilt7S88KjU26+FSClsbeuax48SjhFgF5VM/KUg5UUjTVYQ5hwse+l9eTYflJVUmpLfN6K6760c3Di47MXL4Nq1CGRzFbHuIAodlmgpa+3B1F5zG5JqKv3brj/uVPt9pi+3uM3AjWQgnQHgxS2VaCeWqp0sEODjFAxEJFan66hPJHnqiaBl1AxYbsuklZCJHATJvdwToyPIZ1IQyWCQUD+c5SIjQWIkUWVlJ6bakT0+QBpU0HslCF7NnZtehr1lvfenhefuOP4/erpMx/pCEyDlCMdseN8PDVQQzP/M1Ksm51IlfRUDnoyy94ZZjILN4zh+TGCiO40Ur8gatYh/Sr8UKY+EgFcuCm0muyuudaznG1NUUwSRpIHKymT071S/vid2x+a9kk5Hkth3iXvH1Ub5+ZsNQc3UkH2NHLkc/hFL5+of1WhA95wafKmKynHYyreHOc8yUHKoktu+V92bH423ToXHkyQU7uVyqJScaCqKjyiaNV47FVRiVqTPCdtaJ9knwXhE0XUESuZYLoXceA10+JED9FECMwQFZaTO4RWeN9UEAYeEoYOzy5AkxykTRWRU4Y71h+5oz3nd7/wyDNTWSwEUhy9ubf+AEgh2RMZURzDY0deheleFEBpCFmCuPvFp5CN85fsf+mJk6Yn5dDfuuCyd33RDbRVupVd3dc3CFPXoekSPL+MurrMzigIin6l+NHep+99aipjNH3Mm2cEZi+hSsrS9qhWSSGQQtEMmxgTQ0RGpND9CcSuC0tToMYkzc8e2GweSnSuMA6gJy0USyWmcsYkohGAKywc8ygkqB6zQBFTKokPwMSACKFrszhNUzKFsYE90Lzh53d2YTnuuks8cKdfJ3wEpkHKCZ+Cw1/AghVXLfVk8yMlF7/Z0D4r4cYaEtkGlB3yQ9GYjqCnUsKdvKqvzzcgeylXJfioj6XaO8AN80zXUQ661lOzPVG/Xg2kVMWRX9mTMg1Sjt+iaV9+U1FvnpcKk62I1QRngl4OUkhKVUhUC5Ai3B6Pa0/KNN3r+E34iT7zSQxS2s+98jNSouWv0q0zoCRymKh4CCirmkyxGSPJldbk1pmyRXsd+0OJxAurTQFIWCbGxsa4gkKYhUVFFAW27yFUFN4XmVQiC68o4aMiKixUsU4mLVTKJSRNg6sDgVOBqSpw8kOw3HHYo/su3r/l8Ukd4QmkVIyW3lznfPiaDj+MoJEgBmK4JGAiKVADGWoUCzPH2Ebvi0+iJRld8tJJZOZ4uCW78KJ3rZEkbaaqRAFCj3x2VF3X79v40F0TJ3qJT3//yTkCNZBCdC9f0hDKVZASRQxSqP5JVVNTt6CQsTHde+VRRKHHVHaid9F97IQe3DCAmbCgaTpM8qYjdS/qKQuASNHgyhJ8tlsgCqgMjWhfRAWLItSlkiiN5WHKHga7NyOl2Ffs2/Djh07OUXvzXdU0SDkF5vzMK99/Q6Ec/Y+R8fI1M2YvQLq+AX4kYbziISSFGIX4nGTqWA1cQdr0wpBNCqvSkDWZPmrBltQDvSjEG6aHuhJRr4GgTpDKGPWkiJZ6SjDWGudtRIUCEkH++9sf+tpvnAJDd8pd4pw1t35Hrpv5HinTiQk3gq4pUKg0faCSIrJDtUZ2EVRNg5RTbqJPlgs+SUHKvFU3fGnM0z7eOOMMhGqSjQ9Jx8cPQq6IqJoB1/WhaIa4FWgPo94tWfTR1RI1tKe5FRuZTAZjE+NsDmeaJn8emoJy5AtloLiqCBRTvxcVZxTmhbCZnCS47qOjI2hvbUO5VALCCPUJFf1bnoFkj/aPvHh/+2RT2rnqnR12lOvJdc2lEJ6rQNT5R1lel/ZwSYNKGeAaSEEZPZvXoi4uX7LnVSop5K/kleNPxpLiyxo5+RLvPojIllvUXd3/2Ln+p1smu7bT/f2Oldd0SoH8MTlWIlXWSe8Nqkq9SrYSq9Gzuzf89Dsnegzmrbwm47vOX2qGETqOL2WydTGtMz/wVFJ58H3nO3ufe+y0ocwJkEI9KR3wJYOTp+S3Q3FMDaToZhL5sTHUWzqDCNmd2IWgcr/jVkI2ZJUjJKyE7IUR3MiHW/HO7Nu1+61tM+cgm2kA9AQiolaqBuyYqjNCPYwiJhLK4GSFbUOPJSR1IKoMozi8c/vA+rsXvpHroX35DQkr9j+rKYDjFIt7N609pjLdXede8VHN0OfGURRRP14Y+FD1RFxxQ0mWJDnynHD/Mz/9xBv5m6f6XW9KkDJ72WUXp3KtNw6Njn4wbVhwvEqUq6v7R7tU+uWOkzhjNW/NzRe4bvxvY+OFJW1dM5Csb0EhNhDpSXZUJtu/kBvgq82gLFdc7VMhVbCqaZgAKTVTM5IjJrqYACnUjEq9p9MgZaq30LE9bt6qW5aVtNwzmY4z4ckGIp8qXTRzAoDSvImm+eMnQfxr6l7TlZRjO8kn09lOQpCy5Mork2WvbTxOtahyogE+NLieD9XQWcHHdjy+D1SVoooqeZWaZon2IRHN1UfoEY3DRX50mO8VAhstLS3dqVQqdnxv1ratO9DS2Q4zm0WkapAlHYjp4S3Dp2CGQYrEitu+7zLfnf2oApI2JuESH3WmAcMbx8TADoT2wO/1b7j3NZtuXwlSgoj8UMA0FIdBilGtpISikoIierasQ1ayL9276dHHa8smd8bKC5ob53S4kfa1QDZTtktKAjJkVUUUE3VNqBpJsYtcNll0KhNjbnm0qEneh/uee+LJY7H8lqy88k8DLfNxOVnnln1Jtqz60HXdyLcrQRDaUSKly0EUKDFtXp4TBOODnhGW3757y8Z9k33/vKUX/STS02fq6XrPJxF2iicPaBtTEY34fYqixFEs2UVP9sqWFDhf37Hp8S8ceu55Ky+/IJBSX1Wt7CwfBi2hZkKgsRfAUChg9eBHLpqa6jE81L9LQpAxDflT5kThzi1bHitNdp3H4v1Z515zQcmNv2AlU2da6bRXLFdagwgwrTS8wBfVQSlC4NhoyGXdwthwJZ1MfNqzS3fv3XD/QO0a5iy/PFuM/Ccam2dphaKDRCKnOZUQVjItk7lmKPmk8ovQK1IVIdDiwBnp2ZPMGsH7dm56+oRQ8Q6AlHQXfFk7CFJIrVQmGiQlJYBU0kBYGUNpaB+ak/iHl+7/2p+91tif+ZZ3rYkj+TrHwx/q2eYUrCx8Iw0HGvxIqPZREoPonbEkVDNNPYHQLsJSXAzt2QTJHvzQyAuP/fvhvmfu8kv/M9KbLtcyjW5AhkBSFMkx7RpUfaWEhxzHMdVyYkjhBAJ7WLekwiOb16//NbXNGStuut6Jwq/V1TXLdrHUQknJ4vhglCgFyb17HyNb56N6tZ9z3WojlV4WxsrfSLJecP1wBu1nMokMhERrBVeJZUWDpimoTOSRTWjDCS3WNTl6KD888GXVNDbv3vjQCa+EvulAysxzL39kaMJ7S1PnHCQz9dBVHb7rwndtDA3uR2tT7vHCxOiIqXkf3bP+6PTwj2pVHcGHzrrg2nf1Do18JNKst9S1z4eUqIeeyHBZM4TOVRLiVNNDtQZSaqcnIhiVVWv9KQKg0P8J0PJaIEUObATTlZQjmKkjP/Tst7z7kv0FPNY0bzk8JfEykEKb6aEgRQgjCDW3abrXkY/19CeqjrEU6VefBAfU2zjlUfXFoXVGyQ41Qih54Px/1IC+che+8oPxni/fsbXrGI6l1LL0mm1m0/z5VkMXSr4CPZmEWymLWrCmsoeUHYqMqExZ15jUgGIYsc9SwUFlHHZhHHZl3G3MZr8cR5HqB164+8nv3Ua/aPFlv7PCD7x3Q5XLPSNDnzTSOTWTbYaZzEFS0ghiBV4oCQ67poLAhPBbJF1UagU0EHhC7TCrxyiN7oGF/PbdD92+qDaihxuPQ0FKpKrwI5/d2Elr0aWEhHwQpKiSB0sqY78AKRfvf+FhppM1n3XxnwyNO19sbl+AXEsX1GQdKi75KCkM4kg2ntTOBHXNR+zbqJTyoBTWQN9uGFL4sILwH4aef+iB1zNnq65595dHysofK+kmWPWtKBZ9NuPTVVJKi+BHDjcCkRhB7FUQjg9ECam86KUn7t0x2ffOO/+qfVbDjK5QT8OXTVY9ExiFFNcEE4BEmon+k4kqKA3uA4LKv+x55r6P0jFnr75+VSSZ/2tgonJ168xFsKHBTDTA9UN+zhFtL3YrdDZIqoSyXYKhK7BLeZTHh2Hp8bbILX6z+1cPfG6yaz3a9zuXX3u2pCU+W/Kkm+obWiEpGqxMBiFl+uk5XqUyUkBpGhqvNc91EHk2CuOjyKaSw15l4vZ9a7/LAXv27OvqpaQxlm3ohGnmUCmHMBN1cD2ihxP3MYKiUjWmiKQmQfYd7N38DFoS4XXdm9bef7S/4/V8bs6Si3vktuUdcbrjMCCFGuclSIoC37NRZ0QY3b8NTab79y898L1PTeV7O1e900paxnrJajrbTzbClS2EscoJCKqkRJEHSY0RcNCucc9L5E6gOLQLqTD/ie61P/7i4b5n1vnXPh0nOs/Xsu1wVZWZJ3LkHYyjWJFIgRL7kKMitGgMYbn/yW1P/HxN7Xzzlt/w+5GS+uh4FC1u7OpCHGkwNZ33g9Gh7iD07EzPU3fZU/mdhx7Ttey6t8FI/EHJjq5I1jUimWmAFwDZugbYrgNZFiCNECAJiTiRw5LMqhxzJTqolFEujMEtF4hWtyehy9/Y+6t7P3uk13Esj3/TgJQzVlz1Zz3Dhb/unH+mISdzCBQTsWwi8GMY1OynAL5XQaUwwpuVFFa2/reA76fh2b29zz58QjINk030guWXNsZa5oMjJf9DkpGcV9fcCbOuCV6swQllKBoZm0Uc6FKTKWcUqzxO8mGh9yhheLAn5TAghbLooYdYiaBGrgApfv772x+epntNNj9H8/6Zl9z8lr1jeKTjzFWwQ03Io1b59aKnSFRSaGNheh43DwqQQhtlUiqxT0oyGDp2PinTlZSjmcpT4zMnWSVl4aqb3rl/Ir6zdcG5iPQ6xIrOSlxmVSLYj0KEigqXWs6J9hXasBRAixwGKN3bNqMuoexNqbg6lEtjO3/xUyqlvOpr0VtvaiiV/C/oyYZboWSSarIJoZpCrJpwWRlIeEfVgmQyveUAhLpYYgJIVA0poji0HYl44pbdT/zXD1/tywikVML6nsaueYhUmcGPwr5UBFIsTjCpIQU31DjsQUMRuzetRy6hLonGJ2xJlZ9Mtc9oMrItiOUkAkmDr0rcQEzBB/foMM++alrJ1DdACulcdM4AXqmIUn4otsuFD6dT6rePJhCi33fO5e/7UkXJfFzJtLKgQUTAlShzkjAJjuUQgUQZcUCPXHgj+6EVhhfsXn/3pCBlzgU37tMbZ3bFicYqDYioeMLAj8AJeX+Rr4ZGIMUfhT3ai9Cp/J/9T93xBzPPu2WZrGrrjURWSzZ0wI4MOBJBNI3NMmXu2QxBrTO0h/p0gcwxIKDnQye6kVPA+HAPJkb6CnWmcnXvpseP6fO/8eyr7lUzjdfByCKXa2fjZNFfRQCT5lMkETmYZINM6s6g+RP2AdSTEboO4BcxtO/FoqbEv5Hf9Oj99Re9J25omQNZTcP3FOhaEj6VZagiKIesuCZLLnTJhxZ72Lt5I+ri0rU9W9b+9ERsVjPOvHC/3nl+J4EUWssU7BOZmRrnRT6ArauFlHVcgTOyG1aY//sdj/14SiCFftPc86//kK1nvpZsW4DYqGfhDeplsRQFQWgjlMnSwYTjgMc3oQUY79uJLIrf2fnod993uHGZseodT8aJWau0hk5UqiCFAAnZAXCyNyZ1QZlBiqW6GB/YhlzSXbfpJ3esovMtuuDtf9g34HylacZ8mK3NcJluKiGmOE0K4E4MIaiMJI7k3uxadvXb1FTdZ6xkblklkmAk6qGQMmxEa4n2BroukYjmKisLwAaQFR8RGWKSyBLT4OjaCb+HiEMfE6ODCJyJggbnE9mKcvuWLXd5b/RaedOAlOazLnebZszXtXQTYjPLfH8209IswTsOKKsVQ1dJEcZFYE9w+c9AgPxw371WLP9mKtxT3rJlyxs+SVNZFF3Lr/79fCn4rFnf2qgmc0g1tCGk7FxMXikBFIUCXq6b85+0EKkMXHNural7cSB8CN2LtaQi/xCQMg7LG/vejke+/u6pXNf0MUc2AgtXXHPZgGc+PGvpJRirkNJQTZ2tRvcSYJPmjx5erwZSUsHw17c/9bPfPbJvF0dP072OZtRO0c+cZCClddnbd2i5WfMSLXNRcCm+Urkfi2hcMe1DsoJI0zk7LlFPR+RAD0tQIwf5/n3QY+cvEop3+7a199ScSKc0MdTbYfvG85LV1GzUNcONdVGZrppfC6NHCv7J+JYafMV9SR0lkZeHFVID/e7N+5788dmvBVKcMNuTmzEPkSIqNIeClCjWoUQCpMiyBxVlDOzZirCU/6O0avzvusamrJpr4T5EP1S5AkNBFgWhrEJGBBMKdikDTUFSVUgFRBsKfRiyBF2O4VZKGB3sw8TIvmej3MhKbNxYte2e0lDxQWdd+dv/UJEzf6pmmkAwjbTIKKAUymhC8pVUyyQ5hh57CEa6IRcH5vc8ddfOyb5l1gU379EaZ8+Kko3wJItBiXAbF0kaYgp4kgk1dpCTiigM7oWhSl+pTBRb69LZG0wraTGAoz4HNcOAls7BAgkSBfwi4cbCCLHGZsm0liQKhhX6FT5iuwCvnMf4wN5Q9SuXDG37xdrJrnuy9xcuXJMuZZu/Pu6r72yfewb8SIOiJjioZXDCv42ohmwkUA0o6bpiVnGkAJ7WBtOUyBstKEFyhjE81Bu7sfTBRK7t35va5yjlcghNTQhDZ2JVkHO7QsE/GQN7DMT0KMCeFzcgE+evHTgpQQp5HlHSVGWpYBM23NE9SAWjf//SYz+cMkihQcwtvaHUMHdp0kEKsWaJZ2rgsLV0Dy8AACAASURBVAqdjwCO6yNhNiAioSGvhIZkhM1rf4Y0ynX53Rt/je7UsfrWtVFi1mq9oQs2CW/IFE+Rlxm1sVEFUwAVWkdSWIDijyEo9qztfuR7F85eddNHi4Xgn1tbFyHR0I7R2EVAVU+q7fgeDHhwi4Pwx7qTfRt/QuW+13y1LLkyqVipT+aL9qepX5l+n2qludpdIXl1xaiupZpXnriLmEsnBWAZNBZPovdVKEz7lyFzdoaMbHU4pWHsfmkj6szw6dEX7ls52TUd6/ffFCBl7ppb/sGNrT9tnLUAY3aEsi8hQyVq24FmCK5xTEorigyNNnIyzvNdwCsjoQCFsX7EbhFuaawS++W/Gdz6+OeP9UQcq/N1nHvD39qS8RupphmzzUyjFEoJOKxqIXPmUchyio2PHm5VUscBCeLDgRS6AWMlgBJ68CfysPz8t3c+8vX3H6trnj7PwRGYu/yqt/RXpEdaFq0CrDqElAmryUUzHe8gSBE9RCIweWUlZRqkTK+qKY3ASQRSZp9/3fvGvMS3us5cidGyBCuTQ6VUhqVLUCKPM3tQNQYPNj1MIxfJuIy07GDv9s1hRo9+e9/6H31rSr/7MActWX1Tc9nIPadZjW1aOgcnjIWTPb2omkgc7qpqkHiogxWFJsb6yV8BpeG9CItD79777C++d7hroEqKE2Z6GrvmCnWvyBd+85LEwXhM1aGIzBwpuPegwEHP3q1w83l0tXagsaUTEzHgUfANTdDPZLfqE0NZeAJOdF0CSPGLPF6Ii04Aj7y1ZMqrxqgUJ1DK96E0uO2FpI4LR7atLR7JuC26+nc/X5HTnzLTGQRUm4jp+kVQTM8Q+j+my0GBGXsIh7uRKPTN2fb0XXsm+56Zq27eqzbOnxlZDdyXx8+uKi2ZPkt0L/p3yrCnUET/vh1obWzoDoNgJrmNS7IGzUwzm4COI4oPU8SkSIAUAoEERIgkEJuATCMSMpCjxm1Lial7AUrkwCdmxfgAyqP9K0e3/+Lpya791d5vWbTqPRUkvtM0azH0bCtiM41SyeP+Ju6qItouV8kpSfhKkFKbVdFVKuotMcvxWpKHifFR7OneC6U+h86Z88Q6CBWuqql0fgYpVGUT2X6dhCDCiEFKFiPXDmx5/ARWUpZ3UuM8V1Ikgv7CJ0Wi3gmGkxrPPclxeyO7kQzGvrjliTuOqMF7/uW/da+rt1ynppv5vmEaPAikhoCmIWDRjARLjZOBalpx0beDaJblusP1ZLRd+A4GKWZ9JwIG5ZQ0jKGwgIe4B/leIOiuBRjp34mcFT9qF8fvGu0f/ZdFZyxHLNXBVw2U5QAB3ca0zwQ+gxS/0A8rGE5veeyu1+yL6lxy4crAal0HM4f6xhbIqgEXMmw3gJHMwAkiIdPMZZOapDpdpFhHDFc4aS168NgEnHuahS24QskGz4EpB0jIDsb6dsCMCk+5433/p3/LujdMaOK0BymdSy/rSDTO7CH+YIWyY0YGupXB6EQRyXQKFc/lzV6hbA2hS3JMDEgaEtDkGKFTQlOdBb+cR+iXiC8IRM6QHPtfDMLy7QPP/uI16QRHu6m9ns/Nm3eNMWzpTzfNPmMJzHqEigWXEoFEC6DFGdBmLPwA6AZhN4Cq4zxlBejRQg9Mcm2mG+1QkOKNj8HyR76769FvvOf1XOP0Zw8/AnPPveyyXcPew4tWX4NCoDD/nU2u2HyzSgNgQ6oavBQGdtMgZXpFHdUInEQgZeYFN/+5pzf/baJlDtzYgB8pvA9TvwB8m/1MJEWFTxlwSedAo0FzMNy9BQklfN/OJ77/uh+c81bc+PGefOVLM+aegYmSA0WjLDzdb0LWmF7V8J8f/LbnIVeXhGcPwB3vh1+aGB7Z+Wzz4eaCJIhtvaG3kSWITXgxgZRQZNBlE1GsQQ1pz6UspwtFdpEfGYJXKWNm+ywoehIjtgvZpCy5DJn05mMKtoiOVr2yWuW1GpQEvsseL6R65jsO96kYqsL/Db+Mnp3PQncn3jOy9fHvHsn6mXf1//icLSdvMzMpBBRaxqKSQv+j8RLN2oKyZFBPz3A3lPLA7L3rvrd3su8hkKI0LpgZWo3wZdI/I1lmAm2imkXBK4EPSr1ZSgVy6GLXzu1obWlHKpXivg7Xi6AaKQRyVcmSVduESiJVJYRaooQw0ll0hhM+1JtAQJSoVQS9Yg9qWGagMjHQHchBYebItrVHVKGj652x9NILe/PuL9rnL4WV6+DnsRPJUFRTxBvVF10dB44clfEq4P/PlN9q9ZyAMr0ogKTAWA0cKIqEUuihTLTIVJqBoucFsHQyQiT6HWvV8zqhmhTJ75JPyN5N61EnD187sOWREwJSOs8iutfyTjJzJJBC18kpOFKzlBWuckVMY45gSS78kW4kw7Evvfj47X8y2Ro69P3G8962MDA7tjbOXIxiyYVlkSBNARr1IXk03jp0vQ4SBfXeBIy4hPy+5xBO7DtsJaXtwpsZpFj1HVUJdDD4452Bq2IU9AsaIdE26T5zS6MvSIHbaGmZdiuZg+1riAlUEN1Koc/LkAIPpkSU+gEY/muDlOaF561BIvdEsuUMOdMyC+OFIiRVg5FIYrxkQzdMOBTnqWSLSS9RiRSrqirEwxUfYaJJexmD40iYf9MaYsYNJTYkqss4iCt5aH4Ru196Flrk/q9S94b/fSTzcLTHnvYgZe6qd85T6tt2EHfWgYmSF0I3kgxMiuUyzARlpUgzm4aCfEZU3mjJnJRKwEQBi0Ny/fYRhWVoComVFJAfG0RjNjXkFQtf37v2zj8/2gk4Xp9buPKWJfsn7OfbFiyDnGhEJaKyL6FjGfTgoowabfKvDVKE4REHxGoIOXDh5keR8Ebv2vX4N951vK79zXzeBasu6yhEuQeSHYvP9LWM2PT4Lq0+wKp/UpObeE2DlDfzenndv/0kAinZxVeHc5ddIg+VQqTqW1AsuxyMqWRg6rtQSJEpjuGSfKamQ4eDSt9WKO7Y9/dv+Mkxk0Sfdf7Vn0pmGrrCWIk0RZWiWkNK9WEvusTE04Ie8JYhS74zEtulcdfUFOWFXzz48cPNSw2k5LoWwlcJpISc2edkEYsRKBw8ckJCdiHJpL5D9CwykKyH4wZwFR16woJr21zZITUg4etS/cZqpYcqP5wlpaCbFMvpGRf7HHgQQGEFsKACHR6KfXt6+9b9oPNI1hKBlIqcvU3LZrnfI44pGBK9I/QdVEUhKEDBmh77CIe6YZR7pwZSVt60R2leOCu0mhFIBEZEXwv1Y9DY1CopTJ33ijB0mfsKXF8wsYkiyECJbHPYh+YArKwGaOKX0rhTzE/PRfqMECERjuRSTPL9LhJKgLQB7NmyEY1J+R+3P3Hnnx7JONGxuWU33G3Wt91c3zoHHq1an6pMElc5pLC2j1P16eB1MpWXe1BEiEbXyo/sqjkp/RsFxgQ6gsCHpwCqRcA+ZPo6JVwty0LoCdEHckCk4F+j+SCyYhhXQcrgCQUpWuf5nch0iKpJFaTQxNVASiC/HKSkovw/bn7sP49oDjoues83A6v9/bCakUzXo1AcR8ak6MeHrCVRdqh6Q1RLIGlE0KMi+revQyoaze3b9Mv8K+e788K3r42smautXDv8at8Q7wgc6Ff7iliFM0Ic2Nxn0rv+KXScvQSmkeI2AzPdBDeMEIQVvjcJpMgh9d448Aq9cPJ9r0r3WrDiuovGPP+x1rlnyTayXIUl1UOSYSaJdsMwWFad4lpK7IgFdAg4qZILhex6gvtVyBCcthCiZ1ZzMeJz1B9HYIvESUKPWUZ+cRz7d2+HBfe2/M6H/u5I74cjPf60BynzLn7vOqRbVpZiC8nGDl4grIutKjBMMkX0RHM5GxfTZkW9G9QUKUphKmUpCnmk00moSgS7PIFcfQal4gTcYh6xU4Ip+Xm3mL8tLcs/2Pr0f40e6SQcr+NT8y/+WX3H4qsSLbNQiUzOVpAueBi4MGUKbn1uDOUNj+A8LdTqIo1hiHXNTZzEbQwg+Tbc/Bgsd+TuPb/41juO13W/2c87962/9dWSkvuwUd9ezXIIxxruFeJAQHhCiEUqzB2nKylv9lVzlL//JAEpc1bfcL5ZP/NpT6tHrGdQ4WRSokpHoECMGlx14Q4fekgaOqLKCNzh3QiLhc6e5+/tPcoReMM+dihIcTQLPjdEUzaMSC4ac6R0SpRTQoy44gr1nEkIvRBabMCljJKuQVIV+HaZVZ9EbxpN4sGm2IM/iII9UnkkJxb6uwh2idoUh8RDp+8PEI4PQp/o+9edG+75/akOBoGUklJ/m5YhiWiVM7Lcq0O9HTL1P4h+Rwo8NfqOoX3QiiNzup/+1uR0r5U37ZGbFsyKEq3cV0Iv6j2iQIldwqHCrXLt6fkcuA4LwlCgRiILqq7AJYdyy0QYEjCjSkT1xRUmQaeiigpVFwjQUaDGXuQSgS2Jg3wCKkT/od4PzZ2gHp58WOlbNPjCk0NTGadLL71UfTGf+L5v1N/cNvcsThR6HjjbXS6XRTBZu6xDIjHa31+Giw8BKdxjUlU6I8ohgQ4/CJDIZTE2McaBKflg6LIC167AUEkygeZC9KMKkEJLK8aezetRL53YSkoNpJAQAr0oICbETaAx4AQc+bUR3cuDN7wHyWj0H7Y8/u3XlCB+5dw0rLi5mO08J+UrdVCM/w6tXQdKVCHmKAtzUHUlk2qCRKDBziMlO+jdtm5/Jptf2PPUU7+msDVj9dvXwpq52sy1s0kkixwcsq6oj00IboQMoCulAmTPRyqRgOvHMFNZlNwQpXIZmYTF61AlmljoMEjxJ/rhlQ/fOD9r1qXmRMqaaFu4WPfkBGwkYHsxcrlGOK7os6oJLnieJwSTiDVDa4b/FOudAS/zakzRx8aVRcGu4YJQdV/hGFiWeT1Rz4xFe0gQoJQfRXmke48+vOusvr6Nk/bOTOV+ebVjTnuQ0rXm1u50+6IZrpJG0QcMM8UbdOS5MHRqXgxErwbJu1IzeUjld9GIKKvE6wRkTWYQE0ZUKtdAk6+pdLOH0KIKYI9jYN9ONCSU/nKp75ypbmKvZ+Km8tkFy6++cFyqe7xh9llyRUpyFodAShD6Qt0icLjUSC+JFSleHaTIaojIq8AZG4XpjNzdvfbb0yBlKpNwFMfMf+v7bncTHR9QMs0sH0iqNAcrKdMg5SiGdPojrzYCrxek3DXe++Xvbj2iLPzhLqVt2TUPmo0zrtAyzSw7S87yZiIDx/U4003mtQxSfAeaFCKpkiTpdmSk4re3P/69U6I/rnPV9R1O1NRT33UGHN2CS6aNVLLnBDn1o8QwOPHpIlQDbnamAFSWqWqUQEz+VlX1I412c3K992pBeLWvoaqEIigbtSw8gSABZrjqQqkOqh4oQiQmpwV47sEfYU69dfaulx7bPJWbZcHVH/l8Qcl9Sk01ISKPmZAEDmJo3IBOBpjhATl76u8gdS+5ODyneyo9KStv2iM1LZoVWi3wFVOAlNBluhcFWZGksBoa1RFkMufUdK6uKRp1mgRcWaCm6MCzoSq1pnOBmCjJQwIDIBqRRAk4h9WNCKSQuhpY3pg10ZhmpEQu1NhGoyWhf9+LQGnoMz3PPDQlSdbcosuuHLPjB8659FqMlCJmcTQ3tcKulLj/heaClOpYYrPme8WBZA14xhybHKjwUFzCx5KHCB/E2X9FUzFWKiBVV1/1wJBgaTpKhQIsg6pc1blg+hG4J4VACivHSdQ4f+LoXkrXSqZ7hdW1KkCKiMmIRkg9JBRCk7qXP7oXiXD4iBrnZ5534Qej5Iyvxek5SmQ1AaSiF7owDfoeR4AJWkexyepaphQg378DdVrpA7se/fY3D3cvzLrg5rWSNWO1meuCw3TCWrM89aeAxTZCcqeRyFyWmDg+ZJdEmQjMy3BJOUvTYKUzKJcK/BUaJR8peVytpEh+xdr72O2/5pMyZ827P+cadbdJ2UaoyXrEss79JJWKwyquSZJrd102rA3JY03sLlVQUmPGiIocAVeq9lDHf61iV+uN4jVWtfMmoEOgOmVYnLD2HJvB1VjPS0B+25O9mx49IK08lb3jSI857UHK3Ivet1POdsz19DooyTqUyi40Q+cNKvBcaAc2crHAeEp54Vbl/2jrpSauQGzuhmEySCGkT7cQyfkpYRmJyMHQvq0wI/uX3b+696IjnYjjdXzDkuuLrQuXp1w5DTsm/q3KGxnRBDzPgUy7VlW1RvyFyW8sJ8mvmDbKSPCfvSLcsSEYDFLumAYpx2nS5lz63m+5ZvP71GwbN/VRCbkWcNQa4Gp0r5c1zscOkqiwBHEqGP369qfun1b3Ok5zdNqc9iQBKXMufvc9rpK9wahvZXUaPxJu72SyGCtU8Va5ghC6ZSTVgPKH2LPpKXRklQ9sf+rewwYTJ9scvRKkkBeLACkMG0STO1dSQoQqyfiKagQFrVoosklB7ENTYhhyBLtYgKzRnk6iKBTeCXlVbo1nbXkVAQfkVWPKqrIjP+OoaZwyo5aCsDQM085jdO+W9fntj14wlXFbcPXvfb4kE0hpQSgZzGWn9nP1AEih5yUFavTvLrzR/ZAKQ3P3bfjh7snOP3Pljbvj5sWzg0QLAyDK+mrcKyKoK4LuRcBLZRUikk6lLGIUe/z8MlTqv3ChksKYT3Qb1h3j7HAYUWXBQCyRBQE928pcTaHmf/ourlRUxQdEcBdwP4xBPUJeAb27NkF1i5mpCA3MvPA9u+N022w13YRASULRLRTG87BMHZLnsq+NQ70yRMOuVolYNIHnUPTH6IaKOAw5QUp7v0TCKRI1ewvBFEqWEq2NfHccovpoBpxyBbqmsbqbMBgMRTWF6Osk102N80GIXZvWo16eOKEghSopEdG9uIJFvTYkYkTSuMInhf6d+mIpeHdIfCHMf37741Oj13edtfwjfaP+vy5c/hb4VgsCtQ4VnypNlKAtgfChF5HrvAaN9hnXRVoJMNKzDVGp57bR5x88LJVpzoqb18ZJAikz4XLioKb0V5XJpqoVm2JHcD0b2Uw9bBYAMTjYJxoeiWaQWaei0poTa1jyPf6dYaEfkV/+NZAy67wbbhzzjB+1zT8Lnk6CSAr36NE6CMIYpmHwnqkS1cz3xPphsSS64en+qfbOsICCACgB3VOaoDuywDXRKbkvxWBlMJoDnhe6xXyPq3S+53AioCWloHfTo35Crly377nHfz7ZfX2075/2IGX2ilv6zIaZbUqqDY5kghiAPkkRGmKwE7TBU/WEFL6q5a4DAaEogFXBS00PQShwHAgWqSJhFzjTEpUG4Yzsg+qNX7Jjw4NPHO2kHMvPNSy9stI862zL17JwQqF6wtpegeBCM5J+2evQ/z6o106bZEIOUR7aC8sdvXvP2u9Og5RjOVGHnGvuRe/5pms1v9+o62CXXJZh5Gbag827Bw8n5+SqsR2DFBvjfduRCka+vn3dfdMg5TjN0Wlz2tcLUo6RmePit/7OD0pq3S1Sto2zy1HoMM2ABD3iSGUpWTZdk+hBXgaK+6FWBncm4+LqZyfxQjlZ5uogSFkIV0vDJ3GhyGfzQ2JyURBNtA8CHCwvHPrQNYmDZC2wIZN2jxpjZHgAdj6PGe1tLsVDFbtS8UIpZ3s+ZsyZwyIpFU+BpKfghwYCpp6QYlhVMIXLKoIqphsKSewjbUhw8z0b+x6//bypjNe8Kz/4+YrW+Ck1RYpJRlVhMIbGzTHEb5e5L4UatnXJhTe0C0qhZ+6+DfdNDlLOv3a337pkNlItQkpZJHv575T5FrLQQdXYNiFATOwyZ96IXUikJuaWMTrUi5bGDI1kEDi2FIQU1VkwUo1QrAZM2C5iTfjMSHqGK9ZUfWHBnBpApIAvCJDRZUhOGX17tyKJ0jf7f/XjD7zWOM1d844Pj0eJrzZ0nSFklKsN1awSx+AnYlPlUCW6TQw4NtLE2HAr0JUIlq5geLAH5VIeqhIgl017cRz7w6OlJCmT1jV1YbxY4We5mUzBVaiqFiGhUb+SI6pkNOeHVNO4IV0hSegQeuBjL6l7SeMnEKSs4sb5ONMJn9XtNKFjScCQKhFxDD+WuCeNxBfkSgF+YeCbUnn806HvKHEcSS4ZnMAFTIO6ushzJJY8OQ4lvNWXtH9vnTEPipVlwSQ3kuEQCFQI7EUIub8NSKUycEpFrqIY3hjskT17EJUu6nnq8BTSmefduDaum7Nar5/BAhaUKBSqbFTlq/U00X+TjHK1Z1Q3OLmdSRgoFUbZXNUydHhEKyQ5ck/IXycVD+M9OyEp0q+DlFW3blbq2s4k1c9Y1RFrBt8DBE4pIaFoBnyH+o0lwK0gY+nCRkNVWLV2oHcfi0zIgVMxECiapoRRIpMoezHqm1p4jZJCGLUFFAID0JJsKkrJAZXuK0o7VPu9CPAaVGUs9KE8uOuh/ufuvWIq+8bRHHPag5Qz1rzjnyOt8aNxohlKqgEOy1cCDrX7KSpkj1RDYqZBieY0wQflukmN30ecvepIib6Aqjs7ZV9kFQldheLkYQQFxKV+eOP99+xad++NRzMhx/ozuSWXV1rmnG1Fej1sMgrTSP1E0NdYwpJvLAJo4u+iJVRI1FWFDlkVLAp8UtBBeWhnFaR8fxqkHOvJqp5v3kXv+aZnNr5fy3XAiS0EkswNkqRrTg9sASxFj4oUiYZPyjyxmeMBkJL/+vZ190yDlOM0R6fNaU8SkLL0uj/8z3yY/C0p184qRUlLRejYMAikhwoCdoKnPcuFEReAsT2QSj0bd627b0pB9ckwXwKkNDDdi0AKxRYGySqTQztR0rmBVuXqEeU9I6LlUkXFGWdZ1InRfRgY6gnr08kfmbI8tPfJe8hhPV6+/Pe0Uanvq9mm5uy+/qFb0rlmtM8+E32jFUDNIhCbAyTyVOFgg3oQTQ76iepE3HzfLRMXfsQo917Z/dQ9z042XvOu/O3PVbSG27QUNbdr7MnBXh7VHBcFaEw2IZ8U2YU7uAtaYd/UQMqKq3f5LefMiVItUJnSVFOfJOBDvhTUq+MyYPFJQjgIkZbJS8OBGVRIjhoI3bUpXdujSeFf7nn2/m76PYtX3/CHjoNLAjV5Q6hm9KYZc1HyI8iJLMq+AsfxkFAiGKaMolOCbpnwAqLrhEioGpTA4cBsYOczm8eef3U/HPqujpXv+pxS33mbzm7qotIkAMpBw2QKML0QSOg64soETFJeI1lhFdi7a2ucMKVv+u6EmUpod+/85T134Z3vVOb2Ol/1Y6Np/1DpxmUrLuQgvhJKLKgA2YBbtJFKJKHqEiqeLSJm9vVRD5g3U4+Q5Xvo3vwrpOUTC1LMzqWdUWYGPCkt5IYpgUrS3DKBUGF0qsQSFD9AUCrAHx+BU5qA57mg+pBhKghDovgFXI/UNB1WIoVEqg6alYSiWJBofGW6p4TlQqxS/BYzSFH0FOxyBaZGQKgM0xvD6J4tWwefv/+MV7sHZp5//dqwbuFqo76TQQo9h30GzqxBzICae3xjDu9ZNp2MYRWibzpF1Fk6dL/EFT6HflccMUUrbWmQ3QIKA90kjfwyM8fO8669JdByP8i2zUasp7iSZpP5o0FS5jFXm0lKm4QSDDnmdWqSg1EcYGJsCKOD/UFTfebuYn5g69DmBz9T+22LVt10/XDJ/thEyb98wRlnwzCTsCMdBSTZT5CAC/WtaRElSUJ4spCK5l4VuMjBw8DO56A7I5f1vvjwo5PtG0fz/mkPUs6+8D31RU/qa5t3ljlcDIBEGj45FjMQEdkZURalcrBA7xz0VbMQoknt5dWGGi2MAnty9Axdl0zEuPyFygiG929D/8bz/rsG+JlXlimOZo5e12dy51w71jxrcT1padPiIw152hjpBiJgRmVlegm5mmmQ8roG+xh9eBqkHKOBnD7N5CNwEoCUuedftjoyZ/3SbJ4rlbQ0WKMpIulcFbIbIQxkBikcxCsUyBURjOyEVNj/4t4NPztr8h95chwhGuezvTnKrpMreChxXyPRjnwKyJiOQcQkTTxxKKMc2EipHoZ3v4iEHjwyUdj/8fzm9S+8agC16m3LJC39r4lc+8pYq4cdJxCQxK5M9DECKR4nopTYFEIxcgTPrSCV0LH9+SfRoVU+sX/jfV+cbMQESGm6TUs1Hg+QstNvOWfuZCCFgkJJNkniC4nYRlwawXjv7hEldG8dfOHBR17tNyxacdOCiQC/72upj7XNOQPFQEElNKFrJvvxEJ2u6NvQTPJYAfcSxCTJ5duwxwahucMP96274/JXO//SVdd35NW6banWeUlXSrNCGUu7Em2aDQpFUpDVu2QZTmUCnXUJMu1EeaQfXiV/bxhU/qz/mfteerXvmLPibee5kvl/Iy1zTn37TIyTzoKRQtpIo1AoIIwD6AmDq4/cX0MSDVHEzL+DIOVppOXCCa2kmJ3LOqNMJwLQ/U19QqRIFUJVfAYhPlXRZI2rJCrRl6g3iXpsqGFdUTiWIQ8YUTWqxjD0F6I5yjI8NzhEYpeo+0KEl28vqtT4AdLJFELXhiXZ2PncL9FgRDcOvvDzeyYDKTqBFK7ukYS4oHdxCpvur1C4zhMwIs8Xl+l6LkyN+ms8RIUxDPV2oy6b6Y4QkBuaqsaR51YKkRG7pQZ5bNXGQ0xW28+/5U4kG9+Z7ZiPkieztDb3K5F/FJdgqZop1PwImKTVGF5xGIXhAehK8E0pDP+ue933X3U9day84QK7Et7V3NrRmW6aiRHPQEDVXpLKJm+d2Ga5CQIpwo+JYmcPaTjwx3sQFnp27F33owWT7RtH8/5pD1JoUBauufXL447yxx3zFqPoxoj0BCok06dpzO88RPn+FWNYDdoPCd4PiOXzcpSgmRlUSiU0ZEx4E0Mkcgw334+dj3xTwPUT+Oo894r3uWrdN3IdC+RIT7PzLmSN+YvMgazKEh56kcLZ99UqKT7swd0wvdG7d6+drqQcr6mdBinHa2Snz/trI3ASgJT52I5B5wAAIABJREFUKy6/Lu813Ns0ZylKegowLHheAZHjIKORyRqY0x+yfG4II55ANLaX6EMf3bn+vn85VWb1IEhZBF9NwYskGFX/Dk8hwRYKxIQRI+3A1KfQkFQw1P0SvJHudUOb7l01ld/auuyaxQP94y8uWHkZIp1AhIGA+jMkn13VWb0yMiCF5BPikmAYEHkoDO5Gxh35oz3rfvhPk33PvCs+9LmKXn9CQQo5ZauygaAyDpmYDGERlbH+RX2/+tm2ya6f3m+/4B3/f97X/mjGgmXwpTQcL4RJFScpRjnwIFEDh6yyYpghKUipEvzSGKRiTz4a23L1nuefOqy547zV18wtRnU769oXwFfruK+CaDP0opk9CFIipuGQB1udHiEuj2B4346HRjY/OCXqzMI1b0uP2epzVkPnHKupDROVALpssnyvZpko2CVuqmeQElO1i3yGTiaQsnqf2XlOF1VSAiQPgBQQtYtBCklZC6EAon3WZHBJ/Y6AAdOs1ITouSL3dBaVILVW0bvE2X6VFAFFUpZMC2v/zqwZKm6RrK4cw6uUuPpgj+39VYu7e/WhAOGVa6nr/Bt/GdXPW2PUEbgSjfOC6iViJ1FJoWZ6yvtSR00I01IQuEVOZnfv2IScJj2aMeT1uuJ97YUnfvKaineLLrh6lms2P6bWdc2syGnEepop4EzlC8rie0jFLQyZqqhHPpKSg/H+bqqA3Lnrl9+5dUr3w/LLZ0Sh+isl1dRkNS8AiU1FMvnl0Tmp34vmgyopQoiD1O9kr4jGJDC6+/nCvqfuzE7le470mDcFSAE+I7cte/axRF3zRZT58WIF6foGlNwA5ZDQNckOS1xZIN4Mq25wnwo1mgnlDXZqZ/k2gZQF75YQMmWjZOYThpUxJCQfRljApnv+6YSPbePZ1zydbJp5PhlIeUoCLmXpuMEyZr+UWtXogHIUgbHq7zyU7sUuwqwIVgMpw3fvXnvXNN3rSO+2KR4/DVKmOFDTh73+ETgJQMrslVdcOTSRfGDu0oswFMiIiZ4ROUiZJuKKCyKYh2oCATe5UgdECXKhJ8wM+dbGjV/zX/8gvDFnYJBiZHobOxfCV9Jched9mBpsxUOl6pMirocy3qpbxMi+F8dGn72r8UiSXh3n3/xpLdP214ncbLiSBZd6OEi2XI6gyhoQUvBGTdqkVCkhDl04Yz0wivt/t/vpH319shGZKkih32Yo3pHSvaZUSSHyjuyFyFoKCv07MDGw44fjLz5xy2TXXnu/c+UV80OjZVOicY5BTdUR+UaEIjOtp5MoVmxIiiEMKWUJzsQYWnNJvPT0z9EgjX64f+v6rx3uu2atuGqdnpu30myahZKrsoyyUA0WfYXcEkQBMge0whtDcfMY2PXCSH7zz8kIdMrJzXnXXGO45eYn40TduamGDlRKIZKZOoyM52GkEsJskOleCuJaJSUmupeL7hc3nGC6F4GUc7tEJSVZNQMFVwdklXTayMmE5RgE44Uy+mxCTT1cwnwwIp4k0Z3kQDBhyHdIjiGpok+TBI8ovpFJ4peqK6TwRtQrltWNWJ1ViRwYCrB76wv2xHw1jbvuOuiweZgJroEUjRznWXCh6olyCEiR6d5mzBKwdUXkV9gocqx352BaC2/u23Dfk1Ndp7OXXXnxUGg+Tvtj3tdQcCNYqTrYlQrSJGhEoIxASuAhoStQ/RJkexSjvTuipOq/Zc+G+6fcHz13yZXNrpl8OjNzyUxXybJlB8V/1DtHL5/pXrVKClVuSDbZRnlgKwxv9It7Nvz0E1P9XVM97oQH0lO90Nd73PLly7W+qPVRN1LXdM5eyE6jskG8uzSDFgYmzPsnrXRqeHr5PlG16HkZUKGQ3ifxOFWFLgVwJobRlFLZAbn/ye+e0EpKy5JrLguU1MO5rvmQkzk4oQKfNE6qhmik1iDUc4Sqg0j0CJAisgGiJ4U9YNn0KkRC9lEZ2lmtpEyDlNe7Jl/t89Mg5XiN7PR5f20ETgKQMn/ltVcMlqwHu85YCdfMohxW+ycCDwYHFTKgCPND2nENUON8b1w/FBinLEhRkxwAkHkwNZhTpYP2YI16YCNBNyZOeWWkB0F+347+Z4+cStGw/N3jTTOWZH05wT0vFPYdBCmGyLxSEloO4HsVhIUBtEiF33n+wdv/Y7I75TiDlB1+yznzJqN7sSKWG6DOkLHt2cfspkQ8b/+zPz8iR/i6c679SZhoub6x8wzO5FPvn+M40NNpuNQ0REEZjVMMmDL96WL3C79AZ7r8wd0bHvnPw43T4rfeutXXmxe6Wj1kK8fSxq8GUiKnjDotwPC+FyE7I38y9PzDX5ps7F/5/uw177xixJEfnDH/TLi+Bi9SoJgmfPKr4XBbgBSqMFB7EskyJDwBUuql4nU9L/38/iP9zmNxfOdZa/bpned2Id2FgMQFyEabQByBFMUXhqBKgqWIpYgdSKGSBDV8NlGkmM2IDFazIkIMiSnQu0EcCD8lso+QaUbp1xOYIRpYlY4lySAZbyMcgxyVsWvbVtSlrL/offqHn5vstx0OpFD/TE0UQdApCaREMImSZudhKgGGe7Y7fmnw7MKLj+2c7DsOfX/2yhuuLCH9QPO8pShGJmI1gbIbQFdkVr0jiWNJ0fjPpC5D8SZQGtgNe3Tfg8MvPXTVkXwXHbvgwlv+55Bn/mPrvHNQ8UUFiqh2tI4OBSk1LJ3SfAzt+BUScf7fep++7yNH+n2THf+mASm1geg696rvW8nGTKHsXN3YORsBNZLLGmvQE0/UZ/dNCbGqctXBJ1Jq9UVAhV6i2iCyIdSQFXgOdClE2oihewXs2/YM8s/fd9Qg5ewLr6t3I+NjcRyXJUmJVFmKS4URI5Ew9K3rfjapRvuii997tgvzUcmqa1DTDYi1FOxIgDA282KTyljoaBNfeRqkTHafvKHvz7v43d/wjKbfnG6cf0OH/c35Za8bpOT3f/mObTNez+DNOvfqqwYK6s8WLr8Eg7YEo74eFbsInXpOA/LyoGYNixtMZXhQ4jLCfA+UUv+H9qz78b+/nu9+Iz/7skpKFaRw8EgZY1UoYalBDJk4+ZIEU/axf+szyGrupT0b/uvxI73W9gve/cNE/bybQlID0nUGKTFVH4gqEhmghgtqQifvmfq6NPp2PodckP+d3U/deUxBCjXOe0O7j6RxfoogJYIVqfDyw/AL3V/pWX/Hx450jOa99db/OeLo/zhj4fnoHyqgqT4H1/ORr1SQzGQ5LiiVSmjMZOEWx5DUgcFdzyInj35g19MPHFb6esnVH/ilrTSsUbJtsENSYCKjzmp76isqKWrgIim7GNj1bK9fnlha3PrwUZlBt61696NWQ8elml6PUCF52oj7bjVNGEaerCBF6zyvC5ku+LA4shIgheSjAwYpXkyS0To3/hPJiPoiJJkauKk6AmiUbObYhqooVcoVq24LhgtVUqhyyIFuSL43Qk6XTaqDMoxgCGMDe+H7zicHnnvgC1NZP4eCFKq+CcW5Wk+KkAwXIIVYaA7U0EbkjKA0sue/hjfed/NUvuPQYzrOuaK3ac457WU5iTKr9RkwzQT3GFHUSnREUvaiaiiJLqjeBPp3bIThFWYPbH1s75F+X9uZF10lN867x2iYqRPNlpL25H/EEsUSrWeqpFBPtwRSFMwmZJR7X0KDVvnS1p/f/idH+n2THf+mAym1ATn70nddPl6Ov+jK2lIjVYdUOgvVTPAN4UWAR7xgbiyv6aa/ciiFwhJxVknrPrYLsOCiMLAbij/2hZ6n7/3kZIP/yvdnn/XWFrXu/7H3JlBylOe58FN7VW/TPfuu0WhDCARCgCQksGwwu8DGFrYT3xg7i6+zODf3d+I4OblxnGMHjJPrODd2nBjiAF4wtsHCDma1JJCEJCRAkrUvs2v2md679v+8b3WPBEjMIomRzPQ5YoSmu6vqq6+qvud9nyX+V55ofHpwJK2VJar45kZtzLAuoquzDeXx6KChyF8WbP/hk9PtW5feUGZ6Uosgx/5GDSduEvRYRItVoEBcVFlnW0omYRLQIr90WYBjk6WnMibim+mkTPaMnZv3z4CUczOuM996ihE4D0DKrKtvXuEI1RvjdQvkghbDqOlAj2iwbRMGu/2QdarGIEUSHIhuFvn+DnjJ9l39rz192YVyXksgpbypRPcCVE+CI7iwiGlMCy/qolDlXhCYXtu1fwc0e2Rl/55nJkwPKY1H87KPrUKk+UVytUQoxAsp1yPhPC2gyPq2KMl0LbiOCS/Ti5g9+Mn9Lzz83fHGdO77P/2VnFr2BSVcze5hp3P3ooVjCaSo6a7W9m1vz7+n7c66+uaJgxRXRaavCxEMffvAxv+cUhW3/r33OHqiRSIbYtt0IMkKBD2EnGkxm4CyIUAWsSI5jeUwcOx1hJyee7pfW/9fbx6nS69b81vDpvi98pbL2bSArHXHQErR3YszNLhn4yAsuBxKqtnD/9mz9UefGm/cT/f7hhUfetTXq+4ur5mNgqsiWcgjUl7Oi0hazAd0r6ImxXegOyY69kx3J2VVp9K4tNGLNcGFUczUcYoghVN22BmNgk4lpnyRWZnFgIQsu+lFIDUwIwjctTgP5qSICJrrikTBnC58h8hjRD+kwCEbvjmKTP+BETs/cH/3nk3/MNGxfzNICbZNAaYnLJZEX4bseZxnFBZt7H99AxKac8vxnU//cqLbKb1v7jV3DmtVrYmCFAXUGATZQCaT43BbomJZrgOFgm5dm7uvipNE556Xk2Vl3pzubVMDvWVX3PV6xaxFix05xiCF0mC4k0LUxaK7LYEUh1zFrAwMawBCsuM/2zY8MuU5fLpxedeClNKAtFx5652yHvnT7t6B91bVNiFUVgHRiMIVVVhkPcwcPBmyosOyXfa6LqV6soUvvew8IpID1UnCHu3Je7nhpYdePr0zx6lOxuwrrr+2P5XfoIQrhYbWi+CLBgRZg0W+15oMXVXgOSbSqWFk06N0w+mVJXGdKnpqNl+wC3n7Fkh6YzhWgTAdg0bHoPEx0P5TlYK98skYkiuSwaQj27+S08jpQIpLQMnzENcFJLv3IeInf3poww8nzP2d7EX5bn//VEGK4JqIiibnpITt4SlbEG/93k2/Xlh2+OKodDw4FfRwZT1WkM7L/0T/X3q96+8iF/CMPUOQ8s8/Hun4+vcPzDrTEbjkxj/6Rsox/kSrakaOFlQy0VGJ7hXE6gYdX5qDLiQvDyczAGvw2NbebU9MKHzwTPfvbHz+ZOG8JUdgewLnihB/3izmNiiUd0CgjKgiooX2X29DmZi97viup1+c7D40r/jt27N+4smKxjkoUFWZgiNJ7CpSip0IkSr8xJdn3jyQH2xHzOq/5+DG771l8f3mbU8UpJxsQTxZkOJHa3ksTmdBTBoF3VGR7e9BWBj+zsEN3/n9yY4RVq+Wa916K9FwsVBwtGBsBE6kCfLEimJrontJbgEhxUfHgVdQKQzd07bjmbeM0yXX3vZXfTn5y4nmS+AqcThymNPsudhIxtJFdy9ib5C1q2ZmIBaGC0Ku92MH1z/yxKT3v/iBltX36HIoltcj9UiZPgRKHie6GsUsFEEKFSf5fJCQ2zFxbPcrqBCS00b3al58bafQcEVjie5FVzoVIeg5RkGcDFI8BZ6vQFd12LkCdEpHl3xYcEAqCbLsprDtUh4M632Iqs6sdbK/llhnxJ9zCxDsPOzcKAZ6OyH7+RcXVZvvW79+faC0n+Br9vK7XjKjzSspcd71guehL7pBej0/C+kvFELqcXaPZI8g03vwsOoN3dSx/flxc4LevBuzlt9xXKtsrRVClbCgc3ikWMy/obBFSVUYUJOhQEVYRc/hPaiQcp87svF7/zjBQ3rL28KL79gTbZi/yEg0cNaL6JHmh2ipwXqR6KguQReRHPFMhO0BdO7ZhLqot6Rt+7OvTXW7p/rczPKiOCqtV18/Xzcqb3JF5fPDWbOhrLIe4XgV61Wyps0Wb6oWRsG24Lk+VLIndGzmD4dVH7qXQ/ve7ajU3CmF6IXnXuM0zL5IokmRJh6gEuGQH4FuZSTmcx1ILHqkaCqL0+Jd24RNfu6SDNWIQNVCjLKJw2k5AndPZFXnCgW7MXCDzgluv7zIJGob0Q0ooTioRLxZOG87QDgcRT6XQUT1kD1+GFKu56edW5+YASln80o86btmQMo5GtiZr33rCJwnIGXJLX/03bwf+UReSUCKJzBKbjuaEgjJqQpK9yqy2KR7IC1PCqOwhjs3dr34yHsulNNaAimJ5otgSwFIUSldW5aQp0UZ0XOKIIWKAoZooWPPGYCUVR9bk3Uq1r0ZpMgUyGaTBT3RnAMOP2lTcoPtiJsTBSmTd/c6VyAlM0CdlJHvHNzwwKRBCmlVu/W5+XjjJZLp6hDoWSjJbINNrk2BMxaZGHi82C2BlHJ56J6ObW8FKQuvvePP+zL46rylq9EzbEHQogxSyCFJYMpMEPjnShJkz4FupmCPdLe1rf/27DOZxy2XfyBuxStHyipmI+uIkKJRWC4t9IP9J2trjhsYAyk2ju3edl6CFHL3UsjogdYrRIs0AdEFDFmE6pnwKbyRwDU5o/kBfT1Yy9ArEHqz4xUBQstERFeQGupjzXBUFzuzqYFCWVj9s32bf/qLqYz5ySCFgmbp5QkB3Yydvkj/wmGpPkQ7C7EwBC/V+bOOTd//wFS2N2vFB7q1qtZ6z6iE5QV0K9LhMGjwyRCDsn1C3EnRRAcjHYfQFBe/9PqT3/rbqWyPPlO//LdXqnWzX6LoCtreGEgRKFy6mFwvKEgWgIqYATnThdH2XQhZQ5d27lq/Z6rbnQEpExy5i96z9n9nTXwpa/thI1aOiroG2J6ELCH5cIQAOmyH/PstwLGQiKoY6ToMuTC6rm375EMcm5be9iU5nPgbOVoJPVGPDH2tqCNHtAdd5yBFpmiJAiQ5mJzERyRVHKFYhcTwRU0N2VryRUIAh8J93MBNJIApAQh5C0jhCyt4vdmCWJIp0IrEWQ6iqodMzyGEvJHHj2z84aS5lRMc/nf922ZAyrt+CrxzA3CmIOWxkfav/+BAy5nu8MXX/vYTtlR+p5BogK2Gkadur0KCTWqeUL4HdX1p5UEZCj4EMwM3eRzIti1tf/npnWe6/Xfi8wFISXQnmhfAlKNwqdhFxSdZRJ7AAjl6vQWkbEWZmJtiJ+Ujt2f9qicTTXNgFbMcOHuFFt8EUkSFBfXUSblQQYrqSsgxSBl+4OD6/5p0eC2BlC5tXjbeeIlCC0BK7iYK9wmQEnhfEidfdG2EFA/tB15BuTxySpByyfs+/Ln+rHi/Xj0HWlkdcjbVgQNnqoAMVAIpClvFavlBCKnj3Qd+9WDjmczBxhU3lUuxuUOqUQtfiyJtO5BU0qMU7W/YHCjI5FEEmnc22ndNP0iRGi5nupfDdC+q0LsQXJsLspxj4pGZgQrFAwzBRWqgA4JfgO3l2MlLlAI6PC+H+EzRd1CGiGRKEDRKYM+kRsxYSH7CtwvborL00MEdTw6eyVi3Lv/AJjM66xqdE+eLnRTBZQtil1zHqBPMIAVsa6zaIxjp3v3L3lcev2Uq22285q5uo2Z+vaXGYfl0TlVIohBctzJQsEwoRoi10UQvG2jfh3rD+8rh57/711PZHn1m7rLfjqXj9UklUceGBgHzhi2ViiCFU6sgaKTVGkFTzEfXnhcRQ/bSI688MwNSpjrwk/nc2rVrpR09zv/xBPUGWTOWp7K2WN88C6OpFIxwNLigmPzi4devb0VNTH+8Z8dTk164L1hyR72ph7ZHqxvrxXCCg6XyngxJj7HTGDmNyJLAQISAiefQBUkcbRmqQtQAk62SqZhACb/MFyQLj2Lbk9qgpRR5Biglmk7wj8X+ZOA5zp2U4u9PtiAmkBIJGZCcHNK9hxEXUz878PzDU6oKTOYcvFvfezZASsgafvDQ1nW/O5UxnKF7TWXULtDPnCFI+fqPhtv++YcHz6gKTCPXvPjmZ8PlrTco1S0YyLvQE3EUTDNQBLLbVdDtJT46i2utPLxMP5Rs5yPHNj3+Py6E0X8LSHEEzh+QZCBPkQdvAikhgeheUwcprSs+cnsSFU8mGufDEoRA3Evp0fSMOA1IiZr99xyZEN3rfOikOFA9Abl+AimjDxxc//CUQEqnOj8Tb7hENX2ieylBhZ7YBxT8R3a1RNuhqrhjw1B9dO7fgXJx5JR0r9nLbvtcyg3dXzt/KZKmBE+iRSVx+gMWAyedk1sm8fx9GzE/A6vvaNfBDQ81nckcpsyUQSRSNU2XImcJcNVAw8UhhzSvita7nnQCpLTtfgVxjNzWO03uXs2Lr+uS6y9r8GNNsIQTICVInCeKuQBFiyE1lER1NIbcUA/cTN+I5GbaLDedE7y85zlZ8mX1fd/3PJ9WN4IvSkrSVpRPlUUd0zGrBPn4gN/Wtr5wJuN78mdLIMWIN7NehovAgs26FKLWc45IEaQYsJHtPwrd7n/26KYf3DiVfWhaubZHr5lfZ2lxULePHOfovuhTRIZMfmY+TDegX0c0AUMdB0jE/rdHn/2vL01le/SZpmvv+Z9iedO3HD0+5rpWAin0k0ALzSxRLUMhPYJyKYmhI68jKgxfdmzni6cNm53K/szQvSYwahet+sBSQZb/JJuzPhKJlaU8X7Btz5d8xy7PZUaGBa/wh8df3/D4BL7qLW+ZddnNd+XE2E8qm1rZKjhPKQC2B0HRkDdthA2t2Cqm3mUALMgSjriIfAMlwVbReYGsgokixvUa4sBSRYLSWFlDQJ3ek3QEb9oTumny5CtmwbB7GQI9iygrsE0LkpOBn+lFmZ/62b7nvzsDUqZywifwmRmQMoFBmnnL2RmBMwQp//fRobZvPHrojEHK4uV3LtMTrS+boUqkfA2OXgydpbuQR/e5AKQQvUGUBEiOAz83hKHOXcjs+u8L4jlGIKWglnUnmi6CJceCxHnOhBCRFwk++GyCyxoCz0KI6V5bUS4WruucgiZl9vK716RRuS7eNB8FqryypswKOikW0b00Bi4nd1ImDFJu/NQ/5JTyv1Qi1ecicZ6F8+NrUizonoBsfyfpJB88sOF7ky7KUCelQ16QjTcuUmwhzCnlVA2neebLpCUJQIpGtEO3AEOV0LF/BxKnASmXrL77c50p5/6mi5dj1KTiX+CeSdQuyu9gkEJfS1Jw34aU60XUy8Id7vrbX295csqLyvoVH7pIKW/aF4o2w4aKDDk+UUon2XZzYjiFCvrwOMwRUB0XbXu2TStIaVm8skuuX9LgRxthikYxoJAW32RBTD/J3EdAZVkFzOEBeOkBqPbw3+3f+O9fPDs3v6l9y+xlH9jsRJtWaIkWuL7KgJNUTB5ltXC44wmQEpFcDLbvQcTtf7Zt6+NTBCkf6teqF1Q5WgKmbzBIoXUagRRZogK1j7zrIxoNw8mnkew5gkot9/Wjz3z3z6Z2hEDZ5R88Emm4qNWPVLLxA89fBteBgQHZf9MrbbqIGRKiXhKDR3aamjm6pH3PxtMm209lfy6Im/tUDuxC+czClR97dNQz7q6bNQ/DeQdiOI48KbBkAgcyXLvAnGxqlTDQEMjRgUCKBIe4m0ybJSwd0CG42yJ4HExJ9DCipHF/pZQgxfzJoC0a5KEEwIU/LwRJ8wyETgIp1DUikFIVD2GwbRci3sgTRzd8/4MXyhhfaPs5A1IutDN2Ae/vmYOUY9949FDr2RiB+ks+4EebFkKKVyNJ9rhUbaboKg4dDLKc2OGLOsuUGG2nIduDyA+0fbh98xM/ORv7QN9x0eXv+UI4UT3Hl2TP8qkWXTSLID2fJwq+6ArEOHMF+Pm8Dz1iAK7peWbehZ3L7N369OdOtS+NK25vML1E1+lBilAEKSScL4GULSgXc9d17np+0sL5N4MUckSilGgKkBQYpCiB4xdRwErC+cIEOynnDUgBsv1diHnJB/dtnDxIIeF8Vb4xF2+4VKGFMuWIEZgjYTb9nSnVlMfBdC8LIVlC+4GdSIijp+ykzFlx+593p/yvVs9ZCiVWhYIdFP9okUfVZ06bF8jKlSg0NsqkPNI9h6Hkhx878vKTd091DtcsX7vF1hLLYxWz4QohyKEQTFo7EG3SJx1XUNR0yKJWCEBK++7pBylq7ZIGv6wephCGQ5kmQpAaL3IXi/xaKHjUQcRzMdKxH9V64d69Lz38hamO09n43BhIKW+G7Ye4mCsI1Kg5QfeizB2eN04OyPRCzXc8s3/jY5POLKH9bVpxZ1Kpmh+DUQlT0BkIST4xZOzAXCRkwHSIGuey5XFVRMK+Lb9EpYba/j3P903lmCuv+vCeUP38RY5eMQZSpGLRmkBDCaRIWggqCkh27iWDj6/tf+GRmTDHqQz4+fyZWOv1/pzLV0EKxdAzNAo5Ws4Xq0UPZk63JyBCrWHiOhD/kh7WCnNnSRBv2XnIighJJi6twMFTVBljJxF2HS4CFB4EEfCJU0hQhMR8IIn9mOf1GDo5CaSIahgFsmL0XcQNGYNtu1ETcl7d9/R3rjifx/VC3rfzAKTsWVh2eNGMu9eFPIsmuO9nCFL+6YeDx/7lR4fPCkiZd+XaXrF8Vo0Qr0Ze0WCTOREVTSjfgMTenEDtsVWvJsocwuZle5AbaIch2muPbf75jyd41Kd9G1m5a/H60eMDKSihWNHdMRBQB71legULP/q7JktwbAtWPomYoSA3fHxo4MAmSod/y4tAiuXGu8qbF8KUYiD9oEpp0YpQpHsVhfMExGhBLFro2r0FcWlqIGXu8rvXjPiJdSTUL4gy27b6PlFpCKQIrEnhTopvvcHd68j6H4zv7nUegBTZo04KkOvvQdRPPbh340OT7qQQSKnON2VjjYtVCr0kNgJZQtOfIA7CC6xkCaQ4pEkR0b7/NVSIqU8e2fnLt1g1t96wtszxY+v9UP3loHwakfI/SOdtspCaCookrnZEYjhwEehGAAAgAElEQVS4kKwRKHYaQrL/mcMbfjilRWxLy2o9W1O5Jda44HJJrUIq70JQVEhUwXQtLjwq5FTKIEUYAyltu7chMY10r9ZLV3apdZc1INqIvBiAFKqmcreUu00URikjJMuIkR6l6wD0Qvd9B17+6V+e6XV+Jp8nupcdabpGZZAS5vMpIc96uZJwnlxTCaSEYZGzF/RC53NHt/78/VPZbuNVt29RKluWi9E68oNjLQh9Nzl8CaKITKEAXzEQCulw7DxUN4uhIzuh5AajA3vXZya7zeZLVyVGpPj6xotXLM74IbhFO+Xgzhd0eim9hvVVogTbHIGQ7kFCyn1z1zMP/dFktzfe+2c6KeON0Dn+fWLhbel4/fxIqLwaFj00JAM5x4OsqjCtPHt6i9ThoG4K8Q59FoXxZCFXB0GWwBbBvh+4XJCuhCYvgROuQgaCp1Il8gRIIQcMgiqkZAnE9WOvk/Qq5BBGgVCcVutbCAsFHNuzDbOqQj9tEHo/Mln7vnM8nL8RXx+AlJrfUeNNyLObRqB/onNLlpxU6QvcTMRg6eQJvHATvPyYBXHIGnzw0NafT/6hDWDr9256I0hh69dgaEse6WMWxDN3kAt4zpXon8WfZJVa7BoECYp0wimSnBa3FgSJFlh0r9HgexXoyc7CPz7af9ZASuvlt//2kK090nzJ1Rh1Bc7foPsWvRSyviStgBPQZqgbIDo5xFQbyYF2DHe3wZCdtQO71k8ZqLQuXVtmisKBcHl9TaSyDmnLZaenwOUpeJXACe0XUy6cPAxNhCbYaDu4C9Vl+u/tef6HD5xqUpzcSbHlCIMUhUGKiAKpRYSA7kXdbYmqx0KB6V5TBSnUSUmhbF28cQFMSSmCFEqZlwCTOlJ0bynRvUR294ra/fccWT8BC+IiSJGj1XBp4eRRZ0DgfaeePo0ZZ1aIPo+N1XcEUrpjTsf2X4xrwdpy5e2H3dqL5yBax87ngTsVISyiYhETwIMv2lzNNdyiJsWnTsoUQUqhJVvWeLFKuggOcEbgmEQdOw6/9B2mS0kOuXsJ3EmJy8lPtm1/9pR5MlXLPvxqtH7B5Y4cB2SdqdmiZzOjgY2oBCmgUQsuVKkAwRxFz4HXUaGLV3duf3L7ZG8o9YtXf3TEj/6g6aIr4CDKgXuQFT4GsqWlxzkVOdndSxCgiD5k1wRrUoThW3v3vvDUZLd5Nt7feul1XWrtZQ0U5mgKBiyal0X6IdO9mOGuQiLthZmFkOmDanbdd+ClH583IMVEmJ/HRPcikELPRw479IPrWHNzcJOd0HJdzx7c9MSU6F4Nl7//crlq7qtqWQ08MQzXC577HFZJej3SH0FCLpdBWJegeVmYQ+3wR7u+1LHjqUk7fLUuvenzWa3i3lDNPPh6AjZd2V5xfUnHRdlBRSMmMi+QkUf2+EGoXvKhY5se/8TZmBtvWI6e7S+c+b7JjUDTNR/7JCJ1D4bj1bB8mW8wHrlykVsFLUoFsh4ORHekMSGOLE1OCcGNjjysAzrCiUTbklCeKV5vEMgHi1vOR3nD4vLNWpWT/z8Q7NP3k3ifQn0oodjMJeHmhl3ZHvk8nOR3pxoaNLnRene8m0CKqdT9jlzWAJseckTTKHa8KDOgRNcLXNsCX3jKPAhASgGjx/cjZA89eGjLL6YEUrY/8v498xOHF8XEPkIlQU4K89lL86eUk0L/fmIB9+44O785R0lCT0ocpwqv4Mq8COQ/bL5BnhqBFyDZ/rp2FoouwqGkW0+DLNeibbgO9z/Wd/SbPz0252yNytxrP37QC9XMk+I1QXCYQB0Vl2p2QdghuehQp5jEtSBShQdDcmFmRnD416+iKhH66MDOpx6d7P7ULL6xGr7+GozquvqWhch5Imyq8igiMmYWqiozMCpkC4iGy+DkScBPJooezPwQwmIBmcE2xCX/jl0bfvLkKUHKZbc3FEJ1XfH6VvhaBHnbgUyJ7wQUqOhNNCwKWmQNhA/dL6Br7w6ExfyU3L2Y7iVE15U3zUVB0Lh6H+gYBbYrZeBH61hfYHOW7GAXQlbPPW0TEM5fdOvv/UMSZX+pUHVXILobFVIkKMxVLx4T/wR00YHZfwxium9Ox/afTgCk3HlYqp4/xw9Xsd6FePAMDikbgqrVnC7OLrQwfBHp3jaUCaMP7tsweZBCmpSj8sJMZeMi1RFDfA742UjXAd/3qAMSSN+pkxKRC+g4uANxOXtakFK9Ys0xLT6rxUg0sRsTXTL0Igo2nV/bIpq1QYxuSEIWvp2C6KSRG+oaFtIjl3XveqprovO38dLrLhXDFTuUsnpFClfCJa0TVL5uPdYQjMFrtpFVBI9Bo+7kcGT3dkSlzPSBlEuu69LqljU4EXrOGaDoTCrISgIFUFI4Imk7NGaHGJKHwlAndOv4Vw+9+L1JB2VPdDwn8r5ZV615yU3MWakmGmCCIh7o8RiYIgT3THoRSHGgujk4o12Qs73PHts8NU1K1ZIbrzOF+IameYuRc+l60KFoOvI5k4vUVLTxHReqIsC3ctAFE7Kdxv4dW9BYHrrz2K5n103kuOg9rZddf/uooz7ZeNGVMOUQ21kLGgW/+nBcgmDBHJYI+NJx+wUYUgHJ40eguck/O7zpp1+f6LYm+r6ZOuhER+ocva955d13dw2Zjy5eugKDoya0SDmyts9Wx6Zjw6V2rUB/6CZNScTkA+7DIw6iQ26JxonqdgmolATwb9jnNy8mg5vxWAelWDktYZoS6Cl1aLhuT4uEYoAlLRSohT3YuRflKkaQSz3S/sqTnz1Hw/Su+trZK+/+Lz88mzspOXrYMEglbZEL0QvoeiVf+DeAFApzlHJFkNL34KEtT08NpHzv/Xvmx08CKfzMDjo4Ii9iyUOFTskMSLmQJya5+dlSkEgtOwp4pcyglBZoQZAd1wbpieRnmYLhOPTrEERU4thoA/7xscGj3/zxobMGUlquXvMxWy3/fqy2FZR2nCU2qqIBZLPO3j2U/GBzEB6H0vpAWNeQSQ5CgYPkQDdyI33rw7L3u327JxacVrP4xtl6pOylVF6qb5m3FKN5H0o4igzRXGUXRlhHLpfmxVIiWo58Jg+VAJTrQZAsRA0Pw52/hlAYerFjy7rrTjcnGhmk1HfF6+fA10LI2xbnXgU6hRNFgMC6NAApnfsIpEwxzHH53WuyYnRdonEuLAIpvOijrivpqS0o5ALJIMXnBXQAUvruadv40Lh0rzeCFA1wZV7A0MKMtReiA4e1kiAqHsy+9gmDlFlX3nlYqW6dI4SruMLOYcQlvSRVq8mCv3gvMigaoPcYypShB/c9//Dk73dLlypxaVG6qmmhNgZSuJAXACIIFBlIgEhn4XxEyaPzwHZE5cInO7e/le5F762+4vqPG5UtDyvRehSEEKDQMYhsOU33T5o7IgmuKQFddeG5aWjkAjXcBTvTN+qO9i4aPLCpZ7x7S93Ca69IO+pL5Q2tRll1ExxJR84qVvIl8hMLgG+p2EBsDFI0kOMULZ6P7N46vSBl8Xu6lNqrG9xwE2xFY5DCRVn649qcd0JFW9fxoZNmaqgThtt73+H1D01rJ6UEUuQEWScHhh7MLBB8JoSWEu/J8YtBykhPEaRMrZNStXptxMtKTybqW1eLRoLviS5U6KQ7smhtGERHqHQ5m3nOSokoPoaPdwD50d2+3nd12/qJuZtVXH7HTiVat6SyoRVZJ3CMhUKBmoHeWSKpAV0fngJFpB5qDoqbQveR3anhV58oG2/OTuX3MyBlKqN2Fj8za+lNV8CoeFmLVCpl1c1IWTKSBZdDGQWVLgBqx1NOil0MMiuGFxHFh9YOnCYfvN7OvSvooJRE8ycO4I35KCcf2Bu7KwRSxgALdXJImE83EzuFQnIQI/3dqImHHnWSg/9+ZOczL5zFIXrXfVXLig//lx+b+ztyjASF0lgnZQakvOumwjk9YPLnCMTUIlSOS+a2XLBNrlpT41YIQIpYgOe6XC+EGILjx9GTnY1/+n7/0W+dRZBCX1+/9I6jsdo5s2GUo4AQLFGDLynM+6EkdvgmJN8l3AKbOhrUSxZcRHSZ3W2yo/3o6zyKhur4j3zXPByvwZd3PPlk7s2D2XrV7dcL0fI/PNJ5/K66lgVoaJ6HkZSJguVD0ENQVB2mbXHlnl6kPyGqQ2pkFLFYjCvTspeHmxvi6np92J/d9tr6trcHKXVdibq58HRaYNCCjO7fQRp86V5Mw636LoOUjn3bEZYK1x3f9YtJC+frV31sTc6PrqtomAdTUAMXriJIIbTJeTNsyhJQm7JDnZiou9eCmz59b0qKfJ7E4Y6gwvfUMboXVZVdkchFQSfFoE5KXxuUZNeE6F6NV98egJRQDbs+kbsQC8C5MlJ8DpFxQrGTcqYgJaZcmq5uWKiRJqW0qA86KQRSCCXT1NM5vyMmZ9F5cDtiUu60IKVh8erGjG90zr54GUYcBZ4S6C0oW40E7IokQ3YFuJ4Dy7cRCqmwsyOQvQLywz0ISfZgbqTzqt63mUtNV99xZcERt6uxemjxWshGjBh8HOBI4aDEviBjHbqOyUmM2BZ07jWfqIkeVMfC0d0vIy4NTl8nZfF1XVL9lQ1OpG6skyILDndLCVARSKFlcABSfBSGOmDY/fcdXf/ItIKUpqvufMlLzF6pEUjxg+s3AClFAyNeVQd5dLKXgTPaQy5uzx3btG5KmhT6tobld/9ADFd+VI3VQotWIZk14UkKd1IogoK7jLRVpwBZ9BGhLp1XQH/7QYQV+4CXHvqXzp1P/+vp7k3Ny++8wdfKf1+NN9wthyuQypkIhSOwbJOPTSpWr0kPTcDM82TQuVKtYXjZfshO6pcHf/XwlHJgxnvIzYCU8UboHfh95fyVD0uhio9XNc9HxtGhEdVB1JHJ5xmosGBTDCYiBzsyopWhygo8aqcE0/Nt9vREF6VkNVx680RACm2XqA3sHFbUv9C/Ed1Cl4j+lYOuyOjpOAoFNgS7sDGeld+/d+9jwR1+5jWpEWhZufZ7jtHyW3p5MwrcSaGKMZWwaZEW0L3GtCGkJ6KFB9G9zlYn5fs37J5fduSSMbrXTCdlUufvQnkzV3f54SZCofUY3wwCQWSgQaL7RhACx3oUx+RFnC0SdSiOfrMVX3tooPPfHzvQfDaP+Yob7v79nXs7/n3JtTfCUeMYLQB5Em8qGi++PDvPIIXuf6KgwcpTlhQBFQe+XYAhE0vLRU9nGzyrgJqqRKckiFImm1JUVRVcx/dFUcjKkURLdyqHRG0TOykOp9JQtDCMUATpTJ4pG6puwLIsKFRNdGyY+RxqaypgFfIopIdZGKsjj9Hew/d3bF33F283DtRJsYy6rrKGVnhaGKZFGhSqTFLFmwpIAYGz5CZFIKV933bEZBLOTx2klDfOY1oKLfZL+jW4ZiCg901QwKMkE92rBFLGF84vuOkz96bl6OflaBwugRSXQArpUuh5RC5HgcaGjkiTSJPSDoz2zembAN2r4erbD6vVrXMQroElEHAo2jLz+BT1lxTa5xPdC8j0HUNcPsNOSuMi7qTYYkCTYg0nxZwLtEijs2JAtm1ElPFBCp3PlmV3/ARG7V169WzkBA0mVAhM96JAM5uFx6IkwRFF5PN5JCI6nHwKIaIupkZAqGWkr7sgwv1cOBzeb+WyUEMk0naJZ/HlaDyxxhJUhMpnIWNLKDgk3JGLkQMOXx8oprazToJUBL4EOksEVGSXEue3ICGRJuWZ6dGkMEi5vMGO1sFWDJh0CILHBQcCzwIFB8LgDiaBFHOQQMrAvUfXT6+718kgxeUwR6I6Busv+i91oAOnVBuKn2e6l5g9fkYgZdYVty0Uo9V75bI6DlD01RjSpg1VV2DbRIcVWIPEbBe+oZgMRnk+pQdwdO9OzG+uuTebTT6aG+z1Ro7t3DV7yftmebpWPpTFN4yy2lU5X0VVw3xYvsIB3rqqsJaK1h4yHQ8BbdIKsu5GYXOPhJxBf9tulBniVQfW//CVs/kcKH3XDEg5F6M6he9sWvy+DdDLr2ucexmGTQFZV4ESiSKTL8CXgs4F/eFuBlcTReYWc1v0DcL3UsdkCjvxho8UrYmJr07bYZs97mueEOl75CDmQVUkWFYB4ZDBi4SOIwdQEVYPSm7um0c3fv+fz3RP3m2fn7/64w/n5IaPhyqbkfNLNKsZkPJumwfn+niZDlKkb0ouXeF0zdsA+f2zBzn9mwHfpPwlooO5cMiJigy39AiOZ5rxjYeH+v/tR/trzva+zlt+572WHP18qLYVBTHC3RTKnGBzELKFpSqlICNv+QiFQmy1ToDEIKcRyociHxxZQiGf43sT2+4KAsLRCJLJNDshKnoYeSgQVBUFK4d4PIacmUMuV0A0WgbLdOE6IhTqahPdwbEhig40XUQmNYiqmIFCXwey/R19va8+WTveGLwVpNDSUYVAGRbEKyfKbVGTMtZJ2b+ddBBTBCl3r8n5ZesqGufCRIhUhYF+jVKxHZtDJAXPZnF4oEmZBEi55U/uTQvhz2vRGFNPKC9C4vkSLNUcyePcFwJf1ElhkJLsnhBIabx6zRGtcm6rHyGQYvB+M2Qu0loCuldgXGD43hmBFNKktEkL01UNizRb0hmklLRBvkj33IDuJbshpntF5Ty6qJMiFD7Zdgp3r9IcWLzytmu9UN1GoawBWSEMU46wtsYnPZVbgCJYkGUZeY8o1DIZvHEwtJfPQifX3TxpVUyY2QyGRwZ5oS6qCs/fWCIOVSOmRQhpi4T+KgSxBIJc+I4JxaegPyos0lmgYwr0q5SRQ/bdAUjZioQ4NG2dlNmXreqW65fUO5F6WGMgJTD84U4KX+UafMcLQMpQJ8L29NO9ApDSulJJNMKjTopP/bFgvRR04gIfQAIpKoGUkS5I2ePPH9v8kxvGu0e83e/rr7jt0VBly91yrBYF0uqQwyEVkQgUUXmAcCm5uknkuGVCEgOXQMrj0WQXqaFepsXSPIsnYn+by+U+M5ou1IbjFQiV1yBWWY+uviHEy6vhuh48Ks6QzID1a8GVbZPDLBkcyBpkJwt38AicZM/jXTvWTTrIfKJjMQNSJjpS78D7Zl1+w6/6M97qOYuugiWF4MgaoOiwyT7QC8y9iONA6cv0V8EJOJwlmteJLkkAVErC6hO7/nbdljcf4In38oOt2HKhIDV62JeoX9RZUWSVueuFbA6qIiJiKDCTg7CzQ9CcTNLPDf7u0VeePms5Bu/AqZjWTSx47z3/NmBGPx2vnwuLuPhcXw06ZsRpDrREwc2Qb45E/ZvppEzrObtQN15aGAuU8sYlY4sryFzVpwUzwoBZcv0S4WsyMjTlwmXY1abiR89Kz/2/h16dMo3h7cZt1lW3/7ejV96iVzVDClch5/iwbJ/pMkT1cmwPshZGMp3m0FsqlhRyOSiSz793LQu6rheNPwDTNLlKTotD6sqYDnWIVFiuA1UTkM4MQzeIyhC4KKqSBseSIIsUqCtCUwRIsoPh4R5EQhIMwYSWGUZ6oO36I9ueGpfiGmhSAuG8p4dRsFxoTBcpOlZxN4WcrILwQKNI94rI2SmFOdavunuN6YXXceI8d1ICyg/rCgmkSEQg5Yg/XoSQu1fI7L+nbeMEOim3/PF9aSHyF3okziDF92ihRoumQC/C+StFkKJJBFLaoDHda3zhfNNVdxzRKue1CuES3SvoQJBAmJ517BrG5DICKdRJOYKYPPTggecnn5NCIKWdQEr9Is2ST4AU7iJSZ06gIiAtmkOQHQtROYvuAzsQF3OntCA+eT4vWP7BF7yyhvciUgtPL0feAWdZKBI9ty24HvmIaeye6VgFqJIEjUBSIQ+dXDstEwoF2FD4IlO/yZTN4vmuaCqfz4IrQdGjECmYkxYItst0H5U6727ghEfPD6KbuSx2FsfcvY7u3opyZKYtcZ5AilJHIKUWlhKGRY55Ahk7EA2RegO0+C4K58UiSLF67zu0cXo1KU3L7nzJjbeuVOMEUuh5HHT1+DpmjQo5qdGz2YXm5WEle6Bkup8/tvmxMwIpc5bfsjJlaS/VzVmMrKdAVCKwLAeaGmJarulSoUNh0FLaG5pHtpWH4FrchWZiDjxkMhku7vDcMkLIOy4yBGwUHXmLQInE91nSQPu2xUwaLg7QvVJX2N7ayQ0j17HHrysTW3Y891jHuXoGzoCUczWyU/ze5iU3f1Ywyu7Pe6oarqiGbEQhKDp7VVNLl6ohoqJy6iihFmrkjonci7qTkv4kEHQFk5JfhIqL/z92UY3jzkQi/TF741McE3FdqRJUsmzUFBVmNsV2xeTq4mSG0H7gddTE9J+LxujdXVu2EI9i5nWaEWhd9v553UP+cwuuvLE57Spc2SsJ8+icBVbS5LMfnNOA/joDUmYm1BRGgINcg+o9LcrZzYgWl9xJoe8j60mqkMuATTcOEa4eQtalRPgK/HzDcew7Pn/2vf92eh3GFPZq7CMLrnz/ylFXeSlUOQtKvBZMxyEwJam8zw51VGSFDUZUVeHOcqlrQppwoqlRBZqvE0EKrNnpXuWS+DootpChJmVNUXeE3M5cz0Q4EkEuZ8F3CKQZlA0Oz3E5WFdXXRg6UY6y2LdzCxoM5cHOnRNz0XszSMnbNle1OW+AFgHFpzGBFNXzEfIstO/bgZiUnxJIaV7+oTUFMbyuooHcvQKQwgtVEutTV4gWwrTIIsWCJCI/2I5wgUDK+BbEC279zFfTKPtzAim+XwQprK8JVmsEUriTIgKGELh7qene1vZtjx0bb060LL3rqFY1ezYL50UDNtG9iNBCNCCGVCXhPKAxSDmKmDwyRZDyB0qbZKUri50Ui9LmuWpM86FI92LhvAHJIU1KHl37dyAuZe9p2/GLtzUYmHvlDUsKUmynVt4MMdYI09e44CjKBLBMBimipAZFR+r+CSLMbBYRIwTXsqFp1L30IKkSUqkURw1ohspJ8gSkOUtNpkWpytcFmVpQL0sjF07P5cUl6Dog0FjMGaLFJlEhyYKY6F6V/rSClB617rI6N1IPUybiJHtHBdlulHDO6e1Es3QREl0WzodsAinTrElZ9sGX3HjLSqW8Hm7xog3WUzRLSf9DUJ2ojy4014Q92g0x1/tC2+YfXD/e3B/v9w1Lbnkm5Wvvn73wSuRsgcMuFS0Eyy5qeDwBluNA0zQ4jgOrUEA8XgbbtoOQUtuGrGnIFyzoGvVxHWTSoww6KGeFbN7pkCyHGtbk+qfDcahrTc8IB6JrwtB9OHYGmb526NbAo8e2/vdHx9vvM/n9DEg5k9E7V59du1Za0Cd90RKk303n7LqyylqEyqqI4YgCSVJElUPGyHEhEBOeyK8YQ9GlJx4/oSmxORB2sSPOSakoQSTZ29nIFhfDRWEW0y1KL8oxgALLdrjFSEJAXSWhW4HpBIZKv3Ug+yaS/V3EjfRkJ3+fCuvbx159of1cDd+F/L1zlt303o5B74U5l78XOVGHS61VZpwGepQZkHIhn93zbN/pnsAk6qKjF1sPUwZFkHPBj11XgKhQrkYBNgXBquXIeDHkhXo88Nir3XZ01bIv/9+fd5+rI5t19fUrXDG6WY7UwojXMBc774iwXIkX2XwApFPhEFtv7OFMAIU6JvzANYOHNgfdssuSG/y/ZSMkq6wzUQ2ijmX5YU0aFFWlYDRAoxRy6ljDhyZTJT8HxxxFR9teqpLuuKzCXT7RrKiGZbc0mmJjZ6yhFdDCyJG7E7uokbsXmSwHCx0CKbrnwvAsdOx79QwsiD+0JieE15UT3YuF86VOCi1AaIFcFMEWLYhzgx2IFiZmQUwgJSPG/lwLlRU7KSoDQVqsER+fQyLH6F4Wu3up6Y7W9m1PjgtSWpfeeUytam1BEaQEc9EL3M4JSBLluViACzop7YhLww/ue/4Hk3b3Wro0ACmlTgqBFDK54zsudxZNfkJOBaTQ2ay99Nqn1HjTzVqiFWKoGqavwCQKFpnOkEaFwiNtohGKXLmmwiNRtDTKSaPKNvk6usH8peA+mrul/ydRM9nAkliegIooa0E0AT2Pme4lcvGQFqc8g32fuyxE4VHcAtO9ypGazk4KgxQvXA+LQUrQiRsDKewuqPIxk7YiP9SGkNV/36GN359W4Xzj1Xdu8hKt1zBIKZpqnAApRP8KjArI6U7zTFijPVCyvS8c3vLDMwYpNYuvqVaM2h0IVzbGq2ehYMtMvSrkTRjhCBdvaN4YhsFaJ5oDVMwh8wFZUxkkS6qGTI6osRpksqUm0CoBuVyKtc90X2CdGd8v6L4ZdK+p8CyTE51UQH70OHqO7vJqDKxq3715y7m6//Py9Vx++cx3n9kIrF69Wu7KRT9hC/L9jqAlQvFqGIlaZMlnXY3AJAtMSvykiooY0BQEiahglDzvQ5aDjBO68AmcUOuXfxb/BOCmZGk73r6+lSrGgMgnq0NyGgvCBk84jBXBjQgU8mlOY/bNNHqP7UdYRXcI1m3Htv389fG2+m77fcuVN68etiK/qltwFUwpxMFi9CIxLXHXebzZlSkAncxJdYmv/UbhfMQZePDA5qcm/dCmbW2fEc6/O6Yd1xvYwivQy5MfvpljzrEok/6DqpkuEfK58k50Fd9oRNZvwHObhnHoeOjev/u3179wrgdr/oqbrh7N+luVWA0qGuYja0tw5Qgcz4es+LBtk6vQdF0QMKGHtBYK88/gCAM9ysmvUrGFSEpUcXRJiG+QQSuQNwuIRKIw8xYEx0FE0+DlUggpPnTRxKvbNiCiizvrxOoVkzEHaVh2V2PWi3aWz7oIrqxzxZ7NtYIgDqYxUWga8fFJa0FWsZ37dyKC3JRyUuauuntNxgutK6trZfqwKwWCWOqOU9GDaLo+Z2r4cCwTdrIH5e7gJw+98OApQwpPHr+L7vzD+5Ne+HNauJwXNOCATxrpE8J5pnz5HsKKi0L3UWjcSRkfpMxbdscRsbyllbj3GV8t6qaoe0X5KCtbI7cAACAASURBVARKg/weAnMxUUaq5zDC/tADB9c/9nuTnourV8tN7pysEWtShVActixyh4JvtdSJA4V1hmAXJCiOjXLDQduel1EmFj5x7NWnHhpve7OXXH1ZDpHN4bLWkF4+G5YUhieHYAs+cmYBmiTDMHSm3+i6ys9r2zGDLh8FqXg+bKLYqGowV9gKNshcoQWm7GSgSiIK1EnxBYQiMWRzacB1ISsEUnwIZO9rB1okSp6XfQdhycOBVzehRs3d2r77qWkRzs+94j3HxaqFtX6sCZYSRcElnS1RNSm82uFuJySd9WaCnYZkDVEg6H1HN05z4vw1H95UCDdeo1XWw6KHb2AvEhQQObNOhO/R/HQRFh1k+wlcDbywd/OPzxik0LYo00mOJDZ5RvncaE0Ld1S4QKDIcIjuJ4iQZBFmvsA0WLq/0T1SlgnIqrA8j++dNJ90ogk6DsKGBNMiA0SPv4eK4ZIahmNTN0XlOSM4OWh+CoI5jP6ufY5kjt7St+/l58a7Bs709zMg5UxH8B36/EXLP/hlX418POWgOVJeC1ENwZc1BiyKQdxCEaoexuDQCPRQGKqiIZ3LQpOVYiclqEJRYjlZK5LNZVBEnTpICbI6Ak41PTDY94EraYFfOIlyJVmH6ZgwFJEFXIqXg5MdRefB3aiNaevk/NB3Du966ZThZ+/Q0J5Xm5m36kPLupPiy82XXoO8Sz7xxZvgDEg5r87Tb8zOBKmxnIINywZ0FaDOCdGbqArruFAMDXkSn4erkXKq8PohF1t2+z/6m2/u+cg7NQ4Lr7n1OkGNfSHpaDcn6lphy1EULCq8uLyAI0BCVAVF1nghTk2igBZDVK83PuY4Kb7YES5lhBiRKLp7ehGJRfmQZFGCY5MnkwPZLaBMF5Ed7GYetuhmvnNg85O/P9ljr7/qxiZbbeyon7sYSctDqmBC12KB8LVIT6P9oUBE1fMQholDr25GQ1y67ti2n03agpjoXnlE15XVz4Uth+HLBmzHDYTzRdtS0yQBt4SyWAT97ftR7g7dc2T9A+PmpFz24f91X3vS/YtIZR08UKq6FsQEM4WQQkKJ6uXwOVHdAoTRHoQyg60HNo5P92pdvuaolGie7RlVcNQoHOrYF7snY9S4UsfJzCFPi0Bx5DuHN/x00ueEOilH7MF045ylGjnIQdO400G0OEWl55eLdDqNkJKA4vkwvCQ6D+5AuUIg5blxQUqwqLzyEkWqfTlcPTcMrQoFyYCnGqwxJcMCouLQ4FH1O5kehR4O8aLy5FwyxyxqEkUZsigzbVvzLSj5QUQMFYc6elDwBNTUN0MziKJjcaeRCpk+zWWPrI9ViGQ9TaGUkouDr21GhZq+tWuaEuebFi3v1RuvqPGjDTDpenYDF1EWfBMg9X3WWRB4M2QPqd5DUHI993e8+PjbuuhN9rqc7Ptbrr5zUyHafI2cqIWvaEzvIpBCL9aMksmQR5lBNoNIa7gLhjP8wv5NZwek0Hbql66p9PXo9owYbpk1bxGS6QwXqAVJY31KIZ9HJBKBlSeNngxFJXMjC6lkBvHyBHfjJFEFHBmKoiKXT3O4qEPrONI9S9oY2KJunZtNIaK4sJPdyAy3wckM3jB0cMvzkx27qbx/BqRMZdSm6TMtq1fryEQ/ocYqvpC13Fnltc0cCmb7MvIFEwoJqESFtHO86OCLJUgWCvb4NCDlVHSvNybSn/6ACaSwE3sxxKsUBkktek4LlhWuTBGapzTUqAKEZA9lmojBjgOQC4PIDBzfHakQVx3eujU1TUN73mx2wXvv+ZRnVD9gauWAHoZT7KTIbBFbDHGkTorkMMgkTv1MJ+W8OX0X1I6wuxe5ZMmkcVOBgsl0L+Kxk2hX0mPwbHK+omp2HI5ah217h/CDJ1/var7otpv//l+f/PU7fcBzV33oHzoHC39ZN/ti6GWVcHxagPlQ9RByuXxgzU05FCSMNy2mLtBip+S+w38vOhZSJ1JWFKSzGa4w6roR2HnaDgxVhmdnYYgWKqIyDry2BUIhifoyY+WeLb/YPJXjrr/qziZLiHZUNi9AjkwJjDKYJhWRlCAnhRdm5PhFy34HBkz0HHoVyA5cN3Lw+UmDlKbla+/IS4mfxRvmwRIjcEUVDvHM5UADQR0bRfZhFXJwXRsoDEPL9NzTsWn8MMeW6z9+rx2p/7xvVPCewleCMEe+X7lFXZPPi56Q5CDdsR9lyLa2TwSkXHPXsVDtvJasEGUwSjQ1uvNRVyBYCQbZH4pvwqC09sxxSIXj/7F/w+N/MOnzsnq1XJGpSdc1X6K7ahgFYh6oQZ5MtpCFrHiB0YIfhpPNIKZaGGjfA90ZvadtxzPjgrnS/jQvuvZiR63YGa2aq4mRSgaNpBORyOHLMgN/TlGAIAusG9BCAV2HtQB8yAIXHK0CWSKLMFQNdrIXjREXB/ftwuyLlvyybzR7c7SiGoRnCKgzh0cm21hC6go0svuyC1BsE1HZx+HXtyAmTR9IWXj1jce9ioW1Tpg6KRFYDFICuhe5UtF40BhZdg5hXeBU88ao/7VdP/vWn0/6PJ/FD8xetuYlsWL+SjdcjbxI55EASVDyFcnkiINGaVVlQ3HSUMwR+KnOFw6/+NhZ6aSUDiWx9IYy1aja3jdamHfx4iUwPZGNFHy+zqlIQyGrHtun57JpREJG4PzlWLALecgqFS1EaHoYmUyKO8mSQhQvH7lcDhrREW0TFREDfmEUXm4QQ91HulQ3/emu3b/677M4pG/7VTMg5Z0a6bO8ndolN6/LWu4aOVSOxtb5MC26ueosoHM9Eb5EuhWyPCSLOto4QZZAKFuifwWdkFNrUiYCUsaSVbmTEiQNs/aFrfhkroDZ1GkhVE4VNULoToHbhmTnGBJsaPYo+juPoiwWbsuMDD7Y/uqzf3+Wh+qC+rrYwlu6E7MurVcTjUjbHqAEiSgngxQSo1KiM3WsZGoxu+SK8ha6138e2PzUp6Zy8DN0r6mM2oX3GaLOFHziw8vw8x7njpA4XDZUrsCKajkKdgIQ69DdK+EHT2xKWUrD0/f96Mjd03m0rcs/8BkxWvFnfSOFeeX1syFrETjkbAMZiq7zvZAE4WTTShVxenHWCxmWnaTjo44yBd4RLZboEkR/4JqobSFCLl9mElZ6AP1dB1EVVR7T7Ow/H3jl2U1TPfaGxbc0Som6TjVWA6UsjtEMOT0leAFJOg7yrWLgRLbufhGkHHwVqj143fG9kwcps1d9bE3aDa1LUJijGGarWptpwGrR4tWC5Oahk2NbLgvZTkHJHb/nyPrxQcqcmz5xn6VX/YVvVMMRiiCFRPncurID0CW4sAlwUTd45Dikkf7ZbS//8LRhl6Vxbb3mQ8e8SH2LniALdnKxCiyIOWOEcyhYocdaxwhSSB0/gKiUfGDf+icnT/dau1aq7NTyTXOWKH2jOcghYiiIsEwbRkiFaaWh6yE4eQov9hGW8ji8ezNqIv49bS+/vXD+zfNkzuIbLzGV6KuOHJcT9bP52Zi3A81INE7zIQ1V19hwwLQdRKNR7mR61BUBVcdzMGQVIVXhTqfiZ9F3aDuBzP66ORd/MOcom5RQOTxJRzhShr6hYWjhCEzqkEqkeRH52asLNspkDwdf24IK2b61fff05KTMuvSaHq1uaZ0baYAjxwJTgaLxsOgFVE2iKJKzWS49CDfbj5Cf/Kdjzz/0/031Gjwbn2teevNGK9x0bbRxIbKuDltQGZzTPYbNRoqVWlr96H4Omf42hN2RF45u/NFZBSl0LA1XX1/hCtE/LTjC38Qq6hCva0E678Gk8qWs8b2QQArd3EjbQw6IVJAg8MsNdAI0ng9JUbnTIqsKMqkUIrqGsCrCEG0MdBxGZqALFRHpP469/JPJFwLOcNBnQMoZDuB0frxu4fIr/FD8Xz1BXS7rIdQ1zEbOBDuCFWyiEFA9jqHDSbtZlGdSW4+thE89BcYDKWMf4+p+AFKCR8cJASgFxRFoEomOYQeZKpQYHSKL4mwaUV1ihF5mqEiNDGJksA9meigTNZT3d+986uXpHNvp2vac9/5Bh1IxqylH6cdkQuCaAamOqkzcSpYDUeoMSJmuU/Qbs11X8GAJgUhcsBWIogKTNCmKBkGPYyijIWfWY+drSew9UHglHJ3z6b/495/vPF8GYNbKj9w1lMdPfDmEpuYW7gZRGjJRFfJWEHAGAmBFuldpkVsKXiN6KmlaJMFFJpVFNBxhgKIJwEBvJy0hIdrJ57z86Ce7d63vOtPjnrvslkZLjHUmGufBlVW+R7PFsy8VF/WBXSzpOoKcFAt7tq1HS61x3cFtkw9zvOg9H1szYimck8KdFIradYPOAHVRRIH6EQXWHdF2U4NdiAvpT+x77pFxaUxLP/iZ+ztG3c9Fq1rgciclCFyU2aDFLtK9PIiaAi+f4zwZzR+ZUCdl0XUfPWpq1bND5U3I+6SZITEyPcVI8xiwE4kpQIvAkJjG6PGDiMvpB159ft3kQQq+KFZc1+6G482IxGsxms9xQY2AO0cICTYchwp7YQ4vNoQM2g++gphi39P78roJd1JKc+fii9eqXrn4xx29w/9YN3s+YtX1nByeyea5yMg6U0mGQyxMlh260FQ6XzYMRYFr5gDbRHJoELnMECKa+dmul5/8l7m3/Ik2mLEKFbVzIEgh5AoOtHAYlPHI30ldFc/kFHKi7eheHgdf24SGkHTrkVemR5Ny8dXv60JiQYMfqoOrkgED6ThI3+rw8dKr4AZGDCFNgJXuh+aM/NOvn35gWkHKvGW3bcjr9dcRSMm4ND/J3iCYn1xS5OR59kKELuSR6W9H1Ev96uALP3jfmd5DTvf5uVfdenfOU/7PSN5bVD1rPkQ1BtmIQdIMjIymOPeJxPOkVyLrYaJ7EZ3QoaIx5eCRxonc5Qp5xCMG3EIGfiGF5EAnOauNSnb6h0de+e/PnKv9f7vvnQEp0zHqZ3mbs6987x2OoH8hZ3nLqxvmQgnFkTVFiFoYrqhxO/JkoMIXUBHtk1DzVK+JgpSTk8/ZOYydgoLv5N4N8W4VbSxuktA6iVwpv4AE9dSCJg9vx8yhskzHSH8XdMHxRwc6Hofr/8/eV58aOMvDdd5+3dxla/6HF258yKhpxairgGpJkuyzaP5kkEIVcEcKLAVnOinn7ek873eM8xNkn002RJcElCLUSAw5z8CQHcaBdguP/OjXg7PnXPO3f/8fm795Ph5Q67IPrjJFtTVbML9UU9s8a2AkCT2agKgaXE0mOtiY/XDR7pcJsNxZceC5eaiSh+TgMFcPZd/Pdx47qFXFw+uiOr7+6q8e23C2jvvilTc0D6SU9rrWhUha5KKjQbRpUSYGuSLUfSjmf5CFLNXUe4/the6nr+05uPWlye5H82XX357y9Cepau9JBiAZgW0zUYg8ByJ1OChPg+7OgojMSB/iYuYTR1762bggZc6qD/+zG6r5LBXCfApb9BVeYNKThjQprkROakDOdRA1NGR72qE5ybmdO546Mt5x1F18/eFwZcscXyuDKxnc7S8VwEqdei6S0f67Odjp4/DS3d/q3rPtD8f77rf+/oti5Yq9biQ+i8eIuhiaEUI2m+VxkWQq5kmQ5RjSoyOoCHs4fmwXFCf5idF9W8Ydp9PtT/Nlq26X1MRfmbK+wlV0RKLlUENRCLLG3ZVoLMGhoyrnpeRBGaXUORrp70GYWjqe9ZIA+6v71//457SN2mvXVqXSfn/jrAUccMr5P2QAIErs1EdiaNvOs8ZKE0yIZgqd+19HpSGu6du/hb/jnX7Faud018y5vN4PVcFVYvCYMuizfTIFsrKWjLS1hRwMTWYQXSbnv3Zky8+mle5VOe/qF9WaRasQrYYvasxUIdBPdK8gw4wWWNQTciE5GSA7Anuk84X+3RvOeiflzeesZtENvxUpr7/fFNQKR1A1x5dRVV2HbN5GoqISpm3ztU7aNBpenyhpVAMgiqEEDPf2wsyMorkm4R09/OtcmS79gxzyv3Nk8zP97/T8KG1vBqRM18ifg+3OXnLjdZ4e/ruso60ur54FLVaBvCMx7cqjap0feGBzpYi7K5SR4I4FEZ28S6cDKSVQUnovfd/J7+UsD4InRatjQuvEo2VnES2oOhA1QyYbvEIBimZwCGQiZsCkMDXRQlh2WKQ60tuGiOx/S/DMf+14fdM7zn8/B6fobb/yomvv3uaHG66y9QogWoEMeZ+LFCbmQ3UESF7gHMIZBAxSPMjk9jVD93qnT9VvxvaoC0rXpwMocgi+FEHK0nCwx8Gz23raR53qbV978Ni0UrsmOdBC6/I1D4p6OKGFooOjGfMjw8lsRCC3MuL/k503uUORsw0Jx30X+ewIWhprt2mS2FdIjgwc3vrzKTniTWQ/V6xYYfS61fep0UovUl0jJlMpzlMXPZcuYXiSIJDjs+CJDgnQVde1BrsOl0Wk/Ff2v/byuDSpN+/DZatunT9q4rPhitqc6QuqSMUiMseibjdbENMnFCEUiQrJdNrLDPf7dSHvkd2/emLHeMcz75q1t1lK9H3RmKH4PinxFcrd9mWqgIsuuw86xO6lElQu5/i5pCAW0n93dMdzyfG++/IVt37B1spqRDXqeaqusvbOd3xyswqs6Nh2mgQcKNi+U0gPh8Ji+pd7Xnr28fG++1S/r79k5VcTNfNUS1B9PaQrpkWEaYmoMb6DnOB5viAJYddzXE/xRp2Brr1lVTH/27te3nHGXcXZy65/v6eE/wyC1jqUzC7QjAREJQTT9lBeXslW/lY+g9TQcVSXR171skPtZQnj3l2/+tnWk4+FOjS5SPbeUKTclRRV9kVBEETZt1xbdIh/xGGPnN/uC27eVx3THek/HjY04xsHdzyzfyrjdqafuXTp8r+HEU0IobK8LUUVxyMXKd8XfccTieImCELOE4WyygSGBgdc0Skoujv61K+3PP/LM932mXx+3lU3f9YKN82TjIirKS4JvEiT4jmlVq0gCS7piyjGxsl5fiapynbqtd1bnv32mWx3Mp9du3attL3N+Y9QWSJiO37L0Gj6KsiUsUO6ZRmhaJy1UNRJccwM/HwOcU3I1EcjP7Fzo/FMcuCvD+89P9ZcMyBlMmf+AnnvrCvW/FPKET4FOVpW37qABeyOr8Amm056RJFbykm5JycmwUQS6UsJ6GNy/MAW8k1ZKyWgUgoOU0iw5fr8iJF0Hal0HpFYGVeNiH5AQl1ZcKAKNmBlWFwvezkcP3YQhuINIpe6q3PXhkmLRy+QU4YFK269uXfEeWr2pauQ9FR4ehmyts2dFAJ8KgnhOHSPQAoJ54N2uEi1p7MNUr53w665iSOXlol9QVOMW29BC5vF+3y+6fXW836hjPd5s59FuuQbx7S0dyflF5Xed/KOj52HUx3Nyddy8XtO/g7KsiCJthiFoMaQywP9Ix6efelg1hSbvuFHLn7wf9/79OHzZpymsCNzV65Z5FiolCTFoWK/JEmCLEmCbXuC71l0FZEDj2Aq5pa29esLU9jEzEdmRuCsjMDcZbfECpazRBQ1V5RVR9RjrlOwPFmWBN+2Dd/Pigint87M07My3O+qLyEAm9eSyz1fcbRoyHFc0bcFwSetCgXKirZJBo6qkE33H9r53L7zbXBmQMr5dkbO0v5Qxkp7OnRfwVf/lxpOiLWz5mEwXYAWTSBrBdZ+5HwjkmOIQxQALqpyh4UqbOTuQNZ/PjmDFK31gl0LBFciJV7RSwjoAqV/p396c7elFCJ5yqUUifyLidAs6qeiDwc6Uc/F4jBI38qg68g+xA11s2Rlvtm+86nvnaVhOm++pvaKO/dHq5oXiDHi50YxlDERisXg0k2EuPOUgVPcWxqvUkI1Vfy4OnoWhfPbHnrfrvnV7ZdGxV6IJeUxnWPmyQTBagHdgjpmbxcEet4M7/m5Izx2J53VsWvpZJASANM3RFqNWeoS4qfT4bGQlgsFHEAXZBbRi3OSyOWF7FU9PwgqjMXgZTIQwwkMoRxJJ4ZNmw/jyLHcTlts/NFXHjhw3/k5YDN7NTMCMyMwMwIzI/BuGoEZkPIbfrbnXXHzXVkP9/WOZOe2zF8MNVbBfvnU+qPwJNOTGajYtgWV0knJKthz2K6OeLmEtktpqiWQwj+LFfVSkn0ATmjxHCxaA6ASBKydcBaj9VMpV5k6BIxyxt5Pny0BHOaMs2TSAewcIorPLe/CSD8Myf9TKZ969Nie5/t+E05f/ZIPfjQP9Qf1cxZy6FrSEhCOJTA8mkTY0HnMSsYEwdiSzWEwztQRO1cgJSL1QiLlZbDcDX4Uz3tA86P9mgEpU56DpwMpBDCKdtOBA5/IVuKllG1KwuZrh7RJDiVXCxzmylUGckDiP0ESO00OMscgAosgG5xMTWYWlCacciPYdjSHpza09128aNkfD8N44otfXB8EMsy8ZkZgZgRmRmBmBGZGYJpHYAakTPMJeKc2P3f5Xb+Xg/DXaqi8RY+VcZ4KcdAzjgJRj/Bi1yrkYeg6PM/hECAKA+KgqZNeweL4xML0RMJ8cSlbnFGn6qbworoIUujvtIaSiM5MQV1FFzL6yf9fBCm+ayFKlqiZUSQiGmBn0XHkEKoSkWRutP9hbdT93OHDTwV+hRfga8HKO6KCWvmyb8QvliMJJE0B0KNkcs7gkZKg2e2EwzKDkEyGDEVAR52nGZByAZ74EuAL2lPFzgd1qAKb8OAaCww56VzTtUIeTDQPCBySriDI/CheiyI59fmsOyMzDAKPQQGBUt/IfclHltykwvXIuBH0DPn4+fN7RvNe40ZPrP/GV7794jsSzHWBnqmZ3Z4ZgZkRmBmBmRGYhhGYASnTMOjTucn6K2/71FAy862ahiY1WtEAT69BMuewLiQABz50jYLRcly5ZY/t4osWR8HiaXwtwhtAyknc+TeDlLEJSHkfXJ0vdVOCRZiminBtix3AyEIxpErwrAJbFGZH+pDsOViIKP7t3XvfmfTTs33u6pas+UnW1e6ad8kSJAse5HAcWduH6VCeAUlRg3ybk0HKyR2nGZByts/IdH1fkUJ3ckGAPfeLncZSkB3T7oKuFoGRUsAnKUzIapdTqgWya2FUQ6ESSKZMhBJ18PRqHBsU8MuNe7C3rbC3ed7Vt//N17Ydm64jntnuzAjMjMDMCPz/7Z0JmF1lff+/533Pdte5M8nMZM9kZYussihIEaSKRcFSa2v/rdb+1VpbaxEXVGgsLW61ouBS/f9ZFLdSBS2gqCCyGkNYQ0Ig22SbhJlktrudvc/vPffMvROSEO5MMjPJ7zwPzGTmnnPe9/OeO8/7vb/lywSYwIEIsEg5Cp+PaUvOOjOdy/yzZrVeVBWt6Jy3BFWXirRNVP0Inh/Bzrao7g8qjUQddTPIONckFipUQRKnpiSJWwcuvm+0ZVEdwGijpZ7CWpNJJVLoINESwnc9WHZsRkRRFS3wlSERnUtNesNSLzRvOCzv6fu17jn/sPGpe5+fKkva9eo3XKLnu/7LKsw0Q2nB0wwUyWjXTIEKg5TxXJzcxSJlqizqKxonCY44u4qMCFXdSLzaI+85arNK74PEMZ3a1cYnxF9VdIWECb1/lLFCPVvLp1ROsw1O2Ipy2I5Hn9qJex56fltq+pJvtXUu/OYnP3v0tPd+RcvCL2YCTIAJMIFJQYBFyqRYhokZxIJTLzhRS3dc2V8K/2zG7LmQZgaBkUbF16gFFxwyQNZrIkXlwdNmyVf96ZUhGnWa0gy1wYrrS+qbqfqMEtFSq1VpeOLoHFlL/0qESdzOOI6mqP7j1JqTisbJeDL0VY9/+pnKxYeHnOmrWpWoUkTv9k2YVchevWnlXZPetf6Y17zxTUO++XOztQuZtjmqkYGv6QiFqYShqlenNqmNAkVlBmkIKEWONrU1UrQ5Hc/C+ZXfOf+pJR3dJ3JNyqF+X8bGd7FIIa8JEipxeld80O9j34nkJ/H7jGpPqK4k1iqCul5EkUrNpPcKdAOaTk7ILSg6eWzrk7jhW08g3znzl1/97543HupZ8fWZABNgAkyACYwHARYp40Fxil9j8RkXLy864fsdWDPmLl6GqpZCyZOwyWfF9eNPdlUePG2aqW0nfXWVKVAQpWKzqFq9Sf0T39ERlRHxUesQlRQBJyJFbckansYkXUzoUhXwW5alnLGr1araiCnXVLesuoDpmod8ykBQGsDgzm4ElcGtaeF9eOPv7vrJZFyaOade+LY9RecnnfOPQ27GYgw7GspVF9lCAcPFqnIcJpNL6sSkSzJ7q9WjsEiZjMs5hjE1RD7I70ZFU5R5Rf1QqV1Jk4m6dkleEAoyEIujJ6GUiHQbvpbHUCWD3aUsHn3iRf+hlVu7Fy49733Lb7jvvjEMlk9lAkyACTABJnBYCbBIOay4J/fNuk6/+MpSYF7eOnPRdM0qwNfT8CITZEwUH3HqUewvQGkoQnmwkHw5aJFS+0yYzo09OOiT4lqO/Uhr1dhwko7Aj0BChSIp5IxNX6mgnGpmrJQNN/Bg04a+MoSUCGFGFciggm3r16HFlE/bmv+fG1f+z6Rxy5518kWXDjnh7R2zFyLXMQcDVQFPmrHjiSSWcV0BRVHIcE2voU+K5pN6FOJHB8VUOJIyud9Xr2h0e3dLU7bAcaQkfgvWjGvIcIieDSngRCF8Svcy8wiM6dg5IPH088NYs67yqMwu+e5V1z34jVc0Bn4xE2ACTIAJMIFJQIBFyiRYhMk1hOVizlmrP7ujr/yx+UtPhJVtgwcDLqVcCR3UkVYV19smqo6nhAo5OauceBIuoa+EBHmdxO1xa34No1oTx9vr+lGPuiSRmPh3tbqXEY2UpIzV8vE1iuvQpp58W6gDFo3Uh0mZ+m4JQbWI3du3oMUSy7WgdOvWVT/fMJGs5776zZdUwvQdbTMXIBA2jFwBZV/AV3U/o1v5NhbMN475cIiUFbe8/smlHd0nUbqXThpyZC24BfFYnx96QJu38gAAIABJREFU74wcqp1z3LBCoyiloPxKv9ZCuPYe8UXcncur/dy2UO0fgN2aQuRUEWoWBqsRZHY2AmsW7l3RjcefGxjePZh/7Ns/3n7+WMfL5zMBJsAEmAATmCgCLFImivwkv++cUy9+WyhSV2mp/PHpfLuVyk/HYMWHTKVRdlW5rur8petC5cIHIZkO1qIAqvNQMNKZSMmNl4iUeBOWFNInXb/qImVfBfgNdS21bmCeJkGXpk5HUejCoI5kqn7FReCUYcsIg7u2QQ8dxx3u/d7uZ+75m8ON/rTT3pLuLhfvaZ97zDmwCxBWC1zNwlDFg55Oq3S5mlPiASNSSqCMpMvFLWYPRXcvFimH6QlRIsVUPiaUPhnXn7g1x6HaGDQJ0H9upJopeL4Po9ACb2gIbiAQ6K0QqZnY1qfh+3esCnKzT/5hNeq4/up//+WKwzQLvg0TYAJMgAkwgUNCgEXKIcF65Fx07okXvnV77/AP5yx5VcoqdEJLt6oUsMiw1YZJwKOcrDgNi0IalKIVBKp6Jfl3TKOhGLiGJy6Or3UGqxXQ76+mpZHoqNoVLTY0TO6rojgybpsc+h50ESFjSlSG+rCnZxPyZvgzw69+e+Ojt995OFZp6dmX/JMb6R92Q2tebvoceLBh5tpRLHuwWwooq0/D47QtOvZuQJD40IyIvL2iSixSDscqHqJ7qKp3gSgkkaKe2FigKH+TAKDIiozglSMYGV2lVYaRBera5QU60vn5WL8DuPeRDVizbqg7XVh6xxe/v/bDh2i0fFkmwASYABNgAoeVAIuUw4p7at5s0annLXaizL+YLTPfUhHpbKZ1pjIcrFSpsJs22KHaXmlareNQWI+cjBYoyUaszmFv08fGSErsdB8fiS99YwvjeFMfd/6iUQRkdAdNFZ7Tp8/0CbXrVmHpEkJFWVw4g30IK4MIneIq3S9+cNuquw/JJ85zzrx4STZf+Nut23svnzlvEQy7BRSNGnYitcEMyfmbygqoTjpWJiNGl40pb7F5H/12393RDoXj/IpbXv/E0o7ukzndaxzer0mdVWOalyotqT3ctWdXo4J5Ei2qJiXuoAfpIYo8aKZA2YvghhZ0u4N62qF/IMCm7QHuX9m3JdV2wn/k/Nw3P3T91DU1HQfSfAkmwASYABM4wgiwSDnCFvRQTmfWsj+cu3PIebh9zqK5MpVDtrUDumnCDwEv8OHRN8KEbpgqvYv+3RhNST4tjsVHXG/SGBXZ/9jJJ2T0b6mQPN7YB6omJRYpVBdDP5QqhYqiNKZhYbg4hFwmDQRVwCsjYwrs3LYZ3lAv8lrpnpTu/fsLK+/99Xiwm3fOZf+YzrWdFQrr4sFiJTutc1aclhMKQDchRArFqgsrlVeiKqp5ztCXfUWR6u1o41jL6JqdOIq0H8f5G9c98vOmUttYpIzHk5Co64ai95o4qdel0PpTFFJCRBYQURti+o9WOkAkA4S6jyGX0gLbUPRT0My5eHrNbmzr8Z7rr7TedcUXV14xjqPlSzEBJsAEmAATmDQEWKRMmqWYIgN5+9vlzOdL/xhK84NmZtpCo9AOaeegm5by9nB8ICT/FOXlQY7ZcUvVxjQmEhzJZlvZgYw8hfXi8ZGISUSVLvX6lLrAie0fVdGxpjU4c9P9tRHnemqClEqlUHUqCAMHJiKkLAkELoywimCgB5b0sXvXjrJpyc9LLXjWiMKBNY/+4t6DWZGu0988I4rk2X6o/xWs9EWBMI0qdEzrnImIunZRW1iqm4GhRFMYRPBCMuDTVSOCMKRPzUPFJ0ntarxvYx2K4lhjkbw2EpJFysEs1CR4TSJORr5qIaLIV8ETHTY0EigUZaMaFREhEBJOFKEcmch1LsVz3cN4dFVPecNWb9v8Rede8KHlP9k2CabFQ2ACTIAJMAEmcEgIsEg5JFiPjosuPuutHxgWbdciVSikcgVYqSxCTUfFDahJMaRhqvT6UIuTuuodq5LNdhwNqQuSWFyon40U1ccF4slRz91PflKvdRktfujncaTGqXrI5tJwnAoMQfn/EXy3DFMK6KE74v0yPLQHA3t2IfAqaGvN3pW2jVy1XExJIXxN6h+KApyiBdr7Ik14kgwshVEKQxyze8/Q3Nz0dqRapkFP5+HrBoqOD2nZcF0PmVwW5WJJ1eqYpgldSFSrrmo8MDKLmhdK8m/q90RH0s2rPv+YBYuUqfEeG9XNa68hx82EqZW3BknNHiiCQg8sGTUKG6HIIjQoglLAXfevwS8e6K0cd+pZl1/91d99c2rMnkfJBJgAE2ACTKB5AixSmmfHZwJY8JpLz9hVjD4Tavr5bR2zzfy0TgTChONLhILc6CmiEj9mJA4SB/XYnb6ew9W4KW90nK9DjqMNo7t/UXekuPYk8VuhmIWmkfld3AnL8wJkMhkMlYpIpSwELuX5B8qGRdd10Ov9wFW+JJJ8VgwqXPYxPLgbTrWkBIWuXO5FEEWQ5NtC96PifKlJZTKZTmVVG+GBYhnSzsCnyIlpqsYCsegKVfcxi37mOWozahmmMmukiMqI6FDjrlPZV0e0vSMpFEXyIzHKcX5wx3PIBLtvXPfIXU2me13wxNKOTQeoSSFhGdfKyL3S8Kbcm6LRl0QZJ45urhX/YHR7aIp8xY9u0pWtdpI6P05jjK8j1FonxqUUHRk5arUqiYghlpT+F6jnNo1QFBDK6Vj1TC8efGzrLs1a8FQ2P/3Sy7/8aGXKMeYBMwEmwASYABNoggCLlCag8SkvJTDnlAv/wNfMq9LTZr0u0LNmpmUm3MiEF0pQDzDaTJu2hVJxENIQsCwDlVIZlm4pQaFqKyjCQYXiZBdBUQ5dRxB48c1qG8BkCx8XlFOhMaWTxUKg8aD94IHqXZJIRNIZTN1CpY/RzZMamLgof9SbZC+zPYqO0GsolYvSupReSqJBqhyBzq6ZVe5zQz/aL0ZEB1unE0dT1L0pvU2Y0AIHeVHF4I41yLm7b1y7okmRcvMbnljaufnkrOiBTvly6kg28CQM4+hXqIVTW6QoQUCTUT2soalakEYBkgiWhieAviW1rLAQhDgaFglqIUy+QTWREsXu8aq9sC4RBQ6kTvVDHoSUCHxfRRqV/4lhwnF96NkChlwJLT0b67e4+K//edKdNvOkG8zU4hsvv+bHz/LfHSbABJgAE2ACRxMBFilH02ofhrkuPudPzut+cfCnudY5+ekz5yPS09D0FPoHisi25BHKCBWnimw+o4If1bKjIhVqy0cbbkrHqplA+r6vhEpdgNQ2ypQ+Vts7UzzmJZ90v4J5NooUtdncqwvT3r/f+9KqpqR2jBI8e31Svv8h7fUp/SsYO71UR6RqGCh6hdBBQatiePtzyHi9YxQpW07Oiu01kdIgAJVIo3WKapGUffnZvMJJTNTLE5ESy4w4SpekFiZitDbf+iLXu7HFitSMBbTmARoJFboGiWeqfpKqFTcJbStlwHVKMG0qjAdCL1Cvo0jaQNlHujADpSCNngGJB1d1Y223+1ym7YRbr73h8X+bKDx8XybABJgAE2ACE0mARcpE0j9C7z3jlIvahZlbDpl+u55qaS9MmwFNtzHsutB0A54QKFYqMA0bhhIhlK3lq5oN6gZGDvYqTcaP/10XIS/d0NOn+WM5GoXFgeoH9n+Psd1/LAIrESkB1f1Ia5RISfsv3vTc7+5+TzNsVrwkkrKXSBmJpFC611jn38wIx/OcJEWrFq0biXaR0KD71NoC14S0uvO+njkSKHFrudo5pvreCXyYKRPVahGWLRH6AQI3gmVnUHVDBGYGPqV2iU6sXV/EQyt61iE1/5qPX7/ye+M5S74WE2ACTIAJMIGpRoBFylRbsSk03sWnXNS+fbDyaLqlfVFb51zY+TYMVl1IOwtP6JDUvtinSATVYsRRjCiMU5gouqIiK9QyTKmYWKzUfVWU9TpC0bDJnBA2Y92kjz2ScshEitwBnfobNwoRlRoV1/vENSljnf+ELFrtpnsJFPWcJeNJ1qX+Nc7wSubbkMI3UouSdIEgz5NYpMC24BT3QLc1lebleZTUmIYULaiEKRRFFpt7qrjttufcjpkLvnPltza9dyKJ8L2ZABNgAkyACUwWAixSJstKHMHjOOY1b3tP71D1H2SmcHJn1xIEMgU3kih6AYQ0VC0KNRo2TKnECgkXLdRU0fpI9tUUFClJe+QDL+04iRTdVD4wSbpX1t9985rf3fXXzTxWK26hwnkyczyQSDlSCuf3ElkNfxH3Ng6No3ajUw61IG6xDekrfaPqoCIdMkjFhfNuGVqafuGh6gF2fjoGyxloVhd6+g2semFnae36Pc9lcgv/9MovP7SxmfXic5gAE2ACTIAJHIkEWKQcias6See0+HVv/5P+SvQVI1uY1TpjHgJhIZIWqn6gUrtAxfLkJUIf3pM6oaLjms9KfUqjN/VjTfcaO6qxRhLGJlIokqFqUqQBrVaTUtyxDhmvb3xFykitRRJJOUJESrJ8DelcjeKk/nwl4oSaKlANStyJjXxN4gwvD4HKEKNcOB0ypPWgH8TF+L7rQEu1YShohavPxa8f6ca9v9vQN3/JOf+0/IYHbx37c8hXYAJMgAkwASZwZBFgkXJkreekn82Cs996TMmT/zpc9i6bu/h4LRBxYT21EvYCasFKaTE6IHXVklV9Gq3VWw8nnimx/3rcyHisdR2THtoBBvhSkVJGsWcdssHu7zz78N3vamZuK245//GlHZtPycqd9XSvUSIl6e51BLQgJiGhDnrI6h496tlqiJwkz1vyxI10Aau1kKOOboFq/BA/lzKMO8SFrgZhtALZeSgOZ/DImj6s7i5u6SlbD/z7TWv/spn14XOYABNgAkyACRwNBFikHA2rPAnnuPg1l52yu1T+bKC1vJG6gOXbpsEJIlT8CNApwmLADcKRtr6Jvwp9pVbBAr4SMCGSFsTNTfLgUrL2f+2k2P7luoA1N7qXP+vQihRK96L0JYoc1CIJYRw5qNekvPwYJ/UrRtWgxE9WYgIaj7vWjlq1KK7NRLkwxm2Lk/SvEJS2SIK6VquikhgNBEEe0GdgfXeEXz60yVu7Pdi66MRzL7jyujs2T2ouPDgmwASYABNgAhNMgEXKBC/A0X77jhPeeFUkM/9o5Vun5abPAIwMil4EK1tAyYsQSQk/DGFIKkb2gcCHLiLlO0Hu7Z5fK6jfq3Xw0cLV0ADXCxDqpkr3ykdFVHs3IBv0fWf1Q81FUlZ9/w+fXNS24SQr7IZNZpNHrEgh8VVrIR1RM+ekk1zNO4XiK9Rq2ScvHAlN+fIIwK95oegCXliEYRuIPEpTFJCGBc8N4WsWYLejp9/Eb1f0YGtv7nGRXXDzVTfcdf3R8mzyPJkAE2ACTIAJjIUAi5Sx0ONzx4XA8cefl3WndXzS06x3iFTrQj3XhlDPohqKuNZC6Mqd3dQNhF5F9fhKmzpKpZJq5Uqmjs21Dx6X4U/oRbTAV80HYNrwnSJSbj+8PRuRDfqbTvf67X++9pkzjxlcZgZboHleXaQo/49GM8epnu4Vi5Q4QEJzo3bYo2uEotCHMMiwUYvFiU9/MkkwCwShD5mXKFXKSOkZaBqlLaYwXCFDxpl4bG0f1m71n6hocz51xefv+/mEPih8cybABJgAE2ACU4wAi5QptmBH8nA7T/zDjAOxItU284TIyCHfPgcV2hQKA9AMeJ4HU0jVCYwM8lKpFBzPVR2VjlaRQp//Vx0Hwk7D1CO0yQp2PLcSHZb7nacf+FlTNSmP3XrhM0s7tiwz/E2wyacmiaSMiJQ4rSluQTy1n8gkPStpcR1XwdeMHSmlUFJdia+aOeiUWUiCMCAtYwKGgeHiADItLaiWgYpnQ9pzsK1P4qYf/r538UkX3Px3/3rvx6Y2IR49E2ACTIAJMIGJIcAiZWK4810PQKDrdZde6iLz0bIrXztz3mKV9qUJG6aVUp9iUwTFNi24vgdpmUexSAmhQ4MmBKoh4DlFJVIqu9ajRQx+Z/UDzaV7PXLjH6xaNG3TqR25AcAlk8K9zRyPIJECqmvSIBKHeRUzCeI0MM2H54cwbAA65dVFIFsfoUkEkQE3BDK5VgwM+4iMaaj6Bfzwp7/Hxp14Yvrsc89d/vX7i/xGZwJMgAkwASbABJojwCKlOW581mEgMP2kN3030Ky3pvPt+c5ZCzBc8eFFGnL5NlTdAA7VChj6US1SIo/SvSQiw4IuAmT8Aby4/gkUtIHvvbDyN/+nmWV6+P+d98Spi/pOFs56kCXhEWvmSJ3jao0XtBGRQoKMBIoHCB8EIPRCuKRbBDWdMwFpww8kvDCFMMpiuJrBE2v34M5fd29qmXvsv2weftV3b7vtNoq38MEEmAATYAJMgAk0SYBFSpPg+LTDQ6Dr9DfPiGD8y2DJf+/cJccjFCm40FF2QhSmd6LoOEdxTUoILQhh2TaGHU+le+mlXdDLOxENdF+y/rHf/KyZVfrva47Zev5p/pycakEc+3yMHC+pSRmrT0wzIxync1R767hIfrRIoVqVOJrihT40KlXRdYQw4QYm/MiEEGmEegeeerYfT67pf9qNOn/xsa8/+/FxGhlfhgkwASbABJjAUU+ARcpR/whMDQDHnHXx37447F4lM9NmTZvdBRgpOKGOSE+pNsRHZ01KCBFGqvDbFzpCv4LpRhWDW5/t2fbwf81qZmWXL18u0lv+re+j7z+ttdr3BGxBhRh7iRRqAk1dr1RNyhQWKWpetfGrSEqtMQCBo1bCGuBFIYxUGn5ooOgKSKsVkZbD+g07sfKp3tLTG+0XTnj1ha/74PLbOLWrmQeOz2ECTIAJMAEmsB8CLFL40ZhSBGac+qaPerCuKLTP6tBSecAswNdMRBF5XCTGjkJtoOMj2UQ3bqaTDk51iz710sTj4rAWgyfj2tt5nv69fwEQ11CESpxJatMcUX2KD73aB6+/e6j7ge+3NLuwV16GLR9930lzc9p2yLAMjVo/q4M28dTpioIPykAF5FszkUeyVCPL3VBb0rim+2YZIhJxVpYW0ryUZfxIhy+KsoSagaKvQVjTIOwZ2LrLw5PPbsX2nso9vpj5jU98bc1PJ3L+fG8mwASYABNgAkcqARYpR+rKHtHzWi6Oe+1jV2zctfvzHQtPgpVvh6ZnUHUimGYejhcCQsI0yXgwgOdVEJHVngC8MFKFz1K34bo+hC7VNjuWCDUjPtqoHhbBQmaV8TZbI3dEiJECbjIGjD/Nr71F6XuVekWvodfHI6aaHLdahi4j6EEJWelhw+pHB0trf1Vo9hH4wRfPfefZx/nfaxGbkcEeSFQBw6RwDcLARhRqkDkLzmAvTItyoWiYDX9Kku8P5F2TiInEJLKJwapEtNr5JNoUE+LYeG3CpIrgQ4RhiCAIIAUgqGNcFCHQNQSRBlOkELoeoiCEpOITAVUY7wkLrtYKkVmIO+97Fo+vGXq+a+k5f/qha+55qokh8ylMgAkwASbABJjAQRJgkXKQoPhlk4/Aoleff1ExSn0qslrPyrZ0yFS+A1VXh5VpQbHiouJUoRsaDIOM+CKEIlKbVNOwMFwqI5cvKKESi5TDLVBiUbRPkVLbZIciVJt/apM74mwfQQmZRKSUHAeZrA3dryiRUnyxG2mUP/bCgz/4YrMrdt2Vp39ohrX+uj+5cJGG0vPQ3CFoyhvEgGbm4LsudDMEIq8+rr1FysuZa46DSIn5JetW8zmpib1YOYWqR3Lou4iiANI0SJ0g8n0EXogwoj5eGgyLquMjhEEE07KoAAX9g2UYmXaE+nSs3VTED3/2fCnfueA6s+W4b3/6S3d3N8uWz2MCTIAJMAEmwAQOjgCLlIPjxK+axATaj3/DOUUvvFtPt+WWLDsN/UUfut2CSJpwglD5qRSLRWi0z0agIiq+76sNtk7dmlQko3GC8caXIhYvPWoxl3F65zRushsjJHRfJU5EpMap9t61ccYihX4vIEwLYeBBekVIZwDDOzdCOAPn9jx9z4PNLtkn3rPsn2dk1n38HX90TKpF7obhD0OPDETUTS1D7uoVuGEZlmUhonADOdc0ipRmb/xKz1P1MF7tLA1U4U6u8fVUP0CEnmrRrKJQ9ABoBsKArE5IvJLnSQB4VSAjUa2UEZkWPGQBazb6+tP40R2PV3p2G+t9Oevr37j9hW++0iHy65kAE2ACTIAJMIHmCIzTVqu5m/NZTGC8CMxadu5cLzI+URX2pVa+c1b7rIXwNAvVQIPnA7ppQ9d1BJGPIPRg2oaKCFCa1b7FyP5GNt4iJRZIsUBR0qhei0IihSJAlMGUbMVraoVeH2rkei4QhS6mp4CovAfl3o33b3rwB+ergpEmj4+95+yccB5e/XfvOnNeNtqJTFSBqVG6F6V9uYBw4PgOpBQQgVRRnQkTKZEXgyORpGkINKozqqXCqXywMG4brAI/gTIG1aShRAqZgmp+CN+pINSBiiaQnjYbfaUUVq0exD2/7V6Tal328S/etPrOJlHyaUyACTABJsAEmECTBFikNAmOT5ucBLrOO892y7nlrsh8VLNaxJyu47Fn2IVhpuCGkao/0G0dw+VhZNM24Hp7RVHiecVF+C9/kFAYy0EbalWNUhMpSdoZ7apDLY6gUN1FEklJ6i0SX/QIOiK3jFYrxOC2dbDc/js2rvjp28YyJjr3K5888doTl4ZXnjhfwPL6YPshZOQCVJ9iRgg0cmEPIQO9NoMm73hwmPd9cRVJoXqTmh6rRXNUNEUJFR2iVqNCjvF0SKkp2GHgI1D1J2kII4+iJxEY07F60zBu/tHactvs+V/+wne7P93krPg0JsAEmAATYAJMYIwExrJFGOOt+XQmcOgIdJ198TvKrrh6uKIf37X0RFQDCTvTiqLjAZau0sC0MIBFBn21DWw4ssmNx0URDEqtIpGwv2jL2EVKXHhOrXy1KN5axwX8tQiKEin7CotoKnpBQiFtaIiGdsEf2Bpape2dz6+6v2+sZD/38bPnPffUw+s/98nXGfloJ7ShXtiSOmHFsKjgnJoR6Ko51hg6fI3xL1A9XW7vMdRqVIQBRxleGiqS5rlVBIGHFNWhWDkMFnUYmbnYuGUYK5/etXvjTu35VGbJZZ/61oM9Y2XI5zMBJsAEmAATYALNExjjFqH5G/OZTOBwEFhw5pv/suKb18AqzG+buQAVGCgHGrKt7XAcB8J3R2ImSZpQUtNAH8JTKhNthOs1K6PrVcZfpMQCJRFJKpJCviQkVBobaEGq9r+GLlEd2AVZ6YPl9n5rwwM/fv94cf37d+Yfueh1ra8596Q8zFI3TK8CRBmlmnwq7yCfFFB0ZV+ZZQcpXMbwF4jWyxNxVzRJUR0q1ldDSfxPBKALuH4ASfUzZAJarECXBtJ2BkUvjT1iFm7/5dMQYs4PhsvZmz71tRW/Gi9+fB0mwASYABNgAkygeQJj2CI0f1M+kwkcTgLHnvWmrp0D1a+6MvuWzq7jYGTaUA0oQqJDUrcnNZik4LrunZKIlJFIwYhYqUdWxiJSlPCoxU4ERVEomtKw4VcuJEqc1OssaKTUqSwecQAtqCIFB7LSi+L2F1695fFfrhovtv/0Nye/E6Unb/rIe08xO+R2YPhFGCKnunxFgiJAPjSNCtdjr5HRx2ESKVrsb0KRKGUsqVLAahEf6u5l6PD9AJFhw/XJMd5GPj8DxaEAj63twc8f37UusOb++robt/79eHHj6zABJsAEmAATYAJjJ8AiZewM+QpThEDXmRed5SB9tYf0OW0zunKalUMgLDhBQPXV0MgzhWpWTAPlchWpTAYRFVZT9ywpQVKBOmlRmpVObuSeB02PzQ2bORpFikYb/kQu1QITJFnCSKoWuaVSBbZtq65klKrkOhVl3mhoVQSlXnj9W2/f9vBP/riZcRzonM9dfuzlM7NbvnTpuR3Iiz0IS1UIEihGBhHNX5DRI4mD0XUhL58CVhMxY6npUW2MJXwvhJ5OA74D+J5qOwxKTYs8eB5gZNOoOCZ80QaZmo/HntmJO+5aO9SxYOG1jjnv/y//0tjT48abO1+PCTABJsAEmMDRToBFytH+BByF81942iWv2t5f+nlLx4LZ9vSZsFumwad0IcNExSF/FRd2KgPPCyB0PS4Q16gGJFJ1LIlIodbA1CWq2aMuUpQcaXBwj00JKYJC3btU3Ukqo4q93aoD5VFJqV6oQvhDeP6pRzB7mj59++/v3d3sWPZ33vIPn1cY6L7/wcvfe9qyFm0bcmYZXmkYppFD4EeQGnXMUuGd+iVIsIzu6byPyx+cSCHG++0cRrooksr7JKDUPalBM6mlNIlOD5qU0Iw0yhWByJyB3lIKt935pN9fzj0ZGrO+8vmbVt863rz4ekyACTABJsAEmMD4EGh+hzU+9+erMIEJITDrtLekbZH69JCRfndgZme2d8yA4wcIIoFMrlW5bzhuoGIbFDkgoUCHTOpFQh+CUsUaC0Ve4UxikRIfiUhRBoQqQkBxFRIoApIiF1EEz3GQkoBlSsCvQIQl9G5dg5RWvXLbijs/9wpvf9Av/+wHzmkd7nuo+8PvOzOXNTbCjAYgfPJNAQLPj6NMZONOmiGMjSdJWCh/kpekgu2jwP0AI0lMLBWjlxhGhoAfAJYBOBWAolq6hO9QJMWGG6XgaS0IZCfu/s0zWPls/2ajsORdX7rlhQcOevL8QibABJgAE2ACTGBCCLBImRDsfNPJQmDxRRdZ27r1hwNNnDBv/kI7N60dw2UPniagm2lUKJXIMJUYUeaPQirB4vuu2pzHYYTmj7rGqRfMq80+bcgjXQkkqQk4xTIytg5bRnBKA8haGjavX43OAj697r4f/VvzIzi4My//8/m3zirs+Iv3/PmxiCqbobse9BAwJYkoQFMF7DTw2HxyRFTUHOHrdxknkRIrIoSeC2HpgKQaGR3lkgs73QEnykKzZ+H3z+zEj+9a02e0zr7TLCz47Gcm5VNaAAAJfElEQVS/9tDzBzdjfhUTYAJMgAkwASYwkQRYpEwkfb73pCEw4+QL3+z44srISJ0zY/4ipFvasWewjFDoEGZKpV0FEVQbWxIpFFhJvh/bJBLzRiqKiRrK5mORou6DCIFTRT5lwB3eg9asRF9PN4b6tpQt2+3a+cSDvWMbw8GdfcW753/t2HmDf/eW8xfD9gaRkx4idwganIYL1Dt9xRGVpFZl34X01D2t2YOurBkClaqDSDPh+yZSmRlwgzzWba5i5erens19+hN2x6v/Yvl1dww0ex8+jwkwASbABJgAEzj8BFikHH7mfMdJTGDha9/6RxVffHmwiiVLl52KshchlBZ8UFG9VLUitSQwFUlJ0sCanRL5sMQHmTfGG/k4uiJUWYckfw+K4EQBUB1C1vQx1LcNu3dtrhjSPWHX0w9savbezZx35f/t+vqpS6wPvP7U2fCGXsD0nAM9KqvoSSxK6lc9FCKlMf2L3OVDQ0fZAQyzDdJsx9YdHh5dtRX3r9izZdFxZ1z26f/8/WPNzJPPYQJMgAkwASbABCaWAIuUieXPd5+EBE54zdvbdlYr14d65p0t7bMR6mlIKwXIlIqmqKL2WtrXfou6D2JeJFDqkQRf+bEouVITKUqwUM2F70EGFbSmBPp7NmKwt7uSNoLTelY/sPYgbjPuL7nqXSfdNCu97d3v/6sz4A48DV1rCFJQNCjp9NXQLnlf3b5U5c3LRFIar9U4EeLuaxKl0ADM6aj6rXhk1RY8/UJxrRt23nHtLRs/Oe4T5wsyASbABJgAE2ACh40Ai5TDhppvNNUIzDvzkuNLnnZNZGb/ONvaCTtbUN4qkTAQaVI5mauidnUkPivJLGO/ldFvsNFGkOocUHSGijoCqKJ5JH4p5HZPpfM+UoI66pYx3LcNQ7s2b82b0Rs2PnXvhNZWXP7Hc76djrb99Yf/5lUyLXdDCuro5SMKHWiRF5f9i3iG+zpCVcsT/5+OOCuMuprVfpJkjSnfk7hGh/5TZ1D9S6TDEWmE6S6sWvMifvvQC8NbXsSmeWcdf/ry5WvIYZIPJsAEmAATYAJMYAoTYJEyhRePh354CMw66YLPREbmAzBz7dm2GTCzLXADCU+5PRrQpAEpdZTKVRi2hSCIEFAtiWnAdz3lb+JUqjAtXfmrlIpDyKbSqIRAOYqLvm1DR+BVYOs63OIA0oaGlAghggrCyhB6Nq5FIY2PbFz1i/84PLN++btc8a5lV84x1r393DNnntI1dzpM3YHAEOAPwTZChG4JoRvCSFkIqy6ENADDQOC5kKkMKqUB2CkdjuvDkjq0UAd8DRAGEEZQBTkkfkju6cTJwlDVg5nJQ9Mz2DFo4Se/6a3s2JN+0Ey1ffNz3/z97S8/an4FE2ACTIAJMAEmMBUIsEiZCqvEY5xwAuedd56+1W27XGYKf1t0sKC1c7ZyKql4EQw7q8wflbcKteClDbfQUak4sCwrbscbAcPFQeQzaQgtQuC6pGIQ2mmUHBciDJA2dQSVEjKmgB5UEJQHsW3Ds5hVSP9KeM47n1/1P30TDmKvASxffp49sOr+e45dkjv23LOP72jNVpG1KpDBACxyo/eram4U+aDQSui6ELYN+D61BkO1Ogw7m0JUDaDJFKJyFRqJFNcDKEplk3eNB83II7LyqCINL0rhNw8+jpWrKxta5r/+sqv/4zdPTTYuPB4mwASYABNgAkxgbARYpIyNH5991BFYLlqXrXio7Idndcycp3XOW4L+oSqsVAqOF6jievKOhyYgDFMFA1zamAuBQiGPof49MCgqQO711Mo49GBbBnynqjxYLF1D6JTgDvfDqwz0p4X2iRce+v6343DC5D1u+MwbL9mx5bF3d82Vp5xx4qz57S0urKgIM6pCBGUIal4W+LBTacBz4HkeDDJelBLDg4PI5fNAEChWFIEiI8YqsYsMWLkZKAVZDFTSWP38AG6/88mdnXOW3JKe3vXV5V/41Y7JS4VHxgSYABNgAkyACTRLgEVKs+T4vKOaQNfpb/mDgbLzqYHdpQs6Fh8r8i3TYGezMEwbQ2UH0rDheoFysSc3e2pXXK1WVQpTW1sBg/0DsChiQpv4KFB+H75Txu4Xd8GU4fq0qd+68aEffmaqQf7aNece17PtyS9Ib+iMN1+4rKO9xUSLDeRsicrQHtg61Z941BFgpJVzKptDtVyGF0bQpQlp2XB8H55mwRdprN3Ui+c2DeGxZ/b0pAoLHrj+5k1/NtW48HiZABNgAkyACTCBV0aARcor48WvZgKjCLSf9IZzpJ5eNFyqXjutvSM/VHKyudZpkLoNO5uDaduouuROH/urpEwLxeKQugZt2q2oBOGVEYZ+v+dUNa9SumKaJn60Zs39xamM+uoPnnnh7p0brvFKfXMWz2+fvezYuWgrSKRsF60FA7mcgTByIYUFzw3hBwKpTCuGBhyseW4T7EwbNmzZic079nQPlWXP9NlLPj/ktjzzxevv2zCVufDYmQATYAJMgAkwgYMjwCLl4Djxq5jAyxJYeNrF88que4Vup0PdtK3N69a9A+m8lm0taELTpZWydd/19DAM9cHeXrdr0ezvmZWhIK2HDz/5yN03v+wNpugLrvirMz6ny+pZba36YHub6F2z7rG3+T60QgEe+aoEPoTradqevihVKLT1d87o+t3AcJCvunjmCzc+9ZEpOm0eNhNgAkyACTABJjAGAixSxgCPT2UCByLQfvzpM+j3QjfC9tR0zdMhhwcHpCFs3fX8sGftfd1HI8GPfOj1p/nVId3UA6fsOyJnZaIwsmToatJMZ7Zce909PUcjF54zE2ACTIAJMAEmUCfAIoWfBibABJgAE2ACTIAJMAEmwAQmFQEWKZNqOXgwTIAJMAEmwASYABNgAkyACbBI4WeACTABJsAEmAATYAJMgAkwgUlFgEXKpFoOHgwTYAJMgAkwASbABJgAE2ACLFL4GWACTIAJMAEmwASYABNgAkxgUhFgkTKploMHwwSYABNgAkyACTABJsAEmACLFH4GmAATYAJMgAkwASbABJgAE5hUBFikTKrl4MEwASbABJgAE2ACTIAJMAEmwCKFnwEmwASYABNgAkyACTABJsAEJhUBFimTajl4MEyACTABJsAEmAATYAJMgAmwSOFngAkwASbABJgAE2ACTIAJMIFJRYBFyqRaDh4ME2ACTIAJMAEmwASYABNgAixS+BlgAkyACTABJsAEmAATYAJMYFIR+F8qFK0WGlyicAAAAABJRU5ErkJggg==",
                            width: 80,
                            height: 30,
                            colSpan: 19,
                            margin: [0, 0, 0, 0],
                            style: "tableHeaderBg"
                          },
                          ...createEmptyObjectsOut(18)
                        ],
                        [
                          {
                            text: "Quotation",
                            style: "tableHeaderBg",
                            colSpan: 19
                          },
                          ...createEmptyObjectsOut(18)
                        ],
                        [
                          {
                            text: "No. 17 intersection, 8th Street, Jianggan District,",
                            style: "tableHeaderBg",
                            colSpan: 19
                          },
                          ...createEmptyObjectsOut(18)
                        ],
                        [
                          {
                            text: "Hangzhou,China",
                            style: "tableHeaderBg",
                            colSpan: 19
                          },
                          ...createEmptyObjectsOut(18)
                        ],
                        [
                          {
                            text: "info@dropshipchinapro.com",
                            style: "tableHeaderBg",
                            colSpan: 19,
                            marginBottom: 5
                          },
                          ...createEmptyObjectsOut(18)
                        ]
                      ],
                      ...clintInfo
                    ]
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
                      if (i === 9) {
                        // 假设第 3 列（索引为 2）的右侧边框宽度为 0
                        return 0;
                      }
                      if (i === 7) {
                        // 假设第 3 列（索引为 2）的右侧边框宽度为 0
                        return 0;
                      }
                      return 0.55; // 垂直边框宽度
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
                    widths: _this.pdfWidth,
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
                    widths: _this.pdfWidth,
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
                  fontSize: 5, // 设置表头文字大小
                  bold: true,
                  alignment: "center", // 水平居中
                  lineHeight: 1.5, // 垂直居中
                  // fillColor: '#842756', // 背景色
                  // color:'#fff',
                  verticalAlignment: "middle"
                },
                tableCell: {
                  fontSize: 4, // 设置表格单元格文字大小
                  alignment: "center", // 水平居中
                  verticalAlignment: "middle"
                }
              },
              defaultStyle: {
                bold: false,
                fontSize: 4
              }
            };
            pdfMake.createPdf(docDefinition).download(`报价单${e}.pdf`);
          }, 800);
        });
      });
    },
    // 处理pdf合并逻辑
    processMerge(tableData, mergeColumns) {
      const dbfsImg = getPackMethodImg();
      const processedData = [];
      const defaultCellHeight = 12; // 单行文字高度
      const lineHeight = 1.2; // 行高倍数

      // 第一步：计算合并组信息和每组的最大内容高度
      const mergeGroups = {};
      tableData.forEach((row, rowIndex) => {
        // 🔥 关键修改：产品主图默认高度设为45
        row.imgHeight = row.imgHeight || 45;
        const mergeNum = row.mergnum;

        if (!mergeGroups[mergeNum]) {
          mergeGroups[mergeNum] = {
            startRow: rowIndex,
            span: 1,
            maxContentHeight: 0, // 记录该组所有内容的最大高度
            rows: [row] // 保存该组的所有行数据
          };
        } else {
          mergeGroups[mergeNum].span++;
          mergeGroups[mergeNum].rows.push(row);
        }
      });

      // 第二步：计算每个合并组的实际最大内容高度
      Object.keys(mergeGroups).forEach(mergeNum => {
        const group = mergeGroups[mergeNum];
        let maxHeight = 0;

        // 检查该组中所有可能的内容高度
        group.rows.forEach(row => {
          // 产品图片高度 - 固定45
          if (row.productUrlPlate && row.imgHeight) {
            maxHeight = Math.max(maxHeight, 45);
          }

          // moreDetail图片高度 - 根据数量动态调整
          if (row.moreDetail && row.moreDetailImgHeight) {
            maxHeight = Math.max(maxHeight, row.moreDetailImgHeight);
          }

          // 包装方法图片固定高度
          if (row.packingMethod) {
            maxHeight = Math.max(maxHeight, 20);
          }

          // 🔥 关键修改：考虑文字内容的实际高度
          // 计算每个文字字段的实际高度
          Object.keys(row).forEach(key => {
            if (
              ![
                "productUrlPlate",
                "moreDetail",
                "packingMethod",
                "mainImgUrl",
                "mergnum",
                "imgLen",
                "imgHeight",
                "moreDetailImgHeight"
              ].includes(key)
            ) {
              const textContent = row[key] || "";
              if (textContent && typeof textContent === "string") {
                // 估算文字行数（假设每行约20个字符）
                const estimatedLines = Math.ceil(textContent.length / 20);
                const textHeight =
                  estimatedLines * defaultCellHeight * lineHeight;
                maxHeight = Math.max(maxHeight, textHeight);
              }
            }
          });

          // 基础文本行高度（考虑合并行数）
          const baseTextHeight = group.span * defaultCellHeight;
          maxHeight = Math.max(maxHeight, baseTextHeight);
        });

        // 🔥 关键修改：确保最小高度，并考虑padding
        const minHeight = 30; // 最小行高
        const padding = 6; // 上下padding
        group.maxContentHeight = Math.max(maxHeight + padding, minHeight);
      });

      // 第三步：根据最大内容高度生成表格数据
      tableData.forEach((row, rowIndex) => {
        const newRow = [];
        const mergeNum = row.mergnum;
        const mergeGroup = mergeGroups[mergeNum];
        const allColumns = Object.keys(row);

        // 🔑 关键：使用该组的最大内容高度作为行高基准
        const actualRowHeight = mergeGroup.maxContentHeight;

        allColumns.forEach((col, colIndex) => {
          if (mergeColumns.includes(col)) {
            if (rowIndex === mergeGroup.startRow) {
              if (col === "productUrlPlate" && row[col]) {
                // 🔥 产品图片 - 固定高度45，根据实际行高计算垂直居中
                const imgHeight = 45; // 固定高度
                const marginTop = Math.max(
                  0,
                  (actualRowHeight - imgHeight) / 2
                );
                console.log(imgHeight, "主图高度");
                newRow.push({
                  image: row[col],
                  rowSpan: mergeGroup.span,
                  width: 32,
                  height: imgHeight,
                  style: "tableCell",
                  marginTop: marginTop
                });
              } else if (col === "packingMethod" && row[col]) {
                // 包装方法图片 - 垂直居中
                const packingImgHeight = 20;
                const marginTop = Math.max(
                  0,
                  (actualRowHeight - packingImgHeight) / 2
                );

                newRow.push({
                  image: dbfsImg[row[col].toUpperCase()],
                  rowSpan: mergeGroup.span,
                  width: 25,
                  height: packingImgHeight,
                  style: "tableCell",
                  marginTop: marginTop
                });
              } else if (col === "moreDetail" && row[col]) {
                // 🔥 moreDetail图片 - 使用动态计算的高度，垂直居中
                const moreDetailHeight = row.moreDetailImgHeight || 45;
                const marginTop = Math.max(
                  0,
                  (actualRowHeight - moreDetailHeight) / 2
                );
                console.log(moreDetailHeight, "详情图高度");
                newRow.push({
                  image: row[col],
                  rowSpan: mergeGroup.span,
                  width: 25,
                  height: moreDetailHeight,
                  style: "tableCell",
                  marginTop: marginTop
                });
              } else {
                // 🔥 文本内容 - 根据实际文字高度和行高垂直居中
                const textContent = row[col] || "";
                let textHeight = defaultCellHeight;

                // 如果文字较长，计算实际需要的高度
                if (
                  textContent &&
                  typeof textContent === "string" &&
                  textContent.length > 20
                ) {
                  const estimatedLines = Math.ceil(textContent.length / 20);
                  textHeight = estimatedLines * defaultCellHeight * lineHeight;
                }

                const marginTop = Math.max(
                  0,
                  (actualRowHeight - textHeight) / 2
                );

                newRow.push({
                  text: textContent,
                  style: "tableCell",
                  rowSpan: mergeGroup.span,
                  marginTop: marginTop
                });
              }
            } else {
              // 合并行的后续行
              newRow.push({ text: "" });
            }
          } else {
            // 🔥🔥 关键修改：非合并列根据合并行高度与最大高度关系决定marginTop
            if (
              ![
                "mainImgUrl",
                "mergnum",
                "imgLen",
                "imgHeight",
                "moreDetailImgHeight"
              ].includes(col)
            ) {
              const textContent = row[col] || "";
              let textHeight = defaultCellHeight;

              // 如果文字较长，计算实际需要的高度
              if (
                textContent &&
                typeof textContent === "string" &&
                textContent.length > 20
              ) {
                const estimatedLines = Math.ceil(textContent.length / 20);
                textHeight = estimatedLines * defaultCellHeight * lineHeight;
              }

              // 🔥 核心逻辑：根据合并行高度与最大高度的关系决定marginTop
              // 计算合并行的总高度（合并行数 * 单元格默认高度12）
              const mergedRowTotalHeight = mergeGroup.span * defaultCellHeight;
              let marginTop = 0;

              if (mergedRowTotalHeight <= actualRowHeight) {
                // 情况1：合并行高度 ≤ 最大高度
                // 不合并的行平分最大高度，并基于平分后的高度设置marginTop
                const averageHeight = actualRowHeight / mergeGroup.span;
                marginTop = Math.max(0, (averageHeight - textHeight) / 2);
                console.log(
                  `合并行高度${mergedRowTotalHeight} ≤ 最大高度${actualRowHeight}，平分高度${averageHeight}，marginTop=${marginTop}`
                );
              } else {
                // 情况2：合并行高度 > 最大高度
                // 不合并的行不设置marginTop，保持默认位置
                marginTop = 0;
                console.log(
                  `合并行高度${mergedRowTotalHeight} > 最大高度${actualRowHeight}，不设置marginTop`
                );
              }

              newRow.push({
                text: textContent,
                style: "tableCell",
                marginTop: marginTop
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
      this.queryParams.image = info.fileUrl;
      // this.queryParams表单项全部 通过 new FormData 转换
      // this.queryParams.current = 1;
      // const params = { ...this.queryParams };
      // for (const key in params) {
      //   if (params[key] === "") {
      //     delete params[key];
      //   }
      // }
      // const paramesForm = new FormData();
      // Object.keys(params).forEach(key => {
      //   paramesForm.append(key, this.queryParams[key]);
      // })
      // paramesForm.append('image', info.file);
      // this.loading = true;
      // quotationPage(params).then(res => {
      //   this.loading = false;
      //   this.quotationList = res.data.records;
      //   this.total = parseInt(res.data.total);
      //   this.pictureMergingCells();
      // });

    },
    clearImgHandle(info) {
      this.queryParams.image = info;
    },
    getInputInfo(info) {
      this.queryParams.productUrl1688 = info;
      this.handleQuery();
    },
    /**
     * 发货方式change展开收缩
     * **/
    handleOpClose(flg){
      if(flg && (!this.queryParams.shippingChannel || (Array.isArray(this.queryParams.shippingChannel) && this.queryParams.shippingChannel.length == 0))){
        this.isAllCountryData = this.shipMethodOptions;
      }
    },

    // 获取location字典
    getDictData() {
      this.getDicts("location_type").then(res => {
        this.locationTypeOptions = res.data;
        // 插入一条 DH
        this.locationTypeOptions.push({ dictLabel: "国内直发(大货)", dictValue: "DH" });
      });
      this.getDicts("quotation_status").then(res => {
        this.tabsMenus = res.data || [];
        this.tabsMenus.forEach(item => {
          item.label = item.dictLabel;
          item.name = item.dictValue;
        })
        let objMap = {};
        res.data.forEach(item => {
          objMap[item.dictValue] = item.dictLabel;
        })
        this.statusMap = objMap;
        this.tabsMenus.push({ label: "全部", name: "10" })
      });
      this.getDicts("shipping_change_type").then(res => {
        this.shippingChangeOptions = res.data;
      });
    },
    rightBarChangeById(){
      this.$nextTick(()=>{
        this.$refs.mainTableRef.doLayout()
      })
    },
    // 同步一口价确认
    confirmSnycPrice() {
      if (this.syncLoading) return;
      this.syncLoading = true;
      const params = {
        ...this.syncConfirmParams,
        doInvalidFixedPrice:this.doInvalidFixedPrice
      }
      syncToFixedPriceApi(params).then(res => {
        this.$message.success("同步一口价成功");
        this.handleQuery();
        // this.handleClose();
      }).finally(() => {
        this.syncLoading = false;
        this.handleClose();
      });
    },
    // 取消
    handleClose(){
      this.fixedPricedialogVisible = false;
      this.doInvalidFixedPrice = false;
    },
    // 获取运费变化文字
    getChangeText(rate){
        if (rate == null) {
          return '';
        }
        if (rate > 0) {
          return `上涨${rate}%`;
        } else if (rate < 0) {
          return `下降${Math.abs(rate)}%`;
        } else{
          return '不变';
        }
    },
    getChangeClass(rate) {
      if (rate > 0) {
        return 'up';
      } else if (rate < 0) {
        return 'down';
      } else {
        return 'no-change';
      }
    },
    // 显示各国平均
    showProfit(cusId,status){
      systemCustomerCountryProfitList(cusId).then(res => {
        this.averageProfitCountryDialog.show = true;
        this.averageProfitCountryDialog.countryProfitTableData = res.data;
      });
    },

    /**
     * 保存多国家报价
     * @param {Object} quoteData - 报价数据
     */
    handleSaveMultiCountryQuote(quoteData) {
      if(this.multipleSelection.length === 0){
        this.$message.warning('请选择需要保存多国家报价的报价单');
        return
      }
     let params = {
        ids: this.multipleSelection.map(item => item.id),
       quotationAddCountries: quoteData.quotes || []
     }
      quotationAddCountry(params).then(res=>{
        this.$message.success('多国家报价保存成功');
        this.addAQuoteModal.show = false;
        this.handleQuery()
      }).catch(err=>{
        this.addAQuoteModal.show = false;
      })
    },

    /**
     * 取消多国家报价
     */
    handleCancelMultiCountryQuote() {
      this.addAQuoteModal.show = false;
    },

    /**
     * 切换表格布局 为合并还是平铺
     * **/
    changeTableLayout(type) {
      this.tableType = type;
      if(type === 'tableConsolidation'){
        this.queryParams.flatQuery = false;
      }else{
        this.queryParams.flatQuery = true;
      }
      this.handleQuery();
    },

    /**
     * 悬浮"总费用"单元格时调用，拉取当前数量下的 MOQ 费用明细列表
     * GET /admin/quotation/moq/list
     * @param {Object} row      bjyf 行数据（含 id / countryCode）
     * @param {Number} rowIndex 行列下标
     */
    async fetchTotalFeeDetail(row, rowIndex) {
      this.totalFeePopperData.loading = true;
      this.totalFeePopperData.list = [];
      try {
        const batch = row;
        const res = await getMoqListApi({
          quotationId: row.id,
          quantity: batch.quantity,
          quantityUnit: row.quantityUnit,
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

  }
};
</script>

<style scoped lang="scss">
.drawbox {
  /*
   * 长标题 + Element 默认「第一个子元素 flex:1」时，若标题再设 max-width，
   * 整块标题区变窄，关闭按钮不会贴右，右侧会空出一截紫色条。
   * 做法：标题区占满剩余宽度（min-width:0 才能省略号），关闭按钮 flex-shrink:0 靠右。
   */
  ::v-deep .quotation-cud-drawer > .el-drawer__header {
    align-items: center;
    background: #1890ff;
    color: #fff;
    margin-bottom: 8px !important;
    padding-bottom: 13px;
    padding-top: 13px;
    > :first-child {
      flex: 1;
      min-width: 0;
      overflow: hidden;
    }
    .el-drawer__close-btn {
      flex-shrink: 0;
    }
  }
  ::v-deep .quotation-el-drawer-title {
    display: block;
    width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  ::v-deep .quotation-cud-drawer--archive-preview > .el-drawer__header {
    background: #722ed1;
  }
  ::v-deep .quotation-cud-drawer--archive-preview > .el-drawer__close-btn {
    color: #fff;
  }
  ::v-deep .quotation-cud-drawer .el-drawer__body {
    overflow: hidden;
  }
}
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
  ::v-deep .cell{
    width: 100% !important;
  }
  /* 合并行很高时，操作列按钮随表格竖向滚动始终贴在可视区域顶部 */
  ::v-deep td.czlist-sticky-col {
    vertical-align: top;
    background-color: #fff;
  }
  ::v-deep td.czlist-sticky-col .cell {
    overflow: visible !important;
  }
  /* 竖向位置由 updateCzlistStickyOffsets 的 transform 控制（固定列父级 overflow:hidden 会使 sticky 失效） */
  ::v-deep .hover-row .czlist-sticky-inner {
    background-color: #f5f7fa !important;
  }
  ::v-deep .czlist-sticky-inner {
    z-index: 6;
    background-color: #fff;
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    align-items: center;
    gap: 2px;
    padding: 2px 0;
    box-sizing: border-box;
    will-change: transform;
  }
  /* 文本型 sticky 列（例如报价编号）需要多行纵向排列 */
  ::v-deep td.czlist-sticky-col-text .czlist-sticky-inner {
    flex-direction: column;
    align-items: stretch;
    text-align: center;
  }
  p {
    width: 100%;
    padding: 0 !important;
    margin: 0 !important;
  }
}
.tabsrelave {
  position: relative;
}
.tabsrelave-box {
  display: inline-block;
  position: absolute;
  right: 10px;
  top: 0;
  z-index: 999;
}
.text-overflow {
  white-space: nowrap;
  text-overflow: ellipsis;
  overflow: hidden;
}
.ship-template-text {
  display: inline-block;
  width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
::v-deep .small-padding{
  .cell{
    width: unset !important;
  }
}

.tableBox ::v-deep .el-table .el-table__body td,
.el-table .el-table__body th {
  padding: 3px 0;
  line-height: 0.8;
}

.fee-change{
  .up{
    color:   #8CA919;
  }
  .down {
    color: #E6A23C;
  }
  .no-change{
    color: #606266;
  }
}

.internal-note-cell {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;

  .internal-note-text {
    width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}

.internal-note-cell {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;

  .internal-note-text {
    width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}

.internal-img-box {
  position: relative;
  display: inline-block;
  margin-top: 4px;

  .img-count-tag {
    position: absolute;
    bottom: -2px;
    right: -2px;
    background-color: rgba(0, 0, 0, 0.6);
    color: #fff;
    font-size: 10px;
    padding: 1px 4px;
    border-radius: 8px;
    line-height: 1;
  }
}

.image-slot {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
  height: 100%;
  background: #f5f7fa;
  color: #909399;
  font-size: 20px;
}
.vibtn-box{
  height: 30px;
  box-sizing: border-box;
  border: 1px solid #DCDFE6;
  border-radius: 30px;
  width: 154px;
  float: right;
  margin-left: 5px;
  display: flex;
  align-items: center;
  padding: 2px;
  background-color: #f5f7fa;
  .vibtn-item {
    flex: 1;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 2px;
    font-size: 12px;
    color: #909399;
    cursor: pointer;
    border-radius: 30px;
    transition: all 0.2s ease;
    user-select: none;
    white-space: nowrap;
    &.is-active {
      background-color: #ffffff;
      color: #303133;
      box-shadow: 0 1px 4px rgba(0, 0, 0, 0.12);
    }
    &:hover:not(.is-active) {
      color: #606266;
    }
  }
}
</style>
<style lang="scss">
.syncyf-boxmd {
  width: 42vw !important;
  .el-message-box__content{
    max-height: 72vh;
    overflow-x: hidden;
    overflow-y: auto;
  }
}
.text-overflow22{
  white-space: nowrap;
  text-overflow: ellipsis;
  overflow: hidden;
}
.quotpage-popper {
  margin-left: 5px !important;
}
.complete-confirm-dialog {
  .el-dialog__body {
    padding: 15px 20px;
    font-size: 14px;
    word-break: break-all;
  }
}
</style>
