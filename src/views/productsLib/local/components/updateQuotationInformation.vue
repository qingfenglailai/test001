<template>
  <el-dialog
    title="更新报价模板"
    :visible="show"
    append-to-body
    :before-close="close"
    width="800px"
  >
    <div class="tips">
      注意：请通过下载指定excel模板《<el-link type="primary" @click="handleExcelOutEx">本地产品库报价模板</el-link>》导入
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
import { productLocalProductInputBillInfo, productLocalDownBillInfoTemplate } from "@/api/productLib/index";
export default {
  name: "updateQuotationInformation",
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
    };
  },
  watch: {
    show:{
      handler(val){
        if (val) {
          this.fileList = [];
          this.resultInfo = null;
        }
      },
      immediate: true
    }
  },
  mounted() {},
  methods: {
    // 下载指定模板
    handleExcelOutEx(){
      productLocalDownBillInfoTemplate().then(res=>{
        this.exportFile(res, "本地产品库报价模板.xlsx", "application/vnd.ms-excel");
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
      let _this = this;
      let formData = new FormData();
      formData.append("file", file.file);
      this.loading = true;
      this.$message.success("报价信息更新中，请稍后查看");
      this.close();
      let t = setTimeout(()=> {
        clearTimeout(t);
        productLocalProductInputBillInfo(formData)
          .then(res => {
            _this.resultInfo = res.data;
            _this.$notify({
              title: '成功',
              message: '报价信息更新成功',
              type: 'success'
            });
          })
          .catch(err => {
          _this.$notify({
            title: '失败',
            message: '报价信息更新失败',
            type: 'error'
          });
        })
          .finally(() => {
            _this.loading = false;
          })
        }, 200)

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
</style>
