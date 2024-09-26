<template>
  <el-dialog
    :title="type === 'add' ? '新增产品组' : '编辑产品组'"
    :visible="show"
    append-to-body
    :before-close="close"
    width="800px"
  >
    <el-form ref="form" :model="formData" :rules="rules" label-width="100px">
      <div class="section">
        <div class="section-title">基础信息</div>
        <div class="section-content">
          <el-form-item label="产品组编码" prop="groupCode">
            <el-input
              v-model="formData.groupCode"
              :disabled="type === 'edit'"
            ></el-input>
          </el-form-item>

          <el-form-item label="产品组名称" prop="groupName">
            <el-input v-model="formData.groupName"></el-input>
          </el-form-item>
        </div>
      </div>
      <div class="section">
        <div class="section-title">捆绑产品明细</div>
        <div class="section-content">
          <div class="btns-bar">
            <el-button
              type="primary"
              size="mini"
              @click="selectProductShow = true"
              plain
              >选择产品</el-button
            >
          </div>
          <el-table
            :data="formData.groupRelationCommand"
            :max-height="maxHeight"
          >
            <el-table-column
              label="序号"
              type="index"
              show-overflow-tooltip
              width="50"
            />

            <el-table-column
              label="产品主图"
              prop="image"
              width="100"
              :show-overflow-tooltip="true"
            >
              <template slot-scope="{ row }">
                <el-image
                  class="product-img"
                  :src="row.image"
                  :preview-src-list="[row.image]"
                >
                </el-image>
              </template>
            </el-table-column>
            <el-table-column
              label="产品sku编码"
              prop="localSku"
              min-width="150"
              :show-overflow-tooltip="true"
            />
            <el-table-column
              label="产品名称"
              prop="localProductName"
              min-width="120"
              :show-overflow-tooltip="true"
            />

            <el-table-column
              fixed="right"
              label="操作"
              width="120px"
              class-name="small-padding fixed-width"
            >
              <template slot-scope="{ $index }">
                <el-button
                  size="mini"
                  type="text"
                  icon="el-icon-delete"
                  @click="formData.groupRelationCommand.splice($index, 1)"
                  >移除</el-button
                >
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>
    </el-form>
    <div slot="footer">
      <el-button type="default" size="mini" @click="close">取消</el-button>
      <el-button type="primary" size="mini" @click="save" :loading="saveLoading"
        >确认</el-button
      >
    </div>

    <!-- 弹窗 -->
    <selectProductsDialog
      :show.sync="selectProductShow"
      :products="formData.groupRelationCommand"
      @selectedProducts="selectedProducts"
    ></selectProductsDialog>
  </el-dialog>
</template>
<script>
import _ from "lodash";
import selectProductsDialog from "./selectProductsDialog.vue";
import {
  productLocalGroupSave,
  productLocalGroupDetail
} from "@/api/productLib/index";
export default {
  name: "EditDialog",
  components: { selectProductsDialog },
  props: {
    show: Boolean,
    type: {
      type: String,
      default: "add"
    },
    data: Object
  },
  data() {
    return {
      saveLoading: false,
      formData: {
        groupCode: "",
        groupName: "",
        groupRelationCommand: []
      },
      cloneFormData: {},
      rules: {
        groupCode: [
          { required: true, message: "产品组编码不能为空", trigger: "blur" },
          {
            max: 100,
            message: "产品组编码最大字符数100个字符",
            trigger: "blur"
          }
        ],
        groupName: [
          { required: true, message: "产品组名称不能为空", trigger: "blur" },
          {
            max: 100,
            message: "产品组名称最大字符数限制100个字符",
            trigger: "blur"
          }
        ]
      },
      selectProductShow: false,
      maxHeight: Math.max(window.innerHeight - 700, 400)
    };
  },
  watch: {
    show(val) {
      if (val) {
        if (this.type === "edit") {
          this.formData = { ...this.formData, ...this.data };
          this.productLocalGroupDetail(this.data.id);
        }
      } else {
        this.reset();
      }
    }
  },
  mounted() {
    this.cloneFormData = _.cloneDeep(this.formData);
  },
  methods: {
    productLocalGroupDetail(id) {
      productLocalGroupDetail(id).then(res => {
        this.formData.groupRelationCommand = res.data.groupRelationDTO;
      });
    },

    selectedProducts(products) {
      this.formData.groupRelationCommand = products;
    },

    reset() {
      this.$refs.form.resetFields();
      this.formData = _.cloneDeep(this.cloneFormData);
    },
    save() {
      this.$refs["form"].validate(valid => {
        if (!valid) {
          return;
        }
        if (!this.formData?.groupRelationCommand?.length) {
          this.$message.error("请选择捆绑产品");
          return;
        }
        // 发送请求
        const params = {
          ...this.formData,
          groupRelationCommand: this.formData.groupRelationCommand.map(v => {
            return {
              id: v.id,
              groupName: this.formData.groupName,
              groupId: this.formData.id,
              productId: v.id,
              productSku: v.localSku
            };
          })
        };
        this.saveLoading = true;
        productLocalGroupSave(params)
          .then(() => {
            this.$message.success("保存成功！");
            this.close();
            this.$emit("save");
          })
          .finally(() => {
            this.saveLoading = false;
          });
      });
    },
    close() {
      this.$emit("update:show", false);
    }
  }
};
</script>
<style lang="scss" scoped>
.section {
  margin-bottom: 40px;
  .section-title {
    font-size: 16px;
    line-height: 40px;
    font-weight: bold;
    display: flex;
    align-items: center;
    margin-bottom: 15px;
    &::before {
      content: "";
      display: block;
      width: 4px;
      height: 16px;
      background: #409eff;
      border-radius: 1px;
      margin-right: 10px;
      margin-top: -2px;
    }
  }
  .btns-bar {
    margin-bottom: 10px;
  }
}

.product-img {
  width: 70px;
  height: 70px;
}
</style>
