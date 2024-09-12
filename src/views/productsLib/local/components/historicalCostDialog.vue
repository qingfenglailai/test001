<template>
  <el-dialog
    title="历史成本价"
    :visible="show"
    append-to-body
    :before-close="close"
    width="1000px"
  >
    <el-tabs v-model="type" class="tabs">
      <el-tab-pane label="历史成本" name="A">
        <el-button size="mini" type="primary" class="btn">新增一行</el-button>
        <el-table :data="tableData.A">
          <el-table-column
            label="序号"
            type="index"
            show-overflow-tooltip
            width="50"
          />

          <el-table-column
            label="开始时间"
            align="center"
            prop="beginTime"
            min-width="120"
            :show-overflow-tooltip="true"
          >
            <template slot-scope="{ row }">
              <div>
                {{ row.beginTime || row.beginTimeShowWord }}
              </div>
            </template>
          </el-table-column>
          <el-table-column
            label="截止时间"
            align="center"
            prop="email2"
            min-width="120"
            :show-overflow-tooltip="true"
          />
          <el-table-column
            label="加权成本价(自动计算)"
            align="center"
            prop="email3"
            min-width="120"
            :show-overflow-tooltip="true"
          />
          <el-table-column
            label="创建时间"
            align="center"
            prop="email3"
            min-width="120"
            :show-overflow-tooltip="true"
          />
          <el-table-column
            label="更新时间"
            align="center"
            prop="email3"
            min-width="120"
            :show-overflow-tooltip="true"
          />

          <el-table-column
            fixed="right"
            label="操作"
            align="center"
            width="120px"
            class-name="small-padding fixed-width"
          >
            <template slot-scope="scope">
              <el-button
                size="mini"
                type="text"
                @click="edit('edit', scope.row)"
                v-hasPermi="['system:notice:edit']"
                >删除</el-button
              >
              <el-button
                size="mini"
                type="text"
                @click="edit('edit', scope.row)"
                v-hasPermi="['system:notice:edit']"
                >重算成本</el-button
              >
            </template>
          </el-table-column>
        </el-table>
      </el-tab-pane>
      <el-tab-pane label="按月加权成本" name="M"
        ><el-table :data="tableData.M">
          <el-table-column
            label="序号"
            type="index"
            show-overflow-tooltip
            width="50"
          />

          <el-table-column
            label="时间"
            align="center"
            prop="email1"
            min-width="120"
            :show-overflow-tooltip="true"
          >
          </el-table-column>
          <el-table-column
            label="加权成本价(自动计算)"
            align="center"
            prop="email2"
            min-width="120"
            :show-overflow-tooltip="true"
          />
          <el-table-column
            label="创建时间"
            align="center"
            prop="email3"
            min-width="120"
            :show-overflow-tooltip="true"
          />

          <el-table-column
            fixed="right"
            label="操作"
            align="center"
            width="120px"
            class-name="small-padding fixed-width"
          >
            <template slot-scope="scope">
              <el-button
                size="mini"
                type="text"
                @click="edit('edit', scope.row)"
                v-hasPermi="['system:notice:edit']"
                >重算成本</el-button
              >
            </template>
          </el-table-column>
        </el-table></el-tab-pane
      >
    </el-tabs>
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
