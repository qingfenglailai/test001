<template>
  <el-dialog
    title="多属性配置"
    :visible.sync="dialogVisible"
    width="900px"
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <!-- 添加链接区域 -->
    <div class="add-link-section">
      <el-input
        v-model="newLink"
        placeholder="请输入1688商品链接"
        clearable
        style="width: 500px"
        size="small"
      />
      <el-button
        type="primary"
        size="small"
        style="margin-left: 10px"
        @click="handleAddLink"
        :loading="addLinkLoading"
      >
        添加链接
      </el-button>
    </div>

    <!-- 链接分组列表 -->
    <div v-loading="loading" style="margin-top: 20px; max-height: 500px; overflow-y: auto">
      <div
        v-for="(group, groupIndex) in linkGroups"
        :key="group.url1688 + groupIndex"
        class="link-group"
      >
        <!-- 链接标题 -->
        <div class="link-header">
          <el-link
            :href="group.url1688"
            target="_blank"
            type="primary"
            style="font-weight: bold;"
          >
            链接{{ groupIndex + 1 }}
          </el-link>
        </div>

        <!-- 属性表格 -->
        <el-table
          :data="group.displayItems"
          border
          size="small"
          style="margin-top: 10px"
        >
          <!-- 多属性列 -->
          <el-table-column label="多属性" align="center" width="300">
            <template slot-scope="scope">
              <el-select
                v-model="scope.row.skuId1688"
                placeholder="请选择属性"
                size="small"
                style="width: 100%"
                filterable
                @change="handleAttrChange(group, scope.row, scope.$index)"
                @focus="handleAttrSelectFocus(group)"
              >
                <el-option
                  v-for="attr in getAttrsOptions(group, scope.row)"
                  :key="attr.key"
                  :label="attr.value"
                  :value="attr.key"
                />
              </el-select>
            </template>
          </el-table-column>


          <!-- 数量列 -->
          <el-table-column label="数量" align="center" width="200">
            <template slot-scope="scope">
              <el-input-number
                v-model="scope.row.quantity"
                :min="1"
                size="small"
                :controls="false"
                @change="handleQuantityChange(group, scope.row)"
              />
            </template>
          </el-table-column>

          <!-- 操作列 -->
          <el-table-column label="操作" align="center">
            <template slot-scope="scope">
              <!-- 第一行：显示"添加"和"删除" -->
              <div v-if="scope.$index === 0">
                <el-button
                  type="text"
                  size="small"
                  @click="handleAddRow(group)"
                >
                  添加
                </el-button>
                <el-button
                  v-if="!scope.row.isNew"
                  type="text"
                  size="small"
                  style="color: #f56c6c"
                  @click="handleDeleteRow(group, scope.row, scope.$index)"
                >
                  删除
                </el-button>
              </div>
              <!-- 其他行：只显示"删除" -->
              <div v-else>
                <el-button
                  type="text"
                  size="small"
                  style="color: #f56c6c"
                  @click="handleDeleteRow(group, scope.row, scope.$index)"
                >
                  删除
                </el-button>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <el-empty v-if="linkGroups.length === 0" description="暂无数据，请先添加1688链接" />
    </div>

    <!-- 底部按钮 -->
    <span slot="footer">
      <el-button size="small" @click="handleClose">关闭</el-button>
      <!-- <el-button type="primary" size="small" @click="handleConfirm">确定</el-button> -->
    </span>
  </el-dialog>
</template>

<script>
import {
  selectAttributeByUrl1688Api,
  selectMultiDetailApi,
  addMultiRelApi,
  addSubMultiRelApi,
  removeMultiRelApi
} from "@/api/purchaseManage/1688proMap";

export default {
  name: "MulAttributeConfig",
  props: {
    show: {
      type: Boolean,
      default: false
    },
    productId: {
      type: [String, Number],
      default: ""
    },
    productSku: {
      type: String,
      default: ""
    },
    relId: {
      type: String,
      default: ""
    },
    // 页面来源类型 默认为'', placeOrder: 1688下单
    sourceType: {
      type: String,
      default: ''
    }

  },
  data() {
    return {
      loading: false,
      addLinkLoading: false,
      newLink: "",
      linkGroups: [],
      attrOptionsMap: {},
      currentRelId: null, // 保存添加链接后返回的 relId
      attrOptionsLoading: {}, // 用于记录每个链接的下拉属性选项加载状态
      attrOptionsLoadingSet: new Set(), // 用于记录正在加载属性的链接
    };
  },
  computed: {
    dialogVisible: {
      get() {
        return this.show;
      },
      set(val) {
        this.$emit("update:show", val);
      }
    }
  },
  watch: {
    show(val) {
      if (val) {
        if(this.sourceType === 'placeOrder'){
          this.loadData2();
        }else {
          this.loadData();
        }
      }
    }
  },
  methods: {
    // 加载数据
    loadData() {
      const relId = this.currentRelId || this.relId;
      if (!relId) {
        return;
      }

      this.loading = true;
      const params = {
        productId: this.productId,
        relId: relId,
        productSku: this.productSku
      };

      selectMultiDetailApi(params)
        .then(res => {
          this.linkGroups = (res.data?.linkAttributeGroups || []).map(group => {
            const attributeItems = group.attributeItems || [];

            // 如果没有数据，添加一个空行
            const displayItems = attributeItems.length > 0
              ? [...attributeItems]
              : [{
                  isNew: true,
                  skuId1688: "",
                  quantity: 1
                }];

            return {
              ...group,
              attributeItems,
              displayItems
            };
          });

          // 为每个链接加载属性选项
          // this.linkGroups.forEach(group => {
          //   if (!this.attrOptionsMap[group.url1688]) {
          //     this.loadAttributes(group.url1688);
          //   }
          // });
        })
        .catch(() => {})
        .finally(() => {
          this.loading = false;
        });
    },
    // 适配1688下单模块
    loadData2() {
      const productSku = this.productSku;
      const relId = this.relId;
      if (!productSku) {
        console.log('productSku 为空')
        return;
      }
      if (!relId) {
        console.log('relId 为空')
        return;
      }

      this.loading = true;
      const params = {
        productSku: this.productSku,
        relId: this.relId,
      };

      selectMultiDetailApi(params)
        .then(res => {
          this.linkGroups = (res.data?.linkAttributeGroups || []).map(group => {
            const attributeItems = group.attributeItems || [];

            // 如果没有数据，添加一个空行
            const displayItems = attributeItems.length > 0
              ? [...attributeItems]
              : [{
                  isNew: true,
                  skuId1688: "",
                  quantity: 1
                }];

            return {
              ...group,
              attributeItems,
              displayItems
            };
          });

          // 为每个链接加载属性选项
          // this.linkGroups.forEach(group => {
          //   if (!this.attrOptionsMap[group.url1688]) {
          //     this.loadAttributes(group.url1688);
          //   }
          // });
        })
        .catch(() => {})
        .finally(() => {
          this.loading = false;
        });
    },

    // -----------原本的

    async loadAttributes(url1688) {
      this.$set(this.attrOptionsLoading, url1688, true);
      this.attrOptionsLoadingSet.add(url1688);
      try {
        const res = await selectAttributeByUrl1688Api({ url1688 });
        const loadedAttrs = res.data || [];
        this.$set(this.attrOptionsMap, url1688, loadedAttrs);

        // 如果你希望保留过期的绑定显示，可以注释掉下面的代码
        const group = this.linkGroups.find(g => g.url1688 === url1688);
        if (group) {
          const validAttrIds = new Set(loadedAttrs.map(attr => attr.key));

          group.displayItems.forEach(item => {
            // 如果已绑定的属性不在最新的属性列表中，清空绑定
            if (!item.isNew && item.skuId1688 && !validAttrIds.has(item.skuId1688)) {
              item.skuId1688 = "";
              item.skuAttribute = "";
            };


            // // 标记为过期，不直接清空
            // if (!item.isNew && item.skuId1688 && !validAttrIds.has(item.skuId1688)) {
            //   this.$set(item, 'isExpired', true);
            // }

            // // 如果有过期，只弹一次提示
            // if (group.displayItems.some(item => item.isExpired)) {
            //   this.$message.warning(`检测到过期属性，请重新选择`);
            // }

          });
        }
      } finally {
        this.$set(this.attrOptionsLoading, url1688, false);
        this.attrOptionsLoadingSet.delete(url1688);
      }
    },

    getAttrsOptions(group, currentRow) {
      const allAttrs = this.attrOptionsMap[group.url1688] || [];

      // 如果还没有加载属性选项（页面刚打开时）
      if (allAttrs.length === 0) {
        // 如果当前行有绑定的属性，返回一个临时选项用于显示
        if (currentRow.skuId1688 && currentRow.skuAttribute) {
          return [{
            key: currentRow.skuId1688,
            value: currentRow.skuAttribute
          }];
        }
        // 如果是新增行，返回空数组
        return [];
      }

      // 已经加载了属性选项，返回真实的选项列表
      // 过滤掉其他行已选的属性（不包括当前行）
      const otherSelected = new Set(
        group.displayItems
          .filter(item => item !== currentRow && !item.isNew && item.skuId1688)
          .map(item => item.skuId1688)
      );

      // 返回真实的属性列表（如果当前绑定的属性不在这个列表中，自然就不会高亮）
      return allAttrs.filter(attr => !otherSelected.has(attr.key));
    },



    // -------------原本的


    // -------------------------------------------------------------------

    // async loadAttributes(url1688) {
    //   try {
    //     const res = await selectAttributeByUrl1688Api({ url1688 });
    //     const loadedAttrs = res.data || [];
    //     this.$set(this.attrOptionsMap, url1688, loadedAttrs);

    //     const group = this.linkGroups.find(g => g.url1688 === url1688);
    //     if (group) {
    //       const validAttrIds = new Set(loadedAttrs.map(attr => attr.key));
    //       let hasExpired = false;

    //       group.displayItems.forEach(item => {
    //         if (!item.isNew && item.skuId1688 && !validAttrIds.has(item.skuId1688)) {
    //           this.$set(item, 'isExpired', true); // 标记过期，不清空
    //           hasExpired = true;
    //         }
    //       });

    //       // 只弹一次提示
    //       if (hasExpired) {
    //         this.$message.warning('检测到过期属性，请重新选择');
    //       }
    //     }
    //   } catch (error) {
    //     console.error("加载属性失败:", error);
    //   }
    // },

    // getAttrsOptions(group, currentRow) {
    //     const allAttrs = this.attrOptionsMap[group.url1688] || [];

    //     // 属性还没加载，返回临时选项保证能正常显示绑定值
    //     if (allAttrs.length === 0) {
    //       if (currentRow.skuId1688 && currentRow.skuAttribute) {
    //         return [{ key: currentRow.skuId1688, value: currentRow.skuAttribute }];
    //       }
    //       return [];
    //     }

    //     // 已加载属性选项
    //     const otherSelected = new Set(
    //       group.displayItems
    //         .filter(item => item !== currentRow && !item.isNew && item.skuId1688)
    //         .map(item => item.skuId1688)
    //     );

    //     const options = allAttrs.filter(attr => !otherSelected.has(attr.key));

    //     // 如果当前行绑定的属性不在最新列表里，追加一个过期选项用于显示
    //     if (currentRow.skuId1688 && currentRow.skuAttribute) {
    //       const existsInOptions = options.some(opt => opt.key === currentRow.skuId1688);
    //       if (!existsInOptions) {
    //         options.unshift({
    //           key: currentRow.skuId1688,
    //           value: `${currentRow.skuAttribute}（已过期）`, // 显示名称加上过期标识
    //           disabled: true  // 禁止再次选中，只用于显示
    //         });
    //       }
    //     }

    //     return options;
    //   },

    // ------------------------------------------------------------------------















    // 添加链接
    handleAddLink() {
      if (!this.newLink || !this.newLink.trim()) {
        this.$message.warning("请输入1688链接");
        return;
      }

      this.addLinkLoading = true;
      const params = {
        productId: this.productId,
        productSku: this.productSku,
        url1688: this.newLink,
        relId: this.currentRelId || this.relId || ""
      };

      addMultiRelApi(params)
        .then(res => {
          this.$message.success("添加成功");
          this.currentRelId = res.data || "";
          this.newLink = "";
          this.loadData();
          this.$emit("refresh");
        })
        .catch(() => {})
        .finally(() => {
          this.addLinkLoading = false;
        });
    },

    // 添加新行
    handleAddRow(group) {
      // 检查是否有未保存的新增行
      const hasNewRow = group.displayItems.some(item => item.isNew && !item.skuId1688);
      if (hasNewRow) {
        this.$message.warning("请先完成当前行的填写");
        return;
      }

      group.displayItems.push({
        isNew: true,
        skuId1688: "",
        quantity: 1
      });
    },

    // 属性变化（新增和更新）
    handleAttrChange(group, row, index) {
      if (!row.skuId1688) return;

      const params = {
        multiId: row.multiId || null,
        productId: this.productId,
        productSku: this.productSku,
        url1688: group.url1688,
        skuId1688: row.skuId1688,
        quantity: row.quantity || 1,
        relId: this.currentRelId || this.relId || ""
      };

      addSubMultiRelApi(params)
        .then(res => {
          this.$message.success(row.multiId ? "更新成功" : "添加成功");
          this.$emit("refresh");
          this.loadData();

          // 更新属性名称
          // const attrs = this.attrOptionsMap[group.url1688] || [];
          // const attr = attrs.find(a => a.key === row.skuId1688);
          // row.skuAttribute = attr ? attr.value : "";

          // // 如果是新增，更新字段
          // if (!row.multiId) {
          //   row.multiId = res.data?.multiId || null;
          //   row.offerSkuId = res.data?.offerSkuId || null;
          //   row.openOfferId = res.data?.openOfferId || "";
          //   row.specId = res.data?.specId || "";
          //   delete row.isNew;

          //   group.attributeItems.push(row);
          //   this.$emit("refresh");
          // }
        })
        .catch((err) => {
          if (!row.multiId) {
            // 新增失败，重置属性选择
            row.skuId1688 = "";
          }
        });
    },

    // 数量变化（含右侧加减按钮与手动输入提交，失焦仅 blur 无法覆盖按钮场景）
    handleQuantityChange(group, item) {
      // 新增行且未选择属性时，不处理
      if (!item.skuId1688) return;

      // 统一调用接口（新增或更新）
      const params = {
        multiId: item.multiId || null,
        productId: this.productId,
        productSku: this.productSku,
        url1688: group.url1688,
        skuId1688: item.skuId1688,
        quantity: item.quantity,
        relId: this.currentRelId || this.relId || ""
      };

      addSubMultiRelApi(params)
        .then(res => {
          this.$message.success("数量更新成功");
          this.loadData();
          // 如果是新增（没有 multiId），更新字段
          // if (!item.multiId) {
          //   // const attr = this.attrOptionsMap[group.url1688].find(a => a.key === item.skuId1688);
          //   const attrs = this.attrOptionsMap[group.url1688] || [];
          //   const attr = attrs.find(a => a.key === item.skuId1688);
          //   item.skuAttribute = attr ? attr.value : "";
          //   item.multiId = res.data?.multiId || null;
          //   item.offerSkuId = res.data?.offerSkuId || null;
          //   item.openOfferId = res.data?.openOfferId || "";
          //   item.specId = res.data?.specId || "";
          //   delete item.isNew;

          //   group.attributeItems.push(item);
          // }
        })
        .catch(() => {
          // 失败时重新加载
          this.loadData();
        });
    },

    // 删除
    handleDeleteRow(group, item, index) {
        // 判断是否是最后一行
        const isLastRow = group.displayItems.length === 1;

        // 如果是最后一行，删除整个链接分组（需要确认）
        if (isLastRow) {
          this.$confirm("该链接只剩最后一行，删除后将移除整个链接分组，确定要删除吗？", "提示", {
            confirmButtonText: "确定",
            cancelButtonText: "取消",
            type: "warning"
          }).then(() => {
            const params = {
              productId: this.productId,
              productSku: this.productSku,
              url1688: group.url1688,
              relId: this.currentRelId || this.relId || ""
            };

            removeMultiRelApi(params)
              .then(res => {
                this.$message.success("删除成功");
                // 重新加载数据
                this.loadData();
              })
              .catch(() => {});
          }).catch(() => {});

          return;
        }

        // 不是最后一行的删除逻辑（无需确认，直接删除）
        // 如果是新增行或没有 multiId，直接前端删除
        if (item.isNew || !item.multiId) {
          group.displayItems.splice(index, 1);
          return;
        }

        // 有 multiId，直接调用接口删除
        const params = {
          productId: this.productId,
          productSku: this.productSku,
          multiId: item.multiId,
          url1688: group.url1688,
          relId: this.currentRelId || this.relId || ""
        };

        removeMultiRelApi(params)
          .then(res => {
            this.$message.success("删除成功");
            // 重新加载数据
            this.loadData();
            this.$emit("refresh");
          })
          .catch(() => {});
      },

    // 确定
    handleConfirm() {
      this.$emit("success");
      this.handleClose();
    },

    // 关闭弹窗
    handleClose() {
      this.newLink = "";
      this.linkGroups = [];
      this.attrOptionsMap = {};
      this.currentRelId = null;

      this.$emit("update:show", false);
      // this.$emit("refresh");
    },

    // 处理多属性下拉框聚焦（用户点击下拉框时才加载选项）
    handleAttrSelectFocus(group) {
      // 如果该链接的属性选项还没有加载，则加载
      if (!this.attrOptionsMap[group.url1688] && !this.attrOptionsLoadingSet.has(group.url1688)) {
        this.loadAttributes(group.url1688);
      }
    },
  }
};
</script>

<style scoped>
.add-link-section {
  padding: 15px;
  background: #f5f7fa;
  border-radius: 4px;
  margin-bottom: 20px;
}

.link-group {
  margin-bottom: 20px;
  padding: 15px;
  border: 1px solid #ebeef5;
  border-radius: 4px;
  background: #fff;
}

.link-header {
  display: flex;
  align-items: center;
  margin-bottom: 10px;
}

.link-title {
  font-weight: bold;
  color: #303133;
  font-size: 14px;
  margin-right: 10px;
  flex-shrink: 0;
}

.link-url {
  color: #409eff;
  text-decoration: none;
  font-size: 12px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.link-url:hover {
  text-decoration: underline;
}
</style>
