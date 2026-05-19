<template>
  <el-dialog
    :title="title"
    :visible="show"
    append-to-body
    :before-close="handleClose"
    :width="width"
  >
    <el-form
      ref="form"
      :model="formData"
      :rules="rules"
      label-width="100px"
      class="formbox"
      v-loading="saveLoading"
    >
      ComponentName
    </el-form>
    <div slot="footer">
      <el-button type="default" size="mini" @click="handleClose">取消</el-button>
      <el-button type="primary" size="mini" :loading="sureLoading" :disabled="sureLoading" @click="handleSave">确认</el-button>
    </div>
  </el-dialog>
</template>

<script>
export default {
  name: "ComponentName",
  props: {
    show: {
      type: Boolean,
      default: false
    },
    title: {
      type: String,
      default: "对话框标题"
    },
    width: {
      type: String,
      default: "600px"
    },
    sureLoading: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      saveLoading: false,
      formData: {
        
      },
      rules: {}
    };
  },
  methods: {
    handleSave() {
      this.$emit("save");
    },
    handleClose() {
      this.$emit("update:show", false);
    }
  }
};
</script>

<style scoped lang="scss">
.formbox {
  width: 90%;
}

</style>