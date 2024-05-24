<template>
  <div class="tags" :style="{width:widthStyle}">
    <el-tag
      v-for="item in proTags"
      :key="item.id"
      class="tag"
      :type="item.isSelect ? '' : 'info'"
      :effect="item.isSelect ? 'plain' : 'plain'"
      size="medium"
    >
      {{ item.tagName }}
    </el-tag>
  </div>
</template>

<script>
export default {
  name:'TagView',
  props: {
    tagList: {
      type: Array,
      default: () => {
        return []
      },
    },
    selectTags: {
      type: Array,
      default: () => {
        return []
      },
    },
    widthStyle:{
      type:String,
      default:'1000px'
    }
  },
  computed: {
    proTags() {
      const arr = []
      this.tagList.forEach((item) => {
        if (this.selectTags.includes(item.id)) {
          arr.push({
            id: item.id,
            tagName: item.tagName,
            isSelect: true,
          })
        }
      })
      return arr
    },
  },
  methods: {},
}
</script>

<style lang="scss" scoped>
.tags {
  text-align: left;
  margin-bottom: 10px;
}
.el-tag {
  margin-right: 10px;
  margin-bottom: 10px;
}
</style>
