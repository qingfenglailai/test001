<!--input图片检索-->
<template>
<div>
  <el-input
    v-model.trim="valueInfo"
    :placeholder="placeholder"
    :clearable="isClearable"
    :size="size"
    @keyup.enter.native="callbackValinfo"
  >
<!--    <el-button slot="append" size="small" icon="el-icon-camera-solid" class="bgbutton"></el-button>-->
    <template slot="append">
      <el-upload
      class="upload-demo"
      :action="uploadImgUrl"
      accept="image/png,image/jpg,image/jpeg"
      :on-change="handlePreview"
      name="file"
      :headers="headers"
      :file-list="fileList"
      :limit="1">
        <el-button size="small" icon="el-icon-camera-solid" class="bgbutton"></el-button>
    </el-upload>
    </template>
  </el-input>
  <div class="imgbox" v-if="priviewImgInfo.url">
    <i class="el-icon-error erricon-box" @click="handleRemove"></i>
    <el-image
      class="width100 height100"
      :src="priviewImgInfo.url"
      :preview-src-list="priviewImgInfo.srcList">
    </el-image>
  </div>
</div>
</template>
<script>
import {
  getToken
} from "@/utils/auth";

export default {
  name: "searchByImg",
  props: {
    inputValue:{
      type: String,
      default: ''
    },
    placeholder:{
      type: String,
      default: '请输入'
    },
    isClearable:{
      type: Boolean,
      default: true
    },
    size:{
      type: String,
      default: 'small'
    },

  },
  data(){
    return {
      uploadImgUrl: process.env.VUE_APP_BASE_API + "/system/images/upload", // 上传的图片服务器地址
      headers: {
        Token:  getToken()
      },
      valueInfo: '',
      fileList: [],
      priviewImgInfo:{
        url: 'https://dropshipchinapro.oss-us-east-1.aliyuncs.com/2025/02/24/6e3abd6b-f45a-459b-9a2a-202fe059faf4.jpg',
        srcList: ['https://dropshipchinapro.oss-us-east-1.aliyuncs.com/2025/02/24/6e3abd6b-f45a-459b-9a2a-202fe059faf4.jpg']
      }
    }
  },
  watch:{
    inputValue: {
      handler(val) {
        this.valueInfo = val;
      },
      immediate: true
    }
  },
  methods: {
    callbackValinfo(){},
    handleRemove(){
      this.priviewImgInfo.srcList = [];
      this.priviewImgInfo.url = '';
      this.fileList = [];
    },
    handlePreview(file, fileList){
      if(file.status === 'fail'){
        this.$message.error('上传失败');
        return;
      }
      if(file.status === 'success'){
        this.priviewImgInfo.srcList = [file.response.data];
        this.priviewImgInfo.url = file.response.data;
        this.$emit('imgSrcHandle', this.priviewImgInfo.urlsrcList);
      }
      console.log(file, fileList);
    },
  }
};
</script>

<style
  scoped
  lang="scss">
.imgbox{
  position: fixed;
  right: 1vw;
  top: 10.5vh;
  width: 120px;
  height: 120px;
  box-sizing: border-box;
  display: inline-block;
}
.bgbutton{
  background-color: #f5f7fa !important;
  padding: 6px 15px !important;
  ::v-deep .el-icon-camera-solid:before{
    font-size: 16px;
  }
}
.upload-demo{
  ::v-deep .el-upload-list{
    display: none;
  }
}
.erricon-box{
  position: absolute;
  top: -10px;
  left: -10px;
  color: #f56c6c;
  z-index: 999;
  font-size: 20px;
  cursor: pointer;
}
</style>
