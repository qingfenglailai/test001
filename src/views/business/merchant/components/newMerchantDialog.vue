<template>
  <el-dialog
   title="新建商户"
   :visible="show"
   :before-close="close"
   width="500px"
  >
  <div>
    <el-form ref="form" :model="formData" label-width="100px" :rules="rules">
      <el-form-item label="邮箱 ( 账户)" prop="email">
        <el-input size="small" style="width: 280px;" v-model="formData.email" clearable placeholder="请输入邮箱"></el-input>
      </el-form-item>
      <el-form-item label="用户名" prop="merchantCode">
        <el-input size="small" style="width: 280px;" v-model="formData.merchantCode" clearable placeholder="请输入用户名"></el-input>
      </el-form-item>
      <el-form-item label="店铺" prop="storeIds">
        <el-select size="small" style="width: 280px;" v-model="formData.storeIds" clearable fllterable multiple placeholder="请选择店铺">
          <el-option
            v-for="item in storeOptions"
            :key="item.id"
            :label="item.codeName"
            :value="item.id"
          ></el-option>
        </el-select>
      </el-form-item>
    </el-form>
  </div>
  <div slot="footer">
    <el-button type="" size="mini" @click="close">关闭</el-button>
    <el-button type="primary" size="mini" @click="sure">确定</el-button>
  </div>
  </el-dialog>
</template>

<script>
  import { listNotBindApi } from '@/api/business/store'
  import { addMerchantApi } from '@/api/business/merchant'

  export default {
    data(){
      return {
        formData:{
          email: '',
          merchantCode: '',
          storeIds: [],
        },
        cloneFormData:{},
        storeOptions:[],
        rules:{
          email:[
            { required: true, message: '请输入邮箱', trigger: 'blur' },
            { type: 'email', message: '请输入正确的邮箱格式', trigger: 'blur'}
          ],
          storeIds: [
            { required: true, message: '请选择店铺', trigger: 'blur'}
          ]
        },
      }
    },
    props:{
      show: Boolean
    },
    watch: {
      show(val){
        if(val){
        }else{
          this.reset()
        }
      }
    },
    methods: {
      reset(){
        this.$refs.form.resetFields()
        this.formData = this._.cloneDeep(this.cloneFormData)
      },
      close(){
        this.$emit('update:show',false)
      },
      sure(){
        this.$refs.form.validate(valid => {
          if(valid){
            addMerchantApi(this.formData).then(res=>{
              this.$message.success('新建商户成功')
              this.$emit('updateList')
              this.close()
              this.getStoreList()
            })
          }else{
            return false
          }
        }) 
      },
      getStoreList(){
        listNotBindApi().then(res=>{
          this.storeOptions = res.data
        })
      }
    },
    mounted() {
      this.cloneFormData = this._.cloneDeep(this.formData)
      this.getStoreList()
    },
  }
</script>
