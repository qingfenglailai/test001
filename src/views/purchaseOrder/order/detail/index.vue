<template>
  <div class="orderDetailDialog" id="orderDetailDialog">
    <el-dialog
      title="提示"
      ref="orderDetailDialogRef"
      :visible.sync="orderDetailDialogVisible"
      :before-close="handleClose"
      width="1200px"
    >
      <div slot="title" style="font-size:16px;">
        <p>单号：{{ detailform.orderNo }}</p>
      </div>
      <!-- <div>
        <el-steps
          :active="formatStepStatus(detailform.status)"
          finish-status="success"
          align-center
        >
          <el-step
            title="提交订单"
            :description="parseTime(detailform.createTime, '{y}-{m}-{d}')"
          ></el-step>
          <el-step
            title="支付订单"
            :description="parseTime(detailform.paymentTime, '{y}-{m}-{d}')"
          ></el-step>
          <el-step
            title="平台发货"
            :description="parseTime(detailform.deliveryTime, '{y}-{m}-{d}')"
          ></el-step>
          <el-step
            title="确认收货"
            :description="parseTime(detailform.receiveTime, '{y}-{m}-{d}')"
          ></el-step>
          <el-step
            title="订单完成"
            :description="parseTime(detailform.receiveTime, '{y}-{m}-{d}')"
          ></el-step>
        </el-steps>
      </div> -->
      <el-card v-loading="loading" shadow="never">
        <div class="operate-container">
          <i class="el-icon-warning color-main" style="margin:0 2px 0 20px"></i>
          <span class="color-main"
            >当前订单状态：{{ detailform.status | statusFilter }}</span
          >
        </div>
        <div style="margin-top: 20px">
          <svg-icon icon-class="marker" style="color: #606266"></svg-icon>
          <span class="font-small">基本信息</span>
        </div>
        <div class="table-layout">
          <el-row>
            <el-col :span="6" class="table-cell-title">订单号</el-col>
            <el-col :span="6" class="table-cell-title">app订单号</el-col>
            <el-col :span="6" class="table-cell-title">商户姓名</el-col>
            <el-col :span="6" class="table-cell-title">订单状态</el-col>
          </el-row>
          <el-row>
            <el-col :span="6" class="table-cell">{{ detailform.id }}</el-col>
            <el-col :span="6" class="table-cell">{{
              detailform.orderNo
            }}</el-col>
            <el-col :span="6" class="table-cell">{{
              detailform.merchantName
            }}</el-col>
            <el-col :span="6" class="table-cell">{{
              detailform.status | statusFilter
            }}</el-col>
          </el-row>
          <el-row>
            <el-col :span="6" class="table-cell-title">订单备注</el-col>
            <el-col :span="6" class="table-cell-title">货币单位</el-col>
            <el-col :span="6" class="table-cell-title">剩余未付款</el-col>
            <el-col :span="6" class="table-cell-title">商品总价</el-col>
          </el-row>
          <el-row>
            <el-col :span="6" class="table-cell">
              <el-popover
                placement="top-start"
                title="订单备注"
                width="200"
                trigger="hover"
                :content="detailform.remark"
              >
                <span slot="reference">{{ detailform.remark }}</span>
              </el-popover>
            </el-col>
            <el-col :span="6" class="table-cell">{{
              detailform.currencyCode
            }}</el-col>
            <el-col :span="6" class="table-cell">{{
              detailform.unpaidBalance
            }}</el-col>
            <el-col :span="6" class="table-cell">{{
              detailform.totalPrice
            }}</el-col>
          </el-row>
        </div>

        <!-- 
        <div style="margin-top: 20px">
          <svg-icon icon-class="marker" style="color: #606266"></svg-icon>
          <span class="font-small">收货人信息</span>
        </div>
        <div class="table-layout">
          <el-row>
            <el-col :span="6" class="table-cell-title">收货人</el-col>
            <el-col :span="6" class="table-cell-title">手机号码</el-col>
            <el-col :span="6" class="table-cell-title">邮政编码</el-col>
            <el-col :span="6" class="table-cell-title">收货地址</el-col>
          </el-row>
          <el-row>
            <el-col :span="6" class="table-cell">{{
              detailform.receiverName
            }}</el-col>
            <el-col :span="6" class="table-cell">{{
              detailform.receiverPhone
            }}</el-col>
            <el-col :span="6" class="table-cell">{{
              detailform.receiverPostCode
            }}</el-col>
            <el-col :span="6" class="table-cell">{{
              detailform | formatAddress
            }}</el-col>
          </el-row>
        </div> -->

        <div style="margin-top: 20px">
          <svg-icon icon-class="marker" style="color: #606266"></svg-icon>
          <span class="font-small">商品信息</span>
        </div>
        <el-table
          ref="orderItemTable"
          :data="detailform.orderItemList"
          style="width: 100%;margin-top: 20px"
          border
        >
          <el-table-column label="商品图片" width="120" align="center">
            <template slot-scope="scope">
                <el-image :src="scope.row.mainImg" :style="`width:80px;height:80px;`"></el-image>
              <!-- <img :src="scope.row.mainImg" style="height: 80px" /> -->
            </template>
          </el-table-column>
          <el-table-column label="商品名称" align="center">
            <template slot-scope="scope">
              <p>{{ scope.row.productTitle }}</p>
              <!-- <p>品牌：{{ scope.row.productBrand }}</p> -->
            </template>
          </el-table-column>
          <el-table-column label="价格" width="120" align="center">
            <template slot-scope="scope">
              <p>{{ scope.row.price }}</p>
              <!-- <p>货号：{{ scope.row.productSn }}</p> -->
            </template>
          </el-table-column>
          <el-table-column label="易仓SKU" width="120" align="center">
            <template slot-scope="scope">
              {{ scope.row.ecSku }}
            </template>
          </el-table-column>
          <el-table-column label="数量" width="120" align="center">
            <template slot-scope="scope">
              {{ scope.row.quantity }}
            </template>
          </el-table-column>
          <el-table-column label="小计" width="120" align="center">
            <template slot-scope="scope">
              {{ scope.row.totalPrice }}
            </template>
          </el-table-column>
        </el-table>
        <div style="float: right;margin: 20px">
          合计：<span class="color-danger">{{ detailform.totalPrice }}</span>
        </div>
        <!--         
        <div style="float: right;margin: 20px">
          合计：<span class="color-danger">￥{{ detailform.totalAmount }}</span>
        </div>
        <div style="margin-top: 60px">
          <svg-icon icon-class="marker" style="color: #606266"></svg-icon>
          <span class="font-small">费用信息</span>
        </div>
        <div class="table-layout">
          <el-row>
            <el-col :span="6" class="table-cell-title">税费</el-col>
            <el-col :span="6" class="table-cell-title">是否免税</el-col>
            <el-col :span="6" class="table-cell-title">运费</el-col>
            <el-col :span="6" class="table-cell-title">商品合计</el-col>
          </el-row>
          <el-row>
            <el-col :span="6" class="table-cell"
              >￥{{ detailform.totalAmount }}</el-col
            >
            <el-col :span="6" class="table-cell"
              ><el-switch v-model="detailform.value1"> </el-switch
            ></el-col>
            <el-col :span="6" class="table-cell"
              >￥{{ detailform.freightAmount }}</el-col
            >
            <el-col :span="6" class="table-cell"
              >-￥{{ detailform.couponAmount }}</el-col
            >
          </el-row>
          <el-row>
            <el-col :span="6" class="table-cell-title">活动优惠</el-col>
            <el-col :span="6" class="table-cell-title">折扣金额</el-col>
            <el-col :span="6" class="table-cell-title">订单总金额</el-col>
            <el-col :span="6" class="table-cell-title">应付款金额</el-col>
          </el-row>
          <el-row>
            <el-col :span="6" class="table-cell"
              >-￥{{ detailform.promotionAmount }}</el-col
            >
            <el-col :span="6" class="table-cell"
              >-￥{{ detailform.discountAmount }}</el-col
            >
            <el-col :span="6" class="table-cell">
              <span class="color-danger"
                >￥{{ detailform.totalAmount + detailform.freightAmount }}</span
              >
            </el-col>
            <el-col :span="6" class="table-cell">
              <span class="color-danger"
                >￥{{
                  detailform.payAmount +
                    detailform.freightAmount -
                    detailform.discountAmount
                }}</span
              >
            </el-col>
          </el-row>
        </div>
        <div style="margin-top: 20px">
          <svg-icon icon-class="marker" style="color: #606266"></svg-icon>
          <span class="font-small">操作信息</span>
        </div>
        <el-table
          style="margin-top: 20px;width: 100%"
          ref="orderHistoryTable"
          :data="detailform.historyList"
          border
        >
          <el-table-column label="操作者" width="120" align="center">
            <template slot-scope="scope">
              {{ scope.row.operateMan }}
            </template>
          </el-table-column>
          <el-table-column label="操作时间" width="160" align="center">
            <template slot-scope="scope">
              {{ formatTime(scope.row.createTime) }}
            </template>
          </el-table-column>
          <el-table-column label="订单状态" width="120" align="center">
            <template slot-scope="scope">
              {{ scope.row.orderStatus | statusFilter }}
            </template>
          </el-table-column>
          <el-table-column label="付款状态" width="120" align="center">
            <template slot-scope="scope">
              {{ scope.row.orderStatus | formatPayStatus }}
            </template>
          </el-table-column>
          <el-table-column label="发货状态" width="120" align="center">
            <template slot-scope="scope">
              {{ scope.row.orderStatus | formatDeliverStatus }}
            </template>
          </el-table-column>
          <el-table-column label="备注" align="center">
            <template slot-scope="scope">
              {{ scope.row.note }}
            </template>
          </el-table-column>
        </el-table> -->
      </el-card>

      <span slot="footer" class="dialog-footer">
        <el-button @click="handleClose">关闭</el-button>
        <!-- <el-button type="primary" @click="sureDialog">确 定</el-button> -->
      </span>
    </el-dialog>
  </div>
</template>

<script>
import { purchaseOrderDetail } from "@/api/purchaseOrder/order.js";

export default {
  name: "OrderDetailDialog",
  props: ["detailType", "pid"],
  data() {
    return {
      orderDetailDialogVisible: false,
      detailform: {},
      tableDataDetail: [],
      loading: true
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
  watch: {
    // pid: {
    // handler (n, o) {
    //     this.init()
    // },
    // deep: true // 深度监听父组件传过来对象变化
    // }
  },
  methods: {
    formatStepStatus(value) {
      if (value === 1) {
        //待发货
        return 2;
      } else if (value === 2) {
        //已发货
        return 3;
      } else if (value === 3) {
        //已完成
        return 4;
      } else {
        //待付款、已关闭、无限订单
        return 1;
      }
    },
    open(item) {
      const { id } = item;
      this.init(id);
    },
    async init(id) {
      this.loading = true;

      purchaseOrderDetail(id).then(dt => {
        this.detailform = dt.data.orderInfo;
        console.log(dt);
        this.detailform.orderItemList = dt.data.orderItemList;
        this.orderDetailDialogVisible = true;
        this.loading = false;
      });
    },
    handleClose() {
      this.orderDetailDialogVisible = false;
    },
    sureDialog() {}
  },
  directives: {
    focus: {
      inserted: function(el) {
        if (el.tagName.toLocaleLowerCase() == "input") {
          el.focus();
        } else {
          if (el.getElementsByTagName("textarea")) {
            el.getElementsByTagName("textarea")[0].focus();
          }
        }
      }
    }
  },
  created() {},
  mounted() {}
};
</script>

<style rel="stylesheet/scss" lang="scss">
//   .detailCon /deep/.el-form-item{
//       margin-bottom: 0;
//   }
.orderDetailDialog ::v-deep .el-dialog__body {
  padding: 0px 30px 0 30px;
}

.part1 {
  // width:200px;
  // height:80px;
  padding: 20px;
  border: 1px dashed #7367f0;
  position: relative;
  margin-bottom: 30px;
}
.part3 {
  margin-bottom: -10px;
}
.wenzi {
  color: #7367f0;
  position: absolute;
  left: 10px;
  top: -12px;
  background-color: #fff;
  padding: 0 10px;
  font-size: 18px;
}
.detail-container {
  width: 80%;
  padding: 20px 20px 20px 20px;
  margin: 20px auto;
}

.operate-container {
  background: #f2f6fc;
  height: 80px;
  margin: -20px -20px 0;
  line-height: 80px;
}

.operate-button-container {
  float: right;
  margin-right: 20px;
}

.table-layout {
  margin-top: 20px;
  border-left: 1px solid #dcdfe6;
  border-top: 1px solid #dcdfe6;
}

.table-cell {
  height: 60px;
  line-height: 40px;
  border-right: 1px solid #dcdfe6;
  border-bottom: 1px solid #dcdfe6;
  padding: 10px;
  font-size: 14px;
  color: #606266;
  text-align: center;
  overflow: hidden;
}

.table-cell-title {
  border-right: 1px solid #dcdfe6;
  border-bottom: 1px solid #dcdfe6;
  padding: 10px;
  line-height: 16px;
  background: #f2f6fc;
  text-align: center;
  font-size: 14px;
  color: #303133;
}
.font-small {
  font-size: 14px;
  color: #666;
  font-weight: normal;
}
.color-main {
  color: #409eff;
}

.color-success {
  color: #67c23a;
}

.color-warning {
  color: #e6a23c;
}

.color-danger {
  color: #f56c6c;
}

.color-info {
  color: #909399;
}
</style>
