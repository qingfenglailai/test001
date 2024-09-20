<template>
  <el-dialog
    title="历史成本价"
    :visible="show"
    append-to-body
    :before-close="close"
    width="1100px"
  >
    <el-tabs v-model="type" class="tabs" v-loading="loading">
      <el-tab-pane label="历史成本" name="A">
        <el-button size="mini" type="primary" class="btn" @click="add"
          >新增一行</el-button
        >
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
            prop="endTime"
            min-width="150"
            :show-overflow-tooltip="true"
          >
            <template slot-scope="{ row, $index }">
              <el-date-picker
                style="width: 140px"
                v-model="row.endTime"
                type="date"
                placeholder="选择日期"
                v-if="$index === 0"
                size="mini"
                @change="endTimeChange(row)"
                format="yyyy-MM-dd"
                value-format="yyyy-MM-dd"
                :picker-options="options"
              >
              </el-date-picker>
              <div v-else>
                {{ row.endTime }}
              </div>
            </template>
          </el-table-column>
          <el-table-column
            label="加权成本价(自动计算)"
            align="center"
            prop="costPrice"
            min-width="120"
            :show-overflow-tooltip="true"
          />
          <el-table-column
            label="创建时间"
            align="center"
            prop="gmtCreate"
            min-width="120"
            :show-overflow-tooltip="true"
          />
          <el-table-column
            label="更新时间"
            align="center"
            prop="gmtModified"
            min-width="120"
            :show-overflow-tooltip="true"
          />

          <el-table-column
            fixed="right"
            label="操作"
            align="center"
            width="160px"
            class-name="small-padding fixed-width"
          >
            <template slot-scope="{ row, $index }">
              <el-button
                size="mini"
                type="text"
                v-if="$index === 0"
                @click="remove(row, $index)"
              >
                删除
              </el-button>
              <el-button
                size="mini"
                type="text"
                v-if="row.id"
                @click="recount(row)"
              >
                {{ row.costPrice ? "重算成本" : "计算成本" }}
              </el-button>
              <el-button
                size="mini"
                type="text"
                v-if="row.change"
                @click="save(row)"
              >
                确认保存
              </el-button>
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
            prop="monthDate"
            min-width="120"
            :show-overflow-tooltip="true"
          >
            <template slot-scope="{ row }">
              {{ row.monthDate || row.monthDateShowWord }}
            </template>
          </el-table-column>
          <el-table-column
            label="加权成本价(自动计算)"
            align="center"
            prop="costPrice"
            min-width="120"
            :show-overflow-tooltip="true"
          />
          <el-table-column
            label="创建时间"
            align="center"
            prop="gmtCreate"
            min-width="120"
            :show-overflow-tooltip="true"
          >
          </el-table-column>

          <el-table-column
            fixed="right"
            label="操作"
            align="center"
            width="120px"
            class-name="small-padding fixed-width"
          >
            <template slot-scope="{ row }">
              <el-button
                size="mini"
                type="text"
                v-if="row.monthDateShowWord !== '开始'"
                @click="recount(row)"
                >重算成本</el-button
              >
            </template>
          </el-table-column>
        </el-table></el-tab-pane
      >
    </el-tabs>
  </el-dialog>
</template>
<script>
import _ from "lodash";
import moment from "moment";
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
      },
      loading: false,
      options: {
        disabledDate: time => {
          let beginTime = this.tableData[this.type][0]?.beginTime;
          console.log("beginTime:", beginTime);
          if (beginTime) {
            return time.getTime() < new Date(beginTime);
          } else {
            return false;
          }
        }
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
    recount(row) {
      if (this.type === "A" && !row.endTime) {
        this.$message.error("请选择截止时间");
        return;
      }
      productLocalCostHistoryRecount(row).then(res => {
        row.costPrice = res.data;
      });
    },
    endTimeChange(res) {
      res.change = true;
    },
    add() {
      let first = this.tableData[this.type][0];
      if (!first.endTime) {
        this.$message.error("请先选择截止时间");
        return;
      }
      this.tableData[this.type].unshift({
        beginTime: moment(+new Date(first.endTime) + 24 * 3600000).format(
          "YYYY-MM-DD"
        ),

        costPrice: null,
        endTime: null,
        change: true,
        productId: this.id,
        gmtModified: "",
        gmtCreated: ""
      });
    },
    remove(row, index) {
      if (!row.id) {
        this.tableData[this.type].splice(index, 1);
        return;
      }

      if (this.loading === true) {
        return;
      }
      this.$confirm("是否确认删除此条记录?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      }).then(() => {
        this.loading = true;
        productLocalCostHistoryDelete({ id: row.id })
          .then(() => {
            this.tableData[this.type].splice(index, 1);
            this.$message({
              type: "success",
              message: "删除成功!"
            });
          })
          .finally(() => {
            this.loading = false;
          });
      });
    },
    getTableData() {
      this.loading = true;
      productLocalCostHistoryList({
        costType: this.type,
        productId: this.id
      })
        .then(res => {
          this.tableData[this.type] = res.data.map(v => {
            v.change = false;
            return v;
          });
        })
        .finally(() => {
          this.loading = false;
        });
    },

    save(row) {
      if (!row.endTime) {
        this.$message.error("请填写截止时间");
        return;
      }
      if (this.loading) {
        return;
      }
      this.loading = true;
      productLocalCostHistorySave(row)
        .then(res => {
          row.change = false;
          row.id = res.data.id;
          row.gmtModified = res.data.gmtModified;
          row.gmtCreated = res.data.gmtCreated;
        })
        .finally(() => {
          this.loading = false;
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
