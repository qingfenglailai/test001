<template>
  <div class="section">
    <div class="section-title">操作日志</div>
    <div class="setcion-content">
      <el-table :data="data" size="mini">
        <el-table-column type="index" label="序号" width="50" />

        <el-table-column label="操作人" prop="operateBy"></el-table-column>
        <el-table-column label="操作内容" prop="content"></el-table-column>
        <el-table-column label="操作时间" prop="gmtModified"></el-table-column>
      </el-table>
    </div>
  </div>
</template>
<script>
export default {
  name: "OperationLog",
  data() {
    return {};
  },
  props: {
    data: {
      type: Array,
      default() {
        return [];
      }
    }
  },
  methods: {}
};
</script>
