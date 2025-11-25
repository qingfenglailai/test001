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
          <i class="el-icon-document"></i>
        </div>
        <div class="text-box">
          <div class="label">运单号</div>
          <div class="value">SF1234567890</div>
        </div>
      </div>
      <!-- 物流公司 -->
      <div class="item-row">
        <div class="icon-box">
          <i class="el-icon-truck"></i>
        </div>
        <div class="text-box">
          <div class="label">物流公司</div>
          <div class="value">顺丰速运</div>
        </div>
      </div>
      <!-- 物流轨迹时间线 -->
      <div class="timeline">

      </div>
      <!--  -->
      <div slot="footer">
        <el-button type="primary" size="mini" :loading="knowLoading" :disabled="knowLoading" @click="handleKnow">知道了</el-button>
      </div>
    </el-dialog>
  </div>

</template>

<script>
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
  },
  data() {
    return {
      saveLoading: false,
      formData: {
        
      },
      rules: {}
    };
  },
  methods: {
    handleKnow() {
      // this.$emit("konw");
      this.$emit("update:show", false);
    },
    handleClose() {
      this.$emit("update:show", false);
    }
  }
};
</script>

<style scoped lang="scss">
.formbox {
  width: 90%;
}
::v-deep .el-dialog__body {
  padding: 20px;
}

</style>