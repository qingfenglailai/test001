<template>
  <el-dialog
    title="使用URL地址上传"
    :visible="show"
    append-to-body
    :before-close="close"
    width="600px"
  >
    <el-form
      ref="form"
      :model="formData"
      :rules="rules"
      label-width="80px"
      class="form"
    >
      <el-form-item label="图片地址URL" prop="img">
        <el-input
          type="textarea"
          :rows="6"
          placeholder="请输入网络图片地址，可换行输入多个地址，必须是https网址"
        ></el-input>
      </el-form-item>
    </el-form>
    <div slot="footer">
      <el-button type="default" size="mini" @click="close">取消</el-button>
      <el-button type="primary" size="mini" @click="save" :loading="saveLoading"
        >确认</el-button
      >
    </div>
  </el-dialog>
</template>
<script>
import _ from "lodash";
import {
  productLocalCostHistoryDelete,
  productLocalCostHistoryList,
  productLocalCostHistoryRecount,
  productLocalCostHistorySave
} from "@/api/productLib/index";
export default {
  name: "HistoricalCostDialog",
  components: {},
  props: {
    show: Boolean,
    id: String
  },
  data() {
    return {
      saveLoading: false,
      formData: {
        content: "",
        title: ""
      },
      cloneFormData: {},
      rules: {
        title: [
          { required: true, message: "标签名称不能为空", trigger: "blur" },
          {
            min: 2,
            max: 10,
            message: "标签名称限制：2-10个字符",
            trigger: "blur"
          }
        ],
        content: [
          { required: true, message: "标签内容不能为空", trigger: "blur" },
          {
            max: 10,
            message: "标签内容最大字符数限制500个字符",
            trigger: "blur"
          }
        ]
      },
      selectProductShow: true,
      selectedProducts: [],
      type: "A",
      tableData: {
        A: [],
        M: []
      }
    };
  },
  watch: {
    show(val) {
      if (val) {
        this.getTableData();
      } else {
        this.reset();
      }
    },
    type(val) {
      if (!this.tableData[val].length) {
        this.getTableData();
      }
    }
  },
  mounted() {
    this.cloneFormData = _.cloneDeep(this.formData);
  },
  methods: {
    getTableData() {
      productLocalCostHistoryList({
        costType: this.type,
        productId: this.id
      }).then(res => {
        this.tableData[this.type] = res.data;
      });
    },

    save() {
      this.$refs["form"].validate(valid => {
        if (!valid) {
          return;
        }
        // 发送请求
        this.close();
        this.$emit("save");
      });
    },
    reset() {},
    close() {
      this.$emit("update:show", false);
    }
  }
};
</script>
<style lang="scss" scoped>
.tabs {
  margin-top: -15px;
  .btn {
    margin-bottom: 10px;
  }
}
</style>
