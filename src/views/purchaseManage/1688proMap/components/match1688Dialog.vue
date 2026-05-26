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
         <!-- 加载中 -->
         <div v-if="dialogLoading" class="loading-placeholder">
          <el-skeleton :rows="4" animated />
        </div>
        <div v-else>
            <!-- 标题 -->
            <div class="dialogTitle">配对1688商品信息</div>
            <div class="hasData" v-if="!noData">
              <!-- 系统本地商品信息 -->
              <div class="product-info">
                <div class="product-image">
                  <img
                    :src="matchData.baseInfo.productImage"
                    alt="商品图片"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div class="product-details">
                  <div class="product-name">
                    {{ matchData.baseInfo.productName }}
                  </div>
                  <div class="product-code">
                    {{ matchData.baseInfo.productSku }} (
                    {{ matchData.baseInfo.styleCode }} )
                  </div>
                </div>
              </div>
              <!-- 商品属性 -->
              <div class="product-container">
                <div class="match-image">
                    <img :src="currentProductImage" alt="商品图片" referrerpolicy="no-referrer"   class="main-image" ref="mainImage"  />
                </div>

                <!-- 放大镜 -->
                <!-- <div
                  class="match-image left-image"
                  ref="imageContainer"
                  @mouseenter="handleMouseEnter"
                  @mouseleave="handleMouseLeave"
                  @mousemove="handleMouseMove"
                >
                  <img
                    :src="currentProductImage"
                    alt="商品图片"
                    class="main-image"
                    ref="mainImage"
                    v-if="currentProductImage"
                    referrerpolicy="no-referrer"
                  /> -->
                  <!-- 放大镜遮罩层 -->
                  <!-- <div class="magnifier-glass" ref="magnifierGlass"></div> -->
                  <!-- 放大镜预览框 -->
                  <!-- <div class="magnifier-preview" ref="magnifierPreview"></div>
                </div> -->

                <div class="match-details">
                  <div
                    class="product-name"
                    style="margin-bottom: 10px; font-size: 14px"
                  >
                    {{ matchData.baseInfo.productName }}
                  </div>
                  <div class="product-selected">
                    <span style="margin-right: 6px"> 已选属性: </span>
                    <span style="color: #409eff">
                      {{
                        sortedSelectedAttributes.map(attr => attr.name).join(" - ")
                      }}
                    </span>
                  </div>
                  <!-- 动态渲染每个属性组 -->
                  <div
                    v-for="(attr, index) in matchData.attribute"
                    :key="index"
                    class="productAttribute"
                  >
                    <p>{{ attr.type }}:</p>
                    <div class="attribute-options">
                      <el-tooltip
                        v-for="(item, idx) in attr.attributeList"
                        :key="idx"
                        :disabled="!isAttributeNoStock(item, attr.type)"
                        content="库存不足"
                        placement="top"
                        :open-delay="200"
                        popper-class="match1688-no-stock-tip"
                      >
                        <div
                          class="selectedClass"
                          :class="{
                            active: isSelected(attr.type, item.name),
                            'no-stock': !isAttributeSelectable(item, attr.type)
                          }"
                          @click="selectAttribute(attr.type, item)"
                        >
                          <!-- 如果有图片，则显示图片；否则只显示文字 -->
                          <div v-if="item.image" class="color-icon">
                            <img
                              :src="item.image"
                              alt="图片"
                              referrerpolicy="no-referrer"
                            />
                          </div>
                          <div
                            class="name-text"
                            style="font-size: 12px; text-align: center"
                          >
                            {{ item.name }}
                          </div>
                        </div>
                      </el-tooltip>
                    </div>
                  </div>
                </div>
              </div>
              <div style="border-bottom: 1px solid #dedede; margin-top: 30px"></div>
            </div>
            <!-- 无数据状态 -->
            <div
              class="noData"
              style="text-align: center; padding: 40px 0 20px 0"
              v-else
            >
              {{ noDataMessage }}
            </div>
        </div>

      </div>
      <!-- footer -->
      <div slot="footer" class="dialog-footer">
        <el-button type="default" size="mini" @click="handleClose"
          >关闭</el-button
        >
        <el-button
          type="primary"
          size="mini"
          @click="handleSure"
          :loading="sureLoading"
          v-show="!noData"
          >确定</el-button
        >
      </div>
    </el-dialog>
  </div>
</template>

<script>
// 接口引入
import { matchApi, getProInfoApi } from "@/api/purchaseManage/1688proMap";
export default {
  name: "Match1688Dialog",
  components: {},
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
    },
    productSku: {
      type: String,
      default: ''
    },
    preloadData: {  // 🔥 新增：接收预加载数据
      type: Object,
      default: null
    }
  },
  data() {
    return {
      matchData: {
        attribute: [],
        baseInfo: {
          styleCode: "",
          productSku: "",
          productName: "",
          productImage: ""
        }
      },
      selectedAttr1: "",
      selectedAttr2: "",
      sureLoading: false,
      dialogLoading: false,
      currentProductImage: "", // 左侧大图
      selectedAttributes: [], // 存储已选中的属性对象 { type, name }
      noData: false,
      noDataMessage: '暂无数据'
    };
  },
  watch: {
    show(val) {
      if (val) {
        this.initSelectedAttributes();
      }
    },
    // 放大镜
    currentProductImage(newVal) {
      if (newVal) {
        this.$nextTick(() => {
          // 确保图片加载完成后再初始化放大镜
          const img = this.$refs.mainImage;
          if (img) {
            if (img.complete) {
              this.initMagnifierBackground();
            } else {
              img.onload = () => {
                this.initMagnifierBackground();
              };
            }
          }
        });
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
  // 放大镜
  mounted() {},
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
          styleCode: "",
          productSku: "",
          productName: "",
          productImage: ""
        }
      };
      // 重置其他相关状态
      this.selectedAttributes = [];
      this.currentProductImage = "";
    },
    // 获取初始配对选择
    initSelectedAttributes() {
      if (this.preloadData) {
        // 🔥 情况2：检查是否为 noSku 情况
        if (this.preloadData.noSku) {
          this.noData = true;
          this.noDataMessage = '暂无数据';
          return;
        }

        // 🔥 情况4：处理正常有效数据
        this.processMatchData(this.preloadData);
        return;
      }


      // 原本配对
      // this.dialogLoading = true;
      // const params = {
      //   productId: this.proId,
      //   url1688: this.url1688,
      //   productSku: this.productSku
      // };

      // getProInfoApi(params)
      //   .then(res => {
      //     if (!res || !res.data) {
      //       this.noData = true;
      //       this.noDataMessage = '该商品不支持在跨境渠道售卖';
      //       return;
      //     }
      //     if (res.data.noSku) {
      //       this.noData = true;
      //       this.noDataMessage = '暂无数据';
      //       return;
      //     }
      //     this.matchData = res.data;
      //     // 清空之前的选择
      //     this.selectedAttributes = [];
      //     if (
      //       res.data?.matchSkuAttributeList &&
      //       res.data.matchSkuAttributeList.length > 0
      //     ) {
      //       // 根据返回的 matchSkuAttributeList 设置选中项
      //       res.data.matchSkuAttributeList.forEach(attrName => {
      //         // 查找匹配的属性组和项目
      //         for (let attrGroup of this.matchData.attribute) {
      //           let foundItem = attrGroup.attributeList.find(
      //             item => item.name.trim() === attrName.trim()
      //           );
      //           if (foundItem) {
      //             this.selectedAttributes.push({
      //               type: attrGroup.type,
      //               name: foundItem.name
      //             });
      //             // 如果是带图片的属性，更新主图（如果返回的数据中有 matchSkuAttributeList 并且包含带图片的属性，则会将最后一个带图片的属性的 image 赋值给 currentProductImage）
      //             // if (foundItem.image) {
      //             //   this.currentProductImage = foundItem.image;
      //             // }
      //             break;
      //           }
      //         }
      //       });
      //     } else {
      //       // 默认选中每组第一个属性
      //       this.matchData.attribute.forEach(attrGroup => {
      //         if (attrGroup.attributeList.length > 0) {
      //           const firstItem = attrGroup.attributeList[0];
      //           this.selectedAttributes.push({
      //             type: attrGroup.type,
      //             name: firstItem.name
      //           });
      //           // 如果是带图片的属性（如颜色），更新主图
      //           if (firstItem.image && !this.currentProductImage) {
      //             this.currentProductImage = firstItem.image;
      //             // if(firstItem.image !== 'https://dropshipchinapro.oss-us-east-1.aliyuncs.com/ScreenShot_2025-11-26_141823_037.png'){
      //             //   this.currentProductImage = firstItem.image;
      //             // } else{
      //             //   this.currentProductImage = this.matchData.baseInfo.image1688;
      //             // }
      //           }
      //         }
      //       });
      //     }

      //     // 如果仍无主图，尝试用 baseInfo.productImage
      //     if (!this.currentProductImage && this.matchData.baseInfo.image1688) {
      //       this.currentProductImage = this.matchData.baseInfo.image1688;
      //     }
      //   })
      //   .finally(() => {
      //     this.dialogLoading = false;
      //   })
    },
    // 提取数据
    processMatchData(data){
      this.matchData = data;
      this.selectedAttributes = [];

      if (data?.matchSkuAttributeList && data.matchSkuAttributeList.length > 0) {
        data.matchSkuAttributeList.forEach(attrName => {
          for (let attrGroup of this.matchData.attribute) {
            const foundItem = attrGroup.attributeList.find(
              item => item.name.trim() === attrName.trim()
            );
            if (foundItem) {
              this.selectedAttributes.push({
                type: attrGroup.type,
                name: foundItem.name
              });
              break;
            }
          }
        });
      } else {
        const firstOk = (data.supportedSkuAttributeList || []).find(
          c => !this.isComboNoStock(c)
        );
        if (firstOk) {
          this.setSelectionFromCombo(firstOk);
        }
      }

      const combo = this.buildSkuComboString(this.selectedAttributes);
      if (
        combo &&
        (this.isComboNoStock(combo) || !this.isComboSupported(combo))
      ) {
        const firstOk = (data.supportedSkuAttributeList || []).find(
          c => !this.isComboNoStock(c)
        );
        if (firstOk) {
          this.setSelectionFromCombo(firstOk);
        }
      }

      this.syncMainImageFromSelection();

      // 如果仍无主图，尝试用 baseInfo
      if (!this.currentProductImage && this.matchData.baseInfo?.image1688) {
        this.currentProductImage = this.matchData.baseInfo.image1688;
      }
    },

    /** noStockAttributeList / noStockAttribute（按维度分组） */
    getNoStockAttributeGroups() {
      return (
        this.matchData.noStockAttributeList ||
        this.matchData.noStockAttribute ||
        []
      );
    },
    getNoStockByTypeMap() {
      const map = {};
      this.getNoStockAttributeGroups().forEach(group => {
        map[group.type] = (group.attributeList || [])
          .map(i => (i.name != null ? String(i.name).trim() : ""))
          .filter(Boolean);
      });
      return map;
    },
    parseComboToParts(combo) {
      const parts = [];
      let rest = combo || "";
      for (const group of this.matchData.attribute || []) {
        const item = (group.attributeList || []).find(sub => {
          const n = (sub.name || "").trim();
          return n && rest.startsWith(n);
        });
        if (!item) {
          break;
        }
        parts.push({ type: group.type, name: (item.name || "").trim() });
        rest = rest.slice(item.name.length);
      }
      return parts;
    },
    /** API 直接返回的完整 SKU 组合串（name 与 supportedSkuAttributeList 一致） */
    getFlatNoStockCombosFromApi() {
      const supported = this.matchData.supportedSkuAttributeList || [];
      const flat = [];
      this.getNoStockAttributeGroups().forEach(group => {
        (group.attributeList || []).forEach(i => {
          const n = i.name != null ? String(i.name).trim() : "";
          if (n && supported.includes(n)) {
            flat.push(n);
          }
        });
      });
      return flat;
    },
    /**
     * 无库存组合：noStockAttributeList 各维度标注需同时命中（如 印花款 + 73CM）
     * 仅颜色或仅尺寸在列表中不算整组无库存
     */
    isComboNoStockByDimLists(combo) {
      const map = this.getNoStockByTypeMap();
      const parts = this.parseComboToParts(combo);
      if (parts.length < 2 || !Object.keys(map).length) {
        return false;
      }
      return parts.every(p => (map[p.type] || []).includes(p.name));
    },
    isComboSupported(combo) {
      if (!combo) {
        return false;
      }
      return (this.matchData.supportedSkuAttributeList || []).includes(combo);
    },
    isComboNoStock(combo) {
      if (!combo || !this.isComboSupported(combo)) {
        return false;
      }
      if (this.getFlatNoStockCombosFromApi().includes(combo)) {
        return true;
      }
      return this.isComboNoStockByDimLists(combo);
    },
    getNoStockComboList() {
      return (this.matchData.supportedSkuAttributeList || []).filter(c =>
        this.isComboNoStock(c)
      );
    },
    buildSkuComboString(attrs) {
      const order = (this.matchData.attribute || []).map(a => a.type);
      const map = {};
      (attrs || []).forEach(a => {
        map[a.type] = a.name;
      });
      return order.map(t => map[t] || "").join("");
    },
    buildTrialSelection(attrType, name) {
      const list = this.selectedAttributes.filter(a => a.type !== attrType);
      list.push({ type: attrType, name });
      const order = (this.matchData.attribute || []).map(a => a.type);
      return list.sort(
        (a, b) => order.indexOf(a.type) - order.indexOf(b.type)
      );
    },
    buildPartialPrefix(partialAttrs) {
      const order = (this.matchData.attribute || []).map(a => a.type);
      const map = {};
      partialAttrs.forEach(a => {
        map[a.type] = a.name;
      });
      let prefix = "";
      for (const t of order) {
        if (!map[t]) {
          break;
        }
        prefix += map[t];
      }
      return prefix;
    },
    getMatchingSupportedCombos(partialAttrs) {
      const prefix = this.buildPartialPrefix(partialAttrs);
      if (!prefix) {
        return this.matchData.supportedSkuAttributeList || [];
      }
      return (this.matchData.supportedSkuAttributeList || []).filter(s =>
        s.startsWith(prefix)
      );
    },
    hasSupportedComboPrefix(partialAttrs) {
      return this.getMatchingSupportedCombos(partialAttrs).length > 0;
    },
    setSelectionFromCombo(combo) {
      this.selectedAttributes = [];
      let rest = combo;
      for (const group of this.matchData.attribute || []) {
        const item = (group.attributeList || []).find(sub => {
          const n = (sub.name || "").trim();
          return n && rest.startsWith(n);
        });
        if (!item) {
          break;
        }
        this.selectedAttributes.push({ type: group.type, name: item.name });
        rest = rest.slice((item.name || "").length);
      }
    },
    syncMainImageFromSelection() {
      for (const sel of this.selectedAttributes) {
        for (const group of this.matchData.attribute || []) {
          if (group.type !== sel.type) {
            continue;
          }
          const sub = (group.attributeList || []).find(
            i => i.name === sel.name
          );
          if (sub && sub.image) {
            this.currentProductImage = sub.image;
            return;
          }
        }
      }
    },
    /** 当前选项是否因无库存不可选（用于置灰、库存不足提示） */
    isAttributeNoStock(item, attrType) {
      if (!item) {
        return false;
      }
      const trial = this.buildTrialSelection(attrType, item.name);
      const full = (this.matchData.attribute || []).length;
      if (trial.length >= full) {
        const combo = this.buildSkuComboString(trial);
        return this.isComboNoStock(combo);
      }
      const combos = this.getMatchingSupportedCombos(trial);
      return combos.length > 0 && combos.every(c => this.isComboNoStock(c));
    },
    // 组合在 supportedSkuAttributeList 中且不在无库存列表
    isAttributeSelectable(item, attrType) {
      if (!item) {
        return false;
      }
      const trial = this.buildTrialSelection(attrType, item.name);
      if (!this.hasSupportedComboPrefix(trial)) {
        return false;
      }
      return !this.isAttributeNoStock(item, attrType);
    },
    // 判断某个属性是否被选中
    isSelected(type, name) {
      return this.selectedAttributes.some(
        attr => attr.type === type && attr.name === name
      );
    },
    // 选择属性
    selectAttribute(type, item) {
      if (!this.isAttributeSelectable(item, type)) {
        return;
      }
      // 移除同类型旧选项
      this.selectedAttributes = this.selectedAttributes.filter(
        attr => attr.type !== type
      );

      // 添加新选项
      this.selectedAttributes.push({ type, name: item.name });

      // 如果是带图片的属性（如颜色），更新主图
      if (item.image) {
        this.currentProductImage = item.image;
      }
      // 排序
      this.selectedAttributes.sort((a, b) => {
        const order = this.matchData.attribute.map(attr => attr.type);
        return order.indexOf(a.type) - order.indexOf(b.type);
      });
    },
    // 确认所选择属性
    handleSure() {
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
      }
      const combo = this.buildSkuComboString(this.selectedAttributes);
      if (!this.isComboSupported(combo)) {
        this.$message.warning("所选规格组合不存在");
        return;
      }
      if (this.isComboNoStock(combo)) {
        this.$message.warning("所选规格无在售库存，请重新选择");
        return;
      }
      const selectedValues = this.selectedAttributes.map(attr => attr.name);
      const params = {
        productId: this.proId,
        url1688: this.url1688,
        attributes: selectedValues,
        productSku: this.productSku
      };
      this.sureLoading = true;
      matchApi(params)
        .then(res => {
          this.$message.success("配对成功");
          this.$emit("refreshBy1688", {
            data1: this.selectedAttributes,
            data2: res.data
          });
        })
        .finally(() => {
          this.sureLoading = false;
          this.handleClose();
          this.$emit("refresh-list");
        });
    },

    // 放大镜
    // 鼠标进入
    handleMouseEnter() {
      const container = this.$refs.imageContainer;
      if (container && this.currentProductImage) {
        container.classList.add("magnifier-active");
        this.initMagnifierBackground();
      }
    },

    // 鼠标离开
    handleMouseLeave() {
      const container = this.$refs.imageContainer;
      if (container) {
        container.classList.remove("magnifier-active");
      }
    },

    // 鼠标移动
    handleMouseMove(e) {
      const container = this.$refs.imageContainer;
      const glass = this.$refs.magnifierGlass;
      const preview = this.$refs.magnifierPreview;

      if (!container || !glass || !preview || !this.currentProductImage) return;

      const rect = container.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      // 限制鼠标在图片范围内
      if (x < 0 || x > rect.width || y < 0 || y > rect.height) {
        this.handleMouseLeave();
        return;
      }

      // 计算放大镜光标位置（保持在可视范围内）
      const glassSize = 50; // 半径
      const glassX = Math.max(glassSize, Math.min(x, rect.width - glassSize));
      const glassY = Math.max(glassSize, Math.min(y, rect.height - glassSize));

      // 更新光标位置
      glass.style.left = `${glassX}px`;
      glass.style.top = `${glassY}px`;

      // 确保预览窗口有背景图片
      if (!preview.style.backgroundImage) {
        preview.style.backgroundImage = `url(${this.currentProductImage})`;
        preview.style.backgroundSize = "200% 200%";
      }

      // 计算背景位置实现放大效果
      // 关键修改：使用玻璃中心点相对于图片左上角的位置
      const offsetX = glassX - glassSize; // 玻璃中心点相对于图片左上角的X坐标
      const offsetY = glassY - glassSize; // 玻璃中心点相对于图片左上角的Y坐标

      // 计算背景位置（百分比）
      const bgX = (offsetX / rect.width) * 100;
      const bgY = (offsetY / rect.height) * 100;

      // 设置背景位置
      preview.style.backgroundPosition = `${bgX}% ${bgY}%`;
    },

    // 初始化放大镜背景
    initMagnifierBackground() {
      const preview = this.$refs.magnifierPreview;
      const img = this.$refs.mainImage;

      if (preview && img && this.currentProductImage) {
        preview.style.backgroundImage = `url(${this.currentProductImage})`;
        // 确保背景尺寸正确
        preview.style.backgroundSize = "200% 200%";
      }
    }
  }
};
</script>

<style scoped lang="scss">
.formbox {
  width: 90%;
}

.dialogTitle {
  color: #333;
  font-size: 16px;
  font-style: normal;
  font-weight: 500;
  line-height: 28px;
  padding-bottom: 10px;
  border-bottom: 1px solid #dedede;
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
  color: #409eff;
  font-weight: 500;
  margin: 5px 0 6px 0;
}

.product-code {
  color: #333;
  line-height: 1.4;
  font-weight: 600;
}

.product-container {
  display: flex;
  gap: 12px;
  margin-top: 30px;
}
.match-image {
  width: 230px;
  height: 230px;
  margin-right: 8px;
  border-radius: 10px;
  // overflow: hidden;
}
.match-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 10px;
}
.match-details {
  width: 450px;
  font-size: 15px;
}

.color-options {
  display: flex;
  // gap: 12px;
  margin-top: 8px;
  flex-wrap: wrap;
}
.color-icon {
  width: 60px;
  height: 60px;
}
.color-icon img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 6px;
}
.color-text {
}
.selectedClass {
  padding: 4px 6px;
  border: 2px solid #fff;
  border-radius: 6px;
  cursor: pointer;
}
.activeAttr1 {
  border: 2px solid #409eff;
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
  border-color: #409eff;
}

.active {
  border-color: #409eff;
}

/* 无在售库存：置灰且不可点（仅增加此类，不影响其它规格样式） */
.selectedClass.no-stock {
  cursor: not-allowed;
  opacity: 0.45;
}
.selectedClass.no-stock:hover {
  border-color: #fff;
}

.productAttribute p {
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

// 放大镜
// 放大镜相关样式
.left-image {
  position: relative;
  width: 230px;
  height: 230px;
  border-radius: 10px;
  // overflow: hidden;
  cursor: pointer;
}

.main-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

/* 放大镜遮罩（圆形光标） */
.magnifier-glass {
  position: absolute;
  width: 100px;
  height: 100px;
  // border-radius: 50%;
  border-radius: 10px;
  background-color: rgba(0, 0, 0, 0.3);
  // border: 2px solid #409EFF;
  box-shadow: 0 0 10px rgba(0, 0, 0, 0.2);
  pointer-events: none;
  opacity: 0;
  transform: translate(-50%, -50%);
  transition: opacity 0.2s ease;
  z-index: 1000;
}

/* 放大镜预览窗口 */
.magnifier-preview {
  position: absolute;
  top: 0;
  left: 250px; /* 放在图片右侧 */
  width: 300px;
  height: 300px;
  border: 1px solid #ddd;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
  background-size: 200% 200%; /* 2倍放大 */
  background-repeat: no-repeat;
  pointer-events: none;
  opacity: 0;
  transition: opacity 0.2s ease;
  z-index: 1000;
  border-radius: 6px;
  // overflow: hidden;
  background-color: #fff;
}

/* 悬停时显示放大镜 */
.left-image.magnifier-active .magnifier-glass,
.left-image.magnifier-active .magnifier-preview {
  opacity: 1;
}

// .content {
//   opacity: 0;
//   transition: opacity 0.3s ease;
// }

// .show-content {
//   opacity: 1;
// }

::v-deep .el-dialog {
  border-radius: 20px !important;
}
::v-deep .el-dialog__header {
  padding: 0;
}
::v-deep .el-dialog__body {
  padding: 20px 20px 10px 25px !important;
}
::v-deep .el-button--mini {
  border-radius: 13px;
}
</style>

<style lang="scss">
/* tooltip 挂载在 body，需非 scoped */
.match1688-no-stock-tip {
  font-size: 12px;
  line-height: 1.4;
  padding: 4px 8px;
}
</style>
