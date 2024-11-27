<template>
  <el-form
    ref="form"
    class="section"
    :model="formData"
    :rules="rules"
    label-width="100px"
  >
    <div class="section-title">基础信息</div>
    <div class="section-content">
      <el-row :gutter="24">
        <el-col :span="24">
          <el-form-item label="产品名称" prop="localProductName">
            <el-input
              size="small"
              placeholder="请输入产品名称"
              v-model="formData.localProductName"
            ></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item label="产品英文名" prop="localProductNameEn">
            <el-input
              size="small"
              placeholder="请输入产品英文名"
              v-model="formData.localProductNameEn"
            ></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="SKU编码" prop="platformProductSku">
            <el-input
              size="small"
              placeholder="请输入SKU编码"
              v-model="formData.platformProductSku"
              :disabled="type === 'edit'"
            ></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="款式编码" prop="styleCode">
            <el-input
              size="small"
              placeholder="请输入款式编码"
              v-model="formData.styleCode"
            >
              <template slot="prepend">{{ getDictLabel(formData.bindMerchantId, customerList, 'id','cusCode' ) }}</template>
            </el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="客户" prop="bindMerchantId">
            <el-select
              v-model="formData.bindMerchantId"
              placeholder="请选择客户"
              class="select"
              clearable
              filterable
              size="small"
            >
              <el-option
                v-for="item in customerList"
                :key="item.id"
                :label="item.cusCode"
                :value="item.id"
              />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="产品分类" prop="categoryId">
            <div class="flex-wrap">
              <Treeselect
                v-model="formData.categoryId"
                :options="cateOptions"
                :normalizer="normalizer"
                :show-count="true"
                placeholder="请选择"
                class="select"
              />
              <div class="btns">
                <el-button
                  type="primary"
                  icon="el-icon-plus"
                  circle
                  size="mini"
                  @click="navToProductTypePage"
                ></el-button>
                <el-button
                  icon="el-icon-refresh-right"
                  circle
                  size="mini"
                  :loading="listCateLoading"
                  @click="listCate"
                ></el-button>
              </div>
            </div>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="合作状态" prop="cooperationStatus">
            <el-select
              class="select"
              v-model="formData.cooperationStatus"
              placeholder="请选择合作状态"
            >
              <el-option label="合作中" value="合作中"></el-option>
              <el-option label="中止合作" value="中止合作"></el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="产品属性" prop="properties">
            <el-radio-group v-model="formData.properties">
              <el-radio
                :label="item"
                v-for="item in productAttrs"
                :key="item"
                >{{ item }}</el-radio
              >
            </el-radio-group>
          </el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item label="产品主图" prop="image">
            <ImgUpload v-model="formData.image" :limit="1" />
            <!-- <el-button type="text" @click="urlUploadShow = true"
              >url上传</el-button
            > -->
          </el-form-item>
        </el-col>
<!--        <el-col :span="24">
          <el-form-item label="虚拟SKU" prop="localSkuList">
            <div class="flex-wrap">
              <el-input
                size="small"
                v-model="localSku"
                placeholder="请输入SKU编码,回车键确定"
                @keydown.enter.native="addLocalSku"
              ></el-input>
              <div class="btns">
                <el-button
                  type="success"
                  icon="el-icon-plus"
                  @click="addLocalSku"
                  size="mini"
                  >添加</el-button
                >
                <el-button
                  type="danger"
                  @click="localSku = ''"
                  icon="el-icon-delete"
                  size="mini"
                  >清空</el-button
                >
              </div>
            </div>
            <el-tag
              v-for="(tag, index) in formData.localSkuList"
              :key="tag"
              closable
              class="tag"
              @close="close(index)"
            >
              {{ tag }}
            </el-tag>
          </el-form-item>
        </el-col>-->
        <el-col :span="24">
          <el-form-item label="产品简介" prop="productIntroduction">
            <el-input
              size="small"
              type="textarea"
              :rows="5"
              placeholder="请输入产品简介卖点等"
              v-model="formData.productIntroduction"
            ></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item label="备注" prop="productComment">
            <el-input
              size="small"
              type="textarea"
              :rows="5"
              placeholder="请输入备注"
              v-model="formData.productComment"
            ></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item label="产品标签" prop="tags">
            <div class="flex-wrap">
              <div class="btns">
                <el-button
                  type="primary"
                  icon="el-icon-plus"
                  circle
                  size="mini"
                  @click="selectTags"
                ></el-button>
                <!-- <el-button
                  icon="el-icon-refresh-right"
                  circle
                  size="mini"
                  :loading="false"
                ></el-button> -->
              </div>
            </div>
            <el-tag
              v-for="(tag, index) in formData.labelRelation || []"
              :key="tag.labelId"
              closable
              @close="formData.labelRelation.splice(index, 1)"
              class="tag"
            >
              {{ tag.labelName }}
            </el-tag>
          </el-form-item>
        </el-col>
      </el-row>
    </div>
    <TagsDialog
      :show.sync="tagsDialogData.show"
      :data="tagsSelected"
      @save="saveTags"
    ></TagsDialog>
  </el-form>
</template>
<script>
import ImgUpload from "@/components/ImgUpload";

import { getCustomerList } from "@/api/system/customer";

import { listCate } from "@/api/system/cate";
import Treeselect from "@riophae/vue-treeselect";
import "@riophae/vue-treeselect/dist/vue-treeselect.css";
import TagsDialog from "@/components/TagsDialog";
import editMixins from "../editMixins";
export default {
  name: "ProductBaseInfo",
  components: { ImgUpload, Treeselect, TagsDialog },
  data() {
    return {
      productAttrs: ["成品", "包材", "定制商品", "赠品"],
      rules: {
        localProductName: [
          { required: true, message: "请填写产品名称", trigger: "blur" },
          { max: 1000, message: "产品名称最大字符数：1000", trigger: "blur" }
        ],
        localProductNameEn: [
          { required: true, message: "请填写产品英文名称", trigger: "blur" },
          {
            max: 1000,
            message: "产品英文名称最大字符数：1000",
            trigger: "blur"
          }
        ],
        platformProductSku: [
          { required: true, message: "请填写sku编码", trigger: "blur" },
          { max: 1000, message: "sku编码最大字符数：1000", trigger: "blur" }
        ],
        image: [
          { required: true, message: "请上传产品主图", trigger: "change" }
        ],
        productIntroduction: [
          { max: 1000, message: "产品简介最大字符数：1000", trigger: "blur" }
        ],
        productComment: [
          { max: 1000, message: "备注最大字符数：1000", trigger: "blur" }
        ]
      },
      localSku: "",
      customerList: [],
      cateOptions: [],
      listCateLoading: false,
      tagsDialogData: {
        show: false
      }
    };
  },
  computed: {
    tagsSelected() {
      return this.formData.labelRelation.map(v => v.labelId);
    }
  },
  mixins: [editMixins],
  mounted() {
    this.getMerchantOptions();
    this.listCate();
  },
  methods: {
    close(index){
      console.log(index,this.formData)
      this.formData.localSkuList.splice(index, 1)
    },
    selectTags() {
      this.tagsDialogData.show = true;
    },
    saveTags(tags) {
      console.log(tags);
      this.formData.labelRelation = tags.map(v => {
        return {
          labelId: v.id,
          labelName: v.labelName
        };
      });
    },
    addLocalSku() {
      if (!this.localSku) {
        this.$message.warning("请输入SKU编码");
        return;
      }
      let arr = this.formData.localSkuList;
      if (arr) {
        arr = [...new Set([...arr, ...this.localSku.split(",")])].filter(
          v => v
        );
      } else {
        arr = [...new Set(this.localSku.split(","))].filter(v => v);
      }
      this.formData.localSkuList = arr;
      this.localSku = "";
    },
    /** 转换菜单数据结构 */
    normalizer(node) {
      if (node.children && !node.children.length) {
        delete node.children;
      }
      return {
        id: node.id,
        label: node.name,
        children: node.children
      };
    },
    navToProductTypePage() {
      const routeData = this.$router.resolve({ path: "/product/cate" });
      window.open(routeData.href, "_blank");
    },
    listCate() {
      this.listCateLoading = true;
      listCate({ isMerchant: false })
        .then(res => {
          this.cateOptions = this.handleTree(res.data, "id");
        })
        .finally(() => {
          this.listCateLoading = false;
        });
    },
    // 获取商户列表
    getMerchantOptions() {
      getCustomerList().then(res => {
        this.customerList = res.data;
      });
    }
  }
};
</script>
<style lang="scss" scoped>
.tag {
  margin-right: 8px;
}
</style>
