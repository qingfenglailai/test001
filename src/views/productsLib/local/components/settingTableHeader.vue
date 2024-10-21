<template>
  <div>
    <div class="title">表头设置</div>
    <div class="main">
      <draggable v-model="list" draggable=".field">
        <transition-group>
          <div class="field" v-for="field in list" :key="field.prop">
            <i class="el-icon-s-grid draggable-icon"></i>
            <div class="label">{{ field.label }}</div>
            <el-switch v-model="field.show"> </el-switch>
          </div>
        </transition-group>
      </draggable>
    </div>
    <div class="btns">
      <el-button type="default" size="small" @click="reset">重置</el-button>
      <el-button type="primary" size="small" @click.capture="save">应用</el-button>
    </div>
  </div>
</template>
<script>
import draggable from "vuedraggable";
import _ from "lodash";
export default {
  name: "SettingTableHeader",
  components: { draggable },
  data() {
    return {
      list: []
    };
  },
  props: {
    columns: Array
  },
  watch: {
    columns: {
      handler(val) {

        this.list = _.cloneDeep(val);
      },
      immediate: true
    }
  },
  methods: {
    save() {
      this.$emit("columnsChange", this.list);
    },
    reset() {}
  }
};
</script>
<style lang="scss" scoped>
.title {
  text-align: center;
}
.main {
  max-height: 500px;
  overflow: auto;
  .field {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 5px 0;
    cursor: pointer;
    .label {
      flex: 1;
      padding: 0 14px;
    }
  }
}
.btns {
  padding-top: 18px;
  border-top: 1px solid #eee;
  margin-top: 10px;
}
</style>
