<template>
  <div style="margin-top: 6px;">
    <el-form :model="searchParams" ref="queryForm" :inline="true"  label-width="60px">
      <el-form-item label="客户">
        <el-select size="small" v-model="searchParams.cusIds"
                   class="inpsele-search-width"
                   collapse-tags filterable multiple clearable @change="search">
          <el-option :value="item.id" :label="item.cusCode" v-for="item in customerList" :key="item.id"></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="">
        <!-- <el-select size="small" v-model="searchParams.noType" clearable class="dt-type">
          <el-option :value="item.value" :label="item.label" v-for="item in costTypeOptions"
            :key="item.value"></el-option>
        </el-select> -->
        <el-row>
          <el-col :span="10">
            <el-dropdown @command="(cmd,...args) => this.handleCommand(cmd,'noType' )">
              <span class="el-dropdown-link">
               {{labelObj.noType }}<i class="el-icon-arrow-down el-icon--right"></i>
              </span>
              <el-dropdown-menu slot="dropdown">
                <el-dropdown-item
                  v-for="item in costTypeOptions"
                  :key="item.value"
                  :command="item">
                  {{ item.label }}
                </el-dropdown-item>
              </el-dropdown-menu>
            </el-dropdown>
          </el-col>
          <el-col :span="14">
            <el-input v-model.trim="searchParams.name" style="width: 180px;" placeholder="请输入" clearable size="small" @keyup.enter.native="search" />
          </el-col>
        </el-row>
      </el-form-item>
      <el-form-item label="类型">
        <el-select size="small" v-model="searchParams.otType" clearable @change="search">
          <el-option :value="item.value" :label="item.label" v-for="item in otTypeOptions"
            :key="item.value"></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="">
        <el-row>
          <el-col :span="6">
            <el-dropdown @command="(cmd,...args) => this.handleCommand(cmd,'otTimeType' )">
              <span class="el-dropdown-link">
               {{labelObj.otTimeType }}<i class="el-icon-arrow-down el-icon--right"></i>
              </span>
              <el-dropdown-menu slot="dropdown">
                <el-dropdown-item
                  v-for="item in dtTypeOptions"
                  :key="item.value"
                  :command="item">
                  {{ item.label }}
                </el-dropdown-item>
              </el-dropdown-menu>
            </el-dropdown>
          </el-col>
          <el-col :span="18">
            <el-date-picker type="daterange" align="right" range-separator="至" start-placeholder="开始日期"
              end-placeholder="结束日期" size="small" v-model="rangeDate" @change="dateRangeChange">
            </el-date-picker>
          </el-col>
        </el-row>
        <!-- <el-select size="small" v-model="searchParams.otTimeType" class="dt-type" clearable>
          <el-option v-for="item in dtTypeOptions" :label="item.label" :value="item.value"
            :key="item.value"></el-option>
        </el-select> -->
      </el-form-item>
      <el-form-item label="对账财务"  label-width="80px">
        <el-select size="small" v-model="searchParams.balanceIds" filterable
                   class="inpsele-search-width"
                   collapse-tags multiple clearable @change="search">
          <el-option v-for="item in allUserList" :key="item.userId" :label="item.nickName" :value="item.userId"/>
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="el-icon-search" size="mini" @click="search">搜索</el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="reset">重置</el-button>
      </el-form-item>
    </el-form>
    <!--  功能按钮区 -->
    <div style="margin: 0 0 10px 0;">
      <el-button type="primary" plain size="mini" @click="generateBill">生成账单</el-button>
      <el-button type="primary" plain size="mini" @click="generateBillNewData">获取最新账单数据</el-button>
      <el-button type="primary" plain size="mini" @click="markInvalidHandle">标记无效</el-button>
      <el-button type="primary" plain size="mini" @click="exportBill">导出</el-button>
    </div>
    <!-- 列表切换 -->
    <el-tabs v-model="activeName" @tab-click="handleClick">
      <el-tab-pane label="全部" name=""></el-tab-pane>
      <el-tab-pane label="已结算" name="1"></el-tab-pane>
      <el-tab-pane label="已完结" name="2"> </el-tab-pane>
      <el-tab-pane label="无效" name="3"></el-tab-pane>
    </el-tabs>
    <!-- 列表 -->
    <el-table v-loading="tableLoading" :data="tableData" ref="mainTableRef" :height="tableHeight"
      @selection-change="handleSelectionChange">
      <el-table-column type="selection" fixed="left" width="55"></el-table-column>
      <el-table-column label="客户" align="center" prop="cusName" width="120" :show-overflow-tooltip="true" />
      <el-table-column label="单据号" align="center" width="200" :show-overflow-tooltip="true">
        <template slot-scope="scope">
          <span>{{ scope.row.orderNo }}</span>
        </template>
      </el-table-column>
      <el-table-column label="创建人" align="center" prop="gmtCreateName" width="120" :show-overflow-tooltip="true" />
      <el-table-column label="类型" align="center" prop="otTypeCn" width="100" :show-overflow-tooltip="true" />
      <el-table-column label="费用名称" align="center" prop="otName" width="100" :show-overflow-tooltip="true" />
      <el-table-column label="币种" align="center" prop="otCurrency" width="100" :show-overflow-tooltip="true" />
      <el-table-column label="金额|汇率" align="center" prop="otName" width="100" :show-overflow-tooltip="true">
        <template slot-scope="{ row }">
          <div>{{ calc(row) }}</div>
          <div>
            <div v-if="row.isEditing">
              <el-input
              v-model.trim="row.rate"
              placeholder="请输入汇率"
              size="small"
              type="number"
              @change="clkRateChange(row)"
            />
            </div>
            <div v-else>{{ row.rate }}</div>
          </div>
          <el-popover
            placement="bottom"
            width="520"
            trigger="click"
          >
            <div style="max-height: 400px;overflow-y: scroll;">
              <table class="detail-table">
              <tr>
                <th width="200" v-if="row.otType!=2">sku编码</th>
                <th width="200" v-if="row.otType!=2">平台sku编码</th>
                <th width="200" v-if="row.otType==2">样品名称</th>
                <th width="100">数量</th>
                <th width="150">总金额</th>
              </tr>
              <tr v-for="(item, i) in row.detail" :key="i">
                <td v-if="row.otType!=2">{{ item.sku }}</td>
                <td v-if="row.otType!=2">{{ item.platSku }}</td>
                <td v-if="row.otType==2">{{ item.demoName }}</td>
                <td>{{ item.otNum }}</td>
                <td>
                  <div v-if="!row.isEditing">{{ item.otFee }}</div>
                  <div v-else>
                    <el-input
                      v-model.trim="item.otFee"
                      placeholder="请输入金额"
                      size="small"
                      type="number"
                      @change="clkChange(row)"
                    />
                  </div>
                </td>
              </tr>
            </table>
            </div>
            <el-button v-if="row.otTypeCn != 'No Billing'" slot="reference" type="text" size="mini"
              >查看明细</el-button
            >
          </el-popover>
        </template>
      </el-table-column>
      <el-table-column label="创建时间" align="center" prop="gmtCreate" width="160" :show-overflow-tooltip="true" />
      <!-- <el-table-column label="利润|利润率" align="center" prop="rate" width="200" :show-overflow-tooltip="true">
        <template slot-scope="scope">
          <span v-if="scope.row.otType == 0">{{ scope.row.orderProfit }} | {{  scope.row.orderProfitPercent }}</span>
          <span v-else>-</span>
        </template>
      </el-table-column> -->

      <el-table-column label="状态" align="center" prop="otStatusCn" width="180" :show-overflow-tooltip="true" />
      <el-table-column label="账单批次号" align="center" prop="batchNo" width="220" :show-overflow-tooltip="true" />
      <el-table-column label="对账财务" align="center" prop="gmtBalanceName" />
      <el-table-column label="账单生成时间" align="center" prop="gmtBalance" width="180" />
      <el-table-column fixed="right" label="操作" align="center" width="220" class-name="small-padding fixed-width">
        <template slot-scope="scope">
          <el-button v-show="(scope.row.batchNo == null || scope.row.batchNo == '') && scope.row.isEditing " size="mini" type="text"
          @click="edit(scope.row)">保存</el-button>
          <!-- <el-button v-show="(scope.row.batchNo == null || scope.row.batchNo == '') && scope.row.isEditing " size="mini" type="text"
          @click="cancel(scope.row)">取消</el-button> -->
          <el-button v-show="(scope.row.batchNo == null || scope.row.batchNo == '') && !scope.row.isEditing " size="mini" type="text"
          @click="edit(scope.row)">编辑</el-button>
          <el-button v-show="scope.row.otStatus == 1 && (scope.row.batchNo == null || scope.row.batchNo=='')" size="mini" type="text"
            @click="markInvalidHandle(scope.row.id)">标记无效</el-button>
          <el-button v-show="scope.row.otStatus == 3" size="mini" type="text"
            @click="activateSettlementHandle(scope.row.id)">激活结算</el-button>
        </template>
      </el-table-column>
    </el-table>
    <!-- 分页 -->
    <pagination v-if="paginationData.total > 0" :total="paginationData.total" :page.sync="paginationData.page"
      :limit.sync="paginationData.size" @pagination="paginationChange" />
  </div>
</template>

<script>

import { listUser } from "@/api/system/user";
import { getCustomerList } from "@/api/system/customer";
import { systemBalanceOtherPage, systemBalanceOtherCreateBill, cancelOrderGxApi, activeBillApi, changeBillPriceApi, generalNewBillDataGxApi, exportDataApi } from "@/api/billManage/billBalanceOther";
import { row } from "mathjs";
import dayjs from "dayjs";

export default {
  components: {
  },
  data() {
    return {
      tableHeight: 100,
      allUserList: [],
      paginationData: {
        page: 1,
        size: 20,
        total: 0
      },
      tableLoading: false, // 加载
      searchParams: {
        cusIds: [],
        noType: '0',
        otType: '',
        name: "",
        otTimeType: '0',
        dtEnd: "",
        dtBegin: "",
        balanceIds: []
      },
      labelObj:{
          // skuType: '仓库SKU',
          noType: '单据号',
          otTimeType: '创建时间',
        },
      editRow: {},
      cloneQueryParams: {},
      tableData: [], // 列表数据
      costTypeOptions: [
        {
          label: "单据号",
          value: 0
        },
        {
          label: "账单批次号",
          value: 1
        },
        {
          label: "费用名称",
          value: 2
        }
      ],
      otTypeOptions: [
        {
          label: "Purchase",
          value: 0
        },
        {
          label: "Suspend",
          value: 1
        },
        {
          label: "No Billing",
          value: 2
        }
      ],
      rangeDate: [],
      dtTypeOptions: [
        {
          label: "创建时间",
          value: 0
        },
        {
          label: "账单生成时间",
          value: 2
        }
      ],
      dateRange: [], // 审核、付款时间数据
      activeName: '', // tab切换
      customerList: [],
      multipleSelection: [],
      syncOrdersDialogData: {
        show: false
      },
      createBillDialogData: {
        show: false,
        billAns: {}
      },
    }
  },
  methods: {
    checkValidAction() {
      // 1. 检查勾选
      const hasSelection = (this.multipleSelection && this.multipleSelection.length > 0);
      // 2. 检查检索条件（排除分页相关）
      const excludeKeys = ['current', 'size', 'page', 'limit', 'noType', 'otTimeType'];
      const params = this.searchParams;
      let hasQuery = false;
      for (let key in params) {
        if (excludeKeys.includes(key)) continue;
        const val = params[key];
        if (Array.isArray(val) && val.length > 0) {
          hasQuery = true; break;
        }
        if (typeof val === 'string' && val.trim() !== '') {
          hasQuery = true; break;
        }
        if (val !== null && val !== undefined && val !== '' && !Array.isArray(val)) {
          hasQuery = true; break;
        }
      }
      // 优先用检索条件
      // if (hasQuery) return { valid: true, useSelection: false };
      // if (hasSelection) return { valid: true, useSelection: true };
      return {  valid: hasQuery?true:false, useSelection: hasSelection?true:false };
    },

    handleCommand(command,p1){
        this.labelObj[p1] = command.label
        this.searchParams[p1] = command.value
      },
    clkRateChange(row){
      row.isRateEdit = true
    },
    clkChange(row){
      row.isRateEdit = false
      this.calc(row)
    },
    calc(row){
      // debugger;
      if (row.isRateEdit == true) {
        var t = (row.otFeeOriginal * row.rate).toFixed(2)
        row.changePrice = t
        return t;
      }

      if (row.isRateEdit == false) {
        if(row.detail!=null && row.detail.length>0){
          var sum = 0;
          row.detail.forEach(element => {
            sum += parseFloat(element.otFee)
          });
          row.changePrice = sum;
          return sum.toFixed(2);
        }else{
          var t = (row.otFeeOriginal * row.rate).toFixed(2)
          row.changePrice = t
          return t;
        }
      }
      return row.changePrice;
    },
    handleClick(tab) {
      this.searchParams.otStatus = tab._props.name
      this.search()
    },
    changeDetailFee(row, item){
      if(parseFloat(item.otFee)<0 || parseFloat(item.otFee) > 100000000){
        this.$message.error('请输入正确的金额')
        return;
      }
      var sum = 0;
      row.detail.forEach(element => {
        sum += parseFloat(element.otFee)
      });
      row.otFee = sum;
    },
    getCustomerList() {
      getCustomerList().then(res => {
        this.customerList = res.data;
      });
    },
    getAllUserList() {
      listUser().then(response => {
          this.allUserList = response.rows;
        }
      );
    },
    handleSelectionChange(data) {
      this.multipleSelection = data;
    },
    edit(row){
        if(row.isEditing){
          if(row.rate == '' || parseFloat(row.rate)<0){
            this.$message.error('请输入正确的利润率')
            return
          }
          var dt = {id: row.id, rate: row.rate, price: row.changePrice, detail: row.detail}
          changeBillPriceApi(dt).then(res => {
            this.$message.success('更新成功')
            this.$set(row,'isEditing',false)
            this.search()
          })
        }else{
          this.editRow = row;
          this.$set(row,'isEditing',true)
        }
      },
      cancel(row){
        this.$set(row,'isEditing',false)
      },
    generateBill() {
      const { page, size } = this.paginationData;
      const data = {
        ...this.searchParams,
        current: page,
        size
      };
      // const check = this.checkValidAction();
      // if (!check.valid) {
      //   this.$message.warning('请先填写检索条件或勾选数据');
      //   return;
      // }
      // let str = '';
      // let ids = [];
      // if (check.useSelection) {
      //   str = '当前将按照所选订单生成账单，是否确认？';
      //   ids = this.multipleSelection.map(item => item.id);
      //   data.ids = ids;
      // } else {
      //   str = '当前将按照搜索条件生成账单，是否确认？';
      // }
       

      console.log(data,'看看吧');
      for (const key in data) {
        if (data[key] == "") {
          delete data[key];
        }
      }
      console.log(data,'再看看呢');
      const excludeFields = ["current", "size", "noType", "otTimeType"];
      const result = this.checkRequiredFields(data, excludeFields);
      if (this.multipleSelection.length == 0 && !result) {
        this.$message.warning("请选择要生成账单的订单");
      } else {
        var that = this
        this.$confirm('请确认要生成账单吗？', {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning"
        }).then(function () {
          that.tableLoading = true;
          systemBalanceOtherCreateBill(data).then(resp => {
            that.$message({
              type: "success",
              message: resp.msg
            });
            that.search();
          }).finally(()=>{
            that.tableLoading = false;
          })
        });
      };
    },
    generateBillNewData() {
      const check = this.checkValidAction();
      if (!check.valid) {
        this.$message.warning('请先填写检索条件或勾选数据');
        return;
      }
      let str = '';
      const data = { ...this.searchParams };
      let ids = [];
      if (check.useSelection) {
        str = '当前将按照所选订单获取最新账单数据，是否确认？';
         ids = this.multipleSelection.map(item => item.id);
        data.ids = ids;
      } else {
        str = '当前将按照搜索条件获取最新账单数据，是否确认？';
      }

      var that = this
      this.$confirm(str, {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      }).then(function () {
        that.tableLoading = true;
        generalNewBillDataGxApi(data).then(resp => {
          that.$message({
            type: "success",
            message: resp.msg
          });
          that.search();
        }).finally(()=>{
          this.tableLoading = false;
        })
      });
    },
    dateRangeChange(res) {
      if (!res) {
        this.searchParams.dtEnd = "";
        this.searchParams.dtBegin = "";
        this.search();
        return;
      }
      const [startDate, endDate] = res;

      this.searchParams.dtBegin = dayjs(startDate).format("YYYY-MM-DD");
      this.searchParams.dtEnd = dayjs(endDate).format("YYYY-MM-DD");
      this.search();
    },

    filterSearchParams(searchParams) {
      let result = {};
      Object.keys(searchParams).forEach(key => {
        let value = searchParams[key];
        // 过滤值为空或null的参数
        if (!(value === "" || value === null || value === undefined)) {
          if(Array.isArray(value)){
            if(value.length>0){
              result[key] = value;
            }
          }else{
            result[key] = value;
          }
        }
      });
      return result;
    },
    search() {
      const { page, size } = this.paginationData;
      const data = {
        ...this.searchParams,
        current: page,
        size
      };
      if (this.costStatus !== "-1") {
        data.costStatus = this.costStatus;
      }
      var dt = this.filterSearchParams(data)
      this.tableLoading = true;
      systemBalanceOtherPage(dt)
        .then(res => {
          this.tableData = res.data.records.map(v => {
            return {
              ...v,
              isEditing: false,
              isRateEdit: '',
              changePrice: v.otFee,
            };
          });
          this.paginationData.total = res.data.total * 1;
          this.resetPageHeight();
        })
        .finally(() => {
          this.tableLoading = false;
        });
    },
    paginationChange() {
      this.search();
    },
    reset() {
      this.resetForm("queryForm");
      this.rangeDate = [];
      this.searchParams.dtBegin = '';
      this.searchParams.dtEnd = '';
      this.searchParams = this._.cloneDeep(this.cloneQueryParams);
      this.paginationData.page = 1;
      this.search();
      this.resetPageHeight();
    },
    exportBill() {
      const data = {
        ...this.searchParams
      };
      const check = this.checkValidAction();
      if (!check.valid && !check.useSelection) {
        this.$message.warning('请先填写检索条件或勾选数据');
        return;
      }
      let str = '';
      let ids = [];
      if (check.useSelection) {
        str = '当前将按照所选订单导出数据，是否确认？';
        ids = this.multipleSelection.map(item => item.id);
        data.ids = ids;
      } else {
        str = '当前将按照搜索条件导出数据，是否确认？';
      }
      const that = this
      that.$confirm(str, {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      }).then(function () {
        exportDataApi(data).then(res => {
          that.exportFile(res, '账单明细-其他.xlsx', 'application/vnd.ms-excel')
        })
      })
    },
    markInvalidHandle(){
      const check = this.checkValidAction();
      if (!check.valid) {
        this.$message.warning('请先填写检索条件或勾选数据');
        return;
      }
      let str = '';
      const data = { ...this.searchParams };
      let ids = [];
      if (check.useSelection) {
        str = '当前将按照所选订单标记无效，是否确认？';
        ids = this.multipleSelection.map(item => item.id);
        data.ids = ids
      } else {
        str = '当前将按照搜索条件将订单标记无效，是否确认？';
      }
        const that = this
        that.$confirm(str, {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning"
        }) .then(function() {
          cancelOrderGxApi(data).then(res => {
            that.$message.success('订单标记无效成功！')
            that.search()
          })
        })
      },
      // 激活计算
      activateSettlementHandle(data){
        const that = this
        that.$confirm('是否确认将所选结算订单激活结算?', {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning"
        }) .then(function() {
          activeBillApi(data).then(res => {
            that.$message.success('结算订单激活成功！')
            that.search()
          })
        })
      },
      exportExcel() {
      var ts = this.$refs['table'].selection;
      this.ids = [];
      ts.forEach(m => {
        this.ids.push(m.id);
      });
      var tip = '';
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
            ...this.searchParams,
            ids: this.ids
          };
          this.dtExport(data);
        });
    },
    async dtExport(query) {
      const data = await exportDataApi(query);
      var name = "结算明细-其他";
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
    resetPageHeight(){
      let _this = this;
      let t = setTimeout(()=>{
        clearTimeout(t);
        _this.$nextTick(()=>{
          let hnum = _this.$refs.queryForm.$el.offsetHeight;
          _this.tableHeight = `calc(100vh - ${328 + hnum}px)`;
          _this.$refs.mainTableRef.doLayout();
        })
      }, 300)
    },
  },
  created() {
    this.getCustomerList()
    this.getAllUserList()
    this.search()
    this.cloneQueryParams = this._.cloneDeep(this.searchParams);
    this.resetPageHeight();
  },
}
</script>

<style lang="scss" scoped>
.el-dropdown-link {
  cursor: pointer;
  font-size: 14px;
  color: #606266;
  font-weight: 700;
  width: 110px;
  display: inline-block;
  text-align: right;
}

.first_order_badge {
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

.no-spinner ::v-deep.el-input__inner::-webkit-inner-spin-button,
.no-spinner ::v-deep.el-input__inner::-webkit-outer-spin-button {
  -webkit-appearance: none !important;
  margin: 0 !important;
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
</style>
