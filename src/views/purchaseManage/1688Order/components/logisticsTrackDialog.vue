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
        <el-steps direction="vertical" space="80px" :active="1">
          <el-step
            v-for="(step, index) in logisticsTrackData.logisticsStepDTOS"
            :key="index"
            :title="step.acceptTime"
            :description="step.remark"
          >
          <template slot="icon">
            <span class="step-dot" :class="{ 'active-dot': index === 0 }"></span>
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
        // logisticsBillNo: 'SF1234567890',
        // logisticsCompanyName: '顺丰11速运',
        // logisticsStepDTOS: [
        //   {
        //     acceptTime: "2023-08-19 00:00:00",
        //     remark: "已签收，签收人：本人"
        //   },
        //   {
        //     acceptTime: "2023-08-16 00:00:00",
        //     remark: "配送中"
        //   },
        //   {
        //     acceptTime: "2023-08-14 00:00:00",
        //     remark: "到达深证华北集散中心"
        //   },
        //   {
        //     acceptTime: "2023-08-14 00:00:00",
        //     remark: "发货"
        //   },
        // ]
      }
        
    };
  },
  computed: {
  // reversedSteps() {
  //   return [...this.logisticsTrackData.logisticsStepDTOS].reverse();
  // }
},
watch: {
    show(val) {
      if (val) {
        this.getLogisticsTrackData();
      }
    }
  },
  methods: {
    // 获取物流轨迹数据
    getLogisticsTrackData() {
      const params = {
        logisticsBillNo: this.logisticsBillNo
      };
      this.loading = true;
      logisticsTraceDetailApi(params).then(res => {
        this.logisticsTrackData = res.data;
        this.loading = true;
      });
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
  height: 300px;
  overflow-y: auto;
   /* 滚动条整体样式 */
  &::-webkit-scrollbar {
    width: 4px; //
  }
  /* 滚动条轨道（背景） */
  &::-webkit-scrollbar-track {
    background: #f1f1f1; // 轨道颜色
    border-radius: 3px; // 轨道圆角
  }
  /* 滚动条滑块 */
  &::-webkit-scrollbar-thumb {
    background: #ccc; 
    border-radius: 3px; 
  }
  /* 滑块 hover 状态 */
  &::-webkit-scrollbar-thumb:hover {
    background: #999;
  }
}

/* 自定义步骤条的圆点样式 */
.step-dot {
  display: inline-block;
  width: 12px;
  height: 12px;
  border-radius: 50%; /* 圆形 */
  background-color: #409EFF;
  cursor: pointer;
  z-index: 10; 
  position: relative;
}
.el-step:not(:first-child) .step-dot {
  background-color: #666; 
}
::v-deep .active-dot {
  background-color: #409EFF !important;
  animation: pulse 1.5s infinite ease-in-out;
}



// // 激活状态
// ::v-deep .el-step.is-process .step-dot {
//   background-color: #409EFF;
//   animation: pulse 2s infinite; // 绑定动画
// }
// // 已完成状态的圆点颜色 
// ::v-deep .el-step.is-finish .step-dot {
//   background-color: #67C23A;
// }
// // 错误态
// ::v-deep .el-step.is-error .step-dot {
//   background-color: #F56C6C;
//   animation: pulse 1.5s infinite;
// }

// 5. 定义脉冲动画 
@keyframes pulse {
  0% {
    transform: scale(1);
    box-shadow: 0 0 0 0 rgba(64, 158, 255, 0.7);
  }
  70% {
    transform: scale(1.2);
    box-shadow: 0 0 0 6px rgba(64, 158, 255, 0);
  }
  100% {
    transform: scale(1);
    box-shadow: 0 0 0 0 rgba(64, 158, 255, 0);
  }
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
::v-deep .el-step:nth-child(n+2) .el-step__title{
  color: #999 !important;
}
::v-deep .el-step:nth-child(n+2) .el-step__description {
  color: #666 !important;
  font-weight: 600;
}
::v-deep .el-step__head.is-process{
  border-color: #C0C4CC;
}





</style>