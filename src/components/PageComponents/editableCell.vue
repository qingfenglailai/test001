<!--可编辑输入框-->
<template>
  <div style="cursor: pointer;display: flex;align-items: center;justify-content: center;">
    <div v-if="cellType === 'input'">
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
        :clearable="isClear"
        @input="handleInput"
        @change="handleChange"
        @blur="handleBlur"
        @clear="handleClear"
      />
    </div>
    <div v-if="cellType === 'select'">
      <el-select
        ref="inputRef"
        v-model="inputValue2"
        v-if="editable"
        placeholder="请选择"
        :disabled="disabled"
        clearable
        :multiple="isMultiple"
        :collapse-tags="isCollapseTags"
        :filterable="isFilterable"
        :size="size"
        @change="handleChangeBySelect"
        @visible-change="handleVisibleChange"
      >
        <el-option
          v-for="item in optionData"
          :key="item.id"
          :label="item.cusCode"
          :value="item.cusCode"
        />
      </el-select>
    </div>

    <span v-if="!editable || readonly" class="cellspan-p display-inline-block" @dblclick="!readonly && handleDbClick()">{{ inputValue2  }}</span>
    <div v-if="isEditButton && editable" style="margin-left: 5px;">
      <i class="el-icon-success" style="color: #67C23A;" @click.stop="handleSubConfirm"></i>
      <i class="el-icon-error" style="color: #909399;" @click.stop="handleSubCancel"></i>
    </div>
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
    },
    defaultTxt: {
      type: String,
      default: ''
    }, // 默认显示文本
    isEditButton:{
      type: Boolean,
      default: false
    }, // 是否显示编辑按钮
    isCopy:{
      type: Boolean,
      default: false
    }, // 输入框打开自动勾选内容
    isEditBout:{
      type: Boolean,
      default: false
    }, // 是否默认开启编辑
    cellType:{ // 单元格输入类型 默认input
      type: String,
      default: 'input'
    },
    isMultiple:{ // 是否开启多选
      type: Boolean,
      default: false
    },
    isFilterable:{ // 是否开启检索
      type: Boolean,
      default: true
    },
    isCollapseTags:{ // 是否开启tag标签
      type: Boolean,
      default: false
    },
    optionData:{
      type: Array,
      default: ()=>[]
    },
    // 清空
    isClear:{
      type: Boolean,
      default: false
    },
    // 是否开启下拉不改值失 焦问题
    isSelectBlur:{
      type: Boolean,
      default: false
    }
  },

  watch:{
    inputValue:{
      handler(ne, oe){
        // 如果是input
        if(this.cellType === 'input'){
          this.inputValue2 = ne || this.defaultTxt;
        }else{
          let t = setTimeout(()=>{
            clearTimeout(t);
            this.inputValue2 = ne || this.defaultTxt;
          },400)

        }
      },
      deep:true,
      immediate: true
    },
    // 是否开启编辑
    isEditBout:{
      handler(ne, oe){
        this.editable = ne;
      },
      immediate: true
    }
  },
  data(){
    return {
      editable: false, // 是否可编辑
      inputValue2: '',
      oldResult: null,
      initialValue: '', // 下拉框打开时的初始值
    }
  },

  methods:{
    handleDbClick(){
      this.editable = true;
      let _this = this;
      this.$nextTick(()=>{
        this.$refs.inputRef.focus();
        if(this.defaultTxt && !this.inputValue){
          this.inputValue2 = '';
        }
        if(this.defaultTxt === '/' && this.inputValue === '/'){
          this.inputValue2 = '';
        }
        if(this.rowItemObj){
          this.oldResult = JSON.parse(JSON.stringify(this.rowItemObj));
        }
        // 如果开启了iscopy自动选中输入框内容并复制到剪贴板
        if(this.isCopy){
          this.$refs.inputRef.select();
          if (navigator && navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard
              .writeText(_this.$refs.inputRef.value)
              .then(() => {
                _this.$message.success("复制成功");
              })
              .catch(err => {
                _this.$message.error("复制失败: " + err);
              });
          } else {
            try {
              document.execCommand("copy");
              _this.$message.success("复制成功");
            } catch (err) {
              _this.$message.error("复制失败: " + err);
            }
          }
        }
        this.$emit('addDefault');
      })

    },
    handleBlur(){
      // 当出现isEditButton = true 时 由按钮关闭
      if(!this.isEditButton){
        this.editable = false;
      }
      if(!this.inputValue2){
        this.inputValue2 = this.defaultTxt;

      }

      // this.inputValue = this.inputValue2;
      this.$emit('hdBlur', this.inputValue2);
      // let rowInfoObj = this.rowItemObj;
      // rowInfoObj[this.rowKeyName] = this.inputValue2

    },
    // 下拉失焦
    handleBlurBySelect(){
      // 当出现isEditButton = true 时 由按钮关闭
      if(!this.isEditButton){
        this.editable = false;
      }
      if(!this.inputValue2){
        this.inputValue2 = this.defaultTxt;

      }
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
    },
    // 下拉change
    handleChangeBySelect(){
      let rowInfoObj = this.rowItemObj;
      rowInfoObj[this.rowKeyName] = this.inputValue2;
      this.handleBlurBySelect();
      this.$emit('hdChange', this.inputValue2);

    },
    // 单元格编辑确认按钮点击
    handleSubConfirm(){
      this.$emit('hdSubComfirm', this.inputValue2);
      this.editable = false;
    },
    handleSubCancel(){
      this.editable = false;
    },
    // 清除输入框内容
    handleClear(){
      this.$emit('handleClear')
    },
    // 处理下拉勾选不改变值 失焦问题
    handleVisibleChange(visible){
      if(!this.isSelectBlur){
        return
      }
      if (visible) {
        // 下拉框打开时记录初始值
        this.initialValue = this.inputValue2;
      } else {
        // 下拉框关闭时处理
        if (this.inputValue2 === this.initialValue) {
          this.handleBlurBySelect();
        }
      }
    },
  },
  mounted() {

  }
};
</script>

<style scoped lang="scss">
.cellspan-p{
  width: 100%;
  min-height: 25px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  vertical-align: middle;
}
</style>
