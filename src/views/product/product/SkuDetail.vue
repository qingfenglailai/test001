<template>
  <div class="checkDialog">
    <el-dialog
      append-to-body
      :title="title"
      width="900px"
      top="30vh"
      :visible.sync="dialogVisible"
      :before-close="handleClose"
    >
      <el-descriptions
        class="margin-top"
        :column="1"
        size="small"
        border
        :labelStyle="labelStyle"
      >
        <el-descriptions-item label="来源">
          {{ form.sourceUrl }}
        </el-descriptions-item>
        <el-descriptions-item label="供应商">
          {{ form.provider }}
        </el-descriptions-item>
        <el-descriptions-item label="分类">
          {{ form.cateId }}
        </el-descriptions-item>
        <el-descriptions-item label="商品SPU">
          {{ form.sku }}
        </el-descriptions-item>
        <el-descriptions-item label="商品名称">
          {{ form.name }}
        </el-descriptions-item>
        <el-descriptions-item label="运费模板">
          <el-select :value="form.shipId" disabled placeholder="请选择运费模板">
            <el-option
              v-for="item in shipList"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            >
            </el-option>
          </el-select>
        </el-descriptions-item>
        <el-descriptions-item label="商品描述">
          <div class="desc">
            <div v-html="form.remark"></div>
          </div>
        </el-descriptions-item>
        <el-descriptions-item label="主图">
          <img :src="form.image" class="avatar" width="150" height="150" />
        </el-descriptions-item>
        <el-descriptions-item label="轮播图">
          <img
            v-for="(item, index) in form.slideImageList"
            :key="index"
            :src="item.url"
            class="avatar"
            width="150"
            height="150"
          />
        </el-descriptions-item>
        <el-descriptions-item label="运费模板">
          {{ form.shipName }}
        </el-descriptions-item>
        <el-descriptions-item label="运费模板">
          {{ form.shipName }}
        </el-descriptions-item>
        <el-descriptions-item label="运费模板">
          {{ form.shipName }}
        </el-descriptions-item>
      </el-descriptions>

      <el-table :data="skus">
        <el-table-column label="SKU" align="center" prop="sku" width="250">
        </el-table-column>
        <el-table-column label="价格" align="center" prop="price" width="150">
        </el-table-column>
        <el-table-column
          label="重量(kg)"
          align="center"
          prop="weight"
          width="150"
        >
        </el-table-column>
        <el-table-column label="尺寸" align="center" prop="size" width="150">
        </el-table-column>
      </el-table>

      <span slot="footer" class="dialog-footer">
        <el-button @click="handleClose">取 消</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import { listCate } from "@/api/system/cate";

export default {
  props: ["form", "skus", "shipList"],

  data() {
    return {
      title: "商品预览详情",
      dialogVisible: false,
      labelStyle: { width: "100px" }
    };
  },

  methods: {
    handleClose() {
      this.dialogVisible = false;
    },

    open() {
      // console.log(row);
      this.dialogVisible = true;
      listCate().then(response => {
        console.log(response.data);
      });
    }
  }
};
</script>

<style lang="scss" scoped>
.margin-top {
  margin-bottom: 20px;
}
.desc {
  height: 300px;
  width: 500px;
  margin: 0 auto;
  padding: 0 10px;
  overflow-y: auto;
  ::v-deep {
    p {
      width: 100%;
      height: 100%;
    }

    img {
      width: 100%;
    }
    table {
      width: 100%; /* 让表格宽度撑满整个屏幕 */
      border-collapse: collapse;
    }

    /* 表头样式 */
    th {
      background-color: #f2f2f2;
      border: 1px solid #dddddd;
      padding: 8px;
      text-align: left;
    }

    /* 单元格样式 */
    td {
      border: 1px solid #dddddd;
      padding: 8px;
      text-align: left;
    }

    /* 奇数行样式 */
    tr:nth-child(odd) {
      background-color: #f9f9f9;
    }
  }
}
.avatar {
  margin-right: 10px;
}
</style>
