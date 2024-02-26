<template>
    <div style="max-width: 700px;max-height:500px; margin: 0 auto">
        <div>{{title}}</div>
        <div class="ql-snow">
            <div class="ql-editor" v-html="content"></div>
        </div>
    </div>
</template>

<script>
import "quill/dist/quill.core.css";
import "quill/dist/quill.snow.css";
import "quill/dist/quill.bubble.css";
import { ImageDrop } from 'quill-image-drop-module'
import ImageResize from 'quill-image-resize-module'
Quill.register('modules/imageDrop', ImageDrop);
Quill.register('modules/imageResize', ImageResize);

export default {
    name: "NoticePreView",
    components: {
    },
    props:{
        title: {
            type: String,
            default: ""
        },
        content: {
            type: String,
            default: "",
        },
        minHeight:{
            type: Number,
            default: 678
        },
        minWidth:{
            type: Number,
            default: 1366
        }
    },
    // 定义属性
    data() {
      return {
        
      }
    },
    // 计算属性，会监听依赖属性值随之变化
    computed: {
        styles() {
            let style = {};
            if (this.minHeight) {
                style.minHeight = `${this.minHeight}px`;
            }
            if (this.height) {
                style.height = `${this.height}px`;
            }
            if (this.minWidth) {
                style.minWidth = `${this.minWidth}px`;
            }
            if (this.width) {
                style.width = `${this.width}px`;
            }
            return style;
        },
    },
    // 监控data中的数据变化
    watch: {},
    // 方法集合
    methods: {
      
    },
    // 生命周期 - 创建完成（可以访问当前this实例）
    created() {
      
    },
    // 生命周期 - 挂载完成（可以访问DOM元素）
    mounted() {
      
    }
}
</script>

<style lang='stylus' scoped>
  
</style>