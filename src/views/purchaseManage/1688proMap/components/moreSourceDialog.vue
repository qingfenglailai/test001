<template>
  <div>
    <el-dialog
    :visible="show"
    append-to-body
    :before-close="handleClose"
    :width="width"
    class="moresoource-product-dialog position-relative"
  >
      <div class="dilog-close-box" @click="handleClose"><i class="el-icon-close"></i></div>
      <div class="dlogbody-1">{{ title }}</div>
      <el-form
        ref="form"
        :model="formData"
        :rules="rules"
        :inline="true"
        class="formbox"
        v-loading="saveLoading"
      >
        <el-form-item label="">
          <el-input type="text" style="width: 400px;" clearable class="append-btn" size="small" v-model="formData.url1688" placeholder="请输入1688链接">
            <!-- <template slot="append" >
              <el-button type="primary" size="mini"
                        @click="handleAdd"
                        v-hasPermi="['purchase:promap:addMoreLink']"
                        :loading="sureLoading" :disabled="sureLoading">添加</el-button>
            </template> -->
          </el-input>
          <el-button type="primary" style="margin-left: 10px;" size="mini" @click="handleAdd" v-hasPermi="['purchase:promap:addMoreLink']" :loading="sureLoading" :disabled="sureLoading">添加</el-button>
          <el-button type="primary" size="mini" @click="handleMulAttr" v-hasPermi="['purchase:promap:moreMulAttr']" :loading="mulAttrLoading" :disabled="mulAttrLoading">多属性</el-button>
        </el-form-item>
      </el-form>
      <el-table
        ref="moreSourceTableRef"
        :data="moreSourceTableData"
        style="width: 100%"
        v-loading="loading"
        height="500"
        border
        :header-cell-style="setTableHeadStyle"
        class="tableClass">
        <el-table-column prop="url1688" label="采购链接" align="center" width="90">
              <template slot-scope="scope">
                  <span v-if="scope.row.isMulti">多属性</span>
                  <el-button v-else type="text" size="small" @click="to1688Link(scope.row.url1688)">
                    {{ scope.row.is1688Url ? '1688链接' : '非1688链接' }}
                  </el-button>
              </template>
          </el-table-column>
          <el-table-column prop="supplierName" label="供应商" align="center" width="120" show-overflow-tooltip >
            <template slot-scope="scope">
              <span v-if="scope.row.isMulti">已配置多属性</span>
              <span v-else>{{ scope.row.supplierName }} </span>
            </template>
        </el-table-column>
          <el-table-column label="1688图" align="center" width="80">
              <template slot-scope="scope">
                <span v-if="scope.row.isMulti">--</span>
                <div v-else>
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
                  <div v-if="scope.row.isOnePsale" class="divisonepsals">一件代发</div>
                </div>
                  
              </template>
          </el-table-column>

          <el-table-column prop="productInfo1688" label="1688商品信息" align="center" width="160">
              <template slot-scope="scope">
                  <span v-if="scope.row.isMulti">已配置多属性</span>
                  <div v-else>
                    <el-tooltip :content="scope.row.productInfo1688" placement="top">
                      <div class="truncate-text">{{ scope.row.productInfo1688 }}</div>
                    </el-tooltip>
                  </div>
                  
                  <!-- <el-button style="display: block; float: right;" type="text" size="mini" @click="matchHandle(scope.row)">配对</el-button> -->
              </template>
          </el-table-column>
          <el-table-column prop="bindProductAttribute1688" label="1688属性" align="center" width="200" show-overflow-tooltip>
              <template slot-scope="scope">
                <span v-if="scope.row.isMulti">已配置多属性</span>
                <div v-else>
                  <el-tooltip
                    :content="getSelectedAttrLabel(scope.row)"
                    placement="top"
                    :disabled="!scope.row.bindProductAttribute1688 || !getSelectedAttrLabel(scope.row)"
                    >
                    <el-select
                        v-model="scope.row.bindProductAttribute1688"
                        :disabled="!scope.row.is1688Url"
                        clearable
                        size="mini"
                        placeholder="请选择属性"
                        style="width: 100%;"
                        @change="handleAttrChangeZ(scope.row)"
                        @click.native="handleAttrCellClickZ(scope.row)"
                        >
                        <el-option
                            v-for="attr in scope.row.productAttribute1688"
                            :key="attr.skuId1688"
                            :label="attr.name"
                            :value="attr.skuId1688"
                        ></el-option>
                    </el-select>
                  </el-tooltip>
                </div>
            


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
                  <span v-if="scope.row.isMulti">--</span>
                  <span v-else>{{ scope.row.buyQtyLeast }}</span>
              </template>
          </el-table-column>
          <el-table-column prop="isCommissionRefunded" label="是否返佣商品" align="center" width="100">
              <template slot-scope="scope">
                  <span v-if="scope.row.isMulti">--</span>
                  <span v-else>{{ scope.row.isCommissionRefunded ? '是' : '否' }}</span>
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
                  <el-button v-show="scope.row.isMulti" type="primary" round plain size="mini" style="width: 100px;" v-hasPermi="['purchase:promap:moreMulAttr']"  @click="handleViewMulAttr(scope.row)">多属性</el-button>
                  <el-button v-show="scope.row.is1688Url && !scope.row.isMulti"  type="primary" round plain size="mini" style="width: 100px;" v-hasPermi="['purchase:promap:match']" @click="matchHandleZ(scope.row)">配对</el-button>
                  <el-button type="danger" round plain size="mini" style="width: 100px;" v-hasPermi="['purchase:promap:moreSourceDelete']"  @click="deleteHandle(scope.row)">删除</el-button>
                  
                </div>

              </template>
            </el-table-column>
      </el-table>
      <div slot="footer">
        <el-button type="default" size="mini" class="cencelbox-btn" @click="handleClose">关闭</el-button>
      </div>
      </el-dialog>
      <!-- 配对 -->
      <Match1688Dialog
        :show.sync="match1688DialogData.show"
        @refresh-list="handleMatchRefresh"
        @refreshBy1688="handleMatchRefreshBy1688"
        :proId="match1688DialogData.productId"
        :url1688="match1688DialogData.url1688"
        :productSku="match1688DialogData.productSku"
        :preloadData="match1688DialogData.preloadData"
      >
      </Match1688Dialog>

      <!-- 多属性配置弹窗 -->
      <MulAttributeConfig
        :show.sync="mulAttrDialogData.show"
        :productId="mulAttrDialogData.productId"
        :productSku="mulAttrDialogData.productSku"
        :relId="mulAttrDialogData.relId"
        @refresh="handleMatchRefresh"
      />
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
  getProInfoApi,
 } from "@/api/purchaseManage/1688proMap";

//  组件
import Match1688Dialog  from "../components/match1688Dialog.vue";
import MulAttributeConfig from "./mulAttributeConfig.vue";

export default {
  name: "moreSourceDialog",
  components: {
    Match1688Dialog,
    MulAttributeConfig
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
      default: "60%"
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
      mulAttrLoading: false, // 多属性loading
      formData: {
        url1688: '',
      },
      moreSourceTableData: [],
      rules: {},
      match1688DialogData: {
        show: false,
        productId: '',
        url1688: '',
        preloadData: null,
        rowData: null
      },
      vertifyZLoading: false,
      mulAttrDialogData: {
        show: false,
        productId: "",
        productSku: "",
        relId: "",
      }, // 多属性弹窗
    };
  },
  watch: {
    show(val) {
      if (val) {
        this.getTableData();
      }
    }
  },
  methods: {
    /**
     * type: 调用查询类型, 特定情况下需要传值父组件
     * **/
    getTableData(type, isDefault,silent = false) {
      if (!this.proId) {
        this.moreSourceTableData = [];
        // return;
      };
      const params = {
        productId: this.proId,
        productSku: this.productSku,
      }
      if (!silent) this.loading = true;
      getMoreSourceApi(params).then(res => {
        if (res.data.length > 0) {
          const sourceData = res.data;
          sourceData.forEach(item => {
            if(item.productAttribute1688 && item.productAttribute1688.length > 0) {
              item.productAttribute1688.forEach(attrInfo => {
                attrInfo.productInfo1688 = item.productInfo1688 || '';
                attrInfo.url1688 = item.url1688 || '';
              })
            }
          })
        }
        this.moreSourceTableData = res.data || [];
        // 删除完成且当前数组为0 或者是 默认链接进行的删除 调用
        if((type === 'byDelete' && res.data.length === 0) || isDefault){
          this.$emit("modeOfOperation",{
            type: 'setTheDefault',
            data: null
          });
        }
      })
      .catch(error => {
          console.error('获取更多货源失败:', error);
        })
        .finally(() => {
          if(!silent)  this.loading = false;
        });
    },
    // 添加1688链接
    handleAdd() {
      if (!this.formData.url1688) {
        this.$message.warning('请输入1688链接');
        return;
      };
      if (this.sureLoading) return;

      const url = this.formData.url1688.trim();
      // 标准化 URL 用于比较（去掉 query、fragment、末尾斜杠）
      const normalizeUrl = (u) => {
        if (!u || typeof u !== 'string') return '';
        let s = u.trim().split('?')[0].split('#')[0].replace(/\/+$/, '');
        return s;
      };
      const urlNorm = normalizeUrl(url);
      const isDuplicate = this.moreSourceTableData.some(
        row => row.url1688 && normalizeUrl(row.url1688) === urlNorm
      );
      if (isDuplicate) {
        this.$message.warning('重复添加');
        return;
      };
      const params = {
        url1688: this.formData.url1688,
        productId: this.proId,
        productSku: this.productSku,
      };
      this.sureLoading = true;
      addUrl1688RelApi(params).then(res => {
        if(res.msg === '请求成功'){
          this.$message.success('添加成功');
        }
        if(!res.data &&  res.msg === '该商品不支持在跨境渠道售卖'){
          this.$message.error(res.msg);
        };
        this.getTableData(null, null, true);
        this.$emit("refresh-list");
        this.$emit("modeOfOperation",{
          type: 'setTheDefault',
          data: params
        });
      }).catch(error => {
      }).finally(() => {
        this.sureLoading = false;
      });
    },
    handleClose() {
      this.$emit("update:show", false);
      this.$emit("modelClose", false);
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
        // this.moreSourceTableData.forEach(r => {
        //   r.isDefault = (r.url1688 === row.url1688);
        // });
        // // 2. 把默认行移到列表第一条
        // const idx = this.moreSourceTableData.findIndex(r => r.url1688 === row.url1688);
        // if (idx > 0) {
        //   const [defaultRow] = this.moreSourceTableData.splice(idx, 1);
        //   this.moreSourceTableData.unshift(defaultRow);
        // }
        this.getTableData(null, null, true);
        this.$emit("refresh-list");
        this.$emit("modeOfOperation",{
          type: 'setTheDefault',
          data: params
        });
      });
    },
    // 配对
    matchHandleZ(data){
      // this.match1688DialogData.show = true;
      // this.match1688DialogData.productId = this.proId;
      // this.match1688DialogData.url1688 = data.url1688;
      // this.match1688DialogData.productSku = this.productSku;

      // 显示加载状态hhh
      const loading = this.$loading({
        lock: true,
        text: '',
        spinner: 'el-icon-loading',
        background: 'rgba(225, 225, 225, 0.1)'
      });
      const params = {
        productId: this.proId,
        url1688: data.url1688,
        productSku: this.productSku,
      };
      getProInfoApi(params).then(res => {
        if (res.data === null) {
          const msg = res.msg || '';
          this.$message.error(msg);
          return;
        };
        if (!res.data || (typeof res.data === 'object' && Object.keys(res.data).length === 0)) {
          return;
        };
        this.match1688DialogData.show = true;
        this.match1688DialogData.productId = this.proId;
        this.match1688DialogData.url1688 = data.url1688;
        this.match1688DialogData.productSku = this.productSku;
        this.match1688DialogData.preloadData = res.data;
        this.match1688DialogData.rowData = data;
      }).catch(error => {
        this.$message.error(errorMsg);
      })
      .finally(() => {
        loading.close();
      });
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
          this.getTableData('byDelete', row.isDefault,true);
          this.$message.success('删除成功');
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
          // this.getTableData();
          this.$emit("refresh-list");
          if(data.isDefault){
            // setAttrSkuByPd
            console.log(data,'来自默认链接');
            this.$emit("modeOfOperation",{
              type: 'setTheDefault',
              data: data.productAttribute1688.find(item=>item.skuId1688 === data.bindProductAttribute1688)
            });

            // this.$emit("modeOfOperation",{
            //   type: 'setAttrSku',
            //   data: data.productAttribute1688.find(item=>item.skuId1688 === data.bindProductAttribute1688)
            // });
          }else{
            console.log(data,'来自非默认链接');
            // this.$emit("modeOfOperation",{
            //   type: 'setAttrSku',
            //   data: data.productAttribute1688.find(item=>item.skuId1688 === data.bindProductAttribute1688)
            // });
          }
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

    // 设置表头颜色
    setTableHeadStyle({row, rowIndex}){
      return {
        background: '#E2F1FF'
      }
    },

    // 更多货源的配对成功后的处理
    handleMatchRefresh() {
      this.getTableData();
      this.$emit("refresh-list");
    },
    /**
     * 更多货源配对成功回调 1688专用
     * **/
    handleMatchRefreshBy1688(modObj){
      // 只有默认的链接修改属性才能触发替换
      if(this.match1688DialogData.rowData && this.match1688DialogData.rowData.isDefault){
        if(!modObj || modObj.length === 0)return;
        this.$emit("modeOfOperation",{
          type: 'setAttrSkuByPd',
          data: modObj
        });
      }
    },
    // 1688属性验证商品是否支持海外售卖
    handleAttrCellClickZ(row){
      if (!row.productAttribute1688 || row.productAttribute1688.length === 0) {
        this.vertifyZLoading = true;
        const params = {
          url1688: row.url1688,
          productId: this.proId,
          productSku: this.productSku
        };
        addUrl1688RelApi(params)
        .then(res => {
            if(!res.data && res.msg === '该商品不支持在跨境渠道售卖'){
              this.$message.error(res.msg);
            }
            this.$emit("modeOfOperation",{
              type: 'setTheDefault',
              data: params
            });
          })
          .catch(error => {
            console.error('验证失败:', error);
          })
          .finally(() => {
            this.vertifyZLoading = false;
          });
        }

    },

    // 多属性总按钮
    handleMulAttr(){
      this.mulAttrDialogData.productId = this.proId;
      this.mulAttrDialogData.productSku = this.productSku;
      this.mulAttrDialogData.show = true;
      this.mulAttrDialogData.relId = "";
    },

    // 查看编辑
    handleViewMulAttr(row) {
      this.mulAttrDialogData.productId = this.proId;
      this.mulAttrDialogData.productSku = this.productSku;
      this.mulAttrDialogData.relId = row.relId;
      this.mulAttrDialogData.show = true;
    },

  }
};
</script>

<style scoped lang="scss">
.moresoource-product-dialog {
  ::v-deep .el-dialog {
    border-radius: 30px;
    background: #FFFFFF;
    .el-dialog__header {
      padding: 20px 20px 10px;
      border-bottom: 1px solid #f0f0f0;
      display: none;
      .el-dialog__title {
        font-size: 16px;
        font-weight: 500;
        color: #303133;
      }

      .el-dialog__close {
        font-size: 18px;
        color: #909399;

        &:hover {
          color: #409eff;
        }
      }
    }

    .el-dialog__body {
      padding: 43px 35px 10px;
      .dlogbody-1{
        color: #333;
        font-size: 16px;
        font-style: normal;
        font-weight: 500;
        margin-bottom: 9px;
      }
      .append-btn{
        .el-input-group__append{
          background-color: #1890FF !important;
          color: #FFFFFF !important;
        }

      }
    }

    .el-dialog__footer {
      padding: 10px 20px 20px;
      text-align: right;
      border-top: 1px solid #f0f0f0;
      .cencelbox-btn{
        border-radius: 40px;
        box-sizing: border-box;
        padding: 10px 22px;
      }
    }
  }
}
.formbox {
  width: 90%;
}
.tableClass{
  border: 1px solid #DBDBDB;
  border-radius: 10px;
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
.divisonepsals{
  width: 100%;
  text-align: center;
  font-size: 12px;
  padding: 0;
  margin: 0;
  color: #E6A23C
}
</style>
