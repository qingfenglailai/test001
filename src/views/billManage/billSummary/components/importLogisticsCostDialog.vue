<template>
  <el-dialog
    title="导入运费成本"
    :visible="show"
    append-to-body
    :before-close="close"
    width="800px"
  >
    <div class="tips">
      注意：请下载指定excel模板《<el-link type="primary" @click="handleDownTemplate">下载导入模板</el-link>》导入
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
          :on-error="handleUploadError"
        >
          <el-button
            slot="trigger"
            :loading="loading"
            size="small"
            type="primary"
          >上传</el-button>
        </el-upload>
      </el-form-item>
    </el-form>
    <template v-if="resultInfo">
      <div class="section">
        <div class="section-result">
          上传结果（成功导入：<span class="success-text">{{ resultInfo.successNum || 0 }}</span>条，失败导入：<span class="error-text">{{ resultInfo.failedNum || 0 }}</span>条<span v-if="resultInfo.reportURL">，点击下载<span class="report-link" @click="handleDownloadReport">导入报告</span></span>）
        </div>
        <div class="section-content" v-if="resultInfo.failedDetails && resultInfo.failedDetails.length > 0">
          <div
            class="fail-info"
            v-for="(item, i) in resultInfo.failedDetails"
            :key="i"
          >
            {{ (i + 1) + "、" + item }}
          </div>
        </div>
      </div>
    </template>
    <div slot="footer" class="dialog-footer">
      <el-button size="small" @click="close">关闭</el-button>
    </div>
  </el-dialog>
</template>
<script>
import {
  billSummaryImportLogisticsCostApi,
  billSummaryDownTemplateApi
} from "@/api/billManage/billSummary";

export default {
  name: "ImportLogisticsCostDialog",
  props: {
    show: Boolean
  },
  data() {
    return {
      loading: false,
      formData: {},
      rules: {},
      fileList: [],
      resultInfo: null
    };
  },
  watch: {
    show(val) {
      if (!val) {
        this.fileList = [];
        this.resultInfo = null;
      }
    }
  },
  methods: {
    handleDownTemplate() {
      billSummaryDownTemplateApi().then(res => {
        this.exportFile(res, "导入运费成本模板.xlsx", "application/vnd.ms-excel");
      });
    },
    handleUploadError() {
      this.$message({
        type: "error",
        message: "上传失败"
      });
    },
    upload(file) {
      const formData = new FormData();
      formData.append("file", file.file);
      this.loading = true;
      billSummaryImportLogisticsCostApi(formData)
        .then(res => {
          this.resultInfo = res.data || {};
          const failed = this.resultInfo.failedNum || 0;
          const success = this.resultInfo.successNum || 0;
          if (failed === 0 && success > 0) {
            this.$message.success(`导入成功 ${success} 条`);
          } else if (success > 0) {
            this.$message.warning(`部分成功：成功 ${success} 条，失败 ${failed} 条`);
          } else if (failed > 0) {
            this.$message.error(`导入失败 ${failed} 条`);
          }
        })
        .finally(() => {
          this.loading = false;
        });
    },
    handleDownloadReport() {
      if (!this.resultInfo || !this.resultInfo.reportURL) {
        this.$message.warning("暂无导入报告");
        return;
      }
      const link = document.createElement("a");
      link.href = this.resultInfo.reportURL;
      link.download = "导入报告.xlsx";
      link.style.display = "none";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    },
    close() {
      this.$emit("update:show", false);
      this.$emit("close");
    }
  }
};
</script>
<style lang="scss" scoped>
.tips {
  display: flex;
  align-items: center;
}
.form {
  padding-top: 26px;
}
.section {
  margin-bottom: 40px;
  .section-result {
    position: relative;
    padding-left: 14px;
    font-size: 14px;
    line-height: 22px;
    color: #303133;
    &::before {
      content: "";
      position: absolute;
      left: 0;
      top: 4px;
      width: 4px;
      height: 14px;
      background: #409eff;
      border-radius: 1px;
    }
  }
}
.success-text,
.error-text,
.report-link {
  font-size: inherit;
  line-height: inherit;
  vertical-align: baseline;
}
.report-link {
  color: #409eff;
  cursor: pointer;
  &:hover {
    opacity: 0.85;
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
::v-deep .el-dialog__body {
  padding: 20px 20px 10px 20px;
}
</style>
