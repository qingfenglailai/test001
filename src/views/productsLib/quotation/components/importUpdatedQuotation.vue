<!--导入更新报价-->
<template>
  <el-dialog
    :title="title"
    :visible="show"
    append-to-body
    :before-close="close"
    :width="width"
  >
    <div class="tips">
      注意：请通过下载指定excel模板《<el-link type="primary" @click="handleExcelOutEx">报价模板</el-link>》导入
    </div>
    <el-form
      ref="form"
      :model="formData"
      :rules="rules"
      label-width="80px"
      class="form"
    >
      <el-form-item label="上传文件" prop="title">
        <el-upload
          ref="upload"
          action=""
          :file-list="fileList"
          :auto-upload="true"
          :http-request="upload"
          :before-upload="handleBeforeUpload"
          :on-error="handleUploadError"
        >
          <el-button
            slot="trigger"
            :loading="loading"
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

  </el-dialog>
</template>
<script>
import {
  downloadNewNumberTemplate,
  importNewNumber
} from "@/api/afterSalesManage/afterSales";

export default {
  name: "importUpdatedQuotation",
  props: {
    show: {
      type: Boolean,
      default: false
    },
    type: {
      type: String,
      default: "add"
    },
    data: Array,
    title:{
      type: String,
      default: "导入更新报价"
    },
    width:{
      type: String,
      default: "800px"
    }

  },
  data(){
    return {
      loading: false,
      formData: {},
      rules: {},
      paginationData: {
        page: 1,
        size: 20,
        total: 0
      },
      fileList: [],
      resultInfo: null,
      maxSize: 10
    }
  },
  watch: {
    show(val) {
      console.log(val, '222');
      if (!val) {
        this.fileList = [];
        this.resultInfo = null;
      }
    }
  },
  methods: {
    // 下载指定模板
    handleExcelOutEx(){
      downloadNewNumberTemplate().then(res=>{
        this.exportFile(res, "报价单导入模板.xlsx", "application/vnd.ms-excel");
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
    upload(file) {
      let formData = new FormData();
      formData.append("file", file.file);
      this.loading = true;
      importNewNumber(formData)
        .then(res => {
          console.log(res);
          this.resultInfo = res.data;
        })
        .finally(() => {
          this.loading = false;
        });
    },
    save() {
      this.$refs.upload.submit();
      this.close();
      this.$emit("save");
    },
    close() {
      this.$emit("update:show", false);
    }
  }
};
</script>

<style
  scoped
  lang="scss">

</style>
