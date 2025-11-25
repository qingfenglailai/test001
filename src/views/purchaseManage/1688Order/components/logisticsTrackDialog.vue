<template>
  <div>
    <el-dialog
      :title="title"
      :visible="show"
      append-to-body
      :before-close="handleClose"
      :width="width"
    >
      <!-- 运单号 -->
      <div class="item-row">
        <div class="icon-box">
          <img src="../../../../assets/images/purchersManager/orderNo.png" alt="">
        </div>
        <div class="text-box">
          <div class="label">运单号</div>
          <div class="value">{{ logisticsTrackData.logisticsBillNo || '--' }}</div>
        </div>
      </div>
      <!-- 物流公司 -->
      <div class="item-row">
        <div class="icon-box">
          <img src="../../../../assets/images/purchersManager/logisticCompany.png" alt="">
        </div>
        <div class="text-box">
          <div class="label">物流公司</div>
          <div class="value">{{ logisticsTrackData.logisticsCompanyName || '--' }}</div>
        </div>
      </div>
      <!-- 物流轨迹时间线 -->
      <div class="timeline" :loading="loading">
        <el-steps direction="vertical" space="80px"  :active="logisticsTrackData.logisticsStepDTOS.length" process-status="success">
          <el-step
            v-for="(step, index) in logisticsTrackData.logisticsStepDTOS"
            :key="index"
            :title="step.acceptTime"
            :description="step.remark"
          >
          <template slot="icon">
            <span class="step-dot"></span>
          </template>
        </el-step>
        </el-steps>
      </div>
      <!--  -->
      <div slot="footer">
        <el-button type="primary" size="mini" :loading="knowLoading" :disabled="knowLoading" @click="handleKnow">知道了</el-button>
      </div>
    </el-dialog>
  </div>

</template>

<script>
// 接口
import { logisticsTraceDetailApi } from "@/api/purchaseManage/1688Order";
export default {
  name: "ComponentName",
  props: {
    show: {
      type: Boolean,
      default: false
    },
    title: {
      type: String,
      default: "物流轨迹跟踪"
    },
    width: {
      type: String,
      default: "600px"
    },
    logisticsBillNo: {
      type: [String, Number],
      default: ""
    }
  },
  data() {
    return {
      loading: false,
      knowLoading: false,
      logisticsTrackData: {
        logisticsBillNo: 'SF1234567890',
        logisticsCompanyName: '顺丰11速运',
        logisticsStepDTOS: [
          {
            acceptTime: "2023-08-19 00:00:00",
            remark: "已签收，签收人：本人"
          },
          {
            acceptTime: "2023-08-16 00:00:00",
            remark: "配送中"
          },
          {
            acceptTime: "2023-08-14 00:00:00",
            remark: "到达深证华北集散中心"
          },
          {
            acceptTime: "2023-08-14 00:00:00",
            remark: "发货"
          },
        ]
      }
        
    };
  },
  computed: {
  // reversedSteps() {
  //   return [...this.logisticsTrackData.logisticsStepDTOS].reverse();
  // }
},
  methods: {
    // 获取物流轨迹数据
    getLogisticsTrackData() {
      const params = {
        logisticsBillNo: this.logisticsBillNo
      };
      // this.loading = true;
      // logisticsTraceDetailApi(params).then(res => {
      //   this.logisticsTrackData = res.data;
      //   this.loading = true;
      // });
    },
    handleKnow() {
      // this.$emit("konw");
      this.$emit("update:show", false);
    },
    handleClose() {
      this.$emit("update:show", false);
    },
  }
};
</script>

<style  lang="scss" scoped>
.formbox {
  width: 90%;
}

.item-row{
  display: flex;
  padding: 15px;
  border-radius: 10px;
  margin:0 20px 15px 20px;
  background-color: #f8F9FA;
  .icon-box{
    width: 50px;
    height: 50px;
    border-radius: 8px;
    margin-right: 10px;
    img{
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  }
  .text-box{
    .label{
      font-size: 14px;
    }
    .value{
      font-weight: 600;
      font-size: 16px;
      color: #333;
    }
  }
}
.timeline{
  margin: 30px 20px 0 20px;
}

/* 自定义步骤条的圆点样式 */
.step-dot {
  /* 圆点基础样式 */
  display: inline-block;
  width: 12px;
  height: 12px;
  border-radius: 50%; /* 圆形 */
  background-color: #409EFF;
  cursor: pointer;
}
// 激活状态
.el-step.is-process .step-dot {
  background-color: #409EFF; 
}

/* 已完成状态的圆点颜色（如果需要） */
.el-step.is-finish .step-dot {
  background-color: #67C23A;
}

::v-deep .el-dialog {
  border-radius: 20px;
}
::v-deep .el-dialog__body {
  padding: 20px;
}
::v-deep .el-step__main{
  padding: 10px;
  border-radius: 10px;
  margin:0 20px 15px 20px;
  background-color: #f8F9FA;
  // box-shadow: 0 2px 6px rgba(51, 51, 51, 0.2);
}
::v-deep .el-step.is-vertical .el-step__title{
  font-size: 13px;
  line-height: 20px;
}
::v-deep .el-step__description {
  font-size: 14px;
}
::v-deep .el-step__number {
  display: none !important;
}

</style>