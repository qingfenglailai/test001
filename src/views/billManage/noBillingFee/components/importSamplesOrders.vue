<!--导入样品或者手工单 弹框-->
<template>
  <div>
  <el-dialog
    title="导入样品或者手工单"
    :visible="show"
    append-to-body
    :before-close = "close"
    width="800px"
    :close-on-click-modal="!loading"
  >
    <div class="tips">
      注意：请通过下载指定excel模板《<el-link type="primary" @click="handleExcelOutEx" style="vertical-align: baseline;">下载导入模板</el-link>》导入
    </div>
    <el-form
      ref="form"
      :model="formData"
      :rules="rules"
      label-width="80px"
      class="form"
    >
      <el-form-item label="上传文件" prop="title" style="padding-top: 14px;margin-bottom: -10px;">
        <el-upload
          ref="upload"
          action=""
          accept=".xlsx"
          :disabled="loading"
          :file-list="fileList"
          :auto-upload="false"
          :before-upload="handleBeforeUpload"
          :on-error="handleUploadError"
          :on-change = "handleImportSuccess"
        >
          <el-button
            slot="trigger"
            :disabled="loading"
            size="small"
            type="primary"
          >选取文件</el-button
          >
        </el-upload>
      </el-form-item>
    </el-form>
    <template v-if="resultInfo">
      <div class="section">
        <div class="section-title">
          上传结果（成功导入：<span class="success-text">{{
            resultInfo.successNum || 0
          }}</span
        >条，失败导入：<span class="error-text">{{
            resultInfo.errorNum || 0
          }}</span
        >条）
        </div>
        <div class="section-content">
          <div
            class="fail-info"
            v-for="(item, i) in resultInfo.errorDTOList || []"
            :key="i"
          >
            {{ i + 1 + "、" + item.errorMessage }}
          </div>
        </div>
      </div>
    </template>
    <template v-if="resultInfoByVerify">
      <div class="section">
        <div class="section-title">
         AI检查到以下订单地址可能有问题, 请确认是否继续导入?
        </div>
        <div class="section-content">
          <div
            class="fail-info"
            v-for="(item, i) in resultInfoByVerify.errorDTOList || []"
            :key="i"
          >
            {{ i + 1 + "、" + item.errorMessage }}
          </div>
        </div>
      </div>
    </template>
    <span slot="footer" class="dialog-footer2">
      <span class="dialog-footer2-left" v-if="resultInfoByVerify">提示: AI 也可能会犯错,请核查重要信息</span>
      <el-button size="small" :disabled="loading" @click="close">放弃导入</el-button>
      <el-button type="primary" :loading="loading" size="small" @click="handleImportUpdate">确认导入</el-button>
    </span>
  </el-dialog>
    <!-- 导入重复弹框-->
    <el-dialog
      :title="repeatObj.title"
      :visible.sync="repeatObj.isShow"
      :width="repeatObj.width"
      :close-on-click-modal="!loading1"
      :before-close="handleCloseRepeat">
      <div class="fail-info2" v-html="repeatObj.info"></div>
      <span slot="footer" class="dialog-footer2">
        <el-button size="small" :disabled="loading1" @click="handleCloseRepeat">关 闭</el-button>
        <el-button type="primary"  size="small" :loading="loading1" @click="handleRepeatSub(1, repeatObj.modelType)">过滤后导入</el-button>
      </span>
    </el-dialog>
  </div>
</template>
<script>
import { downloadTemplateBkdMb, importSampleOrManualOrder, verifyImportAddressApi } from "@/api/billManage/noBillingFee";

export default {
  name: "importSamplesOrders",
  props: {
    show: Boolean,
    type: {
      type: String,
      default: "add"
    },
    data: Array
  },
  data() {
    return {
      loading: false,
      loading1: false,
      formData: {
        importDataType: 0, //导入的数据过滤类型 0:首次导入，1：重复记录过滤重复导入 2：直接导入（取消）
      },
      rules: {},
      fileList: [],
      fileBuff: null, // 文件流
      resultInfo: null,
      resultInfoByVerify: null, //
      repeatObj:{
        title: '导入提示',
        width: '30%',
        isShow: false,
        modelType: 1,  //导入提示框类型 1：excel文件内容重复提示 2：excel文件内容已创建重复提示
        info:'',
        rptData: 0, // 重复数据条数
      }, // 导入重复弹框
    };
  },
  watch: {
    show(val) {
      if (!val) {
        this.fileList = [];
        this.fileBuff = null;
        this.resultInfo = null;
        this.resultInfoByVerify = null;
      }
    }
  },
  methods:{
    // 下载指定模板
    handleExcelOutEx(){
      downloadTemplateBkdMb().then(res=>{
        this.exportFile(res, "导入样品或者手工单模板.xlsx", "application/vnd.ms-excel");
      })
    },
    handleBeforeUpload(file) {
      if (file.size > this.maxSize * 1024 * 1024) {
        this.$message.error(`文件超过最大限制：${this.maxSize}M`);
        return false;
      }
    },
    handleUploadError() {
      this.$message({
        type: "error",
        message: "上传失败"
      });
    },
    close() {
      this.$emit("update:show", false);
      this.repeatObj.rptData = 0;
    },
    // 导入成功
    handleImportSuccess(file){
      this.fileList = [file];
      this.fileBuff = file.raw;
      // 导入完成以后调用地址校验
      const formData = new FormData();
      formData.append("file", this.fileBuff);
      formData.append("importDataType", this.formData.importDataType);
      this.loading = true;
      verifyImportAddressApi(formData).then(res=>{
        this.loading = false;
        if(res.data.errorDTOList && res.data.errorDTOList.length > 0){
          this.resultInfoByVerify = res.data;
        }
      })
    },
    // 关闭售后导入重复处理弹窗
    handleCloseRepeat(){
      this.repeatObj.info = '';
      this.repeatObj.modelType = 1;
      this.repeatObj.formData = null;
      this.repeatObj.isShow = false;
      this.repeatObj.rptData = 0;
      this.loading = false;
      this.loading1 = false;
    },
    // 处理售后重复按钮
    handleRepeatSub(btType, repeatType){
      switch (btType) {
        case 1:
          if(repeatType === 1){
            this.repeatObj.formData.set("importDataType", 1);
          } // 内容重复
          this.loading1 = true;
          importSampleOrManualOrder(this.repeatObj.formData).then(res=>{
            this.resultInfoByVerify = null;
            this.resultInfo = res.data;
            this.$message.success("上传成功");
            this.loading1 = false;
            this.handleCloseRepeat();
            this.close();
          }).catch(err=>{
            this.loading1 = false;
            this.handleCloseRepeat();
          })
          break;
        default:
          return
      }
    },
    // 确认导入按钮
    handleImportUpdate(){
      if(this.fileList.length === 0){
        this.$message.warning("请选择文件");
        return
      }
      const formData = new FormData();
      formData.append("file", this.fileBuff);
      formData.append("importDataType", this.formData.importDataType);
      this.repeatObj.formData = formData;
      this.loading = true;
      importSampleOrManualOrder(this.repeatObj.formData).then(res=>{
        this.resultInfoByVerify = null;
        this.loading = false;
        if(res.data.errorDTOList && res.data.errorDTOList.length > 0){
          this.resultInfo = res.data;
          return
        }
         if(res.data.duplicateCount === 0 || res.data.duplicateCount === null){
           this.close();
           this.$message.success("上传成功");
         }else {
           this.repeatObj.isShow = true;
           this.repeatObj.rptData = res.data;
           this.repeatObj.info = `导入数据中存在 <span style="color:#F56C6C;">${res.data.duplicateCount}</span> 条重复数据，请确认是否要过滤导入`
         }
      }).catch(err=>{
        this.loading = false;
        this.handleCloseRepeat();
      })
    }
  }
};
</script>
<style
  scoped
  lang="scss">
.tips {
  margin-bottom: 10px;
}
.section {
  margin-bottom: 40px;
  .section-title {
    font-size: 16px;
    line-height: 40px;
    display: flex;
    align-items: center;
    margin-bottom: 15px;
    &::before {
      content: "";
      display: block;
      width: 4px;
      height: 14px;
      background: #409eff;
      border-radius: 1px;
      margin-right: 10px;
    }
  }
  .btns-bar {
    margin-bottom: 10px;
  }
}
.success-text {
  color: #67c23a;
}
.error-text {
  color: #f56c6c;
}
.fail-info {
  color: #f56c6c;
}
.dialog-footer2-left{
  float: left;
  color: #F59A24;
}
</style>
