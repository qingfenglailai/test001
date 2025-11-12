<template>
  <el-dialog
    :title="title"
    :visible="show"
    append-to-body
    :before-close="handleClose"
    :width="width"
  >
    <el-form
      ref="form"
      :model="formData"
      :rules="rules"
      label-width="100px"
      class="formbox"
      v-loading="saveLoading"
    >
      <el-form-item label="输入1688链接">
        <el-input v-model="formData.link" placeholder="输入1688链接"></el-input>
        <el-button type="primary" @click="addLink">添加</el-button>
      </el-form-item>

      <el-table :data="tableData" border style="width: 100%">
        <el-table-column prop="link" label="1688链接" width="150"></el-table-column>
        <el-table-column prop="supplier" label="供应商" width="150"></el-table-column>
        <el-table-column prop="image" label="1688图" width="150"></el-table-column>
        <el-table-column prop="info" label="1688商品信息" width="200"></el-table-column>
        <el-table-column prop="attributes" label="1688属性" width="150"></el-table-column>
        <el-table-column prop="isMatched" label="是否返佣" width="100"></el-table-column>
        <el-table-column prop="batchQuantity" label="起批量" width="100"></el-table-column>
        <el-table-column label="操作" width="200">
          <template slot-scope="scope">
            <el-button size="mini" @click="handleEdit(scope.$index, scope.row)">默认</el-button>
            <el-button size="mini" @click="handleMatch(scope.$index, scope.row)">配对</el-button>
            <el-button size="mini" type="danger" @click="handleDelete(scope.$index, scope.row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-form>
    <div slot="footer">
      <el-button type="default" size="mini" @click="handleClose">取消</el-button>
      <el-button type="primary" size="mini" @click="handleSave">保存</el-button>
    </div>
  </el-dialog>
</template>

<script>
export default {
  name: "moreSourceDialog",
  props: {
    show: {
      type: Boolean,
      default: false
    },
    title: {
      type: String,
      default: "选择更多货源"
    },
    width: {
      type: String,
      default: "600px"
    },
    sureLoading: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      saveLoading: false,
      formData: {
        link: ''
      },
      rules: {},
      tableData: [
        {
          link: '链接1',
          supplier: '中山急速巨兴服饰有限公司',
          image: '--',
          info: '羊毛连裤袜秋冬灰色打底裤200g加绒保暖长腿显瘦防勾丝......',
          attributes: '黑色-均码',
          isMatched: '是',
          batchQuantity: 2
        },
        {
          link: '链接2',
          supplier: '国安温泉休闲商务产业园区钰庆渔具厂',
          image: '--',
          info: '未匹配',
          attributes: '--',
          isMatched: '否',
          batchQuantity: 3
        }
      ]
    };
  },
  methods: {
    handleSave() {
      this.$emit("save");
    },
    handleClose() {
      this.$emit("update:show", false);
    },
    addLink() {
      // Add logic to handle adding a new link
    },
    handleEdit(index, row) {
      // Add logic to handle editing a row
    },
    handleMatch(index, row) {
      // Add logic to handle matching a row
    },
    handleDelete(index, row) {
      // Add logic to handle deleting a row
    }
  }
};
</script>

<style scoped lang="scss">
.formbox {
  width: 90%;
}
</style>