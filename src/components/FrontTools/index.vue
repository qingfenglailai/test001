
<!--前端工具集合-->
<template>
<div class="tolboxs" v-loading="loading">
  <div class="tolboxs-1" style="box-sizing: border-box; border: 1px solid #cccc;">
    <h3>HTML 转换 Excel</h3>
    <input type="file" id="htmlFileInput" accept=".html">
    <button @click="exportToExcel">导出为 Excel</button>
  </div>

  <div class="tolboxs-1" style="box-sizing: border-box; border: 1px solid #cccc;margin-top: 20px;">
    <h3>Excel报价单解析</h3>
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
      <div class="el-upload__tip" slot="tip">只能上传.xls,.xlsx</div>
      <div class="el-upload__tip" style="color: #409eff;" slot="tip">{{ fileInfo.name }}</div>
    </el-upload>
    <button @click="readExcelFileUpload">转换 Excel 文件</button>
  </div>
</div>
</template>
<script>
const ExcelJS = require('exceljs');
export default {
  name: "index",
  data(){
    return{
      loading: false,
      fileBuff: null,
      fileInfo: {
        name: ''
      }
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
    readExcelFileUpload() {
      let _this = this;
      this.loading = true;
      const binary = _this.fileBuff;
      if(!binary){
        this.$message.warning('上传报价单');
        return;
      }
      const workbook = new ExcelJS.Workbook();
      workbook.xlsx.load(binary).then(() => {
        const worksheet = workbook.getWorksheet(1); // 获取第一个工作表
        let cellA4Value = '';
        if(typeof worksheet.getCell("A4").value  != "object"){
          cellA4Value = worksheet.getCell("A4").value.match(/\((.*?)\)/)[1]; // 获取指定单元格数据
        }else {
          let str = worksheet.getCell("A4").value.richText.map(e=> e.text).join('');
          cellA4Value = str.match(/[(（](.*?)[)）]/)[1]; // 获取指定单元格数据
        }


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
          if(typeof e !== 'string'){
            e = e+'';
          }
          headData[i] = e.replace(/\s+/g, "_");
        });
        const tableData = [];
        for (let i = 7; i <= endRowNums; i++) {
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

        _this.exportFilteredData(headData, tableData, cellA4Value);
        // 可以在这里处理数据，例如显示在表格中或发送到后端
      }).catch((error) => {
        console.error("Error loading workbook:", error);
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
              let m = headData[j];
              obj[m] = rowList[j+1];
              // for(let k = 0; k < .length; k++){
              //     let n = rowList[k];
              //
              // }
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
    exportFilteredData(headCloum, data, cellA4Value) {
      let _this = this;
      let headData = [
        {
          header: "商品信息",
          key: "spInfo",
          width: 14
        },
        {
          header: "发货渠道",
          key: "Shipping_Channel",
          width: 14
        },
        {
          header: "国家代码",
          key: "Shipping_country",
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
          key: "Product_Price",
          width: 14
        },
        {
          header: "打包费",
          key: "Packing_Fee",
          width: 14
        },
        {
          header: "定制费",
          key: "Operation_Fee",
          width: 14
        },
        {
          header: "税费(TAX_($1))",
          key: 'TAX_($1)',
          width: 14
        },
        {
          header: "税费(TAX)",
          key: "TAX",
          width: 14
        },
        {
          header: "税费TAX_Fee",
          key: "TAX_Fee",
          width: 14
        },
        {
          header: "运费(Shipping_Fee)",
          key: "Shipping_Fee",
          width: 14
        }
      ];
      data.forEach((e)=>{
        e.USD = '';
        e.YB = '';
        e.Product_Price = e.Product_Price === '/'?'':e.Product_Price;
        if(typeof e.Product_Price === 'object'){
          e.Product_Price = e.Product_Price.result?e.Product_Price.result:0;
        }
      });
      // 处理表格数据 当rowkey = number 时如果是数字需要拼接K + 数字
      let regex = /\d+(\.\d+)?/g; // 匹配数字
      for (let i = 0; i < data.length; i++) {
        let row = data[i];
        row.Number = row.Number + '';
        if(row.Quantity && typeof row.Quantity === 'number'){
          row.Quantity = row.Quantity + 'pc';
        }
        // 当出现如k1 + k2时候才分为两条 注意: 此刻Quantity也要切分
        if(row.Number.split('+').length > 1){
          let dst = row.Number.split('+');
          dst.forEach((e,i) =>{
            if (!isNaN(e)) {
              dst[i] = cellA4Value +"K" + e;
            }else {
              dst[i] = cellA4Value + e;
            }
          })
          row.Number = dst.join('+');
        }else {
          if (typeof Number(row.Number) === "number") {
            row.Number = cellA4Value +"K" + row.Number;
          }else {
            row.Number = cellA4Value + row.Number;
          }
        }

        // 数据基础格式为f5 \n (（3-12 workdays）)
        if(typeof row.Shipping_Channel != 'object'){
          row.Shipping_Channel = row.Shipping_Channel.split('\n')[0].match(/\((.*?)\)/)?row.Shipping_Channel.split('\n')[0].match(/\((.*?)\)/)[1]: row.Shipping_Channel.split('\n')[0];
        }else {
          if(row.Shipping_Channel){
            row.Shipping_Channel = row.Shipping_Channel.richText.map(e=> e.text).join('');
            row.Shipping_Channel = row.Shipping_Channel.split('\n')[0].match(/\((.*?)\)/)?row.Shipping_Channel.split('\n')[0].match(/\((.*?)\)/)[1]: row.Shipping_Channel.split('\n')[0];
          }else {
            row.Shipping_Channel = '';
          }
        }


        row.Shipping_Fee = (row.Shipping_Fee && row.Shipping_Fee.result) ? row.Shipping_Fee.result.toFixed(2) : 0;

        // 处理Quantity 数量 有/ 如1box/2pacs时 自动去/后面的值; 否则直接取数字
        if (row.Quantity && row.Quantity.indexOf("/") !== -1) {
          let datstr = row.Quantity.split("/")[1];
          row.Quantity = datstr?datstr.match(regex).join('+'):'';
        }else if(row.Quantity && row.Quantity.indexOf("+") !== -1){
          let datstr = row.Quantity.split("+")[1];
          row.Quantity = datstr?datstr.match(regex).join('+'):'';
        }else {
          row.Quantity = row.Quantity.match(regex).join('+');
        }

        if(row.Number.split('+').length > 1){
          let dstnumber = row.Number.split('+');
          let dstquantity = row.Quantity.split('+');
          if(dstquantity.length > 1 && dstnumber.length === dstquantity.length){
            dstnumber.forEach((e, i)=>{
              dstnumber[i] = e + "*" + dstquantity[i];
            })
          }
          if(dstnumber.length > 1 && dstquantity.length === 1){
            dstnumber.forEach((e, i)=>{
              dstnumber[i] = e + "*" + dstquantity;
            })
          }
          row.Number = dstnumber.join(';');
          row.spInfo = row.Number;
        }else {
          row.spInfo = row.Number + "*" + row.Quantity;
        }
      }
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet("sheet1");
      // 定义表头
      worksheet.columns = headData;
      let dataEndRes = [];
      data.forEach((e) => {
        let obj = {};
        headData.forEach((item) => {
          obj[item.key] = e[item.key];
        });
        dataEndRes.push(obj)
      });

      // 去重(数组对象属性全等)
      let cosarrtable = _this.unique(dataEndRes);
      cosarrtable.forEach(obj=>{
        worksheet.addRow(obj);
      })

      // 导出文件
      workbook.xlsx.writeBuffer().then(buffer => {
        const blob = new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "fixedPrice_data.xlsx";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
        _this.loading = false;
      }).catch(err=>{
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

    // html 转excel
    async exportToExcel() {
      let _this = this;
      var fileInput = document.getElementById("htmlFileInput");
      var file = fileInput.files[0];
      if (!file) {
        alert("请选择一个 HTML 文件");
        return;
      }
      var reader = new FileReader();
      reader.onload = async function(e) {
        var htmlContent = e.target.result;
        var parser = new DOMParser();
        var doc = parser.parseFromString(htmlContent, "text/html");
        var table = doc.querySelector("table");
        if (!table) {
          alert("HTML 文件中未找到表格");
          return;
        }
        await _this.createExcelWithImages(table);
      };
      reader.readAsText(file);
    },
    async createExcelWithImages(table) {
      let _this = this;
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet("Sheet1");
      worksheet.getColumn("AE").width = 80;

      // 获取特定行并设置行高
      let lengs = table.rows.length; // 包含head_row 0, body_row
      for (let i = 1; i < lengs; i++) {
        const row = worksheet.getRow((i + 1));
        row.height = 110; // 设置第5行的高度为42.5
      }
      // 遍历表格行和列
      for (let row of table.rows) {
        for (let cell of row.cells) {
          const imgElement = cell.querySelector("img");
          if (imgElement) {
            const imgSrc = imgElement.src;
            if (imgSrc !== "http://zjj29v5.eccang.com/images/base/noimg.jpg") {
              const imageId = workbook.addImage({
                base64: await _this.urlToBase64(imgSrc),
                extension: "png"
              });
              let excelXY = worksheet.getCell(row.rowIndex + 1, cell.cellIndex + 1).address;
              const cell222 = worksheet.getCell(excelXY);
              // 设置图片属性，使其填充整个单元格
              // imageId.range = {
              //     s: { c: 0, r: 0 }, // 单元格起始位置（从0开始计数）
              //     e: { c: cell222.col, r: cell222.row }, // 单元格结束位置
              // };
              worksheet.addImage(imageId, {
                tl: {
                  col: cell.cellIndex,
                  row: row.rowIndex
                },
                ext: {
                  width: 100,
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

      // 导出 Excel 文件
      const buffer = await workbook.xlsx.writeBuffer();
      const blob = new Blob([buffer], { type: "application/octet-stream" });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "output.xlsx";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    },
    urlToBase64(url) {
      return new Promise((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = "*";
        img.onload = function() {
          const canvas = document.createElement("canvas");
          const ctx = canvas.getContext("2d");
          canvas.width = img.width;
          canvas.height = img.height;
          ctx.drawImage(img, 0, 0);
          const dataURL = canvas.toDataURL("image/png");
          resolve(dataURL);
        };
        img.onerror = reject;
        img.src = url;
      });
    }

  }
};
</script>

<style scoped lang="scss">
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
</style>
