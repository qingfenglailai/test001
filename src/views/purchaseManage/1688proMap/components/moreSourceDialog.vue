<template>
  <div>
    <el-dialog
    :title="title"
    :visible="show"
    append-to-body
    :before-close="handleClose"
    :width="width"
  >
    <el-form
      ref="form"
      :model="formData"
      :rules="rules"
      :inline="true"
      class="formbox"
      v-loading="saveLoading"
    >
      <el-form-item label="">
        <el-input type="text" style="width: 400px;" clearable  size="small" v-model="formData.url1688" placeholder="请输入1688链接"></el-input>
      </el-form-item>
      <el-form-item label="">
        <el-button type="primary" size="mini" @click="handleAdd" :loading="sureLoading" :disabled="sureLoading">添加</el-button>
      </el-form-item>
    </el-form>
    <el-table
      ref="moreSourceTableRef"
      :data="moreSourceTableData"
      style="width: 100%"
      v-loading="loading"
      max-height="300px"
      class="tableClass">
      <el-table-column prop="url1688" label="1688链接" align="center" width="90">
            <template slot-scope="scope">
                <el-button type="text" size="small" @click="to1688Link(scope.row.url1688)">链接</el-button>
            </template>
        </el-table-column>
        <el-table-column prop="supplierName" label="供应商" align="center" width="120" show-overflow-tooltip />
        <!-- <el-table-column label="1688图" align="center" width="80">
            <template slot-scope="scope">
                <img v-if="scope.row.image1688" :src="scope.row.image1688" alt="" style="width: 40px; height: 40px;cursor: pointer;" />
            </template>
        </el-table-column> -->

        <el-table-column label="1688图" align="center" width="80">
            <template slot-scope="scope">
                <el-popover
                    placement="right"
                    trigger="hover"
                    popper-class="image-popover"
                    :offset="5"
                >
                    <div class="popover-image-container">
                        <img
                            v-if="scope.row.image1688"
                            :src="scope.row.image1688"
                            alt="放大预览"
                            referrerpolicy="no-referrer"
                            style="width: 130px; height: 130px; border-radius: 4px;"
                        />
                    </div>
                    <div slot="reference">
                        <el-image
                            v-if="scope.row.image1688"
                            :src="scope.row.image1688"
                            :preview-src-list="[scope.row.image1688]"
                            referrer-policy="no-referrer"
                            fit="cover"
                            alt=""
                            style="width: 40px; height: 40px; cursor: pointer;"
                        />
                    </div>
                </el-popover>
            </template>
        </el-table-column>



        <el-table-column prop="productInfo1688" label="1688商品信息" align="center" width="160">
            <template slot-scope="scope">
                <el-tooltip :content="scope.row.productInfo1688" placement="top">
                    <div class="truncate-text">{{ scope.row.productInfo1688 }}</div>
                </el-tooltip>
                <!-- <el-button style="display: block; float: right;" type="text" size="mini" @click="matchHandle(scope.row)">配对</el-button> -->
            </template>
        </el-table-column>
        <el-table-column prop="bindProductAttribute1688" label="1688属性" align="center" width="200" show-overflow-tooltip>
            <template slot-scope="scope">
              <el-tooltip
                  :content="getSelectedAttrLabel(scope.row)"
                  placement="top"
                  :disabled="!scope.row.bindProductAttribute1688 || !getSelectedAttrLabel(scope.row)"
                  >
                  <el-select
                      v-model="scope.row.bindProductAttribute1688"
                      clearable
                      size="mini"
                      placeholder="请选择属性"
                      style="width: 100%;"
                      @change="handleAttrChangeZ(scope.row)"
                      >
                      <el-option
                          v-for="attr in scope.row.productAttribute1688"
                          :key="attr.skuId1688"
                          :label="attr.name"
                          :value="attr.skuId1688"
                      ></el-option>
                  </el-select>
              </el-tooltip>


                <!-- 多属性按钮 -->
                <!-- <el-button
                    type="text"
                    size="mini"
                    @click="showMulAttrDialogZ(scope.row)"
                    style="display:inline;float: right;"
                    >
                    多属性
                </el-button> -->
            </template>
        </el-table-column>
        <el-table-column prop="buyQtyLeast" label="起批量" align="center" width="70">
            <template slot-scope="scope">
                <span>{{ scope.row.buyQtyLeast }}</span>
            </template>
        </el-table-column>
        <el-table-column prop="isCommissionRefunded" label="是否返佣商品" align="center" width="100">
            <template slot-scope="scope">
                <span>{{ scope.row.isCommissionRefunded ? '是' : '否' }}</span>
            </template>
        </el-table-column>
        <el-table-column
            label="操作"
            align="center"
          >
            <template slot-scope="scope">
              <div style="display: flex; justify-content: center;gap: 2px;">
                <el-button   type="warning" round plain size="mini" style="width: 100px;" v-hasPermi="['purchase:promap:defaultSet']" @click="defaultHandle(scope.row)" >
                  {{scope.row.isDefault ? '已默认' : '默认'}}
                </el-button>
                <el-button  type="primary" round plain size="mini" style="width: 100px;" v-hasPermi="['purchase:promap:match']" @click="matchHandleZ(scope.row)">配对</el-button>
                <el-button  type="danger" round plain size="mini" style="width: 100px;" v-hasPermi="['purchase:promap:moreSourceDelete']"  @click="deleteHandle(scope.row)">删除</el-button>
              </div>

            </template>
          </el-table-column>
    </el-table>
    <div slot="footer">
      <el-button type="default" size="mini" @click="handleClose">关闭</el-button>
    </div>
    </el-dialog>
    <!-- 配对 -->
    <Match1688Dialog
      :show.sync="match1688DialogData.show"
      @refresh-list="getTableData"
      :proId="match1688DialogData.productId"
      :url1688="match1688DialogData.url1688"
      :productSku="match1688DialogData.productSku"
    >
    </Match1688Dialog>
  </div>

</template>

<script>
// 接口
import {
  getMoreSourceApi,
  defaultLinkApi,
  removeMapLinkApi,
  matchApi,
  addUrl1688RelApi,
  bindproAttr1688Api,
 } from "@/api/purchaseManage/1688proMap";

//  组件
import Match1688Dialog  from "../components/match1688Dialog.vue";
export default {
  name: "moreSourceDialog",
  components: {
    Match1688Dialog,
  },
  props: {
    show: {
      type: Boolean,
      default: false
    },
    title: {
      type: String,
      default: "选择更多货源"
    },
    width: {
      type: String,
      default: "1040px"
    },
    // sureLoading: {
    //   type: Boolean,
    //   default: false
    // },
    proId: {
      type: [String, Number],
      default: null
    },
    productSku:{
      type: String,
      default: ''
    },
  },
  data() {
    return {
      loading: false,
      saveLoading: false,
      sureLoading: false,
      formData: {
        url1688: '',
      },
      moreSourceTableData: [],
      rules: {},
      match1688DialogData: {
        show: false,
        productId: '',
        url1688: '',
      }
    };
  },
  watch: {
    show(val) {
      if (val) {
        // console.log(this.proId,'获取id');
        this.getTableData();
      }
    }
  },
  methods: {
    getTableData() {
      if (!this.proId) {
        this.moreSourceTableData = [];
        // return;
      };
      const params = {
        productId: this.proId,
        productSku: this.productSku,
      }
      this.loading = true;
      getMoreSourceApi(params).then(res => {
        this.moreSourceTableData = res.data || [];
      })
      .catch(error => {
          console.error('获取更多货源失败:', error);
        })
        .finally(() => {
          this.loading = false;
        });
    },
    // 添加1688链接
    handleAdd() {
      if (!this.formData.url1688) {
        this.$message.warning('请输入1688链接');
        return;
      };
      const params = {
        url1688: this.formData.url1688,
        productId: this.proId,
        productSku: this.productSku,
      };
      addUrl1688RelApi(params).then(res => {
        this.$message.success('添加成功');
        this.getTableData();
      }).catch(error => {
      })
    },
    handleClose() {
      this.$emit("update:show", false);
      this.formData.url1688 = '';
    },
    // 设置默认
    defaultHandle(row){
      const params = {
        productId: this.proId,
        url1688: row.url1688,
        productSku: this.productSku,
      }
      defaultLinkApi(params).then(res => {
        this.$message.success('设置默认成功');
        this.getTableData();
      });
    },
    // 配对
    matchHandleZ(data){
      this.match1688DialogData.show = true;
      this.match1688DialogData.productId = this.proId;
      this.match1688DialogData.url1688 = data.url1688;
      this.match1688DialogData.productSku = this.productSku;
    },
    // 删除
    deleteHandle(row){
      const params = {
        productId: this.proId,
        url1688: row.url1688,
        productSku: this.productSku,
      }
      this.$confirm('确定删除该1688链接吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        removeMapLinkApi(params).then(res => {
          this.$message.success('删除成功');
          this.getTableData();
        });
      }).catch(() => {

      });

    },
    // 查看1688链接
    to1688Link(url){
      url && window.open(url, '_blank');
    },
    // 多属性
    // showMulAttrDialogZ(data){

    // },
    // 多選1688屬性绑定
    handleAttrChangeZ(data){
      const params ={
          bindProductAttribute1688: data.bindProductAttribute1688,
          productId: this.proId,
          url1688: data.url1688,
          productSku: this.productSku
        };
        bindproAttr1688Api(params).then(res=>{
          this.$message.success('1688属性更新成功');
          this.getTableData();
        });
    },
    // 1688绑定属性过长，获取当前选中项的完整标签文本
    getSelectedAttrLabel(row) {
      if (!row.bindProductAttribute1688 || !row.productAttribute1688) return '';
      const selectedAttr = row.productAttribute1688.find(
        attr => attr.skuId1688 === row.bindProductAttribute1688
      );
      return selectedAttr ? selectedAttr.name : '';
    },
  }
};
</script>

<style scoped lang="scss">
.formbox {
  width: 90%;
}
.tableClass{
    .truncate-text {
        max-height: 48px;
        line-height: 16px;
        overflow: hidden;
        text-overflow: ellipsis;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
    }
    ::v-deep(.el-table__fixed-right) {
        background-color: #fff !important;
    }

    // 修改默认的操作按钮样式
    ::v-deep.el-button--mini, .el-button--mini.is-round{
      padding: 4px 10px;
      font-size: 10px!important;
      margin-left: 6px;
    }

}

</style>
