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
        href="https://element.eleme.io"
        target="_blank"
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
        <el-input v-model="formData.title"></el-input>
      </el-form-item>
    </el-form>
    <template v-if="true">
      <div class="section">
        <div class="section-title">
          上传结果（成功导入：<span class="success-text">12</span
          >条，失败导入：<span class="error-text">12</span>条）
        </div>
        <div class="section-content">
          <div class="fail-info">
            1、第2行：sku编码不能为空，产品名称不能为空
          </div>
        </div>
      </div>
      <div class="section">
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
      </div>
    </template>

    <div slot="footer">
      <el-button type="default" size="mini" @click="close">关闭</el-button>
      <el-button
        type="primary"
        size="mini"
        @click="save"
        :loading="saveLoading"
      >
        确认提交
      </el-button>
    </div>
  </el-dialog>
</template>
<script>
import _ from "lodash";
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
      saveLoading: false,
      formData: {},
      rules: {},
      paginationData: {
        page: 1,
        size: 20,
        total: 0
      }
    };
  },
  watch: {
    show(val) {}
  },
  mounted() {},
  methods: {
    paginationChange() {},
    save() {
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
