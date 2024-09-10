<template>
  <el-form
    ref="form"
    class="section"
    :model="formData"
    :rules="rules"
    label-width="100px"
  >
    <div class="section-title">商品描述</div>
    <div class="section-content">
      <el-row>
        <el-col :span="24">
          <el-form-item label="商品详细描述">
            <Editor v-model="formData.productExpression" :min-height="240" />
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
  name: "ProductDescription",
  components: { Editor },
  mixins: [editMixins],
  data() {
    return {
      rules: {}
    };
  },

  methods: {}
};
</script>
