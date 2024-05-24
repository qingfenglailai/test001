<template>
  <div class="checkDialog">
    <el-dialog
      append-to-body
      :title="title"
      width="1200px"
      top="30vh"
      :visible.sync="dialogVisible"
      :before-close="handleClose"
      :loading="loading"
    >
      <!-- 详情内容区 -->
      <div class="detailCon" v-loading='previewLoading'>
        <div class="conL">
          <!-- swiper1 -->
          <div class="leftImgDiv" style="margin: 0 auto" ref="swiperTop">
            <!-- <el-image :src="currentImage" class="leftImg"></el-image> -->
            <img v-if="currentImage" :src="currentImage+'?x-oss-process=image/resize,m_pad,w_400,h_400'" class="leftImg" />
          </div>

          <!-- swiper2 Thumbs -->
          <swiper
            :options="swiperOptionThumbs"
            class="gallery-thumbs"
            ref="swiperThumbs"
            @slideChange="thumbChange"
          >
            <swiper-slide v-for="item in product.slideImage" :key="item.value">
              <el-image
                fit="contain"
                :src="item.value+'?x-oss-process=image/resize,m_pad,w_400,h_400'"
                :key="item.value"
                style="width: 103px; height: 103px; border-radius: 10px"
              ></el-image>
            </swiper-slide>
            <div
              class="swiper-button-next swiper-button-white"
              slot="button-next"
            ></div>
            <div
              class="swiper-button-prev swiper-button-white"
              slot="button-prev"
            ></div>
          </swiper>
        </div>
        <div class="conR">
          <h1>{{ product.name }}</h1>
          <!-- <div>
              <p>Product cost: <span style="font-weight:bold;font-size:22px;margin-left:10px"> $ {{ product.price }}</span>
              </p>
            </div> -->
          <div v-if="containsBattery" class="electrify">
            <el-image
              style="width: 45px; height: 25px"
              :src="require('./image/ele.png')"
              fit="fit"
            ></el-image>
            Containing Batteries
          </div>
          <!-- tagview -->
          <TagView
            :tagList="tagList"
            :selectTags="selectTags"
            widthStyle="100%"
          ></TagView>
          <div id="skus">
            <el-form
              :inline="false"
              ref="firstForm"
              :model="firstForm"
              hide-required-asterisk
            >
              <el-row
                ><el-col :span="10">
                  <el-form-item
                    label="Product cost:"
                    label-width="110px"
                    prop="shipping"
                  >
                    <span
                      style="
                        font-weight: bold;
                        font-size: 22px;
                        margin: 10px 0 0 10px;
                      "
                    >
                      $ {{ mainSku.price || "" }}</span
                    >
                  </el-form-item></el-col
                >
                <!-- <el-col :span="12">
                  <div style="line-height: 40px">
                    <p>
                      Product cost:
                      <span
                        style="
                          font-weight: bold;
                          font-size: 22px;
                          margin: 10px 0 0 10px;
                        "
                      >
                        $ {{ mainSku.price || "" }}</span
                      >
                    </p>
                  </div>
                </el-col> -->
                <el-col :span="12">
                  <el-form-item
                    label="Shipping:"
                    label-width="100px"
                    prop="shipping"
                  >
                    <div class="shipping_prop">
                      <el-select
                        @change="initDetail"
                        style="width: 85px; margin-left: 10px"
                        size="mini"
                        v-model="countryId"
                        filterable
                        placeholder="Code"
                      >
                        <el-option
                          v-for="item in countryList"
                          :key="item"
                          :label="item"
                          :value="item"
                        >
                        </el-option>
                      </el-select>
                      <div v-loading='shipLoading'>
                        <!-- {{mainSku.currencyCode}} -->
                        <span
                          class="shipping_price"
                          style="
                            font-weight: bold;
                            font-size: 22px;
                            margin: 10px 0 0 10px;
                          "
                        >
                          $ {{ mainSku.shipFee || "" }}
                        </span>
                      </div>
                    </div>
                  </el-form-item>
                </el-col>
                <el-col v-if="showSkuImage" :span="24">
                  <p class="form_label">
                    Color:{{
                      mainSku[mainCurName.name] ? mainSku[mainCurName.name] : ""
                    }}
                  </p>
                  <div class="image_group">
                    <div
                      v-for="(item, index) in skuImages"
                      :key="item"
                      @click="changeCurImage(index)"
                    >
                      <img
                        :class="{ image_selected: index == curImg }"
                        class="image"
                        :src="item +'?x-oss-process=image/resize,m_pad,w_400,h_400'"
                      />
                    </div>
                  </div>
                </el-col>
                <el-col v-for="(skuSize, i) in skuSizes" :key="i" :span="24">
                  <p class="form_label">
                    {{ skuSize.name }}:{{
                      mainSku[skuSize.name] ? mainSku[skuSize.name] : ""
                    }}
                  </p>
                  <div class="image_group">
                    <div
                      v-for="(item, index) in skuSize.dynamicTags"
                      :key="item"
                      :class="{ size_selected: index == curSize[i] }"
                      class="size_content"
                      @click="changeCurSize(index, i, skuSize.name, item)"
                    >
                      {{ item }}
                    </div>
                  </div>
                </el-col>
              </el-row>
            </el-form>

            <!-- <el-table ref="multipleTable" :data="skus" max-height="616" empty-text="No Data"
                @selection-change="changeSelection">
                <el-table-column type="selection" width="55" :selectable="selectable"> </el-table-column>
                <el-table-column label="SKU" min-width="150">
                  <template slot-scope="scope">{{ scope.row.skuDefault }}</template>
                </el-table-column>
                <el-table-column prop="price" label="Price">
                  <template slot-scope="scope"> {{scope.row.currencyCode}} {{ scope.row.price }}</template>
                </el-table-column>
                <el-table-column prop="weight" label="Weight(kg)"> </el-table-column>
                <el-table-column prop="size" label="Volume(m³)"> </el-table-column>
                <el-table-column label="Shipping" width="200">
                  <template #header>
                    <div class="header_label">
                      <span>Shipping</span>
                       <el-select @change="initDetail" style="width:85px;margin-left:10px" size='mini' v-model="countryId" filterable  placeholder="Code">
                            <el-option
                                v-for="item in countryList"
                                :key="item"
                                :label="item"
                                :value="item">
                            </el-option>
                        </el-select>
                    </div>
                  </template>
                  <template slot-scope="scope">
                    {{scope.row.currencyCode}} {{scope.row.shipFee}}
                  </template>
                </el-table-column>
              </el-table> -->
          </div>
        </div>
      </div>
      <div v-loading='previewLoading'>
        <div class="desc">
          <div v-html="product.remark"></div>
        </div>
      </div>

      <span slot="footer" class="dialog-footer">
        <el-button @click="handleClose">取 消</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import TagView from "./TagShow.vue";
import "swiper/dist/css/swiper.min.css";
import { swiper, swiperSlide } from "vue-awesome-swiper";
import { getProductPreview } from "@/api/product/cusproduct.js";

export default {
  props: {
    tagList: {
      type: Array,
      default: () => {
        return [];
      }
    }
  },
  data() {
    return {
      previewLoading:true,
      shipLoading:true,
      id: "",
      title: "商品预览详情",
      dialogVisible: false,
      mainSku: {
        price: "",
        shipFee: "",
        sku: ""
      },
      mainCurName: {
        dynamicTags: [],
        name: ""
      },
      curObj: {},
      firstForm: {},
      jumpValue: "",
      skuSizes: [
        {
          dynamicTags: [],
          name: ""
        }
      ],
      curSize: [0, 0, 0],
      showSkuImage: false,
      curImg: 0,
      skuImages: [],
      containsBattery: false,
      countryId: "",
      countryList: [],
      selectTags: [],
      loading: true,
      slideIndex: 0,
      activeIn: 0,
      product: {
        name: "",
        price: "",
        // image: "https://fuss10.elemecdn.com/a/3f/3302e58f9a181d2509f3dc0fa68b0jpeg.jpeg",
        image: "",
        slideImage: []
      },
      skus: [],
      orderIds: [],
      swiperOptionThumbs: {
        loop: false,
        loopedSlides: 128, // looped slides should be the same
        spaceBetween: 10,
        height: 100,
        centeredSlides: true,
        slidesPerView: "auto",
        // touchRatio: 0.2,
        slideToClickedSlide: true,
        navigation: {
          nextEl: ".swiper-button-next",
          prevEl: ".swiper-button-prev"
        }
      }
    };
  },
  components: {
    TagView,
    swiper,
    swiperSlide
  },
  methods: {
    async open(id) {
      this.id = id;
      this.dialogVisible = true;
      this.previewLoading = true;
      await this.initDetail();
    },
    handleClose() {
      this.dialogVisible = false;
      this.countryId = "";
      this.slideIndex = 0;
      this.$refs.swiperThumbs.swiper.activeIndex = 0;
      this.mainSku = {
        price: "",
        shipFee: "",
        sku: ""
      };
      this.mainCurName = {
        dynamicTags: [],
        name: ""
      };
      this.curSize = [0, 0, 0];
      this.curImg = 0;
    },
    changeCurSize(index, i, name, value) {
      this.curSize[i] = index;
      this.curObj[name] = value;
      this.changeMainSku();
      this.$forceUpdate();
    },
    changeMainSku() {
      // 使用 Object.keys() 方法获取对象的属性名数组
      const queryKeys = Object.keys(this.curObj);
      // 使用数组的 filter 方法过滤符合条件的对象
      const result = this.skus.filter(product => {
        return queryKeys.every(key => {
          return product[key] === this.curObj[key];
        });
      });
      if (result.length) {
        this.mainSku = result[0];
      }
    },
    changeCurImage(index) {
      this.curImg = index;
      this.curObj[this.mainCurName.name] = this.mainCurName.dynamicTags[index];

      const i = index + this.jumpValue;
      this.slideIndex = i;
      this.$refs.swiperThumbs.swiper.activeIndex = i;
      this.changeMainSku();
      this.$forceUpdate();
    },
    async initDetail() {
      this.shipLoading = true
      const resp = await getProductPreview({
        id: this.id,
        countryCode: this.countryId
      });
      const { data } = resp;
      this.product = data;
      // 运费国家列表
      this.countryList = data.countryCodeList;
      this.countryId = data.countryCode;
      // 带电
      this.containsBattery = data.containsBattery;
      this.selectTags = data.tagIds;
      // 轮播
      let arr;
      if (data.slideImage != "" && data.slideImage != "[]") {
        arr = JSON.parse(data.slideImage);
      } else {
        arr = [];
      }

      this.jumpValue = arr.length + 1;
      if (
        data.mainRuleItemImgs.length > 0 &&
        data.mainRuleItemImgs.every(item => item)
      ) {
        this.product.slideImage = [
          ...arr,
          ...data.mainRuleItemImgs.map(item => {
            return {
              value: item
            };
          })
        ];
        this.showSkuImage = true;
      } else {
        this.showSkuImage = false;
        this.product.slideImage = arr;
      }
       if (data.image) {
        this.product.slideImage.unshift({
          value:data.image
        })
      }
      // 规格

      this.skuImages = data.mainRuleItemImgs;
      this.skuSizes = [];
      data.clientRuleList.forEach(item => {
        if (!item.isMain) {
          this.skuSizes.push(item);
        } else {
          if (item.imgs.every(item => item)) {
            this.showSkuImage = true;
            this.mainCurName = item;
          } else {
            this.showSkuImage = false;
            this.skuSizes.push(item);
          }
        }
      });

      this.skus = data.skuList;
      this.skus.forEach(product => {
        const arr = product.sku.split("_");
        const productAttributes = {};
        data.clientRuleList.forEach((attribute, index) => {
          productAttributes[attribute.name] = arr[index];
        });
        // 将属性映射对象添加到产品对象中
        Object.assign(product, productAttributes);
      });
      this.mainSku = this.skus[0];
      data.clientRuleList.forEach(item => {
        this.curObj[item.name] = item.dynamicTags[0];
      });

      this.shipLoading = false
      this.previewLoading = false;
      this.loading = false;
    },

    thumbChange() {
      let idx = this.$refs.swiperThumbs.swiper.activeIndex;
      this.slideIndex = idx;
    },

    // 多选全选
    changeSelection(selection) {
      this.orderIds = [];
      selection.forEach(item => {
        this.orderIds.push(item.id);
      });
    }
  },
  computed: {
    // previewList() {
    //   var arr = [];
    //   this.product.slideImage.forEach(m => {
    //     arr.push(m.value);
    //   });
    //   return arr;
    // },
    currentImage() {
      if (this.product.slideImage.length > 0) {
        return this.product.slideImage[this.slideIndex].value;
      } else {
        return "";
      }
    }
  },
  mounted() {},
  created() {}
};
</script>

<style lang="scss" scoped>
.electrify {
  display: flex;
  height: 40px;
  padding: 10px;
  align-items: center;
  background-color: #eee;
  border-radius: 10px;
  color: #2ba0de;
  margin-bottom: 10px;
}
#skus {
  margin-top: 30px;
  .form_label {
    margin-bottom: 10px;
  }
  .image_group {
    display: flex;
    flex-wrap: wrap;
    margin-bottom: 30px;
    .image_selected {
      border: 2px solid #fcb80a;
      padding: 0;
    }
    .image {
      cursor: pointer;
      border-radius: 5px;
      display: inline-block;
      height: 64px;
      margin: 0 8px 8px 0;
      padding: 1px;
      position: relative;
      width: 64px;
      object-fit: cover;
      &:hover {
        border: 2px solid #fcb80a;
        padding: 0;
      }

      &::after {
        background: rgba(0, 0, 0, 0.04);
        border-radius: 5px;
        content: "";
        height: 58px;
        left: 50%;
        position: absolute;
        top: 50%;
        -webkit-transform: translate(-50%, -50%);
        -ms-transform: translate(-50%, -50%);
        transform: translate(-50%, -50%);
        width: 58px;
      }
    }
  }
  .size_content {
    height: 30px;
    line-height: 30px;
    font-size: 15px;
    cursor: pointer;
    display: inline-block;
    margin: 0 8px 8px 0;
    min-width: 64px;
    padding: 0 12px;
    color: #666;
    background-color: #fff;
    text-align: center;
    border-radius: 5px;
    font-weight: 700;
    &:hover {
      background-color: #fcb80a;
      color: #000;
    }
  }
  .size_selected {
    background-color: #fcb80a;
    color: #000;
  }
}
.dollar {
  font-size: 18px;
  color: #666;
  font-weight: 700;
}
.shipping_prop {
  display: flex;
  justify-content: space-between;
  width: 200px;
  .shipping_price {
    white-space: nowrap;
  }
}

.margin-top {
  margin-bottom: 20px;
}
.desc {
  height: 500px;
  // width: 500px;
  margin: 0 auto;
  text-align: center;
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
.leftImgDiv {
  text-align: center;
}
.leftImg {
  width: 400px;
  height: 400px;
  border-radius: 20px;
  margin-bottom: 30px !important;
  object-fit: contain;
  @media screen and (max-width: 1366px) {
    height: 360px;
    width: 360px;
  }
  @media (min-width: 1366px) and (max-width: 1440px) {
    height: 360px;
    width: 360px;
  }
  @media (min-width: 1440px) and (max-width: 1680px) {
    height: 400px;
    width: 400px;
  }
  @media (min-width: 1680px) and (max-width: 1920px) {
    height: 450px;
    width: 450px;
  }
  @media screen and(min-width: 1920px) {
    height: 550px;
    width: 550px;
  }
}

.detailCon {
  display: flex;
  justify-content: space-around;
  margin-bottom: 55px;
  .conL {
    float: left;
    margin-top: 15px;
    margin-right: 15px;
    text-align: center;
    // flex: 1;
    // width: 35%;
    // height: 500px;

    .proImg {
      width: 100%;
      height: 100%;
      border-radius: 10px;
    }
  }

  .conR {
    // flex: 2;
    float: left;
    width: 60%;
    color: #606266;
  }
}

.recommendPage {
  position: relative;
  margin-top: 15px;
}

#btns {
  margin-top: 20px;
  margin-bottom: 20px;
}

.el-carousel__item h3 {
  color: #475669;
  font-size: 14px;
  opacity: 0.75;
  line-height: 200px;
  margin: 0;
}

.el-carousel__item:nth-child(2n) {
  background-color: #99a9bf;
}

.el-carousel__item:nth-child(2n + 1) {
  background-color: #d3dce6;
}
.swiper-container {
  background-color: #f8f8f8;
}
.swiper-slide {
  background-size: cover;
  background-position: center;
}
.gallery-thumbs {
  height: 20% !important;
  box-sizing: border-box;
  padding: 10px 0;
  width: 550px;
}
.gallery-thumbs .swiper-slide {
  width: 25%;
  height: 100%;
  opacity: 0.4;
}
.gallery-thumbs .swiper-slide-active {
  opacity: 1;
}

.swiper-button-next,
.swiper-button-prev {
  height: 60px;
  width: 30px;
  top: 40%;
  // background: url('') ;
  position: absolute;
}
.swiper-button-next:hover,
.swiper-button-prev:hover {
  background-color: rgba(0, 0, 0, 0.1);
}
</style>
