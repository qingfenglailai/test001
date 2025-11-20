<template>
  <el-dialog
    :title="title"
    :visible="show"
    append-to-body
    :before-close="handleClose"
    :width="width"
  >
    <div style="margin-bottom: 10px;">
        <el-button type="primary" size="mini" plain @click="addLogistics">添加物流信息</el-button>
        <el-button type="primary" size="mini" plain @click="trackLogistics">跟踪物流</el-button>
    </div>
    <el-table
      ref="mainTableRef"
      :data="logisticsTableData"
      style="width: 100%"
      v-loading="loading"
      height="350"
      class="tableClass"
    >
      <el-table-column prop="logisticsCompanyName" label="物流公司" align="center"  width="170" show-overflow-tooltip/>
      <el-table-column prop="logisticsBillNo" label="物流单号" align="center" width="170" show-overflow-tooltip/>
      <el-table-column prop="goodNames" label="商品" align="center"  show-overflow-tooltip/>
      <el-table-column prop="status" label="物流状态" align="center"  width="120" show-overflow-tooltip/>
      <el-table-column prop="" label="操作" align="center"  width="150" show-overflow-tooltip>
        <template slot-scope="scope">
            <el-button v-if="scope.row.type == '2'" type="text" size="mini" @click="handleDelete(scope.row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <div slot="footer">
      <el-button type="default" size="mini" @click="handleClose">取消</el-button>
      <el-button type="primary" size="mini" :loading="sureLoading" :disabled="sureLoading" @click="handleSave">确认</el-button>
    </div>
  </el-dialog>
</template>

<script>
// 接口
import { getLogisticsTraceInfosApi } from "@/api/purchaseManage/1688Order";
// 组件
export default {
  name: "logisticsInfo",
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
    sureLoading: {
      type: Boolean,
      default: false
    },
    // 订单id
    orderId: {
      type: String,
      default: ""
    }
  },
  data() {
    return {
      saveLoading: false,
      loading: false,
      logisticsTableData: [],
    };
  },
  methods: {
    handleSave() {
      this.$emit("save");
    },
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
    addLogistics(){

    },
    handleDelete(data){

    },
  },
  watch: {
    show(val) {
      if (val) {
        this.getLogisticsTraceInfos();
      }
    }
  }
};
</script>

<style scoped lang="scss">
.formbox {
  width: 90%;
}
::v-deep .el-dialog__body {
    padding: 10px 20px 20px 20px;
}
</style>