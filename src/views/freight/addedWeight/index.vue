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
      <el-table-column label="商品重量区间 (kg)" align="center" width="420">
        <template slot-scope="scope">
          <div class="flex">
            <div style="float: left;width: 100px;">
              {{ scope.row.start }}
            </div>
            <div
              style="float: left;width: 50px;text-align:center;line-height: 40px;"
            >
              {{
                scope.$index != tplList.length - 1 ? tpl_info : tpl_info_last
              }}
            </div>
            <div style="float: left;width: 100px;">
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
        width="240"
        prop="dealPrice"
      />
      <el-table-column
        label="仓库"
        align="center"
        width="240"
        prop="warehouseName"
      />
    </el-table>

    <!-- 添加或修改运费模板对话框 -->
    <el-dialog
      title="修改附加重量"
      :visible.sync="open"
      width="50%"
      append-to-body
      :close-on-click-modal="false"
    >
<!--      <div class="storboxmodel">-->
<!--        仓库：-->
<!--        <el-select-->
<!--          v-model="warehouseId"-->
<!--          placeholder="请选择仓库"-->
<!--          clearable-->
<!--          filterable-->
<!--          @change="handleStoreChange"-->
<!--          size="small">-->
<!--          <el-option-->
<!--            v-for="(item,index) in storeList" :key="index"-->
<!--            :label="item.wmsName" :value="item.wmsId + ''" />-->
<!--        </el-select>-->
<!--      </div>-->
      <el-form ref="form" :model="form" label-width="80px">
        <el-table class="mb8" :data="editTplList">
          <el-table-column
            label="重量区间 (kg)"
            align="center"
            prop="index"
            min-width="340"
          >
            <template slot-scope="scope">
              <div class="flex">
                <div style="float: left;width: 120px;">
                  <el-input
                    type="number"
                    step="0.01"
                    v-model="scope.row.start"
                    placeholder="" clearable
                    style="width: 120px;display: inline;"
                    @change="handleJudgeInput($event,'start', scope.row, scope.$index)"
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
                <div style="float: left;width: 120px;">
                  <!--   v-show="scope.$index != editTplList.length - 1"-->
                  <el-input
                    type="number"
                    step="0.01"

                    v-model="scope.row.end"
                    placeholder="" clearable
                    style="width: 120px;display: inline;"
                    @change="handleJudgeInput($event,'end', scope.row, scope.$index)"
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
              <el-input type="number" step="0.01" v-model="scope.row.dealPrice" placeholder="" />
            </template>
          </el-table-column>
          <el-table-column
            label="附加重量 (kg)"
            align="center"
            prop="index"
            width="150"
          >
            <template slot-scope="scope">
              <el-select
                v-model="scope.row.warehouseId"
                placeholder="请选择仓库"
                clearable
                filterable
                size="small">
                <el-option
                  v-for="(item,index) in storeList" :key="index"
                  :label="item.wmsName" :value="item.wmsId" />
              </el-select>
            </template>
          </el-table-column>
          <el-table-column label="操作" align="center" prop="index" width="200">
            <template slot-scope="scope">
              <el-row :gutter="10">
                <el-col :span="1.5">
                  <el-button
                    v-show='(scope.$index < editTplList.length-1) || (editTplList.length == 1)'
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
        <el-button type="primary" @click="saveForm" :loading="loadingBtn">保 存</el-button>
        <el-button @click="cancel">取 消</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { addedweightGetList,addedweightUpdate, getWareHouseFromJu } from "@/api/freight/addedWeight.js";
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
      loadingBtn: false,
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
      open: false,
      warehouseId: 0,
      warehouseId_clone: 0,
      storeList: [], // 仓库列表
      isInterVal: {
        flg: true,
        msg: '',
        dpCloneData: [],
      }
    };
  },
  created() {
    this.getStorList();
    this.getList();
  },
  methods: {
    /** 查询列表 */
    async getList() {
      this.loading = true;
      const { data } = await addedweightGetList();
      const {
        list,
        id
      } = data;
      this.tplList = list;
      this.tplid = id;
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
            start: "0",
          },
          {
            dealPrice: "0",
            end: "0",
            start: "0"
          }
        ];
      }
      this.open = true;
      //  let editList = this.tplList.filter((e, i) => {
      //   return e.warehouseId === 0;
      // })
      // this.isInterVal.dpCloneData = structuredClone(editList);

    },
    // 编辑
    async saveForm() {
      try {
        this.loadingBtn = true;
        const arr = this.editTplList.map(item => {
          item.regionCode = "ALL";
          return item.id;
        });
        var sub = deepClone(this.editTplList);
        this.tplList.forEach(item => {
          if (!arr.includes(item.id)) {
            sub.push({
              id: item.id,
              deleted: true
            });
          }
        });
        console.log(this.form);
        sub[sub.length - 1].end = "1000000";
        const obj = {
          id: this.tplid,
          items: sub,
          tplType: "3"
        };
        if(!this.isInterVal.flg){
          this.loadingBtn = false;
          this.$message.warning(this.isInterVal.msg);
          return;
        }
        var flg = this.validate();
        if (!flg) {
          this.loadingBtn = false;
          return;
        }
        // this.handleDetemineEdit(this.isInterVal.dpCloneData, this.editTplList);
        obj.items.forEach(e=>{
          e.warehouseName = this.getDictLabel(e.warehouseId, this.storeList, 'wmsId', 'wmsName');
        })
        await addedweightUpdate(obj);
        this.loadingBtn = false;
        this.msgSuccess("修改成功");
        this.open = false;
        this.getList();
      } catch (error) {
        this.loadingBtn = false;
      }
    },
    cancel() {
      this.open = false;
    },
    validate() {
      var ls = this.editTplList;
      for (let i = 0; i < ls.length; i++) {
        const m = ls[i];
        if (i != ls.length - 1 && parseFloat(m.start) > parseFloat(m.end)) {
          this.msgError("起始值不能大于结束值");
          return false;
        }
        if (parseFloat(m.start) < 0) {
          this.msgError("起始值不能小于0");
          return false;
        }
        if (parseFloat(m.end) < 0) {
          this.msgError("结束值不能小于0");
          return false;
        }
        if (parseFloat(m.dealPrice) < 0) {
          this.msgError("附加重量不能小于0");
          return false;
        }
      }
      for (let i = 0; i < ls.length - 1; i++) {
        const m1 = ls[i];
        const m2 = ls[i + 1];
        if (parseFloat(m1.end) > parseFloat(m2.start)) {
          this.msgError("区间不能重叠:" + m1.end + "~" + m2.start);
          return false;
        }
      }
      return true;
    },
    // 删除
    handleDelDetail(index) {
      if (this.editTplList.length === 2) {
        this.msgError("区间不能少于两个");
        return;
      }
      this.editTplList.splice(index, 1);
    },
    // 新增
    handleAddDetail(index, row) {
      const { end: endNum } = row;
      this.editTplList.push({
        dealPrice: "0",
        end: "0",
        start: "0",
        warehouseId: 0
      });
      if (this.editTplList.length === 2) {
        return;
      }
      for (let i = this.editTplList.length - 1; i > index; i--) {
        const {
          start,
          end,
          dealPrice
        } = this.editTplList[i - 1];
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
    },
    // 仓库选择
    async handleStoreChange(item){
      let abc = await this.handleDetemineEdit(this.isInterVal.dpCloneData, this.editTplList);
      if(!abc){
        this.warehouseId = this.warehouseId_clone;
        return
      }

      this.editTplList = this.tplList.filter((e, i) => {
        return e.warehouseId === item;
      })
      this.isInterVal.dpCloneData = structuredClone(this.editTplList);
      this.warehouseId_clone = item;
    },
    // 编辑区间输入判断 是否有修改
   async handleDetemineEdit(dpData, data){
      let isExit = false;
     if(dpData.length !== data.length){
      const confimvalue =  await this.$confirm('检测到未保存的内容，是否在切换仓库前保存修改？', '确认信息', {
         distinguishCancelAndClose: true,
         confirmButtonText: '保存',
         cancelButtonText: '放弃修改'
       })
         .then(() => {
           this.$message({
             type: 'info',
             message: '保存修改'
           });
          return false;
         })
         .catch(action => {
           this.$message({
             type: 'info',
             message: action === 'cancel'
               ? '放弃保存并离开页面'
               : '停留在当前页面'

           })
           return true;
         });
      isExit = confimvalue;
     }else {
       isExit = true;
     }
      return isExit;
    },
    // 添加区间输入判断
    handleJudgeInput(val,direction, item, index) {
      let stlList = [];
      this.editTplList.forEach((e,i)=>{
        if(e.warehouseId === item.warehouseId){
          stlList.push(e)
        }
      })
      if(stlList.length > 1){
        for(let i = 0; i < stlList.length; i++){
          let obj = stlList[i];
          if(val >= obj.start && val < obj.end && index !== i){
            this.msgError(`第${index + 1}行 输入值与现有区间${obj.start} ~ ${obj.end}重合`);
            this.isInterVal.flg = false;
            this.isInterVal.msg = `第${index + 1}行 输入值与现有区间${obj.start} ~ ${obj.end}重合`;
            return
          }
        }
      }
      if(direction === "start"){
        if(item.end){
          if (parseFloat(val) > parseFloat(item.end)) {
            this.msgError("起始值不能大于结束值");
            this.isInterVal.flg = false;
            this.isInterVal.msg = `第${index + 1}行 起始值大于结束值`;
          }
        }
      }
      if(direction === "end"){
        if(item.start){
          if (parseFloat(val) <= parseFloat(item.start)) {
            this.msgError("结束值不能小于起始值");
            this.isInterVal.flg = false;
            this.isInterVal.msg = `第${index + 1}行 结束值小于起始值`;
          }
        }
      }
      this.isInterVal.flg = true;
      // return;
      // for(let i = 0; i < this.editTplList.length; i++){
      //   let obj = this.editTplList[i];
      //   if(val >= obj.start && val < obj.end && index !== i){
      //     this.msgError(`第${index + 1}行 输入值与现有区间${obj.start} ~ ${obj.end}重合`);
      //     this.isInterVal.flg = false;
      //     this.isInterVal.msg = `第${index + 1}行 输入值与现有区间${obj.start} ~ ${obj.end}重合`;
      //     return
      //   }
      // }
      // if(direction === "start"){
      //   if(item.end){
      //     if (parseFloat(val) > parseFloat(item.end)) {
      //       this.msgError("起始值不能大于结束值");
      //       this.isInterVal.flg = false;
      //       this.isInterVal.msg = `第${index + 1}行 起始值大于结束值`;
      //     }
      //   }
      // }
      // if(direction === "end"){
      //   if(item.start){
      //     if (parseFloat(val) <= parseFloat(item.start)) {
      //       this.msgError("结束值不能小于起始值");
      //       this.isInterVal.flg = false;
      //       this.isInterVal.msg = `第${index + 1}行 结束值小于起始值`;
      //     }
      //   }
      // }
      // this.isInterVal.flg = true;
    },

    // 获取仓库列表
    getStorList(){
      getWareHouseFromJu().then(res=>{
        this.storeList = res.data;
      })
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

.storboxmodel{
  width: 100%;
  box-sizing: border-box;
  margin-bottom: 8px;
  display: flex;
  align-items: center;
}

</style>
