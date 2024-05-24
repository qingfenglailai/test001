<template>
  <div class="checkDialog">
    <el-dialog
      :title="title"
      width="600px"
      top="30vh"
      :visible.sync="dialogVisible"
      :before-close="handleClose"
      :close-on-click-modal="false"
    >
      <el-form
        :rules="rules"
        ref="queryForm"
        :model="formDate"
        label-width="110px"
      >
        <div class="top_tip">批量添加国家地区邮编</div>
        <el-form-item label="模版文件:">
          <el-button type="text" @click="excelDown"
            >批量添加国家地区邮编模版.xls</el-button
          >
          (点击文件名，下载模板)
        </el-form-item>
        <el-form-item label="文件导入:" prop="file">
          <input
            type="file"
            ref="fileInput"
            @change="handleFileUpload"
            accept="application/vnd.ms-excel, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
          />
          <div>仅能选择excel类型文件</div>
        </el-form-item>
        <el-form-item label="国家：" prop="countryCode">
          <el-select
            style="width: 220px"
            v-model="formDate.countryCode"
            placeholder="请选择国家"
            size="small"
            clearable
            filterable
          >
            <el-option
              v-for="item in countryList"
              :key="item.countryCode"
              :label="item.countryCode"
              :value="item.countryCode"
            >
              <span style="float: right; color: #8492a6; font-size: 13px">{{
                item.countryNameCN
              }}</span>
              <span style="float: left">{{ item.countryCode }}</span>
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="运费模板：" prop="tplId">
          <el-select
            v-model="formDate.tplId"
            filterable
            size="small"
            clearable
            placeholder="请选择运费模板"
          >
            <el-option
              v-for="item in shipList"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            >
            </el-option>
          </el-select>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="handleClose">取 消</el-button>
        <el-button :loading="loading" type="primary" @click="submitForm"
          >确认</el-button
        >
      </span>
    </el-dialog>
  </div>
</template>

<script>
import { getUpdateExcel, updateExcel } from "@/api/freight/region.js";

export default {
  props: ["countryList", "shipList"],
  components: {},
  data() {
    return {
      loading: false,
      title: "批量添加国家地区邮编",
      dialogVisible: false,
      file: null,
      formDate: {
        tplId: "",
        countryCode: ""
      },
      rules: {
        tplId: [
          { required: true, message: "请选择运费模版", trigger: "change" }
        ],
        countryCode: [
          { required: true, message: "请选择国家代码", trigger: "change" }
        ]
      }
    };
  },

  methods: {
    async excelDown() {
      const data = await getUpdateExcel();
      let blob = new Blob([data], {
        // type: 'application/actet-stream;charset=utf-8'
        type: "application/vnd.ms-excel"
      }); // 构造一个blob对象来处理数据，并设置文件类型
      console.log(blob);
      let a = document.createElement("a"); // 生成一个a标签
      let href = window.URL.createObjectURL(blob); //创建下载的链接
      a.href = href; //指定下载链接
      a.download = "mch_region.xls"; //指定下载文件名
      // a.setAttribute('download', 'fileName')
      document.body.appendChild(a); //把a标签加到页面中
      a.click(); //触发a标签下载
      document.body.removeChild(a); //下载完成移除元素
      window.URL.revokeObjectURL(href); //释放掉blob对象
    },
    handleFileUpload(event) {
      const file = event.target.files[0]; // 获取文件
      this.file = file;
    },
    handleClose() {
      if (this.loading) {
        this.$message.info("正在上传中，请稍等！");
        return;
      }
      this.$refs.fileInput.value = "";
      this.dialogVisible = false;
    },
    open() {
      this.dialogVisible = true;
    },
    async submitForm() {
      if (!this.file) {
        this.$message.info("请选择一个文件");
        return;
      }

      try {
        this.loading = true;
        await this.$refs.queryForm.validate();
        const formData = new FormData(); // 创建FormData对象
        formData.append("file", this.file); // 添加文件到formData对象中

        const { tplId, countryCode } = this.formDate;
        this.$message.info("正在上传");

        const data = await updateExcel(formData, countryCode, tplId);
        this.$message.success("上传成功");
        console.log(data);
        this.loading = false;
        this.handleClose();
        this.$emit("init");
      } catch (error) {
        this.$message.error("上传失败");
      }
    }
  }
};
</script>

<style lang="scss" scoped>
.top_tip {
  margin: 0 0 0 37px;
  font-size: 15px;
  color: #f00;
}
</style>
