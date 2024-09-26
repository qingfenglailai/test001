<template>
  <el-dialog
    :visible="show"
    append-to-body
    :before-close="close"
    width="1000px"
  >
    <div class="header" slot="title">
      <div class="title">选择国家</div>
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
      <template v-if="type === 'checkbox'">
        <div class="top">
          <el-checkbox
            v-model="checkedAll"
            :indeterminate="isIndeterminate"
          ></el-checkbox>
          <div class="checkbox-label" @click="selectAll">全选</div>
          <div class="checkbox-label" @click="selectInvert">反选</div>
          <div class="checkbox-label" @click="clearSelected">清空</div>
        </div>
        <el-checkbox-group v-model="selected" class="groups">
          <div
            class="group"
            v-for="group in countryList"
            :key="group.groupName"
            v-show="group.show"
          >
            <div class="group-name" :ref="group.groupName">
              {{ group.groupName }}
            </div>
            <div class="country-list">
              <el-checkbox
                :label="country.countryCode"
                v-for="country in group.list"
                :key="country.countryCode"
                class="country"
                v-show="country.show"
                >{{ country.countryNameCN }}</el-checkbox
              >
            </div>
          </div>
        </el-checkbox-group>
      </template>

      <el-radio-group
        v-model="radioSelected"
        class="groups"
        v-if="type === 'radio'"
      >
        <div
          class="group"
          v-for="group in countryList"
          :key="group.groupName"
          v-show="group.show"
        >
          <div class="group-name" :ref="group.groupName">
            {{ group.groupName }}
          </div>
          <div class="country-list">
            <el-radio
              :label="country.countryCode"
              v-for="country in group.list"
              :key="country.countryCode"
              class="country"
              v-show="country.show"
              >{{ country.countryNameCN }}</el-radio
            >
          </div>
        </div>
      </el-radio-group>
      <div class="navs" @click="jumpAnchorPonit">
        <div
          class="nav"
          v-for="group in countryList"
          :key="group.groupName"
          :data-anchor="group.groupName"
        >
          {{ group.groupName }}
        </div>
      </div>
    </div>
    <div slot="footer">
      <el-button type="default" size="mini" @click="close">取消</el-button>
      <el-button type="primary" size="mini" @click="save">确认</el-button>
    </div>
  </el-dialog>
</template>
<script>
import { listCountry } from "@/api/product/country";
import _ from "lodash";
export default {
  name: "CountryDialog",
  components: {},
  props: {
    show: Boolean,

    data: [Array, String],
    type: {
      type: String,
      default: "checkbox"
    },
    bindKey: {
      type: String,
      default: "countryCode"
    }
  },
  data() {
    return {
      countryList: {},
      selected: [],
      countryMap: {},
      keywords: "",
      radioSelected: ""
    };
  },
  computed: {
    checkedAll: {
      get() {
        return this.selected.length === Object.keys(this.countryMap).length;
      },
      set(value) {
        if (value) {
          this.selected = Object.keys(this.countryMap);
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
    this.getCountryList();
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
    getCountryList() {
      listCountry().then(res => {
        let result = {};
        let countryMap = {};
        res.data.forEach(v => {
          let group = v.countryCode[0];
          countryMap[v.countryCode] = v;
          if (result[group]) {
            result[group].list.push({ ...v, show: true });
          } else {
            result[group] = {
              groupName: group,
              show: true,
              list: [{ ...v, show: true }]
            };
          }
        });
        this.countryMap = countryMap;
        this.countryList = result;
      });
    },
    selectProducts(products) {
      this.selectedProducts = products;
    },
    init() {
      let data = this.data;
      let bindKey = this.bindKey;
      let countryList = this.countryList;
      if (bindKey !== "countryCode") {
        // 查找对应得countryCode
        if (this.type === "radio") {
          data = countryList.find(v => v[bindKey] === data)?.countryCode || "";
        } else if (this.type === "checkbox") {
          data = data
            .map(v => {
              return (
                countryList.find(v => v[bindKey] === data)?.countryCode || ""
              );
            })
            .filter(v => v);
        }
      }
      if (this.type === "radio") {
        this.radioSelected = data;
      } else if (this.type === "checkbox") {
        this.selected = data;
      }
    },
    reset() {
      this.selected = [];
      this.radioSelected = "";
      this.keywords = "";
    },
    save() {
      let selected = this.type === "radio" ? this.radioSelected : this.selected;
      if (this.type === "radio" && !selected) {
        this.$message.error("请选择国家！");
        return;
      } else if (this.type === "checkbox" && selected.length === 0) {
        this.$message.error("请至少选择一个国家！");
        return;
      }

      // 转成完整数据返回
      let countryMap = this.countryMap;
      selected = Array.isArray(selected)
        ? selected.map(v => countryMap[v])
        : countryMap[selected];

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
  height: 500px;
  overflow: hidden;
  position: relative;

  .navs {
    position: absolute;
    right: 32px;
    top: 0;
    width: 20px;
    height: 100%;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    .nav {
      font-size: 12px;
      color: #333;
      line-height: 18px;
      cursor: pointer;
      &.actived,
      &:hover {
        color: #409eff;
      }
    }
  }
  .top {
    display: flex;
    align-items: center;
    margin-bottom: 20px;
    .checkbox-label {
      margin-left: 14px;
      cursor: pointer;
    }
  }
  .groups {
    height: calc(100% - 40px);
    overflow: auto;
    width: 100%;
    .group {
      margin-bottom: 20px;
      font-size: 14px;
      .group-name {
        margin-bottom: 10px;
        font-weight: bold;
        &::before {
          content: "";
          display: inline-block;
          vertical-align: middle;
          width: 3px;
          height: 14px;
          background: #409eff;
          border-radius: 2px;
          margin-right: 10px;
          margin-top: -3px;
        }
      }
      .country-list {
        padding: 0 50px 0 12px;
        .country {
          width: 20%;

          box-sizing: border-box;
          margin: 0 0 10px 0;
        }
      }
    }
  }
}
</style>
