<template>
  <el-dialog
    :title="title"
    :visible="show"
    append-to-body
    :before-close="handleClose"
    :width="width"
  >

  </el-dialog>
</template>

<script>
export default {
  name: "Match1688Dialog",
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
    },

  },
  data() {
    return {
        dialogTitle: "配对1688商品信息",
        productImage: "",
        productName: "",
        productCode: "",
        colorOptions: ["黑色", "灰色", "棕色", "藏青"],
        sizeOptions: ["均码", "S", "M", "L", "XL", "XXL"],
        selectedColor: "灰色",
        selectedSize: "均码",
    };
  },
  watch: {
    show(val) {
      if (val) {
        this.initData();
      }
    }
  },
  methods: {
    handleSave() {
      this.$emit("save");
    },
    handleClose() {
      this.$emit("update:show", false);
    },

  }
};
</script>

<style scoped lang="scss">
.formbox {
  width: 90%;
}

</style>