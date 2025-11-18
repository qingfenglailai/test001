<template>
    <div class="goods-image">
        <!-- 大图 -->
        <div class="large" :style="largeImageStyle" v-show="showFlag"></div>
        <div class="middle" ref="target">
            <img :src="currentImage" alt="" @error="handleImageError" />
            <!-- 蒙层容器 -->
            <div
                class="layer"
                :style="{ left: left + 'px', top: top + 'px' }"
                v-show="showFlag"
            ></div>
        </div>
        <!-- 小图 -->
        <ul class="small">
            <li
                v-for="(img, i) in imageList"
                :key="i"
                @mouseenter="mouseEnterFn(i)"
                :class="{ active: i === curIndex }"
            >
                <img :src="img" alt="" @error="handleImageError" />
            </li>
        </ul>
    </div>
</template>

<script>
/**
 * 交互思路分析：
 *   1. 基于鼠标移入事件  mouseenter
 *   2. 鼠标移入哪个就把哪个的下标值记录一下  然后通过下标值去imageList中去取值 把取到的值放到src渲染即可
 */
export default {
    name: 'ImageView',
    props: {
        imageList: {
            type: Array,
            default: () => {
                return []
            }
        }
    },
    data() {
        return {
            // 当前选中的图片索引
            curIndex: 0,
            // 控制是否显示放大镜
            showFlag: false,
            // 蒙层位置
            left: 0,
            top: 0,
            // 背景图位置
            positionX: 0,
            positionY: 0
        }
    },
    computed: {
        // 当前显示的图片
        currentImage() {
            const image = this.imageList[this.curIndex]
            return image || ''
        },
        // 大图样式
        largeImageStyle() {
            if (!this.currentImage) {
                return {
                    backgroundColor: '#f8f8f8'
                }
            }

            // 修复URL中的反斜杠问题
            const fixedImageUrl = this.currentImage.replace(/\\/g, '/')

            return {
                backgroundImage: `url(${fixedImageUrl})`,
                backgroundPositionX: this.positionX + 'px',
                backgroundPositionY: this.positionY + 'px',
                backgroundColor: '#f8f8f8'
            }
        }
    },
    mounted() {
        // 监听鼠标移动
        this.$refs.target.addEventListener('mousemove', this.handleMouseMove)
        this.$refs.target.addEventListener('mouseenter', this.handleMouseEnter)
        this.$refs.target.addEventListener('mouseleave', this.handleMouseLeave)
    },
    beforeDestroy() {
        // 清理事件监听
        this.$refs.target.removeEventListener('mousemove', this.handleMouseMove)
        this.$refs.target.removeEventListener(
            'mouseenter',
            this.handleMouseEnter
        )
        this.$refs.target.removeEventListener(
            'mouseleave',
            this.handleMouseLeave
        )
    },
    methods: {
        // 图片加载错误处理
        handleImageError(event) {
            console.error('图片加载失败:', event.target.src)
        },

        // 鼠标移入小图
        mouseEnterFn(i) {
            this.curIndex = i
        },

        // 鼠标进入容器
        handleMouseEnter() {
            this.showFlag = true
        },

        // 鼠标离开容器
        handleMouseLeave() {
            this.showFlag = false
        },

        // 鼠标移动处理
        handleMouseMove(event) {
            if (!this.showFlag) return

            const rect = this.$refs.target.getBoundingClientRect()
            const x = event.clientX - rect.left
            const y = event.clientY - rect.top

            // 控制滑块移动范围
            this.updateLayerPosition(x, y)

            // 控制背景大图的移动
            this.updateBackgroundPosition()
        },

        // 更新蒙层位置
        updateLayerPosition(x, y) {
            // 横向移动控制
            if (x > 345) {
                this.left = 245
            } else if (x < 100) {
                this.left = 0
            } else {
                this.left = x - 100
            }

            // 纵向移动控制
            if (y > 345) {
                this.top = 245
            } else if (y < 100) {
                this.top = 0
            } else {
                this.top = y - 100
            }
        },

        // 更新背景图位置
        updateBackgroundPosition() {
            // 鼠标移动方向和大图方向相反，移动比例为2:1
            this.positionX = -this.left * 2
            this.positionY = -this.top * 2
        }
    }
}
</script>

<style scoped lang="scss">
.goods-image {
    width: 445px;
    position: relative;
    display: flex;
    flex-direction: column; /* 改为垂直布局 */

    .middle {
        width: 445px;
        height: 445px; /* 1:1 自适应 */
        background: #f5f5f5;
        position: relative;

        img {
            width: 100%;
            height: 100%;
            object-fit: cover;
        }
    }

    .large {
        position: absolute;
        top: 0;
        left: 465px; /* 445px + 20px 间距 */
        width: 445px;
        height: 445px; /* 1:1 自适应 */
        z-index: 500;
        box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
        background-repeat: no-repeat;
        background-size: 890px 890px; /* 445px * 2 */
        background-color: #f8f8f8;
    }

    .layer {
        width: 200px;
        height: 200px;
        background: rgba(0, 0, 0, 0.2);
        position: absolute;
        left: 0;
        top: 0;
        cursor: move;
    }

    .small {
        width: 445px; /* 与大图宽度一致 */
        height: 75px;
        margin: 14px 0;
        // padding: 10px 0;
        list-style: none;
        display: flex;
        justify-content: flex-start;
        align-items: center;
        gap: 8px; /* 减小间距以适应更多小图 */

        li {
            width: calc((100% - 32px) / 5); /* 平分宽度 */
            aspect-ratio: 1; /* 1:1 比例 */
            cursor: pointer;
            border: 2px solid transparent;
            transition: all 0.3s ease;

            img {
                width: 100%;
                height: 100%;
                object-fit: cover;
            }

            &:hover,
            &.active {
                border: 2px solid #27ba9b;
            }
        }
    }
}
</style>
