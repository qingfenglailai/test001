<template>
  <div>
    <div class="action-bar" ref="butonRef">
      <el-button type="primary" size="mini" @click="batchUpdateTpl()"
                 :loading="batchUpdateTplLoading" plain>更新一口价</el-button>
      <el-button type="primary" size="mini" @click="batchUpdateConfirm()"
                 :loading="batchConfirmLoading" plain>一键确认</el-button>
      <el-button type="primary" size="mini" @click="batchUpdateCancelFee()"
                 :loading="batchCancelFeeLoading" :disabled="batchCancelFeeLoading" plain>一键取消</el-button>
      <el-button type="primary" size="mini" @click="batchUpdate()" plain>批量修改</el-button>
      <el-button type="primary" size="mini" @click="batchReCalc()"
                 :loading="batchReCalcLoading" plain>重算报价产品费</el-button>
      <el-button type="primary" size="mini" plain @click="importExcel()">导入/更新</el-button>
      <el-button type="primary" size="mini" plain @click="exportExcel()">导出</el-button>
      <el-dropdown size="mini" type="primary"  class="dropbox" @command="handleDropCom" v-if="!exportCustLoading">
        <el-button type="primary" size="mini" plain >
          导出客户报价<i class="el-icon-arrow-down el-icon--right" style="font-size: 12px;"></i>
        </el-button>
        <el-dropdown-menu slot="dropdown">
          <el-dropdown-item command="html">导出HTML</el-dropdown-item>
          <el-dropdown-item command="pdfOld">导出PDF</el-dropdown-item>
          <el-dropdown-item command="pdf">导出PDFNew</el-dropdown-item>
        </el-dropdown-menu>
      </el-dropdown>

      <el-button type="primary" plain size="mini" v-if="exportCustLoading" class="lodbtnbox"   :loading="exportCustLoading">正在导出</el-button>

      <el-button type="warning" size="mini" @click="batchUpdateCacnel()"
                 :loading="batchCancelLoading" plain>一键失效</el-button>

      <el-button v-if="costStatus === '2'" type="danger" size="mini" @click="batchDelete()"
      :loading="batchDeleteLoading" plain v-hasPermi="['bill:fixedPrice:remove']">删除</el-button>

      <el-tooltip content="运费利润率小于等于5%或者大于50%" effect="dark" placement="top">
        <el-button type="danger" plain size="mini"  @click="searchFilter">异常利润</el-button>
      </el-tooltip>
      <el-button type="primary" size="mini" @click="noticeBill()" :loading="noticeBillLoading" plain>通知财务出账</el-button>
      <el-button type="primary" size="mini" @click="syncQuotationCenterClick"
                 v-hasPermi="['price:quotation:sync']" v-if="costStatus !== '2'" :loading="syncQuotationLoading" plain>一键同步到报价中心</el-button>
      <el-badge :value="expireTotal" :max="99" class="margin-left15">
        <el-button type="text" @click="handleGetCostStatus">即将过期报价</el-button>
      </el-badge>

      <RightToolbar class="rbarButton-box-icon ml8"  :showRefresh="false" :search="false"
                    :columns="columns"
                    :showColumnsType = "'transfer'"
                    @rightBarChangeById="rightBarChangeById"
      ></RightToolbar>
      <ExportCurrencySelect v-model="exportTargetCurrency" />

      <el-tooltip class="item" v-if="isRoleByYWZL"
                  effect="dark" content="该页面新增了客户数据权限，找不到对应客户的，请联系你组长到客户管理--人员信息中添加对应的BS即可！" placement="top">
        <span style="float: right;color: #F56C6C;cursor: pointer;">说 明</span>
      </el-tooltip>
    </div>
    <div class="tabsrelave">
      <el-tabs v-model="costStatus" @tab-click="costStatusChange" ref="tabsRef" >
        <el-tab-pane label="已确认" name="1"></el-tab-pane>
        <el-tab-pane label="待确认" name="0"></el-tab-pane>
        <el-tab-pane label="全部" name="-1"></el-tab-pane>
        <el-tab-pane label="已失效" name="2"></el-tab-pane>
      </el-tabs>
      <el-popover
        v-if="isShowCgbz"
        class="tabsrelave-box"
        popper-class="poperbox"
        trigger="hover"
        @show="handleHoverPopver">
        <template #default>
          {{ popoverContent  }}
        </template>
        <el-button type="text" slot="reference">
          {{ tableData[0].cusName + ': ' }}采购备注</el-button>
      </el-popover>
    </div>


    <virtual-scroll
      ref="virtualScroll"
      :data="tableData"
      :item-size="48"
      key-prop="id"
      @change="(virtualList) => tableData2 = virtualList">
      <el-table v-loading="tableLoading" ref="table"
                row-key="id"
                :data="tableData2" :height="maxHeight" stripe
                :cell-style="tableSetStyleBySelf"
                @selection-change="handleSelectionChange">
        <!--      <el-table-column type="selection" width="50" fixed="left">-->
        <!--      </el-table-column>-->
        <!-- 多选 -->
        <virtual-column width="60" type="selection" fixed="left" :selectable="getSelectable"></virtual-column>

      <el-table-column label="客户" align="center" prop="cusName" min-width="140px" show-overflow-tooltip :key="columns[1].key" v-if="columns[1].visible">
        <template slot-scope="scope">
          <p class="pd0-mg0">{{ scope.row.cusName }}</p>
        </template>
      </el-table-column>
      <el-table-column label="Location" align="center" prop="location" man-width="110px" show-overflow-tooltip :key="columns[2].key" v-if="columns[2].visible">
        <template slot-scope="scope">
          <p class="pd0-mg0">{{ scope.row.location }}</p>
        </template>
      </el-table-column>
      <el-table-column label="客户平均利润率" align="center" prop="totalCost" width="140" :key="columns[3].key" v-if="columns[3].visible">
        <template slot-scope="scope">
          {{ parseFloat(scope.row.perProfit).toFixed(2) }} %<br/>
          <el-link type="primary" @click="showProfit(scope.row.cusId)">各国平均</el-link>
        </template>
      </el-table-column>
      <el-table-column label="状态" align="center" prop="costStatusText" min-width="70px" show-overflow-tooltip :key="columns[4].key" v-if="columns[4].visible">
        <template slot-scope="scope">
         <span>{{ scope.row.costStatusText }}</span>
        </template>
      </el-table-column>
      <el-table-column label="商品信息" align="center" prop="productInfo" min-width="120px" show-overflow-tooltip :key="columns[5].key" v-if="columns[5].visible">
        <template slot-scope="scope">
          <span v-html="productShow(scope)"></span>
        </template>
      </el-table-column>

      <el-table-column label="国家 | 邮编" prop="cn" min-width="120px" show-overflow-tooltip :key="columns[7].key" v-if="columns[7].visible">
        <template slot-scope="scope">
          <span>{{ scope.row.countryCode }}</span> | <span>{{ scope.row.zipArea }}</span>
        </template>
      </el-table-column>
      <el-table-column label="最终重量(kg)" align="center" prop="weight" min-width="100px" show-overflow-tooltip :key="columns[8].key" v-if="columns[8].visible">
        <template slot-scope="scope">
          <img v-if="scope.row.weightType == '1'"  style="width:14px;height:14px;vertical-align: text-bottom;margin-right: 2px;margin-bottom: 2px;" src="../../../../assets/images/pzIcon.png"></img>
          <span v-if="scope.row.costStatus != 0">
            {{ scope.row.weight }}
          </span>
          <span v-if="scope.row.costStatus == 0">
          {{ scope.row.beforeWeight }}
          <span class="afterChange" v-if="scope.row.weightChange != scope.row.beforeWeight && scope.row.weightChange != null && scope.row.weightChange !=''">
            <br /> 改为: {{ scope.row.weightChange }}
          </span>
        </span>
        </template>
      </el-table-column>
      <el-table-column label="发货方式" align="center" prop="smCode" min-width="120px" show-overflow-tooltip :key="columns[9].key" v-if="columns[9].visible">
        <template slot-scope="scope">
        {{ scope.row.smCode }}
        <span v-if="scope.row.costStatus == 0">
          <span class="afterChange" v-if="scope.row.smCode != scope.row.smCodeChange && scope.row.smCodeChange != null && scope.row.smCodeChange !=''">
            <br /> 改为: {{ scope.row.smCodeChange }}
          </span>
        </span>
        </template>
      </el-table-column>
      <el-table-column label="运费" align="center" width="230" :key="columns[19].key" v-if="columns[19].visible">
        <template slot-scope="scope">
          <div>
            <!-- 编辑状态 -->
            <div v-if="scope.row.isEditing">
              <el-input size="mini" style="width: 80px;" v-model="editInfo.shippingCost"
              type="number" @input="updateShippingCostProfitRate(scope.row)"></el-input>
              <!-- 运费试算 * (1 + 利润率 %) / 汇率 ) -->
              <p class="pd0-mg0">{{ editInfo.shipCalc }} * (1 + {{ editInfo.shippingCostProfit }} %) /
                {{ editInfo.rate }}</p>
              <!-- <p class="pd0-mg0">
                汇率：{{ editInfo.rate }}
              </p> -->
            </div>
            <!-- 显示状态 -->
            <div v-else>
              <p class="pd0-mg0">{{ scope.row.shippingCost }}
                <span class="afterChange" v-if="scope.row.shippingCostChange!=null && scope.row.shippingCost != scope.row.shippingCostChange">改为：{{ scope.row.shippingCostChange }}</span></p>
              <p v-if="scope.row.shippingCostChange==null" class="pd0-mg0">
                {{ scope.row.shippingCostCalc }} * (1 + {{ (scope.row.shippingCostProfit == null ? 'NULL':scope.row.shippingCostProfit) }} %)
                /
                <span v-if="scope.row.rateChange!=null && scope.row.rate != scope.row.rateChange">{{ scope.row.rateChange }}</span>
                <span v-else> {{ scope.row.rate }}</span>
              </p>
              <p v-if="scope.row.shippingCostChange!=null" class="pd0-mg0">
                {{ scope.row.shippingCostCalc }} * (1 + {{ scope.row.shippingCostProfitChange==null?(scope.row.shippingCostProfit == null ? 'NULL':scope.row.shippingCostProfit):(scope.row.shippingCostProfitChange==null?'NULL':scope.row.shippingCostProfitChange) }} %) /
                <span v-if="scope.row.rateChange!=null && scope.row.rate != scope.row.rateChange">{{ scope.row.rateChange }}</span>
                <span v-else> {{ scope.row.rate }}</span>
              </p>
              <p class="pd0-mg0">
                <!-- <span>汇率：{{ scope.row.rate }}</span> -->
                <span class="afterChange" v-if="scope.row.rateChange!=null && scope.row.rate != scope.row.rateChange">汇率改为：{{ scope.row.rateChange }}</span>
              </p>
            </div>
          </div>
        </template>
      </el-table-column>

      <el-table-column label="运费变化" align="center" width="180" :key="columns[26].key" v-if="columns[26].visible">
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


      <el-table-column label="运费利润率"  width="130" align="center" :key="columns[20].key" prop="totalCost" v-if="columns[20].visible">
        <template slot-scope="scope">
          <el-input v-if="scope.row.isEditing" size="mini" style="width: 80px;text-align: center!important;"
                    v-model="editInfo.shippingCostProfit" type="number" @input="updateShippingCost(scope.row)"
                    @blur="updateShippingCost(scope.row)"></el-input>
          <span v-else>{{ (scope.row.shippingCostProfit == null ? 'NULL':scope.row.shippingCostProfit) }}</span>
          <span>%</span> <br/>
          <span class="afterChange" v-if="!scope.row.isEditing && scope.row.shippingCostProfitChange!=null"> 改为：{{ scope.row.shippingCostProfitChange }} %</span>
        </template>
      </el-table-column>
      <el-table-column label="运费模板 | 有效期" prop="cn_1" min-width="220px" show-overflow-tooltip :key="columns[10].key" v-if="columns[10].visible">
        <template slot-scope="scope">
          <div v-if="scope.row.isEditing">
            <el-select v-model="editInfo.shipTplId" filterable single collapse-tags placeholder="请选择模板">
              <el-option v-for="item in importTplList" :key="item.id" :label="item.name" :value="item.id"
                @click.native="tplChange(scope.row, item)">
              </el-option>
            </el-select>
            <br /> <span class="timeCls">{{ convertDt(scope.row.dtBegin) }}~{{ convertDt(scope.row.dtEnd, true) }} ({{ tplUseStatus(scope.row.currentDt, scope.row.dtBegin, scope.row.dtEnd) }})</span>
          </div>
          <div v-else>
            <span v-if="scope.row.costStatus == 0">
              <span>{{ scope.row.shipTplName }}</span> <br />
              <span class="timeCls">{{ convertDt(scope.row.dtBegin) }}~{{ convertDt(scope.row.dtEnd, true) }} ({{ tplUseStatus(scope.row.currentDt, scope.row.dtBegin, scope.row.dtEnd) }})</span>
              <span class="afterChange" v-if="scope.row.shipTplChangeId != null && scope.row.shipTplChangeId != 0 && scope.row.shipTplId != scope.row.shipTplChangeId">
                <br /> 改为: {{ scope.row.shipTplChangeName }}<br/>
                <span class="timeCls">
                {{ convertDt(scope.row.changeDtBegin) }}~{{ convertDt(scope.row.changeDtEnd, true) }} ({{ tplUseStatus(scope.row.currentDt, scope.row.changeDtBegin, scope.row.changeDtEnd) }})
                </span>
              </span>
            </span>
            <div v-else>
              <span>{{ scope.row.shipTplName }}</span> <br />
              <span class="timeCls">{{ convertDt(scope.row.dtBegin) }}~{{ convertDt(scope.row.dtEnd, true) }} ({{ tplUseStatus(scope.row.currentDt, scope.row.dtBegin, scope.row.dtEnd) }})</span>
            </div>
          </div>
        </template>
      </el-table-column>
      <el-table-column label="币种" prop="currency" min-width="75px" show-overflow-tooltip :key="columns[11].key" v-if="columns[11].visible">
      </el-table-column>
      <el-table-column label="产品费" align="center" width="100" :key="columns[12].key" v-if="columns[12].visible">
        <template slot-scope="scope">
          <el-input style="width: 80px;" v-if="scope.row.isEditing" size="mini" v-model="editInfo.productCost"
            type="number"></el-input>
          <span v-else>
            {{ scope.row.productCost }}
            <span v-if="scope.row.costStatus == 0">
              <span class="afterChange" v-if="scope.row.productCostChange != scope.row.productCost && scope.row.productCostChange != null">
                <br /> 改为: {{ scope.row.productCostChange }}
              </span>
            </span>
          </span>
        </template>
      </el-table-column>
      <el-table-column label="报价产品费" align="center" width="100" :key="columns[13].key" v-if="columns[13].visible">
        <template slot-scope="scope">
          <span >{{ scope.row.stockedProductFee }}</span>
          <span v-if="scope.row.costStatus == 0">
              <span class="afterChange" v-if="scope.row.stockedProductFeeChange != scope.row.stockedProductFee && scope.row.stockedProductFeeChange != null">
                <br /> 改为: {{ scope.row.stockedProductFeeChange }}
              </span>
            </span>
        </template>
      </el-table-column>
      <el-table-column label="打包费" align="center" width="100" :key="columns[14].key" v-if="columns[14].visible">
        <template slot-scope="scope">
          <el-input style="width: 80px;" v-if="scope.row.isEditing" size="mini" v-model="editInfo.packingCost" type="number"></el-input>
          <!-- <el-input style="width: 80px;" v-if="scope.row.isEditing && scope.row.packingCostChange != null" size="mini" v-model="scope.row.packingCostChange" type="number"></el-input> -->
          <span v-else>
            {{ scope.row.packingCost }}
            <span v-if="scope.row.costStatus == 0">
              <span class="afterChange" v-if="scope.row.packingCostChange != scope.row.packingCost && scope.row.packingCostChange != null">
                <br /> 改为: {{ scope.row.packingCostChange }}
              </span>
            </span>
          </span>
        </template>
      </el-table-column>
      <el-table-column label="定制费" align="center" width="100" :key="columns[15].key" v-if="columns[15].visible">
        <template slot-scope="scope">
          <el-input style="width: 80px;" v-if="scope.row.isEditing" size="mini" v-model="editInfo.customizedCost"
            type="number"></el-input>
          <span v-else>
            {{ scope.row.customizedCost }}
            <span v-if="scope.row.costStatus == 0">
              <span class="afterChange" v-if="scope.row.customizedCostChange != scope.row.customizedCost && scope.row.customizedCostChange != null">
                <br /> 改为: {{ scope.row.customizedCostChange }}
              </span>
            </span>
          </span>
        </template>
      </el-table-column>
      <el-table-column label="超尺寸费" align="center" width="100" :key="columns[27].key" v-if="columns[27].visible">
        <template slot-scope="scope">
          <el-input style="width: 80px;" v-if="scope.row.isEditing" size="mini" v-model="editInfo.overSizeFee"
            type="number"></el-input>
          <span v-else>
            {{ scope.row.overSizeFee }}
            <span v-if="scope.row.costStatus == 0">
              <span class="afterChange" v-if="scope.row.overSizeFeeChange != scope.row.overSizeFee && scope.row.overSizeFeeChange != null">
                <br /> 改为: {{ scope.row.overSizeFeeChange }}
              </span>
            </span>
          </span>
        </template>
      </el-table-column>
      <el-table-column label="欧盟操作费" align="center" width="100" :key="columns[28].key" v-if="columns[28].visible">
        <template slot-scope="scope">
          <el-input style="width: 80px;" v-if="scope.row.isEditing" size="mini" v-model="editInfo.otherFee"
            type="number"></el-input>
          <span v-else>
            {{ scope.row.otherFee }}
            <span v-if="scope.row.costStatus == 0">
              <span class="afterChange" v-if="scope.row.otherFeeChange != scope.row.otherFee && scope.row.otherFeeChange != null">
                <br /> 改为: {{ scope.row.otherFeeChange }}
              </span>
            </span>
          </span>
        </template>
      </el-table-column>
      <el-table-column label="操作费" align="center" width="100" :key="columns[16].key" v-if="columns[16].visible">
        <template slot-scope="scope">
          <el-input style="width: 80px;" v-if="scope.row.isEditing" size="mini" v-model="editInfo.operateCost"
            type="number"></el-input>
          <span v-else>
            {{ scope.row.operateCost }}
            <span v-if="scope.row.costStatus == 0">
              <span class="afterChange" v-if="scope.row.operateCostChange != scope.row.operateCost && scope.row.operateCostChange != null">
                <br /> 改为: {{ scope.row.operateCostChange }}
              </span>
            </span>
          </span>
        </template>
      </el-table-column>
      <el-table-column label="续件费" align="center" width="100" :key="columns[17].key" v-if="columns[17].visible">
        <template slot-scope="scope">
          <el-input style="width: 80px;" v-if="scope.row.isEditing" size="mini" v-model="editInfo.stepCost"
            type="number"></el-input>
          <span v-else>
            {{ scope.row.stepCost }}
            <span v-if="scope.row.costStatus == 0">
              <span class="afterChange" v-if="scope.row.stepCostChange != scope.row.stepCost && scope.row.stepCostChange != null">
                <br /> 改为: {{ scope.row.stepCostChange }}
              </span>
            </span>
          </span>
        </template>
      </el-table-column>
      <el-table-column label="税费" align="center" width="100" :key="columns[18].key" v-if="columns[18].visible">
        <template slot-scope="scope">
          <el-input v-if="scope.row.isEditing" size="mini" style="width: 80px;" v-model="editInfo.tax"
            type="number"></el-input>
          <span v-else>
            {{ scope.row.tax }}
            <span v-if="scope.row.costStatus == 0">
              <span class="afterChange" v-if="scope.row.taxChange != scope.row.tax && scope.row.taxChange != null">
                <br /> 改为: {{ scope.row.taxChange }}
              </span>
            </span>
          </span>
        </template>
      </el-table-column>
      <el-table-column label="总费用" align="center" width="100" prop="totalCost" :key="columns[21].key" v-if="columns[21].visible">
        <template slot-scope="scope">
          <!-- {{totalCost[scope.$index]}} -->
          <span>{{ calcTotal(scope.row) }}</span> <br/>
          <span v-if="scope.row.costStatus == 0 && !scope.row.isEditing" class="afterChange">改为：{{ scope.row.totalCostChange }}</span>
        </template>
      </el-table-column>
      <el-table-column label="id/重算状态" prop="id" min-width="170px" show-overflow-tooltip :key="columns[0].key" v-if="columns[0].visible">
        <template slot-scope="scope">
          <span v-if="scope.row.quotationNo">{{ scope.row.quotationNo }}456456</span>
          <br v-if="scope.row.quotationNo" />
          <span>{{scope.row.id}}</span>
          <br/>
          <span>{{scope.row.needUpdate==1?'计算中':'计算完成'}}</span>
        </template>
      </el-table-column>
      <el-table-column label="来源单号" align="center" prop="outerOrderNo" min-width="120px" show-overflow-tooltip :key="columns[6].key" v-if="columns[6].visible">
        <template slot-scope="scope">
          <span>{{ scope.row.outerOrderNo }}</span><br />
          <span>{{ scope.row.orderNo }}</span>
        </template>
      </el-table-column>
      <!-- <el-table-column label="采购利润|利润率" align="center" width="220" :show-overflow-tooltip="true">
        <template slot-scope="scope">
          <p>{{ scope.row.buyProfit }}</p>
          <p>{{ scope.row.buyProfitPercent }} %</p>
        </template>
      </el-table-column> -->
      <!-- <el-table-column label="运费利润|利润率" align="center" width="220" :show-overflow-tooltip="true">
        <template slot-scope="scope">
          <p>{{scope.row.shipProfit}}</p>
          <p>{{scope.row.shipProfitPercent}} %</p>
        </template>
      </el-table-column> -->
      <el-table-column label="修改人|修改时间" prop="gmtCreate" min-width="150px" show-overflow-tooltip :key="columns[22].key" v-if="columns[22].visible">
        <template slot-scope="scope">
          <p class="pd0-mg0">{{ scope.row.gmtModifyName }}</p>
          <p class="pd0-mg0">{{ scope.row.gmtModified }}</p>
        </template>
      </el-table-column>
      <el-table-column label="确认人|确认时间" prop="gmtBalanceName" min-width="150px" show-overflow-tooltip :key="columns[23].key" v-if="columns[23].visible">
        <template slot-scope="scope">
          <p class="pd0-mg0">{{ scope.row.gmtConfirmName }}</p>
          <p class="pd0-mg0">{{ scope.row.gmtConfirm }}</p>
        </template>
      </el-table-column>
      <el-table-column label="剩余过期时间" prop="gmtBalance" min-width="150px" show-overflow-tooltip :key="columns[24].key" v-if="columns[24].visible">
        <template slot-scope="scope">

          <p class="pd0-mg0">{{ scope.row.gmtDeadLine }}</p>
        </template>
      </el-table-column>
      <el-table-column label="异常信息" prop="skipExceptionInfo" min-width="150px" show-overflow-tooltip :key="columns[25].key" v-if="columns[25].visible">
        <template slot-scope="scope">

          <p class="pd0-mg0">{{ scope.row.skipExceptionInfo }}</p>
        </template>
      </el-table-column>

      <el-table-column label="操作" prop="title" width="160px" fixed="right" align="center">
        <template slot-scope="{ row }">
          <div class="boxbtn-fix">
            <div v-if="row.costStatus != 2 && row.isEditing" class="boxbtn-fix-btn">
              <el-button class="btntybox" type="text" @click="saveChangeRow(row)">保存</el-button>
              <el-button class="btntybox" type="text" @click="cancelSaveChangeRow(row)">取消</el-button>
            </div>
            <div v-if="row.costStatus != 2 && !row.isEditing" >
              <el-button class="btntybox" type="text" @click="editChangeRow(row)">编辑</el-button>
            </div>
            <div v-if="row.costStatus === 0" class="boxbtn-fix-btn">
              <el-button class="btntybox" type="text" @click="confirmOrder(row.id)">确认</el-button>
              <el-button class="btntybox" type="text" @click="confirmCancel(row.id)">取消改价</el-button>
            </div>
            <el-button class="btntybox" v-if="row.costStatus != 2" type="text" @click="cancelOrder(row.id)">标记失效</el-button>
          </div>
        </template>
      </el-table-column>
    </el-table>
    </virtual-scroll>
    <pagination v-if="paginationData.total > 0" :total="paginationData.total" :page.sync="paginationData.page"
                :limit.sync="paginationData.size" @pagination="paginationChange" :page-sizes="[100,200,300]"/>

    <ChangeFeeBatchDlg :show.sync="batchUpdateShow" :idList="ids" :searchCondition="searchCondition" @save="search"></ChangeFeeBatchDlg>
    <ImportExcelDlg :show.sync="importExcelShow" :customerList="customerList" @save="search" v-on:importRefreshSearch="importRefreshSearch"></ImportExcelDlg>
    <el-dialog title="客户各国平均利润率" :visible.sync="tagDialogVisible" width="350px;">
      <!-- <div style="margin-bottom: 50px;">
        <table class="detail-table">
        <tr>
          <th width="100">系统建议</th>
          <th width="90">Location</th>
          <th width="180">客户平均利润率</th>
        </tr>
        <tr>
          <td>{{ cusProfit.profitSystem }}</td>
          <td>{{ cusProfit.location == 'US'? '海外仓' : '直发' }}</td>
          <td>
            <el-radio-group v-model="cusProfit.modifyFlg">
              <el-radio :label="0">系统建议</el-radio>
              <el-radio :label="1">自定义</el-radio>
            </el-radio-group>
            <el-input :disabled="cusProfit.modifyFlg == 0" v-model="cusProfit.profitCus" size="mini" style="width: 120px;text-align: center!important;margin:0 8px 0 10px;"
                type="number"></el-input>
            <el-button type="primary" size="mini" @click="updateCusProfitSet()">保存</el-button>
          </td>
        </tr>
      </table>
      </div> -->
      <div style="max-height: 420px;overflow-y: scroll;">
        <table class="detail-table">
          <tr>
            <th width="100">国家</th>
            <th width="50">Location</th>
            <th width="100">系统建议</th>
            <th width="180">各国平均</th>
          </tr>
          <tr v-for="(item, i) in countryProfitList" :key="i">
            <td v-if="item.countryCode == 'ALL'">综合</td>
            <td v-else>{{ item.countryCode }}-{{ item.countryCn }}</td>
            <td>{{ item.location == 'US'? '海外仓' : '国内直发' }}</td>
            <td>{{ item.profitSystem }}</td>
            <td>
              <!-- <el-radio-group v-model="item.modifyFlg">
                <el-radio :label="0">系统建议</el-radio>
                <el-radio :label="1">自定义</el-radio>
              </el-radio-group>
              <el-input :disabled="item.modifyFlg == 0" v-model="item.profitCus" size="mini" style="width: 120px;text-align: center!important;margin:0 8px 0 10px;"
                  type="number" clearable></el-input>
              <el-button type="primary" size="mini" @click="updateCountryProfit(item)">保存</el-button> -->


              <!-- <el-checkbox
                :value="item.modifyFlg === 1"
                @input="val => handleModifyFlgChange(item, val)">
                自定义
              </el-checkbox> -->
              <el-checkbox
                :value="item.modifyFlg === 1"
                @input="val => item.modifyFlg = val ? 1 : 0">
                自定义
              </el-checkbox>
              <el-input
                :disabled="item.modifyFlg !== 1"
                v-model="item.profitCus"
                size="mini"
                style="width: 120px;text-align: center!important;margin:0 8px 0 10px;"
                type="number"
                clearable>
              </el-input>
              <el-button type="primary" size="mini" @click="updateCountryProfit(item)">保存</el-button>

            </td>
          </tr>
        </table>
      </div>
    </el-dialog>
    <!-- 确认一口价时，检测到一口价有采购报价的一口价时（一口价中有采购编号）-->
    <!-- <el-dialog title="确认一口价" :visible.sync="confirmModelInfo.show" width="500px" :before-close="handleCancelByYKJ">
      <el-form :model="confirmModelInfo.form"  ref="ruleForm" label-width="30px" class="demo-ruleForm">
        <div class="dmoform-box1">注意：系统检测到确认的一口价中包含采购报价，请确认客户<span v-if="cusUserInfoById.length > 0">{{ getDictLabel(cusUserInfoById,customerList,'id','cusCode', true) }}</span> 是否失效现有除采购报价之外的所有一口价？</div>
        <el-form-item  prop="cancelConfirmed">
          <el-checkbox-group v-model="confirmModelInfo.form.cancelConfirmed">
            <el-checkbox label="除待确认外的所有一口价全部失效" name="type"></el-checkbox>
          </el-checkbox-group>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
          <el-button size="small" @click="handleCancelByYKJ">取 消</el-button>
          <el-button size="small" type="primary" @click="handleConfirmByYKJ">确 定</el-button>
       </span>
    </el-dialog> -->
    <!--导出PDF新版-->
    <modelPDFFile :modelInfo="confirmModelInfoPDF" @closeModel="handleOutPdfNewClose"></modelPDFFile>
    <!--导出PDF旧版-->
    <modelPDFFileOld :modelInfo="confirmModelInfoPDFOld" @closeModel="handleOutPdfOldClose"></modelPDFFileOld>
    <!-- 一键确认检测弹窗 -->
    <el-dialog
      :title="checkTitle"
      :visible="batchCheckDialogVisible"
      width="500px"
      class="batchCheckDialog"
    >
      <div>
        系统将先失效
        <div class="scrollable-content">
          <div v-for="item in checkContent" style="margin: 4px 0;">
            【国家: {{item.countryCode}}】【渠道:{{item.smCode}}】的【{{item.count}}】条
          </div>
        </div>
        订单生成一口价,确认是否继续？
      </div>
      <div slot="footer">
        <el-button type="default" size="mini" @click="closeCheck">取消</el-button>
        <el-button type="primary" size="mini" @click="sureCheck">确认</el-button>
      </div>
    </el-dialog>
  </div>
</template>
<script>
import ChangeFeeBatchDlg from "./changeFeeBatchDlg.vue";
import ImportExcelDlg from "./importExcelDlg.vue";
import moment from 'moment';
import { calculate } from "@/utils/calculate";
import store from "@/store";
import {
  systemFixedPricePage,
  systemFixedPriceChangeFee, systemFixedPriceConfirmOrder,
  systemFixedPriceCancelOrder, systemFixedPriceCancelChangeFee,
  systemFixedPriceBatchUpdateTpl, exportTpl,systemFixedPriceBatchConfirm,
  systemFixedPriceBatchReCalc,
  systemFixedPriceBatchCancelFee,systemFixedPriceBatchCancel,
  systemCustomerCountryProfitList,exportCustomerTpl,updateCountryProfitApi, exportCustomerSimple,
  getCheckExistQuotation,
  batchCancelOrderByQueryApi,
  notcieOutBillApi,
  batchConfirmCheckApi,
  confirmOrderCheckApi,
  syncToQuotationApi,
  batchDeleteApi,
} from "@/api/billManage/fixedPrice";

import { getShipTplV3BySmCode, shipTplV3Calc } from "@/api/freight/shippingv3.js";
import { getCustomerProfit, saveCustomerProfit } from "@/api/cw/customer.js";
import ExportCurrencySelect from "@/components/ExportCurrencySelect";
import {
  quotationPurchaseNoteById
} from "@/api/productLib/quotation";
import modelPDFFile
  from "@/views/billManage/fixedPrice/components/modelPDFFile.vue";
import modelPDFFileOld
  from "@/views/billManage/fixedPrice/components/modelPDFFileOld.vue";
import VirtualScroll, { VirtualColumn }from 'el-table-virtual-scroll'

export default {
  name: "SyncRecord",
  components: {
    ChangeFeeBatchDlg,
    ImportExcelDlg,
    modelPDFFile,
    modelPDFFileOld,
    VirtualScroll,
    VirtualColumn,
    ExportCurrencySelect
  },
  data() {
    return {
      exportTargetCurrency: '',
      syncQuotationLoading: false,
      showSearch: true,
      columns:[
        { key: 0, label: `id/重算状态`, visible: true },
        { key: 1, label: `客户`, visible: true },
        { key: 2, label: `location`, visible: true },
        { key: 3, label: `客户平均利润率`, visible: true },
        { key: 4, label: `状态`, visible: true },
        { key: 5, label: `商品信息`, visible: true },
        { key: 6, label: `来源单号`, visible: true },
        { key: 7, label: `国家|邮编`, visible: true },
        { key: 8, label: `最终重量(kg)`, visible: true },
        { key: 9, label: `发货方式`, visible: true },
        { key: 10, label: `运费模板|有效期`, visible: true },
        { key: 11, label: `币种`, visible: true },
        { key: 12, label: `产品费`, visible: true },
        { key: 13, label: `报价产品费`, visible: true },
        { key: 14, label: `打包费`, visible: true },
        { key: 15, label: `定制费`, visible: true },
        { key: 16, label: `操作费`, visible: true },
        { key: 17, label: `续件费`, visible: true },
        { key: 18, label: `税费`, visible: true },
        { key: 19, label: `运费`, visible: true },
        { key: 20, label: `运费利润率`, visible: true },
        { key: 21, label: `总费用`, visible: true },
        { key: 22, label: `修改人|修改时间`, visible: true },
        { key: 23, label: `确认人|确认时间`, visible: true },
        { key: 24, label: `剩余过期时间`, visible: true },
        { key: 25, label: `异常信息`, visible: true },
        { key: 26, label: `运费变化`, visible: true },
        { key: 27, label: `超尺寸费`, visible: true },
        { key: 28, label: `其他费`, visible: true },
      ], // 表头
      popoverContent: '', // 采购备注
      tagDialogVisible: false,
      expireTotal: 0,
      batchUpdateTplLoading: false,
      batchConfirmLoading: false,
      batchCancelFeeLoading: false,
      exportCustLoading: false,
      batchCancelLoading: false,
      noticeBillLoading: false, // 通知财务出账loading
      batchReCalcLoading: false,
      batchUpdateShow: false,
      importExcelShow: false,
      paginationData: {
        page: 1,
        size: 100,
        total: 0
      },
      editRow: null,
      editInfo: {
        shipTplId: null,
        productCost: null,
        packingCost: null,
        customizedCost: null,
        overSizeFee: null, //超尺寸费
        otherFee: null, //其他费
        operateCost:null,  //操作费
        stepCost: null, // 续件费
        tax: null,
        shippingCost: null,
        shippingCostProfit: null,
        shipCalc: null,
        rate: null,
        tplCurrency: null,
      },
      searchParams: {},
      costStatus: "1",
      tableLoading: false,
      maxHeight: 100,
      tableData: [],

      editDialogData: {
        show: false,
        data: null
      },
      selected: [],
      importTplList: [],
      ids: [],
      searchCondition: {},
      countryProfitList: [],
      cusProfit: {},
      confirmModelInfo:{
        show: false,
        form:{
          cancelConfirmed: false,
          ids: []
        }
      }, // 确认一口价弹窗
      cusUserInfoById: [], // 一键确认弹框提示的客户名称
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
      confirmModelInfoPDFOld: {
        visible: false,
        data: null,
        fileName: 'Quotation',
        formInfo: {
          clientId: '',
          location: '',
          currency: '',
          preparedFor: '',
        }
      }, // 旧版PDF导出弹框
      batchCheckDialogVisible: false, // 一件确认检测弹窗
      checkContent: [], // 检测内容
      checkParams: {}, // 检测参数
      checkType: '', // 检测类型
      checkTitle: '一键确认检测', // 检测标题
      tableData2:[],
      batchDeleteLoading: false, // 批量删除loading
    };
  },
  props: {
    customerList: Array,
    handleSearchBox:{
      type: Boolean,
      default: false
    }
  },
  watch: {
    handleSearchBox:{
      handler(val){
        this.resizeTableHeight();
      },
      deep: true,
      immediate: true
    }
  },
  created() {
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
          this.resizeTableHeight();
        })
      }

    }
  },
  mounted() {

    this.getCostExpire();
    window.addEventListener('resize', this.resizeTableHeight);
    this.resizeTableHeight();


  },
  computed:{
    isRoleByYWZL(){
      let isFlg = false;
      let userInfo = store.state.user.userInfo;
      if(userInfo && userInfo.roles) {
        userInfo.roles.forEach(item => {
          if (item.roleKey === "ywzhuli") {
            isFlg = true;
          }
        })
      }
      return isFlg
    },
    // 是否展示采购备注按钮
    isShowCgbz(){
      let isflg = false;
      if(this.tableData.length > 0 && this.searchParams.cusIds && this.searchParams.cusIds.length === 1){
        isflg = true;
      }
      return isflg;
    }
  },
  beforeDestroy() {
    window.removeEventListener('resize', this.resizeTableHeight);
  },
  methods: {
    getSelectable (row, idx) {
      return idx >= 0;
    },
    // pdf新版弹框关闭
    handleOutPdfNewClose(){
      this.exportCustLoading = false;
      this.confirmModelInfoPDF.visible = false;
    },
    // pdf旧版弹框关闭
    handleOutPdfOldClose(){
      this.exportCustLoading = false;
      this.confirmModelInfoPDFOld.visible = false;
    },
    // 动态初始化表格高度
    resizeTableHeight(){
      let _this = this;
      let t = setTimeout(()=>{
        clearTimeout(t);
        this.$nextTick(()=>{
          let btnH = _this.$refs.butonRef.offsetHeight;
          let tbsH = _this.$refs.tabsRef.$el.offsetHeight;
          let queyH = document.querySelector('.formbox')?document.querySelector('.formbox').offsetHeight:0;
          _this.maxHeight = `calc(100vh - ${(btnH + tbsH + queyH + 185)}px)` ;
        })
      },300)

    },

    updateCountryProfit(item){
      updateCountryProfitApi(item).then(resp => {
        this.$message.success("更新成功！");
      }).finally(() => {
        // this.batchUpdateTplLoading = false;
      });
    },
    // updateCusProfitSet(){
    //   saveCustomerProfit(this.cusProfit).then(resp => {
    //     this.$message.success("更新成功！");
    //     this.search();
    //   }).finally(() => {
    //     // this.batchUpdateTplLoading = false;
    //   });
    // },
    showProfit(cusId){
      // getCustomerProfit(cusId).then(response0 => {
      //   this.cusProfit = response0.data;
      // });
      systemCustomerCountryProfitList(cusId).then(response => {
        this.countryProfitList = response.data;
        this.tagDialogVisible = true;
      });
    },
    tplUseStatus(now, begin, end){
      var aNow = moment(now).unix();
      var aBegin = null;
      var aEnd = null;
      if(begin !=null){
        aBegin = moment(begin).unix();
      }
      if(end !=null){
        aEnd = moment(end).unix();
      }
      if (begin != null && end != null) {
        if (aBegin<=aNow && aEnd >=aNow) {
          return '已生效';
        }
      }
      if (begin != null && end == null && aBegin<=aNow ) {
        return '已生效';
      }
      if (begin == null && end != null && aEnd >=aNow) {
        return '已生效';
      }
      if (begin != null && aBegin > aNow) {
        return '未生效';
      }
      return '已失效';
    },
    tplChange(row, item) {
      var that = this;
      // console.log(row,item,this.editRow)
      this.editInfo.rate = item.rate;
      this.editInfo.tplCurrency = item.currency;
      shipTplV3Calc({
        countryCode: row.countryCode,
        region: '',
        zip: row.zipArea,
        weight: row.weight,
        tplId: item.id
      }).then(response => {
        row.shippingCostCalc = response.data;
        this.editInfo.shipCalc = response.data;
        row.dtBegin = item.dtBegin;
        row.dtEnd = item.dtEnd;
        that.updateShippingCost(row);
      });
    },
    updateShippingCostProfitRate(row) {
      var calc = this.editInfo.shipCalc;
      if (calc <= 0) {
        this.$message.error("运费试算为0，不合法，请选择合适的运费模板");
        return;
      }
      let shippingCostProfit = parseFloat(this.editInfo.shippingCost);
      shippingCostProfit = calculate.multiply(shippingCostProfit, parseFloat(this.editInfo.rate));
      shippingCostProfit = calculate.multiply(shippingCostProfit, 100);
      shippingCostProfit = calculate.divide(shippingCostProfit, parseFloat(calc));

      shippingCostProfit = calculate.subtract(shippingCostProfit, 100);
      row.shippingCostProfit = shippingCostProfit.toFixed(2)
      this.editInfo.shippingCostProfit = shippingCostProfit.toFixed(2);
      console.log(this.editInfo.shippingCostProfit)
    },
    updateShippingCost(row) {
      var calc = this.editInfo.shipCalc;
      // debugger;
      // let shippingCost = parseFloat(row.shippingCostCalc) * (parseFloat(row.shippingCostProfit) + 100) * parseFloat(row.rate) / 100;
      let shippingCost = calculate.multiply(parseFloat(calc), (parseFloat(this.editInfo.shippingCostProfit) + 100));
      shippingCost = calculate.divide(shippingCost, parseFloat(this.editInfo.rate));
      shippingCost = calculate.divide(shippingCost, 100);
      row.shippingCost = shippingCost.toFixed(2);
      this.editInfo.shippingCost = shippingCost.toFixed(2);
      // var r = calc * (100 + parseFloat(this.editInfo.shippingCostProfit)) / (100 * row.rate)
      // console.log(this.editInfo.shippingCost ,r)
    },
    convertDt(date, isEnd) {
      if (date == null || date == '') {
        return isEnd? '永远': '';
      }
      const format = 'YYYY-MM-DD';
      return moment(date).format(format);
    },
    batchUpdateTpl() {
      var ts = this.selected;
      this.ids = [];
      ts.forEach(m => {
        this.ids.push(m.id);
      })
      if (this.ids.length == 0) {
        return this.$message.warning('请先选择行');
      }
      this.$confirm("当前操作会更新选中的数据的一口价为最新的，是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      })
        .then(() => {
          this.batchUpdateTplLoading = true;
          systemFixedPriceBatchUpdateTpl(this.ids).then(resp => {
            this.$message.success("更新成功！");
            this.search();
          }).finally(() => {
            this.batchUpdateTplLoading = false;
          });
        });
    },
    // 一键确认
    batchUpdateConfirm() {
      var sc = this.$parent.$refs.searchComponent.searchParams;
      this.searchCondition = sc;
      var ts = this.selected;
      this.ids = [];
      var cusIds = [];
      ts.forEach(m => {
        this.ids.push(m.id);
        if (cusIds.indexOf(m.cusId) < 0) {
          cusIds.push(m.cusId);
        }
      });
      // if (this.ids.length == 0) {
      //   if(this.isObjectEmpty(sc)){
      //     return this.$message.warning('请选择条件或者勾选数据再操作');
      //   }else{
      //     sc.Status = '0';
      //   }
      // }


      const excludeFields = ["current", "size", "overProfit","Status"];
      const result = this.checkRequiredFields(sc, excludeFields);
      if (this.ids.length == 0 && !result) {
        return this.$message.warning('请选择条件或者勾选数据再操作');
      }else{
        sc.Status = '0';
      }

      this.checkParams = {
        ids:this.ids, cusIds: cusIds, query: sc
      };
      // 一键确认前检测
      batchConfirmCheckApi(this.checkParams).then(res=>{
        this.checkContent = res.data;
        if(!this.checkContent || this.checkContent.length === 0){
          this.$confirm("当前操作会确认选中的数据，是否继续?", "提示", {
            confirmButtonText: "确定",
            cancelButtonText: "取消",
            type: "warning"
          })
            .then(() => {
              this.batchConfirmLoading = true;
              systemFixedPriceBatchConfirm(this.checkParams).then(resp => {
                this.$message.success("确认成功！");
                this.search(this.searchCondition);
              }).finally(() => {
                this.batchConfirmLoading = false;
              });
            });
        } else {
          this.checkType = 'batch';
          this.checkTitle = '一键确认检测';
          this.batchCheckDialogVisible = true;
        }
      }).catch(err=>{
        console.log('一键确认检测接口错误');
      });



      // 确认一口价时，检测到一口价有采购报价的一口价时（一口价中有采购编号）
      // 如果走检索条件判断 需要通过接口查询返回结果判断是否显示弹框
      // getCheckExistQuotation({ids:this.ids, cusIds: cusIds, query: sc}).then(res=>{
      //   if(res.data){
      //     this.confirmModelInfo.show = true;
      //     let cusIdsList = [];
      //     if(sc.cusIds && sc.cusIds.length > 0){
      //       cusIdsList = sc.cusIds;
      //     }
      //     if(this.selected.length > 0){
      //       this.selected.forEach((item)=>{
      //         cusIdsList.push(item.cusId);
      //       })
      //     }
      //     this.cusUserInfoById = [...new Set(cusIdsList)];
      //   }else {
      //     this.$confirm("当前操作会确认选中的数据，是否继续?", "提示", {
      //       confirmButtonText: "确定",
      //       cancelButtonText: "取消",
      //       type: "warning"
      //     })
      //       .then(() => {
      //         this.batchConfirmLoading = true;
      //         systemFixedPriceBatchConfirm({
      //           ids:this.ids,
      //           cusIds: this.cusUserInfoById,
      //           query: sc
      //         }).then(resp => {
      //           this.$message.success("确认成功！");
      //           this.search(this.searchCondition);
      //         }).finally(() => {
      //           this.batchConfirmLoading = false;
      //         });
      //       });
      //   }
      // })

    },
    batchReCalc(){
      var sc = this.$parent.$refs.searchComponent.searchParams;
      this.searchCondition = sc;
      var ts = this.selected;
      this.ids = [];
      var cusIds = [];
      ts.forEach(m => {
        this.ids.push(m.id);
        if (cusIds.indexOf(m.cusId) < 0) {
          cusIds.push(m.cusId);
        }
      })
      if (this.ids.length == 0) {
        // return this.$message.warning('请先选择行');
        if(this.isObjectEmpty(sc)){
          return this.$message.warning('请选择条件或者勾选数据再操作');
        }
      }
      this.$confirm("当前操作会确认选中的数据，是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      })
        .then(() => {
          this.batchReCalcLoading = true;
          systemFixedPriceBatchReCalc({ids:this.ids, cusIds: cusIds, query: sc}).then(resp => {
              this.$message.success("重算成功！");
              this.search(this.searchCondition);
            }).finally(() => {
              this.batchReCalcLoading = false;
            });
        });
    },
    batchUpdateCacnel() {
      var ts = this.selected;
      this.ids = [];
      ts.forEach(m => {
        this.ids.push(m.id);
      })
      if (this.ids.length == 0) {
        return this.$message.warning('请先选择行');
      }
      this.$confirm("当前操作会失效选中的数据，是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      })
        .then(() => {
          this.batchCancelLoading = true;
          systemFixedPriceBatchCancel(this.ids).then(resp => {
            this.$message.success("确认成功！");
            this.search();
          }).finally(() => {
            this.batchCancelLoading = false;
          });
        });
    },
    // 一件取消
    batchUpdateCancelFee() {
      const params = this.$parent.$refs.searchComponent.searchParams;
      var ts = this.selected;
      const ids = ts.map(m => m.id);
      for(const key in params){
        if (params[key] === "") {
          delete params[key];
        }
      }
      const excludeFields = ["current", "size", "overProfit","Status"];
      const result = this.checkRequiredFields(params, excludeFields);
      if (ids.length == 0 && !result) {
        return this.$message.warning('请选择条件或者勾选数据再操作');
      } else {
        this.$confirm("当前操作会取消选中的数据，是否继续?", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning"
        })
          .then(() => {
            this.batchCancelFeeLoading = true;
            const cancelParams =  ids.length == 0
              ?  params
              : {ids:ids};
            batchCancelOrderByQueryApi(cancelParams).then(resp => {
              this.$message.success("取消成功！");
            }).finally(() => {
              this.batchCancelFeeLoading = false;
              this.search();
            });
          });
      }

      // var ts = this.selected;
      // this.ids = [];
      // ts.forEach(m => {
      //   this.ids.push(m.id);
      // })
      // if (this.ids.length == 0) {
      //   return this.$message.warning('请先选择行');
      // }
      // this.$confirm("当前操作会取消选中的数据，是否继续?", "提示", {
      //   confirmButtonText: "确定",
      //   cancelButtonText: "取消",
      //   type: "warning"
      // })
      //   .then(() => {
      //     this.batchCancelFeeLoading = true;
      //     systemFixedPriceBatchCancelFee(this.ids).then(resp => {
      //         this.$message.success("确认成功！");
      //         this.search();
      //       }).finally(() => {
      //         this.batchCancelFeeLoading = false;
      //       });
      //   });
    },
    isObjectEmpty(obj) {
      for (let key in obj) {
        if (obj.hasOwnProperty(key)) {
          const value = obj[key];
          if (value !== null && value !== undefined && value !== '' && !(Array.isArray(value) && value.length === 0)) {
            return false;
          }
        }
      }
      return true;
    },
    batchUpdate() {
      var sc = this.$parent.$refs.searchComponent.searchParams;
      console.log(sc);
      var ts = this.selected;
      this.ids = [];
      this.searchCondition = sc;
      this.searchCondition.Status = this.costStatus;
      ts.forEach(m => {
        this.ids.push(m.id);
      })
      if (this.ids.length == 0) {
        //return this.$message.warning('请先选择行');
        if(this.isObjectEmpty(sc)){
          return this.$message.warning('请选择条件或者勾选数据再操作');
        }
      }
      this.batchUpdateShow = true;
    },
    importExcel() {
      this.importExcelShow = true;
    },
    exportExcel() {
      var sc = this.$parent.$refs.searchComponent.searchParams;
      var ts = this.selected;
      this.ids = [];
      ts.forEach(m => {
        this.ids.push(m.id);
      });
      var tip = '';
      if (this.ids.length == 0) {
        // return this.$message.warning('请先选择行');
        if(this.isObjectEmpty(sc)){
          return this.$message.warning('请选择条件或者勾选数据再操作');
        }else{
          if (this.costStatus !== "-1") {
            sc.Status = this.costStatus;
          }
        }
      }
      if (this.ids.length > 0) {
        tip = '是否导出当前选中记录？';
      } else {
        tip = '是否依据当前查询条件进行数据导出？';
      }
      this.$confirm(tip, "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      })
        .then(() => {
          const data = {
            ...sc,
            ids: this.ids,
            targetCurrency: this.exportTargetCurrency
          };
          this.dtExport(data);
        });
    },
    async dtExport(query) {
      const data = await exportTpl(query);
      var name = "一口价";
      let blob = new Blob([data], {
        type: 'application/vnd.ms-excel'
      }); // 构造一个blob对象来处理数据，并设置文件类型
      let a = document.createElement('a'); // 生成一个a标签
      let href = window.URL.createObjectURL(blob); //创建下载的链接
      a.href = href; //指定下载链接
      a.download = name + '.xls'//指定下载文件名
      document.body.appendChild(a); //把a标签加到页面中
      a.click(); //触发a标签下载
      document.body.removeChild(a); //下载完成移除元素
      window.URL.revokeObjectURL(href); //释放掉blob对象
    },
    resolveBlob(res) {
      let _this = this;
      const aLink = document.createElement('a');
      const blob = new Blob([res.data], {
        type: 'text/html'  // 明确指定MIME类型
      });
      const fileName = decodeURI(res.headers['filename']);
      const url = URL.createObjectURL(blob);
      try {
        aLink.href = url;
        aLink.setAttribute('download', `${fileName}.html`);
        document.body.appendChild(aLink);
        aLink.click();
        document.body.removeChild(aLink);  // 清理DOM
      } finally {
        URL.revokeObjectURL(url);  // 释放URL对象
        _this.exportCustLoading = false;
      }
    },
    downLoadZip(data) {
      exportCustomerTpl(data).then(res => {
        this.resolveBlob(res)
      }).catch(() => {
        this.exportCustLoading = false;
      })
    },
    // 导出pdf
    exportToPDF(data){
      let _this = this;
      // 显示加载提示
      _this.exportCustLoading = true;

      exportCustomerSimple(data).then(res=>{
        let reault = res.data;
        if(!reault){
          return this.$message.error('导出失败');
        }
        this.confirmModelInfoPDF.visible = true;

        let datas = reault.rest;
        const dataLengs = Object.getOwnPropertyNames(datas).length;
        if(dataLengs > 1){
          this.$message.warning('一口价导出PDF不支持客户多选, 默认导出第一个');
        }
        /** 注意导出接口的字段调整为了 和报价中心一致, 所以导出字段改为报价中心  **/
        Object.keys(datas).forEach((key, index) => {
          if(index === 0){
            const dataListByCus = datas[key];
            // 数组字段统一转化
            const newDataBycus = [];
            dataListByCus.forEach(item => {
              const obj = {};
              // 如果渠道代码为G2G 转为 usps/gofo/uni
              if(item.smCode && item.smCode.toUpperCase() === 'G2G'){
                item.smCode = 'usps/gofo/uni';
              }
              // 数量通过productInfo 的内容进行截取，取*后面的内容；当出现多个拼接如+ 或者；时不处理
              // if(item.styleCode){
              //   if(item.styleCode.indexOf('+') > -1 || item.styleCode.indexOf(';') > -1 || item.styleCode.indexOf('；') > -1){
              //     item.quantity = '';
              //   }else{
              //     item.quantity = item.styleCode.split('*').pop().trim() || '';
              //   }
              // }
              if(item.productUrlPlate){
                // 通过正则替换英文逗号改为分号
                item.productUrlPlate = item.productUrlPlate.replace(/,/g, ';');
              }
              obj.number = item.styleCode || ''; // sku信息
              obj.product_name = item.productNameEn || item.styleCode; // 图片
              obj.product_picture = item.productUrlPlate || ''; // 图片
              obj.product_price = item.productFee || ''; // 产品费
              obj.size = (item.multiAttr?item.multiAttr + (item.size?'\n':''):'') + item.size || ''; // 产品尺寸
              obj.quantity = item.quantity?(Number(item.quantity) === 1?item.quantity + 'pc' : item.quantity + 'pcs'):''; // 产品数量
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
              obj.product_fee = item.productFee || ''; // 产品费
              obj.the_cost_of_shipping_to_overseas_warehouses_in_the_us = item.otherFee || '';
              obj.note = item.note || ''; // 备注
              obj.currency = item.currency || 'USD'; // 币种
              obj.oversize_fee = item.overSizeFee || ''; // 超尺寸费
              obj.otherFee = item.otherFee || ''; // 其他费
              obj.eu_process_cost = item.otherFee || ''; // 欧盟操作费
              newDataBycus.push(obj);
            })
            this.confirmModelInfoPDF.data = newDataBycus;
            if(dataListByCus.length > 0){
              this.confirmModelInfoPDF.formInfo = dataListByCus[0];
              // 要求:当前导出所有报价数据中，有[超尺寸费]、[其他费]字段金额大于0时，导出的报
              // 价单才显示该字段，为空为0，导出报价单不显示该字段
              const isOverSizeFeeFlg = dataListByCus.some(item => Number(item.overSizeFee) > 0);
              const isOtherFeeFlg = dataListByCus.some(item => Number(item.otherFee) > 0);
              this.confirmModelInfoPDF.formInfo.isOverSizeFeeFlg = isOverSizeFeeFlg;
              this.confirmModelInfoPDF.formInfo.isOtherFeeFlg = isOtherFeeFlg;
            }
          }
        })
        //
        // return
        // // 直接处理导出，不显示确认弹框
        // _this.processPdfExport(datas, reault.fileName, columnsData, clintInfo, footSpan);
      }).catch(err => {
        _this.exportCustLoading = false;
        console.error("导出PDF错误:", err);
      });
    },
    // 处理PDF旧版
    exportToPDFOld(data){
      let _this = this;
      // 显示加载提示
      _this.exportCustLoading = true;

      exportCustomerSimple(data).then(res=>{
        let result = res.data;
        if(!result){
          _this.exportCustLoading = false;
          return this.$message.error('导出失败');
        }
        const datas = result.rest || {};
        const dataLengs = Object.getOwnPropertyNames(datas).length;
        if(dataLengs === 0){
          _this.exportCustLoading = false;
          return this.$message.warning('没有可导出的数据');
        }
        if(dataLengs > 1){
          this.$message.warning('一口价导出PDF不支持客户多选, 默认导出第一个');
        }
        const firstKey = Object.keys(datas)[0];
        const dataListByCus = Array.isArray(datas[firstKey]) ? datas[firstKey] : [];
        dataListByCus.forEach((items001) => {
          // items001.quantity = items001.quantity ? items001.quantity + 'pc' : '';
          items001.quantity = items001.quantity?(Number(items001.quantity) === 1?items001.quantity + 'pc' : items001.quantity + 'pcs'):''; // 产品数量
        });                      // 要求:当前导出所有报价数据中，有[超尺寸费]、[其他费]字段金额大于0时，导出的报
        // 价单才显示该字段，为空为0，导出报价单不显示该字段
        const isOverSizeFeeFlg = dataListByCus.some(item => Number(item.overSizeFee) > 0);
        const isOtherFeeFlg = dataListByCus.some(item => Number(item.otherFee) > 0);
        this.confirmModelInfoPDFOld.formInfo.isOverSizeFeeFlg = isOverSizeFeeFlg;
        this.confirmModelInfoPDFOld.formInfo.isOtherFeeFlg = isOtherFeeFlg;
        this.confirmModelInfoPDFOld.data = dataListByCus;
        this.confirmModelInfoPDFOld.fileName = result.fileName || 'Quotation';
        this.confirmModelInfoPDFOld.formInfo.clientId = firstKey || '';
        this.confirmModelInfoPDFOld.visible = true;
        console.log(this.confirmModelInfoPDFOld.formInfo);
      }).catch(err => {
        _this.exportCustLoading = false;
        console.error("导出PDF错误:", err);
      });
    },
    /******************************* 导出客户报价 *********************************************/
    exportCustomerExcel(type) {
      var sc = this.$parent.$refs.searchComponent.searchParams;
      var ts = this.selected;
      this.ids = [];
      ts.forEach(m => {
        this.ids.push(m.id);
      });
      var tip = '';
      if (this.ids.length == 0) {
        // return this.$message.warning('请先选择行');
        if(this.isObjectEmpty(sc)){
          return this.$message.warning('请选择条件或者勾选数据再操作');
        }else{
          if (this.costStatus !== "-1") {
            sc.Status = this.costStatus;
          }
        }
      }
      if (this.ids.length > 0) {
        tip = '是否导出当前选中记录？';
      } else {
        tip = '是否依据当前查询条件进行数据导出？';
      }
      sc.Status = this.costStatus === '-1' ? '' : this.costStatus;
      this.$confirm(tip, "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      })
        .then(() => {
          const data = {
            ...sc,
            ids: this.ids,
            targetCurrency: this.exportTargetCurrency
          };
          this.dtExportCustomer(data, type);
        });
    },
    async dtExportCustomer(query, type) {
      this.exportCustLoading = true;
      if(type === 'pdf'){
        this.exportToPDF(query);
      }else if(type === 'pdfOld'){
        this.exportToPDFOld(query);
      }else{
        this.downLoadZip(query);
      }

    },
    calcTotal(row) {
      if(row.isEditing){
        var total = parseFloat(this.editInfo.productCost || 0) + parseFloat(this.editInfo.packingCost || 0) + parseFloat(this.editInfo.customizedCost || 0)
          + parseFloat(this.editInfo.overSizeFee || 0) + parseFloat(this.editInfo.otherFee || 0)
          + parseFloat(this.editInfo.tax || 0) + parseFloat(this.editInfo.shippingCost || 0) + parseFloat(this.editInfo.operateCost || 0) + parseFloat(this.editInfo.stepCost || 0);
        return total.toFixed(2)
      }else{
        var total = parseFloat(row.productCost || 0) + parseFloat(row.packingCost || 0) + parseFloat(row.customizedCost || 0)
          + parseFloat(row.overSizeFee || 0) + parseFloat(row.otherFee || 0)
          + parseFloat(row.tax || 0) + parseFloat(row.shippingCost || 0) + parseFloat(row.operateCost || 0) + parseFloat(row.stepCost || 0);
        return total.toFixed(2)
      }
    },
    async getAllTpl(id, smCode) {
      this.importTplList = [];
      getShipTplV3BySmCode(id, smCode).then(response => {
        this.importTplList = response.data;
      });
    },
    productShow(row) {
      // console.log(row)
      if (row != null && row.row != null) {
        var ps = row.row.productInfo?row.row.productInfo.split(','):[];
        var info = '';
        ps.forEach(m => {
          info += m + '<br/>';
        });
        return info;
      }
    },
    costStatusChange(info) {
      this.costStatus = info.name;
      this.search();
      this.$parent.$refs.searchComponent.searchParams.Status = this.costStatus;
    },
    saveChangeRow(row) {
      var dt = {
        id: row.id,
        shipTplId: this.editInfo.shipTplId,
        productCost: this.editInfo.productCost,
        packingCost: this.editInfo.packingCost,
        customizedCost: this.editInfo.customizedCost,
        overSizeFee: this.editInfo.overSizeFee,
        otherFee: this.editInfo.otherFee,
        operateCost: this.editInfo.operateCost, // 操作费
        stepCost: this.editInfo.stepCost, // 续件费
        shippingCost: this.editInfo.shippingCost,
        shippingCostProfit: this.editInfo.shippingCostProfit,
        tax: this.editInfo.tax,
        rate: this.editInfo.rate,
        tplCurrency: this.editInfo.tplCurrency
      };
      systemFixedPriceChangeFee(dt).then(resp => {
        this.$message.success("保存成功！");
        row.isEditing = false;
        this.search();
      }).finally(() => {

      });
    },
    cancelSaveChangeRow(row) {
      if(this.editRow!=null && this.editRow != ''){
        let beforeV = this.editRow;
        row.rate = beforeV.rate;
        row.shippingCost = beforeV.shippingCost;
        row.shippingCostCalc = beforeV.shippingCostCalc;
        row.shippingCostProfit = beforeV.shippingCostProfit;
      }
      row.isEditing = false;
      this.editRow = null;
    },
    async editChangeRow(row) {
      if(this.editRow!=null && this.editRow != ''){
        this.cancelSaveChangeRow(this.editRow)
      }
      this.editRow = this._.cloneDeep(row);
      let smCode = row.smCode;
      if(row.costStatus == 0 && row.smCodeChange!=null && row.smCodeChange!=''){
        smCode = row.smCodeChange;
      }
      await this.getAllTpl(row.id, smCode);
      // 当前行编辑开启前 其他行的的可编辑状态关闭
      this.tableData.forEach(m => {
        m.isEditing = false;
      })
      row.isEditing = true;
      if (row.shipTplChangeId!=null && row.shipTplChangeId != 0) {
        this.editInfo.shipTplId = row.shipTplChangeId;
      } else {
        this.editInfo.shipTplId = row.shipTplId;
      }
      this.editInfo.productCost = row.productCostChange != null?row.productCostChange:row.productCost;
      this.editInfo.packingCost =row.packingCostChange != null? row.packingCostChange: row.packingCost;
      this.editInfo.customizedCost =row.customizedCostChange != null? row.customizedCostChange: row.customizedCost;
      this.editInfo.overSizeFee =row.overSizeFeeChange != null? row.overSizeFeeChange: row.overSizeFee;
      this.editInfo.otherFee =row.otherFeeChange != null? row.otherFeeChange: row.otherFee;
      this.editInfo.tax = row.taxChange != null? row.taxChange: row.tax;
      this.editInfo.shippingCost = row.shippingCostChange != null? row.shippingCostChange: row.shippingCost;
      this.editInfo.shippingCostProfit = row.shippingCostProfitChange != null? row.shippingCostProfitChange: row.shippingCostProfit;
      this.editInfo.shipCalc = row.costStatus == 0? row.shippingCostCalcChange: row.shippingCostCalc;
      this.editInfo.rate = row.costStatus == 0? row.rateChange: row.rate;
      this.editInfo.tplCurrency = row.costStatus == 0? row.tplCurrencyChange: row.tplCurrency;
      this.editInfo.operateCost =row.operateCostChange != null? row.operateCostChange: row.operateCost;
      this.editInfo.stepCost =row.stepCostChange != null? row.stepCostChange: row.stepCost;
    },
    importRefreshSearch(flag){
      console.log('importRefreshSearch', flag)
      this.search();
    },
    search(params) {
      if (params) {
        this.searchParams = params;
      }
      const { page, size } = this.paginationData;
      const data = {
        ...this.searchParams,
        current: page,
        size
      };
      if (this.costStatus == "-1") {
        data.Status = '';
      }else {
        data.Status = this.costStatus;
      }
      this.tableLoading = true;
      systemFixedPricePage(data)
        .then(res => {
          const costStatusMap = { 0: "待确认", 1: "已确认", 2: "已失效" };
          // const costTypeMap = { 0: "其他费用", 1: "样品" };
          this.tableData = res.data.records.map(v => {
            return {
              ...v,
              isEditing: false,
              tplStatus: 0,
              costStatusText: costStatusMap[v.costStatus] || "",
              // costTypeText: costTypeMap[v.costType] || ""
            };
          });
          this.paginationData.total = res.data.total * 1;
        })
        .finally(() => {
          this.tableLoading = false;
        });
    },
    handleSelectionChange(selection) {
      this.selected = selection;
    },
    edit(type = "edit", data) {
      this.editDialogData = {
        show: true,
        type,
        data: type === "edit" ? data : null
      };
    },

    paginationChange() {
      this.search();
    },
    confirmCancel(id) {
      this.$confirm('确认取消改价吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        systemFixedPriceCancelChangeFee(id).then(resp => {
          this.$message.success("保存成功！");
          this.search();
        });
      })
    },
    // 单条确认一口价
    confirmOrder(id) {
      this.checkParams = id;
      confirmOrderCheckApi(id).then(res => {
        this.checkContent = res.data;
        if(!this.checkContent || this.checkContent.length === 0){
          this.$confirm('确认当前一口价记录吗?', '提示', {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning'
          }).then(() => {
            systemFixedPriceConfirmOrder(id).then(resp => {
              this.$message.success("保存成功！");
              this.search();
            });
          })
        } else {
          this.checkType = 'noBatch';
          this.checkTitle = '确认检测';
          this.batchCheckDialogVisible = true;
        }
      })

    },
    cancelOrder(id) {
      //标记取消
      this.$confirm('确认标记失效当前记录吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        systemFixedPriceCancelOrder(id).then(resp => {
          this.$message.success("保存成功！");
          this.search();
        });
      })
    },

    // 点击获取即将过期报价list
    handleGetCostStatus(){
      this.costStatus = '3';
      const { page, size } = this.paginationData;
      const data = {
        ...this.searchParams,
        current: page,
        size
      };
      data.Status = this.costStatus;
      this.tableLoading = true;
      systemFixedPricePage(data)
        .then(res => {
          const costStatusMap = { 0: "待确认", 1: "已确认", 2: "已失效" };
          // const costTypeMap = { 0: "其他费用", 1: "样品" };
          this.tableData = res.data.records.map(v => {
            return {
              ...v,
              isEditing: false,
              tplStatus: 0,
              costStatusText: costStatusMap[v.costStatus] || "",
              // costTypeText: costTypeMap[v.costType] || ""
            };
          });
          this.expireTotal = res.data.total * 1;
          this.paginationData.total = res.data.total * 1;
        })
        .finally(() => {
          this.tableLoading = false;
        });
    },
    // 获取过期报价total
    getCostExpire(){
      let params = {
        Status: "3",
        current: 1,
        size: 1
      };
      systemFixedPricePage(params).then(res=>{
        this.expireTotal = res.data.total ;
      })
    },
    // 采购备注
    handleHoverPopver(){
      if(this.tableData.length > 0){
        let item = this.tableData[0];
        quotationPurchaseNoteById(item.cusId).then(res=>{
          if(res.data){
            this.popoverContent = res.data.purchaseNote;
          }else {
            this.popoverContent = '暂无信息';
          }
        })
      }

    },
    // 一键确认判断包含采购报价时的弹框处理
    // handleConfirmByYKJ(){
    //   let sc = this.$parent.$refs.searchComponent.searchParams;
    //   this.searchCondition = sc;
    //   let ts = this.selected;
    //   this.ids = [];
    //   let cusIds = [];
    //   ts.forEach(m => {
    //     this.ids.push(m.id);
    //     if (cusIds.indexOf(m.cusId) < 0) {
    //       cusIds.push(m.cusId);
    //     }
    //   })
    //   this.$confirm("当前操作会确认选中的数据，是否继续?", "提示", {
    //     confirmButtonText: "确定",
    //     cancelButtonText: "取消",
    //     type: "warning"
    //   })
    //     .then(() => {
    //       this.batchConfirmLoading = true;
    //       systemFixedPriceBatchConfirm({
    //         ids:this.ids,
    //         cancelConfirmed:this.confirmModelInfo.form.cancelConfirmed,
    //         cusIds: cusIds,
    //         query: sc}).then(resp => {
    //         this.$message.success("确认成功！");
    //         this.search(this.searchCondition);
    //       }).finally(() => {
    //         this.handleCancelByYKJ();
    //       });
    //     });
    // },
    handleCancelByYKJ(){
      this.confirmModelInfo.show = false;
      this.confirmModelInfo.form.cancelConfirmed = false;
      this.confirmModelInfo.form.ids = [];
    },
    // 控制表格展示列
    rightBarChangeById(){
      this.$nextTick(()=>{
        this.$refs.table.doLayout()
      })
    },
    // 表格样式
    tableSetStyleBySelf({ row, column, rowIndex, columnIndex }){
      return { padding: 0}
    },
    // 客户一口价导出
    handleDropCom(type){
      this.exportCustomerExcel(type)
    },

    // 异常利润
    searchFilter(){
      var sp = this.$parent.$refs.searchComponent.searchParams;
      this.searchCondition = sp;
      this.searchCondition.overProfit = true
      this.search(this.searchCondition)
    },

    // 取消自定义自动保存
    // handleModifyFlgChange(item, val){
    //   item.modifyFlg = val ? 1 : 0;
    //   if (!val) {
    //     this.updateCountryProfit(item);
    //   }
    // }
    // 通知财务出账
    noticeBill(){
      if(!this.searchParams.cusIds || this.searchParams.cusIds.length  === 0) {
        this.$message.warning('请在搜索条件中选择需要通知的客户');
        return;
      }
      this.$confirm('请确认是否通知财务出账?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }).then(() => {
        this.noticeBillLoading = true;
        const params = {
          cusIds: this.searchParams.cusIds,
        };
        notcieOutBillApi(params).then(res=>{
          this.$message.success('通知成功');
        }).finally(()=>{
          this.noticeBillLoading = false;
        })
      }).catch(() => {
        // this.$message('用户取消了操作');
      });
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
    // 一键确认
    closeCheck(){
      this.batchCheckDialogVisible = false;
      this.checkParams = '';
    },
    sureCheck(){
      if (this.checkParams) {
        if(this.checkType === 'batch'){
          this.batchConfirmLoading = true;
          systemFixedPriceBatchConfirm(this.checkParams).then(resp => {
            this.$message.success("确认成功！");
            this.search(this.searchCondition);
          }).finally(() => {
            this.batchConfirmLoading = false;
            this.batchCheckDialogVisible = false;
          });
        } else {
          systemFixedPriceConfirmOrder(this.checkParams).then(res => {
            this.$message.success("确认成功！");
            this.search();
          }).finally(() => {

          });
          ;
        }
      }
      this.batchCheckDialogVisible = false;
      this.checkParams = '';
    },
    /**
     * 一键同步到报价中心
     * **/
    syncQuotationCenterClick(){
      const sc = this.$parent.$refs.searchComponent.searchParams;
      const excludeFields = ["current", "size", "overProfit","Status"];
      const result = this.checkRequiredFields(sc, excludeFields);
      const tableFlg = (this.selected.length === 0? true : false);
      if(!result && tableFlg){
        return this.$message.warning('请选择条件或者勾选数据再操作');
      }
      const setParamsInfo = JSON.parse(JSON.stringify(sc));
      if(this.selected.length > 0){
        setParamsInfo.ids = this.selected.map(item => item.id);
      }
      this.syncQuotationLoading = true;
      syncToQuotationApi(setParamsInfo).then(res=>{
        this.syncQuotationLoading = false;
        this.$message.success('同步成功');
        // this.$refs.table.clearSelection();
      }).catch(err=>{
        this.syncQuotationLoading = false;
      })

    },

    // 批量删除
    batchDelete() {
        const params = this.$parent.$refs.searchComponent.searchParams;
        const ts = this.selected;
        const ids = ts.map(m => m.id);

        for (const key in params) {
          if (params[key] === "") {
            delete params[key];
          }
        }
        const excludeFields = ["current", "size", "overProfit", "Status"];
        const result = this.checkRequiredFields(params, excludeFields);

        if (ids.length === 0 && !result) {
          this.$message.warning("请选择需要删除的数据");
          return;
        }
        this.$confirm(
          "确认删除符合条件的一口价吗？系统仅会删除「已失效且未生成账单」的一口价，其他数据将自动跳过。",
          "提示",
          {
            confirmButtonText: "确认",
            cancelButtonText: "取消",
            type: "warning"
          }
        )
          .then(() => {
            this.batchDeleteLoading = true;
            const deleteParams = ids.length === 0 ? params : { ids };
            batchDeleteApi(deleteParams)
              .then(resp => {
                this.$message.success("删除成功！");
                this.search();
              })
              .finally(() => {
                this.batchDeleteLoading = false;
              });
          });
      }

  },
};
</script>
<style lang="scss" scoped>
.action-bar {
  margin-bottom: 10px;
  text-align: left;
  .dropbox{
    margin-left: 15px;
    margin-right: 15px;
  }
}

.item {
  display: flex;
  font-size: 14px;
  margin: 2px 0;

  .label {
    margin-right: 6px;
  }
}

.sku {
  display: flex;
  align-items: flex-start;
  margin: 20px 0;

  .sku-img {
    margin-right: 10px;

    .img {
      display: block;
      width: 100px;
      height: 100px;
    }
  }

  .platform-sku-info {
    width: 200px;
  }

  .local-sku-info {
    width: 200px;
    position: relative;
    padding-right: 20px;
    margin-right: 20px;

    &.unlink {
      .value {
        color: red;
      }
    }
  }

  .costStatus {
    align-self: center;
    width: 100px;
    text-align: right;
  }

  .edit-btn {
    position: absolute;
    right: 0;
    top: 8px;
    color: #409eff;
  }
}

.show-more {
  display: block;
  margin: -20px auto 0;
}
.afterChange {
  color: #a1051b;
}
.timeCls{
  font-size: 12px;
}
.margin-left15{
  margin-left: 15px;
}
.detail-table {
  width: 100%;
  max-height: 400px;
  border-collapse: collapse;
  th,
  td {
    word-break: break-word;
    color: #515a6e;
    height: 40px;
    font-size: 13px;
    text-align: center;
    border-bottom: 1px solid #ebeef5;
  }
  th {
    background-color: #f8f8f9;
  }
}
.dmoform-box1{
  box-sizing: border-box;
  margin-left: 30px;
  color: #ff4949;
}
.ml8{
  margin-left: 10px !important;
}
.btntybox{
  padding: 5px 0;
  font-size: 13px;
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
.lodbtnbox{
  ::v-deep .el-icon-loading{
    font-size: 12px;
  }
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
.batchCheckDialog ::v-deep .el-dialog__body{
  padding: 15px 20px!important;
}
.scrollable-content{
  max-height: 150px;
  overflow-y: auto;
}
.scrollable-content::-webkit-scrollbar {
  width: 6px;
}
.boxbtn-fix{
  display: flex;
  justify-content: space-around;
  align-content: center;
  flex-wrap: wrap;
}
.boxbtn-fix-btn{
  display: inline-block;
}
</style>
