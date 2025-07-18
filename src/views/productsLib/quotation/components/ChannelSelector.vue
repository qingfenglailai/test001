<template>
  <div class="channel-selector-container">
    <!-- 搜索框 -->
    <el-input
      placeholder="请输入关键词"
      v-model="searchKeyword"
      class="search-input"
      clearable
    >
      <i slot="suffix" class="el-input__icon el-icon-search"></i>
    </el-input>

    <!-- 滚动区域 -->
    <div class="channel-list-wrapper">
      <el-radio-group v-model="selectedValue" class="radio-group">
        <el-radio
          v-for="(channel,index) in filteredChannels"
          :key="index"
          :label="channel.smCode"
          :disabled="!channel.canReach"
          class="radio-item"
        >
          {{ channel.smName }} --- {{ channel.smCode }}
          <span class="mgl-8" v-if="!channel.canReach">不可达</span>
          <span class="feeclass-span">运费：{{ channel.fee }}</span>
        </el-radio>
      </el-radio-group>
    </div>

    <!-- 底部按钮 -->
    <div class="dialog-footer">
      <el-button type="primary" size="small" @click="handleConfirm">确 定</el-button>
      <el-button size="small" @click="handleCancel">取 消</el-button>
    </div>
  </div>
</template>

<script>
export default {
  name: "ChannelSelector",
  props:{
    dataList:{
      type: [Array, null],
      default: ()=>[]
    },
    valueInfo:{
      type: String,
      default: ''
    }
  },
  data() {
    return {
      searchKeyword: "",
      selectedValue: null,
      channels: [],
    };
  },
watch:{
    dataList:{
      handler(newVal){
        this.channels = newVal;
      },
      immediate:true,
      deep:true
    }
},
  computed: {
    filteredChannels() {
      if (!this.searchKeyword) {
        return this.channels;
      }
      return this.channels.filter((channel) => {
        const keyword = this.searchKeyword.toLowerCase();
        const smName = channel.smName.toLowerCase();
        const smCode = channel.smCode ? channel.smCode.toLowerCase() : '';
        return smName.includes(keyword) || smCode.includes(keyword);
      });
    },
  },
  methods: {
    handleConfirm() {
      if (this.selectedValue === null) {
        this.$message.warning("请选择一个渠道");
        return;
      }
      const selectedChannel = this.channels.find(c => c.smCode === this.selectedValue);
      // 在这里可以触发一个事件，将选中的值传递给父组件
      this.$emit('changeSelectorConfirm', {type: 'confirm', value: selectedChannel});
      this.selectedValue = null;
      this.searchKeyword = '';
    },
    handleCancel() {
      this.selectedValue = null;
      this.searchKeyword = '';
      // 在这里可以触发一个事件，通知父组件取消了操作
      this.$emit('changeSelectorConfirm', {type: 'cancel', value: null});
    },
  },
};
</script>

<style scoped>
.channel-selector-container {
  width: 100%;
}

.search-input {
  margin-bottom: 15px;
}

.channel-list-wrapper {
  height: 300px;
  overflow-y: auto;
  margin-bottom: 15px;
}

/* 美化滚动条 */
.channel-list-wrapper::-webkit-scrollbar {
  width: 6px;
}
.channel-list-wrapper::-webkit-scrollbar-thumb {
  background: #dddee1;
  border-radius: 10px;
}
.channel-list-wrapper::-webkit-scrollbar-track {
  background: #fafafa;
  border-radius: 10px;
}

.radio-group {
  display: flex;
  flex-direction: column;
}

.radio-item {
  margin: 8px 0;
  display: block; /* 使每个选项单独一行 */
}

/* Element UI v2.13.0 之后支持 ::v-deep */
.radio-item ::v-deep .el-radio__label {
  color: #606266;
}
.radio-item.is-disabled ::v-deep .el-radio__label {
  color: #c0c4cc;
}

.dialog-footer {
  text-align: right;
}
.mgl-8{
  margin-left: 8px;
}
.feeclass-span{
  float: right;margin-right: 8px;color: #cccccc;font-size: 13px;
}
</style>
