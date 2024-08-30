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
          <el-col :span="10">
            <el-dropdown  
              @command="(cmd,...args) => this.handleCommand(cmd, selectSkuTypes,'sku' )">
              <span class="el-dropdown-link">
               {{ selectSkuLabel }}<i class="el-icon-arrow-down el-icon--right"></i>
              </span>
              <el-dropdown-menu slot="dropdown">
                <el-dropdown-item 
                  v-for="item in selectSkuTypes" 
                  :key="item.command" 
                  :command="item.command">
                  {{ item.label }}
                </el-dropdown-item>
              </el-dropdown-menu>
            </el-dropdown>
          </el-col>
          <el-col :span="14">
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
          <el-col :span="10">
            <el-dropdown @command="(cmd,...args) => this.handleCommand(cmd, selectNumTypes,'num' )">
              <span class="el-dropdown-link">
               {{ selectNumLabel }}<i class="el-icon-arrow-down el-icon--right"></i>
              </span>
              <el-dropdown-menu slot="dropdown">
                <el-dropdown-item 
                  v-for="item in selectNumTypes" 
                  :key="item.command" 
                  :command="item.command">
                  {{ item.label }}
                </el-dropdown-item>
              </el-dropdown-menu>
            </el-dropdown>
          </el-col>
          <el-col :span="14">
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
      <el-form-item label-width="120px" label="是否首次出单" prop="isFirstAppear">
        <el-select v-model="queryParams.isFirstAppear" placeholder="请选择" clearable size="small">
          <el-option label="是" value="1"></el-option>
          <el-option label="否" value="0"></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="运费模板" prop="shipTplId">
        <el-select v-model="queryParams.shipTplId" placeholder="请选择运费模板" clearable multiple filterable size="small" >
          <el-option
            v-for="item in shipTemplateOptions"
            :key="item.id"
            :label="item.shipTplId"
            :value="item.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>
  </div>
</template>

<script>

import { listMerchantApi, listStoreApi } from "@/api/pub/pubApi";

export default {
    data () {
      return {
        queryParams:{
          cusId: '',
          skuType: '1', // 1:库存sku 2.平台sku
          storeId: '',
          orderNoType: '', // 1:订单号，2物流单号，3 平台单号
          isFirstAppear: '',
          shipTplId: '',
          shippingMethod: '',
          timeType: '', // 时间类型 1审核时间 2 付款时间
          billAbnormal: '',
          hasGoods: '',
          sku: '', // sku值
          occurdateTime: '',
          number: '', // 单号
        },
        merchantOptions: [],
        storeOptions: [],
        shipTemplateOptions: [], // 运费模板
        selectSkuTypes:[
          { label: '库存SKU', command: '1'},
          { label: '平台SKU', command: '2' }
        ],
        selectNumTypes:[
          { label: '订单号', command: '1'},
          { label: '物流单号', command: '2'},
          { label: '平台单号', command: '3'},
        ],
        selectSkuLabel: '库存SKU',
        selectNumLabel: '订单号',
      }
    },
    methods: {
      getList(){

      },
      handleQuery() {
        this.queryParams.current = 1
        this.getList()
      },
      resetQuery() {
        this.resetForm("queryForm")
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
      },
      handleCommand(command,p1,p2){
        const selectedItem = p1.find(item => item.command === command)
        if (selectedItem) {
          if(p2 == 'sku') {
            this.selectSkuLabel = selectedItem.label
            this.queryParams.skuType = command
          }
          if(p2 == 'num'){
            this.selectNumLabel = selectedItem.label
            this.queryParams.orderNoType = command
          }
        }
        console.log(this.queryParams)
      }
    },
    mounted () {
    },
    created () {
      this.getMerchantOptions()
      this.getStoreOptions()
    },
}
</script>

<style lang="scss" scoped>
.el-dropdown-link{
  cursor: pointer;
  font-size: 14px;
  color: #606266;
  font-weight: 700;
  width: 131px;
  display: inline-block;
  text-align: right;
}
</style>
