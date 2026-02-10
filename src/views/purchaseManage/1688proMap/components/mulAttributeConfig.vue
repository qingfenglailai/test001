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
                placeholder="黑色-均码"
                size="small"
                style="width: 100%"
                @change="handleAttrChange(group, scope.row, scope.$index)"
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
                controls-position="right"
                @blur="handleQuantityBlur(group, scope.row)"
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
      <el-button size="small" @click="handleClose">取消</el-button>
      <el-button type="primary" size="small" @click="handleConfirm">确定</el-button>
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
    }
  },
  data() {
    return {
      loading: false,
      addLinkLoading: false,
      newLink: "",
      linkGroups: [],
      attrOptionsMap: {}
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
        this.loadData();
      }
    }
  },
  methods: {
    // 加载数据
    loadData() {
      this.loading = true;
      const params = { productId: this.productId };
      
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
          this.linkGroups.forEach(group => {
            if (!this.attrOptionsMap[group.url1688]) {
              this.loadAttributes(group.url1688);
            }
          });
        })
        .catch(() => {})
        .finally(() => {
          this.loading = false;
        });
    },
    
    // 加载某个链接的可选属性
    async loadAttributes(url1688) {
      try {
        const res = await selectAttributeByUrl1688Api({ url1688 });
        this.$set(this.attrOptionsMap, url1688, res.data || []);
      } catch (error) {
        console.error("加载属性失败:", error);
      }
    },
    
    // 获取下拉选项（排除其他行已选的）
    getAttrsOptions(group, currentRow) {
      const allAttrs = this.attrOptionsMap[group.url1688] || [];
      const otherSelected = new Set(
        group.displayItems
          .filter(item => item !== currentRow && !item.isNew)
          .map(item => item.skuId1688)
      );
      return allAttrs.filter(attr => !otherSelected.has(attr.key));
    },
    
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
        url1688: this.newLink
      };
      
      addMultiRelApi(params)
        .then(res => {
          this.$message.success("链接添加成功");
          this.newLink = "";
          this.loadData();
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
        quantity: row.quantity || 1
      };
      
      addSubMultiRelApi(params)
        .then(res => {
          this.$message.success(row.multiId ? "更新成功" : "添加成功");
          
          // 更新属性名称
          const attr = this.attrOptionsMap[group.url1688].find(a => a.key === row.skuId1688);
          row.skuAttribute = attr ? attr.value : "";
          
          // 如果是新增，更新字段
          if (!row.multiId) {
            row.multiId = res.data?.multiId || null;
            row.offerSkuId = res.data?.offerSkuId || null;
            row.openOfferId = res.data?.openOfferId || "";
            row.specId = res.data?.specId || "";
            delete row.isNew;
            
            group.attributeItems.push(row);
          }
        })
        .catch((err) => {
          // 显示后端返回的错误信息
          // if (err.msg) {
          //   this.$message.error(err.msg);
          // }
          if (!row.multiId) {
            // 新增失败，重置属性选择
            row.skuId1688 = "";
          }
        });
    },
    
    // 数量变化
    handleQuantityBlur(group, item) {
      // 新增行且未选择属性时，不处理
      if (!item.skuId1688) return;
      
      // 统一调用接口（新增或更新）
      const params = {
        multiId: item.multiId || null,
        productId: this.productId,
        productSku: this.productSku,
        url1688: group.url1688,
        skuId1688: item.skuId1688,
        quantity: item.quantity
      };
      
      addSubMultiRelApi(params)
        .then(res => {
          this.$message.success("数量更新成功");
          
          // 如果是新增（没有 multiId），更新字段
          if (!item.multiId) {
            const attr = this.attrOptionsMap[group.url1688].find(a => a.key === item.skuId1688);
            item.skuAttribute = attr ? attr.value : "";
            item.multiId = res.data?.multiId || null;
            item.offerSkuId = res.data?.offerSkuId || null;
            item.openOfferId = res.data?.openOfferId || "";
            item.specId = res.data?.specId || "";
            delete item.isNew;
            
            group.attributeItems.push(item);
          }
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
              url1688: group.url1688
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
          url1688: group.url1688
        };
        
        removeMultiRelApi(params)
          .then(res => {
            this.$message.success("删除成功");
            // 重新加载数据
            this.loadData();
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
      this.dialogVisible = false;
    }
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