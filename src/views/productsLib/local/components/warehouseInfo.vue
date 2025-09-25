<template>
  <el-form
    ref="form"
    class="section"
    :model="formData"
    :rules="rules"
    label-width="100px"
  >
    <div class="section-title">仓库信息</div>
    <div class="section-content">
      <el-row :gutter="24">
        <el-col :span="18">
          <el-form-item label="仓库">
            <el-select 
            v-model="formData.warehouseIds" 
            multiple clearable filterable 
            class="select"
            @change="handleWarehouseChange">
              <el-option
                v-for="item in warehouseList"
                :value="item.id"
                :label="item.whName"
                :key="item.id"
              ></el-option>
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>


      <!-- 仓库安全库存表格 -->
      <div v-if="selectedWarehousesTableData.length > 0">
        <el-table
          :data="selectedWarehousesTableData"
          style="width: 100%"
          border
          size="small"
        >
          <el-table-column
            prop="whName"
            label="仓库"
          ></el-table-column>
          <el-table-column
            prop="safetyStock"
            label="安全库存"
          >
            <template #default="{ row }">
              <el-input
                v-model.number="row.safetyStock"
                type="number"
                min="0"
                clearable
                placeholder="请输入安全库存"
                @blur="validateSafetyStock(row)"
              />
            </template>
          </el-table-column>
          <el-table-column
            label="操作"
            width="100"
            align="center"
          >
            <template #default="{ row }">
              <el-button
                type="text"
                size="small"
                @click="removeWarehouse(row)"
              >
                删除
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>

    </div>
  </el-form>
</template>
<script>
import { listWareHouse } from "@/api/business/stock";
import editMixins from "../editMixins";
export default {
  name: "WarehouseInfo",
  data() {
    return {
      rules: {},
      warehouseList: [],
      selectedWarehousesTableData: [] // 存储选中的仓库和安全库存
    };
  },
  mixins: [editMixins],
  created() {
    this.listWareHouse();
  },
  watch: {
    // 监听 formData.warehouseInventoryInfos 的变化
    'formData.warehouseInventoryInfos': {
      handler(newVal) {
        if (newVal && newVal.length > 0) {
          this.selectedWarehousesTableData = [...newVal];
        }
      },
      immediate: true,
      deep: true
    }
  },
  methods: {
    listWareHouse() {
      listWareHouse().then(res => {
        this.warehouseList = res.data;
      });
    },
    // 仓库选择
    handleWarehouseChange(row) {
      // this.selectedWarehousesTableData = [];
      // if (row && row.length > 0) {
      //   const selectedIds = row;
      //   this.warehouseList.forEach(warehouse => {
      //     if (selectedIds.includes(warehouse.id)) {
      //       this.selectedWarehousesTableData.push({
      //         id: '',
      //         whCode: warehouse.whCode,
      //         whName: warehouse.whName,
      //         safetyStock: 0
      //       });
      //     }
      //   });
      // }
      // --------------------
      // if (row && row.length > 0) {
      //   const selectedIds = row;
        
      //   // 保留已存在的数据
      //   let newData = [...this.selectedWarehousesTableData];
        
      //   // 添加新选择的仓库（如果还没有在列表中）
      //   selectedIds.forEach(id => {
      //     const warehouse = this.warehouseList.find(wh => wh.id === id);
      //     if (warehouse) {
      //       const exists = newData.some(item => item.whCode === warehouse.whCode);
      //       if (!exists) {
      //         newData.push({
      //           id: '',
      //           whCode: warehouse.whCode,
      //           whName: warehouse.whName,
      //           safetyStock: 0
      //         });
      //       }
      //     }
      //   });
        
      //   // 移除取消选择的仓库
      //   newData = newData.filter(item => {
      //     const warehouse = this.warehouseList.find(wh => wh.whCode === item.whCode);
      //     return warehouse && selectedIds.includes(warehouse.id);
      //   });
        
      //   this.selectedWarehousesTableData = newData;
      // } else {
      //   this.selectedWarehousesTableData = [];
      // }
      const existingData = [...this.selectedWarehousesTableData];
      if (row && row.length > 0) {
        const selectedIds = row;
        // 找出新增的仓库（在selectedIds中但不在当前表格数据中的仓库）
        const currentWhCodes = this.selectedWarehousesTableData.map(item => item.whCode);
        
        selectedIds.forEach(id => {
          const warehouse = this.warehouseList.find(wh => wh.id === id);
          if (warehouse) {
            // 检查该仓库是否已经存在于表格数据中
            const exists = this.selectedWarehousesTableData.some(item => item.whCode === warehouse.whCode);
            
            if (!exists) {
              // 如果不存在，则添加新仓库
              existingData.push({
                id: '',
                whCode: warehouse.whCode,
                whName: warehouse.whName,
                safetyStock: 0 // 初始化安全库存为0
              });
            }
          }
        });
        // 过滤掉被取消选择的仓库
        const filteredData = existingData.filter(item => {
          const warehouse = this.warehouseList.find(wh => wh.whCode === item.whCode);
          return warehouse && selectedIds.includes(warehouse.id);
        });
        
        this.selectedWarehousesTableData = filteredData;
      } else {
        // 如果没有选择任何仓库，清空数据
        this.selectedWarehousesTableData = [];
      }
      
      this.formData.warehouseInventoryInfos = [...this.selectedWarehousesTableData];
    },
    // 刪除
    removeWarehouse(row) {
      this.selectedWarehousesTableData = this.selectedWarehousesTableData.filter(item => item.whCode !== row.whCode);
      // 同时从v-model中移除对应的仓库ID
      this.formData.warehouseIds = this.formData.warehouseIds.filter(id => {
        const warehouse = this.warehouseList.find(wh => wh.id === id);
        return warehouse && warehouse.whCode !== row.whCode;
      });
      this.formData.warehouseInventoryInfos = [...this.selectedWarehousesTableData];
      
    },
    // 验证安全库存
    validateSafetyStock(row){
      if (isNaN(row.safetyStock) || row.safetyStock < 0 || !Number.isInteger(row.safetyStock)) {
        this.$message.error('安全库存必须为非负整数');
        // row.safetyStock = Math.floor(row.safetyStock);
      }
    }

  }
};
</script>
