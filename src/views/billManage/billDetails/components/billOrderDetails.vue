<template>
  <div style="margin-top: 6px;">
    <el-form :model="queryParams" ref="queryForm" :inline="true" label-width="80px">
      <el-form-item label="客户" prop="cusId">
        <el-select v-model="queryParams.cusId" placeholder="请选择客户" clearable multiple filterable size="small" >
          <el-option
            v-for="item in merchantOptions"
            :key="item.id"
            :label="item.merchantCode"
            :value="item.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item >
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
      </el-form-item>
      <el-form-item label="店铺" prop="storeId">
        <el-select v-model="queryParams.storeId" placeholder="请选择店铺" clearable size="small" filterable multiple>
          <el-option
            v-for="item in storeOptions"
            :key="item.id"
            :label="item.codeName"
            :value="item.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item >
        <el-row>
          <el-col :span="8">
            <el-dropdown @command="(cmd,...args) => this.handleCommand(cmd,'orderNoType' )">
              <span class="el-dropdown-link">
               {{labelObj.orderNoType }}<i class="el-icon-arrow-down el-icon--right"></i>
              </span>
              <el-dropdown-menu slot="dropdown">
                <el-dropdown-item 
                  v-for="item in selectNumTypes" 
                  :key="item.command" 
                  :command="item">
                  {{ item.label }}
                </el-dropdown-item>
              </el-dropdown-menu>
            </el-dropdown>
          </el-col>
          <el-col :span="16">
            <el-input
              v-model.trim="queryParams.number"
              placeholder="请输入对应SKU"
              clearable
              size="small"
              @keyup.enter.native="handleQuery"
            />
          </el-col>
        </el-row>
      </el-form-item>
      <el-form-item label-width="120px" label="是否首次出单" prop="isFirstAppear">
        <el-select v-model="queryParams.isFirstAppear" placeholder="请选择" clearable size="small">
          <el-option label="是" value="1"></el-option>
          <el-option label="否" value="0"></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="运费模板" prop="shipTplId">
        <el-select v-model="queryParams.shipTplId" placeholder="请选择运费模板" clearable multiple filterable size="small" >
          <el-option
            v-for="item in shipTplOptions"
            :key="item.id"
            :label="item.name"
            :value="item.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="发货方式" prop="shippingMethod">
        <el-select v-model="queryParams.shippingMethod" placeholder="请选择发货方式" clearable multiple filterable size="small" >
          <el-option
            v-for="item in shipMethodOptions"
            :key="item.id"
            :label="item.smNameCn"
            :value="item.smCode"
          />
        </el-select>
      </el-form-item>
      <el-form-item >
        <el-row>
          <el-col :span="8">
            <el-dropdown @command="(cmd,...args) => this.handleCommand(cmd,'timeType' )">
              <span class="el-dropdown-link">
               {{labelObj.timeType }}<i class="el-icon-arrow-down el-icon--right"></i>
              </span>
              <el-dropdown-menu slot="dropdown">
                <el-dropdown-item 
                  v-for="item in selectTimeTypes" 
                  :key="item.command" 
                  :command="item">
                  {{ item.label }}
                </el-dropdown-item>
              </el-dropdown-menu>
            </el-dropdown>
          </el-col>
          <el-col :span="16">
            <el-date-picker
              v-model="dateRange"
              size="small"
              style="width: 230px"
              value-format="yyyy-MM-dd"
              type="daterange"
              range-separator="-"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
            ></el-date-picker>
          </el-col>
        </el-row>
      </el-form-item>
      <el-form-item label-width="120px" label="结算情况" prop="billAbnormal">
        <el-select v-model="queryParams.billAbnormal" placeholder="请选择结算情况" clearable size="small">
          <el-option label="结算成功" value="1"></el-option>
          <el-option label="结算失败" value="0"></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label-width="120px" label="是否有货" prop="hasGoods">
        <el-select v-model="queryParams.hasGoods" placeholder="请选择" clearable size="small">
          <el-option label="是" value="1"></el-option>
          <el-option label="否" value="0"></el-option>
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>
    <!--  功能按钮区 -->
    <div style="margin: 10px 0 30px 0;">
      <el-button type="primary" plain  size="mini" @click="generateBill">生成账单</el-button>
      <el-button type="primary" plain  size="mini">手动重算账单</el-button>
      <el-button type="primary" plain  size="mini">手动同步订单</el-button>
      <el-button type="primary" plain  size="mini">标记无效</el-button>
      <el-button type="primary" plain  size="mini">导出</el-button>
    </div>
    <!-- 列表切换 -->
    <el-tabs v-model="activeName" @tab-click="handleClick">
      <el-tab-pane label="全部" name=""></el-tab-pane>
      <el-tab-pane label="已结算" name="1"></el-tab-pane>
      <el-tab-pane label="已完结" name="2"> </el-tab-pane>
      <el-tab-pane label="无效" name="3"></el-tab-pane>
    </el-tabs>
    <!-- 列表 -->
    <el-table 
      v-loading="loading" 
      :data="tableData" 
      ref="mainTableRef"
      @selection-change="handleSelectionChange"
      >
      <el-table-column type="selection"  fixed="left" width="55"></el-table-column>
      <el-table-column label="客户"  align="center" prop="cusCode" width="120" :show-overflow-tooltip="true"/>
      <el-table-column label="订单|平台单号"  align="center" width="200" :show-overflow-tooltip="true">
        <template slot-scope="scope">
          <span>{{scope.row.orderNo}}</span><br/>
          <span>{{scope.row.outerOrderNo}}</span>
        </template>
      </el-table-column>
      <el-table-column label="店铺|别名"  align="center" width="200" :show-overflow-tooltip="true">
        <template slot-scope="scope">
          <span>{{scope.row.storeName}}</span><br/>
          <span>{{scope.row.storeCodeName}}</span>
        </template>
      </el-table-column>
      <el-table-column label="类型"  align="center" prop="type" width="100" :show-overflow-tooltip="true"/>
      <el-table-column label="库存SKU"  align="center" width="200" :show-overflow-tooltip="true">
        <template slot-scope="scope">
          <span>{{scope.row.stockSkutotal}}</span><br/>
          <p v-for="item in scope.row.stockSkuItems">
            <span>{{item}}</span><br/>
          </p>
          <div v-if="scope.row.isFirstAppear" class="first_order_badge">首次出单</div>
        </template>
      </el-table-column>
      <el-table-column label="平台SKU"  align="center" width="200" :show-overflow-tooltip="true">
        <template slot-scope="scope">
          <span>{{scope.row.plateSkuTotal}}</span><br/>
          <p v-for="item in scope.row.plateSkuItems">
            <span>{{item}}</span><br/>
          </p>
        </template>
      </el-table-column>
      <el-table-column label="国家"  align="center" width="200" :show-overflow-tooltip="true">
        <template slot-scope="scope">
          <span>{{scope.row.countryCode}}</span><br/>
          <span>{{scope.row.countryEn}}</span>
        </template>
      </el-table-column>
      <el-table-column label="订单重量(kg)"  align="center"  width="120">
        <template slot-scope="scope">
          <el-input style="width: 80px;" size="mini" v-if="scope.row.isEditing" v-model="scope.row.weight"></el-input>
          <span v-else>{{scope.row.weight}}</span>
        </template>
      </el-table-column>
      <el-table-column label="最终重量(kg)"  align="center"  width="120" >
        <template slot-scope="scope">
          <el-input style="width: 80px;" size="mini" v-if="scope.row.isEditing" v-model="scope.row.weightFinal"></el-input>
          <span v-else>{{scope.row.weightFinal}}</span>
        </template>
      </el-table-column>
      <el-table-column label="发货方式"  align="center" width="220" :show-overflow-tooltip="true">
        <template slot-scope="scope">
          <!-- <el-select 
            size="mini"
            v-if="scope.row.isEditing" 
            v-model="scope.row.shippingMethod" 
            placeholder="请选择渠道"
            @change="changeShippingMethod">
            <el-option
              v-for="item in shippingMethodList"
              :key="item.id"
              :label="item.name"
              :value="item.id">
            </el-option>
          </el-select> -->
          <span>{{getShippingMethodName}}</span>
        </template>
      </el-table-column>
      <el-table-column label="物流单号"  align="center" prop="trackNo" width="180" :show-overflow-tooltip="true"/>
      <el-table-column label="运费模板"  align="center" width="220">
        <template slot-scope="scope">
          <el-select 
          size="mini" 
          v-if="scope.row.isEditing" 
          v-model="scope.row.shipTplId" 
          placeholder="请选择运费模板"
          @change="changeShippingTpl">
            <el-option
              v-for="item in shipTplList"
              :key="item.id"
              :label="formatLabel(item)"
              :value="item.id">
            </el-option>
          </el-select>
          <span v-else>{{scope.row.shipTpl}}</span>
        </template>
      </el-table-column>
      <el-table-column label="订单申报金额"  align="center" width="180">
        <template slot-scope="scope">
          <div style="display: flex;align-items: center;justify-content: center;">
            <el-input
            v-if="scope.row.isEditing" 
            v-model="scope.row.declaredPrice" 
            style="width: 80px;"
            size="mini"
            @input="updateTax(scope.row)"></el-input>
            <span v-else>{{scope.row.declaredPrice}}</span>
            <span>USD</span>
          </div>
        </template>
      </el-table-column>
      <el-table-column label="付款时间"  align="center" prop="paidAt" width="120" :show-overflow-tooltip="true"/>
      <el-table-column label="审核时间"  align="center" prop="reviewAt" width="120" :show-overflow-tooltip="true"/>
      <el-table-column label="币种"  align="center" prop="currency" width="120" :show-overflow-tooltip="true"/>
      <el-table-column label="产品费"  align="center" width="120">
        <template slot-scope="scope">
          <el-input style="width: 80px;" v-if="scope.row.isEditing" size="mini" v-model.number="scope.row.productCost"></el-input>
          <span v-else>{{scope.row.productCost}}</span>
        </template>
      </el-table-column>
      <el-table-column label="打包费"  align="center" width="120">
        <template slot-scope="scope">
          <el-input style="width: 80px;" v-if="scope.row.isEditing" size="mini" v-model.number="scope.row.packingCost"></el-input>
          <span v-else>{{scope.row.packingCost}}</span>
        </template>
      </el-table-column>
      <el-table-column label="定制费"  align="center" width="120">
        <template slot-scope="scope">
          <el-input style="width: 80px;" v-if="scope.row.isEditing" size="mini" v-model.number="scope.row.customizedCost"></el-input>
          <span v-else>{{scope.row.customizedCost}}</span>
        </template>
      </el-table-column>
      <el-table-column label="税费"  align="center" width="220">
        <template slot-scope="scope">
          <el-input 
          v-if="scope.row.isEditing" 
          size="mini" 
          style="width: 80px;"
          v-model="scope.row.tax" @input="updateTaxRate(scope.row)" @blur="updateTaxRate(scope.row)"></el-input>
          <span v-else>{{scope.row.tax}}</span>
          <p>税率：
            <el-input v-if="scope.row.isEditing" 
            size="mini" 
            style="width: 80px;"
            v-model="scope.row.taxProfit" @input="updateTax(scope.row)" @blur="updateTax(scope.row)"></el-input>
            <span v-else>{{scope.row.taxProfit}}</span>
            <span>%</span>
          </p>
          <p>汇率：
            <el-input 
            v-if="scope.row.isEditing" 
            size="mini" 
            style="width: 80px;"
            v-model="scope.row.taxExchangeRate" @input="updateTax(scope.row)" @blur="updateTax(scope.row)"></el-input>
            <span v-else>{{scope.row.taxExchangeRage}}</span>
          </p>
        </template>
      </el-table-column>
      <el-table-column label="运费"  align="center" width="220">
        <template slot-scope="scope">
          <el-input 
          v-if="scope.row.isEditing" 
          size="mini" 
          style="width: 80px;"
          v-model="scope.row.shippingCost"
          @input="updateShippingCostProfitRate(scope.row)"></el-input>
          <p v-else>{{scope.row.shippingCost}}</p>
          <p>{{scope.row.shippingCostCalc}} * (1 + {{scope.row.shippingCostProfitRate}} %) * {{scope.row.shippingExchangeRate}}</p>
          <p>
            利润率：
            <el-input
            v-if="scope.row.isEditing" 
            size="mini" 
            style="width: 80px;text-align: center!important;" 
            v-model="scope.row.shippingCostProfitRate"
            @input="updateShippingCost(scope.row)" @blur="updateShippingCost(scope.row)"
            ></el-input>
            <span v-else>{{scope.row.shippingCostProfitRate}}</span>
            <span>%</span>
          </p>
          <p >
            汇率：
            <el-input
            v-if="scope.row.isEditing"
            size="mini" 
            style="width: 80px;" 
            v-model="scope.row.shippingExchangeRate"
            @input="updateShippingCost(scope.row)" @blur="updateShippingCost(scope.row)"></el-input>
            <span v-else>{{scope.row.shippingExchangeRate}}</span>
          </p>
        </template>
      </el-table-column>
      <el-table-column label="总费用"  align="center" prop="totalCost">
        <template slot-scope="scope">
          {{totalCost[scope.$index]}}
        </template>
      </el-table-column>
      <el-table-column label="采购利润|利润率"  align="center" width="220"  :show-overflow-tooltip="true">
        <template slot-scope="scope">
          <p>{{scope.row.purchaseProfit}}</p>
          <p>{{scope.row.purchaseProfitRate}}</p>
        </template>
      </el-table-column>
      <el-table-column label="运费利润|利润率"  align="center" width="220"  :show-overflow-tooltip="true">
        <template slot-scope="scope">
          <p>{{scope.row.shippingCostRate}}</p>
          <p>{{scope.row.shippingCostProfitRateResult}}</p>
        </template>
      </el-table-column>
      <el-table-column label="状态"  align="center" prop="status"/>
      <el-table-column label="是否缺货"  align="center" prop="hasGoods" width="120"/>
      <el-table-column label="异常信息"  align="center" prop="abnormalNote" width="180"  :show-overflow-tooltip="true"/>
      <el-table-column label="账单批次号"  align="center" prop="billGroupNo" width="180"  :show-overflow-tooltip="true"/>
      <el-table-column label="对账财务"  align="center" prop="billBy"/>
      <el-table-column label="账单生成时间"  align="center" prop="billAt" width="180"/>
      <el-table-column fixed="right" label="操作" align="center" width="220" class-name="small-padding fixed-width">
        <template slot-scope="scope">
          <el-button v-show="!scope.row.isAbandon" size="mini" type="text" @click="edit(scope.row)">{{scope.row.isEditing ? '保存' : '编辑'}}</el-button>
          <el-button v-show="!scope.row.isAbandon" size="mini" type="text">生成一口价模板</el-button>
          <el-button v-show="!scope.row.isAbandon" size="mini" type="text" @click="markInvalidHandle(scope.row)">标记无效</el-button>
          <el-button v-show="scope.row.isAbandon" size="mini" type="text" @click="activateSettlementHandle(scope.row)">激活结算</el-button>
        </template> 
      </el-table-column>
    </el-table>
    <!-- 分页 -->
    <pagination
      v-show="total>0"
      :total="total"
      :page.sync="queryParams.current"
      :limit.sync="queryParams.size"
      @pagination="getList"
    />
  </div>
</template>

<script>

import { billOrderApi } from '@/api/billManage/billDetails'
import { listMerchantApi, listStoreApi,listShipTplApi,listShippingMethodApi } from "@/api/pub/pubApi";

export default {
    data () {
      return {
        loading: false, // 加载
        total: 1,
        queryParams:{
          current: 1,
          size: 10,
          cusId: '',
          skuType: '1', // 1:库存sku 2.平台sku
          storeId: '',
          orderNoType: '1', // 1:订单号，2物流单号，3 平台单号
          isFirstAppear: '',
          shipTplId: '',
          shippingMethod: '',
          timeType: '1', // 时间类型 1审核时间 2 付款时间
          billAbnormal: '',
          hasGoods: '',
          sku: '', // sku值
          occurdateTime: '',
          number: '', // 单号
        },
        merchantOptions: [],
        storeOptions: [],
        shipTplOptions: [], // 运费模板
        shipMethodOptions:[
          {
              "smCode": "渠道代码",
              "smNameCn": "渠道名称"
          }
        ], // 发货方式
        tableData:[
          {cusCode: 'tom',
            weight: 200,
            trackNo: 12334,
            shippingMethod: 'G6666',
            declaredPrice:999,
            tax: 4,
            taxProfit: 8,
            taxExchangeRage: 9,
            shippingCostCalc: 10,
            shippingCostProfitRate: 12,
            shippingExchangeRate:0.98,
            shippingCost: 9,
            totalCost: 0,
            productCost: 0,
            packingCost: 0,
            customizedCost: 0,
            status: 3,
            isFirstAppear: true,
            isAbandon:false,
            shipTpl: 1
          },
          {cusCode: 'tom33',
            weight: 700,
            trackNo: 12334,
            shippingMethod: 'G6886',
            declaredPrice:999,
            tax: 4,
            taxProfit: 8,
            taxExchangeRage: 9,
            shippingCostCalc: 11,
            shippingCostProfitRate: 1,
            shippingExchangeRate:10,
            shippingCost: 9,
            totalCost: 0,
            status: 1,
            isFirstAppear: false,
            isAbandon:true,
            shipTpl: 2

          }
        ], // 列表数据
        shipTplList:[
          {id: 1,name: '云途12月服装专线',dtBegin:'2024-01-01 00:00:00',dtEnd:'2025-01-01 00:00:00',shippingMethod:'YUNWAYV2-THPHR'},
          {id: 2,name: '云途10月服装专线',dtBegin:'2024-01-01 00:00:00',dtEnd:null,shippingMethod:'YUjjjj-THPHR'},
          {id: 3,name: '云途1月服装专线',dtBegin:null,dtEnd:null,shippingMethod:'YUNnnnn-THPHR'},
        ],
        shipTplList1:[
          {id: 1,name: '云途12月服装专线-(2024-01-01 00:00:00-2025-01-01 00:00:00)-YUNWAYV2-THPHR'},
          {id: 2,name: '云途16月服装专线-(2024-01-01 00:00:00-2025-01-01 00:00:00)-YUNWhhhh_THPHR'},
          {id: 3,name: '云途13月服装专线-(2024-01-01 00:00:00-2025-01-01 00:00:00)-YUNWAggg2_THPHR'},
        ], // 渠道列表
        selectSkuTypes:[
          { label: '库存SKU', command: '1'},
          { label: '平台SKU', command: '2' }
        ],
        selectNumTypes:[
          { label: '订单号', command: '1'},
          { label: '物流单号', command: '2'},
          { label: '平台单号', command: '3'},
        ],
        selectTimeTypes:[
          { label: '审核时间', command: '1'},
          { label: '付款时间', command: '2'},
        ],
        labelObj:{
          skuType: '库存SKU',
          orderNoType: '订单号',
          timeType: '审核时间',
        },
        dateRange:[], // 审核、付款时间数据
        activeName:'', // tab切换
        multipleSelection:[],
      }
    },
    methods: {
      getList(){
        this.updateDateRange('occurdateTimeStart','occurdateTimeEnd')
        this.convertArraysToStrings(this.queryParams)
        for (const key in this.queryParams) {
        if (this.queryParams[key] == '') {
            delete this.queryParams[key]
          }
        }
        console.log(this.queryParams)
        // billOrderApi().then(res => {
        //   console.log(res)
        //   this.tableData = res.data.records.map(obj =>({...obj, isEditing:false}))
        // })
        this.tableData = this.tableData.map(obj =>({...obj, isEditing:false}))
      },
      handleQuery() {
        this.queryParams.current = 1
        this.getList()
      },
      resetQuery() {
        this.resetForm("queryForm")
        this.dateRange = []
        this.queryParams.occurdateTimeStart = ''
        this.queryParams.occurdateTimeEnd = ''
        this.handleQuery()
      },
      // 获取商户列表
      getMerchantOptions(){
        listMerchantApi().then(res => {
          this.merchantOptions = res.data
        })
      },
      // 获取店铺列表
      getStoreOptions(){
        listStoreApi().then(res => {
          this.storeOptions = res.data
        })
      },
      // 获取运费模板列表
      getShipTplOptions(){
        listShipTplApi().then(res => {
          this.shipTplOptions = res.data
        })
      },
      // 获取渠道列表
      getShipMethodOptions(){
        listShippingMethodApi().then(res => {
          this.shipMethodOptions = res.data
        })
      },
      handleClick(tab){
        this.queryParams.status = tab._props.name
        this.handleQuery()
      },
      handleCommand(command,p1){
        this.labelObj[p1] = command.label
        this.queryParams[p1] = command.command
      },
      handleSelectionChange(data){
        console.log(data, '多选')
        this.multipleSelection = data
      },
      // 生成账单
      generateBill(){
        this.updateDateRange('occurdateTimeStart','occurdateTimeEnd')
        this.convertArraysToStrings(this.queryParams)
        for (const key in this.queryParams) {
        if (this.queryParams[key] == '') {
            delete this.queryParams[key]
          }
        }
        const excludeFields = ['current', 'size', 'skuType', 'orderNoType', 'timeType']
        const result = this.checkRequiredFields(this.queryParams, excludeFields)
        if(this.multipleSelection.length == 0){
          if(result){
            console.log('传this.queryParams掉接口')
          }else{
            this.$message.warning('请选择要生成账单的订单')
          }
        } else {
          console.log('传selsection掉接口')
        }
      },
      // 列表数据编辑  true save    false edit
      edit(row){
        // console.log(row.isEditing)
        if(row.isEditing){
          console.log('掉借口保存',row)
          this.$set(row,'isEditing',false)
        }else{
          this.$set(row,'isEditing',true)
        }
      },
      // 标记无效
      markInvalidHandle(data){
        console.log(data,'标记无效')
        this.$confirm('是否确认将这些结算订单标记无效?', {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning"
        }) .then(function() {
          this.$message.success('订单标记无效成功！')
        })
      },
      // 税费计算
      updateTax(row) {
        if (!row.declaredPrice || !row.taxProfit || !row.taxExchangeRate) return
        row.tax = parseFloat(row.declaredPrice * row.taxProfit * row.taxExchangeRate*0.01).toFixed(2)
      },
      updateTaxRate(row) {
        if (!row.declaredPrice || !row.tax || !row.taxExchangeRate) return
        row.taxProfit = parseFloat(row.tax / (row.declaredPrice * row.taxExchangeRate*0.01)).toFixed(2)
      },
      // 运费计算
      updateShippingCost(row) {
        if (!row.shippingCostCalc || !row.shippingExchangeRate) return
        row.shippingCost = parseFloat(row.shippingCostCalc * (1 + row.shippingCostProfitRate*0.01) * row.shippingExchangeRate).toFixed(2)
      },
      updateShippingCostProfitRate(row){
        if (!row.shippingCostCalc || !row.shippingCost || !row.shippingExchangeRate) return
        row.shippingCostProfitRate = (((parseFloat(row.shippingCost) / (row.shippingCostCalc * row.shippingExchangeRate)) - 1) * 100).toFixed(2)
      },
      // 运费模板切换
      changeShippingTpl(data){
        // console.log(data)
      },
      // getShipTplName(id){
      //   const item = this.shipTplList.find(item => item.id === id)
      //   return item ? item.name : ''
      // },
      getShippingMethodName(){

      },
      // 拼接运费模板
      formatLabel(item) {
        return `${item.name} - (${item.dtBegin} - ${item.dtEnd}) - ${item.shippingMethod}`
        // let label = item.name
        // if (item.dtBegin) {
        //   label += ` - (${item.dtBegin}`
        //   if (item.dtEnd) {
        //     label += ` - ${item.dtEnd}`
        //   }
        //   label += `)`
        // }
        // if (item.shippingMethod) {
        //   label += ` - ${item.shippingMethod}`
        // }
        // return label
      },
    },
    mounted () {

    },
    computed: {
      totalCost() {
        return this.tableData.map(row => {
          const total =  Number(row.productCost) + Number(row.packingCost)  + Number(row.customizedCost) + Number(row.tax) + Number(row.shippingCost)
          return parseFloat(total.toFixed(2))
        })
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
    created () {
      this.getMerchantOptions()
      this.getStoreOptions()
      this.getList()
      this.getShipTplOptions()
      // this.getShipMethodOptions()
    },
}
</script>

<style lang="scss" scoped>
.el-dropdown-link{
  cursor: pointer;
  font-size: 14px;
  color: #606266;
  font-weight: 700;
  width: 100px;
  display: inline-block;
  text-align: right;
}
.first_order_badge{
  position: absolute;
  top: 8%;
  right: 40px;
  transform: translateY(50%) rotate(45deg);
  background-color: orange;
  color: white;
  padding: 0 4px;
  font-size: 12px;
  border-radius: 2px;
}
</style>
