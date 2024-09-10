<template>
  <el-form ref="form" class="section" label-width="100px">
    <div class="section-title">供应商信息</div>
    <div class="section-content">
      <div class="search-bar">
        <div class="search">
          <div class="label">添加1688采购链接</div>
          <div class="search-input">
            <input
              type="text"
              class="input"
              v-model="keywords"
              placeholder="请输入1688采购链接"
            />
            <el-button
              type="primary"
              class="btn"
              @click="searchSupplier"
              :loading="loading"
              >添加</el-button
            >
          </div>
        </div>
        <!-- <el-button type="text" class="add-btn">添加供应商</el-button> -->
      </div>
      <!-- 表格 -->
      <el-table :data="formData || []">
        <el-table-column type="index" label="序号" width="50" />

        <el-table-column
          label="供应商名称"
          prop="supplierName"
          min-width="140px"
        >
        </el-table-column>
        <el-table-column label="采购链接" prop="purchaseUrl" min-width="140px">
          <template slot-scope="{ row }">
            <el-link :href="row.purchaseUrl">{{ row.purchaseUrl }}</el-link>
          </template>
        </el-table-column>
        <el-table-column label="备注" prop="comment" min-width="140px">
          <template slot-scope="{ row }">
            <el-input v-model="row.comment"></el-input>
          </template>
        </el-table-column>
        <el-table-column
          width="140px"
          label="操作"
          align="center"
          class-name="small-padding fixed-width"
        >
          <template slot-scope="{ row, $index }">
            <el-button size="mini" type="text" v-if="row.isDefault" disabled
              >已默认</el-button
            >
            <el-button
              size="mini"
              type="text"
              :key="1"
              v-else
              @click="setDefault($index)"
              >设为默认</el-button
            >

            <el-button
              size="mini"
              type="text"
              @click="formData.splice($index, 1)"
              >删除</el-button
            >
          </template>
        </el-table-column>
      </el-table>
    </div>
  </el-form>
</template>
<script>
import editMixins from "../editMixins";
import { productLocalGetSupplierInfo } from "@/api/productLib/index";
export default {
  name: "SupplierInfo",
  data() {
    return {
      keywords: "",
      loading: false
    };
  },
  mixins: [editMixins],

  methods: {
    searchSupplier() {
      let keywords = this.keywords;
      if (!keywords) {
        this.$message.error("请输入链接");
        return;
      }
      this.loading = true;
      productLocalGetSupplierInfo(keywords)
        .then(res => {
          this.formData.push(res.data);
          console.log(this.formData);
        })
        .finally(() => {
          this.loading = false;
        });
    },
    setDefault(index) {
      console.log(index);
      this.formData.forEach((v, i) => {
        v.isDefault = i === index;
      });
    },
    vaildForm() {
      return true;
    }
  }
};
</script>
<style lang="scss" scoped>
.search-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  padding: 20px 0 30px 0;
  .search {
    flex: 1;
    display: flex;
    justify-content: center;
    align-items: center;
    font-size: 14px;
    color: #333;
    .search-input {
      width: 50%;
      border: 1px solid #409eff;
      border-radius: 4px;
      display: flex;
      margin-left: 20px;
      overflow: hidden;
      .input {
        flex: 1;
        border: none;
        padding: 0 18px;
      }
    }
  }
  .add-btn {
    justify-self: flex-end;
  }
}
</style>
