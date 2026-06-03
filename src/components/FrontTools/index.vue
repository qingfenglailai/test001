
<!--前端工具集合-->
<template>
<div class="tolboxs" v-loading="loading">
  <div class="tolboxs-1" style="box-sizing: border-box; border: 1px solid #cccc;">
    <h3>HTML 转换 Excel</h3>
<!--    <el-upload-->
<!--      class="upload-demo"-->
<!--      drag-->
<!--      id="htmlFileInput"-->
<!--      accept=".html"-->
<!--      ref="upload"-->
<!--      action=""-->
<!--      :before-upload="handleBeforeUploadByHtml"-->
<!--      :on-change="handleChangeByHtml"-->
<!--    >-->
<!--      <i class="el-icon-upload"></i>-->
<!--      <div class="el-upload__text">将文件拖到此处，或<em>点击上传</em></div>-->
<!--      <div class="el-upload__tip" slot="tip">只能上传.html</div>-->
<!--      <div class="el-upload__tip" style="color: #409eff;" slot="tip">{{ fileInfoByHtml.name }}</div>-->
<!--    </el-upload>-->
    <input type="file" id="htmlFileInput" accept=".html">
    <button @click="exportToExcel">导出为 Excel</button>
  </div>
<!--  Excel报价单解析-->
  <div class="tolboxs-1" style="box-sizing: border-box; border: 1px solid #cccc;margin-top: 20px;">
    <div class="tolboxs1-h3">
      <h3>Excel一口价报价单解析</h3>
      <el-select v-model="fileInfo.location" placeholder="请选择" size="small" class="boxlocation">
        <el-option
          v-for="item in locationOptions"
          :key="item.value"
          :label="item.label"
          :value="item.value">
        </el-option>
      </el-select>
    </div>
<!--    <input type="file" id="excelFileInput" accept=".xls,.xlsx">-->
    <el-upload
      class="upload-demo"
      drag
      id="excelFileInput"
      accept=".xls,.xlsx"
      ref="upload"
      action=""
      :before-upload="handleBeforeUpload"
      :on-change="handleChange"
    >
      <i class="el-icon-upload"></i>
      <div class="el-upload__text">将文件拖到此处，或<em>点击上传</em></div>
      <div class="el-upload__tip" slot="tip">只能上传.xlsx
        <span>请把用户代码放到括号中;如 <span style="color: red;">Client's name：(E1034)-s </span></span>
<!--        <p style="color: red;">重量请把（kg）等单位去掉 只保留weight 等 关键词</p>-->
        <p>导出前请选择对应的 “ <span style="color: red;">Location</span> ”值，默认是“<span style="color: red;">国内直发</span>” </p>
      </div>
      <div class="el-upload__tip" style="color: #409eff;" slot="tip">{{ fileInfo.name }}</div>
    </el-upload>
      <button @click="readExcelFileUpload">转换 Excel 文件</button>
  </div>
<!--excel图片转换-->
  <div class="tolboxs-1" style="box-sizing: border-box; border: 1px solid #cccc;margin-top: 20px;">
    <h3>excel图片转换</h3>
    <!--    <input type="file" id="excelFileInput" accept=".xls,.xlsx">-->
    <el-upload
      class="upload-demo"
      drag
      id="excelFileInput"
      accept=".xlsx"
      ref="upload"
      action=""
      :before-upload="handleBeforeUploadToImg"
      :on-change="handleChangeToImg"
    >
      <i class="el-icon-upload"></i>
      <div class="el-upload__text">将文件拖到此处，或<em>点击上传</em></div>
      <div class="el-upload__tip" slot="tip">只能上传.xlsx </div>
      <div class="el-upload__tip" style="color: #409eff;" slot="tip">{{ fileInfoToImg.name }}</div>
    </el-upload>
    <button @click="readExcelFileUploadToImg">转换</button>
  </div>
<!-- 报价单解析带图片解析 -->
<!--  // 多个excel sheet弹框选择 适用于excel报价单转换-->
  <excelTo1688 @isLoading="getIsLoadingStatus"></excelTo1688>
  <el-dialog
    :title="bjdModelInfo.title"
    :visible.sync="bjdModelInfo.show"
    :width="bjdModelInfo.width"
    center>
   <div class="width100">
     <el-radio-group v-model="bjdModelInfo.sheetId">
       <el-radio
         v-for="(item,index) in bjdModelInfo.sheetList" :key="index"
         :label="item.code">{{ item.name }}</el-radio>
     </el-radio-group>
   </div>
    <span slot="footer" class="dialog-footer">
    <el-button @click="bjdModelInfo.show = false;loading = false;">取 消</el-button>
    <el-button type="primary" @click="handleBjdSubmit">确 定</el-button>
  </span>
  </el-dialog>

<!--  导出新版pdf-->
  <ExcelToPdfTool></ExcelToPdfTool>
  <!--一口价导出PDF-->
<!--  <ApiToPdfTool></ApiToPdfTool>-->

</div>
</template>
<script>
import {getCountryPartition} from "@/api/product/country";
import excelTo1688 from "@/components/FrontTools/excelFiles/excelTo1688.vue";
import ExcelToPdfTool
  from "@/components/FrontTools/excelFiles/ExcelToPdfTool.vue";
// import ApiToPdfTool
//   from "@/components/FrontTools/excelFiles/ApiToPdfTool.vue";
import { currencySymbolObj } from "@/components/FrontTools/excelFiles/js/index.js";
const ExcelJS = require('exceljs');
export default {
  name: "index",
  components:{excelTo1688, ExcelToPdfTool},
  data(){
    return{
      currencySymbols: currencySymbolObj(),
      loading: false,
      fileBuff: null,
      fileInfoByHtml: {
        name: '',
        fileBuff: null,
      }, // html转excel
      fileInfo: {
        name: '',
        location: 'CN'
      }, // 报价单转excel
      fileInfoToImg: {
        name: '',
        fileBuffToImg: null
      }, // excel图片转换
      locationOptions: [
        { label: '国内直发', value: 'CN'},
        { label: '海外仓', value: 'US'},
      ],
      bjdModelInfo: {
        title: '请选择要导出Sheet',
        show: false,
        width: '30%',
        sheetId: '',
        sheetList: [],
        binary: null,
      },
    }
  },
  watch:{
    "bjdModelInfo.show":{
      handler(val){
        if(val){
          this.bjdModelInfo.sheetId = '';
        }
      },
      deep: true
    }
  },
  methods: {
    handleBeforeUpload(file) {
      // 在上传之前处理文件
      this.fileInfo.name = file.name;
      return true; // 返回 false 可以停止上传
    },
    handleChange(file, fileList) {
      let _this = this;
      // 在文件状态改变时处理文件
      // console.log("文件状态改变:", file, fileList);
      // 处理文件上传到本地
      const reader = new FileReader();
      reader.onload = (e) => {
        // 处理文件内容
        const binary = e.target.result;
        _this.fileBuff = binary;
        // 在这里你可以将文件内容保存到本地或进行其他操作
      };
      reader.readAsArrayBuffer(file.raw); // 读取文件内容
    },
    // excel 解析
   async readExcelFileUpload() {
      let _this = this;
      this.loading = true;
      const binary = _this.fileBuff;
      if(!binary){
        this.$message.warning('上传报价单');
        _this.loading = false;
        return;
      }
      const workbook = new ExcelJS.Workbook();
     workbook.xlsx.load(binary).then(() => {
       this.bjdModelInfo.sheetList = [];
       workbook.eachSheet(function(worksheet, sheetId) {
         let obj = {code: sheetId, name: worksheet.name};
         _this.bjdModelInfo.sheetList.push(obj);
       });
       if(_this.bjdModelInfo.sheetList.length === 1){
         const worksheet = workbook.getWorksheet(_this.bjdModelInfo.sheetList[0].code); // 获取第一个工作表
         let cellA4Value = ''; // 获取用户代码
         if(typeof worksheet.getCell("A4").value  != "object"){
           // cellA4Value = worksheet.getCell("A4").value.match(/[(（](.*?)[)）]/)[1]; // 获取指定单元格数据
           cellA4Value = _this.extractBracketContent(worksheet.getCell("A4").value)[0]; // 获取指定单元格数据
         }else {
           let str = worksheet.getCell("A4").value.richText.map(e=> e.text).join('');
           cellA4Value = _this.extractBracketContent(str)[0]; // 获取指定单元格数据
         }
         // location名称
         let locationName = _this.fileInfo.location === 'CN'?'国内直发':'海外仓';
         // 1 先遍历每一行 以此得到所需表格数据
         let endRowNums = 0;
         try {
           worksheet.eachRow({ includeEmpty: true }, function(row, rowNumber) {
             row.values.forEach(e => {
               if (e === "This quotation is based on the basic packaging. If you change or upgrade the packaging, the cost needs to be updated." || e === "This quotation does not include remote area charges. Orders in remote areas are subject to additional charges.") {
                 throw new Error(JSON.stringify({'end': rowNumber}));
               }
             });
           })
         }
         catch(error){
           const errObj = JSON.parse(error.message);
           endRowNums = errObj.end - 1;
         }
         // 循环单元格 处理公式为 sharedFormula 的值获取
         worksheet.eachRow({ includeEmpty: true }, (row, rowNumber) => {
           row.eachCell({ includeEmpty: true }, (cell, colNumber) => {
             if (cell.type === ExcelJS.ValueType.Formula) {
               const realValue = cell.result;
               // console.log(`${cell.address} 公式: ${cell.formula} => 结果: ${realValue}`);
               cell.value = realValue;
             }
           });
         });


         // if(this.fileInfo.location !== 'CN'){
         //   worksheet.eachRow({ includeEmpty: true }, function(row, rowNumber) {
         //     row.values.forEach(e => {
         //       if (e === "This quotation is based on the basic packaging. If you change or upgrade the packaging, the cost needs to be updated." || e === "This quotation does not include remote area charges. Orders in remote areas are subject to additional charges.") {
         //         throw new Error(JSON.stringify({'end': rowNumber}));
         //       }
         //     });
         //   })
         // }


         // 所需数据的行区间
         let startHeadNums = _this.fileInfo.location === 'CN'?6:6; // 开始行 国内为7行 国外是8行
         let headData = worksheet.getRow(startHeadNums).values.filter(e => {
           return e;
         });
         const regex2 =  /（(.*?)）|\((.*?)\)/g;
         headData.forEach((e, i) => {
           if(typeof e !== 'string'){
             e = e+'';
           }
           headData[i] = e.replace(/\s+/g, "_");
           const result = headData[i].replace(regex2, (match, p1, p2) => {
             const content = p1 || p2; // 提取中文或英文括号内的内容
             return `(${content.replace(/_/g, '')})`; // 去除下划线并返回处理后的内容
           });
           headData[i] = result.toLocaleLowerCase();
         });
         // 在第一行插入location 表头
         const tableData = [];
         let startRowNums = _this.fileInfo.location === 'CN'?7:8; // 开始行 国内为7行 国外是8行
         for (let i = startRowNums; i <= endRowNums; i++) {
           let rowList = worksheet.getRow(i).values || '';
           let obj = {};
           for (let j = 0; j < headData.length; j++) {
             let m = headData[j];
             obj[m] = rowList[j+1];
             // for(let k = 0; k < .length; k++){
             //     let n = rowList[k];
             //
             // }
           }
           tableData.push(obj);
         }
         _this.exportFilteredData(headData, tableData, cellA4Value, locationName);
       }else {
         _this.bjdModelInfo.binary = _this.fileBuff;
         let t = setTimeout(()=>{
           clearTimeout(t);
           _this.bjdModelInfo.show = true;
         },200)
       }
        // 可以在这里处理数据，例如显示在表格中或发送到后端
      }).catch((error) => {
        console.error("Error loading workbook:", error);
        _this.$message.error(`"Error loading workbook:", ${error}`);
        _this.loading = false;
      });
    },
    readExcelFile() {
      let _this = this;
      const fileInput = document.getElementById("excelFileInput");
      const file = fileInput.files[0];
      if (!file) {
        alert("请选择一个 Excel 文件");
        return;
      }

      const reader = new FileReader();
      reader.onload = function(e) {
        const binary = e.target.result;
        const workbook = new ExcelJS.Workbook();
        workbook.xlsx.load(binary).then(() => {
          const worksheet = workbook.getWorksheet(1); // 获取第一个工作表
          const cellA4Value = worksheet.getCell("A4").value.match(/\((.*?)\)/)[1]; // 获取指定单元格数据

          // 1 先遍历每一行 以此得到所需表格数据
          let endRowNums = 0;
          worksheet.eachRow({ includeEmpty: true }, function(row, rowNumber) {
            try {
              row.values.forEach(e => {
                if (e === "This quotation is based on the basic packaging. If you change or upgrade the packaging, the cost needs to be updated.") {
                  throw new Error("end");
                }
              });
            } catch (e) {
              endRowNums = rowNumber - 1;
            }
          });
          // 所需数据的行区间
          let headData = worksheet.getRow(6).values.filter(e => {
            return e;
          });
          headData.forEach((e, i) => {
            headData[i] = e.replace(/\s+/g, "_");
          });
          const tableData = [];
          for (let i = 7; i <= endRowNums; i++) {
            let rowList = worksheet.getRow(i).values || '';
            let obj = {};
            for (let j = 0; j < headData.length; j++) {
              let m = headData[j].toLocaleLowerCase(); // 统一转为小写
              obj[m] = rowList[j+1];
            }
            tableData.push(obj);
          }
          _this.exportFilteredData(headData, tableData, cellA4Value);
          // 可以在这里处理数据，例如显示在表格中或发送到后端
        }).catch((error) => {
          console.error("Error loading workbook:", error);
        });
      };
      reader.readAsArrayBuffer(file);
    },
    exportFilteredData(headCloum, data, cellA4Value, locationName) {

      let _this = this;
      let headData = [
        {
          header: "location",
          key: "location",
          width: 14
        },
        {
          header: "商品信息",
          key: "spInfo",
          width: 14
        },
        {
          header: "发货渠道",
          key: "shipping_channel",
          width: 14
        },
        {
          header: '重量',
          key: 'weight_(kg)',
          width: 14
        },
        {
          header: "国家代码",
          key: "shipping_country",
          width: 14
        },
        {
          header: "邮编",
          key: "YB",
          width: 14
        },
        {
          header: "币种",
          key: "USD",
          width: 14
        },
        {
          header: "产品费",
          key: "product_price",
          width: 14
        },
        {
          header: "打包费",
          key: "packing_fee",
          width: 14
        },
        {
          header: "操作费",
          key: "operating_cost",
          width: 14
        },
        {
          header: "操作费",
          key: "processing_fee",
          width: 14
        },
        {
          header: "续件费",
          key: "renewal_fee",
          width: 14
        },
        {
          header: "定制费",
          key: "operation_fee",
          width: 14
        },
        {
          header: "税费",
          key: "tax",
          width: 14
        },
        {
          header: "税费",
          key: "tax_fee",
          width: 14
        },
        {
          header: "运费",
          key: "shipping_fee",
          width: 14
        },
        {
          header: "US overseas warehouse shipping to end customers",
          key: "us_overseas_warehouse_shipping_to_end_customers",
          width: 14
        },
        {
          header: "退件费",
          key: "return_fee",
          width: 14
        },

      ];
      const contryASC = getCountryPartition();
      data.forEach((e)=>{
        e.USD = '';
        e.YB = '';
        e.product_price = e.product_price === '/'?'':e.product_price;
        if(typeof e.product_price === 'object'){
          e.product_price = e.product_price?e.product_price.result:0;
        }
      });
      // 处理表格数据 当rowkey = number 时如果是数字需要拼接K + 数字
      let regex = /\d+(\.\d+)?/g; // 匹配数字
      for (let i = 0; i < data.length; i++) {
        let row = data[i];
        row.number = row.number + '';
        // 数量当默认excel列 有* 号时 自动取值 *后面数字
        if(row.quantity && typeof row.quantity === 'number'){
          row.quantity = row.quantity + 'pc';
        }
        // 当出现如k1 + k2时候才分为两条 注意: 此刻Quantity也要切分
        if(row.number.split('+').length > 1){
          let dst = row.number.split('+');
          dst.forEach((e,i) =>{
            if (!isNaN(e)) {
              dst[i] = cellA4Value +"K" + e;
            }else {
              dst[i] = cellA4Value + e;
            }
          })
          row.number = dst.join('+');
        }else {
          if (typeof Number(row.number) === "number") {
            row.number = cellA4Value + (row.number.indexOf('K') != -1?'':'K') + row.number;
          }else {
            row.number = cellA4Value + row.number;
          }
        }

        // 国家有UK的自动替换成GB 国家是AU1、AU2、AU3、AU4的，统一设置为国家为AU,邮编为对应的AU1、AU2、AU3、AU4
        if(row.shipping_country && typeof row.shipping_country === 'string'){
          if(row.shipping_country.indexOf('-') != -1){
            row.shipping_country = row.shipping_country.replace('-', '');
          }
          if( row.shipping_country.indexOf('UK') != -1){
          row.shipping_country = 'GB';
          }

          Object.keys(contryASC).forEach((e)=>{
            if(row.shipping_country.includes(e)){
              if(row.shipping_country){
                const flag =  /\d/.test(row.shipping_country);
                if(flag){
                  row.YB = row.shipping_country;
                }
              }
                row.shipping_country = e;
            }
          })

        }

        // 数据基础格式为f5 \n (（6-12 workdays）)
        if(typeof row.shipping_channel != 'object'){
          const rsl = /\n|\s/;
          if(row.shipping_channel){
            row.shipping_channel = row.shipping_channel.split(rsl)[0].match(/\((.*?)\)/)?row.shipping_channel.split(rsl)[0].match(/\((.*?)\)/)[1]: row.shipping_channel.split(rsl)[0];
          }else {
            row.shipping_channel="";
          }
        }else if(row.shipping_channel && row.shipping_channel.result){
          const rsl = /\n|\s/;
          row.shipping_channel = row.shipping_channel.result.split(rsl)[0].match(/\((.*?)\)/)?row.shipping_channel.result.split(rsl)[0].match(/\((.*?)\)/)[1]: row.shipping_channel.result.split(rsl)[0];
        }else {
          if(row.shipping_channel){
            row.shipping_channel = row.shipping_channel.richText.map(e=> e.text.replace(/\s+/g, '\n')).join('');
            let obnewRowShip = row.shipping_channel.split('\n').filter(e=> e != '');
            row.shipping_channel = obnewRowShip[0].match(/\((.*?)\)/)?obnewRowShip[0].match(/\((.*?)\)/)[1]: obnewRowShip[0];
          }else {
            row.shipping_channel = '';
          }
        }

        // 处理定制费
        if(row.operation_fee && typeof row.operation_fee === 'object'){
          row.operation_fee = (row.operation_fee && row.operation_fee.result) ? (Math.round(row.operation_fee.result * 100) / 100) : 0;
        }else{
          row.operation_fee = (row.operation_fee) ? (Math.round(row.operation_fee * 100) / 100) : 0;
        }

        // row.shipping_fee = (row.shipping_fee && row.shipping_fee.result) ? row.shipping_fee.result.toFixed(2) : 0; // Math.round(num * 100) / 100

        if(row.shipping_fee && typeof row.shipping_fee === 'object'){
          row.shipping_fee = (row.shipping_fee && row.shipping_fee.result) ? (Math.round(row.shipping_fee.result * 100) / 100) : 0;
        }else{
          row.shipping_fee = (row.shipping_fee) ? (Math.round(row.shipping_fee * 100) / 100) : 0;
        }

        // 处理Quantity 数量 有/ 如1box/2pacs时 自动去/后面的值; 否则直接取数字
        if (row.quantity && typeof row.quantity === 'string' && row.quantity.indexOf("/") !== -1 ) {
          let datstr = row.quantity.split("/")[1];
          if(datstr.includes('box') || datstr.includes('bag') || datstr.includes('boxes')){
            let strdae =  row.quantity.split("/")[0];
            row.quantity = strdae?(strdae.match(regex)?strdae.match(regex).join('+'):''):'';
          }else {
            row.quantity = datstr?datstr.match(regex).join('+'):'';
          }

        }else if(row.quantity && typeof row.quantity === 'string' && row.quantity.indexOf("+") !== -1){
          let datstr = row.quantity.split("+")[1];
          row.quantity = datstr?datstr.match(regex).join('+'):'';
        }else if(row.quantity && typeof row.quantity === 'object'){
          let strobj = row.quantity.richText?row.quantity.richText[0].text : '';
          row.quantity = strobj?strobj.match(regex).join('+'):'';
        } else {
          row.quantity = row.quantity?(row.quantity.match(regex)?row.quantity.match(regex).join('+'):''):'';
        }

        if(row.number.split('+').length > 1){
          let dstnumber = row.number.split('+');
          let dstquantity = row.quantity.split('+');
          if(dstquantity.length > 1 && dstnumber.length === dstquantity.length){
            dstnumber.forEach((e, i)=>{
              let iteme = e + '';
              if(iteme.indexOf('*') === -1){
                dstnumber[i] = e + "*" + dstquantity[i];
              }else {
                dstnumber[i] = e;
              }
            })
          }
          if(dstnumber.length > 1 && dstquantity.length === 1){
            dstnumber.forEach((e, i)=>{
              let iteme = e + '';
              if(iteme.indexOf('*') === -1){
                dstnumber[i] = e + "*" + dstquantity;
              }else {
                dstnumber[i] = e;
              }
            })
          }
          row.number = dstnumber.join(';');
          row.spInfo = row.number;
        }else {
          let iteme = row.number + '';
          row.spInfo = row.number + "*" + row.quantity;
          if(iteme.indexOf('*') === -1){
            row.spInfo = row.number + "*" + row.quantity;
          }else {
            row.spInfo = row.number;
          }
        }

        if(row.tax && typeof row.tax === 'object'){
          if(row.tax.formula){
            if(row.tax.formula.includes('ROUND')){
              row.tax = row.tax.result?(Math.round(eval(row.tax.result) * 100) / 100):0;
            }else {
              row.tax = row.tax.formula?(Math.round(eval(row.tax.formula) * 100) / 100):0;
            }
          }

        }

        // 处理重量 当weight 和 volum都有值时,判断取最大,
        if(row['weight_(kg)'] && row['volume_(kg)']){
          let weightStr = row['weight_(kg)'];
          let volumeStr = row['volume_(kg)'];

           if(typeof row['weight_(kg)'] === 'object'){
             weightStr = row['weight_(kg)'].result?row['weight_(kg)'].result:(row['weight_(kg)'].richText?row['weight_(kg)'].richText[0].text:0);
           }
           if(typeof row['volume_(kg)'] === 'object'){
             volumeStr = row['volume_(kg)'].result?row['volume_(kg)'].result:(row['volume_(kg)'].richText?row['volume_(kg)'].richText[0].text:0);
           }else{
             volumeStr = row['volume_(kg)']?(row['volume_(kg)'].toString().trim().indexOf('/') !== -1?0:row['volume_(kg)']):0;
           }
          row['weight_(kg)'] = Number(weightStr) > Number(volumeStr) ? weightStr : volumeStr;
        }


        Object.keys(row).forEach((e) => {
          if(typeof row[e] === 'object'){
            if(row[e] && row[e].result && typeof row[e].result === 'number'){
              // row[e] = row[e].result.toFixed(2) || 0;
              row[e] = (Math.round(row[e].result * 100) / 100) || 0;
            }
          }
        })


      }

      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet("sheet1");
      // 定义表头
      worksheet.columns = headData;
      let dataEndRes = [];
      data.forEach((e) => {
        let obj = {};
        headData.forEach((item) => {
          if(item.key === 'location'){
            obj[item.key] = locationName;
          }else {
            obj[item.key] = e[item.key];
          }
        });
        dataEndRes.push(obj)
      });
      // 去重(数组对象属性全等)
      let cosarrtable = _this.unique(dataEndRes);
      cosarrtable.forEach(obj=>{
        worksheet.addRow(obj);
      })
      console.log(headCloum, data);
      // return
      console.log(cosarrtable, '生成tableData');
      // 导出文件
      workbook.xlsx.writeBuffer().then(buffer => {
        const blob = new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        let lenName = _this.fileInfo.name.split('.');
        let fileNm = lenName.splice(0, lenName.length - 1);
        a.download =  _this.fileInfo.name? "报价单" + fileNm + '.xlsx'  : 'fixedPrice_data.xlsx';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
        _this.loading = false;
        _this.bjdModelInfo.binary = null;
      }).catch(err=>{
        console.error(err);
        _this.$message.error(err);
      });
    },
    // 去重数组
    unique(array) {
      return  array.filter((row, index, arr) => {
        // 查找数组中是否有与当前对象属性完全相同的对象
        return arr.findIndex(item => JSON.stringify(item) === JSON.stringify(row)) === index;
      });
    },
/************************** html 转excel ********************************/
    // html 转excel
    handleBeforeUploadByHtml(file){
      this.fileInfoByHtml.name = file.name;
      return true; // 返回 false 可以停止上传
},
    handleChangeByHtml(file){
      let _this = this;
      // 处理文件上传到本地
      const reader = new FileReader();
      reader.onload = (e) => {
        const binary = e.target.result;
        _this.fileInfoByHtml.fileBuff = binary;
      };
      reader.readAsArrayBuffer(file.raw); // 读取文件内容
    },
    async exportToExcel() {
      let _this = this;
      var fileInput = document.getElementById("htmlFileInput");
      var file = fileInput.files[0];
      if (!file) {
        alert("请选择一个 HTML 文件");
        return;
      }
      _this.loading = true;
      var reader = new FileReader();
      reader.onload = async function(e) {
        var htmlContent = e.target.result;
        var parser = new DOMParser();
        var doc = parser.parseFromString(htmlContent, "text/html");
        var table = doc.querySelector("table");
        // 判断当前文件是普通的html文件还是vue文件
        if(!table){
          var script = doc.getElementsByTagName("script")[2].innerHTML;
          let abc = script.replace(/[\r\n]/g, '').replace(/ /g, '').replace('new Vue', '');
          let start = abc.search(/return/);
          let endstar = abc.search(/methods/) - 2;
          let strsaaaaaa = abc.substring(start,endstar).replace('return', '');
          let dataParams = eval('(' + strsaaaaaa + ')');
          const tableDataParamsObj = dataParams.tableData;
          for (let i in tableDataParamsObj) {
            const tableDataParams = tableDataParamsObj[i];
            // 如果productInfo 相同 把pic 图片 合并到一行中
            for (let i = 0; i < tableDataParams.length; i++) {
              if (i > 0) {
                let row = tableDataParams[i];
                // 获取上一行的数据
                const prevRow = tableDataParams[i - 1];
                if (row.productInfo === prevRow.productInfo) {
                  // 判断前一条数据中是否包含了当前图片地址
                  let prevImgList = prevRow.pic.split(",");
                  let rowImgList = row.pic.split(",");
                  let arr1 = rowImgList.concat(prevImgList);
                  let arr2 = arr1.filter((item, index) => arr1.indexOf(item) === index);
                  row.pic = arr2.join(",");
                  prevRow.pic = arr2.join(",");
                }
              }
            }
            // await  _this.creatExcelByVue(tableDataParams)
            // ?x-oss-process=image/resize,不得>= 200w和h, 当域名为https://cdn.shopify.com/ 宽高配置用width&height
            const proxyList = ["cdn.shopify.com", "zjj29v5.eccang.com"];
            const whiteImgList = []; // 不处理

            const imgTasks = [];

            tableDataParams.forEach((e) => {
              e.gmtModified = e.gmtModified.substring(0, 10);
              console.log('e.pic-------:',e.pic);
              if(e.pic){
                let pclist = e.pic.split(",");
                pclist.forEach((it, i) => {
                  if (it && it.includes("/noimg")) {
                    it = "";
                  }
                  if(it && it === 'null'){
                    it = ''
                  }
                  const containsAny = proxyList.some(item => it.includes(item));
                  const whiteImgObj = whiteImgList.some(item => it.includes(item));
                  if (it.indexOf("?") === -1) {
                    if (containsAny) {
                      pclist[i] = it ? it + "?width=300&height300" : "";
                    } else if(whiteImgObj) {
                      pclist[i] = it ? it : "";
                    }else{
                      pclist[i] = it ? it + "?x-oss-process=image/resize,m_pad,w_300,h_300" : "";
                    }
                  } else {
                    if (containsAny) {
                      pclist[i] = it ? it.split("?")[0] + "?width=300&height300" : "";
                    }else if(whiteImgObj){
                      pclist[i] = it ? it.split("?")[0] : "";
                    } else {
                      pclist[i] = it ? it.split("?")[0] + "?x-oss-process=image/resize,m_pad,w_300,h_300" : "";
                    }
                  }
                });
                pclist = pclist.filter(x => x);
                e.pic = pclist.join(";");
                const pclist2 = e.pic.split(";");
                imgTasks.push(_this.getImgsAsync(pclist2, e));
              }
            });
            // 等所有图片加载并合成完毕后，再生成 Excel，避免第一次因网络慢导致 pic 还是 URL 被清空
            await Promise.all(imgTasks);
            await _this.creatExcelByVue(tableDataParams);
          }

        }else {
          await _this.createExcelWithImages(table);
        }
      };
      reader.readAsText(file);
    },
    async createExcelWithImages(table) {
      let _this = this;
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet("Sheet1");

      // 获取特定行并设置行高
      let lengs = table.rows.length; // 包含head_row 0, body_row
      for (let i = 1; i < lengs; i++) {
        const row = worksheet.getRow((i + 1));
        row.height = 110; // 设置第5行的高度为42.5
      }
      // 循环html表头获取图片位置 增加图片列的整体宽度
      for (let row of table.rows) {
        if(row.rowIndex === 0){
          for (let cell of row.cells){
            if(cell.textContent === '图片' || cell.textContent === 'img'){
              let colNum = cell.cellIndex + 1;
              worksheet.getColumn(colNum).width = 80;
            }
          }
        }
      }
      // 遍历表格行和列
      for (let row of table.rows) {
        for (let cell of row.cells) {
          const imgElementList = cell.querySelectorAll("img");
          if (imgElementList.length > 0) {
            const cellObjs = {pic: null, imgList: []};
            for(let i = 0; i < imgElementList.length; i++){
              let imgElement = imgElementList[i];
              const imgSrc = imgElement.src;
              if (imgSrc !== "http://zjj29v5.eccang.com/images/base/noimg.jpg") {
                cellObjs.imgList.push(imgSrc);

              }
            }
           const imgbase64 = await _this.urlToBase64(cellObjs.imgList);
            if(imgbase64){
              const imageId = workbook.addImage({
                base64: imgbase64,
                extension: "png"
              });
              worksheet.addImage(imageId, {
                tl: {
                  col: cell.cellIndex,
                  row: row.rowIndex ,
                },
                ext: {
                  width: 100 * (imgElementList.length?imgElementList.length:1),
                  height: 100
                },
                editAs: "oneCell"
              });
            }
          } else {
            worksheet.getCell(row.rowIndex + 1, cell.cellIndex + 1).value = cell.textContent;
          }
        }
      }

      workbook.xlsx.writeBuffer().then(buffer => {
        _this.loading = false;
        const blob = new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        let lenName = _this.fileInfo.name.split('.');
        let fileNm = lenName.splice(0, lenName.length - 1);
        a.download =  _this.fileInfo.name? "htmlTo" + fileNm + '.xlsx'  : 'htmlToExcel.xlsx';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
        _this.loading = false;
      }).catch(err=>{
        console.error(err);
        _this.loading = false;
        _this.$message.error(err);
      });

      // 导出 Excel 文件
      // const buffer = await workbook.xlsx.writeBuffer();
      // const blob = new Blob([buffer], { type: "application/octet-stream" });
      // const url = window.URL.createObjectURL(blob);
      // const a = document.createElement("a");
      // a.href = url;
      // a.download = "output.xlsx";
      // document.body.appendChild(a);
      // a.click();
      // document.body.removeChild(a);
      // window.URL.revokeObjectURL(url);
    },
    // vue 框架导出
    async creatExcelByVue(list){
      const headerKeyByKey = {
        "productInfo": "Product",
        "pic": "Pic",
        "productCost": "Product Price",
        "customizedCost": "Customization Fee",
        "packingCost": "Packing Fee",
        "countryCode": "Shipping Country",
        "smCode": "Shipping Channel",
        "tax": "TAX",
        "shippingCost": "Shipping Fee",
        "totalCost": "Total Fee",
        "gmtModified": "Modification"
      };
      const currencySymbolColumns = ['productCost', 'customizedCost', 'packingCost', 'shippingCost', 'totalCost', 'tax'];
      let _this = this;
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet("Sheet1");
      // worksheet.getColumn("AE").width = 80;

      // 获取特定行并设置行高
      let lengs = list.length; // 包含head_row 0, body_row
      const headData = [];
      Object.keys(headerKeyByKey).forEach((key) => {
        headData.push({
          header: headerKeyByKey[key], // 展示内容
          key: key, //映射键值
          width: 20,
        })
      })
      worksheet.columns = headData;
      const tableListRows = []; //表格插入数据
      list.forEach((obj) => {
        let item = {};
        const symbol = _this.currencySymbols[obj.currency] || '';
        Object.keys(headerKeyByKey).forEach((keys)=>{
          if(currencySymbolColumns.includes(keys) && obj[keys] !== undefined && obj[keys] !== null && obj[keys] !== ''){
            item[keys] = symbol + obj[keys];
          } else {
            item[keys] = obj[keys];
          }
        })
        tableListRows.push(item)
      })
      console.table(tableListRows);
      tableListRows.forEach(obj=>{
        // 处理obj中 pic转化失败的为 '';
        if(obj.pic && obj.pic.indexOf('base64') === -1){
          obj.pic = '';
        }
        worksheet.addRow(obj);
      })
      for (let i = 0; i < (lengs + 1); i++) {
        if(i === 0){
          const row = worksheet.getRow(1);
          row.font = {  size: 12, bold: true };
          row.height = 40;
        }else {
          const row = worksheet.getRow((i + 1));
          row.height = 40;
        }

      }

      // 进行单元格合并字段
      const mergeColumns = ['productInfo', 'pic','productCost', 'customizedCost', 'packingCost']; // pic图片因为是插入图片 所以其value 为空; 合并使用productInfo
      const mergeRows = {};
      const sheetAZ = [];
      worksheet.eachRow((row, rowNumber) => {
        row.eachCell((cells, colNumber) => {
          if (rowNumber > 2 && cells._column._key === 'productInfo') {
            const prevRow = worksheet.getRow(rowNumber - 1);
            const prevCell = prevRow.getCell(colNumber);
            if(prevCell.value === cells.value){
              prevRow.ismergum = `${cells.value}798`; // 如果是合并单元格 添加合并标记
              row.ismergum = `${cells.value}798`; // 如果是合并单元格 添加合并标记
              row._cells.forEach(ue=>{
                if(mergeColumns.includes(ue._column._key)){
                    let letters = ue._column._key + '_' + (ue.address.match(/[a-zA-Z]+/g).join(''));
                   if(!sheetAZ.includes(letters)){
                     sheetAZ.push(letters);
                   }
                }
              })
              // 按开始行，开始列，结束行，结束列合并（相当于 K10:M12）
              let str = cells.value+ '_' + cells.address.match(/[a-zA-Z]+/g).join('');
              if(!mergeRows[str]){
                mergeRows[str] = [];
              }
              mergeRows[str].push(prevCell.row, cells.row);
              // worksheet.mergeCells(prevCell.address + ':' +cells.address);
            }
          }
        });
      });

      // 单元格样式和插入图片 如果合并单元格 只在第一个坐标位置插入

      /***
       mergeRows:{
         prodectInfo_C: [1,2,4]
       }

       sheetAZ: ['productInfo_C', 'pic_D']

       ****/
      let leterCellList = []; // 包含pic图片的cell集合
      // console.log(mergeRows, sheetAZ, '合并');
      Object.keys(mergeRows).forEach(e=>{
        let arrs = mergeRows[e];
        if(arrs.length > 0){
          let start = arrs[0];
          let ends = arrs[arrs.length - 1]
          sheetAZ.forEach((us)=>{
            let letterStr = us.split('_');
            let str = letterStr[0];
            let letter = letterStr[letterStr.length - 1]
            if(str === 'pic'){
              const lensing = [...new Set(arrs)].length; // 重复行数
              let pzxy = us.split('_').pop() + start;
              // let px = us.split('_').pop();
              let cells = worksheet.getCell(pzxy);
                if(cells.value){
                  let imageId = workbook.addImage({
                    base64: cells.value,
                    extension: 'png'
                  });
                  let rowIndex = cells._column._number;
                  worksheet.addImage(imageId, {
                    tl: { col: rowIndex  - 0.7, row: start + (lensing > 4?(0.3 * lensing) : (-0.2 * lensing)) },
                    ext: { width: 120, height: 80 },
                    editAs: 'oneCell'
                  });
                }
              // worksheet.addImage(imageId, `'${px + start}:${px + start}'`);
              for(let i = start; i <= ends; i++){
                let celxy = letter + i;
                leterCellList.push(celxy);
                worksheet.getCell(celxy).value = '';
              }

            }

          })
        }

      })
      // excel 表格样式
      worksheet.eachRow((row, rowNumber) => {
        row.eachCell((cell, colNumber) => {
          cell.alignment = {
            horizontal: 'center',
            vertical: 'middle',
            wrapText: true
          };
          cell.border = {
            top: { style: 'thin', color: { argb: 'F5B48C' } }, // 黑色
            left: { style: 'thin', color: { argb: 'F5B48C' } },
            bottom: { style: 'thin', color: { argb: 'F5B48C' } },
            right: { style: 'thin', color: { argb: 'F5B48C' } }
          };
          if(!leterCellList.includes(cell.address) && cell._column._key === 'pic' && rowNumber > 1){
            if(cell.value){
              let imageId = workbook.addImage({
                base64: cell.value,
                extension: 'png'
              });
              // console.log(colNumber, rowNumber, 'ct');
              worksheet.addImage(imageId, {
                tl: { col: colNumber  - 0.7, row: rowNumber - 0.8 },
                ext: { width: 120, height: 80 },
                editAs: 'oneCell'
              });
              cell.value = '';
            }

          }

        });
      });
      // // 合并单元格
      Object.keys(mergeRows).forEach(e=>{
        let arrs = mergeRows[e];
        if(arrs.length > 0){
          let start = arrs[0];
          let ends = arrs[arrs.length - 1];
          sheetAZ.forEach((us)=>{
            let pxArr = us.split('_');
            let px = us.split('_')[pxArr.length - 1];
            worksheet.mergeCells(`'${px + start}:${px + ends}'`);
          })
        }
      })
      // 处理合并行时候 高度不设定， 独立行高度适配图片高度
      worksheet.eachRow((row, rowNumber) => {
        if(rowNumber > 1 && !row.ismergum){
          row.height = 80;
        }
      })
      // 导出 Excel 文件
      _this.loading = false;
      const buffer = await workbook.xlsx.writeBuffer();
      const blob = new Blob([buffer], { type: "application/octet-stream" });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "htmlToExcel.xlsx";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);

    },
    async urlToBase64(urlList) {
      if (!urlList || urlList.length === 0) {
        return null;
      }
      const obj = { pic: null };
      await this.getImgsAsync(urlList, obj, 'isImgWidth');
      return obj.pic;
    },
    // 图片合成（原方法，保留以兼容已有调用）
   getImgs(list, row, isImgWidth){
      let _this = this;
      let images = [];
      let loadedCount = 0;
      list.forEach((url, index) => {
        if(url){
          const img = new Image();
          img.crossOrigin = 'anonymous';
          img.referrerPolicy = 'no-referrer';
          img.onload = () => {
            images[index] = img;
            loadedCount++;
            if (loadedCount === list.length) {
              _this.combineImages(images, row, isImgWidth);
            }
          };
          img.onerror = ()=>{
            console.log(img, 'onerror');
            delete images[index];
          }
          img.src = url;
        }
      });
    },
    // 异步版本：返回 Promise，等所有图片（成功或失败）都处理完后再合成。
    // 仅用于 HTML 转 Excel 流程，避免 onerror 卡死、以及外部用 setTimeout 等候导致首次没图。
    getImgsAsync(list, row, isImgWidth){
      let _this = this;
      const validList = (list || []).filter(u => !!u);
      if(validList.length === 0){
        return Promise.resolve();
      }
      return new Promise((resolve) => {
        const images = [];
        let finishedCount = 0;
        const done = () => {
          finishedCount++;
          if (finishedCount === validList.length) {
            const successImgs = images.filter(Boolean);
            if (successImgs.length > 0) {
              _this.combineImages(successImgs, row, isImgWidth);
            }
            resolve();
          }
        };
        validList.forEach((url, index) => {
          const img = new Image();
          img.crossOrigin = 'anonymous';
          img.referrerPolicy = 'no-referrer';
          img.onload = () => {
            images[index] = img;
            done();
          };
          img.onerror = () => {
            console.warn('image load error:', url);
            done();
          };
          img.src = url;
        });
      });
    },
    /** 图片合成 **/
    combineImages(images,row,isImgWidth){
      let _this = this;
      // 创建一个 canvas 元素 默认一列3个 行数自动判定
      let len = images.length;
      if(len === 0){
        return;
      }
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      // 设置画布大小（这里假设所有图片都是相同大小的正方形）
      let gridNum = len >= 3?3:len; // 宫格排列数 三列
      let gutterNum = 10; // 宫格间隔大小
      let cpy = Math.ceil(len/gridNum) // 行数;
      const imageSizeX = isImgWidth?images[0].width:300; // 或者使用 images[0].height，取决于图片的尺寸
      const imageSizeY = isImgWidth?images[0].height:300; // 或者使用 images[0].height，取决于图片
      // 的尺寸
      canvas.width = imageSizeX * gridNum + gridNum * gutterNum; // 假设合成后的图片是 2x2 的网格
      canvas.height = imageSizeY * cpy + cpy * gutterNum;
      images.forEach((e, i)=>{
          let py = Math.floor(i / gridNum);
          let px = Math.floor(i % gridNum);
          if(e.width !== imageSizeX || e.height !== imageSizeY){
            const scale = Math.min(imageSizeX / e.width, imageSizeY / e.height);
            const resizedWidth = e.width * scale;
            const resizedHeight = e.height * scale;
            ctx.drawImage(
              e,
              imageSizeX * px + px * gutterNum,
              imageSizeY * py + py * gutterNum,
              resizedWidth,
              resizedHeight
            );
          }else {
            ctx.drawImage(
              e,
              imageSizeX * px + px * gutterNum,
              imageSizeY * py + py * gutterNum
            );
          }
      })
      // 将合成后的图片导出为新的图片地址
      const combinedImageUrl = canvas.toDataURL('image/png');

      // 输出合成后的图片地址
      row.pic = combinedImageUrl;
    },
    /************************** excel图片转换 ********************************/
    handleBeforeUploadToImg(file){
      this.fileInfoToImg.name = file.name;
      return true; // 返回 false 可以停止上传
    },
    handleChangeToImg(file){
      let _this = this;
      // 处理文件上传到本地
      const reader = new FileReader();
      reader.onload = (e) => {
        // 处理文件内容
        const binary = e.target.result;
        _this.fileInfoToImg.fileBuffToImg = binary;
        // 在这里你可以将文件内容保存到本地或进行其他操作
      };
      reader.readAsArrayBuffer(file.raw); // 读取文件内容
    },
   async readExcelFileUploadToImg(){
      let _this = this;
      this.loading = true;
      const binary = _this.fileInfoToImg.fileBuffToImg;
      if(!binary){
        this.$message.warning('上传excel');
        _this.loading = false;
        return;
      }
      const workbook = new ExcelJS.Workbook();
      try {
        await workbook.xlsx.load(binary);
        const worksheet = workbook.getWorksheet(1); // 获取第一个工作表
        let cloumNumber = null;
        worksheet.eachRow({ includeEmpty: true }, async function(row, rowNumber) {
          if(rowNumber === 1){
            row.eachCell({ includeEmpty: true }, function(cell, colNumber) {
              try {
                if(cell.value === 'img' || cell.value === '图片'){
                  throw new Error(false)
                }
              }
              catch (e){
                cloumNumber = cell.col;
              }
            })
          }
        });
        if(!cloumNumber){
          _this.$message.warning('没有找到img列');
        }else{
          const dobCol = worksheet.getColumn(cloumNumber);
          // 遍历此列中的所有当前单元格，包括空单元格
          dobCol.eachCell({ includeEmpty: true },  async function(cell, cellNumber) {
            // cell.value 如果为obj 取 text
            let rowNumber = cell._row._number;
            if(cellNumber > 1){
              let cellValue = (typeof cell.value === 'object' && cell.value !== null) ? cell.value.text : cell.value;
              console.log(cellValue, '获取需要转换的图片');
             if(cellValue){
               const img = new Image();
               img.crossOrigin = 'anonymous';
               img.referrerPolicy = 'no-referrer';
               img.src = cellValue;
               // document.getElementsByTagName('body')[0].append(img);
               img.onload =  async function() {
                 cell.value = await _this.combineImages2([img]);
               }
             }

            }
          });
        }
        let t = setTimeout(()=>{
          clearTimeout(t);
          let tableData = [];
          let headData = [];
          worksheet.eachRow({ includeEmpty: true }, function(row, rowNumber) {
            if(rowNumber === 1){
              headData =  worksheet.getRow(1).values.filter(e => {
                return e;
              })
            }
          if(rowNumber > 1){
            let rowList = worksheet.getRow(rowNumber).values || '';
            let obj = {};
            for (let j = 0; j < headData.length; j++) {
              let m = headData[j];
              obj[m] = rowList[j+1];
            }
            tableData.push(obj);
          }
          })
         _this.creatExcelOutFile(headData,tableData);
        },3000)
      } catch (error) {
        console.error("Error loading workbook:", error);
        _this.$message.error(error);
      }



    },
    combineImages2(images){
      // 创建一个 canvas 元素 默认一列3个 行数自动判定
      let len = images.length;
      if(len === 0){
        return;
      }
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');

      const imageSizeX = images[0].width; // 或者使用 images[0].height，取决于图片的尺寸
      const imageSizeY = images[0].height; // 或者使用 images[0].height，取决于图片
      const maxWidth = 300;
      const maxHeight = 300;

      let width = imageSizeX;
      let height = imageSizeY;
      if (width > maxWidth || height > maxHeight) {
        const ratio = Math.min(maxWidth / width, maxHeight / height);
        width *= ratio;
        height *= ratio;
      }

      // 的尺寸
      canvas.width = width; // 假设合成后的图片是 2x2 的网格
      canvas.height = height;
      images.forEach((e)=>{
        ctx.drawImage(e, 0 , 0 ,width, height);
      })
      // 将合成后的图片导出为新的图片地址
      const combinedImageUrl = canvas.toDataURL('image/png');
      // 输出合成后的图片地址
     return combinedImageUrl;
    },
    async creatExcelOutFile(headData,tableData){
      let _this = this;
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet("sheet1");
      // 定义表头
      //  { header: 'Id', key: 'id', width: 10 },
      let colums = [];
      headData.forEach((item,index)=>{
        let obj = {header: item, key: item, width: (item === 'img')?40:20};
        colums.push(obj);
      })
      worksheet.columns = colums;
      tableData.forEach((item,index)=>{
        worksheet.addRow(item);
      })
      worksheet.eachRow({ includeEmpty: true }, function(row, rowNumber) {
        if(rowNumber > 1){
          row.eachCell({ includeEmpty: true }, function(cell, cellNumber) {
            row.height = 110;

            if(cell._column._key === 'img' && cell.value){
              let rowSpan = cell._row._number;
              let colSpan = cell.col;
              let imageId = workbook.addImage({
                base64: cell.value,
                extension: 'png'
              });
              worksheet.addImage(imageId, {
                tl: { col: colSpan - 1 , row: rowSpan - 1  },
                ext: { width: 110, height: 130 },
                editAs: 'oneCell'
              });
              cell.value = '';
            }
          })
        }
      })
      const buffer = await workbook.xlsx.writeBuffer();
      const blob = new Blob([buffer], { type: "application/octet-stream" });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "excelToImg.xlsx";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      _this.loading = false;
      // workbook.xlsx.writeBuffer().then(buffer => {
      //   const blob = new Blob([buffer], { type: "application/octet-stream" });
      //   const url = window.URL.createObjectURL(blob);
      //   const a = document.createElement("a");
      //   a.href = url;
      //   a.download = "fixedPrice_data.xlsx";
      //   document.body.appendChild(a);
      //   a.click();
      //   document.body.removeChild(a);
      //   window.URL.revokeObjectURL(url);
      //   _this.loading = false;
      // }).catch(err=>{
      //   console.error(err);
      //   _this.loading = false;
      //   _this.$message.error(err);
      // });
    },

    // 报价单excel sheet选择弹框
    handleBjdSubmit(){
      let _this = this;
      if(!_this.bjdModelInfo.sheetId){
        this.$message.warning('请选择要导出的sheet');
        return;
      }
      if(!_this.bjdModelInfo.binary){
        this.$message.error('未获取到excel表信息');
        return;
      }
      const workbook = new ExcelJS.Workbook();
      workbook.xlsx.load(_this.bjdModelInfo.binary).then(() => {
        this.bjdModelInfo.sheetList = [];
        workbook.eachSheet(function(worksheet, sheetId) {
          let obj = {code: sheetId, name: worksheet.name};
          _this.bjdModelInfo.sheetList.push(obj);
        });
        const worksheet = workbook.getWorksheet(_this.bjdModelInfo.sheetId); // 获取第一个工作表
        let cellA4Value = '';
        if(typeof worksheet.getCell("A4").value  != "object"){
          cellA4Value = _this.extractBracketContent(worksheet.getCell("A4").value)[0];
        }else {
          let str = worksheet.getCell("A4").value.richText.map(e=> e.text).join('');
          cellA4Value = _this.extractBracketContent(str)[0]; // 获取指定单元格数据
        }
        let locationName = _this.fileInfo.location === 'CN'?'国内直发':'海外仓';
        // 1 先遍历每一行 以此得到所需表格数据
        let endRowNums = 0;
        try {
          worksheet.eachRow({ includeEmpty: true }, function(row, rowNumber) {
            row.values.forEach(e => {
              if (e === "This quotation is based on the basic packaging. If you change or upgrade the packaging, the cost needs to be updated." || e === "This quotation does not include remote area charges. Orders in remote areas are subject to additional charges.") {
                throw new Error(JSON.stringify({'end': rowNumber}));
              }
            });
          })
        }
        catch(error){
          const errObj = JSON.parse(error.message);
          endRowNums = errObj.end - 1;
        }
        // 所需数据的行区间
        let headData = worksheet.getRow(6).values.filter(e => {
          return e;
        });
        const regex2 =  /（(.*?)）|\((.*?)\)/g;;
        headData.forEach((e, i) => {
          if(typeof e !== 'string'){
            e = e+'';
          }
          headData[i] = e.replace(/\s+/g, "_");
          const result = headData[i].replace(regex2, (match, p1, p2) => {
            const content = p1 || p2; // 提取中文或英文括号内的内容
            return `(${content.replace(/_/g, '')})`; // 去除下划线并返回处理后的内容
          });
          headData[i] = result;
        });
        const tableData = [];
        for (let i = 7; i <= endRowNums; i++) {
          let rowList = worksheet.getRow(i).values || '';
          let obj = {};
          for (let j = 0; j < headData.length; j++) {
            let m = headData[j].toLocaleLowerCase(); // 统一转为小写
            obj[m] = rowList[j+1];
            // for(let k = 0; k < .length; k++){
            //     let n = rowList[k];
            //
            // }
          }
          tableData.push(obj);
        }
        _this.exportFilteredData(headData, tableData, cellA4Value, locationName);
        _this.bjdModelInfo.show = false;
        // 可以在这里处理数据，例如显示在表格中或发送到后端
      }).catch((error) => {
        console.error("Error loading workbook:", error);
      });
    },

    // 1688报价单组件
    getIsLoadingStatus(status){
      this.loading = status;
    },
    // 提取括号内容的工具函数
    extractBracketContent(str) {
      // 匹配所有中文括号和英文括号
      const regex = /[（(](.*?)[)）]/g;  // 添加 g 标志以匹配所有出现的括号
      const matches = str.matchAll(regex);
      const results = [];

      for (const match of matches) {
        results.push(match[1]);
      }

      // 如果找到括号内容，返回内容数组，否则返回原字符串
      return results.length > 0 ? results : str;
    },

  }
};
</script>

<style scoped lang="scss">
.tolboxs1-h3{
  display: flex;
  align-items: center;
}
.upload-demo{
  margin-top: 8px;
}
.el-upload__tip{
  margin-top: 8px;
}
.tolboxs{
  box-sizing: border-box;
  padding: 8px;
  .tolboxs-1{
    box-sizing: border-box;
    padding: 8px;
  }
}
.boxlocation{
  margin-left: 8px;
}
</style>
