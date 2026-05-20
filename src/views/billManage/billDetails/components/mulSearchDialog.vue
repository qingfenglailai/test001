<template>
  <el-dialog
    :title="mulTitle"
    :visible="show"
    :before-close="close"
    width="500px"
  >
    <el-form
      ref="form"
      :model="formData"
      label-width="80px"
      label-position="top"
    >
      <el-form-item :label="labelText" prop="textareaVal">
        <el-input
          type="textarea"
          :rows="5"
          :readonly="saveLoading"
          v-model="formData.textareaVal"
          ref="textareaRef"
        ></el-input>
        <el-link type="warning" :underline="false"
          >{{tipText}}</el-link
        >
        <p v-show="mulTitle === '待出账订单'">
          订单数:
          {{computeOrderNum}}
        </p>
      </el-form-item>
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
export default {
  name: "EditDialog",
  props: {
    show: Boolean,
    mulTitle: {
      type: String,
      default: "批量查询"
    },
    textareaValF: {
      type: String,
      default: ""
    },
    dataObjF: {
      type: Object,
      default: () => ({})
    },
    labelText: {
      type: String,
      default: "请输入单号:"
    },
    tipText: {
      type: String,
      default: "提示：每行一个单号,换行输入或者逗号分隔多个单号:"
    },
    // 保存提示信息
    placeholdMsg: {
      type: String,
      default: ""
    }
  },
  data() {
    return {
      saveLoading: false,
      cloneFormData: {},
      formData: {
        textareaVal: ""
      }
    };
  },
  computed: {
    computeOrderNum() {
      if (this.formData.textareaVal) {
        // // 假设订单号用换行或逗号分隔
        // return this.formData.textareaVal.split(/[\n,]+/).filter(order => order.trim()).length;
        const cleanedText = this.formData.textareaVal.replace(/，/g, ',');
        const orders = cleanedText.split(/[\n,]+/).map(order => order.trim()).filter(order => order);
        const uniqueOrders = new Set(orders);
        return uniqueOrders.size;
      }
      return 0;
    }
  },
  mounted() {
    this.cloneFormData = this._.cloneDeep(this.formData);
  },
  watch: {
    show(val) {
      if (val) {
        this.reset();
        this.$nextTick(() => {
          this.$refs.textareaRef.focus();
          if(this.mulTitle === '待出账订单' && JSON.stringify(this.dataObjF) !== '{}'){
            this.formData.textareaVal = this.dataObjF.orders;
          } else {
            this.formData.textareaVal = '';
          }
          this.saveLoading = false;
        });
      }
    }
  },
  methods: {
    reset() {
      this.formData = this._.cloneDeep(this.cloneFormData);
    },
    save() {
      if (!this.formData.textareaVal) {
        // this.$message.warning(`${this.placeholdMsg? this.placeholdMsg : '请输入查询内容...'}`);
        this.$message({
          message: `${this.placeholdMsg? this.placeholdMsg : '请输入查询内容...'}`,
          type: 'warning',
          customClass: 'mulnotibox-content'
        })
        return;
      }
      // let str = this.formData.textareaVal.replace(/[，\n]/g, ',');
      // this.formData.textareaVal = str;

      // 处理输入框 去除前后空格,组装为,拼接
      let strplit = this.formData.textareaVal.split(' ').filter(item => item).join(',');
      const cleanedText = strplit.replace(/，/g, ',');
      const orders = cleanedText.split(/[\n,]+/).map(order => order.trim()).filter(order => order).join(',');
      this.saveLoading = true;
      this.$emit("save", orders);
    },
    close() {
      this.$emit("update:show", false);
    },
    closeLoading() {
      this.saveLoading = false;
    }
  }
};
</script>
<style lang="scss" scoped>
::v-deep.el-dialog__body {
  padding: 10px 20px 0 20px;
}
</style>
<style lang="scss">
.mulnotibox-content {
  z-index: 999999999999 !important;
}
</style>
