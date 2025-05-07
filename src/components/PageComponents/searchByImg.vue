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
          :auto-upload="false"
          action=""
          :http-request="uploadImg"
          accept="image/png,image/jpg,image/jpeg"
          :on-change="handleChange"
          :file-list="fileList"
          :limit="1"
        >
          <el-button
            size="small"
            icon="el-icon-camera-solid"
            class="bgbutton"
          ></el-button>
        </el-upload>
      </template>
    </el-input>
    <div class="imgbox" v-if="priviewImgInfo.url">
      <i class="el-icon-error erricon-box" @click="handleRemove"></i>
      <el-image
        class="width100 height100"
        :src="priviewImgInfo.url"
        :preview-src-list="priviewImgInfo.srcList"
      >
      </el-image>
    </div>
  </div>
</template>
<script>
import { getToken } from "@/utils/auth";

export default {
  name: "searchByImg",
  props: {
    inputValue: {
      type: String,
      default: ""
    },
    placeholder: {
      type: String,
      default: "请输入"
    },
    isClearable: {
      type: Boolean,
      default: true
    },
    size: {
      type: String,
      default: "small"
    }
  },
  data() {
    return {
      uploadImgUrl: process.env.VUE_APP_BASE_API + "/system/images/upload", // 上传的图片服务器地址
      headers: {
        Token: getToken()
      },
      valueInfo: "",
      fileList: [],
      priviewImgInfo: {
        url: "",
        srcList: []
      }
    };
  },
  watch: {
    inputValue: {
      handler(val) {
        console.log(val, "val");

        this.valueInfo = val;
      },
      immediate: true
    }
  },
  methods: {
    uploadImg(options) {
      const { file, onProgress, onSuccess, onError } = options;
      console.log(file, "8");
    },

    callbackValinfo() {
      this.$emit("inputInfo", this.valueInfo);
    },
    handleRemove() {
      this.priviewImgInfo.srcList = [];
      this.priviewImgInfo.url = "";
      this.fileList = [];
      this.$emit("clearImg", '');
    },
    handleChange(file, fileList) {
      let _this = this;
      if (file && file.raw) {
        // 创建 FileReader 对象
        const reader = new FileReader();
        reader.onload = e => {
          const base64Data = e.target.result; // 提取Base64数据部分
          const fileType = file.raw.type;
          _this.priviewImgInfo.url = base64Data; // 使用完整的Base64 URL
          _this.$emit("imgSrcHandle", {
            file: base64Data,
            fileType: fileType
          });
          // const binaryData = e.target.result;
          // const fileType = file.raw.type;
          // const blob = new Blob([binaryData], { type: fileType }); // 根据文件类型设置 MIME 类型
          // const url = URL.createObjectURL(blob);
          // _this.priviewImgInfo.url = url;
          // _this.$emit('imgSrcHandle', {
          //   file: binaryData,
          //   blob: blob,
          // });
        };
        // 读取文件为二进制流
        // reader.readAsArrayBuffer(file.raw);
        reader.readAsDataURL(file.raw);
      }
      return;
      if (file.status === "fail") {
        this.$message.error("上传失败");
        return;
      }
      if (file.status === "success") {
        this.priviewImgInfo.srcList = [file.response.data];
        this.priviewImgInfo.url = file.response.data;
        this.$emit("imgSrcHandle", this.priviewImgInfo.urlsrcList);
      }
    }
  }
};
</script>

<style scoped lang="scss">
.imgbox {
  position: fixed;
  right: 1vw;
  top: 10.5vh;
  width: 120px;
  height: 120px;
  box-sizing: border-box;
  display: inline-block;
}
.bgbutton {
  background-color: #f5f7fa !important;
  padding: 6px 15px !important;
  ::v-deep .el-icon-camera-solid:before {
    font-size: 16px;
  }
}
.upload-demo {
  ::v-deep .el-upload-list {
    display: none;
  }
}
.erricon-box {
  position: absolute;
  top: -10px;
  left: -10px;
  color: #f56c6c;
  z-index: 999;
  font-size: 20px;
  cursor: pointer;
}
</style>
