<!--导入更新报价-->
<template>
  <el-dialog
    :title="title"
    :visible="show"
    append-to-body
    :before-close="close"
    :width="width"
  >
    <div class="tips tipbox">
      注意：请通过下载指定excel模板《<el-link
        type="primary"
        @click="handleExcelOutEx"
        >报价模板</el-link
      >》导入
    </div>
    <el-form
      ref="form"
      :model="formData"
      :rules="rules"
      label-width="80px"
      class="formbox"
    >
      <el-form-item label="客户" prop="cusId">
        <el-select
          v-model="formData.cusId"
          clearable
          filterable
          placeholder="请选择客户"
          class="width100"
          @clear="handleClearCus"
          @change="handleCgCus"
        >
          <el-option
            v-for="(item, index) in cusOptions"
            :key="index"
            :label="item.cusCode"
            :value="item.id"
          >
          </el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="采购备注" prop="comment" v-if="quotationType == '1'">
        <el-input
          type="textarea"
          :rows="5"
          placeholder="请输入内容"
          v-model="formData.comment"
        >
        </el-input>
      </el-form-item>
      <el-form-item label="上传文件">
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
    <span slot="footer" class="dialog-footer">
      <el-button @click="close">取 消</el-button>
      <el-button type="primary" @click="save">确认</el-button>
    </span>
  </el-dialog>
</template>
<script>
import { downloadNewNumberTemplate } from "@/api/afterSalesManage/afterSales";
import { quotationImport } from "@/api/productLib/quotation";
import { listMerchantApi } from "@/api/pub/pubApi";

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
    title: {
      type: String,
      default: "导入更新报价"
    },
    width: {
      type: String,
      default: "800px"
    },
    quotationType: {
      type: String,
      default: "1"
    }
  },
  watch: {
    show(val) {
      this.$nextTick(() => {
        this.$refs.form && this.$refs.form.resetFields();
      });
    }
  },
  methods: {
    close() {
      this.$emit("update:show", false);
    },
    save() {
    }
  },
  data() {
    return {
      loading: false,
      formData: {
        cusCode: "", // 客户编码中文
        cusId: "", // 客户编码英文
        comment: "" // 备注
      },
      rules: {
        cusId: [{ required: true, message: "请选择客户", trigger: "change" }]
      },
      fileList: [], // 文件
      paginationData: {
        page: 1,
        size: 20,
        total: 0
      },
      resultInfo: null,
      maxSize: 10,
      cusOptions: [] // 客户列表
    };
  },
  watch: {
    show(val) {
      if (val) {
        this.getMerchantOptions();
      }
      if (!val) {
        this.fileList = [];
        this.resultInfo = null;
      }
    }
  },
  methods: {
    // 下载指定模板
    handleExcelOutEx() {
      downloadNewNumberTemplate().then(res => {
        this.exportFile(res, "报价单导入模板.xlsx", "application/vnd.ms-excel");
      });
    },
    handleBeforeUpload(file) {
      if (this.formData.cusId == "") {
        this.$refs.form.validate();
        this.$message.warning("客户不能为空");
        return false;
      }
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
      formData.append("cusCode", this.formData.cusCode);
      formData.append("cusId", this.formData.cusId);
      formData.append("comment", this.formData.comment);
      this.loading = true;
      quotationImport(formData)
        .then(res => {
          this.resultInfo = res.data;
        })
        .finally(() => {
          this.loading = false;
        });
    },
    save() {
      this.$refs["form"].validate(valid => {
        if (valid) {
          // this.$refs.upload.submit();
          // this.close();
          // this.$emit("save");
        } else {
          this.$message.warning("请完善必填项");
          return false;
        }
      });
    },
    close() {
      Object.keys(this.formData).forEach(key => {
        this.formData[key] = "";
      });
      this.fileList = [];
      this.$emit("update:show", false);
    },
    // 获取商户列表
    getMerchantOptions() {
      listMerchantApi().then(res => {
        this.cusOptions = res.data;
      });
    },
    // 客户下拉切换
    handleCgCus(val) {
      this.cusOptions.forEach(e => {
        if (e.id === val) {
          this.formData.cusCode = e.cusCode;
        }
      });
    },
    // 清空
    handleClearCus() {
      this.formData.cusCode = "";
      this.formData.cusId = "";
    }
  }
};
</script>

<style scoped lang="scss">
.tipbox {
  margin-bottom: 10px;
}
.formbox {
  box-sizing: border-box;
  padding: 0 60px 0 0;
}
</style>
