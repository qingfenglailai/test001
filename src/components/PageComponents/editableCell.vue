<!--可编辑输入框-->
<template>
  <div style="cursor: pointer;display: flex;align-items: center;justify-content: center;">
    <div v-if="cellType === 'input'">
      <el-input
        ref="inputRef"
        v-if="editable"
        v-model="inputValue2"
        :placeholder="placeholder"
        :size="size"
        :type="type"
        :min="type === 'number' ? minNumber : undefined"
        :max="type === 'number' ? maxNumber : undefined"
        :step="type === 'number' ? step : undefined"
        :readonly="readonly"
        :disabled="disabled"
        :autosize="autosize"
        :autofocus="autofocus"
        :clearable="isClear"
        @input="handleInput"
        @change="handleChange"
        @blur="handleBlur"
        @clear="handleClear"
        v-trim="isTrim"
        @focus="handleFocusInp"
      />
    </div>
    <div v-if="cellType === 'select'">
      <el-select
        ref="inputRef"
        v-model="inputValue2"
        v-if="editable && hasEditPermission"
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

    <span v-if="(!editable || readonly) && isOverflowHidden" class="cellspan-p display-inline-block"
          :title="isOverflowHidden && inputValue2"
          @dblclick="!readonly && hasEditPermission && handleDbClick()">
              {{ formatSpanValue(inputValue2) }}
    </span>

    <!-- <el-tooltip
      v-if="!editable || readonly"
      :content="formatSpanValue(inputValue2)"
      placement="top"
      :disabled="!multilineDisplay || !inputValue2">
      <span
        :class="[multilineDisplay ? 'cellspan-multiline' : 'cellspan-p', 'display-inline-block']"
        :style="multilineDisplay ? { '-webkit-line-clamp': maxLines } : {}"
        @dblclick="!readonly && hasEditPermission && handleDbClick()">
        {{ formatSpanValue(inputValue2) }}
      </span>
    </el-tooltip> -->
    <el-tooltip
      v-if="(!editable || readonly) && !isOverflowHidden"
      :content="formatSpanValue(inputValue2)"
      placement="top"
      :disabled="!isContentOverflow">
      <span
        ref="contentSpan"
        :class="[multilineDisplay ? 'cellspan-multiline' : 'cellspan-p', 'display-inline-block']"
        :style="multilineDisplay ? { '-webkit-line-clamp': maxLines } : {}"
        @dblclick="!readonly && hasEditPermission && handleDbClick()">
        {{ formatSpanValue(inputValue2) }}
      </span>
    </el-tooltip>

    <div v-if="isEditButton && editable" style="margin-left: 5px;">
      <i class="el-icon-success" style="color: #67C23A;" @click.stop="handleSubConfirm"></i>
      <i class="el-icon-error" style="color: #909399;" @click.stop="handleSubCancel"></i>
    </div>
  </div>
</template>

<script>
import {moneyFilters } from '@/utils/formatMoney'
import store from '@/store'
export default {
  name: "EditableCell",
  props:{
    placeholder:{
      type: String,
      default: '请输入',
    },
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
    minNumber: Number,
    maxNumber: Number,
    step: {
      type: [String, Number],
      default: 0.1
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
    },
    // 权限标识
    permission: {
      type: [String, Array],
      default: ()=> null
    },
    // 是否开启 span 格式化
    isFormat:{
      type: Boolean,
      default: false
    },
    // 格式化类型，目前是用了的金额: money，后续可以再加
    formatType:{
      type: String,
      default: ''
    },
    // 金额类型
    moneyType: {
      type: String,
      default: 'money'
    },
    // 小数位数 = 金额
    pointObject:{
      type: Object,
      default: ()=>{
        return {
          isSet: false, // 是否设置
          pointLength: 2, // 小数位数,
          isPlenBySelf: false, // 是否自定义小数位数
        }
      }
    },

    // 多行显示模式：false-单行显示（默认），true-多行显示
    multilineDisplay: {
      type: Boolean,
      default: false
    },
    // 多行显示时的最大行数
    maxLines: {
      type: Number,
      default: 3
    },

    // 是否开启超出隐藏
    isOverflowHidden:{
      type: Boolean,
      default: false
    },
    // 是否开启 失焦为空时 还保持 输入状态
    isEmptToInput:{
      type: Boolean,
      default: false
    },
    // 是否开启输入值首尾空格trim
    isTrim:{
      type: String,
      default: 'noIsTrim'
    },
  },

  computed: {
    // 检查是否有编辑权限
    hasEditPermission() {
      if (!this.permission) return true;
      const permissions = this.getPermissions();
      // 如果 permissions 权限信息是 字符串的'*:*:*' 或者 数组类型中包含'*:*:*' 默认返回true
      const isfirsPreList = Array.isArray(permissions) ? permissions : [permissions];
      for(let i = 0; i < isfirsPreList.length; i++){
        if(isfirsPreList[i] === '*:*:*'){
          return true;
        }
      }
      const requiredPermissions = Array.isArray(this.permission) ? this.permission : [this.permission]
      return requiredPermissions.some(perm => permissions.includes(perm))
    },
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

        };
        this.checkContentOverflow();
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
    },


    // --新增：监听多行显示模式变化
    multilineDisplay() {
      this.checkContentOverflow();
    },

    maxLines() {
      this.checkContentOverflow();
    }
  },
  data(){
    return {
      isPointLength: true,
      editable: false, // 是否可编辑
      inputValue2: '',
      oldResult: null,
      initialValue: '', // 下拉框打开时的初始值
      isContentOverflow: false, // 内容是否溢出
    }
  },
  methods:{
    // 直接编辑内容值: 用于解决 监听 old === new 更新短路问题
    handleEditValue(val){
      this.inputValue2 = val;
    },

    // 格式化展示 span内容
    formatSpanValue(val){
      if(!this.isFormat){
        return  val
      }
      // 格式方式为金额 默认基础格式
      if(this.formatType === 'money'){
        if(this.pointObject.isSet){
          const forms = JSON.parse(JSON.stringify(this.pointObject));
          if(forms.isPlenBySelf){
            const nums = this.formatNumber(val);
            forms.pointLength = nums;
          }
          return  moneyFilters[this.moneyType](val, forms.pointLength)
        }else {
          return  moneyFilters[this.moneyType](val)
        }
      }
      if(this.formatType === 'number'){
        if(this.pointObject.isSet){
          const forms = JSON.parse(JSON.stringify(this.pointObject));
          if(forms.isPlenBySelf){
            const nums = this.formatNumber(val);
            forms.pointLength = nums;
          }
          return  moneyFilters['numbers'](val, forms.pointLength)
        }else {
          return  moneyFilters['numbers'](val)
        }
      }
    },
// 获取小数点位数
    formatNumber(num) {
      const decimalPlaces = (num.toString().split(".")[1] || "").length;
      return decimalPlaces;
    },

    // 获取当前客户权限
    getPermissions(){
     return store.state.user.permissions || ['*:*:*'];
    },

    handleDbClick(){
      this.editable = true;
      let _this = this;
      this.$emit('editStart', true);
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
    handleBlur(event){
      // 失焦时进行最终验证和修正
      if (this.type === 'number') {
        this.validateAndCorrectValue(event.target.value)
      }
      // 当出现isEditButton = true 时 由按钮关闭
      if(!this.isEditButton){
        this.editable = false;
      }
      const rawBeforePlaceholder = this.inputValue2;
      if(!this.inputValue2){
        this.inputValue2 = this.defaultTxt;

      }
      // 用户清空时仍展示占位符，但回传空字符串，避免父组件把占位符当成业务值（如内部备注无法保存为空）
      const blurEmitVal =
        rawBeforePlaceholder === '' || rawBeforePlaceholder === null || rawBeforePlaceholder === undefined
          ? ''
          : rawBeforePlaceholder;

      // 开启 失焦为空时 还保持 输入状态时保持 输入框
      if(this.isEmptToInput && !this.inputValue2){
        this.editable = true;
      }

      this.$emit('hdBlur', blurEmitVal);
      // let rowInfoObj = this.rowItemObj;
      // rowInfoObj[this.rowKeyName] = this.inputValue2

    },
    handleFocusInp(){
      this.$emit('hdFocus', this.inputValue2);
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
    handleInput(value){
      // this.$emit('hdInput', this.inputValue2);
      // 对于数字类型，实时验证
      if (this.type === 'number') {
        this.validateNumberRange(value)
      }

      this.$emit('hdInput', {
        value: this.inputValue2,
        item: this.oldResult
      });
    },
    validateNumberRange(value) {
      const numValue = parseFloat(value)

      if (isNaN(numValue)) return

      // 检查范围但不立即修正，只给出提示
      if (this.minNumber !== undefined && numValue < this.minNumber) {
        this.$message.warning(`输入值不能小于 ${this.minNumber}`)
      }

      if (this.maxNumber !== undefined && numValue > this.maxNumber) {
        this.$message.warning(`输入值不能大于 ${this.maxNumber}`)
      }
    },

    validateAndCorrectValue(value) {
      const numValue = parseFloat(value)

      if (isNaN(numValue)) return

      let correctedValue = numValue
      let hasChanged = false

      // 修正超出范围的值
      if (this.minNumber !== undefined && numValue < this.minNumber) {
        correctedValue = this.minNumber
        hasChanged = true
      }

      if (this.maxNumber !== undefined && numValue > this.maxNumber) {
        correctedValue = this.maxNumber
        hasChanged = true
      }
      // 如果值被修正，更新输入框
      if (hasChanged) {
        this.inputValue2 = correctedValue + '';
      }
    },
    // input change事件
    handleChange(value){
      if (this.type === 'number') {
        this.validateNumberRange(value)
      }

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
    // 检测内容是否溢出
    checkContentOverflow() {
        this.$nextTick(() => {
          const span = this.$refs.contentSpan;
          if (!span || !this.multilineDisplay) {
            this.isContentOverflow = false;
            return;
          }

          // 检测是否超出指定行数
          const lineHeight = parseFloat(getComputedStyle(span).lineHeight);
          const maxHeight = lineHeight * this.maxLines;
          this.isContentOverflow = span.scrollHeight > maxHeight;
        });
      },
  },

};
</script>

<style scoped lang="scss">
.cellspan-p{
  width: 100%;
  min-height: 23px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  vertical-align: middle;
}


// 新增：多行显示样式
.cellspan-multiline {
  width: 100%;
  min-height: 25px;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  word-break: break-word;
  white-space: normal;  /* 允许换行 */
  line-height: 16px;
  vertical-align: middle;
}
</style>
