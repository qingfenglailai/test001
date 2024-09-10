<template>
  <el-form
    ref="form"
    class="section"
    :model="formData"
    :rules="rules"
    label-width="100px"
  >
    <div class="section-title">质检信息</div>
    <div class="section-content">
      <el-row>
        <el-col :span="24">
          <el-form-item label="质检要求">
            <Editor v-model="formData.qualityCheckInfo" :min-height="240" />
          </el-form-item>
        </el-col>
      </el-row>
    </div>
  </el-form>
</template>
<script>
import Editor from "@/components/Editor";
import editMixins from "../editMixins";
export default {
  name: "QualityInspectionInfo",
  components: { Editor },
  data() {
    return {
      rules: {}
    };
  },

  mixins: [editMixins],
  methods: {}
};
</script>
