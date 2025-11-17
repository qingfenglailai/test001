<template>
  <div class="match1688Container">
    <el-dialog
      :title="title"
      :visible="show"
      append-to-body
      :before-close="handleClose"
      :width="width"
      :show-close="false"
    >
      <div class="content" v-loading="dialogLoading">
        <!-- 标题 -->
        <div class="dialogTitle">
          配对1688商品信息
        </div>
        <div class="hasData" v-if="!noData">
            <!-- 系统本地商品信息 -->
            <div class="product-info">
                <div class="product-image">
                  <img :src="matchData.baseInfo.productImage" alt="商品图片" />
                </div>
                <div class="product-details">
                  <div class="product-name">{{ matchData.baseInfo.productName }}</div>
                  <div class="product-code">{{ matchData.baseInfo.productSku }} ( {{ matchData.baseInfo.styleCode }} )</div>
                </div>
            </div>
            <!-- 商品属性 -->
            <div class="product-container">
                <div class="match-image">
                  <img :src="currentProductImage" alt="商品图片" />
                </div>
                <div class="match-details">
                  <div class="product-name" style="margin-bottom: 10px;font-size: 14px;">
                    {{ matchData.baseInfo.productName }}
                  </div>
                  <div class="product-selected">
                    <span style="margin-right: 6px;">
                      已选属性:
                    </span>
                    <span style="color:#409EFF;">
                      {{ sortedSelectedAttributes.map(attr => attr.name).join(' - ') }}
                    </span>
                  </div>
                  <!-- 动态渲染每个属性组 -->
                  <div v-for="(attr, index) in matchData.attribute" :key="index" class="productAttribute">
                    <p>{{ attr.type }}:</p>
                    <div class="attribute-options">
                      <div
                        v-for="(item, idx) in attr.attributeList"
                        :key="idx"
                        class="selectedClass"
                        :class="{ active: isSelected(attr.type, item.name) }"
                        @click="selectAttribute(attr.type, item)"
                      >
                        <!-- 如果有图片，则显示图片；否则只显示文字 -->
                        <div v-if="item.image" class="color-icon">
                          <img :src="item.image" alt="图片" />
                        </div>
                        <div class="name-text" style="font-size: 12px; text-align: center;">
                          {{ item.name }}
                        </div>
                      </div>
                    </div>
                  </div>

                </div>
            </div>
            <div style="border-bottom: 1px solid #dedede;margin-top: 30px;"></div>
        </div>
        <div class="noData" style="text-align: center;padding: 40px 0 20px 0;" v-else>
          暂无数据
        </div>


      </div>
      <!-- footer -->
      <div slot="footer" class="dialog-footer">
          <el-button type="default" size="mini" @click="handleClose">关闭</el-button>
          <el-button type="primary" size="mini" @click="handleSure" :loading="sureLoading" v-show="!noData">确定</el-button>
      </div>
    </el-dialog>
  </div>
  
</template>

<script>
// 插件
// 接口引入
import {
  matchApi,
  getProInfoApi,
 } from "@/api/purchaseManage/1688proMap";
export default {
  name: "Match1688Dialog",
  components: {
  },
  props: {
    show: {
      type: Boolean,
      default: false
    },
    title: {
      type: String,
      default: " "
    },
    width: {
      type: String,
      default: "800px"
    },
    proId: {
      type: [String, Number],
      default: null
    },
    url1688: {
      type: String,
      default: null
    }

  },
  data() {
    return {
        matchData: {
          attribute: [],
          baseInfo: {
            styleCode: '',
            productSku: '',
            productName: '',
            productImage: ''
          },
        },
        selectedAttr1: "",
        selectedAttr2: "",
        sureLoading: false,
        dialogLoading: false,
        currentProductImage: "", // 左侧大图
        selectedAttributes: [], // 存储已选中的属性对象 { type, name }
        noData: false,
    };
  },
  watch: {
    show(val) {
      if (val) {
        this.initSelectedAttributes();
      }
    }
  },
  computed: {
  sortedSelectedAttributes() {
      // 根据 matchData.attribute 的顺序，对 selectedAttributes 排序
      const order = this.matchData.attribute.map(attr => attr.type);
      return [...this.selectedAttributes].sort((a, b) => {
        return order.indexOf(a.type) - order.indexOf(b.type);
      });
    }
  },
  methods: {
    handleSave() {
      this.$emit("save");
    },
    handleClose() {
      this.$emit("update:show", false);
      this.noData = false;
      this.matchData = {
        attribute: [],
        baseInfo: {
          styleCode: '',
          productSku: '',
          productName: '',
          productImage: ''
        },
      };
      // 重置其他相关状态
      this.selectedAttributes = [];
      this.currentProductImage = "";
    },
    // 获取初始配对选择
    initSelectedAttributes() {
      this.dialogLoading = true; 
      const params = {
        productId: this.proId,
        url1688: this.url1688
      }
      getProInfoApi(params).then(res => {
        console.log(res.data,'配对的商品详情');
        if(res.data.noSku) {
          return this.noData = true;
        }
        this.matchData = res.data;
        // 清空之前的选择
        this.selectedAttributes = [];
        if (res.data?.matchSkuAttributeList && res.data.matchSkuAttributeList.length > 0) {
          // 根据返回的 matchSkuAttributeList 设置选中项
          res.data.matchSkuAttributeList.forEach(attrName => {
            // 查找匹配的属性组和项目
            for (let attrGroup of this.matchData.attribute) {
              let foundItem = attrGroup.attributeList.find(item => item.name.trim() === attrName.trim());
              if (foundItem) {
                this.selectedAttributes.push({
                  type: attrGroup.type,
                  name: foundItem.name
                });
                // 如果是带图片的属性，更新主图
                if (foundItem.image) {
                  this.currentProductImage = foundItem.image;
                }
                break;
              }
            }
          });
        } else {
          // 默认选中每组第一个属性
          this.matchData.attribute.forEach(attrGroup => {
            if (attrGroup.attributeList.length > 0) {
              const firstItem = attrGroup.attributeList[0];
              this.selectedAttributes.push({
                type: attrGroup.type,
                name: firstItem.name
              });
              // 如果是带图片的属性（如颜色），更新主图
              if (firstItem.image && !this.currentProductImage) {
                this.currentProductImage = firstItem.image;
              }
            }
          });
        }




      }).finally(() => {
        this.dialogLoading = false; 
      });
    },
    // 判断某个属性是否被选中
    isSelected(type, name){
      return this.selectedAttributes.some(attr => attr.type === type && attr.name === name);
    },
   // 选择属性
   selectAttribute(type, item) {
      // 移除同类型旧选项
      this.selectedAttributes = this.selectedAttributes.filter(
        attr => attr.type !== type
      );

      // 添加新选项
      this.selectedAttributes.push({ type, name: item.name });

      // 如果是带图片的属性（如颜色），更新主图
      if (item.image) {
        this.currentProductImage = item.image;
      };
      // 排序
      this.selectedAttributes.sort((a, b) => {
        const order = this.matchData.attribute.map(attr => attr.type);
        return order.indexOf(a.type) - order.indexOf(b.type);
      });
    },
    // 确认所选择属性
    handleSure(){
        // // 获取必需的属性组类型
        // const requiredTypes = this.matchData.attribute.map(attr => attr.type);
        
        // // 检查是否所有必需的属性组都有选中项
        // const selectedTypes = this.selectedAttributes.map(attr => attr.type);
        
        // // 验证是否选择了所有必需的属性组
        // const hasAllRequired = requiredTypes.every(type => selectedTypes.includes(type));
        
        // if (!hasAllRequired || this.selectedAttributes.length !== requiredTypes.length) {
        //   this.$message.warning("请选择所有属性");
        //   return;
        // }
      // 验证是否所有属性组都已选择
      if (this.selectedAttributes.length !== this.matchData.attribute.length) {
        this.$message.warning("请选择所有属性");
        return;
      };
      const selectedValues = this.selectedAttributes.map(attr => attr.name);
      const params = {
        productId: this.proId,
        url1688: this.url1688,
        attributes: selectedValues,
      };
      this.sureLoading = true;
      matchApi(params).then(res=>{
        this.$message.success("配对成功");
      }).finally(()=>{
        this.sureLoading = false;
        this.handleClose();
        this.$emit("refresh-list");
      })
    },

  }
};
</script>

<style scoped lang="scss">
.formbox {
  width: 90%;
}

.dialogTitle{
  color: #333;
  font-size: 16px;
  font-style: normal;
  font-weight: 500;
  line-height: 28px;
  padding-bottom: 10px;
  border-bottom:1px solid #DEDEDE ;
}
.product-info {
  display: flex;
  gap: 12px;
  margin-top: 15px;
}

.product-image {
  width: 70px;
  height: 70px;
  margin-right: 8px;
  border-radius: 10px;
  overflow: hidden;
}

.product-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.product-details {
  flex: 1;
  font-size: 16px;
}

.product-name {
  color: #409EFF;
  font-weight: 500;
  margin: 5px 0 6px 0;
}

.product-code {
  color: #333;
  line-height: 1.4;
  font-weight: 600;
}

.product-container{
  display: flex;
  gap: 12px;
  margin-top: 30px;
}
.match-image{
  width: 230px;
  height: 230px;
  margin-right: 8px;
  border-radius: 10px;
  overflow: hidden;
}
.match-image img{
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.match-details{
  width: 450px;
  font-size: 15px;
}

.color-options {
  display: flex;
  // gap: 12px;
  margin-top: 8px;
  flex-wrap: wrap
}
.color-icon{
  width: 60px;
  height: 60px;
  
}
.color-icon img{
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 6px;
}
.color-text{
}
.selectedClass{
  padding: 4px 6px; 
  border: 2px solid #fff;
  border-radius: 6px;
  cursor: pointer;
}
.activeAttr1{
  border: 2px solid #409EFF;
}



.attribute-options {
  display: flex;
  flex-wrap: wrap;
  margin-top: 8px;
  gap: 2px;
}

.selectedClass {
  padding: 4px;
  border: 2px solid #fff;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
}

.selectedClass:hover {
  border-color: #409EFF;
}

.active {
  border-color: #409EFF;
}

.productAttribute p{
  // margin-block-start: 0;
  // margin-block-end: 0;
  // margin: 14px 0;
}

.text-button {
  display: inline-block;
  padding: 4px 8px;
  // border: 2px solid #dcdfe6; /* 浅灰色边框 */
  border-radius: 6px;
  font-size: 12px;
  color: #333;
  cursor: pointer;
  transition: all 0.2s;
}

.selectedClass .name-text {
  width: 60px;
  font-size: 12px;
  text-align: center;
  white-space: normal; /* 允许换行 */
  word-wrap: break-word; /* 长单词或URL自动换行 */
  overflow: hidden;
  
}


::v-deep .el-dialog {
    border-radius: 20px!important;
  }
::v-deep .el-dialog__header{
  padding: 0;
}
::v-deep .el-dialog__body {
    padding: 20px 20px 10px 25px !important;
  }
::v-deep .el-button--mini{
  border-radius: 13px;
}

</style>