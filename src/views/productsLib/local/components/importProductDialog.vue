<template>
  <el-dialog
    title="导入产品"
    :visible="show"
    append-to-body
    :before-close="close"
    width="800px"
  >
    <div class="tips">
      注意：请下载指定excel模板《<el-link
        href="https://dropshipchinapro.oss-us-east-1.aliyuncs.com/2024/09/11/f6ffa0a0-89d2-4688-b5dd-525ac0586b2e.xls"
        :underline="false"
        type="primary"
      >
        下载导入模板 </el-link
      >》导入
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
      <!-- <div class="section">
        <div class="section-title">导入明细</div>
        <el-table :data="data">
          <el-table-column
            label="sku编码"
            prop="sku"
            show-overflow-tooltip
            min-width="120"
          />
          <el-table-column
            label="产品名称"
            prop="email"
            min-width="120"
            :show-overflow-tooltip="true"
          />
          <el-table-column
            label="产品分类"
            prop="email"
            min-width="120"
            :show-overflow-tooltip="true"
          />
          <el-table-column
            label="跟进人"
            prop="email"
            min-width="120"
            :show-overflow-tooltip="true"
          />
          <el-table-column
            label="开发人"
            prop="email"
            min-width="120"
            :show-overflow-tooltip="true"
          />
          <el-table-column
            label="导入时间"
            prop="email"
            min-width="150"
            :show-overflow-tooltip="true"
          />
        </el-table>
        <pagination
          v-if="paginationData.total > 0"
          :total="paginationData.total"
          :page.sync="paginationData.current"
          :limit.sync="paginationData.size"
          @pagination="paginationChange"
        />
      </div> -->
    </template>

    <!-- <div slot="footer">
      <el-button type="default" size="mini" @click="close">放弃导入</el-button>
      <el-button
        type="primary"
        size="mini"
        @click="save"
        :loading="saveLoading"
      >
        确认提交
      </el-button>
    </div> -->
  </el-dialog>
</template>
<script>
import _ from "lodash";
import { productLocalProductInput } from "@/api/productLib/index";
export default {
  name: "EditDialog",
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
    show(val) {
      if (!val) {
        this.fileList = [];
        this.resultInfo = null;
      }
    }
  },
  mounted() {},
  methods: {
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
      productLocalProductInput(formData)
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
