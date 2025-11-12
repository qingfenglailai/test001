<template>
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
        <el-table-column label="1688图" align="center" width="80">
            <template slot-scope="scope">
                <img v-if="scope.row.image1688" :src="scope.row.image1688" alt="" style="width: 40px; height: 40px;cursor: pointer;" />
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
        <el-table-column prop="isReturnGoods" label="是否返佣商品" align="center" width="100">
            <template slot-scope="scope">
                <span>{{ scope.row.isReturnGoods ? '是' : '否' }}</span>
            </template>
        </el-table-column>
        <el-table-column
            label="操作"
            align="center"
          >
            <template slot-scope="scope">
              <div style="display: flex; justify-content: center;gap: 2px;">
                <el-button   type="warning" round plain size="mini" style="width: 100px;" @click="defaultHandle(scope.row)" >
                  {{scope.row.isDefault ? '已默认' : '默认'}}
                </el-button>
                <el-button  type="primary" round plain size="mini" style="width: 100px;" @click="matchHandleZ(scope.row)">配对</el-button>
                <el-button  type="danger" round plain size="mini" style="width: 100px;" @click="deleteHandle(scope.row)">删除</el-button>
              </div>
             
            </template>
          </el-table-column>
    </el-table>
    <div slot="footer">
      <el-button type="default" size="mini" @click="handleClose">关闭</el-button>
    </div>
  </el-dialog>
</template>

<script>
// 接口
import {
  getMoreSourceApi,
  defaultLinkApi,
  removeMapLinkApi,
  matchApi
 } from "@/api/purchaseManage/1688proMap";
export default {
  name: "moreSourceDialog",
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

  },
  data() {
    return {
      loading: false,
      saveLoading: false,
      sureLoading: false,
      formData: {
        url1688: '',
      },
      moreSourceTableData: [
        {
          id: 1,
          url1688: "https://detail.1688.com/offer/1111111111.html",
          supplierName: "中山急速巨兴服饰有限公司",
          image1688: "https://cbu01.alicdn.com/img/ibank/O1CN01N3WrTH1gT5aVnuDnJ_!!3320294142-0-cib.jpg",
          productInfo1688: "单毛连裤袜秋冬款打底裤200g加绒保暖长腿显瘦防勾丝保暖长腿显瘦防勾丝",
          bindProductAttribute1688: '222',
          productAttribute1688: [
            {name:"白色单毛连裤袜秋冬款打底裤200g加绒保暖长腿-M", skuId1688:"111"}, 
            {name:"黑色-L", skuId1688:"222"}
          ],
          buyQtyLeast: 50,
          isReturnGoods: true,
          isDefault: false
        },
        {
          id: 2,
          url1688: "https://detail.1688.com/offer/2222222222.html",
          supplierName: "广州潮流服饰有限公司",
          image1688: "https://cbu01.alicdn.com/img/ibank/2023/111/1111/11111111111_1234567890.jpg",
          productInfo1688: "2023新款男士纯棉T恤 简约圆领短袖上衣 百搭基础款",
          bindProductAttribute1688: ["111"],
          productAttribute1688: [
            {name:"白色-M", skuId1688:"111"}, 
            {name:"黑色-L", skuId1688:"222"},
            {name:"蓝色-XL", skuId1688:"333"}
          ],
          buyQtyLeast: 30,
          isReturnGoods: false,
          isDefault: true
        },
      ],
      rules: {},
    };
  },
  watch: {
    show(val) {
      if (val) {
        console.log(this.proId,'获取id');
        this.getTableData();
      }
    }
  },
  methods: {
    getTableData() {
      // console.log('getTableData');
      if (!this.proId) {
        this.moreSourceTableData = [];
        return;
      };
      const params = {
        productId: this.proId,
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
      };
      getMoreSourceApi(params).then(res => {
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
      }
      defaultLinkApi(params).then(res => {
        this.$message.success('设置默认成功');
        this.getTableData();
      });
    },
    // 配对
    matchHandleZ(){},
    // 删除
    deleteHandle(row){
      const params = {
        productId: this.proId,
        url1688: row.url1688,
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