<template>
  <div class="app-container">
    <!-- form -->
    <el-form :model="queryParams" ref="queryForm" :inline="true" label-width="68px">
        <el-form-item label="App名称" prop="noticeTitle">
          <el-input
            v-model="queryParams.appInfo"
            placeholder="请输入App名称"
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

    <!-- 新增 -->
    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button type="primary" plain icon="el-icon-plus" size="mini" @click="handleAdd">新增</el-button>
      </el-col>
      <!-- <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar> -->
    </el-row>

    <!-- table -->
    <el-table v-loading="loading" :data="appList" @selection-change="handleSelectionChange">
      <!-- <el-table-column type="selection" width="55" align="center" /> -->
      <el-table-column label="App名称"  align="center"  prop="name" :show-overflow-tooltip="true"/>
      <el-table-column label="图标"  width="150"  align="center"  prop="icoUrl" :show-overflow-tooltip="true">
        <template  slot-scope="scope">
           <img style="width: 80%"  v-if="!scope.row.icoUrl" src="../../../assets/images/noImage.jpg" alt="">
           <img style="width: 80%"  v-else alt="" :src=" scope.row.icoUrl">
        </template>
      </el-table-column>
      <el-table-column label="创建者" align="center" prop="updateBy"/>
      <el-table-column label="状态" align="center" prop="status">
        <template slot-scope="scope">
          {{scope.row.status | filterAppPub}}
        </template>
      </el-table-column>
      <el-table-column label="评分"  align="center"  prop="score" :show-overflow-tooltip="true"/>
      <el-table-column label="操作" align="center" class-name="small-padding fixed-width">
        <template slot-scope="scope">
          <el-button v-if="scope.row.status == 'INACTIVE'" size="mini" type="text" icon="el-icon-edit"  @click="handleUpdate(scope.row)">修改</el-button>
          <el-button v-if="scope.row.status == 'INACTIVE'" size="mini"  type="text"  icon="el-icon-upload2"  @click="publish(scope.row)">发布</el-button>
          <el-button v-if="scope.row.status== 'ACTIVE'" size="mini" type="text" icon="el-icon-download"  @click="unPublish(scope.row)">撤销</el-button>
          <el-button v-if="scope.row.status== 'INACTIVE'"  size="mini" type="text" icon="el-icon-delete"  @click="handleDelete(scope.row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 分页 -->
    <pagination
      v-show="total>0"
      :total="total"
      layout="total, prev, pager, next"
      :page.sync="queryParams.current"
      :limit.sync="queryParams.size"
      @pagination="getList"
    />

    <!--添加修改app推荐弹窗 -->
    <el-dialog :title="title" :visible.sync="open" width="780px" :close-on-click-modal="false">
      <el-form ref="formRef" :model="appForm" :rules="rules" label-width="115px">
        <el-row>
          <el-col :span="12">
            <el-form-item label="app名称:" prop="name">
              <el-input v-model="appForm.name" clearable placeholder="请输入app名称" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="app评分:" prop="score">
              <el-input v-model="appForm.score" clearable  placeholder="请填写app评分,(1-5)分" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="24">
            <el-form-item label="发布状态">
              <el-radio-group v-model="appForm.status" @change="changeRadio">
                <el-radio  label="ACTIVE">发布</el-radio>
                <el-radio  label="INACTIVE">未发布</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="24">
            <el-form-item label="标语:" prop="tagLine">
              <el-input v-model="appForm.tagLine" clearable  placeholder="请填写app标语" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="24">
            <el-form-item label="安装链接:" prop="listingUrl">
              <el-input v-model="appForm.listingUrl" clearable  placeholder="请填写app安装链接" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="24">
            <el-form-item label="icon图片链接:" prop="icoUrl">
              <el-input v-model="appForm.icoUrl" clearable  placeholder="请填写icon图片链接" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="24">
            <el-form-item label="描述:" prop="description">
              <el-input type="textarea"  autosize v-model="appForm.description" clearable  placeholder="请填写app描述" />
            </el-form-item>
          </el-col>
        </el-row>
        <!-- <el-row>
          <el-col :span="24">
            <el-upload
              class="logoImg-uploader"
              :action="uploadImgUrl"
              :headers="headers"
              :show-file-list="false"
              :on-success="upLogoImgSuccess"
              :before-upload="beforeLogoImgUpload"> -->
              <!-- <img v-if="appForm.icoUrl" :src="appForm.icoUrl" class="avatar">
              <i v-else class="el-icon-plus logoImg-uploader"></i> -->
              <!-- <div style="display: flex;margin-left: 100px;">
                <el-input v-model="appForm.icoUrl" clearable  placeholder="app图片链接" ></el-input>
                <el-button style="margin-left: 10px;" size="small" type="primary">点击上传</el-button>
              </div>
              
            </el-upload>
          </el-col>
        </el-row> -->
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button type="primary" @click="submitForm">确 定</el-button>
        <el-button @click="cancel">取 消</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { listAppRecommend, unPublishAppRecommend, publishAppRecommend, addAppRecommend, updateAppRecommend, delAppRecommend } from "@/api/system/appRecommended"
import { getToken } from "@/utils/auth"

export default {
    name: 'AppRecommended',
    data () {
      return {
        uploadImgUrl: process.env.VUE_APP_BASE_API + '/admin/appRecommend/img',
        headers: {
          token: getToken(),
        },
        loading: false,
        queryParams: {
          current: 1,
          size: 5,
          appInfo: ''
        },
        total: 0, // 总条数
        appList: [], // 推荐app列表数据
        title: "", // 弹出层标题
        open: false, // 是否显示弹出层
        appForm: { // 弹窗表单参数
          name: '',
          score: '',
          tagLine: '',
          listingUrl: '',
          description: '',
          status: 'ACTIVE',
          icoUrl: '', // 图标
        },
        rules: { // 表单校验
          name: [
            { required: true, message: "App名称不能为空", trigger: "blur" }
          ],
          score: [
            {required: true, message: "评分不能为空", trigger: "blur"}
          ],
          tagLine: [
            { required: true, message: "标语不能为空", trigger: "blur" }
          ],
          listingUrl: [
            { required: true, message: "App链接不能为空", trigger: "blur" }
          ],
          description: [
            { required: true, message: "App描述不能为空", trigger: "blur" }
          ],
          icoUrl: [
            { required: true, message: "App描述不能为空", trigger: "blur" }
          ]
        },
      }
    },
    methods: {
      /** 查询app推荐列表 */
      getList() {
        this.loading=true
        listAppRecommend(this.queryParams).then(response => {
          this.appList = response.data.records
          this.total = parseInt(response.data.total)
          this.loading = false
        })
      },
      /** 搜索按钮操作 */
      handleQuery() {
        this.queryParams.current = 1
        this.getList()
      },
      /** 重置按钮操作 */
      resetQuery() {
        this.resetForm("queryForm")
        this.handleQuery()
      },
      /** 多选 */
      handleSelectionChange(selection) {
        console.log(selection)
      },
      // 表单重置
      reset() {
        console.log('reset')
        this.appForm = {
          name: '',
          score: '',
          tagLine: '',
          listingUrl: '',
          description: '',
          status: 'INACTIVE',
          icoUrl: '',
        }
        this.resetForm("formRef")
      },
      // 新增
      handleAdd() {
        this.reset()
        this.open = true
        this.title = "添加App推荐"
      },
      // 修改编辑弹窗内容
      handleUpdate(row){
        this.open = true
        this.title = "修改App推荐"
        this.appForm = row
      },
      // 发布
      publish(row){
        this.$confirm('确认发布当前APP吗?', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          publishAppRecommend(row.appId).then(dt=>{
            this.$message({
              type: 'success',
              message: '发布成功!'
            })
            this.getList()
          })
        })
      },
      // 撤销发布
      unPublish(row) {
        this.$confirm('确认撤销当前APP吗?', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          unPublishAppRecommend(row.appId).then(dt=>{
            this.$message({
              type: 'success',
              message: '撤销成功!'
            })
            this.getList()
          })
        })
      },
      // 删除
      handleDelete(row) {
        this.$confirm('确认删除当前APP吗?', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          delAppRecommend(row.appId).then(dt=>{
            this.$message({
              type: 'success',
              message: '删除成功!'
            })
            this.getList()
          })
        })
      },
      // 弹窗提交
      submitForm(){
        this.$refs['formRef'].validate(valid=>{
          if(valid){
            if (!this.appForm.appId) {
              addAppRecommend(this.appForm).then(response => {
                this.msgSuccess("新增成功")
                this.open = false
                this.getList()
              })
            } else {
              updateAppRecommend(this.appForm).then(response => {
                this.msgSuccess("修改成功")
                this.open = false
                this.getList()
              })
            }
          } else {
            return 
          }
        
        })
      },
      // 关闭弹窗
      cancel() {
        this.open = false
        this.reset()
      },
      // log图片上传
      upLogoImgSuccess(data){
        // this.appForm.icoUrl = data.icoUrl
      },
      beforeLogoImgUpload(){
        
      },
      changeRadio(data){
        console.log(data)
        // this.$forceUpdate()
      }
      
    },
    mounted () {
    },
    created () {
      this.getList()
    },
}
</script>

<style lang="less" scoped>
</style>
