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
      :on-change="onChange"
      name="file"
      :file-list="innerFileList"
      :headers="headers"
      :show-file-list="false"
      :on-exceed="onExceed"
    >
      <!-- <div v-if="!value">
        <div slot="error" class="image-slot">
          <i class="el-icon-plus" />
        </div>
      </div>
      <div v-else class="image">
        <el-image
          :src="value"
          :style="`width:150px;height:150px;`"
          fit="fill"
        />
        <div class="mask">
          <div class="actions">
            <span title="预览" @click.stop="dialogVisible = true">
              <i class="el-icon-zoom-in" />
            </span>
            <span title="移除" @click.stop="removeImage">
              <i class="el-icon-delete" />
            </span>
          </div>
        </div>
      </div>-->
      <i class="el-icon-plus"></i>
    </el-upload>
    <div
      v-for="(file, index) in innerFileList"
      :key="index"
      class="el-upload--picture-card"
    >
      <img class="thumb" :src="file.url" :referrerpolicy="referrerpolicy" alt="" />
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
        :referrerpolicy="referrerpolicy"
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
      originFileList: []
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
    },
    referrerpolicy:{
      type: String,
      default: "no-referrer"
    }
  },
  computed: {
    innerFileList() {
      let fileList = this.fileList;
      // let fileList = [
      // 'https://dropshipchinapro.oss-us-east-1.aliyuncs.com/2025/03/03/c92845e9-b8ed-453d-b150-ba87132b3c38.png', 'https://cube.elemecdn.com/6/94/4d3ea53c084bad6931a56d5158a48jpeg.jpeg'
      // ];
      if (typeof fileList === "string") {
        return fileList ? [{ name: fileList, url: fileList,isFirest: false }] : [];
      } else if (Array.isArray(fileList)) {
        return fileList.map(v => ({
          name: v,
          url: v,
          isFirest: false
        }));
      }
      console.error("fileList数据格式错误", fileList);
      return [];
    }
  },

  mounted() {},
  methods: {
    onChange(file, fileList) {
      if (file.status !== "success") {
        return;
      }
      this.originFileList = fileList;
    },
    handleRemove(file) {
      let index = this.originFileList.findIndex(v => {
        return v === file;
      });

      if (typeof this.fileList === "string") {
        this.$emit("change", "");
      } else {
        this.fileList.splice(index, 1);
        this.$emit("change", this.fileList);
      }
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
    },

    handleUploadSuccess(res, file, fileList) {
      this.$emit(
        "change",
        fileList.map(v => {
          if (v.response) {
            return v.response.data;
          } else {
            return v.url;
          }
        })
      );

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
  watch: {}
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
