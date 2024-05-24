<template>
  <div>
    <!-- 列表 -->
    <el-table
      :data="list"
      :header-cell-style="{ textAlign: 'center' }"
      :cell-style="{ textAlign: 'center', lineHeight: '33px' }"
    >
      <el-table-column label="序号" type="index" width="50" />
      <el-table-column label="图片" min-width="50" class="imgClass">
        <template slot-scope="scope">
          <el-image
            :src="scope.row.image || scope.row.productImage"
            :style="`width:50px;height:50px;`"
          ></el-image>
          <!-- <img
            style="width: 100%"
            v-if="scope.row.image || scope.row.productImage"
            :src="scope.row.image || scope.row.productImage"
            alt="no img found"
          />
          <img
            style="width: 100%"
            v-else
            src="../../../assets/images/noImage.jpg"
            alt="no img found"
          /> -->
        </template>
      </el-table-column>
      <!-- <el-table-column label="图片" fixed="left" width="200">
          <template slot-scope="scope">
              <a target="_blank" :href="scope.row.imageSrc"><img :src="scope.row.imageSrc" style="width:200px;height:200px; clip:rect(0px,200px,200px,0px);" alt="no img found"></a>
          </template>
      </el-table-column> -->
      <el-table-column
        label="商品名称"
        prop="name"
        min-width="200"
      ></el-table-column>
      <el-table-column
        label="SKU"
        prop="skuDefault"
        min-width="200"
      ></el-table-column>

      <el-table-column
        label="Produ packaging"
        prop="packaging"
      ></el-table-column>
      <el-table-column label="尺寸(L*W*H,cm)">
        <template slot-scope="scope">
          {{
            `${scope.row.sizeLength} * ${scope.row.sizeWidth} * ${scope.row.sizeHeight}`
          }}
        </template>
      </el-table-column>
      <el-table-column label="规格" prop="grams"></el-table-column>
      <!-- <el-table-column label="体积(cm³)" prop="grams"></el-table-column> -->
      <el-table-column label="重量(kg)" prop="weight"></el-table-column>
      <el-table-column label="包装方式" prop="packingMethod"></el-table-column>
      <el-table-column label="包装重量" prop="pkgWeight"></el-table-column>
      <el-table-column label="单价($)" prop="price">
        <template slot-scope="scope">
          <el-input
            size="small"
            style="width:80px"
            placeholder="请输入内容"
            v-model="scope.row.price"
            :disabled="false"
            @input="e => formatValue(e, scope.row, 'price')"
          >
          </el-input>
        </template>
      </el-table-column>
      <el-table-column label="数量" width="150" prop="quantity">
        <template slot-scope="scope">
          <el-input-number
            size="small"
            style="width:140px"
            v-model="scope.row.quantity"
            :min="1"
            :step="1"
          ></el-input-number>
        </template>
      </el-table-column>
      <el-table-column label="小计" prop="grams" min-width="100">
        <template slot-scope="scope">
          <el-statistic
            group-separator=","
            :precision="2"
            :value="(scope.row.quantity * (scope.row.price * 100)) / 100"
          ></el-statistic>
        </template>
      </el-table-column>
      <el-table-column min-width="100" label="操作" prop="grams">
        <template slot-scope="scope">
          <el-button type="text">扩展信息</el-button>
          <el-button
            class="deleteBtn"
            type="text"
            @click="deleteProduct(scope.row.skuId)"
            >删除</el-button
          >
        </template>
      </el-table-column>

      <!-- 空 -->
      <template slot="empty">
        <el-empty :image-size="200">
          <template slot="description">
            <span class="description">暂无内容，请先</span>
            <el-button @click="$emit('addProductOpen')" type="primary"
              >添加商品</el-button
            >
          </template>
        </el-empty>
      </template>
    </el-table>
    <ProductOrderBottom
      v-if="list.length"
      :total="total"
      :balance="balance"
      @addProductOpen="$emit('addProductOpen')"
    ></ProductOrderBottom>
  </div>
</template>

<script>
import ProductOrderBottom from "./ProductOrderBottom.vue";
export default {
  components: {
    ProductOrderBottom
  },
  props: {
    list: {
      type: Array,
      default: () => []
    },
    balance: {
      type: Number,
      default: 0
    }
  },
  data() {
    return {
      valueStyle: ""
    };
  },
  computed: {
    total() {
      const total = this.list.reduce(
        (acc, item) => acc + (item.quantity * (item.price * 100)) / 100,
        0
      );
      return total;
    }
  },
  methods: {
    formatValue(value, row, item) {
      let val = (value && value.split("")) || [];
      let sNum = val.toString(); //先转换成字符串类型
      if (sNum.indexOf(".") === 0) {
        //第一位就是 .
        sNum = "0" + sNum;
      }
      sNum = sNum.replace(/[^\d.]/g, ""); //清除“数字”和“.”以外的字符
      sNum = sNum.replace(/\.{2,}/g, "."); //只保留第一个. 清除多余的
      sNum = sNum
        .replace(".", "$#$")
        .replace(/\./g, "")
        .replace("$#$", ".");
      sNum = sNum.replace(/^(-)*(\d+)\.(\d\d).*$/, "$1$2.$3"); //只能输入两个小数
      //以上已经过滤，此处控制的是如果没有小数点，首位不能为类似于 01、02的金额
      if (sNum.indexOf(".") < 0 && sNum !== "") {
        sNum = parseFloat(sNum);
      }
      this.$set(row, item, sNum);
    },
    deleteProduct(skuId) {
      this.$emit("deleteProduct", skuId);
    }
  }
};
</script>

<style lang="scss" scoped>
::v-deep .el-input.is-disabled .el-input__inner {
  color: rgba(42, 46, 54, 0.65);
}
.deleteBtn {
  color: #dd3737;
}
.description {
  font-size: 16px;
  margin-right: 10px;
}
</style>
