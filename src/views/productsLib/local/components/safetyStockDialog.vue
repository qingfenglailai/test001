<template>
    <el-dialog
      :title="dialogTitle"
      :visible="show"
      append-to-body
      :before-close="close"
      width="800px"
    >
     <div class="tips">
       注意：请通过下载指定excel模板《<el-link type="primary" @click="handleExcelOutEx">{{downTemplateName}}</el-link>》导入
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
      <div slot="footer" class="dialog-footer">
        <el-button size="small"  @click="close">关闭</el-button>
      </div>
    </el-dialog>
  </template>
  <script>
  import { importSafetyStockApi,downloadSafetyStockTemplate } from "@/api/productLib/index";
  export default {
    name: "SafetyStockDialog",
    props: {
      show: Boolean,
      dialogTitle: {
        type: String,
        default: "更新安全库存"
      },
      downTemplateName: {
        type: String,
        default: "更新安全库存模板"
      },
      type: {
        type: String,
        default: "add"
      },
      data: Array
    },
    data() {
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
        // maxSize: 10,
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
    mounted() {},
    methods: {
      // 下载指定模板
      handleExcelOutEx(){
        downloadSafetyStockTemplate().then(res => {
            const fileName = `${this.downTemplateName}.xlsx`;
            this.exportFile(res, fileName, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
            this.$message.success('模板下载成功');
        }).catch(err => {
            console.error('下载模板失败:', err);
            // this.$message.error('模板下载失败，请重试');
        });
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
        importSafetyStockApi(formData)
          .then(res => {
            this.resultInfo = res.data;
          })
          .finally(() => {
            this.loading = false;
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
    display: flex;
    align-items: center;
    margin-bottom: 10px;
  }
  .form {
    //padding-top: 26px;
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

  ::v-deep .el-dialog__body{
      padding: 20px 20px 10px 20px;
  }
  </style>
