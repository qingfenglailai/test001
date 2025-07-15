<!--报价系统图片上传组件-->
<template>
  <div class="component-upload-image">

    <el-upload
      ref="imguploadRef"
      :action="uploadImgUrl"
      list-type="picture-card"
      :limit="limit"
      :disabled="disabled"
      :accept="accept"
      :on-success="handleUploadSuccess"
      :before-upload="handleBeforeUpload"
      :on-error="handleUploadError"
      name="file"
      :file-list="innerFileList"
      :headers="headers"
      :show-file-list="false"
      :on-exceed="onExceed"
    >
      <i class="el-icon-plus"></i>
    </el-upload>
    <div
      v-for="(file, index) in innerFileList"
      :key="index"
      class="el-upload--picture-card"
    >
      <img class="thumb" :src="file.url" alt="" referrerpolicy="no-referrer" />
      <div class="actions" v-if="!disabled">
        <i title="设为首图"  v-if="isSetFirst"
           @click="handleSetFirstImg(file, innerFileList)"
           class=" icon" :class="file.isFirest?'el-icon-star-on':'el-icon-star-off'"></i>
        <i
          class="el-icon-zoom-in icon"
          @click="handlePictureCardPreview(file)"
        ></i>

        <i class="el-icon-delete icon" @click="handleRemove(file)"></i>
      </div>
      <div class="acton-first" v-if="file.isFirest">首图</div>
    </div>
    <el-dialog
      :visible.sync="dialogVisible"
      title="预览"
      width="800"
      append-to-body
    >
      <img
        :src="previewUrl"
        style="display: block; max-width: 100%; margin: 0 auto"
      />
    </el-dialog>
  </div>
</template>

<script>
import { getToken } from "@/utils/auth";

export default {
  data() {
    return {
      dialogVisible: false,
      uploadImgUrl: process.env.VUE_APP_BASE_API + "/system/images/upload",
      headers: {
        Token: getToken()
      },
      previewUrl: "",
      innerFileList:[],
    };
  },
  model: {
    prop: "fileList",
    event: "change"
  },
  props: {
    fileList: {
      type: [String, Array]
    },
    limit: {
      type: Number,
      default: 9
    },
    disabled: {
      type: Boolean,
      default: false
    },
    maxSize: {
      type: Number,
      default: 30 //最大限制30M
    },
    accept: {
      type: String,
      default: "image/*"
    },
    isSetFirst:{
      type: Boolean,
      default: false
    }
  },
  watch: {
    fileList:{
      handler(val){
        if(val){
          let fileList = this.fileList;
          if (typeof fileList === "string") {
            const imgList = fileList ? [{ name: fileList, url: fileList,isFirest: false }] : [];
            this.innerFileList = imgList;
          }else if (Array.isArray(fileList)){
            // 格式化
            const imgList =  fileList.map(item => {
              // 如果已经有 name 和 url，直接返回
              if (item && typeof item === 'object' && 'name' in item && 'url' in item) {
                if(!item.isFirest){
                  item.isFirest = false;
                }
                return item;
              }
              // 否则格式化为 {name: '', url: ''}
              return {
                name: item && item.name ? item.name : item,
                url: item && item.url ? item.url : item,
                isFirest: false
              };
            });
            this.innerFileList = imgList;

          }
          if (JSON.stringify(val) !== JSON.stringify(this.innerFileList)) {
            console.log(1111);
            this.$emit('change', this.innerFileList);
          }
        }
      }
    },
  },

  mounted() {},
  methods: {
    handleRemove(file) {
     this.innerFileList = this.innerFileList.filter(v => v.url !== file.url);
      this.$emit("change", this.innerFileList);
    },
    handlePictureCardPreview(file) {
      this.previewUrl = file.url;
      this.dialogVisible = true;
    },

    // 设为首图
    handleSetFirstImg(item, list) {
      let index2 = 0;
      for (let i = 0; i < list.length; i++) {
        let obj = list[i];
        if (item.url === obj.url) {
          item.isFirest = !item.isFirest;
          index2 = i;
          break;
        }
      }
      list.forEach((e, i) => {
        if(i !== index2){
          e.isFirest = false;
        }
      });
      this.$forceUpdate();
      this.$emit("change", this.innerFileList);
    },
    handleUploadSuccess(res, file, fileList) {
      fileList.forEach(item=>{
        if(item.response && item.response.code === 200){
          item.url = item.response.data;
          item.isFirest = false;
          delete item.response;
          delete item.raw;
        }
      })
      this.innerFileList = fileList;
      this.$emit("change", this.innerFileList);
      this.loading.close();
    },
    handleBeforeUpload(file) {
      if (file.size > this.maxSize * 1024 * 1024) {
        this.$message.error(`图片文件超过最大限制：${this.maxSize}M`);
        return false;
      }
      this.loading = this.$loading({
        lock: true,
        text: "上传中",
        background: "rgba(0, 0, 0, 0.7)"
      });
    },
    handleUploadError() {
      this.$message({
        type: "error",
        message: "上传失败"
      });
      this.loading.close();
    },
    onExceed() {
      this.$message({
        type: "error",
        message: `最多上传${this.limit}张图片`
      });
    }
  },
};
</script>

<style scoped lang="scss">
.component-upload-image {
  display: flex;
  flex-flow: wrap;
  gap: 10px;
  .el-upload--picture-card {
    position: relative;
    flex-shrink: 0;
    overflow: hidden;
    .thumb {
      width: 100%;
      height: 100%;
    }
    .actions {
      position: absolute;
      left: 0;
      top: 0;
      display: none;
      background: rgba(0, 0, 0, 0.5);

      align-items: center;
      justify-content: center;
      width: 100%;
      height: 100%;

      z-index: 10;
      .icon {
        margin: 0 4px;
        font-size: 20px;
        color: #eee;
        padding: 5px;
        &:hover {
          color: #fff;
          font-size: 24px;
        }
      }
    }
    &:hover .actions {
      display: flex;
    }
  }
}
.image {
  position: relative;
  .mask {
    opacity: 0;
    position: absolute;
    top: 0;
    width: 100%;
    background-color: rgba(0, 0, 0, 0.5);
    transition: all 0.3s;
  }
  &:hover .mask {
    opacity: 1;
  }
}
.acton-first{
  position: absolute;
  bottom: 0;
  right: 0;
  z-index: 10;
  color: #fff;
  font-size: 12px;
  padding: 5px;
  box-sizing: border-box;
  background-color: rgba(0, 0, 0, 0.5);
  height: 30px;
  line-height: 18px;
}
</style>
