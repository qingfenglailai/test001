<template>
  <el-input
    type="number"
    :value="value"
    @input="input"
    v-bind="$attrs"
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
    }
  },
  methods: {
    input(value) {
      this.$emit("input", +(+value).toFixed(this.decimalLength));
    }
  }
};
</script>

<style></style>
