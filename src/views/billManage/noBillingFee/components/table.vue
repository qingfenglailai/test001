<template>
  <div>
    <div class="actions">
      <el-button type="primary" size="mini" @click="edit('add')"
        >新增不开单及样品单</el-button
      >
      <el-button type="primary" size="mini" @click="importSamplesOrHandmad"
        >导入样品或者手工单</el-button
      >
      <el-button type="primary" size="mini" @click="notifyOrder"
        >通知订单组做单</el-button
      >
      <el-button type="primary" size="mini" @click="importNewOrder"
        >导入物流单号</el-button
      >
      <el-button type="primary" size="mini" :loading="exportLoading" :disabled="exportLoading" @click="exportHandle"
        >导出</el-button
      >
      <ExportCurrencySelect v-model="exportTargetCurrency" />
    </div>
    <el-tabs v-model="costStatus" ref="tabsREF" @tab-click="costStatusChange">
      <el-tab-pane label="全部" name="-1"></el-tab-pane>
      <el-tab-pane label="待入账" name="0"></el-tab-pane>
      <el-tab-pane label="已入账" name="1"></el-tab-pane>
    </el-tabs>
    <el-table
      v-loading="tableLoading"
      :data="tableData"
      :max-height="maxHeight"
      @selection-change="handleSelectionChange"
      row-key="id"
      ref="mainTableRef"
    >
      <el-table-column type="selection" width="50" />

      <el-table-column
        label="费用号"
        prop="code"
        min-width="160px"
        show-overflow-tooltip
      >
      </el-table-column>
      <el-table-column
        label="客户"
        prop="cusName"
        width="130px"
        align="center"
        show-overflow-tooltip
      >
      </el-table-column>
      <el-table-column
        label="费用类型"
        align="center"
        prop="costTypeText"
        min-width="120px"
        show-overflow-tooltip
      >
      </el-table-column>
      <el-table-column
        label="费用名称"
        align="center"
        prop="costName"
        min-width="140px"
        show-overflow-tooltip
      >
      </el-table-column>
      <el-table-column
        label="币种"
        align="center"
        prop="costCurrency"
        min-width="120px"
        show-overflow-tooltip
      >
      </el-table-column>
      <el-table-column
        label="收款金额"
        prop="costFee"
        min-width="120px"
        show-overflow-tooltip
      >
        <template slot-scope="{ row }">
          <div>{{ row.costFee }}</div>
          <el-popover
            placement="bottom"
            trigger="click"
            v-if="row.costType !== 0"
          >
            <el-table :data="row.detail" size="mini" max-height="200px">
              <el-table-column
                label="SKU编码"
                prop="sku"
                min-width="120"
                align="center"
                :show-overflow-tooltip="true"
              >
              </el-table-column>
              <el-table-column
                label="样品名称"
                align="center"
                prop="demoName"
                min-width="120"
                :show-overflow-tooltip="true"
              >
              </el-table-column>
              <el-table-column
                label="总金额"
                align="center"
                prop="amount"
                min-width="120"
                :show-overflow-tooltip="true"
              >
                <template slot-scope="{ row }">
                  {{ (row.demoNum * row.demoPrice).toFixed(2) }}
                </template>
              </el-table-column>
              <el-table-column
                label="总重量"
                align="center"
                prop="sumProductWeight"
                min-width="120"
                :show-overflow-tooltip="true"
              >
              </el-table-column>
              <el-table-column
                label="申报金额"
                prop="declaredPrice"
                min-width="120"
                align="center"
                :show-overflow-tooltip="true"
              >
              </el-table-column>
            </el-table>
            <!--
              <table class="detail-table">
                <tr>
                  <th width="200">SKU编码</th>
                  <th width="200">样品名称</th>
                  <th width="200">总金额</th>
                  <th width="200">总重量</th>
                  <th width="200">申报金额</th>
                </tr>
                  <tr v-for="(item, i) in row.detail" :key="i">
                    <td>{{ item.sku }}</td>
                    <td>{{ item.demoName }}</td>
                    <td>{{ (item.demoNum * item.demoPrice).toFixed(2) }}</td>
                    <td>{{ item.sumProductWeight }}</td>
                    <td>{{ item.declaredPrice }}</td>
                  </tr>
              </table> -->
            <el-button slot="reference" type="text" size="mini"
              >查看明细</el-button
            >


          </el-popover>
        </template>
      </el-table-column>
      <el-table-column
        label="物流单号"
        prop="newOrderNo"
        min-width="140px"
        align="center"
        show-overflow-tooltip
      >

      <template slot="header" slot-scope="scope">
          <span>物流单号</span>
          <el-tooltip placement="top">
            <div slot="content">
              双击单元格可编辑物流单号
            </div>
            <i
            class="el-icon-question"
            style="cursor: pointer;color: #909399;margin-left: 5px;"
            ></i>
          </el-tooltip>
        </template>
      <template slot-scope="{ row }">
        <editableCell
            v-if="row.costType !== 0"
            :inputValue="row.newOrderNo"
            @hdBlur="handleChBlur($event, row)"
          ></editableCell>
          <span v-else>--</span>
      </template>
      </el-table-column>
      <el-table-column
        label="备注"
        align="center"
        prop="remark"
        min-width="140px"
        show-overflow-tooltip
      >
      </el-table-column>
      <el-table-column
        label="创建人"
        align="center"
        prop="gmtCreateName"
        min-width="120px"
        show-overflow-tooltip
      >
      </el-table-column>
      <el-table-column
        label="创建时间"
        prop="gmtCreate"
        min-width="160px"
        show-overflow-tooltip
      >
      </el-table-column>
      <el-table-column
        label="状态"
        prop="costStatusText"
        min-width="120px"
        show-overflow-tooltip
      >
      </el-table-column>
      <el-table-column
        label="对账财务"
        prop="gmtBalanceName"
        min-width="120px"
        show-overflow-tooltip
      >
      </el-table-column>
      <el-table-column
        label="账单时间"
        prop="gmtBalance"
        min-width="160px"
        show-overflow-tooltip
      >
      </el-table-column>

      <el-table-column
        label="订单员/通知时间"
        prop="gmtBalance"
        min-width="160px"
        show-overflow-tooltip
      >
      <template slot-scope="{ row }">
        <span>{{row.orderOperator}}</span><br/>
        <span>{{row.noticeTime}}</span>
      </template>
      </el-table-column>

      <el-table-column
        label="操作"
        align="center"
        width="180px"
        fixed="right"
      >
        <template slot-scope="{ row }">
          <el-button v-if="row.costStatus === 1" size="small" type="text" @click="getDetailByItem(row)">查看</el-button>
          <template v-if="row.costStatus === 0">
              <el-button size="small" type="text" @click="edit('edit', row)">编辑</el-button>
              <el-button v-if="row.costType !== 0" style="width: 60px;" size="small" type="text" @click="notifyOperate(row.id)">{{row.notice ? '已通知做单':'通知做单'}}</el-button>
              <el-button size="small" type="text" @click="remove(row.id)">删除</el-button>
          </template>
        </template>
      </el-table-column>
    </el-table>
    <pagination
      v-if="paginationData.total > 0"
      :total="paginationData.total"
      :page.sync="paginationData.page"
      :limit.sync="paginationData.size"
      @pagination="paginationChange"
    />
    <EditDialog
      :show.sync="editDialogData.show"
      :data="editDialogData.data"
      :type="editDialogData.type"
      :customerList="customerList"
      :warehouseList="warehouseList"
      :title="editDialogData.title"
      @save="handQuery"
    ></EditDialog>

  <!-- 导入样品或者手工单 弹框-->
    <importSamplesOrders :show.sync="impSamOrdsModel.show"></importSamplesOrders>
  <!--导入新单号 弹框-->
    <importNewsOrders :show.sync="impNewOrdsModel.show"></importNewsOrders>
    <!--  通知做单-->
    <el-dialog
      title="通知做单"
      :visible.sync="notifyOrdsModel.show"
      width="35%"
      :close-on-click-modal="!notifyOrdsModel.loading"
      :before-close="handleNotifyOrderClose">
      <div class="notifybox" >
        <p class="notifybox-p">
          <span v-if="notifyOrdsModel.count > 0">
            已自动过滤
          <span class="notifybox-p-num" >{{ notifyOrdsModel.count }} </span>
            条不满足条件单的单据，
          </span>
         确定要通知操作做单吗？</p>
      </div>
      <span slot="footer" class="dialog-footer">
    <el-button size="small" @click="handleNotifyOrderClose" :disabled="notifyOrdsModel.loading">取 消</el-button>
    <el-button  size="small" type="primary" :loading="notifyOrdsModel.loading" @click="handleNotifyOrderSubmit">确 定</el-button>
  </span>
    </el-dialog>
  </div>
</template>
<script>
import EditDialog from "./editDialog";
import editableCell from "@/components/PageComponents/editableCell.vue";
import importSamplesOrders
  from "@/views/billManage/noBillingFee/components/importSamplesOrders.vue";
import importNewsOrders
  from "@/views/billManage/noBillingFee/components/importNewsOrders.vue";
import { systemBkdPage, systemBkdDelete,newOrderNoUpdateApi,notifyOperateApi,exportNoBillApi } from "@/api/billManage/noBillingFee";
import ExportCurrencySelect from "@/components/ExportCurrencySelect";
// import _ from "lodash";
export default {
  name: "Table",
  components: {
    EditDialog,
    importSamplesOrders,
    importNewsOrders,
    editableCell,
    ExportCurrencySelect,
  },
  data() {
    return {
      paginationData: {
        page: 1,
        size: 20,
        total: 0
      },
      searchParams: {},
      costStatus: "-1",
      tableLoading: false,
      maxHeight: window.innerHeight - 330,
      tableData: [],

      editDialogData: {
        show: false,
        data: null,
        title: '新增不开单及样品单',
      },
      selected: [],
      impSamOrdsModel:{
        show: false,
        form: {}
      }, // 导入样品或者手工单 model弹框
      impNewOrdsModel:{
        show: false,
        form: {}
      }, //导入新单号 model弹框
      notifyOrdsModel:{
        show: false,
        form: {},
        count: 0, // 过滤数
        loading: false,
      }, // 通知订单组 model弹框
      exportLoading: false,
      exportTargetCurrency: '',
    };
  },
  props: {
    customerList: Array,
    warehouseList: Array,
    queryForm:{
      type: Object,
      default: null
    },
  },
  watch:{

  },
  activated() {
    let _this = this;
    const newVal = this.$route.query;
    console.log('不开单请求参数', newVal);
      if (newVal && newVal.cusId) {
        Object.assign(this.searchParams, newVal);
        if (this.$refs.tabsREF && newVal.costStatus == 0) {
          _this.$refs.tabsREF.$children[0].$el.children[0].childNodes[0].childNodes[2].click();
          _this.$nextTick(() => {
            _this.$router.replace({
              query: {}
            });
          })
        }
      }
  },
  created(){
    // 有地址栏参数时，不执行默认的查询
    if(this.$route.query && this.$route.query.cusId){
      return
    }
    this.search();
  },
  methods: {
    remove(id) {
      this.$confirm("是否确认删除?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      })
        .then(() => {
          systemBkdDelete({ id }).then(() => {
            this.$message({
              type: "success",
              message: "已删除!"
            });
            this.handQuery();
          });
        })
        .catch(() => {
          this.$message({
            type: "info",
            message: "已取消"
          });
        });
    },

    // 状态tabs点击切换
    costStatusChange(info) {
      this.costStatus = info.name;
      this.handQuery();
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

      // 处理客户cusIds 出现undiffined
      if (data.cusIds && Array.isArray(data.cusIds)) {
        data.cusIds = data.cusIds.filter(item => item);
      }
      if (this.costStatus !== "-1") {
        data.costStatus = this.costStatus;
      }else {
        delete data.costStatus;
      }
      this.tableLoading = true;
      systemBkdPage(data)
        .then(res => {
          const costStatusMap = { 0: "待入账", 1: "已入账" };
          const costTypeMap = { 0: "其他费用", 1: "样品单", 2:'手工订单' };
          this.tableData = res.data.records.map(v => {
            return {
              ...v,
              costStatusText: costStatusMap[v.costStatus] || "",
              costTypeText: costTypeMap[v.costType] || ""
            };
          });
          this.paginationData.total = res.data.total * 1;
        })
        .finally(() => {
          this.tableLoading = false;
        });
    },
    handQuery() {
      this.paginationData.page = 1;
      this.search();
    },

    handleSelectionChange(selection) {
      this.selected = selection;
    },
    edit(type, data) {
      this.editDialogData = {
        show: true,
        type,
        data: type === "edit" ? data : {},
        title: type === "edit" ? '编辑不开单及样品单' : '新增不开单及样品单'
      };
    },
    paginationChange() {
      this.search();
    },
    // 导入样品或者手工单
    importSamplesOrHandmad(){
      this.impSamOrdsModel.show = true

    },
    // 通知订单组做单-批量
    notifyOrder(){
      if(this.selected.length === 0){
        this.$message.warning("请选择要通知做单的数据");
        return
      }
      // 费用类型为其他费用的讲自动过滤，并弹出提示过滤条数
      let filterArr = this.selected.filter(item=>item.costType == 0);
      this.notifyOrdsModel.count = filterArr.length;
      this.notifyOrdsModel.show = true;
    },
    // 导入物流单号
    importNewOrder(){
     this.impNewOrdsModel.show = true;

    },
    // 通知做单弹框关闭和提交
    handleNotifyOrderClose(){
      this.notifyOrdsModel.show = false;
      this.notifyOrdsModel.count = 0;
    },
    handleNotifyOrderSubmit(){
      let filterArr = this.selected.filter(item=>item.costType !== 0);
      let ids = filterArr.map(item=>item.id);
      this.notifyOrdsModel.loading = true;
      notifyOperateApi({
        bkdIds: ids
      }).then(res => {
        this.notifyOrdsModel.loading = false;
        this.handleNotifyOrderClose();
        this.$message.success("通知成功");
        this.handQuery();

      });

    },
    // 物流单号更新
    handleChBlur(info, rowItem) {
      let params = {
        newOrderNo: info,
        id: rowItem.id
      };
      newOrderNoUpdateApi(params)
        .then(res => {
          this.$message.success("物流单号编辑成功");
          this.handQuery();
        })
        .catch(err => {
          this.$message.error(JSON.stringify(err));
        });
    },
    // 通知做单
    notifyOperate(rowItem) {
      const params = {
        bkdIds: [rowItem]
      };
      notifyOperateApi(params).then(res => {
        this.$message.success("通知成功");
        this.handQuery();
      });
    },
    // 查看详情
    getDetailByItem(rowItem){
      this.editDialogData = {
        show: true,
        type: 'detail',
        data: rowItem,
        title: '查看不开单费用详情'
      };
    },
    // 导出不开单
    exportHandle(){
      // const params = {...this.searchParams};
      // for (const key in params) {
      //   if (params[key] === "") {
      //     delete params[key];
      //   }
      // }
      let params = {};
      if (this.$parent && this.$parent.$refs.searchbox) {
        params = this.$parent.$refs.searchbox.filterSearchParams(
          this.$parent.$refs.searchbox.searchParams
        );
      } else {
        params = { ...this.searchParams };
        for (const key in params) {
          if (params[key] === "" || params[key] === null || params[key] === undefined) {
            delete params[key];
          }
        }
      }
      const excludeFields = ["current", "size","dtType"];
      const result = this.checkRequiredFields(params, excludeFields);
      if (this.selected.length == 0 && !result) {
        this.$message.warning("请选择要导出的不开单");
      } else {
        this.exportLoading = true;
        const exportParams =
          this.selected.length == 0
            ? { ...params, targetCurrency: this.exportTargetCurrency }
            : { ids: this.selected.map(item => item.id), targetCurrency: this.exportTargetCurrency };
        const that = this;
        that
          .$confirm("是否确认导出所选不开单?", {
            confirmButtonText: "确定",
            cancelButtonText: "取消",
            type: "warning"
          })
          .then(function () {
            exportNoBillApi(exportParams).then(res => {
              try {
                that.exportFile(res, "不开单.xlsx", "application/vnd.ms-excel");
              } finally{
                that.exportLoading = false;
              }
            }).catch((error ) => {
              that.exportLoading = false;
              throw error;
            });
          }).catch((error ) => {
            that.exportLoading = false;
            // if (error !== 'cancel') {
            //   that.exportLoading = false;
            // }
            // if (error !== 'cancel') {
            //   console.error(error);
            //   this.$message.error("导出失败");
            // }
          });
      }
    },


    // 更新表格高度
    updateTableHeight(searchHeight) {
      this.maxHeight = window.innerHeight - (266 + searchHeight);
      // this.maxHeight = `calc(100vh - ${266 + searchHeight}px)`;
      // 触发表格重新布局
      this.$nextTick(() => {
        this.$refs.mainTableRef.doLayout();
      });
    },



  }
};
</script>
<style lang="scss" scoped>
.detail-table {
  width: 100%;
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
.actions {
  margin-bottom: 10px;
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
  .status {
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
.notifybox{
  .notifybox-p{
    margin-bottom: 6px;
  }
  .notifybox-p-num{
    font-size: 15px;
    font-weight: bold;
    color: #409eff;
  }
}
</style>
