<template>
  <el-dialog
    title="手动同步订单产品"
    :visible="show"
    append-to-body
    :before-close="close"
    width="500px"
  >
    <el-form ref="form" :model="formData" label-width="80px">
      <el-form-item label="客户" prop="cusId">
        <el-select
          size="small"
          v-model="formData.cusId"
          filterable
          class="select"
        >
          <el-option
            :value="item.id"
            :label="item.cusCode"
            v-for="item in customerList"
            :key="item.id"
          ></el-option>
        </el-select>
      </el-form-item>

      <el-form-item label="" prop="storeId">
        
      </el-form-item>
    </el-form>
    <div slot="footer">
      <el-button type="default" size="mini" @click="close">关闭</el-button>
      <el-button type="primary" size="mini" @click="save" :loading="saveLoading"
        >确认</el-button
      >
    </div>
  </el-dialog>
</template>

<script>
import { syncBillApi } from '@/api/billManage/billDetails'

export default {
    data () {
      return {
        saveLoading: false,
        formData: {
          cusId: '',
          timeEnd: '',
          timeStart: ''
        },
        cloneFormData: {},
      }
    },
    props: {
      show: Boolean,
      customerList: Array,
    },
    methods: {
      reset() {
        // this.$refs.form.resetFields()
        this.formData = this._.cloneDeep(this.cloneFormData)
      },
      save() {
        // 发送请求
        this.saveLoading = true
        syncBillApi(this.formData).then(res => {
          this.$message.success("同步订单预计需要几分钟,请耐心等待！！")
          this.close()
          this.$emit("save")
        }).finally(() => {
          this.saveLoading = false
        })
    },
    close() {
      this.$emit("update:show", false)
    }
    },
    watch: {
      show (val) {
        console.log(val,'监听手动同步弹窗')
        if (val) {
          this.reset()
        }
      },
    },
    mounted () {
      this.cloneFormData = this._.cloneDeep(this.formData)
    },
    created () {
    },
}
</script>

<style lang="scss" scoped>
  .select {
    width: 100%;
  }
  </style>
