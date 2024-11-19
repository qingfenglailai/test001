<template>
  <el-dialog
    title="手动同步订单"
    :visible="show"
    append-to-body
    :before-close="close"
    width="500px"
  >
    <el-form ref="form" :model="formData" label-width="80px">
      <el-form-item label="客户" prop="cusIds">
        <el-select
          size="small"
          v-model="formData.cusIds"
          filterable
          multiple
          clearable
          style="width: 300px;"
          placeholder="请选择客户"
        >
          <el-option
            :value="item.id"
            :label="item.cusCode"
            v-for="item in customerList"
            :key="item.id"
          ></el-option>
        </el-select>
      </el-form-item>

      <el-form-item label="创建时间" prop="storeId">
        <el-date-picker
          v-model="dateRange"
          size="small"
          style="width: 300px"
          value-format="yyyy-MM-dd"
          type="daterange"
          range-separator="-"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
        ></el-date-picker>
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
          cusIds: '',
          timeEnd: '',
          timeStart: ''
        },
        cloneFormData: {},
        dateRange: []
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
        this.updateDateRange(this.formData,'timeStart','timeEnd')
        // Object.keys(this.formData).forEach(key => {
        //   if (!this.formData[key]) {
        //     return this.$message.error('请填写好完成信息')
        //   }
        // })
        if(this.formData.cusIds.length === 0)
        return this.$message.warning('请选择客户')
        if(this.dateRange.length === 0)
        return this.$message.warning('请选择时间范围')
        // 发送请求
        this.saveLoading = true
        this.$message.success("同步订单预计需要几分钟,请耐心等待！！")
        syncBillApi(this.formData).then(res => {
          this.close()
          this.$emit("save")
          this.$message.success("同步成功")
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
        // console.log(val,'监听手动同步弹窗')
        if (val) {
          this.reset()
          this.dateRange = []
          // this.saveLoading = false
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
  </style>
