<template>
  <el-dialog
    :title="type === 'add' ? '新增标签' : '编辑标签'"
    :visible="show"
    append-to-body
    :before-close="close"
    width="500px"
  >
    <el-form ref="form" :model="formData" :rules="rules" label-width="80px">
      <el-row>
        <el-col :span="24">
          <el-form-item label="标签名称" prop="labelType">
            <el-input v-model.trim="formData.labelType"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item label="标签内容" prop="labelName">
            <el-input
              type="textarea"
              :rows="5"
              v-model.trim="formData.labelName"
            ></el-input>
            <el-link type="warning" :underline="false"
              >提示：多个标签用英文“,”分隔</el-link
            >
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <div slot="footer">
      <el-button type="default" size="mini" @click="close">取消</el-button>
      <el-button type="primary" size="mini" @click="save" :loading="saveLoading"
        >确认</el-button
      >
    </div>
  </el-dialog>
</template>
<script>
import _ from "lodash";
import { productLocalLabelSave } from "@/api/productLib/index";
export default {
  name: "EditDialog",
  props: {
    show: Boolean,
    type: {
      type: String,
      default: "add"
    },
    data: Object
  },
  data() {
    return {
      saveLoading: false,
      formData: {
        labelType: "",
        labelName: ""
      },
      cloneFormData: {},
      rules: {
        labelType: [
          { required: true, message: "标签名称不能为空", trigger: "blur" },
          {
            max: 100,
            message: "标签名称最大字符数限制100个字符",
            trigger: "blur"
          }
        ],
        labelName: [
          { required: true, message: "标签内容不能为空", trigger: "blur" },
          {
            max: 500,
            message: "标签内容最大字符数限制500个字符",
            trigger: "blur"
          }
        ]
      }
    };
  },
  watch: {
    show(val) {
      if (val) {
        this.type === "edit" &&
          (this.formData = { ...this.formData, ...this.data });
      } else {
        this.reset();
      }
    }
  },
  mounted() {
    this.cloneFormData = _.cloneDeep(this.formData);
  },
  methods: {
    reset() {
      this.$refs.form.resetFields();
      this.formData = _.cloneDeep(this.cloneFormData);
    },
    save() {
      this.$refs["form"].validate(valid => {
        if (!valid) {
          return;
        }
        // 发送请求
        this.saveLoading = true;
        productLocalLabelSave(this.formData)
          .then(res => {
            this.$message.success("修改成功");
            this.close();
            this.$emit("save");
          })
          .finally(() => {
            this.saveLoading = false;
          });
      });
    },
    close() {
      this.$emit("update:show", false);
    }
  }
};
</script>
