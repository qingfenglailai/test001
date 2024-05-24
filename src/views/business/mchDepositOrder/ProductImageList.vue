<template>
  <div class="proList">
    <div v-for="(item, index) in list" :key="index" class="proItem">
      <div style="display:flex;justify-content: center;cursor: pointer;">
        <img
          class="itemImg"
          v-if="item.image"
          :src="item.image"
          alt=""
          @click="t = gotoDetail(item)"
        />
        <img
          class="itemImg"
          style="border:1px solid"
          v-else
          src="../../../assets/images/noImage.jpg"
          @click="gotoDetail(item)"
          alt=""
        />
      </div>
      <div
        style="
        margin: 0 0 0px 10px;
        text-align: left;
        color: rgb(25,25,25)
        "
      >
        <p class="proName" @click="gotoDetail(item)">{{ item.name }}</p>
        <p>
          $ <span class="proPrice">{{ item.price }}</span>
        </p>
      </div>
    </div>
    <div v-show="list.length == 0">
      No Data
    </div>
    <div style="clear: both"></div>
    <CheckDialog
      :skuList="skuList"
      :checkList="checkList"
      @orderPush="orderPush"
      @addProduct="$emit('addProduct')"
      ref="CheckDialog"
    ></CheckDialog>
  </div>
</template>

<script>
// import { detailProduct } from "@/api/product/orderproduct.js";
import { getProduct } from "@/api/product/cusproduct.js";

import CheckDialog from "./ProductImageCheck.vue";

export default {
  components: {
    CheckDialog
  },
  props: {
    list: {
      type: Array,
      default: () => []
    },
    loading: {
      type: Boolean,
      default: true
    }
  },
  data() {
    return {
      skuList: [],
      checkList: [],
      checkDetailList: []
    };
  },
  methods: {
    clearCheck(){
      this.checkList = []
      this.checkDetailList = []
      this.$emit('addProduct')
    },
    // 选择商品
    async gotoDetail(item) {
      const { id } = item;
      const { data } = await getProduct(id);
      const { skus, product } = data;
      console.log(data);
      const {
        packaging,
        packingMethod,
        pkgWeight,
        sizeHeight,
        sizeLength,
        sizeWidth,
        name,
        image:productImage
      } = product;
      this.skuList = skus.map(sku => {
        return Object.assign(sku, {
          packaging,
          packingMethod,
          pkgWeight,
          sizeHeight,
          sizeLength,
          sizeWidth,
          productImage,
          name
        });
      });
      this.$refs.CheckDialog.open();
    },
    orderPush(skuId, item) {
      const index = this.checkList.indexOf(skuId);
      // 获取勾选的skuid
      if (index !== -1) {
        this.checkList.splice(index, 1);
        this.checkDetailList.splice(index, 1);
      } else {
        this.checkList.push(skuId);
        // 获取勾选的sku详情
        // const { data } = await detailProduct(skuId);
        const data = {...item}
        // 默认数量为 1
        data.quantity = 1;
        data.skuId = item.id
        console.log(data)
        this.checkDetailList.push(data);
      }
    }
  }
};
</script>

<style lang="scss" scoped>
.proList {
  display: flex;
  flex-wrap: wrap;
  height: calc(100vh - 400px);
  overflow-y: scroll;
  background-color: #f8f8f8;
  text-align: center;
  .proItem {
    text-decoration: none;
    color: inherit;
    box-sizing: border-box;
    position: relative;
    display: flex;
    flex-direction: column;
    flex-shrink: 0;
    align-content: flex-start;
    margin: 24px 8px 0vw;
    padding: 20px 10px 10px 10px;
    direction: ltr;
    border-radius: 16px 16px 0vw 0vw;
    background-color: #fff;
    overflow: hidden;
    width: 245px;
  }
  .proItem img {
    width: 208px;
    height: 208px;
    max-width: 20px 8px 0 0 0;
    border-radius: 16px;
    opacity: 0.96;
    object-fit: cover;
    margin-bottom: 10px;
  }
  .proName {
    cursor: pointer;
  }
  .proPrice {
    font-size: 20px;
  }
  .proChk {
    float: left;
    margin: 10px 0 0 10px;
  }
}
</style>
