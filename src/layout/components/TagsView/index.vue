<template>
  <div id="tags-view-container" class="tags-view-container">
    <scroll-pane ref="scrollPane" class="tags-view-wrapper" @scroll="handleScroll">
      <router-link
        v-for="tag in visitedViews"
        ref="tag"
        :key="tag.path"
        :class="isActive(tag)?'active':''"
        :to="{ path: tag.path, query: tag.query, fullPath: tag.fullPath }"
        tag="span"
        class="tags-view-item"
        :style="activeStyle(tag)"
        @click.middle.native="!isAffix(tag)?closeSelectedTag(tag):''"
        @contextmenu.prevent.native="openMenu(tag,$event)"
      >
        {{ tag.title }}
        <span v-if="!isAffix(tag)" class="el-icon-close" @click.prevent.stop="closeSelectedTag(tag)" />
      </router-link>
    </scroll-pane>
    <ul v-show="visible" :style="{left:left+'px',top:top+'px'}" class="contextmenu">
      <li @click="refreshSelectedTag(selectedTag)">刷新页面</li>
      <li v-if="!isAffix(selectedTag)" @click="closeSelectedTag(selectedTag)">关闭当前</li>
      <li @click="closeOthersTags">关闭其他</li>
      <li @click="closeAllTags(selectedTag)">关闭所有</li>


      <!-- 新增：钉住相关选项 -->
      <li v-if="!isPinned(selectedTag)" @click="togglePin">钉住页签</li>
      <li v-else @click="togglePin">取消钉住</li>


    </ul>
  </div>
</template>

<script>
import ScrollPane from './ScrollPane'
import path from 'path'

export default {
  components: { ScrollPane },
  data() {
    return {
      visible: false,
      top: 0,
      left: 0,
      selectedTag: {},
      affixTags: [],
      pinnedTabs: [] // 新增：用于存储已钉住的标签页路径
    }
  },
  computed: {
    visitedViews() {
      return this.$store.state.tagsView.visitedViews
    },
    routes() {
      return this.$store.state.permission.routes
    },
    theme() {
      return this.$store.state.settings.theme;
    }
  },
  watch: {
    $route() {
      this.addTags()
      this.moveToCurrentTag()
    },
    visible(value) {
      if (value) {
        document.body.addEventListener('click', this.closeMenu)
      } else {
        document.body.removeEventListener('click', this.closeMenu)
      }
    }
  },
  mounted() {
    // 从 localStorage 加载已钉住的标签页
    const savedPinnedTabs = localStorage.getItem('pinnedTabs')
    this.pinnedTabs = savedPinnedTabs ? JSON.parse(savedPinnedTabs) : [];
    console.log(this.pinnedTabs,'已钉住的标签页');
    


    this.initTags();
    this.addTags();
  },
  methods: {
    isActive(route) {
      return route.path === this.$route.path
    },
    activeStyle(tag) {
      if (!this.isActive(tag)) return {};
      return {
        "background-color": this.theme,
        "border-color": this.theme
      };
    },
    isAffix(tag) {
      return tag.meta && tag.meta.affix
    },
    filterAffixTags(routes, basePath = '/') {
      let tags = []
      routes.forEach(route => {
        if (route.meta && route.meta.affix) {
          const tagPath = path.resolve(basePath, route.path)
          tags.push({
            fullPath: tagPath,
            path: tagPath,
            name: route.name,
            meta: { ...route.meta }
          })
        }
        if (route.children) {
          const tempTags = this.filterAffixTags(route.children, route.path)
          if (tempTags.length >= 1) {
            tags = [...tags, ...tempTags]
          }
        }
      })
      return tags
    },
    initTags() {
      const affixTags = this.affixTags = this.filterAffixTags(this.routes)
      for (const tag of affixTags) {
        // Must have tag name
        if (tag.name) {
          this.$store.dispatch('tagsView/addVisitedView', tag)
        }
      };
      const validPinnedTabs = [];
      this.pinnedTabs.forEach(tagInfo => {
      // 数据校验：确保必要字段存在
          if (!tagInfo.path || !tagInfo.name) {
            console.warn('跳过无效的钉住标签:', tagInfo)
            return
          }
          // 获取有效的 title
          const title = tagInfo.title || tagInfo.meta?.title || '未命名页面'
          // 构造完整的标签视图对象
          const tagView = {
            path: tagInfo.path,
            name: tagInfo.name,
            title: title,  // 顶层添加 title
            meta: {
              ...tagInfo.meta,
              title: title  // meta 中也添加 title
            },
            fullPath: tagInfo.fullPath || tagInfo.path,
            query: tagInfo.query || {}
          }

          this.$store.dispatch('tagsView/addVisitedView', tagView)
          validPinnedTabs.push(tagInfo)
        })

        // 更新 pinnedTabs，移除无效数据
        if (validPinnedTabs.length !== this.pinnedTabs.length) {
          this.pinnedTabs = validPinnedTabs
          localStorage.setItem('pinnedTabs', JSON.stringify(this.pinnedTabs))
        };
      // this.pinnedTabs.forEach(tagInfo => {
      //   const tagView = {
      //     path: tagInfo.path,
      //     name: tagInfo.name,
      //     meta: {
      //       title: tagInfo.title || tagInfo.meta?.title
      //     },
      //     fullPath: tagInfo.fullPath || tagInfo.path
      //   }
      //   this.$store.dispatch('tagsView/addVisitedView', tagView)
      // });

    },
    addTags() {
      const { name } = this.$route
      if (name) {
        this.$store.dispatch('tagsView/addView', this.$route)
      }

      // 如果是钉住的标签页，确保它始终存在
      // if (this.pinnedTabs.includes(this.$route.path)) {
      //   this.$store.dispatch('tagsView/addVisitedView', this.$route)
      // }
      const isPinned = this.pinnedTabs.some(tab => tab.path === this.$route.path)
      if (isPinned) {
        this.$store.dispatch('tagsView/addVisitedView', this.$route)
      }


      return false
    },
    moveToCurrentTag() {
      const tags = this.$refs.tag
      this.$nextTick(() => {
        for (const tag of tags) {
          if (tag.to.path === this.$route.path) {
            this.$refs.scrollPane.moveToTarget(tag)
            // when query is different then update
            if (tag.to.fullPath !== this.$route.fullPath) {
              this.$store.dispatch('tagsView/updateVisitedView', this.$route)
            }
            break
          }
        }
      })
    },
    refreshSelectedTag(view) {
      this.$store.dispatch('tagsView/delCachedView', view).then(() => {
        const { fullPath } = view
        this.$nextTick(() => {
          this.$router.replace({
            path: '/redirect' + fullPath
          })
        })
      })
    },
    closeSelectedTag(view) {
      this.$store.dispatch('tagsView/delView', view).then(({ visitedViews }) => {
        if (this.isActive(view)) {
          this.toLastView(visitedViews, view)
        }
      })
    },
    closeOthersTags() {
      this.$router.push(this.selectedTag).catch(()=>{});
      this.$store.dispatch('tagsView/delOthersViews', this.selectedTag).then(() => {
        this.moveToCurrentTag()
      })
    },
    closeAllTags(view) {
      this.$store.dispatch('tagsView/delAllViews').then(({ visitedViews }) => {
        if (this.affixTags.some(tag => tag.path === this.$route.path)) {
          return
        }
        this.toLastView(visitedViews, view)
      })
    },
    toLastView(visitedViews, view) {
      const latestView = visitedViews.slice(-1)[0]
      if (latestView) {
        this.$router.push(latestView.fullPath)
      } else {
        // now the default is to redirect to the home page if there is no tags-view,
        // you can adjust it according to your needs.
        if (view.name === 'Dashboard') {
          // to reload home page
          this.$router.replace({ path: '/redirect' + view.fullPath })
        } else {
          this.$router.push('/')
        }
      }
    },
    openMenu(tag, e) {
      const menuMinWidth = 105
      const offsetLeft = this.$el.getBoundingClientRect().left // container margin left
      const offsetWidth = this.$el.offsetWidth // container width
      const maxLeft = offsetWidth - menuMinWidth // left boundary
      const left = e.clientX - offsetLeft + 15 // 15: margin right

      if (left > maxLeft) {
        this.left = maxLeft
      } else {
        this.left = left
      }

      this.top = e.clientY
      this.visible = true
      this.selectedTag = tag
    },
    closeMenu() {
      this.visible = false
    },
    handleScroll() {
      this.closeMenu()
    },

    // 判断页签是否被钉住
    isPinned(tag) {
      return this.pinnedTabs.some(pinnedTab => pinnedTab.path === tag.path)
    },

    // 切换“钉住”状态
    // togglePin() {
    //   const tagPath = this.selectedTag.path
    //   const index = this.pinnedTabs.findIndex(tab => tab.path === tagPath)

    //   if (index > -1) {
    //     // 取消钉住
    //     this.pinnedTabs.splice(index, 1);
    //     this.$message.success('取消钉住成功')
    //     // 直接关闭该页签
    //     // this.closeSelectedTag(this.selectedTag);
    //   } else {
    //     // 钉住
    //     this.pinnedTabs.push({
    //       path: this.selectedTag.path,
    //       name: this.selectedTag.name,
    //       meta: { ...this.selectedTag.meta },
    //       fullPath: this.selectedTag.fullPath,
    //       title: this.selectedTag.title || this.selectedTag.meta?.title
    //     });
    //     this.$message.success('钉住页签成功')
    //   }
    //   localStorage.setItem('pinnedTabs', JSON.stringify(this.pinnedTabs))

    //   // 触发更新（可选）
    //   // this.$emit('update:pinned', this.pinnedTabs.findIndex(tab => tab.path === tagPath) > -1)
    // },

    togglePin() {
      const selectedTag = this.selectedTag
      const tagPath = selectedTag.path
      // 数据校验：确保有有效的 title
      const title = selectedTag.title || selectedTag.meta?.title
      if (!title || title === 'no-name') {
        this.$message.warning('该页签缺少标题信息，无法钉住')
        return
      }

      const index = this.pinnedTabs.findIndex(tab => tab.path === tagPath)

      if (index > -1) {
        // 取消钉住
        this.pinnedTabs.splice(index, 1)
        this.$message.success('取消钉住成功')
      } else {
        // 钉住：保存完整且一致的数据结构
        const pinnedTag = {
          path: selectedTag.path,
          name: selectedTag.name,
          title: title,
          meta: {
            ...selectedTag.meta,
            title: title
          },
          fullPath: selectedTag.fullPath || selectedTag.path,
          query: selectedTag.query || {}
        }
        this.pinnedTabs.push(pinnedTag)
        this.$message.success('钉住页签成功')
        console.log('钉住的标签数据:', pinnedTag)
      }

    // 保存到 localStorage
    localStorage.setItem('pinnedTabs', JSON.stringify(this.pinnedTabs))
  },

  }
}
</script>

<style lang="scss" scoped>
.tags-view-container {
  height: 34px;
  width: 100%;
  background: #fff;
  border-bottom: 1px solid #d8dce5;
  box-shadow: 0 1px 3px 0 rgba(0, 0, 0, .12), 0 0 3px 0 rgba(0, 0, 0, .04);
  .tags-view-wrapper {
    .tags-view-item {
      display: inline-block;
      position: relative;
      cursor: pointer;
      height: 26px;
      line-height: 26px;
      border: 1px solid #d8dce5;
      color: #495060;
      background: #fff;
      padding: 0 8px;
      font-size: 12px;
      margin-left: 5px;
      margin-top: 4px;
      &:first-of-type {
        margin-left: 15px;
      }
      &:last-of-type {
        margin-right: 15px;
      }
      &.active {
        background-color: #42b983;
        color: #fff;
        border-color: #42b983;
        &::before {
          content: '';
          background: #fff;
          display: inline-block;
          width: 8px;
          height: 8px;
          border-radius: 50%;
          position: relative;
          margin-right: 2px;
        }
      }
    }
  }
  .contextmenu {
    margin: 0;
    background: #fff;
    z-index: 3000;
    position: absolute;
    list-style-type: none;
    padding: 5px 0;
    border-radius: 4px;
    font-size: 12px;
    font-weight: 400;
    color: #333;
    box-shadow: 2px 2px 3px 0 rgba(0, 0, 0, .3);
    li {
      margin: 0;
      padding: 7px 16px;
      cursor: pointer;
      &:hover {
        background: #eee;
      }
    }
  }
}
</style>

<style lang="scss">
//reset element css of el-icon-close
.tags-view-wrapper {
  .tags-view-item {
    .el-icon-close {
      width: 16px;
      height: 16px;
      vertical-align: 2px;
      border-radius: 50%;
      text-align: center;
      transition: all .3s cubic-bezier(.645, .045, .355, 1);
      transform-origin: 100% 50%;
      &:before {
        transform: scale(.6);
        display: inline-block;
        vertical-align: -3px;
      }
      &:hover {
        background-color: #b4bccc;
        color: #fff;
      }
    }
  }
}

</style>
