<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="sku" prop="sku">
        <el-input
          v-model="queryParams.sku"
          placeholder="请输入sku"
          clearable
          size="small"
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-table v-loading="loading" :data="noticeList" :row-class-name="rowActive">
      <el-table-column label="序号" fixed="left" type="index" show-overflow-tooltip width="50"/>
      <el-table-column label="易仓sku" fixed="left" align="center" prop="productSku"  width="100"/>
      <el-table-column label="三方sku" fixed="left" align="center" prop="sourceSku"  width="100"/>
      <el-table-column label="所属商户" align="center" prop="merchantId"  min-width="100">
        <template slot-scope="scope">
          <span v-if="scope.row.merchantId=='0'">暂无</span>
          <span v-else>{{scope.row.merchantName}}</span>
        </template>
      </el-table-column>
      <el-table-column label="所属店铺" align="center" prop="storeId"  min-width="100">
        <template slot-scope="scope">
          <span v-if="scope.row.storeId=='0'">暂无</span>
          <span v-else>{{scope.row.storeName}}</span>
        </template>
      </el-table-column>
      <el-table-column label="名称CN" align="center" prop="productTitle"  width="100"/>
      <el-table-column label="名称EN" align="center" prop="productTitleEn"  width="100"/>
      <el-table-column label="重量(Kg)" align="center" prop="productWeight"  width="100"/>
      <el-table-column label="仓库" align="center" prop="warehouseId"  width="100" :formatter="houseFormat">
        <!-- <template slot-scope="scope">
          <span>{{ parseTime(scope.row.syncTime, '{y}-{m}-{d} {h}:{i}:{s}') }}</span>
        </template> -->
      </el-table-column>
      <!-- <el-table-column label="产品销售状态" align="center" prop="saleStatus"  width="100"/> -->
      <el-table-column label="采购在途数量" align="center" prop="purchaseOnWay"  min-width="100"/>
      <el-table-column label="退件在途数量" align="center" prop="returnOnWay"  min-width="100"/>
      <el-table-column label="待上架数量" align="center" prop="pending"  min-width="100"/>
      <el-table-column label="可用数量" align="center" prop="inUsed"  min-width="100"/>
      <el-table-column label="预警数量" align="center" prop="warningQty"  min-width="100"/>
      <el-table-column label="可销数量" align="center" prop="sellable"  min-width="100"/>
      <el-table-column label="分销数量" align="center" prop="shared"  min-width="100"/>
      <el-table-column label="可售天数" align="center" prop="canSaleDays"  min-width="100"/>
      <el-table-column label="待出数量" align="center" prop="reserved"  min-width="100"/>
      <el-table-column label="缺货数量" align="center" prop="noStock"  min-width="100"/>
      <el-table-column label="缺货天数" align="center" prop="noStockDays"  min-width="100"/>
      <el-table-column label="不良品数量" align="center" prop="unsellable"  min-width="100"/>
      <el-table-column label="待出不良品数量" align="center" prop="outbound"  min-width="120"/>
      <el-table-column label="库存成本" align="center" prop="inventoryCost"  min-width="100"/>
      <el-table-column label="币种" align="center" prop="currency"  min-width="100"/>
      <el-table-column label="实际可用库存" align="center" prop="actualUsableInventory"  min-width="100"/>
      <el-table-column label="计划库存" align="center" prop="piPlanned"  min-width="100"/>
      <el-table-column label="采购库存" align="center" prop="purchaseQuantity"  min-width="100"/>
      <el-table-column label="上次同步时间" fixed="right" align="center" width="180" class-name="small-padding fixed-width">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.syncTime, '{y}-{m}-{d} {h}:{i}:{s}') }}</span>
        </template>
      </el-table-column>
      <el-table-column fixed="right" label="操作" align="center" width="120" class-name="small-padding fixed-width">
        <template slot-scope="scope">
          <!-- <el-button v-if="parseInt(scope.row.productId)<=0"
            size="mini"
            type="text"
            icon="el-icon-edit"
            @click="detail(scope.row)"
          >关联店铺</el-button> -->
          <!-- v-if="parseInt(scope.row.productId)<=0" -->
          <el-button
            size="mini"
            type="text"
            icon="el-icon-refresh"
            @click="skuSync(scope.row)"
          >同步易仓库存</el-button>
        </template>
      </el-table-column>
    </el-table>

    <pagination
      v-show="total>0"
      :total="total"
      :page.sync="queryParams.current"
      :limit.sync="queryParams.size"
      @pagination="getList"
    />
    <el-dialog :title="title" :visible.sync="open" append-to-body>
      <el-form ref="form" :model="form" :rules="rules" label-width="80px">
        <el-row>
          <el-col :span="12">
            <el-form-item label="易仓sku" prop="productSku">
              <span>{{form.productSku}}</span>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="三方sku" prop="sourceSku">
              <span>{{form.sourceSku}}</span>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="商户" prop="merchantName">
              <el-input v-model="form.merchantName" placeholder="请选择商户" readonly="true"/>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="店铺" prop="storeName">
              <el-input v-model="form.storeName" placeholder="请输入选择店铺" readonly="true"/>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button type="primary" @click="choiseStore">选择店铺</el-button>
        <el-button type="primary" @click="submitForm">确 定</el-button>
        <el-button @click="cancel">取 消</el-button>
      </div>
    </el-dialog>

    <el-dialog title="选择店铺" :visible.sync="openStore" append-to-body>
      <div>
        <el-table v-loading="loading" :data="storeList" ref="tb"  @selection-change="handleSelectionChange" @select-all="onSelectAll">
           <el-table-column
              type="selection"
              width="55">
            </el-table-column>
          <el-table-column label="商户" align="center" prop="merchantName" min-width="100" />
          <el-table-column label="店铺名称" align="center" prop="name" min-width="100" />
          <el-table-column label="来源" align="center" prop="source" width="100" />
        </el-table>
        <pagination
          v-show="storeTotal>0"
          :total="storeTotal"
          :page.sync="storeQueryParams.current"
          :limit.sync="storeQueryParams.size"
          @pagination="getStoreList"
        />
        <div slot="footer" class="dialog-footer">
          <el-button type="primary" @click="getSel">确 定</el-button>
          <el-button @click="cancelStore">取 消</el-button>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { listStock, listWareHouse, detailStock, saveRelation,syncWareHouse } from "@/api/business/stock";
import { listStore } from "@/api/business/store";

export default {
  name: "tobeSubmitOrder",
  components: {
  },
  data() {
    return {
      // 遮罩层
      loading: true,
      // 选中数组
      ids: [],
      // 非单个禁用
      single: true,
      // 非多个禁用
      multiple: true,
      // 显示搜索条件
      showSearch: true,
      // 总条数
      total: 0,
      // 表格数据
      noticeList: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      openStore: false,
      // 查询参数
      queryParams: {
        current: 1,
        size: 10,
        sku: undefined
      },
      // 表单参数
      form: {},
      rules: {
        merchantName: [
          { required: true, message: "选择商户", trigger: "blur" }
        ],
        storeName: [
          { required: true, message: "选择店铺", trigger: "blur" }
        ]
      },
      //店铺列表
      storeList: [],
      wareHouse: [],
      storeTotal: 0,
      storeQueryParams: {
        current: 1,
        size: 10
      },
    };
  },
  created() {
    this.init();
    this.getList();
  },
  methods: {
    async skuSync(item){
      this.loading = true;
      const {productSku} = item
      await syncWareHouse({ecPrdSkuList:[productSku]})
      this.getList();
    },
    init(){
      listWareHouse().then(dt=>{
        this.wareHouse = dt.data
      })
    },
    houseFormat(row, column) {
      for (let i = 0; i < this.wareHouse.length; i++) {
        const el = this.wareHouse[i];
        if (el.id == row.warehouseId) {
          return el.whName;//+ "/" + el.whCode;
        }
      }
    },
    choiseStore(){
      this.openStore = true
      this.getStoreList()
    },
    handleSelectionChange(val){
      if(val.length > 1){
        this.$refs.tb.clearSelection()
        this.$refs.tb.toggleRowSelection(val.pop())
      }else{
        this.chek = val;
      }
    },
    onSelectAll () {
      this.$refs.tb.clearSelection()
    },
    getSel(){
      const _selectData = this.$refs.tb.selection
      console.log(_selectData);
      if (_selectData.length==0) {
        this.$notify.info('请选择店铺')
        return false;
      }
      const it = _selectData[0]
      this.form.merchantName = it.merchantName
      this.form.merchantId = it.merchantId
      this.form.storeName = it.name
      this.form.storeId = it.id
      this.openStore = false
    },
    /** 查询列表 */
    getList() {
      this.loading = true;
      listStock(this.queryParams).then(response => {
        this.noticeList = response.data.records;
        this.total = parseInt(response.data.total);
        this.loading = false;
      });
    },
    getStoreList() {
      this.loading = true;
      listStore(this.storeQueryParams).then(response => {
        this.storeList = response.data.records;
        this.storeTotal = parseInt(response.data.total);
        this.loading = false;
      });
    },
    submitForm(){
      this.$refs["form"].validate(valid => {
        if (valid) {
          saveRelation(this.form).then(response=>{
            this.msgSuccess("修改成功");
            this.open = false;
            this.getList();
          })
        }
      });
    },
    // 取消按钮
    cancel() {
      this.open = false;
      this.reset();
    },
    cancelStore() {
      this.openStore = false;
    },
    // 表单重置
    reset() {

      this.resetForm("form");
    },
    /** 搜索按钮操作 */
    handleQuery() {
      this.queryParams.current = 1;
      this.getList();
    },
    /** 重置按钮操作 */
    resetQuery() {
      this.resetForm("queryForm");
      this.handleQuery();
    },
    /** 激活按钮操作 */
    handleActive(row) {
      const id = row.id
      this.$confirm('确认激活当前商户账户吗?', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          activeMerchant(id).then(()=>{
            this.$message({
            type: 'success',
            message: '激活成功!'
          });
          this.getList();
          })
        })
    },
    /**
     * 禁用
     */
    handleInActive(row) {
      const id = row.id
      this.$confirm('确认禁用当前商户账户吗?', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          forbidMerchant(id).then(()=>{
            this.$message({
            type: 'success',
            message: '禁用成功!'
          });
          this.getList();
          })
        })
    },
    detail(row){
      this.open = true;
      this.title = `关联店铺`;
      detailStock(row.id).then(dt=>{
        this.form = dt.data
      })
    },
    rowActive({row, rowIndex}) {
        if (!row.active) {
          return 'warning-row';
        }
        return '';
      }
  }
};
</script>
