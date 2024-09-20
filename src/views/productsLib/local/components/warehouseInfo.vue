<template>
  <el-form
    ref="form"
    class="section"
    :model="formData"
    :rules="rules"
    label-width="140px"
  >
    <div class="section-title">仓库信息</div>
    <div class="section-content">
      <el-row :gutter="24">
        <el-col :span="12">
          <el-form-item label="仓库">
            <el-select v-model="formData.warehouseId" filterable class="select">
              <el-option
                :value="item.id"
                :label="item.whName"
                v-for="item in warehouseList"
                :key="item.id"
              ></el-option>
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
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
      warehouseList: []
    };
  },
  mixins: [editMixins],
  created() {
    this.listWareHouse();
  },
  methods: {
    listWareHouse() {
      listWareHouse().then(res => {
        this.warehouseList = res.data;
      });
    }
  }
};
</script>
