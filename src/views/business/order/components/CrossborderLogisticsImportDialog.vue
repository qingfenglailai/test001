<template>
  <el-dialog
    title="导入/更新物流信息"
    :visible="show"
    append-to-body
    :before-close="close"
    width="800px"
  >
    <div class="tips">
      请下载模板填写后上传。模板字段：内部单号（或与店铺编号+线上单号二选一）、渠道编码、物流公司编码、国际运单号、PDF链接。
      <el-link type="primary" :underline="false" @click="handleDownloadTemplate">《聚水潭跨境物流导入模板》</el-link>
    </div>
    <el-form label-width="80px" class="form">
      <el-form-item label="上传文件">
        <el-upload
          ref="upload"
          action=""
          :file-list="fileList"
          :limit="1"
          :auto-upload="true"
          :http-request="upload"
          :on-error="handleUploadError"
          :on-remove="handleRemove"
        >
          <el-button slot="trigger" :loading="loading" size="small" type="primary">
            选取文件
          </el-button>
        </el-upload>
      </el-form-item>
    </el-form>
    <template v-if="resultInfo">
      <div class="section">
        <div class="section-title">
          导入结果（成功：
          <span class="success-text">{{ resultInfo.successNum || 0 }}</span>
          条，失败：
          <span class="error-text">{{ resultInfo.failedNum || 0 }}</span>
          条）
        </div>
        <div v-if="resultInfo.importPrompts" class="import-prompts">
          {{ resultInfo.importPrompts }}
        </div>
        <div class="section-content">
          <div
            v-for="(item, i) in resultInfo.failedDetails || []"
            :key="i"
            class="fail-info"
          >
            {{ i + 1 }}、{{ item }}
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
  downloadCrossborderLogisticsTemplateApi,
  importCrossborderLogisticsApi
} from "@/api/business/order";

export default {
  name: "CrossborderLogisticsImportDialog",
  props: {
    show: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      loading: false,
      fileList: [],
      resultInfo: null
    };
  },
  watch: {
    show(val) {
      if (!val) {
        this.reset();
      }
    }
  },
  methods: {
    reset() {
      this.resultInfo = null;
      this.loading = false;
      this.clearUploadFiles();
    },
    handleDownloadTemplate() {
      downloadCrossborderLogisticsTemplateApi()
        .then(res => {
          this.exportFile(
            res,
            "聚水潭跨境物流导入模板.xlsx",
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
          );
        })
        .catch(() => {
          this.$message.error("模板下载失败");
        });
    },
    handleUploadError() {
      this.$message.error("上传失败");
      this.clearUploadFiles();
    },
    handleRemove() {
      this.clearUploadFiles();
    },
    clearUploadFiles() {
      this.fileList = [];
      this.$nextTick(() => {
        if (this.$refs.upload) {
          this.$refs.upload.clearFiles();
        }
      });
    },
    upload(file) {
      const formData = new FormData();
      formData.append("file", file.file);
      this.loading = true;
      importCrossborderLogisticsApi(formData)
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
          this.$emit("import-success");
        })
        .finally(() => {
          this.loading = false;
          // 上传结束后清空文件列表，便于不关闭弹窗继续上传
          this.clearUploadFiles();
        });
    },
    close() {
      this.$emit("update:show", false);
    }
  }
};
</script>

<style lang="scss" scoped>
.tips {
  line-height: 1.6;
  color: #606266;
}
.form {
  padding-top: 16px;
}
.section {
  margin-top: 8px;
  .section-title {
    font-size: 14px;
    line-height: 36px;
    display: flex;
    align-items: center;
    flex-wrap: wrap;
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
}
.import-prompts {
  color: #e6a23c;
  margin: 0 0 8px 14px;
  font-size: 13px;
}
.success-text {
  color: #67c23a;
}
.error-text {
  color: #f56c6c;
}
.fail-info {
  color: #f56c6c;
  line-height: 1.8;
  padding-left: 14px;
}
</style>
