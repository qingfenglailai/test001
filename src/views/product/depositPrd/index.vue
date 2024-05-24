<template>
  <div class="app-container">
    <el-form
      :model="queryParams"
      ref="queryForm"
      :inline="true"
      v-show="showSearch"
      label-width="68px"
    >
      <el-form-item label="商品名称" prop="name">
        <el-input
          v-model="queryParams.name"
          placeholder="请输入商品名称"
          clearable
          size="small"
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="商户" prop="merchantName">
        <el-input
          v-model="queryParams.merchantName"
          placeholder="请选择商户"
          clearable
          size="small"
          @focus="clkShowM('search')"
          @clear="clearMerchant"
        />
      </el-form-item>
      <el-form-item label="上架" prop="isShow">
        <el-select v-model="queryParams.isShow" placeholder="" clearable>
          <el-option label="未上架" value="0"></el-option>
          <el-option label="已上架" value="1"></el-option>
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button
          type="primary"
          icon="el-icon-search"
          size="mini"
          @click="handleQuery"
          >搜索</el-button
        >
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery"
          >重置</el-button
        >
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="el-icon-plus"
          size="mini"
          @click="handleAdd"
          v-hasPermi="['system:tpl:add']"
          >新增寄存商品</el-button
        >
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="el-icon-plus"
          size="mini"
          @click="handleAddTemplate"
          v-hasPermi="['system:tpl:add']"
          >选择产品商品</el-button
        >
      </el-col>
      <!-- <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="el-icon-plus"
          size="mini"
          @click="handleAdd1688"
          v-hasPermi="['system:tpl:add']"
          >速卖通商品解析</el-button
        >
      </el-col> -->
      <right-toolbar
        :showSearch.sync="showSearch"
        @queryTable="getList"
      ></right-toolbar>
    </el-row>

    <el-table
      v-loading="loading"
      :data="productList"
      @selection-change="handleSelectionChange"
    >
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="首图" align="center" prop="image">
        <template slot-scope="scope">
          <el-image
            :src="scope.row.image"
            :style="`width:120px;height:120px;`"
          ></el-image>
        </template>
      </el-table-column>
      <el-table-column label="商品名称" align="center" prop="name" />
      <el-table-column label="商户id" align="center" prop="merchantId" />
      <el-table-column label="sku" align="center" prop="sku" />
      <el-table-column label="是否上架" align="center" prop="isShow">
        <template slot-scope="scope">
          <span>{{ scope.row.isShow == 0 ? "未上架" : "已上架" }}</span>
        </template>
      </el-table-column>
      <el-table-column label="来源" align="center" prop="addMethod">
        <template slot-scope="scope">
          <span>{{
            scope.row.addMethod == 0 ? "平台录入" : "速卖通抓取"
          }}</span>
        </template>
      </el-table-column>
      <!-- <el-table-column label="供应商" align="center" prop="remark" /> -->
      <el-table-column
        label="创建时间"
        align="center"
        prop="gmtCreate"
        width="180"
      >
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.gmtCreate, "{y}-{m}-{d}") }}</span>
        </template>
      </el-table-column>
      <el-table-column
        label="操作"
        align="center"
        class-name="small-padding fixed-width"
      >
        <template slot-scope="scope">
          <el-link
            type="success"
            v-show="scope.row.sourceUrl != ''"
            :href="scope.row.sourceUrl"
            target="_blank"
            >原链</el-link
          >
          <el-button
            v-show="scope.row.isShow"
            size="mini"
            type="text"
            icon="el-icon-detail"
            @click="handleUpdate(scope.row)"
            v-hasPermi="['system:tpl:edit']"
            >查看</el-button
          >
          <el-button
            v-show="!scope.row.isShow"
            size="mini"
            type="text"
            icon="el-icon-edit"
            @click="handleUpdate(scope.row)"
            v-hasPermi="['system:tpl:edit']"
            >修改</el-button
          >
          <el-button
            v-show="!scope.row.isShow"
            size="mini"
            type="text"
            icon="el-icon-edit"
            @click="handleShow(scope.row, true)"
            v-hasPermi="['system:tpl:edit']"
            >上架</el-button
          >

          <el-button
            v-show="scope.row.isShow"
            size="mini"
            type="text"
            icon="el-icon-edit"
            @click="handleShow(scope.row, false)"
            v-hasPermi="['system:tpl:edit']"
            >下架</el-button
          >
        </template>
      </el-table-column>
    </el-table>

    <pagination
      v-show="total > 0"
      :total="total"
      :page.sync="queryParams.current"
      :limit.sync="queryParams.pageSize"
      @pagination="getList"
    />

    <merchant-dialog
      :merchantDialogVisible="isShowM"
      v-on:listenMerchantDialog="receiveFromMerchantDialog"
      @closeDialog="closeMerchant"
    />

    <!-- 添加或修改运费商品对话框 -->
    <el-dialog :title="title" :visible.sync="open" width="90%" append-to-body>
      <el-form ref="form" :model="form" :rules="rules" label-width="80px">
        <el-row>
          <el-col :span="12">
            <el-form-item label="商户" prop="merchantId">
              <el-input
                v-model="form.merchantId"
                placeholder="请选择商户"
                size="small"
                @focus="clkShowM('add')"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-divider></el-divider>
        <el-row>
          <el-col :span="12">
            <el-form-item label="分类" prop="cateId">
              <treeselect
                v-model="form.cateId"
                :options="cateOptions"
                :normalizer="normalizer"
                placeholder="选择商品分类"
                width="120"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="商品SKU" prop="sku">
              <el-input v-model="form.sku" placeholder="请输入商品SKU" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="商品名称" prop="name">
              <el-input v-model="form.name" placeholder="请输入商品名称" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="运费模板" prop="shipId">
              <el-select
                v-model="form.shipId"
                filterable
                clearable
                placeholder="请选择运费模板"
              >
                <el-option
                  v-for="item in shipList"
                  :key="item.id"
                  :label="item.name"
                  :value="item.id"
                >
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="24">
            <el-form-item label="商品描述">
              <editor v-model="form.remark" :min-height="192" :height="350" />
            </el-form-item>
            <!-- <el-form-item label="商品描述" prop="remark">
              <el-input
                v-model="form.remark"
                type="textarea"
                placeholder="请输入内容"
              />
            </el-form-item> -->
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="24">
            <el-form-item label="主图" prop="image">
              <el-upload
                :action="upload.postImgUrl"
                :headers="upload.headers"
                list-type="picture-card"
                :show-file-list="false"
                :on-success="imgMainSuccess"
              >
                <img
                  v-if="dialogVisible"
                  :src="form.image"
                  class="avatar"
                  width="160"
                  height="160"
                />
                <i v-else class="el-icon-plus avatar-uploader-icon"></i>
              </el-upload>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="24">
            <el-form-item label="轮播图" prop="slideImageList">
              <el-upload
                :action="upload.postImgUrl"
                :headers="upload.headers"
                list-type="picture-card"
                :file-list="form.slideImageList"
                :on-success="imgSlideSuccess"
                :show-file-list="true"
                :limit="5"
                :on-remove="handleRemove"
                accept=".jpg,.jpeg,.png,gif,JPG,JPEG,PNG,GIF"
              >
                <!-- <div v-if="form.slideImageList.length>0">
                  <img v-for="(item, index) in form.slideImageList" :key="index" :src="item" class="avatar"/>
                </div> -->
                <i class="el-icon-plus avatar-uploader-icon"></i>
              </el-upload>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="重量(kg)" prop="weight">
              <el-input v-model="form.weight" placeholder="请输入商品重量" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="尺寸(体积)" prop="size">
              <el-input v-model="form.size" placeholder="请输入商品尺寸" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="价格" prop="price">
              <el-input v-model="form.price" placeholder="请输入商品价格" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="" prop="isTax">
              <el-checkbox v-model="form.isTax">是否收税</el-checkbox>
            </el-form-item>
          </el-col>
        </el-row>
        <!-- <el-row>
          <el-col :span="24">
            <el-form-item label="" prop="isPriceMulti">
              <el-checkbox v-model="form.isPriceMulti" @change="changePrice"
                >启用多价格</el-checkbox
              >
            </el-form-item>
          </el-col>
        </el-row> -->
        <el-row>
          <!-- 多价格begin -->
          <el-col :span="24">
            <el-table
              :data="mulPrice"
              :row-class-name="tableRowClassName"
              v-show="mulPriceVisible"
            >
              <el-table-column
                label="折扣(小数形式)"
                align="center"
                prop="index"
                width="150"
              >
                <template slot-scope="scope">
                  <el-input
                    :inline="true"
                    v-model="scope.row.discount"
                    placeholder="例如:0.85"
                  />
                </template>
              </el-table-column>
              <el-table-column label="商户" align="center" prop="index">
                <template slot-scope="scope">
                  <el-select
                    v-model="scope.row.merchants"
                    filterable
                    multiple
                    remote
                    reserve-keyword
                    :remote-method="
                      query => {
                        remoteMethod(query, scope.row.index);
                      }
                    "
                    placeholder="请输入邮箱检索商户"
                  >
                    <el-option
                      v-for="item in scope.row.options"
                      :key="item.id"
                      :label="item.email"
                      :value="item.id + '####' + item.email"
                    >
                    </el-option>
                  </el-select>
                </template>
              </el-table-column>
              <el-table-column
                label="操作"
                align="center"
                prop="index"
                width="220"
              >
                <template slot-scope="scope">
                  <el-col :span="1.5">
                    <el-button
                      type="primary"
                      icon="el-icon-plus"
                      size="mini"
                      @click="handleAddMulPrice(scope.row.index)"
                      >添加</el-button
                    >
                    <el-button
                      v-show="scope.row.index > 0"
                      type="danger"
                      icon="el-icon-delete"
                      size="mini"
                      @click="handleDelMulPrice"
                      >删除</el-button
                    >
                  </el-col>
                </template>
              </el-table-column>
            </el-table>
          </el-col>
          <!-- 多价格end -->
        </el-row>

        <div style="margin-top:30px;">
          <el-row>
            <el-col :span="12">
              <el-form-item label="商品规格" prop="">
                <el-select
                  v-model="selRuleIds"
                  filterable
                  clearable
                  placeholder="请选择商品规格"
                  style="margin-right:20px;"
                >
                  <el-option
                    v-for="item in selrules"
                    :key="item.id"
                    :label="item.name"
                    :value="item.id"
                  >
                  </el-option>
                </el-select>
                <el-button
                  type="primary"
                  icon="el-icon-plus"
                  @click="handleAddRule"
                  >选择</el-button
                >
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-button icon="el-icon-plus" @click="handleAddDetail"
                >添加自定义规格</el-button
              >
            </el-col>
          </el-row>
        </div>
        <div v-for="(item, index) in proRules" :key="index">
          <el-divider content-position="left">{{ item.name }}</el-divider>
          <div>
            <el-tag
              :key="tag"
              v-for="tag in item.dynamicTags"
              closable
              :disable-transitions="false"
              @close="handleClose(index, tag)"
            >
              {{ tag }}
            </el-tag>
            <el-input
              class="input-new-tag"
              v-if="item.inputVisible"
              v-model="item.inputValue"
              ref="saveTagInput_{{index}}"
              size="small"
              @keyup.enter.native="handleInputConfirm(item, index)"
              @blur="handleInputConfirm(item, index)"
            >
            </el-input>
            <el-button
              v-else
              class="button-new-tag"
              size="small"
              @click="showInput(item, index)"
              >+ New Tag</el-button
            >
            <el-button
              style="float: right"
              type="danger"
              icon="el-icon-delete"
              size="mini"
              @click="handleDelDetail(index)"
              >删除规格</el-button
            >
          </div>
        </div>
        <el-divider content-position="left">规格明细</el-divider>
        <div>
          <el-table :data="skus" :row-class-name="tableRowClassName">
            <el-table-column
              label="SKU"
              align="center"
              prop="index"
              width="250"
            >
              <template slot-scope="scope">
                <el-input
                  :inline="true"
                  v-model="scope.row.sku"
                  placeholder=""
                />
              </template>
            </el-table-column>
            <el-table-column
              label="价格"
              align="center"
              prop="index"
              width="150"
            >
              <template slot-scope="scope">
                <el-input
                  type="number"
                  :min="0"
                  v-model="scope.row.price"
                  placeholder=""
                />
              </template>
            </el-table-column>
            <el-table-column
              label="重量(kg)"
              align="center"
              prop="index"
              width="150"
            >
              <template slot-scope="scope">
                <el-input
                  type="number"
                  :min="1"
                  v-model="scope.row.weight"
                  placeholder=""
                />
              </template>
            </el-table-column>
            <el-table-column
              label="尺寸"
              align="center"
              prop="index"
              width="150"
            >
              <template slot-scope="scope">
                <el-input
                  type="number"
                  :min="1"
                  v-model="scope.row.size"
                  placeholder=""
                />
              </template>
            </el-table-column>
          </el-table>
        </div>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button v-show="!form.isShow" type="primary" @click="submitForm"
          >确 定</el-button
        >
        <el-button @click="cancel">取 消</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { errorFieldFind } from "@/utils/errorFieldFind";
import Editor from "@/components/Editor";
import { listTpl, allTpl } from "@/api/product/shiptpl";
import {
  listProduct,
  getProduct,
  addProduct,
  updateProduct,
  showProduct,
  getAli,
  getDesc
} from "@/api/product/cusproduct";
import { listMerchant } from "@/api/business/merchant";
import { listCate } from "@/api/system/cate";
import { allRule } from "@/api/product/rule";
import { getToken } from "@/utils/auth";

import MerchantDialog from "@/views/business/order/MerchantDialog";
import Treeselect from "@riophae/vue-treeselect";
import "@riophae/vue-treeselect/dist/vue-treeselect.css";

export default {
  name: "Product",
  components: { Editor, Treeselect, MerchantDialog },
  computed: {
    skus() {
      var list = [];
      var len = this.proRules.length;
      if (len > 0) {
        list = this.proRules[0].dynamicTags;
      }
      if (len >= 1) {
        for (let i = 1; i < len; i++) {
          list = this.multiArr(list, this.proRules[i].dynamicTags);
        }
      }
      var rest = [];
      list.forEach(m => {
        var sku = this.filterSku(m);
        if (sku != null) {
          rest.push({
            sku: m,
            price: sku.price,
            weight: sku.weight,
            size: sku.size
          });
        } else {
          rest.push({
            sku: m,
            price: 0,
            weight: 0,
            size: 0
          });
        }
      });
      return rest;
    }
  },
  data() {
    return {
      upload: {
        headers: {
          Token: getToken()
        },
        postImgUrl: process.env.VUE_APP_BASE_API + "/system/images/saveImg"
      },
      mulPrice: [],
      mulPriceVisible: false,
      dialogVisible: false,
      // 遮罩层
      loading: true,
      // 选中数组
      ids: [],
      //国家列表
      shipList: [],
      // 商品分类树选项
      cateOptions: [],
      // 非单个禁用
      single: true,
      // 非多个禁用
      multiple: true,
      // 显示搜索条件
      showSearch: true,
      // 总条数
      total: 0,
      // 运费商品表格数据
      productList: [],
      proRules: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      // 查询参数
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        name: null,
        merchantId: "",
        merchantName: ""
      },
      // 表单参数
      form: {},
      // 表单校验
      rules: {
        merchantId: [
          { required: true, message: "商户id不能为空", trigger: "change" }
        ],
        name: [
          { required: true, message: "商品名称不能为空", trigger: "blur" }
        ],
        sku: [{ required: true, message: "sku不能为空", trigger: "blur" }],
        cateId: [
          { required: true, message: "商品分类不能为空", trigger: "blur" }
        ],
        shipId: [
          { required: true, message: "运费模板不能为空", trigger: "blur" }
        ],
        price: [{ required: true, message: "价格不能为空", trigger: "blur" }]
      },
      submitMsg: "",
      //最新的skus
      lastSkus: [],
      selrules: [],
      selRuleIds: "",
      updateMerchants: {},
      //1688form
      aliForm: {},
      openAli: false,
      aliSkuList: [],
      aliRules: {
        url: [{ required: true, message: "1688url不能为空", trigger: "blur" }]
      },
      isAli: false,
      offerId: "",
      winportUrl: "",
      isShowM: false, // 商户弹窗显示
      isShowMName: ""
    };
  },
  created() {
    this.getList();
    window["$Update1688Data"] = data => {
      return this.update1688Data(data);
    };
  },
  methods: {
    update1688Data(dt) {
      console.log("1688-enter");
      var f = { sku: dt.sku, name: dt.name, remark: dt.html };
      this.form = f;
      return true;
    },
    filterSku(m) {
      if (this.isAli) {
        // m = m.replace('_', '&gt;')
      }
      for (let i = 0; i < this.lastSkus.length; i++) {
        const el = this.lastSkus[i];
        if (el.sku == m) {
          return el;
        }
      }
      return null;
    },
    //启用多价格
    changePrice(val) {
      if (val) {
        if (this.mulPrice.length == 0) {
          this.mulPrice.push({
            discount: "",
            merchants: [],
            options: []
          });
        }
      }
      this.mulPriceVisible = val;
    },
    remoteMethod(query, index) {
      listMerchant({ size: 500, current: 1, active: 1, email: query }).then(
        resp => {
          if (resp.code == 200) {
            this.mulPrice[index].options = resp.data.records;
          }
        }
      );
    },
    handleAddMulPrice(index) {
      this.mulPrice.push({
        discount: "",
        merchants: [],
        options: []
      });
    },
    handleDelMulPrice(index) {
      this.mulPrice.splice(index, 1);
    },
    handleRemove(file, fileList) {
      for (const i in this.form.slideImageList) {
        // debugger;
        if (this.form.slideImageList[i].uid === file.uid) {
          this.form.slideImageList.splice(i, 1);
        }
      }
    },
    imgMainSuccess(response, file) {
      // console.log(response)
      this.form.image = response.imgUrl;
      this.dialogVisible = true;
    },
    imgSlideSuccess(responese, file) {
      this.form.slideImageList.push({ key: file.uid, value: responese.imgUrl });
      console.log(this.form.slideImageList);
    },
    handleClose(index, tag) {
      this.proRules[index].dynamicTags.splice(
        this.proRules[index].dynamicTags.indexOf(tag),
        1
      );
    },
    handleShow(row, show) {
      var msg = show ? "上架" : "下架";
      this.$confirm("确认" + msg + "当前商品吗?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      }).then(() => {
        showProduct(row.id, show).then(() => {
          this.$message({
            type: "success",
            message: msg + "成功!"
          });
          this.getList();
        });
      });
    },
    //计算具体规格乘积结果
    multiArr(a1, a2) {
      var rest = [];
      if (a2.length == 0) {
        return a1;
      }
      for (let i = 0; i < a1.length; i++) {
        const e1 = a1[i];
        for (let j = 0; j < a2.length; j++) {
          const e2 = a2[j];
          rest.push(e1 + "_" + e2);
        }
      }
      return rest;
    },
    multiExpressArr(a1, a2) {
      var rest = [];
      if (a2.length == 0) {
        return a1;
      }
      for (let i = 0; i < a1.length; i++) {
        const e1 = a1[i];
        for (let j = 0; j < a2.length; j++) {
          const e2 = a2[j];
          rest.push({ id: e1.id + "," + e2.id, name: e1.name + "_" + e2.name });
        }
      }
      return rest;
    },
    showInput(item, index) {
      item.inputVisible = true;
      // var ipt = 'saveTagInput_' + index;
      // this.$nextTick((_) => {
      //   this.$refs.ipt.$refs.input.focus();
      // });
    },
    handleInputConfirm(item, index) {
      let inputValue = item.inputValue;
      if (inputValue) {
        if (this.proRules[index].dynamicTags.indexOf(inputValue) > -1) {
          this.msgError("当前规格项已存在");
          return;
        }
        this.proRules[index].dynamicTags.push(inputValue);
      }
      item.inputVisible = false;
      item.inputValue = "";
    },
    /** 转换商品分类数据结构 */
    normalizer(node) {
      // debugger;
      if (node.children && !node.children.length) {
        delete node.children;
      }
      return {
        id: node.id,
        label: node.name,
        children: node.children
      };
    },
    getallTpl() {
      allTpl().then(resp => {
        this.shipList = resp.data;
      });
    },
    getallRule() {
      allRule().then(resp => {
        this.selrules = resp.data;
      });
    },
    getTreeselect() {
      listCate().then(response => {
        this.cateOptions = [];
        const data = { id: "0", name: "顶级节点", children: [] };
        data.children = this.handleTree(response.data, "id");
        console.log(data);
        this.cateOptions.push(data);
      });
    },
    countryChange(val, index, item) {
      this.$set(this.proRules, index, item);
      var temp = JSON.stringify(this.proRules);
      this.proRules = JSON.parse(temp);
      this.$forceUpdate();
    },
    tableRowClassName({ row, rowIndex }) {
      row.index = rowIndex;
    },
    /** 查询运费商品列表 */
    getList() {
      this.loading = true;
      this.queryParams.isDepositedPrd = 1;
      listProduct(this.queryParams).then(response => {
        this.productList = response.data.records;
        this.total = parseInt(response.data.total);
        this.loading = false;
      });
    },
    handleAddRule() {
      if (this.selRuleIds == "") {
        return;
      }
      if (this.proRules.length >= 3) {
        this.msgError("规格类别个数不能超过3");
        return;
      }
      var current = {};
      for (let i = 0; i < this.selrules.length; i++) {
        const el = this.selrules[i];
        if (this.selRuleIds == el.id) {
          current = el;
          break;
        }
      }
      for (let i = 0; i < this.proRules.length; i++) {
        const el = this.proRules[i];
        if (el.name == current.name) {
          this.msgError("已选择过当前规格");
          return;
        }
      }

      this.proRules.push({
        name: current.name,
        dynamicTags: current.rule.split(","),
        inputVisible: false,
        inputValue: ""
      });
    },
    handleAddDetail() {
      if (this.proRules.length >= 3) {
        this.msgError("规格类别个数不能超过3");
        return;
      }
      this.$prompt("请输入规格名称", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消"
      })
        .then(({ value }) => {
          for (let i = 0; i < this.proRules.length; i++) {
            if (this.proRules[i].name == value) {
              this.msgError("规格名已选择");
              return;
            }
          }
          this.proRules.push({
            name: value,
            dynamicTags: [],
            inputVisible: false,
            inputValue: ""
          });
        })
        .catch(() => {});
    },
    handleDelDetail(index) {
      this.proRules.splice(index, 1);
    },
    handleAddRegion() {
      this.proRules.push({
        name: ""
      });
    },
    handleDelRegion(index) {
      delete this.proRules.splice(index, 1);
    },
    // 取消按钮
    cancel() {
      this.open = false;
      this.reset();
    },
    // 表单重置
    reset() {
      this.form = {
        cateId: "",
        name: "",
        sku: "",
        isPriceMulti: false,
        isTax: false,
        shipId: "",
        remark: "",
        image: "",
        price: "",
        merchantId: null, // 商户id
        slideImageList: [],
        weight: 0.0,
        size: 0.0
      };
      this.proRules = [];
      this.mulPrice = [];
      this.dialogVisible = false;
      this.updateMerchants = {};
      this.lastSkus = [];
      this.selrules = [];
      this.selRuleIds = "";
      this.resetForm("form");
    },
    /** 搜索按钮操作 */
    handleQuery() {
      this.queryParams.current = 1;
      this.getList();
    },
    handleQuery1688() {
      // this.queryParams.current = 1;
      // this.getList();
      this.$refs["aliForm"].validate(valid => {
        if (valid) {
          var url = this.aliForm.url;
          if (url.indexOf("1688.com") == -1) {
            this.msgError("请确保是1688的网址");
            return;
          }
          // var flag = document.getElementById("aliInstallFlag")
          // if (flag.value == "") {
          //   this.msgError('当前检测到插件未安装成功，请重新安装插件！');
          //   return;
          // }
          if (url.indexOf("?")) {
            url = url + "&close=1";
          } else {
            url = url + "?close=1";
          }
          // this.msgSuccess('接口功能开发中');
          // window.open(url, '_blank', '1688抓取页面', "height=580, width=auto, top=100, left=150, resizable=no, location=no", false);
          document.getElementById("aliTxtResp").value = "";
          document.getElementById("aliBeginPull").value = "1";
          window.open(url, "_blank");
          var target = this;
          var count = 0;
          var st = setInterval(function() {
            count++;
            if (count > 11) {
              clearInterval(st);
              document.getElementById("aliBeginPull").value = "0";
            }
            var val = document.getElementById("aliTxtResp").value;
            if (val == null || val == "") {
              console.log(val);
              // return;
            } else {
              var dt = JSON.parse(val);
              console.log(dt);
              var sc = eval(dt.sc);
              console.log(sc);
              target.form.name = dt.title;
              debugger;
              if (dt.desc != "") {
                dt.desc = dt.desc.replaceAll(
                  'src="//cbu01.alicdn.com/cms/upload/other/lazyload.png" data-lazyload-src=',
                  "src="
                );
              }
              target.form.remark = dt.desc;
              // debugger;
              var skus = [];
              dt.skuList.forEach(m => {
                skus.push({
                  sku: m.name,
                  price: m.price
                });
              });
              target.lastSkus = skus;
              if (window.__INIT_DATA) {
                // debugger;
                try {
                  var dt_global = window.__INIT_DATA.globalData;
                  var companyName = dt_global.tempModel.companyName;
                  target.form.provider = companyName;
                  target.offerId = dt_global.tempModel.offerId;
                  target.winportUrl = dt_global.offerBaseInfo.sellerWinportUrl;
                  // alert(target.winportUrl)
                  var imgs = [];
                  var imgTemp = [];
                  var i = 0;
                  var ofId = target.offerId;
                  for (let i = 0; i < dt.imgList.length; i++) {
                    const m = dt.imgList[i];
                    if (imgTemp.indexOf(m) > -1) {
                      continue;
                    }
                    imgTemp.push(m);
                    imgs.push({
                      key: ofId + i,
                      value: m,
                      url: m,
                      uid: i,
                      status: "success"
                    });
                  }
                  if (imgs.length > 0) {
                    target.form.image = imgs[0].value;
                    target.dialogVisible = true;
                  }
                  target.form.slideImage = imgs;
                  target.form.slideImageList = imgs;
                  //
                  var props = dt_global.skuModel.skuProps;
                  var selAttr = [];
                  for (let i = 0; i < props.length; i++) {
                    const el = props[i];
                    var val = [];
                    el.value.forEach(m => {
                      val.push(m.name);
                    });
                    selAttr.push({
                      inputVisible: false,
                      name: el.prop,
                      inputValue: "",
                      dynamicTags: val
                    });
                  }
                  var skuMap = dt_global.skuModel.skuInfoMap;
                  if (skuMap == null || skuMap == undefined) {
                    skuMap = [];
                  }
                  var skus2 = [];
                  for (const key in skuMap) {
                    skus2.push({
                      sku: skuMap[key].specAttrs,
                      price:
                        skuMap[key].price != undefined
                          ? parseFloat(skuMap[key].price)
                          : parseFloat(skus[0].price)
                    });
                  }
                  target.lastSkus = skus2;
                  target.proRules = selAttr;
                } catch (error) {
                  target.msgError(
                    "当前页面解析有误，请联系开发人员进行解析优化"
                  );
                  clearInterval(st);
                  document.getElementById("aliBeginPull").value = "0";
                  console.log(error);
                }
              }
              clearInterval(st);
              document.getElementById("aliTxtResp").value = "";
              document.getElementById("aliBeginPull").value = "0";
            }
          }, 2000);
        }
      });
    },
    handleQueryExpress() {
      this.$refs["aliForm"].validate(valid => {
        if (valid) {
          var url = this.aliForm.url;
          if (url.indexOf("aliexpress.") == -1) {
            this.msgError("请确保是速卖通网址");
            return;
          }
          if (url.indexOf("?")) {
            url = url + "&close=1";
          } else {
            url = url + "?close=1";
          }
          document.getElementById("aliTxtResp").value = "";
          document.getElementById("aliBeginPull").value = "1";
          window.open(url, "_blank");
          var target = this;
          var count = 0;
          var st = setInterval(function() {
            count++;
            if (count > 11) {
              clearInterval(st);
              document.getElementById("aliBeginPull").value = "0";
            }
            var val = document.getElementById("aliTxtResp").value;
            if (val == null || val == "") {
              console.log(val);
              // return;
            } else {
              var dt = JSON.parse(val);
              var sc = eval(dt.sc);
              console.log(sc);
              if (window.runParams) {
                sc = window.runParams;
                // debugger;
                try {
                  var descUrl = sc.data.productDescComponent.descriptionUrl;
                  getDesc(descUrl).then(resp => {
                    console.log("descUrlResp:", resp);
                    target.form.remark = resp.data;
                  });
                  target.form.name = sc.data.productInfoComponent.subject;
                  // target.form.remark = dt.desc;
                  // debugger;
                  var skus = [];
                  // var skuList = sc.data.skuComponent.productSKUPropertyList;
                  target.form.provider = sc.data.sellerComponent.storeName;
                  target.offerId = sc.data.productInfoComponent.id;
                  target.winportUrl = sc.data.sellerComponent.storeURL;
                  var imgs = [];
                  var imgTemp = [];
                  var ofId = target.offerId;
                  var imgList = sc.data.imageComponent.imagePathList;
                  for (let i = 0; i < imgList.length; i++) {
                    const m = imgList[i];
                    if (imgTemp.indexOf(m) > -1) {
                      continue;
                    }
                    imgTemp.push(m);
                    imgs.push({
                      key: ofId + i,
                      value: m,
                      url: m,
                      uid: i,
                      status: "success"
                    });
                  }
                  if (imgs.length > 0) {
                    target.form.image = imgs[0].value;
                    target.dialogVisible = true;
                  }
                  target.form.slideImage = imgs;
                  target.form.slideImageList = imgs;
                  //
                  var props = sc.data.skuComponent.productSKUPropertyList;
                  var selAttr = [];
                  var tempSkuMap = [];
                  for (let i = 0; i < props.length; i++) {
                    const el = props[i];
                    var val = [];
                    var valObj = [];
                    el.skuPropertyValues.forEach(m => {
                      val.push(m.propertyValueName);
                      valObj.push({
                        id: m.propertyValueId,
                        name: m.propertyValueName
                      });
                    });
                    selAttr.push({
                      inputVisible: false,
                      name: el.skuPropertyName,
                      inputValue: "",
                      dynamicTags: val
                    });
                    tempSkuMap.push({
                      id: el.skuPropertyId,
                      name: el.skuPropertyName,
                      order: el.order,
                      props: valObj
                    });
                  }
                  target.proRules = selAttr;
                  console.log(tempSkuMap);
                  var tempResult = [];
                  if (tempSkuMap.length > 0) {
                    tempResult = tempSkuMap[0].props;
                  }
                  if (tempSkuMap.length >= 1) {
                    for (let i = 1; i < tempSkuMap.length; i++) {
                      tempResult = target.multiExpressArr(
                        tempResult,
                        tempSkuMap[i].props
                      );
                    }
                  }
                  //匹配价格
                  var priceMap = sc.data.priceComponent.skuPriceList;
                  tempResult.forEach(m => {
                    priceMap.forEach(n => {
                      if (n.skuPropIds == m.id) {
                        if (
                          n.skuVal != null &&
                          n.skuVal.skuActivityAmount != null
                        ) {
                          m.price = n.skuVal.skuActivityAmount.value;
                        } else {
                          m.price = 0;
                        }
                      }
                    });
                  });
                  console.log(tempResult);
                  var skus2 = [];
                  tempResult.forEach(m => {
                    skus2.push({
                      sku: m.name,
                      price: m.price
                    });
                  });
                  target.lastSkus = skus2;
                } catch (error) {
                  target.msgError(
                    "当前页面解析有误，请联系开发人员进行解析优化"
                  );
                  clearInterval(st);
                  document.getElementById("aliBeginPull").value = "0";
                  console.log(error);
                }
              }
              clearInterval(st);
              document.getElementById("aliTxtResp").value = "";
              document.getElementById("aliBeginPull").value = "0";
            }
          }, 2000);
        }
      });
    },
    /** 重置按钮操作 */
    resetQuery() {
      this.resetForm("queryForm");
      this.handleQuery();
    },
    // 多选框选中数据
    handleSelectionChange(selection) {
      this.ids = selection.map(item => item.id);
      this.single = selection.length !== 1;
      this.multiple = !selection.length;
    },
    /** 新增按钮操作 */
    handleAdd() {
      this.isAli = false;
      this.reset();
      this.open = true;
      this.title = "添加寄存商品";
      this.getTreeselect();
      this.getallTpl();
      this.getallRule();
    },
    handleAddTemplate() {},
    handleAdd1688() {
      this.isAli = true;
      this.aliForm = {};
      this.reset();
      this.title = "添加速卖通商品解析";
      this.open = true;
      this.getTreeselect();
      this.getallTpl();
      this.getallRule();
    },
    /** 修改按钮操作 */
    handleUpdate(row) {
      this.isAli = false;
      this.reset();
      this.getTreeselect();
      this.getallTpl();
      this.getallRule();
      const id = row.id || this.ids;
      getProduct(id).then(response => {
        this.form = response.data.product;
        if (this.form.image.length > 0) {
          this.dialogVisible = true;
        }
        this.form.slideImageList = [];
        if (this.form.slideImage != "" && this.form.slideImage != "[]") {
          this.form.slideImageList = JSON.parse(this.form.slideImage);
          this.form.slideImageList.forEach(m => {
            m.url = m.value;
          });
        }
        // debugger;
        this.lastSkus = response.data.skus;
        this.proRules = JSON.parse(response.data.sel.attrIds);
        var mul = [];
        response.data.mulPrice.forEach(m => {
          this.updateMerchants[m.merchantName] = {
            merchantId: m.merchantId,
            merchantName: m.merchantName
          };
          // debugger;
          m.merchants = [];
          var exist = false;
          for (let i = 0; i < mul.length; i++) {
            const el = mul[i];
            if (el.discount == m.discount) {
              el.merchants.push(m.merchantName);
              el.options.push({
                id: m.merchantId,
                email: m.merchantName
              });
              exist = true;
            }
          }
          if (!exist) {
            m.merchants = [];
            m.merchants.push(m.merchantName);
            m.options = [];
            m.options.push({
              id: m.merchantId,
              email: m.merchantName
            });
            mul.push(m);
          }
        });
        this.mulPrice = mul;
        if (response.data.mulPrice.length > 0) {
          this.mulPriceVisible = true;
          this.form.isPriceMulti = true;
        }
        this.open = true;
        this.title = "修改商品信息";
      });
    },
    //组装提交数据
    preCheck() {
      var arr = [];
      this.mulPrice.forEach(m => {
        arr = arr.concat(m.merchants);
        if (m.discount > 1) {
          this.submitMsg = "多价格中,折扣需为小于1的数字";
          return;
        }
      });
      var newArr = [...new Set(arr)];
      if (arr.length != newArr.length) {
        this.submitMsg = "多价格中商户不互斥,请检查多价格中的商户是否重复";
        return;
      }
      // var b = this.chkSkuRepeat()
      var count = this.skus.length;
      var arr = [];
      for (let i = 0; i < this.skus.length; i++) {
        const el = this.skus[i];
        if (el.sku == "") {
          this.submitMsg = "sku不能为空";
          return;
        }
        if (el.price <= 0) {
          this.submitMsg = "sku [ " + el.sku + " ] 价格不能为0";
          return;
        }
        if (arr.indexOf(el.sku) == -1) {
          arr.push(el.sku);
        } else {
          this.submitMsg = "sku: " + el.sku + " 重复";
          return;
        }
      }
      if (count != arr.length) {
        this.submitMsg = "规格明细中sku不能重复，请检查";
        return;
      }
    },
    chkSkuRepeat() {},
    /** 提交按钮 */
    submitForm() {
      this.submitMsg = "";
      this.$refs["form"].validate((valid, object) => {
        if (valid) {
          if (this.form.image == "") {
            this.msgError("主图不能为空");
            return;
          }
          const loading = this.$loading({
            lock: true,
            text: "Loading",
            spinner: "el-icon-loading",
            background: "rgba(0, 0, 0, 0.7)"
          });
          // debugger
          this.preCheck();
          if (this.submitMsg != "") {
            this.msgError(this.submitMsg);
            loading.close();
            return;
          }
          var dt = {};
          this.form.slideImage = JSON.stringify(this.form.slideImageList);
          dt.product = this.form;
          if (this.isAli && dt.product.id == undefined) {
            dt.product.sourceUrl = this.aliForm.url;
            dt.product.addMethod = 1;
            dt.product.offerId = this.offerId;
            dt.providerUrl = this.winportUrl;
            dt.provider = this.form.provider;
          }
          dt.skus = this.skus;
          dt.sel = { attrIds: this.proRules };
          if (this.form.isPriceMulti) {
            if (this.mulPrice.length == 0) {
              this.msgError("启用多价格至少需要一条多价格明细记录");
              loading.close();
              return;
            }
          }
          var mul = [];
          this.mulPrice.forEach(m => {
            m.merchants.forEach(n => {
              var tmp = n.split("####");
              if (tmp.length == 2) {
                mul.push({
                  discount: m.discount,
                  merchantId: tmp[0],
                  merchantName: tmp[1]
                });
              } else {
                var tt = this.updateMerchants[tmp[0]];
                mul.push({
                  discount: m.discount,
                  merchantId: tt.merchantId,
                  merchantName: tt.merchantName
                });
              }
            });
          });
          dt.mulPrice = mul;

          if (this.submitMsg != "") {
            this.msgError(this.submitMsg);
            return;
          }
          if (this.form.id != null) {
            // console.log(dt);
            updateProduct(dt).then(response => {
              loading.close();
              this.msgSuccess("修改成功");
              this.open = false;
              this.getList();
            });
          } else {
            addProduct(dt).then(response => {
              loading.close();
              this.msgSuccess("新增成功");
              this.open = false;
              this.getList();
            });
          }
          setTimeout(() => {
            loading.close();
          }, 3000);
        } else {
          // 获取报错验证信息
          const { message } = Object.values(object)[0][0];
          errorFieldFind(message);
        }
      });
    },
    /** 删除按钮操作 */
    handleDelete(row) {
      const ids = row.id || this.ids;
      this.$confirm(
        '是否确认删除运费商品编号为"' + ids + '"的数据项?',
        "警告",
        {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning"
        }
      )
        .then(function() {
          return delTpl(ids);
        })
        .then(() => {
          this.getList();
          this.msgSuccess("删除成功");
        });
    },
    clearMerchant() {
      this.queryParams.merchantId = "";
      this.queryParams.merchantName = "";
    },
    closeMerchant() {
      this.isShowM = false;
    },
    clkShowM(name) {
      this.isShowMName = name;
      this.isShowM = true;
    },
    receiveFromMerchantDialog(query) {
      // console.log('query', query)
      if (this.isShowMName === "search") {
        this.queryParams.merchantId = query.id;
        this.queryParams.merchantName = query.name;
      } else {
        this.form.merchantId = query.id;
        this.form.merchantName = query.name;
      }
    }
  }
};
</script>

<style>
.el-tag + .el-tag {
  margin-left: 10px;
}
.button-new-tag {
  margin-left: 10px;
  height: 32px;
  line-height: 30px;
  padding-top: 0;
  padding-bottom: 0;
}
.input-new-tag {
  width: 90px;
  margin-left: 10px;
  vertical-align: bottom;
}
</style>
