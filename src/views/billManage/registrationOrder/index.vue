<template>
  <div class="app-container">
    <div class="registbox">
      <div class="registbox-6">
        <el-calendar v-model="queryParams.opDate">
          <template slot="dateCell" slot-scope="{ data }">
            <p class="calendar-day" @click="handleDateSelect(data)">
              <span :class="data.isSelected ? 'is-selected' : ''">{{
                parseInt(data.day.split("-")[2], 10)
              }}</span>
            </p>
          </template>
        </el-calendar>
      </div>
      <div class="registbox-18">
        <!-- 查询表单 -->
        <el-form
          :model="queryParams"
          ref="queryFormRef"
          :inline="true"
          label-width="60px"
        >
          <el-form-item label="客户" prop="cusCode">
            <el-select
              v-model="queryParams.cusCode"
              placeholder="请选择客户"
              clearable
              multiple
              collapse-tags
              filterable
              reserve-keyword
              size="small"
              @change="handleQuery"
            >
              <el-option
                v-for="item in merchantOptions"
                :key="item.id"
                :label="item.cusCode"
                :value="item.id"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="日期" prop="">
            <div class="display-flex" style="margin-left: 3px">
              <el-date-picker
                v-model="queryParams.dtBegin"
                style="width: 180px"
                size="small"
                placeholder="开始时间"
                value-format="yyyy-MM-dd"
                type="date"
              ></el-date-picker>
              <span style="box-sizing: border-box; margin: 0 6px">-</span>
              <el-date-picker
                v-model="queryParams.dtEnd"
                style="width: 180px"
                size="small"
                placeholder="结束时间"
                value-format="yyyy-MM-dd"
                type="date"
                @change="handleQuery"
              ></el-date-picker>
            </div>
          </el-form-item>
          <el-form-item label="备注" prop="remark">
            <el-input
              style="width: 180px"
              size="small"
              placeholder="备注"
              clearable
              v-model="queryParams.remark"
              @keyup.enter.native="handleQuery"
            ></el-input>
          </el-form-item>
          <el-form-item label="操作组确认" label-width="100px">
            <el-select
              size="small"
              v-model="queryParams.opConfirmFlag"
              style="width: 180px"
              clearable
              placeholder="请选择"
              @change="handleQuery"
            >
              <el-option :value="true" label="是"></el-option>
              <el-option :value="false" label="否"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="财务组确认" label-width="100px">
            <el-select
              size="small"
              style="width: 180px"
              v-model="queryParams.financeConfirmFlag"
              clearable
              placeholder="请选择"
              @change="handleQuery"
            >
              <el-option :value="true" label="是"></el-option>
              <el-option :value="false" label="否"></el-option>
            </el-select>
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
          </el-form-item>
        </el-form>
        <!--  v-hasPermi="['registration:button:add']" -->
        <el-button
          size="mini"
          type="primary"
          plain
          style="margin: 0 0 10px 20px"
          @click="addOrderData"
          v-if="isButtonFlg"
          >新增</el-button
        >
        <!-- 表格 -->
        <el-table
          v-loading="loading"
          :data="tableData"
          ref="mainTableRef"
          :height="tableHeight"
        >
          <el-table-column
            label="日期"
            align="center"
            prop="opDate"
            width="110"
            :show-overflow-tooltip="true"
          />
          <el-table-column
            label="客户"
            align="center"
            prop="cusCode"
            width="110"
            :show-overflow-tooltip="true"
          >
            <template slot-scope="{ row }">
              <editableCell
                v-if="row.id"
                :readonly="!isButtonFlg"
                :cellType="'select'"
                :inputValue="row.cusCode"
                :optionData="merchantOptions"
                :rowItemObj="row"
                :rowKeyName="'cusCode'"
                @hdChange="handleChBlur($event, row)"
              ></editableCell>
<!--              <el-input v-else size="mini" v-model="row.cusCode"></el-input>-->
       <el-select
         v-else
                v-model="row.cusCode"
                size="mini" filterable clearable
                @change="handleSelectChange(row)"
                style="width: 100%"
              >
              <el-option
                v-for="item in merchantOptions"
                :key="item.id"
                :label="item.cusCode"
                :value="item.cusCode"
              />
              </el-select>
<!--              <div v-else @dblclick="handleDblClick(row)">-->
<!--                <span>{{ row.cusCode || "请选择客户" }}</span>-->
<!--              </div> &ndash;&gt;-->
            </template>
          </el-table-column>
          <el-table-column
            label="订单"
            align="center"
            prop="cusCode"
            width="160"
            :show-overflow-tooltip="true"
          >
            <template slot-scope="{ row }">
              <span style="display: inline-block; min-width: 90px"
                >订单数: {{ row.orderNum }}
              </span>
              <span v-if="isButtonFlg">
                <i
                  style="margin: 0 6px; cursor: pointer; color: #409eff"
                  class="el-icon-edit-outline"
                  @click="editOrder(row)"
                ></i>
                <i
                  style="cursor: pointer; color: #409eff"
                  class="el-icon-document-copy"
                  @click="copyOrder(row.orders)"
                ></i>
              </span>
            </template>
          </el-table-column>
          <el-table-column
            label="售后"
            align="center"
            prop="cusCode"
            min-width="150"
            :show-overflow-tooltip="true"
          >
            <template slot-scope="{ row }">
              <el-link type="primary" @click="toOrderDetial(row)">
                <span v-show="row.id">售后数:</span>
                {{ row.afterSaleNum }}</el-link
              >
            </template>
          </el-table-column>
          <el-table-column
            label="备注1"
            align="center"
            prop="remark1"
            min-width="160"
            :show-overflow-tooltip="true"
          >
            <template slot-scope="{ row }">
              <editableCell
                v-if="row.id"
                :readonly="!isButtonFlg"
                :inputValue="row.remark1"
                @hdBlur="handleChBlur1($event, row)"
              ></editableCell>
              <el-input v-else size="mini" v-model="row.remark1"></el-input>
            </template>
          </el-table-column>
          <el-table-column
            label="备注2"
            align="center"
            prop="remark2"
            min-width="160"
            :show-overflow-tooltip="true"
          >
            <template slot-scope="{ row }">
              <editableCell
                :inputValue="row.remark2"
                :readonly="!isButtonFlg"
                v-if="row.id"
                @hdBlur="handleChBlur2($event, row)"
              ></editableCell>
              <el-input
                v-else
                size="mini"
                v-model="row.remark2"
              ></el-input> </template
          ></el-table-column>
          <el-table-column
            label="订单下载"
            align="center"
            prop="balanceStatus"
            width="130"
            :show-overflow-tooltip="true"
          >
            <template slot-scope="{ row }">
              {{
                row.balanceStatus == ""
                  ? ""
                  : row.balanceStatus == "0"
                  ? "结算中"
                  : "已完成"
              }}
            </template>
          </el-table-column>
          <el-table-column
            label="操作组确认"
            align="center"
            min-width="85"
            prop="opConfirmFlag"
            :show-overflow-tooltip="true"
          >
            <template slot-scope="{ row }">
              <el-checkbox
                v-model="row.opConfirmFlag"
                :disabled="!isButtonFlg"
                @change="oprateConfirmHandle(row)"
              ></el-checkbox>
            </template>
          </el-table-column>
          <el-table-column
            label="财务组确认"
            min-width="85"
            align="center"
            prop="financeConfirmFlag"
            :show-overflow-tooltip="true"
          >
            <template slot-scope="{ row }">
              <el-checkbox
                v-model="row.financeConfirmFlag"
                :disabled="!isButtonFlg"
                @change="accountConfirmHandle(row)"
              ></el-checkbox>
            </template>
          </el-table-column>
          <el-table-column prop="gmtCreateName" label="创建人" align="center">
          </el-table-column>
          <el-table-column
            label="操作"
            align="center"
            fixed="right"
            min-width="100"
            prop="cusCode"
          >
            <template slot-scope="{ row, $index }">
              <el-button
                style="margin-right: 8px"
                type="text"
                @click="saveOrderData(row, $index)"
                v-if="isButtonFlg"
                >保存</el-button
              >
              <el-button
                type="text"
                @click="deleteOrderData(row, $index)"
                v-if="isButtonFlg"
                >删除</el-button
              >
            </template>
          </el-table-column>
        </el-table>
        <!-- 分页 -->
        <pagination
          v-show="total > 0"
          :total="total"
          :page.sync="queryParams.current"
          :page-sizes="pageSizes"
          :limit.sync="queryParams.size"
          @pagination="getList"
        />
      </div>
    </div>
    <!-- <el-button
      style="position: absolute; left: 300px; top: calc(50% - 30px)";
        v-show="!isCalendarVisible || isCalendarVisible"
        @click="toggleCalendar"
        size="small"
        icon="el-icon-d-arrow-left"
        >8888</el-button
      > -->
    <!-- 订单编辑 -->
    <MulSearchDialog
      mulTitle="待出账订单"
      :dataObjF="waitBillOrderDialogData.orderData"
      ref="waitBillOrderDialogRefs"
      :show.sync="waitBillOrderDialogData.show"
      @save="saveWaitBillOrder"
    ></MulSearchDialog>
  </div>
</template>

<script>
import { listMerchantApi } from "@/api/pub/pubApi";
import {
  listOperateRegistrationApi,
  saveOrderDataApi,
  financeConfirmApi,
  opConfirmApi,
  syncSaleOrderNumApi,
  deleteRegistrationApi
} from "@/api/registration/registrationOrder";
import moment from "moment";
import MulSearchDialog from "@/views/billManage/billDetails/components/mulSearchDialog.vue";
import editableCell from "@/components/PageComponents/editableCell.vue";
import store from "@/store";
export default {
  name: "Registration",
  components: { MulSearchDialog, editableCell },
  props: {},
  data() {
    return {
      total: 0,
      pageSizes: [100, 200, 300],
      loading: false,
      queryParams: {
        opDate: moment(new Date().getTime()).format("YYYY-MM-DD"),
        current: 1,
        size: 100,
        cusCode: "",
        dtBegin: "",
        dtEnd: "",
        remark: "",
        opConfirmFlag: "",
        financeConfirmFlag: ""
      },
      cloneQueryParams: {},
      merchantOptions: [],
      tableData: [],
      tableDataNew: [],
      tableHeight: 600,
      waitBillOrderDialogData: {
        show: false,
        orderData: {}
      },
      rowData: {},
      isCalendarVisible: true,
      afterSaleOrders: ""
    };
  },
  computed: {
    calendarSpan() {
      return this.isCalendarVisible ? 6 : 0;
    },
    isButtonFlg() {
      const userInfo = store.state.user.userInfo;
      let isExit = false;
      if (userInfo.roles && userInfo.roles.length > 0) {
        for (let i = 0; i < userInfo.roles.length; i++) {
          let item = userInfo.roles[i];
          if (item.roleKey === "admin") {
            isExit = true;
            return isExit;
          }
          if (item.roleKey === "restbs") {
            isExit = true;
          }
        }

        return isExit;
      }
    }
  },
  methods: {
    getList() {
      this.loading = true;
      if (this.queryParams.opDate != null) {
        this.queryParams.opDate = moment(
          new Date(this.queryParams.opDate).getTime()
        ).format("YYYY-MM-DD");
      }
      listOperateRegistrationApi(this.queryParams).then(res => {
        this.tableData = res.data.records;
        this.tableData = res.data.records.map(item => {
          return {
            ...item,
            opDate: moment(item.opDate).format("YYYY-MM-DD")
          };
        });
        this.total = Number(res.data.total);
        this.loading = false;
        this.layoutTableHeight();
      });
    },
    handleQuery() {
      this.queryParams.current = 1;
      this.getList();
    },
    resetQuery() {
      this.queryParams = this._.cloneDeep(this.cloneQueryParams);
      this.handleQuery();
    },
    // 获取商户列表
    getMerchantOptions() {
      listMerchantApi().then(res => {
        this.merchantOptions = res.data;
      });
    },
    // 日期點擊事件
    handleDateSelect(day) {
      this.queryParams.opDate = day.day;
      this.handleQuery();
    },
    // 新增數據
    addOrderData() {
      if (this.queryParams.opDate != null) {
        this.queryParams.opDate = moment(
          new Date(this.queryParams.opDate).getTime()
        ).format("YYYY-MM-DD");
      }
      this.tableData.unshift({
        opDate: this.queryParams.opDate,
        financeConfirmFlag: false,
        opConfirmFlag: false,
        balanceStatus: "",
        cusCode: "",
        orders: "",
        remark1: "",
        remark2: "",
        isSelecting: true, // 新增行时默认显示下拉框
      });
    },
    handleDblClick(row) {
      row.isSelecting = true; // 双击时显示下拉框
    },
    handleSelectChange(row) {
      row.isSelecting = false; // 选择后隐藏下拉框
      this.handleChBlur(row.cusCode, row); // 调用保存逻辑
    },

    // 刪除
    deleteOrderData(row, index) {
      const _this = this;
      _this
        .$confirm("确定刪除该条数据?", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning"
        })
        .then(() => {
          if (row.id) {
            deleteRegistrationApi({ id: row.id }).then(res => {
              _this.$message.success("刪除成功");
              _this.getList();
            });
          } else {
            _this.tableData.splice(index, 1);
          }
        })
        .catch(() => {
          _this.$message.info("取消操作");
        });
    },
    // 操作組確認
    oprateConfirmHandle(data) {
      if (!data.id) {
        return this.$message.success("请先保存数据");
      } else {
        const params = {
          id: data.id,
          opConfirmFlag: data.opConfirmFlag
        };
        opConfirmApi(params).then(res => {
          if (data.opConfirmFlag) {
            this.$message.success("订单已确认");
            syncSaleOrderNumApi({ id: params.id }).then(res => {
              this.getList();
            });
          } else {
            this.$message.success("订单确认已取消");
            this.getList();
          }
        });
      }
    },
    // 財務確認
    accountConfirmHandle(data) {
      const params = {
        id: data.id,
        financeConfirmFlag: data.financeConfirmFlag
      };
      financeConfirmApi(params).then(res => {
        if (data.financeConfirmFlag) {
          this.$message.success("财务已确认");
        } else {
          this.$message.success("财务确认已取消");
        }
        this.getList();
      });
    },
    editOrder(data) {
      this.waitBillOrderDialogData.show = true;
      if ("id" in data) {
        this.waitBillOrderDialogData.orderData = data;
      } else {
        this.waitBillOrderDialogData.orderData = {};
      }
      this.rowData = { ...data };
    },
    // 订单编辑确认
    saveWaitBillOrder(data) {
      console.log(data, "提交的订单");
      // this.orderNos = data.replace(/[，\n]/g, ",").split(",");
      this.orderNos = [
        ...new Set(data.replace(/[，\n]/g, ",").split(","))
      ].join(",");
      this.rowData.orders = this.orderNos;
      this.$message.warning("订单提交需要些时间，耐心等待");
      if (!this.rowData.cusCode) {
        return this.$message.warning("客户不能为空");
      }
      saveOrderDataApi(this.rowData).then(res => {
        this.$message.success("订单提交成功");
        this.waitBillOrderDialogData.show = false;
        this.orderNos = "";
        this.$refs.waitBillOrderDialogRefs.closeLoading();
        this.getList();
      });
    },
    // 表格编辑客户
    handleChBlur(info, rowItem) {
      if (rowItem.id) {
        rowItem.cusCode = info;
        saveOrderDataApi(rowItem).then(res => {
          this.$message.success("客户修改成功");
          this.getList();
        });
      }
    },
    // 表格编辑备注1
    handleChBlur1(info, rowItem) {
      if (rowItem.id) {
        rowItem.remark1 = info;
        saveOrderDataApi(rowItem).then(res => {
          this.$message.success("备注1修改成功");
          this.getList();
        });
      }
    },
    // 表格编辑备注2
    handleChBlur2(info, rowItem) {
      if (rowItem.id) {
        rowItem.remark2 = info;
        saveOrderDataApi(rowItem).then(res => {
          this.$message.success("备注2修改成功");
          this.getList();
        });
      } else {
        rowItem.remark2 = info;
      }
    },
    // 新增保存数据
    saveOrderData(row, index) {
      saveOrderDataApi(row).then(res => {
        this.$message.success("保存成功");
        this.getList();
      });
    },
    // 售后跳转
    toOrderDetial(data) {
      this.afterSaleOrders = data.afterSaleOrders;
      if (data.afterSaleNum === 0) {
        return this.$message.warning("该订单暂无售后单");
      }
      if (data.afterSaleNum == null) {
        return this.$message.warning("请先订单确认");
      }
      this.$router.push({
        path: "/afterSalesManage/AfterSales",
        query: {
          afterSaleOrders: this.afterSaleOrders
        }
      });
    },
    // 复制订单
    copyOrder(data) {
      const orderInfo = data;
      // const orderInfo = data.split(',').map(field => field.trim()).join('\n'); 复制出以换行符分割的字符串
      if (navigator && navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard
          .writeText(orderInfo)
          .then(() => {
            this.$message.success("复制成功");
          })
          .catch(err => {
            this.$message.error("复制失败: " + err);
          });
      } else {
        const textArea = document.createElement("textarea");
        textArea.value = orderInfo;
        document.body.appendChild(textArea);
        textArea.select();
        try {
          document.execCommand("copy");
          this.$message.success("复制成功");
        } catch (err) {
          this.$message.error("复制失败: " + err);
        } finally {
          document.body.removeChild(textArea);
        }
      }
    },
    // 日历切换
    toggleCalendar() {
      this.isCalendarVisible = !this.isCalendarVisible;
    },
    // 表格高度自适应
    layoutTableHeight() {
      let _this = this;
      let t = setTimeout(() => {
        clearTimeout(t);
        let hnum = _this.$refs.queryFormRef.$el.offsetHeight;
        _this.tableHeight = `calc(100vh - ${220 + hnum}px)`;
        _this.$refs.mainTableRef.doLayout();
      }, 400);
    }
  },
  mounted() {
    this.getList();
    this.getMerchantOptions();
    this.cloneQueryParams = this._.cloneDeep(this.queryParams);
    window.onresize = ()=>{
      this.layoutTableHeight();
    }
  }
};
</script>

<style lang="scss" scoped>
::v-deep .el-table .cell {
  line-height: 32px;
}
.calendar-day {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100%;
  margin: 0 auto;
}
.is-selected {
  color: #fff;
  display: inline-block;
  width: 20px;
  height: 20px;
  border-radius: 100%;
  background-color: #1989fa;
  text-align: center;
  line-height: 20px;
  transition: background-color 0.7s ease;
}
.calendarDiv {
  transition: width 0.3s ease;
}
.registbox{
  width: 100%;
  display: flex;
  justify-content: space-between;
  .registbox-6{
    width: 320px;
    ::v-deep .el-calendar__title{
      font-size: 14px !important;
    }
    ::v-deep .el-calendar-table .el-calendar-day{
      height: 40px !important;
    }
  }
  .registbox-18{
    width: calc(100% - 320px);
  }
}

</style>
