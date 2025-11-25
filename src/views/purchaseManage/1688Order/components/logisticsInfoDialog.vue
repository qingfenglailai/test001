<template>
  <div>
    <el-dialog
      :title="title"
      :visible="show"
      append-to-body
      :before-close="handleClose"
      :width="width"
    >
      <div style="margin-bottom: 10px">
        <el-button type="primary" size="mini" plain @click="addLogistics"
          >添加物流信息</el-button
        >
        <el-button
          type="primary"
          size="mini"
          plain
          @click="trackLogistics"
          :loading="trackLoading"
          :disabled="trackLoading"
          >跟踪物流</el-button
        >
      </div>
      <el-table
        ref="mainTableRef"
        :data="logisticsTableData"
        style="width: 100%"
        v-loading="loading"
        height="350"
        class="tableClass"
      >
        <el-table-column
          prop="logisticsCompanyName"
          label="物流公司"
          align="center"
          width="170"
          show-overflow-tooltip
        >
          <template slot-scope="scope">
            <div v-if="scope.row.type == '2'">
              <el-select
                v-model="scope.row.logisticsCompanyId"
                placeholder="请选择"
                style="width: 100%"
                filterable
                clearable
                size="mini"
              >
                <el-option
                  v-for="item in logisticsCompanyList"
                  :key="item.logisticsCompanyId"
                  :label="item.logisticsCompanyName"
                  :value="item.logisticsCompanyId"
                />
              </el-select>
            </div>
            <div v-else>
              {{ scope.row.logisticsCompanyName }}
            </div>
          </template>
        </el-table-column>
        <el-table-column
          prop="logisticsBillNo"
          label="物流单号"
          align="center"
          width="200"
          show-overflow-tooltip
        >
          <template slot-scope="scope">
            <div >
              <div v-if="scope.row.type == '2'">
                <el-input
                  v-model="scope.row.logisticsBillNo"
                  placeholder="请输入物流单号"
                  size="mini"
                  clearable
                />
                <el-button
                  type="text"
                  size="mini"
                  v-show="scope.row.logisticsBillNo"
                  @click="viewLogisticsTrajectory(scope.row)"
                  style="position: absolute; top: 45px;left: calc(50% - 30px);"
                  >查看跟踪</el-button
                >
              </div>
              <div v-else>
                {{ scope.row.logisticsBillNo }}
                <el-button
                  type="text"
                  size="mini"
                   v-show="scope.row.logisticsBillNo"
                  @click="viewLogisticsTrajectory(scope.row)"
                  style="position: absolute; top: 38px;left: calc(50% - 30px);"
                  >查看跟踪</el-button
                >
              </div>
             
            </div>
          </template>
        </el-table-column>
        <el-table-column
          prop="goodNames"
          label="商品"
          align="center"
          show-overflow-tooltip
        />
        <el-table-column
          prop="status"
          label="物流状态"
          align="center"
          width="120"
          show-overflow-tooltip
        />
        <el-table-column
          prop=""
          label="操作"
          align="center"
          width="150"
          show-overflow-tooltip
        >
          <template slot-scope="scope">
            <el-button
              v-if="scope.row.type == '2'"
              type="text"
              size="mini"
              @click="handleDelete(scope.$index)"
              >删除</el-button
            >
          </template>
        </el-table-column>
      </el-table>
      <div slot="footer">
        <el-button type="default" size="mini" @click="handleClose"
          >取消</el-button
        >
        <el-button
          type="primary"
          size="mini"
          :loading="sureLoading"
          :disabled="sureLoading"
          @click="handleSure"
          >确认</el-button
        >
      </div>
    </el-dialog>
    <!-- 物流轨迹跟踪 -->
    <LogisticsTrackDialog :show.sync="logisticsTrackDialogData.show">
    </LogisticsTrackDialog>
  </div>
</template>

<script>
// 接口
import {
  getLogisticsTraceInfosApi,
  updateLogisticsTraceInfosApi
} from "@/api/purchaseManage/1688Order";
// 组件
import LogisticsTrackDialog from "./logisticsTrackDialog.vue";
export default {
  name: "logisticsInfo",
  components: { LogisticsTrackDialog },
  props: {
    show: {
      type: Boolean,
      default: false
    },
    title: {
      type: String,
      default: "查看物流信息"
    },
    width: {
      type: String,
      default: "900px"
    },
    // 订单id
    orderId: {
      type: [String, Number],
      default: ""
    },
    orderNo: {
      type: [String, Number],
      default: ""
    },
    // 物流公司列表
    logisticsCompanyList: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      sureLoading: false,
      loading: false,
      trackLoading: false,
      logisticsTableData: [
        {
          id: 1,
          logisticsCompanyName: "测试公司",
          logisticsCompanyId: "0",
          logisticsBillNo: "SF1234567890CN",
          goodNames:
            "iPhone 14 Pro Max 256GB 深空黑色 x 1, Apple Watch Series 8 x 2",
          status: "运输中",
          type: "2" // 手动添加的物流信息，可删除
        },
        {
          id: 2,
          logisticsCompanyName: "shufeng公司",
          logisticsCompanyId: "0",
          logisticsBillNo: "YT9876543210CN",
          goodNames: "小米电视 65寸 x 1, 小米音响套装 x 1",
          status: "已签收",
          type: "1" // 系统获取的物流信息，不可删除
        },
        {
          id: 3,
          logisticsCompanyName: "nihao公司",
          logisticsCompanyId: "2",
          logisticsBillNo: "ZT5678901234CN",
          goodNames:
            "华为MateBook D14 2022款 x 1, 华为无线鼠标 x 1, USB-C数据线 x 2",
          status: "派送中",
          type: "2" // 手动添加的物流信息，可删除
        }
      ],
      logisticsTrackDialogData: {
        show: false
      } // 物流跟踪弹窗数据
    };
  },
  methods: {
    handleClose() {
      this.$emit("update:show", false);
    },
    // 获取物流信息
    getLogisticsTraceInfos() {
      // this.loading = true;
      // const params = {
      //   orderId: this.orderId,
      // };
      // getLogisticsTraceInfosApi(params).then(res => {
      //   this.logisticsTableData = res.data;
      // }).finally(() => {
      //     this.loading = false;
      // });
    },
    // 添加物流信息
    addLogistics() {
      const newRow = {
        // id: 'new_' + Date.now(), // 临时ID
        logisticsCompanyId: "",
        logisticsCompanyName: "",
        logisticsBillNo: "",
        goodNames: "",
        status: "",
        type: "2" // 手动添加
      };
      this.logisticsTableData.push(newRow);
    },
    // 跟踪物流
    trackLogistics() {
      // this.trackLoading = true;
      // const params = {
      //     orderNo: this.orderNo,
      // };
      // logisticsTraceApi(params).then(res => {
      //     this.$message.success('跟踪物流成功!');
      // }).finally(() => {
      //     this.trackLoading = false;
      // });
    },
    // 删除手动添加的物流信息
    handleDelete(index) {
      // this.$confirm("确定要删除这条数据吗？", "提示", {
      //   confirmButtonText: "确定",
      //   cancelButtonText: "取消",
      //   type: "warning"
      // })
      //   .then(() => {
      //     this.logisticsTableData.splice(index, 1);
      //   })
      //   .catch(() => {});
      this.logisticsTableData.splice(index, 1);
    },
    // 新增或更新物流信息
    handleSure() {
      const manualLogistics = this.logisticsTableData.filter(
        item => item.type === "2"
      );
      for (const item of manualLogistics) {
        if (!item.logisticsBillNo) {
          this.$message.warning("请填写完整的物流信息");
          return;
        }
      }
      const updatedData = this.logisticsTableData.map(item => {
        if (item.type === "2") {
          const selectedCompany = this.logisticsCompanyList.find(
            company => company.logisticsCompanyId === item.logisticsCompanyId
          );
          return {
            ...item,
            logisticsCompanyName: selectedCompany
              ? selectedCompany.logisticsCompanyName
              : ""
          };
        }
        return item;
      });
      const params = {
        order1688LogisticsItemCommandList: updatedData
      };
      console.log(params, "我来看看更新数据");
      // this.sureLoading = true;
      // updateLogisticsTraceInfosApi(params).then(res => {
      //     this.$message.success('物流信息更新成功');
      //     this.handleClose();
      // }).finally(() => {
      //     this.sureLoading = false;
      // });
    },
    // 查看跟踪轨迹
    viewLogisticsTrajectory(data) {
      console.log("查看跟踪轨迹");
      this.logisticsTrackDialogData.show = true;
    }
  },
  watch: {
    show(val) {
      if (val) {
        this.getLogisticsTraceInfos();
        console.log(this.logisticsTableData, "原有table数据");
      }
    }
  }
};
</script>

<style  lang="scss" scoped>
.formbox {
  width: 90%;
}
::v-deep .el-dialog__body {
  padding: 10px 20px 20px 20px;
}
::v-deep .el-table--medium .el-table__cell{
  padding: 20px 0;
}
</style>
