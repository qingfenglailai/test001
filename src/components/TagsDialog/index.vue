<template>
  <el-dialog
    :visible="show"
    append-to-body
    :before-close="close"
    width="1000px"
  >
    <div class="header" slot="title">
      <div class="title">选择商品标签</div>
      <el-input
        size="small"
        class="search-input"
        placeholder="搜索"
        v-model="keywords"
      >
        <i slot="prefix" class="el-icon-search icon"></i>
      </el-input>
    </div>
    <div class="content">
      <template>
        <div class="top">
          <el-checkbox
            v-model="checkedAll"
            :indeterminate="isIndeterminate"
          ></el-checkbox>
          <div class="checkbox-label" @click="selectAll">全选</div>
          <div class="checkbox-label" @click="selectInvert">反选</div>
          <div class="checkbox-label" @click="clearSelected">清空</div>
        </div>
        <el-checkbox-group v-model="selected" class="tag-list">
          <el-checkbox
            :label="tag.id"
            v-for="tag in tagList"
            :key="tag.id"
            class="tag"
            v-show="tag.show"
            >{{ tag.labelName }}
          </el-checkbox>
        </el-checkbox-group>
      </template>
    </div>
    <div slot="footer">
      <el-button type="default" size="mini" @click="close">取消</el-button>
      <el-button type="primary" size="mini" @click="save">确认</el-button>
    </div>
  </el-dialog>
</template>
<script>
import { productLocalLabelList } from "@/api/productLib/index";
import _ from "lodash";
export default {
  name: "TagDialog",
  components: {},
  props: {
    show: Boolean,

    data: [Array, String],
    type: {
      type: String,
      default: "checkbox"
    }
  },
  data() {
    return {
      tagList: [],
      selected: [],
      tagMap: {},
      keywords: ""
    };
  },
  computed: {
    checkedAll: {
      get() {
        return (
          this.selected.length === this.tagList.length &&
          this.selected.length !== 0
        );
      },
      set(value) {
        if (value) {
          this.selected = this.tagList.map(v => v.id);
        } else {
          this.selected = [];
        }
      }
    },
    isIndeterminate() {
      return this.selected.length && !this.checkedAll ? true : false;
    }
  },
  watch: {
    show(val) {
      if (val) {
        this.init();
      } else {
        this.reset();
      }
    },
    keywords(val) {
      let result = {};
      let countryMap = this.countryMap;
      Object.keys(countryMap).forEach(key => {
        let group = key[0];
        let v = countryMap[key];
        let str = (
          v.countryCode +
          v.countryNameCN +
          v.countryNameEn
        ).toLowerCase();
        let show = false;
        if (str.indexOf(val.toLowerCase()) > -1) {
          show = true;
        }
        if (result[group]) {
          if (show && !result[group].show) {
            result[group].show = true;
          }
          result[group].list.push({ ...v, show });
        } else {
          result[group] = {
            groupName: group,
            show,
            list: [{ ...v, show }]
          };
        }
      });
      this.countryList = result;
    }
  },
  mounted() {
    this.productLocalLabelList();
  },
  methods: {
    selectAll() {
      this.checkedAll = true;
    },
    selectInvert() {
      let selected = this.selected;
      let all = Object.keys(this.countryMap);
      this.selected = _.difference(all, selected);
    },
    clearSelected() {
      this.checkedAll = false;
    },
    jumpAnchorPonit(e) {
      let anchor = e.target.dataset.anchor;
      if (!anchor) {
        return;
      }
      let target = this.$refs[anchor][0];

      target && target.scrollIntoView({ behavior: "smooth" });
    },
    productLocalLabelList() {
      productLocalLabelList().then(res => {
        let tagMap = {};
        this.tagList = res.data.map(v => {
          tagMap[v.id] = v;
          return { ...v, show: true };
        });
        this.tagMap = tagMap;
      });
    },
    selectProducts(products) {
      this.selectedProducts = products;
    },
    init() {
      this.selected = this.data || [];
    },
    reset() {
      this.selected = [];
      this.radioSelected = "";
      this.keywords = "";
    },
    save() {
      let selected = this.selected;
      if (selected.length === 0) {
        this.$message.error("请至少选择一个标签！");
        return;
      }

      // 转成完整数据返回
      let tagMap = this.tagMap;
      selected = selected.map(v => tagMap[v]);

      this.$emit("save", selected);
      this.close();
    },
    close() {
      this.$emit("update:show", false);
    }
  }
};
</script>
<style lang="scss" scoped>
::v-deep .el-checkbox__label {
  width: calc(100% - 20px);
  white-space: break-spaces;
}
/* 整个滚动条 */
::-webkit-scrollbar {
  width: 8px; /* 设置滚动条的宽度 */
}

/* 滚动条轨道 */
::-webkit-scrollbar-track {
  background: #f1f1f1; /* 设置滚动条轨道的背景颜色 */
  border-radius: 4px;
}

/* 滚动条的滑块 */
::-webkit-scrollbar-thumb {
  background: #aaa; /* 设置滚动条滑块的背景颜色 */
  border-radius: 6px;
}

/* 当鼠标悬停在滑块上 */
::-webkit-scrollbar-thumb:hover {
  background: #999; /* 设置滚动条滑块的背景颜色 */
}
.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-right: 60px;
  margin-top: -8px;
  .search-input {
    width: 200px;
    .icon {
      height: 32px;
      display: flex;
      align-items: center;
      padding-left: 6px;
    }
  }
}

.content {
  max-height: 500px;
  min-height: 200px;
  overflow: hidden;
  position: relative;

  .top {
    display: flex;
    align-items: center;
    margin-bottom: 20px;
    .checkbox-label {
      margin-left: 14px;
      cursor: pointer;
    }
  }
  .tag-list {
    .tag {
      width: 20%;

      box-sizing: border-box;
      margin: 0 0 10px 0;
    }
  }
}
</style>
