<template>
  <el-dialog
    title="生成账单提示"
    :visible="show"
    :before-close="close"
    width="500px"
  >
  <div>
    <span class="blueIcon" style="margin-bottom: 13px;"></span>
    <p style="display: inline-block; vertical-align: top;">
      <span style="display: inline-block;font-weight: 700;">生成账单结果：</span> 
      ( 成功：
      <strong style="color: #67c23a;"> {{billAns.successNum}}</strong> 条
      失败：
      <strong style="color: #f56c6c;"> {{billAns.failedNum}}</strong> 条 
      )
    </p>
  </div>
  <div v-show="billAns.failedNum > 0">
    <span class="blueIcon" style="margin-bottom: 13px;"></span>
    <p style="display: inline-block;font-weight: 700; vertical-align: top;">失败明细：</p>
    <div class="failedDetail">
      <div  v-for="item in billAns.failedDetails">
        <p style="color: #f56c6c;padding-left: 20px;">{{item}}</p>
      </div>
    </div>
  </div>
  <div slot="footer">
    <el-button type="default" size="mini" @click="close">关闭</el-button>
  </div>
  </el-dialog>
</template>
 
<script>

export default {
    data () {
      return {
      }
    },
    props:{
      show: Boolean,
      billAns: {
        type: Object,
        default:() => ({
          successNum: 0,
          failedNum: 0,
          failedDetails: []
        }),
      }
    },
    methods: {
      close(){
        // this.$emit('update:show',false)
        this.$emit('close')
      }
    },
    mounted () {
    },
    created () {
    },
}
</script>

<style lang="scss" scoped>
.blueIcon{
  display: inline-block;
  background-color: #409EFF;
  width: 4px;height: 18px;
  vertical-align: bottom;
  margin-right: 10px;
}
.failedDetail{
  max-height: 300px;
  overflow-y: scroll;
}
.failedDetail::-webkit-scrollbar {
  width: 4px;
  height: 5px; 
}
/* 定义滚动条轨道的颜色和背景 */
.failedDetail::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 4px;
}
/* 定义滚动条滑块的颜色和背景 */
.failedDetail::-webkit-scrollbar-thumb {
  background-color: #888;
  border-radius: 4px;
}
</style>
