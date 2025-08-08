<template>
  <el-input
    type="number"
    :size="size"
    title=""
    v-model="value2"
    @blur="hanleInput"
    :disabled="disabled"
    :readonly="readonly"
    @input="handleKeyboardInput"
    :min="min"
  >
    <template v-for="slotName in Object.keys($slots)" #[slotName]>
      <slot :name="slotName"></slot>
    </template>
  </el-input>
</template>

<script>
// 小数位数
export default {
  name: "InputNumber",
  props: {
    value: [String, Number],
    decimalLength: {
      type: Number,
      default: 2
    },
    min: {
      type: Number,
      default: 0
    },
    size: {
      type: String,
      default: "small"
    },
    // 数字类型
    numberType:{
      type: String,
      default: ''
    },
    disabled:{
      type: Boolean,
      default: false
    },
    readonly:{
      type: Boolean,
      default: false
    },
  },
  watch: {
    value: {
      handler(val, oleval) {
         this.value2 = val;
      },
      immediate: true,
      deep: true
    },
  },
  data(){
    return {
      value2: '',
      debounceTimer: null
    }
  },
  methods: {
    hanleInput(info) {
      if(this.value2){
        if(this.numberType !== 'integer'){
          this.value2 = Number(this.value2).toFixed(this.decimalLength);
        }else {
          this.value2 = Number(this.value2)
        }
        this.$emit("input", this.value2);
      }else {
        this.value2 = '0';
        this.$emit("input", this.value2);
      }

      // _this.$emit("input", _this.value2);
      // this.$emit("input", +(+value).toFixed(this.decimalLength));

    },
    // 当传入数字类型时, 开始调整输入类型
    handleKeyboardInput(val){
      if(this.numberType === 'integer'){
        this.value2 = val.replace(/[^\d]/g, '');
      }
    }
  }
};
</script>

<style></style>
