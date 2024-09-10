import InputNumber from "@/components/InputNumber";
export default {
  components: { InputNumber },
  data() {
    return {};
  },
  props: {
    formData: {
      type: [Object, Array],
      default() {
        return {};
      }
    },
    type: {
      type: String,
      default: "add"
    }
  },
  watch: {},

  methods: {
    vaildForm() {
      console.log("开始校验");
      let result = false;
      this.$refs.form.validate(valid => valid && (result = true));
      console.log("校验结束");
      return result;
    }
  }
};
