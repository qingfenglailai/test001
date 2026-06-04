<!--旧版PDF 一口价导出-->
<template>
  <el-dialog
    title="生成客户报价单"
    :visible.sync="visibleInfo"
    width="80%"
    class="modelparant-old"
    :before-close="handleClose">
    <div class="modelbox-old">
      <ApiToPdfTool ref="pdfToolOldRef"
                    :isComponents="true"
                    :fileName="fileName"
                    :formInfo="formObj"
                    :dataList="dataLists"></ApiToPdfTool>
    </div>
    <span slot="footer" class="dialog-footer">
      <el-button @click="handleCancel">关 闭</el-button>
    </span>
  </el-dialog>
</template>
<script>
import ApiToPdfTool from "@/components/FrontTools/excelFiles/ApiToPdfTool.vue";

export default {
  name: "modelPDFFileOld",
  components: { ApiToPdfTool },
  props: {
    modelInfo: {
      type: Object,
      default: () => ({})
    }
  },
  data() {
    return {
      visibleInfo: false,
      dataLists: [],
      formObj: {},
      fileName: 'Quotation'
    }
  },
  watch: {
    modelInfo: {
      handler(val) {
        if (!val) return;
        this.visibleInfo = !!val.visible;
        if (val.visible) {
          this.dataLists = Array.isArray(val.data) ? val.data : [];
          this.formObj = val.formInfo || {};
          if (val.fileName) {
            this.fileName = val.fileName;
          }
        }
      },
      deep: true,
      immediate: true
    }
  },
  methods: {
    handleClose() {
      this.visibleInfo = false;
      this.$emit('closeModel', { visible: this.visibleInfo });
    },
    handleCancel() {
      this.visibleInfo = false;
      this.$emit('closeModel', { visible: this.visibleInfo });
    }
  }
};
</script>

<style lang="scss">
.modelparant-old {
  .el-dialog__body {
    padding: 0;
  }
}
.modelbox-old {
  width: 100%;
  max-height: 80vh;
  overflow-y: auto;
  overflow-x: hidden;
}
</style>
