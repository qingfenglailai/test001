<template>
  <div id="orderDetailDialog">
        <el-dialog
            title="提示"
            ref="orderDetailDialogRef"
            :visible.sync="orderDetailDialogVisible"
            :before-close="handleClose"
            width="1200px"
            >
            <div slot="title" style="font-size:16px;">
                <p> 单号：{{detailform.orderNo}} </p>
            </div>
            <div v-loading='loading' class="detailCon">
                <el-form ref="detailformRef" :model="detailform" label-width="90px" :rules="addressRules">
                    <div class="part1">
                        <span class="wenzi">基本信息</span>
                            <el-row>
                                <el-col :span="6">
                                    <el-form-item label="平台单号:">
                                        <span>{{detailform.orderNo}}</span>
                                    </el-form-item>
                                </el-col>
                                 <el-col :span="6">
                                    <el-form-item label="单据来源:">
                                        <span>{{ getDictLabel(detailform.source ,sourceOptions) }}</span>
                                    </el-form-item>
                                </el-col>
                                <el-col :span="6">
                                    <el-form-item label="来源单号:">
                                        <span>{{detailform.outerOrderNo}}</span>
                                    </el-form-item>
                                </el-col>
                                <el-col :span="6">
                                    <el-form-item label="入单时间:">
                                        <span>{{detailform.gmtCreate}}</span>
                                    </el-form-item>
                                </el-col>
                            </el-row>
                            <el-row>
                                <el-col :span="6">
                                    <el-form-item label="易仓单号:">
                                        <span>{{detailform.innerOrderNo}}</span>
                                    </el-form-item>
                                </el-col>
                                <el-col :span="6">
                                    <el-form-item label="所属商户:">
                                        <span>{{detailform.merchantName}}</span>
                                    </el-form-item>
                                </el-col>
                                 <el-col :span="6">
                                    <el-form-item label="所属店铺:">
                                        <span>{{detailform.sellerName}}</span>
                                    </el-form-item>
                                </el-col>
                                <el-col :span="6">
                                    <el-form-item label="单据状态:">
                                        <span>{{detailform.status | statusFilter}}</span>
                                    </el-form-item>
                                </el-col>
                            </el-row>
                            <el-row>
                                <el-col :span="24">
                                    <el-form-item label="异常原因:">
                                        <span>{{detailform.exceptionReason}}</span>
                                    </el-form-item>
                                </el-col>
                            </el-row>
                    </div>
                    <div class="part1">
                        <span class="wenzi">交易信息</span>
                        <!-- <el-form ref="form" :model="form1" label-width="130px"> -->
                            <el-row>
                                <el-col :span="8">
                                    <el-form-item label="买家ID:">
                                        <span>{{detailform.buyerId}}</span>
                                    </el-form-item>
                                </el-col>
                                <el-col :span="8">
                                    <el-form-item label="买家姓名:">
                                        <span>{{detailform.buyerName}}</span>
                                    </el-form-item>
                                </el-col>
                                <el-col :span="8">
                                    <el-form-item label="E-mail:">
                                        <span>{{detailform.email}}</span>
                                    </el-form-item>
                                </el-col>
                            </el-row>
                            <el-row>
                                <el-col :span="8">
                                    <el-form-item label="总金额:">
                                        <span>{{detailform.totalPrice}} {{detailform.currency}}</span>
                                        <!-- <el-input size="mini" v-model="detailform.totalPrice"></el-input> -->
                                    </el-form-item>
                                </el-col>
                                <el-col :span="8">
                                    <el-form-item label="交易额/运费:" label-width="108px">
                                        <span>{{detailform.subTotalPrice}}/{{detailform.shippingPrice}}</span>
                                        <!-- <el-input size="mini" v-model="detailform.name"></el-input> -->
                                    </el-form-item>
                                </el-col>
                                <el-col :span="8">
                                    <el-form-item label="手续费/交易费:" label-width="133px">
                                        <span>{{detailform.serviceFee}}/{{detailform.transactionFee}}</span>
                                        <!-- <el-input size="mini" v-model="detailform.name"></el-input> -->
                                    </el-form-item>
                                </el-col>
                            </el-row>
                            <el-row>
                                <el-col :span="8">
                                    <el-form-item label="拉取时间:">
                                        <span>{{detailform.gmtCreate}}</span>
                                    </el-form-item>
                                </el-col>
                                <el-col :span="8">
                                    <el-form-item label="交易时间:">
                                        <span>{{detailform.transactionTime}}</span>
                                    </el-form-item>
                                </el-col>
                                 <el-col :span="8">
                                    <el-form-item label="追踪号:">
                                        <span>{{detailform.trackNo}}</span>
                                    </el-form-item>
                                </el-col>
                            </el-row>
                            <el-row>
                                <el-col :span="24">
                                    <el-form-item label="客服备注:">
                                        <span>{{detailform.serviceRemark}}</span>
                                    </el-form-item>
                                </el-col>
                            </el-row>
                            <el-row>
                                <el-col :span="24">
                                    <el-form-item label="订单备注:">
                                        <span>{{detailform.remark}}</span>
                                    </el-form-item>
                                </el-col>
                            </el-row>
                        <!-- </el-form> -->
                    </div>
                    <div class="part1 addressDiv">
                        <span class="wenzi">收件地址</span>
                            <el-row>
                                <el-col :span="8">
                                    <el-form-item label="收件人:" prop="receiver">
                                        <el-input maxlength="50" v-if="showEdit" clearable style="width: 240px;" size="mini" v-model="detailform.receiver"></el-input>
                                        <span v-else>{{detailform.receiver}}</span>

                                    </el-form-item>
                                </el-col>
                                <el-col :span="8">
                                    <el-form-item label="手机/电话:" prop="phone">
                                        <el-input maxlength="50" v-if="showEdit" clearable style="width: 240px;"  size="mini" v-model="detailform.phone"></el-input>
                                        <span v-else>{{detailform.phone}}</span>
                                    </el-form-item>
                                </el-col>
                                <el-col :span="8">
                                    <el-form-item label="收件人邮箱:" prop="email">
                                        <el-input maxlength="200" v-if="showEdit"  clearable style="width: 240px;" size="mini" v-model="detailform.email"></el-input>
                                        <span v-else>{{detailform.email}}</span>
                                    </el-form-item>
                                </el-col>
                            </el-row>
                            <el-row>
                                <el-col :span="8">
                                    <el-form-item label="国家:" prop="countryCode">
                                        <el-select
                                            v-if="showEdit"
                                            v-model="detailform.countryCode"
                                            placeholder="请选择国家"
                                            size="small"
                                            :filter-method="countryDataFilter"
                                            clearable
                                            filterable
                                            >
                                            <el-option
                                                v-for="item in bindCountryList"
                                                :key="item.countryCode"
                                                :label="'['+ item.countryNameEn +']' + '(' + item.countryCode + ')'"
                                                :value="item.countryCode"
                                            >
                                                <span style="float: right; color: #8492a6; font-size: 13px">{{
                                                item.countryNameCN
                                                }}</span>
                                                <span style="float: left">{{ item.countryCode }}</span>
                                            </el-option>
                                        </el-select>
                                        <span v-else>{{detailform.country}}({{detailform.countryCode}})</span>
                                    </el-form-item>
                                </el-col>
                                <el-col :span="8">
                                    <el-form-item label="省/州:" prop="province">
                                        <el-input maxlength="50" v-if="showEdit" clearable style="width: 240px;" size="mini" v-model="detailform.province"></el-input>
                                        <span v-else>{{detailform.province}}</span>
                                    </el-form-item>
                                </el-col>
                                <el-col :span="8">
                                    <el-form-item label="城市:" prop="city">
                                        <el-input  maxlength="50" v-if="showEdit" clearable style="width: 240px;" size="mini" v-model="detailform.city"></el-input>
                                        <span v-else>{{detailform.city}}</span>
                                    </el-form-item>
                                </el-col>
                            </el-row>
                            <el-row>
                                <el-col :span="8">
                                    <el-form-item label="邮编:" prop="zipCode">
                                        <el-input maxlength="20" v-if="showEdit" clearable style="width: 240px;" size="mini" v-model="detailform.zipCode"></el-input>
                                        <span v-else>{{detailform.zipCode}}</span>
                                    </el-form-item>
                                </el-col>
                                <el-col :span="8">
                                    <el-form-item label="地址:" prop="address1">
                                        <el-input maxlength="50" v-if="showEdit" clearable style="width: 240px;" size="mini" v-model="detailform.address1"></el-input>
                                        <span v-else>{{detailform.address1}}</span>
                                    </el-form-item>
                                </el-col>
                                <el-col :span="8">
                                    <el-form-item label="门牌号:" prop="address2">
                                        <el-input maxlength="200" v-if="showEdit" clearable style="width: 240px;" size="mini" v-model="detailform.address2"></el-input>
                                        <span v-else>{{detailform.address2}}</span>
                                    </el-form-item>
                                </el-col>
                            </el-row>
                            <el-row>
                                <el-col :span="24">
                                    <el-form-item label="说明:" prop="remark">
                                        <el-input  maxlength="400" show-word-limit type="textarea" v-if="showEdit" clearable style="width: 610px;"size="mini" v-model="detailform.remark"></el-input>
                                        <span v-else>{{detailform.remark}}</span>
                                    </el-form-item>
                                </el-col>
                            </el-row>
                            <el-row v-show="detailform.status == 'TO_BE_SUBMITTED'">
                                <el-col :span="24">
                                    <el-form-item style="margin-bottom: -6px;float: right;">
                                        <el-button v-show="!showEdit" type="primary" size="mini" @click="editInfo">编辑</el-button>
                                        <el-button v-show="showEdit" type="primary" size="mini" @click="cancelInfo">取消</el-button>
                                        <el-button v-show="showEdit" type="primary" size="mini" @click="saveInfo('detailformRef')">保存</el-button>
                                    </el-form-item>
                                </el-col>
                            </el-row>
                        <!-- </el-form> -->
                    </div>
                </el-form>
                <div  class="part1 part3">
                    <span class="wenzi">订单明细 (共 {{tableDataDetail.length}} 行)</span>
                    <el-table :data="tableDataDetail" max-height="300" empty-text="暂无数据" :header-cell-style="{textAlign: 'center'}" :cell-style="{ textAlign: 'center', lineHeight: '33px' }">
                        <el-table-column label="序号" fixed="left" type="index" show-overflow-tooltip width="50"/>
                        <el-table-column label="图片" min-width="150" fixed class="imgClass">
                        <template slot-scope="scope">
                            <div style="height: 100px">
                                 <el-image :src="scope.row.imageSrc" :style="`width:100px;height:100px;`"></el-image>
                                <!-- <img style="width: 100px" v-if="scope.row.imageSrc" :src="scope.row.imageSrc" alt="no img found">
                                <img style="width: 100px" v-else src="../../../assets/images/noImage.jpg" alt="no img found"> -->
                            </div>
                        </template>
                        </el-table-column>
                        <!-- <el-table-column label="图片" fixed="left" width="200">
                            <template slot-scope="scope">
                                <a target="_blank" :href="scope.row.imageSrc"><img :src="scope.row.imageSrc" style="width:200px;height:200px; clip:rect(0px,200px,200px,0px);" alt="no img found"></a>
                            </template>
                        </el-table-column> -->
                        <el-table-column label="来源 SKU"  prop="sku" width="200" ></el-table-column>
                        <el-table-column label="易仓 SKU"  prop="realSku" width="200" ></el-table-column>
                        <el-table-column label="产品名称" prop="title" width="200" ></el-table-column>
                        <el-table-column label="数量" prop="quantity"></el-table-column>
                        <el-table-column label="单价" prop="price"></el-table-column>
                        <el-table-column label="grams" prop="grams"></el-table-column>
                        <el-table-column label="requiresShipping" prop="requiresShipping" width="200">
                            <template slot-scope="scope">
                                {{scope.row.requiresShipping+""}}
                            </template>
                        </el-table-column>
                        <el-table-column label="taxable" prop="taxable">
                            <template slot-scope="scope">
                                {{scope.row.taxable+""}}
                            </template>
                        </el-table-column>
                        <el-table-column label="giftCard" prop="giftCard">
                            <template slot-scope="scope">
                                {{scope.row.giftCard+""}}
                            </template>
                        </el-table-column>
                        <el-table-column label="variantTitle" prop="variantTitle" width="200"></el-table-column>
                        <el-table-column label="variantInventoryManagement" prop="inventory" width="300"></el-table-column>
                        <el-table-column label="fulfillableQuantity" prop="fulfillableQuantity" width="300"></el-table-column>
                        <el-table-column label="totalDiscount" prop="totalDiscount" width="300"></el-table-column>
                    </el-table>
                </div>
            </div>
            <span slot="footer" class="dialog-footer">
                <el-button @click="handleClose">关闭</el-button>
                <!-- <el-button type="primary" @click="sureDialog">确 定</el-button> -->
            </span>
        </el-dialog>
  </div>
</template>

<script>
import { detail,updateAdressApi } from "@/api/business/order";
import { listCountry } from "@/api/product/country";
export default {
    name: "OrderDetailDialog",
    props:['orderDetailDialogVisible','detailType','pid'],
    data() {
        return {
          sourceOptions: [], // 来源
            loading:true,
            // orderDetailDialogVisible: true,
            detailform: {

            },
            detailformCopy: {

            },
            tableDataDetail: [],
            countryList: [],
            bindCountryList: [],
            showEdit: false,
            addressRules: {
                receiver: [
                    { required: true, message: '请输入收件人姓名', trigger: 'blur' },
                    { min: 1, max: 50, message: '长度不超过50个字符', trigger: 'blur' }
                ],
                phone: [
                    { required: true, message: '请输入手机/电话', trigger: 'blur' },
                    { min: 1, max: 50, message: '长度不超过50个字符', trigger: 'blur' }
                ],
                email: [
                    { min: 1, max: 200, message: '长度不超过200个字符', trigger: 'blur' }
                ],
                countryCode: [
                    { required: true, message: '请输入国家', trigger: 'change' },
                ],
                province: [
                    { min: 1, max: 50, message: '长度不超过50个字符', trigger: 'blur' },
                ],
                city: [
                    { min: 1, max: 50, message: '长度不超过50个字符', trigger: 'blur' },
                ],
                zipCode: [
                    { min: 1, max: 20, message: '长度不超过20个字符', trigger: 'blur' },
                ],
                address1: [
                    { required: true, message: '请输入地址', trigger: 'blur' },
                    { min: 1, max: 50, message: '长度不超过50个字符', trigger: 'blur' }
                ],
                address2: [
                    { min: 1, max: 200, message: '长度不超过200个字符', trigger: 'blur' }
                ],
                remark: [
                    { min: 1, max: 400, message: '长度不超过400个字符', trigger: 'blur' }
                ],


            }
        }
    },
    filters: {
        statusFilter(status) {
            const statusMap = {
                TO_BE_SUBMITTED: "待确认",
                SUBMITTED: "已确认",
                COMPLETED: "已完成"
            };
            return statusMap[status];
        },
        sourceFilter(source) {
            const sourceMap = {
                '0': 'SHOPIFY',
                '1': 'API订单',
                '2': '商户端自建单',
                '3': 'TIKTOKSHOP',
            };
            return sourceMap[source] || '--';
        }
    },
    watch: {
        orderDetailDialogVisible: {
            handler (n) {
                this.loading = true
                if (n){
                  this.getDictOptionData();
                  this.init()
                }
            },
        }
    },
    methods: {
        openDialog(){
            this.init()
        },
        init(){
            detail(this.pid).then(dt=>{
                this.detailform = dt.data.data
                this.detailformCopy = JSON.parse(JSON.stringify(dt.data.data))
                this.tableDataDetail = dt.data.items
                this.loading = false;
            })
        },
        // 收件地址
        // 编辑
        editInfo(){
            this.showEdit = true;
        },
        // 取消
        cancelInfo(){
            this.detailform = {...this.detailformCopy}
        },
        // 保存
        saveInfo(formName){
            this.$refs[formName].validate((valid) => {
                if (valid) {
                    updateAdressApi(this.detailform).then(dt=>{
                        this.$message.success('保存成功!')
                        this.showEdit = false;
                    })
                } else {
                    return false;
                }
            });
        },
        handleClose(){
            this.$emit('closeDialog')
            this.showEdit = false;
        },
        sureDialog() {

        },
        countryDataFilter(val) {
            this.value = val;
            if (val) {
                this.bindCountryList = this.countryList.filter(item => {
                if (
                    item.countryNameCN.indexOf(val) > -1 ||
                    item.countryCode.toUpperCase().indexOf(val.toUpperCase()) > -1
                ) {
                    return true;
                }
                });
            } else {
                this.bindCountryList = this.countryList;
            }
        },
        async getCountry() {
            const resp = await listCountry();
            this.countryList = resp.data;
            this.bindCountryList = resp.data;
            },
      // 获取字典信息
      getDictOptionData() {
        this.getDicts("merchant_source_type").then(res => {
          this.sourceOptions = res.data || [];
        });
      },

    },
    directives: {
        focus: {
            inserted: function(el) {
                if (el.tagName.toLocaleLowerCase() == 'input') {
                el.focus()
                } else {
                    if (el.getElementsByTagName('textarea')) {
                        el.getElementsByTagName('textarea')[0].focus()
                    }
                }
            }
        }
    },
    created() {
        this.getCountry();
    },
    mounted() {
    },
}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
//   .detailCon /deep/.el-form-item{
//       margin-bottom: 0;
//   }
  .part1{
    // width:200px;
    // height:80px;
    padding: 20px;
    border:1px dashed #7367F0;
    position:relative;
    margin-bottom: 30px;
  }
  .part3{ margin-bottom: -10px;}
  .wenzi{
    color: #7367F0;
    position: absolute;
    left: 10px;
    top: -12px;
    background-color: #fff;
    padding: 0 10px;
    font-size: 18px;
  }

  ::v-deep.el-loading_mask {
    top: -20px!important;
}
.addressDiv ::v-deep.el-form-item__content span{
    line-height: 20px!important;
    display: inline-block;
    vertical-align: text-top!important;

}
</style>
