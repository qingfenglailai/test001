<!--新版PDF 一口价导出-->
<template>
  <el-dialog
    :title="isPreviewOnly ? '客户报价预览' : '生成新版报价单小工具'"
    :visible.sync="visibleInfo"
    width="80%"
    class="modelparant"
    :before-close="handleClose">
    <div class="modelbox">
      <ExcelToPdfTool ref="pdfToolTRef" :isComponents="true"
                      :isPreviewOnly="isPreviewOnly"
                      :formInfo="formObj"
                      :dataList="dataLists"></ExcelToPdfTool>
    </div>
    <span slot="footer" class="dialog-footer">
    <el-button @click="handleCancel">关 闭</el-button>
  </span>
  </el-dialog>
</template>
<script>
import ExcelToPdfTool
  from "@/components/FrontTools/excelFiles/ExcelToPdfTool.vue";
export default {
  name: "modelPDFFile",
  components: {ExcelToPdfTool},
  props: {
    modelInfo: {
      type: Object,
      default: () => {}
    },
    isPreviewOnly: {
      type: Boolean,
      default: false,
    },
  },
  data(){
    return {
      visibleInfo: false,
      dataLists: [],
      formObj: {},
    }
  },
  watch:{
    modelInfo:{
      handler(val){
        this.visibleInfo = val.visible;
        if(val.visible){
          this.dataLists = [];
          this.$nextTick(()=>{
            this.$refs.pdfToolTRef.resetForm();
          })
        }
        // console.log(this.modelInfo.data, '获取导出数据。。。');
        if(val.visible && this.modelInfo.data && this.modelInfo.data.length > 0){
          this.dataLists = this.modelInfo.data;
          this.formObj = this.modelInfo.formInfo;
        }
      },
      deep: true,
      immediate: true
  },
},
  methods: {
    handleClose(){
      this.visibleInfo = false;
      this.$emit('closeModel', {visible: this.visibleInfo})
    },
    handleCancel(){
      this.visibleInfo = false;
      this.$emit('closeModel', {visible: this.visibleInfo})
    },
  }
};
</script>

<style lang="scss">
.modelparant{
  .el-dialog__body{
    padding: 0;
  }
}
.modelbox{
  width: 100%;
  max-height: 80vh;
  overflow-y: auto;
  overflow-x: hidden;
}
</style>
