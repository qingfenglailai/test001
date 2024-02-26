<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="模板名称" prop="name">
        <el-input
          v-model="queryParams.name"
          placeholder="请输入模板名称"
          clearable
          size="small"
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="el-icon-plus"
          size="mini"
          @click="handleAdd"
          v-hasPermi="['system:tpl:add']"
        >新增</el-button>
      </el-col>
      <!-- <el-col :span="1.5">
        <el-button
          type="success"
          plain
          icon="el-icon-edit"
          size="mini"
          :disabled="single"
          @click="handleUpdate"
          v-hasPermi="['system:tpl:edit']"
        >修改</el-button>
      </el-col> -->
      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="tplList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="模板名称" align="center" prop="name" />
      <el-table-column label="计费类型" align="center" prop="tplType">
        <template slot-scope="scope">
          <span>{{ scope.row.tplType==0?'重量':'尺寸' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="模板描述" align="center" prop="remark" />
      <el-table-column label="创建时间" align="center" prop="gmtCreate" width="180">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.gmtCreate, '{y}-{m}-{d}') }}</span>
        </template>
      </el-table-column>
      <el-table-column label="修改时间" align="center" prop="gmtModified" width="180">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.gmtModified, '{y}-{m}-{d}') }}</span>
        </template>
      </el-table-column>
      <el-table-column label="操作" align="center" class-name="small-padding fixed-width">
        <template slot-scope="scope">
          <el-button
            size="mini"
            type="text"
            icon="el-icon-edit"
            @click="handleUpdate(scope.row)"
            v-hasPermi="['system:tpl:edit']"
          >修改</el-button>
          <!-- <el-button
            size="mini"
            type="text"
            icon="el-icon-delete"
            @click="handleDelete(scope.row)"
            v-hasPermi="['system:tpl:remove']"
          >删除</el-button> -->
        </template>
      </el-table-column>
    </el-table>
    
    <pagination
      v-show="total>0"
      :total="total"
      :page.sync="queryParams.current"
      :limit.sync="queryParams.pageSize"
      @pagination="getList"
    />

    <!-- 添加或修改运费模板对话框 -->
    <el-dialog :title="title" :visible.sync="open" width="80%" append-to-body>
      <el-form ref="form" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="模板名称" prop="name">
          <el-input v-model="form.name" placeholder="请输入模板名称" />
        </el-form-item>
        <el-form-item label="计费类型" prop="tplType">
        <el-radio-group v-model="form.tplType" @change="changeTpl">
          <el-radio :label="0">重量</el-radio>
          <!-- <el-radio :label="1">尺寸</el-radio> -->
        </el-radio-group>
      </el-form-item>
        <el-form-item label="模板描述" prop="remark">
          <el-input v-model="form.remark" type="textarea" placeholder="请输入内容" />
        </el-form-item>
        <el-divider content-position="left">运费明细</el-divider>
       
        <div v-for="(item, index) in list" :key="index">
          <el-table :data="item.it" :row-class-name="tableRowClassName">
          <el-table-column label="国家" prop="country" min-width="100">
            <template>
              <el-select v-model="item.country" :disabled="index==0" filterable clearable placeholder="请选择国家" @change="countryChange(item.country, index,item)">
                <el-option
                  v-for="item in countryList"
                  :key="item.countryCode"
                  :label="item.countryCode"
                  :value="item.countryCode">
                  <!-- <span style="float: left">{{ item.countryCode }}</span> -->
                  <!-- <span style="float: right; color: #8492a6; font-size: 13px">{{ item.countryNameCN }}</span> -->
                </el-option>
              </el-select>
            </template>
          </el-table-column>
          <el-table-column label="重量(KG)" align="center" prop="index" width="240">
              <template slot-scope="scope">
              <div style="float: left;width: 80px;">
                <el-input v-model="scope.row.start" placeholder="" style="width: 80px;display: inline;"/>
              </div>
              <div style="float: left;width: 50px;text-align:center;line-height: 40px;">{{ tpl_info }}</div>
               <div style="float: left;width: 80px;">
               <el-input v-model="scope.row.end" placeholder="" style="width: 80px;display: inline;"/>
              </div>
            </template>
          </el-table-column>
          <!-- <el-table-column :label="listTitle.end" align="center" prop="index" width="150">
            <template slot-scope="scope">
              <el-input v-model="scope.row.end" placeholder="" />
            </template>
          </el-table-column> -->
          <el-table-column :label="listTitle.price" align="center" prop="index" width="150">
              <template slot-scope="scope">
              <el-input v-model="scope.row.price" placeholder="" />
            </template>
          </el-table-column>
          <el-table-column :label="listTitle.dealPrice" align="center" prop="index" width="150">
              <template slot-scope="scope">
              <el-input v-model="scope.row.dealPrice" placeholder="" />
            </template>
          </el-table-column>
          <!-- <el-table-column :label="listTitle.overStart" align="center" prop="index" width="150">
              <template slot-scope="scope">
              <el-input v-model="scope.row.overStart" placeholder="" />
            </template>
          </el-table-column> -->
          <el-table-column label="操作" align="center" prop="index" width="250">
            <template slot-scope="scope">
              <el-row :gutter="10" class="mb8">
              <el-col :span="1.5">
                <el-button type="primary" icon="el-icon-plus" size="mini" @click="handleAddDetail(index)">添加</el-button>
              </el-col>
              <el-col :span="1.5">
                  <el-button v-show="scope.row.index>0" type="danger" icon="el-icon-delete" size="mini" @click="handleDelDetail(index, scope.row.index)">删除</el-button>
              </el-col>
            </el-row>
            </template>
          </el-table-column>
        </el-table>
        <el-row :gutter="10" class="mb8">
          <el-col :span="1.5">
            <el-button type="primary" icon="el-icon-plus" size="mini" @click="handleAddRegion">添加国家/地区</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button v-show="index>0" type="danger" icon="el-icon-delete" size="mini" @click="handleDelRegion">删除</el-button>
          </el-col>
        </el-row>
        </div>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button type="primary" @click="submitForm">确 定</el-button>
        <el-button @click="cancel">取 消</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { listTpl, getTpl, delTpl, addTpl, updateTpl, exportTpl } from "@/api/product/shiptpl";
import { listCountry } from "@/api/product/country";
export default {
  name: "Tpl",
  components: {
  },
  data() {
    return {
      tpl_info: '< W ≤',
      // 遮罩层
      loading: true,
      // 选中数组
      ids: [],
      //国家列表
      countryList:[],
      // 非单个禁用
      single: true,
      // 非多个禁用
      multiple: true,
      // 显示搜索条件
      showSearch: true,
      // 总条数
      total: 0,
      // 运费模板表格数据
      tplList: [],
      list: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      // 查询参数
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        name: null,
        isDelete: null,
        gmtCreate: null,
        gmtModified: null
      },
      weight: {
        start:'起始重量(KG)',
        end: '最大重量(KG)',
        price: 'USD/KG',
        dealPrice: '挂号费USD/单',
        overStart: '起重量'
      },
      size: {
        start:'起始尺寸',
        end: '最大尺寸',
        price: '价格',
        dealPrice: '处理费/单',
        overStart: '起始尺寸'
      },
      tplItem:{
        country: '',
        it: [{
          start:0,
          end: 0,
          price: 0,
          dealPrice: 0,
          overStart: 0
        }]
      },
      listTitle: {},
      // 表单参数
      form: {
        tplType: 0,
      },
      // 表单校验
      rules: {
        name: [
          { required: true, message: "模板名称不能为空", trigger: "blur" }
        ],
      },
      submitMsg: '',
    };
  },
  created() {
    this.getCountry();
    this.getList();
  },
  methods: {
    countryChange(val, index, item){
      //没有办法的办法进行处理--下拉框选中无法更新
      this.$set(this.list, index, item);
      var temp = JSON.stringify(this.list);
      this.list = JSON.parse(temp);
      this.$forceUpdate()
    },
    getCountry(){
      listCountry().then(resp=>{
        this.countryList = resp.data;
        this.countryList.push({
          countryCode: 'ALL',
          countryNameCN: '默认剩余国家'
        })
      })
    },
    tableRowClassName({ row, rowIndex }) {
      row.index = rowIndex;
    },
    /** 查询运费模板列表 */
    getList() {
      this.loading = true;
      listTpl(this.queryParams).then(response => {
        this.tplList = response.data.records;
        this.total = parseInt(response.data.total);
        this.loading = false;
      });
    },
    handleAddDetail(index){
      this.list[index].it.push({
          start:0,
          end: 0,
          price: 0,
          dealPrice: 0,
          overStart: 0
      });
    },
    handleDelDetail(index,j){
      this.list[index].it.splice(j, 1);
    },
    handleAddRegion(){
      this.list.push({
        country: '',
        it:[{
          start:0,
          end: 0,
          price: 0,
          dealPrice: 0,
          overStart: 0
        }]
      });
    },
    handleDelRegion(index){
      delete this.list.splice(index, 1)
    },
    // 取消按钮
    cancel() {
      this.open = false;
      this.reset();
    },
    // 表单重置
    reset() {
      this.form = {
        id: null,
        name: null,
        remark: null,
        tplType: 0,
        isDelete: null,
        gmtCreate: null,
        gmtModified: null
      };
      this.resetForm("form");
    },
    /** 搜索按钮操作 */
    handleQuery() {
      this.queryParams.current = 1;
      this.getList();
    },
    /** 重置按钮操作 */
    resetQuery() {
      this.resetForm("queryForm");
      this.handleQuery();
    },
    changeTpl(val){
      console.log(val);
      if (val == 0) {
        this.listTitle = this.weight;
      }else{
        this.listTitle = this.size;
      }
    },
    // 多选框选中数据
    handleSelectionChange(selection) {
      this.ids = selection.map(item => item.id)
      this.single = selection.length!==1;
      this.multiple = !selection.length
    },
    /** 新增按钮操作 */
    handleAdd() {
      this.reset();
      this.open = true;
      this.title = "添加运费模板";
      this.listTitle = this.weight;
      this.list = [];
      this.list.push({
        country: 'ALL',
        it:[{
          start:0,
          end: 0,
          price: 0,
          dealPrice: 0,
          overStart: 0
        }]
      });
    },
    buildUpdate(data){
      var ls = [];
      data.forEach(m=>{
        if (ls.indexOf(m.regionCode)==-1) {
          ls.push(m.regionCode)
        }
      });
      var rest = [];
      ls.forEach(m=>{
        var it = [];
        data.forEach(i=>{
          if (m == i.regionCode) {
            it.push(i)
          }
        })
        rest.push({
          country: m,
          it: it
        });
      });
      return rest;
    },
    /** 修改按钮操作 */
    handleUpdate(row) {
      this.reset();
      const id = row.id || this.ids
      getTpl(id).then(response => {
        this.form = response.data;
        this.changeTpl(this.form.tplType)
        this.list = this.buildUpdate(response.data.list)
        this.open = true;
        this.title = "修改运费模板";
      });
    },
    //组装提交数据
    buildData(){
      var dts = [];
      var temp = [];
      this.list.forEach(m=>{
        if (temp.indexOf(m.country)>-1) {
          this.submitMsg = '国家/地区不能重复录入';
          return;
        }
        temp.push(m.country);
        if (m.country == '') {
          this.submitMsg = '国家不能为空';
          return;
        }
        m.it.forEach(n=>{
          dts.push({
            id: n.id,
            regionCode: m.country,
            start: n.start,
            end: n.end,
            price: n.price,
            dealPrice: n.dealPrice,
            overStart: n.overStart
          })
        })
      })
      return dts;
    },
    /** 提交按钮 */
    submitForm() {
      this.submitMsg = '';
      this.$refs["form"].validate(valid => {
        if (valid) {
          // debugger
          this.form.items = this.buildData();
          if (this.submitMsg != '') {
            this.msgError(this.submitMsg);
            return;
          }
          if (this.form.id != null) {
            updateTpl(this.form).then(response => {
              this.msgSuccess("修改成功");
              this.open = false;
              this.getList();
            });
          } else {
            addTpl(this.form).then(response => {
              this.msgSuccess("新增成功");
              this.open = false;
              this.getList();
            });
          }
        }
      });
    },
    /** 删除按钮操作 */
    handleDelete(row) {
      const ids = row.id || this.ids;
      this.$confirm('是否确认删除运费模板编号为"' + ids + '"的数据项?', "警告", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning"
        }).then(function() {
          return delTpl(ids);
        }).then(() => {
          this.getList();
          this.msgSuccess("删除成功");
        })
    },
    /** 导出按钮操作 */
    handleExport() {
      const queryParams = this.queryParams;
      this.$confirm('是否确认导出所有运费模板数据项?', "警告", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning"
        }).then(function() {
          return exportTpl(queryParams);
        }).then(response => {
          this.download(response.msg);
        })
    }
  }
};
</script>