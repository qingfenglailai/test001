<template>
  <div class="app-container">
    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="el-icon-edit"
          size="mini"
          @click="editTpl"
          >修改附加重量</el-button
        >
      </el-col>
    </el-row>

    <el-table v-loading="loading" :data="tplList">
      <el-table-column
        label="序号"
        type="index"
        show-overflow-tooltip
        width="50"
        align="center"
      />
      <el-table-column label="商品重量区间 (kg)" align="center" width="300">
        <template slot-scope="scope">
          <div class="flex">
            <div style="float: left;width: 80px;">
              {{ scope.row.start }}
            </div>
            <div
              style="float: left;width: 50px;text-align:center;line-height: 40px;"
            >
              {{
                scope.$index != tplList.length - 1 ? tpl_info : tpl_info_last
              }}
            </div>
            <div style="float: left;width: 80px;">
              <span v-show="scope.$index != tplList.length - 1">
                {{ scope.row.end }}
              </span>
            </div>
          </div>
        </template>
      </el-table-column>
      <el-table-column
        label="附加重量 (kg)"
        align="center"
        width="200"
        prop="dealPrice"
      />
    </el-table>

    <!-- 添加或修改运费模板对话框 -->
    <el-dialog
      title="修改附加重量"
      :visible.sync="open"
      width="700px"
      append-to-body
      :close-on-click-modal="false"
    >
      <el-form ref="form" :model="form" label-width="80px">
        <el-table class="mb8" :data="editTplList">
          <el-table-column
            label="重量区间 (kg)"
            align="center"
            prop="index"
            min-width="240"
          >
            <template slot-scope="scope">
              <div class="flex">
                <div style="float: left;width: 80px;">
                  <el-input
                    v-model="scope.row.start"
                    placeholder=""
                    style="width: 80px;display: inline;"
                  />
                </div>
                <div
                  style="float: left;width: 50px;text-align:center;line-height: 40px;"
                >
                  {{
                    scope.$index != editTplList.length - 1
                      ? tpl_info
                      : tpl_info_last
                  }}
                </div>
                <div style="float: left;width: 80px;">
                  <el-input
                    v-show="scope.$index != editTplList.length - 1"
                    v-model="scope.row.end"
                    placeholder=""
                    style="width: 80px;display: inline;"
                  />
                </div>
              </div>
            </template>
          </el-table-column>

          <el-table-column
            label="附加重量 (kg)"
            align="center"
            prop="index"
            width="150"
          >
            <template slot-scope="scope">
              <el-input v-model="scope.row.dealPrice" placeholder="" />
            </template>
          </el-table-column>

          <el-table-column label="操作" align="center" prop="index" width="200">
            <template slot-scope="scope">
              <el-row :gutter="10">
                <el-col :span="1.5">
                  <el-button
                    v-show='!(scope.$index === editTplList.length-1)'
                    type="primary"
                    icon="el-icon-plus"
                    size="mini"
                    @click="handleAddDetail(scope.$index, scope.row)"
                    >添加</el-button
                  >
                </el-col>
                <el-col :span="1.5">
                  <el-button
                    v-show="
                      !(
                        (scope.$index === 0 && editTplList.length === 2) ||
                        scope.$index === editTplList.length - 1
                      )
                    "
                    type="danger"
                    icon="el-icon-delete"
                    size="mini"
                    @click="handleDelDetail(scope.$index)"
                    >删除</el-button
                  >
                </el-col>
              </el-row>
            </template>
          </el-table-column>
        </el-table>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button type="primary" @click="saveForm">保 存</el-button>
        <el-button @click="cancel">取 消</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { addedweightGetList,addedweightUpdate } from "@/api/freight/addedWeight.js";
import { deepClone } from "@/utils/index.js";
export default {
  name: "saleOrder",
  components: {},
  data() {
    return {
      tpl_info: "< W ≤",
      tpl_info_last: "< W \u2002",
      // 遮罩层
      loading: true,
      // 显示搜索条件
      showSearch: true,
      // 总条数
      total: 0,
      // 表格数据
      tplid: "",
      tplList: [],
      editTplList: [],
      // 查询参数
      queryParams: {
        current: 1,
        size: 10,
        keyword: undefined,
        merchantId: "",
        merchantName: "",
        status: ""
      },
      // 表单参数
      form: {},
      isShow: false,
      open: false
    };
  },
  created() {
    this.getList();
  },
  methods: {
    /** 查询列表 */
    async getList() {
      this.loading = true;
      const { data } = await addedweightGetList();
      const { list, id } = data;
      this.tplList = list;
      this.tplid = id;
      console.log(data);
      this.loading = false;
    },
    // 编辑按钮
    editTpl() {
      if (this.tplList.length) {
        this.editTplList = deepClone(this.tplList);
      } else {
        this.editTplList = [
          {
            dealPrice: "0",
            end: "0",
            start: "0"
          },
          {
            dealPrice: "0",
            end: "0",
            start: "0"
          }
        ];
      }
      this.open = true;
    },
    // 编辑
    async saveForm() {
      const arr = this.editTplList.map(item => {
        item.regionCode = "ALL";
        return item.id;
      });
      this.tplList.forEach(item => {
        if (!arr.includes(item.id)) {
          this.editTplList.push({
            id: item.id,
            deleted: true
          });
        }
      });
      console.log(this.form);
      this.editTplList[this.editTplList.length - 1].end = "1000000";
      const obj = {
        id: this.tplid,
        items: this.editTplList,
        tplType: "3"
      };
      await addedweightUpdate(obj);
      this.msgSuccess("修改成功");
      this.open = false;
      this.getList();
    },
    cancel() {
      this.open = false;
    },
    // 删除
    handleDelDetail(index) {
      this.editTplList.splice(index, 1);
    },
    // 新增
    handleAddDetail(index, row) {
      const { end: endNum } = row;
      this.editTplList.push({
        dealPrice: "0",
        end: "0",
        start: "0"
      });
      if (this.editTplList.length === 2) {
        return;
      }
      for (let i = this.editTplList.length - 1; i > index; i--) {
        const { start, end, dealPrice } = this.editTplList[i - 1];
        this.editTplList[i].start = start;
        this.editTplList[i].end = end;
        this.editTplList[i].dealPrice = dealPrice;
      }
      this.editTplList[index + 1].start = endNum;
      this.editTplList[index + 1].end = "0";
      this.editTplList[index + 1].dealPrice = "0";
      // this.tplList.splice(index + 1, 0, {
      //   start: 0,
      //   end: 0,
      //   price: 0,
      //   dealPrice: 0,
      //   overStart: 0
      // });
    }
  }
};
</script>
<style lang="scss" scoped>
.btn {
  margin: 0 10px;
}
.flex {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 36px;
}
div ::v-deep .el-table--border::after,
div ::v-deep .el-table--group::after,
div ::v-deep .el-table::before {
  background-color: transparent;
}
</style>
