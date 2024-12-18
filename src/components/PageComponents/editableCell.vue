<!--可编辑输入框-->
<template>
  <div class="width100" style="cursor: pointer;">
    <el-input
      ref="inputRef"
      v-if="editable"
      v-model="inputValue2"
      :size="size"
      :type="type"
      :readonly="readonly"
      :disabled="disabled"
      :autosize="autosize"
      :autofocus="autofocus"
      @input="handleInput"
      @change="handleChange"
      @blur="handleBlur"
    />
    <span v-else class="cellspan-p display-inline-block" @dblclick="handleDbClick">{{ inputValue2 }}</span>
  </div>
</template>

<script>
export default {
  name: "EditableCell",
  props:{
    inputValue: {
      type: [String, Number],
      default: ''
    },
    rowItemObj:{
      type: Object,
      default: ()=>{}
    },
    rowKeyName:{
      type: String,
      default: ''
    },
    size:{
      type: String,
      default: 'small'
    },
    type:{
      type: String,
      default: 'text'
    },
    autosize:{
      type: [Object, Boolean],
      default: false
    },
    autofocus: {
      type: Boolean,
      default: false
    },
    readonly:{
      type: Boolean,
      default: false
    },
    disabled:{
      type: Boolean,
      default: false
    }
  },

  watch:{
    inputValue:{
      handler(ne, oe){
        this.inputValue2 = ne;
      },
      deep:true,
      immediate: true
    }
  },
  data(){
    return {
      editable: false, // 是否可编辑
      inputValue2: '',
      oldResult: null,
    }
  },

  methods:{
    handleDbClick(){
      this.editable = true;
      this.$nextTick(()=>{
        this.$refs.inputRef.focus();
        if(this.rowItemObj){
          this.oldResult = JSON.parse(JSON.stringify(this.rowItemObj));
        }

      })
    },
    handleBlur(){
      this.editable = false;
      // this.inputValue = this.inputValue2;
      this.$emit('hdBlur', this.inputValue2);
      // let rowInfoObj = this.rowItemObj;
      // rowInfoObj[this.rowKeyName] = this.inputValue2

    },
    // input输入事件
    handleInput(){
      // this.$emit('hdInput', this.inputValue2);
      this.$emit('hdInput', {
        value: this.inputValue2,
        item: this.oldResult
      });
    },
    // input change事件
    handleChange(){
      this.$emit('hdChange', this.inputValue2);
    }
  },
  mounted() {

  }
};
</script>

<style scoped lang="scss">
.cellspan-p{
  width: 100%;
  min-height: 25px;
}
</style>
