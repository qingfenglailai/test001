<template>
  <el-dialog
    title="商户端菜单不可见设置"
    :visible.sync="dialogVisible"
    width="800px"
    append-to-body
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <!-- 顶部新增按钮 -->
    <div style="margin-bottom: 12px;">
      <el-button type="primary" icon="el-icon-plus" size="small" @click="handleAdd">新 增</el-button>
    </div>

    <!-- 主列表表格 -->
    <el-table
      v-loading="loading"
      :data="tableData"
      border
      size="small"
      style="width: 100%"
    >
      <el-table-column label="菜单" prop="routeName" align="center" min-width="160">
        <template slot-scope="scope">
          <span>{{ scope.row.menuNameCn }}</span>
          <br/>
          <span>{{ scope.row.routeName }}</span>
        </template>
      </el-table-column>

      <el-table-column label="客户" align="center" min-width="260">
        <template slot-scope="scope">
          <div class="customer-tags">
            <el-tag
              v-for="cus in scope.row.customers"
              :key="cus.cusId"
              size="small"
              closable
              type="primary"
              style="margin: 2px 4px;"
              @close="handleRemoveCustomer(cus, scope.row)"
            >{{ cus.cusCode }}</el-tag>
            <el-select
              v-model="scope.row.addingCusIds"
              multiple
              filterable
              :filter-method="(q) => filterTableCusByCode(q, scope.row)"
              placeholder="添加客户"
              :loading="scope.row.cusSearchLoading"
              size="mini"
              style="width: 120px; margin: 2px 4px;"
              @visible-change="(v) => handleTableCusDropdownOpen(v, scope.row)"
              @change="(val) => handleAddCustomers(val, scope.row)"
            >
              <el-option
                v-for="item in scope.row.customerSearchOptionsFiltered"
                :key="item.id"
                :label="item.cusCode"
                :value="item.id"
              >
                <span>{{ item.cusCode }}</span>
                <span v-if="item.cusNickName" style="font-size:12px;color:#999;margin-left:6px;">{{ item.cusNickName }}</span>
              </el-option>
            </el-select>
          </div>
        </template>
      </el-table-column>

      <el-table-column label="菜单说明" prop="menuDesc" align="center" min-width="200" show-overflow-tooltip>
        <template slot-scope="scope">
          <span>{{ scope.row.menuDesc }}</span>
        </template>
      </el-table-column>

      <el-table-column label="操作" align="center" width="120">
        <template slot-scope="scope">
          <el-button size="mini" type="text" icon="el-icon-edit" @click="handleEdit(scope.row)">修改</el-button>
          <el-button size="mini" type="text" icon="el-icon-delete" style="color: #F56C6C;" @click="handleDeleteRow(scope.row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 底部按钮 -->
    <div slot="footer" class="dialog-footer">
      <el-button @click="dialogVisible = false">取 消</el-button>
      <el-button type="primary" @click="dialogVisible = false">确 定</el-button>
    </div>

    <!-- 新增 / 修改子弹框 -->
    <el-dialog
      :title="editForm.id ? '修改不可见菜单配置' : '新增不可见菜单配置'"
      :visible.sync="editDialogVisible"
      width="500px"
      append-to-body
      :close-on-click-modal="false"
    >
      <el-form ref="editFormRef" :model="editForm" :rules="editRules" label-width="90px" size="small">
        <el-form-item label="菜单名称" prop="menuNameCn">
          <el-select
            v-model="editForm.menuNameCn"
            filterable
            :filter-method="filterMenuByName"
            placeholder="请输入菜单中文名搜索"
            style="width: 100%;"
            @visible-change="handleMenuDropdownOpen"
            @change="handleMenuSelect"
          >
            <el-option
              v-for="item in menuOptionsFiltered"
              :key="item.routeName"
              :label="item.menuNameCn"
              :value="item.menuNameCn"
            >
              <span>{{ item.menuNameCn }}</span>
              <span style="font-size:12px;color:#999;margin-left:6px;">{{ item.routeName }}</span>
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="路由名称">
          <el-input v-model="editForm.routeName" disabled placeholder="选择菜单后自动填入" />
        </el-form-item>
        <el-form-item label="客户" prop="cusIds">
          <el-select
            v-model="editForm.cusIds"
            multiple
            filterable
            :filter-method="filterByCusCode"
            placeholder="请输入客户编码搜索"
            :loading="editCusSearchLoading"
            style="width: 100%;"
            @visible-change="handleEditCusDropdownOpen"
          >
            <el-option
              v-for="item in editCustomerOptionsFiltered"
              :key="item.id"
              :label="item.cusCode"
              :value="item.id"
            >
              <span>{{ item.cusCode }}</span>
              <span v-if="item.cusNickName" style="font-size:12px;color:#999;margin-left:6px;">{{ item.cusNickName }}</span>
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="菜单说明" prop="menuDesc">
          <el-input
            v-model="editForm.menuDesc"
            type="textarea"
            :rows="3"
            placeholder="请输入菜单说明"
            clearable
          />
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="editDialogVisible = false">取 消</el-button>
        <el-button type="primary" :loading="submitLoading" @click="handleSubmit">确 定</el-button>
      </div>
    </el-dialog>
  </el-dialog>
</template>

<script>
import { listCusMenu, addCusMenu, updateCusMenu, delCusMenu } from '@/api/system/menu'
import { getCustomerList } from '@/api/system/customer'
import { pageRouter } from './merchantMenu'

export default {
  name: 'MerchantInvisibleMenu',
  data() {
    return {
      dialogVisible: false,
      loading: false,
      // 原始列表数据（从API获取）
      rawList: [],
      // 表格展示数据（按routeName分组）
      tableData: [],
      // 菜单下拉选项（用于路由名称选择）
      menuOptions: [],
      menuOptionsFiltered: [],
      // 子弹框
      editDialogVisible: false,
      submitLoading: false,
      // 编辑表单
      editForm: {
        id: null,
        menuNameCn: '',
        routeName: '',
        menuDesc: '',
        cusIds: []
      },
      // 表格行内客户全量列表（所有行共用，只加载一次）
      tableCustomerOptionsAll: [],
      // 编辑弹框客户搜索
      editCusSearchLoading: false,
      editCustomerOptionsAll: [],       // 全量客户列表（用于本地筛选）
      editCustomerOptions: [],          // 已选客户回显选项
      editCustomerOptionsFiltered: [],  // 当前展示的筛选后列表
      // 已选客户信息映射（id -> {id, cusCode}）
      editCustomerMap: {},
      // 编辑的原始分组行（用于更新操作）
      editingRow: null,
      editRules: {
        menuNameCn: [{ required: true, message: '请选择菜单名称', trigger: 'change' }],
        menuDesc: [{ required: true, message: '请输入菜单说明', trigger: 'blur' }],
        cusIds: [{ required: true, type: 'array', min: 1, message: '请至少选择一个客户', trigger: 'change' }]
      }
    }
  },
  methods: {
    /** 打开弹框 */
    open() {
      this.dialogVisible = true
      this.getList()
      this.getMenuOptions()
    },

    /** 关闭时清理 */
    handleClose() {
      this.tableData = []
      this.rawList = []
      this.tableCustomerOptionsAll = []
      this.menuOptions = []
      this.menuOptionsFiltered = []
    },

    /** 将 merchantMenu.js 的 tree 结构扁平化为下拉选项列表 */
    flattenRoutes(routes, result = []) {
      routes.forEach(route => {
        result.push({
          menuNameCn: (route.meta && route.meta.title) || route.name,
          routeName: route.name,
          path: route.path
        })
        if (route.children && route.children.length) {
          this.flattenRoutes(route.children, result)
        }
      })
      return result
    },

    /** 从 merchantMenu.js 加载并扁平化菜单选项 */
    getMenuOptions() {
      const flat = this.flattenRoutes(pageRouter)
      this.menuOptions = flat
      this.menuOptionsFiltered = [...flat]
    },

    /** 按 menuNameCn 本地过滤菜单选项 */
    filterMenuByName(query) {
      if (!query) {
        this.menuOptionsFiltered = [...this.menuOptions]
      } else {
        const q = query.toLowerCase()
        this.menuOptionsFiltered = this.menuOptions.filter(m =>
          m.menuNameCn && m.menuNameCn.toLowerCase().includes(q)
        )
      }
    },

    /** 菜单下拉打开时确保选项已加载 */
    handleMenuDropdownOpen(visible) {
      if (!visible) return
      if (this.menuOptions.length > 0) {
        this.menuOptionsFiltered = [...this.menuOptions]
        return
      }
      this.getMenuOptions()
    },

    /** 选择菜单后同时写入 menuNameCn 和 routeName */
    handleMenuSelect(menuNameCn) {
      const found = this.menuOptions.find(m => m.menuNameCn === menuNameCn)
      if (found) {
        this.editForm.menuNameCn = found.menuNameCn
        this.editForm.routeName = found.routeName
      }
    },

    /** 从API拉取列表并分组 */
    getList(query = {}) {
      this.loading = true
      listCusMenu(query).then(res => {
        this.rawList = res.data || []
        this.tableData = this.groupByRouteName(this.rawList)
        this.loading = false
      }).catch(() => {
        this.loading = false
      })
    },

    /** 将列表数据映射为表格展示数据（每条记录含 customerInfoList 数组） */
    groupByRouteName(list) {
      return list.map(item => ({
        id: item.id,
        menuNameCn: item.menuNameCn || '',
        routeName: item.routeName,
        menuDesc: item.menuDesc,
        customers: (item.customerInfoList || []).map(c => ({
          cusId: c.cusId,
          cusCode: c.cusCode
        })),
        // 内联添加客户用的临时字段
        addingCusIds: [],
        customerSearchOptionsFiltered: [],
        cusSearchLoading: false
      }))
    },

    /** 表格行内 - 下拉打开时加载全量客户（所有行共用，只请求一次） */
    handleTableCusDropdownOpen(visible, row) {
      if (!visible) return
      // 已有全量数据，直接过滤展示
      if (this.tableCustomerOptionsAll.length > 0) {
        this.filterTableCusByCode('', row)
        return
      }
      row.cusSearchLoading = true
      getCustomerList().then(res => {
        this.tableCustomerOptionsAll = res.data || []
        this.filterTableCusByCode('', row)
        row.cusSearchLoading = false
      }).catch(() => {
        row.cusSearchLoading = false
      })
    },

    /** 表格行内 - 按 cusCode 本地过滤，排除行内已有客户 */
    filterTableCusByCode(query, row) {
      const existCusIds = row.customers.map(c => c.cusId)
      let list = this.tableCustomerOptionsAll.filter(c => !existCusIds.includes(c.id))
      if (query) {
        const q = query.toLowerCase()
        list = list.filter(c => c.cusCode && c.cusCode.toLowerCase().includes(q))
      }
      row.customerSearchOptionsFiltered = list
    },

    /** 行内添加客户（select change事件）：更新整条记录的 customerInfoList */
    handleAddCustomers(selectedIds, row) {
      if (!selectedIds || selectedIds.length === 0) return
      const toAdd = selectedIds.filter(id => !row.customers.find(c => c.cusId === id))
      if (toAdd.length === 0) {
        row.addingCusIds = []
        return
      }
      // 合并原有客户 + 新增客户，构建完整 customerInfoList
      const newCustomerInfoList = [
        ...row.customers.map(c => ({ cusId: c.cusId, cusCode: c.cusCode })),
        ...toAdd.map(id => {
          const cusInfo = row.customerSearchOptionsFiltered.find(c => c.id === id) ||
            this.tableCustomerOptionsAll.find(c => c.id === id)
          return cusInfo ? { cusId: cusInfo.id, cusCode: cusInfo.cusCode } : null
        }).filter(Boolean)
      ]
      updateCusMenu({
        id: row.id,
        menuDesc: row.menuDesc,
        routeName: row.routeName,
        customerInfoList: newCustomerInfoList
      }).then(() => {
        this.$message.success('添加成功')
        row.addingCusIds = []
        this.getList()
      }).catch(() => {
        row.addingCusIds = []
        this.$message.error('添加失败，请重试')
      })
    },

    /** 移除客户标签（点击tag的×）：更新 customerInfoList 去掉该客户 */
    handleRemoveCustomer(cus, row) {
      this.$confirm(`确认从"${row.menuNameCn}"中移除客户 ${cus.cusCode}？`, '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        const newCustomerInfoList = row.customers
          .filter(c => c.cusId !== cus.cusId)
          .map(c => ({ cusId: c.cusId, cusCode: c.cusCode }))
        updateCusMenu({
          id: row.id,
          menuDesc: row.menuDesc,
          routeName: row.routeName,
          customerInfoList: newCustomerInfoList
        }).then(() => {
          this.$message.success('移除成功')
          this.getList()
        })
      }).catch(() => {})
    },

    /** 新增按钮 */
    handleAdd() {
      this.editingRow = null
      this.editForm = { id: null, menuNameCn: '', routeName: '', menuDesc: '', cusIds: [] }
      this.editCustomerOptions = []
      this.editCustomerOptionsAll = []
      this.editCustomerOptionsFiltered = []
      this.editCustomerMap = {}
      this.editDialogVisible = true
      this.$nextTick(() => {
        this.$refs.editFormRef && this.$refs.editFormRef.clearValidate()
      })
    },

    /** 修改按钮 */
    handleEdit(row) {
      this.editingRow = row
      // 预填客户选项：将 row.customers 转为与 getCustomerList 返回结构一致的 {id, cusCode}
      this.editCustomerOptions = row.customers.map(c => ({ id: c.cusId, cusCode: c.cusCode }))
      this.editCustomerOptionsAll = []
      this.editCustomerOptionsFiltered = [...this.editCustomerOptions]
      this.editCustomerMap = {}
      row.customers.forEach(c => { this.editCustomerMap[c.cusId] = { id: c.cusId, cusCode: c.cusCode } })
      this.editForm = {
        id: row.id,
        menuNameCn: row.menuNameCn || '',
        routeName: row.routeName,
        menuDesc: row.menuDesc,
        cusIds: row.customers.map(c => c.cusId)
      }
      this.editDialogVisible = true
      this.$nextTick(() => {
        this.$refs.editFormRef && this.$refs.editFormRef.clearValidate()
      })
    },

    /** 删除整行 */
    handleDeleteRow(row) {
      if (!row.id) {
        this.$message.warning('该行无可删除的数据')
        return
      }
      this.$confirm(`确认删除"${row.menuNameCn}"的不可见配置？`, '警告', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        delCusMenu(row.id).then(() => {
          this.$message.success('删除成功')
          this.getList()
        })
      }).catch(() => {})
    },

    /** 编辑弹框 - 下拉打开时加载全量客户列表 */
    handleEditCusDropdownOpen(visible) {
      if (!visible || this.editCustomerOptionsAll.length > 0) return
      this.editCusSearchLoading = true
      getCustomerList().then(res => {
        const list = res.data || []
        this.editCustomerOptionsAll = list
        // 合并已选中的回显选项（避免初始已选项丢失）
        const allIds = list.map(c => c.id)
        this.editCustomerOptions.forEach(c => {
          if (!allIds.includes(c.id)) this.editCustomerOptionsAll.push(c)
        })
        // 更新映射
        this.editCustomerOptionsAll.forEach(c => { this.editCustomerMap[c.id] = c })
        this.editCustomerOptionsFiltered = [...this.editCustomerOptionsAll]
        this.editCusSearchLoading = false
      }).catch(() => {
        this.editCusSearchLoading = false
      })
    },

    /** 编辑弹框 - 按 cusCode 本地过滤 */
    filterByCusCode(query) {
      if (!query) {
        this.editCustomerOptionsFiltered = [...this.editCustomerOptionsAll]
      } else {
        const q = query.toLowerCase()
        this.editCustomerOptionsFiltered = this.editCustomerOptionsAll.filter(c =>
          c.cusCode && c.cusCode.toLowerCase().includes(q)
        )
      }
    },

    /** 构建 customerInfoList（从已选 cusIds 中取出对应信息） */
    buildCustomerInfoList(cusIds) {
      return cusIds.map(id => {
        const cusInfo = this.editCustomerMap[id] ||
          this.editCustomerOptionsAll.find(c => c.id === id)
        return cusInfo ? { cusId: cusInfo.id, cusCode: cusInfo.cusCode } : null
      }).filter(Boolean)
    },

    /** 提交新增/修改：统一使用 customerInfoList 数组，单次接口调用 */
    handleSubmit() {
      this.$refs.editFormRef.validate(valid => {
        if (!valid) return
        this.submitLoading = true
        const customerInfoList = this.buildCustomerInfoList(this.editForm.cusIds)

        if (this.editingRow) {
          // ========== 修改：一次 updateCusMenu ==========
          updateCusMenu({
            id: this.editForm.id,
            menuNameCn: this.editForm.menuNameCn,
            menuDesc: this.editForm.menuDesc,
            routeName: this.editForm.routeName,
            customerInfoList
          }).then(() => {
            this.$message.success('修改成功')
            this.editDialogVisible = false
            this.getList()
          }).catch(() => {
            this.$message.error('操作失败，请重试')
          }).finally(() => {
            this.submitLoading = false
          })
        } else {
          // ========== 新增：一次 addCusMenu ==========
          addCusMenu({
            menuNameCn: this.editForm.menuNameCn,
            menuDesc: this.editForm.menuDesc,
            routeName: this.editForm.routeName,
            customerInfoList
          }).then(() => {
            this.$message.success('新增成功')
            this.editDialogVisible = false
            this.getList()
          }).catch(() => {
            this.$message.error('新增失败，请重试')
          }).finally(() => {
            this.submitLoading = false
          })
        }
      })
    }
  }
}
</script>

<style scoped>
.customer-tags {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  min-height: 28px;
}
</style>
