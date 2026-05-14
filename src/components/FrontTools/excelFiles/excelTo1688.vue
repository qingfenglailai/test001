
<template>
  <div class="tolboxs">
    <div class="tolboxs-1" style="box-sizing: border-box; border: 1px solid #cccc;margin-top: 20px;">
      <div style="display: flex;align-items: center;">
        <h3>报价单生成</h3>
        <el-select v-model="fileInfo.location" placeholder="请选择" size="small" class="boxlocation">
          <el-option
            v-for="item in locationOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value">
          </el-option>
        </el-select>
      </div>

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
          <p>导出前请选择对应的 “ <span style="color: red;">Location</span> ”值，默认是“<span style="color: red;">国内直发</span>” </p>
          <p>注意：1688链接需要导出时，表头命名成 <span style="color: red;">link1688</span>; 产品链接命名成 <span style="color: red;">product url</span></p>
        </div>
        <div class="el-upload__tip" style="color: #409eff;" slot="tip">{{ fileInfo.name }}</div>
      </el-upload>
      <button @click="readExcelFileUpload">转换 Excel 文件</button>
    </div>
  </div>
</template>
<script>
const ExcelJS = require('exceljs');
import {uploadImageToOss} from "@/api/ossAli";
export default {
  name: "excelTo1688",
  data(){
    return {
      fileBuff:null,
      fileInfo:{
        name: '',
        location: 'CN'
      },
      locationOptions: [
        { label: '国内直发', value: 'CN'},
        { label: '海外仓', value: 'US'},
      ],
      packMethods:{
        'pc': 'OPP',
        'pcs': 'OPP',
        'set': 'OPP',
        'pairs': 'OPP',
        'pair': 'OPP',
        'box': 'BOX',
      }, // 包装方式
    }
  },
  methods:{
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
    async readExcelFileUpload() {
      let _this = this;
      this.loading = true;
      const binary = _this.fileBuff;
      if(!binary){
        this.$message.warning('上传报价单');
        _this.loading = false;
        return;
      }
      _this.$emit('isLoading', true)
      const workbook = new ExcelJS.Workbook();
      workbook.xlsx.load(binary).then(async () => {
        let sheeitIdFiets = [];
        workbook.eachSheet(function(worksheet, sheetId) {
          let obj = {code: sheetId, name: worksheet.name};
          sheeitIdFiets.push(obj);
        });
        const worksheet = workbook.getWorksheet(sheeitIdFiets[0].code); // 获取第一个工作表

        // 图片处理，添加错误处理确保程序继续运行
        let imgDataList2 = {};
        let imgDataList3 = [];

        try {
          const imgDataList = await _this.getImgByExcelImgId(binary); // excel解析得到的图片
          imgDataList2 = await _this.base64ToUrl(imgDataList, 'object'); // base64转url
        } catch (error) {
          console.warn('处理嵌入型图片失败，已跳过:', error);
          _this.$message.warning('部分嵌入型图片处理失败，已跳过');
        }

        try {
          const imgDataByXf = await _this.getImgByExcelImgId2(worksheet, workbook); // 获取excel悬浮图片
          imgDataList3 = await _this.base64ToUrl(imgDataByXf, 'arr'); // base64转url
        } catch (error) {
          console.warn('处理悬浮图片失败，已跳过:', error);
          _this.$message.warning('部分悬浮图片处理失败，已跳过');
        }

        // let imgDataList2 = [];
        // let imgDataList3 = [];


        let cellA4Value = ''; // 获取用户代码
        if(typeof worksheet.getCell("A4").value  != "object"){
          cellA4Value = worksheet.getCell("A4").value.match(/[(（](.*?)[)）]/)[1]; // 获取指定单元格数据
        }else {
          let str = worksheet.getCell("A4").value.richText.map(e=> e.text).join('');
          cellA4Value = str.match(/[(（](.*?)[)）]/)[1]; // 获取指定单元格数据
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
        // 初始excel；列表表头数据
        let headData = worksheet.getRow(6).values.filter(e => {
          return e;
        });
        const regex2 =  /（(.*?)）|\((.*?)\)/g;
        headData.forEach((e, i) => {
          if(typeof e !== 'string'){
            e = (e+'').trim();
          }else{
            e = e.trim();
          }
          headData[i] = e.replace(/\s+/g, "_");
          headData[i] = headData[i].replaceAll('/', "_");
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
          }
          tableData.push(obj);
        }
        // 导出数据处理
        _this.exportFilteredData(headData, tableData, cellA4Value, locationName, imgDataList2, imgDataList3);
      }).catch((error) => {
        console.error("Error loading workbook:", error);
        _this.$message.error(`"Error loading workbook:", ${error}`);
        _this.$emit('isLoading', false)
      });

    },
    // 获取excel图片资源
    async getImgByExcelImgId(binary){
      const zip = new JSZip();
      const zipContent = binary;
      const loadedZip = await zip.loadAsync(zipContent);

      // 提取图片资源
      const cellImagesXml = await loadedZip.file("xl/cellimages.xml").async("text");
      const parser = new DOMParser();
      const xmlDoc = parser.parseFromString(cellImagesXml, "application/xml");
      const imagesMap = {};
      xmlDoc.querySelectorAll("cellImage").forEach((cellImage) => {
        const name = cellImage.querySelector("cNvPr").getAttribute("name");
        const embed = cellImage.querySelector("blip").getAttribute("r:embed");
        imagesMap[name] = embed;
      });
      // 解析 cellimages.xml.rels 文件，获取rId与图片文件名的映射关系
      const cellImagesRelsXml = await loadedZip.file("xl/_rels/cellimages.xml.rels").async("text");
      const relsXmlDoc = parser.parseFromString(cellImagesRelsXml, "application/xml");

      const imagePathsMap = {};
      relsXmlDoc.querySelectorAll("Relationship").forEach((relationship) => {
        const id = relationship.getAttribute("Id");
        const target = relationship.getAttribute("Target");
        imagePathsMap[id] = target;
      });

      // 获取图片文件名与DISPIMG图片ID的对应关系
      const dispImgMap = {};
      for (const [dispImgId, embedId] of Object.entries(imagesMap)) {
        const imagePath = imagePathsMap[embedId];
        dispImgMap[dispImgId] = imagePath;
      }
      // 读取图片文件
      const imagesData = {};
      for (const [dispImgId, imagePath] of Object.entries(dispImgMap)) {
        const imageBase64 = await loadedZip.file(`xl/${imagePath}`).async("base64");
        imagesData[dispImgId] = imageBase64;
      }
      return imagesData;
    },
    // 获取excel中的悬浮图
    async getImgByExcelImgId2(worksheet, workbook){
      let _this = this;
      let headData = worksheet.getRow(6).values.filter(e => {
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
      const getImgByAddImg = []; // 获取页面中的插入的图片（非嵌套的图片）；
      worksheet.getImages().forEach((image) => {
        // 获取图片位置
        const x = image.model.range.tl.nativeRow;
        const y = image.model.range.tl.nativeCol;
        // 只获取指定列的图片作为插入图片；过滤多余图
        if(x > 6 && headData[y] && (headData[y].toLocaleLowerCase() === 'product_picture' || headData[y].toLocaleLowerCase() === 'more_details') ){ // 排除顶部logo图片
          const obj = {};
          // 获取图片数据
          const imageId = image.imageId;
          const imageData = workbook.model.media.find(m => m.index === imageId);
          obj.x = x + 1;
          obj.y = y + 1;
          const cellsItem = worksheet.getCell(obj.x, obj.y);
          const adress = cellsItem.address;
          obj.adress = adress;
          obj.keyName = headData[y].toLocaleLowerCase();
          if (imageData) {
            // 将图片数据转换为Base64
            const base64Data = imageData.buffer.toString('base64');
            let imgs = base64Data;
            obj.imgData = imgs;
            getImgByAddImg.push(obj);
          }
        }
      });
      return getImgByAddImg;
    },
    async getImgByExcelImgId23(worksheet, workbook){
      let _this = this;
      const getImgByAddImg = []; // 获取页面中的插入的图片（非嵌套的图片）；
      worksheet.getImages().forEach((image) => {
        // 获取图片位置
        const x = image.model.range.tl.nativeRow;
        const y = image.model.range.tl.nativeCol;
        const obj = {};
        // 获取图片数据
        const imageId = image.imageId;
        const imageData = workbook.model.media.find(m => m.index === imageId);
        obj.x = x + 1;
        obj.y = y + 1;
        const cellsItem = worksheet.getCell(obj.x, obj.y);
        const adress = cellsItem.address;
        obj.adress = adress;
        if (imageData) {
          // 将图片数据转换为Base64
          const base64Data = imageData.buffer.toString('base64');
          let imgs = base64Data;
          obj.imgData = imgs;
          let dom = document.createElement('img');
          dom.src = `data:image/png;base64,${imgs}`;
          dom.width = 300;
          document.body.appendChild(dom);
          _this.$emit('isLoading', false);
          getImgByAddImg.push(obj);
        }
      });
      console.log(getImgByAddImg);
      return getImgByAddImg;
    },
    // base64转url地址上传oss
    async base64ToUrl(base64Data, type){
      if(type === 'object'){
        const objs = {};
        for(let i in base64Data){
          try {
            const url = await uploadImageToOss(`data:image/png;base64,${base64Data[i]}`);
            if(url) {
              objs[i] = url;
            }
          } catch (error) {
            console.warn(`图片上传失败，已跳过: ${i}`, error);
            // 上传失败的图片不添加到结果中，直接跳过
          }
        }
        return objs;
      }
      if(type === 'arr') {
        const arrs = [];
        for (let i = 0; i < base64Data.length; i++) {
          let items = base64Data[i];
          const objInfo = {};
          objInfo.x = items.x;
          objInfo.y = items.y;
          objInfo.adress = items.adress;
          objInfo.keyName = items.keyName;

          try {
            const url = await uploadImageToOss(`data:image/png;base64,${items.imgData}`);
            if (url) {
              objInfo.imgData = url;
              arrs.push(objInfo);
            }
          } catch (error) {
            console.warn(`图片上传失败，已跳过: ${items.adress}`, error);
            // 上传失败的图片不添加到结果数组中，直接跳过
          }
        }
        return arrs;
      }

    },
    // 生成exeel
    exportFilteredData(headCloum, data, cellA4Value, locationName, imgDataList2, imgDataList3) {
      let _this = this;
      let headData = [
        {
          header: "报价编号",
          key: "bjbh_sp",
          width: 14
        },
        {
          header: "location",
          key: "location",
          width: 14
        },
        {
          header: "款式",
          key: "spInfo",
          width: 14
        },
        {
          header: "币种",
          key: "usd",
          width: 14
        },
        {
          header: "平台SKU",
          key: "product_sku",
          width: 14
        },
        {
          header: "产品链接",
          key: "product_url",
          width: 14
        },
        {
          header: "产品图片",
          key: "product_picture",
          width: 14
        },
        {
          header: "产品图片1",
          key: "more_details",
          width: 14
        },
        {
          header: "产品图片2",
          key: "product_picture_2",
          width: 14
        },
        {
          header: "产品图片3",
          key: "product_picture_3",
          width: 14
        },
        {
          header: "产品图片4",
          key: "product_picture_4",
          width: 14
        },
        {
          header: "产品图片5",
          key: "product_picture_5",
          width: 14
        },
        {
          header: "产品图片6",
          key: "product_picture_6",
          width: 14
        },
        {
          header: "产品图片7",
          key: "product_picture_7",
          width: 14
        },
        {
          header: "产品图片8",
          key: "product_picture_8",
          width: 14
        },
        {
          header: "产品图片9",
          key: "product_picture_9",
          width: 14
        },
        {
          header: "产品中文名",
          key: "product_namezn",
          width: 14
        },
        {
          header: "产品英文名",
          key: "product_name",
          width: 14
        },
        {
          header: "产品属性",
          key: "product_type",
          width: 14
        },
        {
          header: "尺寸",
          key: "size_(cm)",
          width: 14
        },
        {
          header: "抛重（kg）",
          key: "volume_(kg)",
          width: 14
        },
        {
          header: "定制费",
          key: "operation_fee",
          width: 14
        },
        {
          header: '重量（kg）',
          key: 'weight_(kg)',
          width: 14
        },
        {
          header: '数量',
          key: 'quantity',
          width: 14
        },
        {
          header: '单位',
          key: 'unit',
          width: 14
        },
        {
          header: "产品费",
          key: "product_price",
          width: 14
        },
        {
          header: "操作费",
          key: "operating_cost",
          width: 14
        },
        {
          header: "续件费",
          key: "renewal_fee",
          width: 14
        },
        {
          header: "打包费",
          key: "packing_fee",
          width: 14
        },
        {
          header: "打包方式",
          // key: "packing_method",
          key: "product_packaging",
          width: 14
        },
        {
          header: "国家",
          key: "shipping_country",
          width: 14
        },
        {
          header: "税费",
          key: "tax",
          width: 14
        },
        // {
        //   header: "申报金额",
        //   key: "submit_money",
        //   width: 14
        // },
        {
          header: "发货渠道",
          key: "shipping_channel",
          width: 14
        },
        {
          header: "时效",
          key: "shipping_channel_sx",
          width: 14
        },
        {
          header: "运费",
          key: "shipping_fee",
          width: 14
        },
        {
          header: "运费利润率",
          key: "trans_feerate",
          width: 14
        },
        {
          header: "1688链接",
          key: "link1688",
          width: 14
        },
        {
          header: "报价员",
          key: "quotation_by",
          width: 14
        },
        {
          header: "备注",
          key: "note",
          width: 14
        },

        // {
        //   header: "产品利润",
        //   key: "product_cost",
        //   width: 14
        // },
        // {
        //   header: "采购价",
        //   key: "product_cgj",
        //   width: 14
        // },
        // {
        //   header: "邮编",
        //   key: "yb",
        //   width: 14
        // },
        // {
        //   header: "税费",
        //   key: "tax_fee",
        //   width: 14
        // },

      ];
      data.forEach((e) => {
        e.usd = '';
        e.yb = '';
        e.product_price = e.product_price === '/' ? '' : e.product_price;
        if (typeof e.product_price === 'object') {
          e.product_price = e.product_price ? e.product_price.result : 0;
        }
        // 初始化新增的产品图片字段
        e.product_picture_2 = '';
        e.product_picture_3 = '';
        e.product_picture_4 = '';
        e.product_picture_5 = '';
        e.product_picture_6 = '';
        e.product_picture_7 = '';
        e.product_picture_8 = '';
        e.product_picture_9 = '';
      });
      // 处理表格数据 当rowkey = number 时如果是数字需要拼接K + 数字
      let regex = /\d+(\.\d+)?/g; // 匹配数字
      for (let i = 0; i < data.length; i++) {
        let row = data[i];
        row.number = row.number + '';
        // 数量当默认excel列 有* 号时 自动取值 *后面数字
        if (row.quantity && typeof row.quantity === 'number') {
          row.quantity = row.quantity + 'pc';
        }
        // 当出现如k1 + k2时候才分为两条 注意: 此刻Quantity也要切分
        if (row.number.split('+').length > 1) {
          let dst = row.number.split('+');
          dst.forEach((e, i) => {
            if (!isNaN(e)) {
              dst[i] = cellA4Value + "K" + e;
            } else {
              dst[i] = cellA4Value + e;
            }
          })
          row.number = dst.join('+');
        } else {
          if (typeof Number(row.number) === "number") {
            row.number = cellA4Value + (row.number.indexOf('K') != -1 ? '' : 'K') + row.number;
          } else {
            row.number = cellA4Value + row.number;
          }
        }

        // 处理抛重和重量 ‘/’ 默认为0
        if(row['volume_(kg)'] && typeof row['volume_(kg)'] === 'string' && row['volume_(kg)'] === '/'){
          row['volume_(kg)'] = 0;
        }

        if(row['weight_(kg)'] && typeof row['weight_(kg)'] === 'string' && row['weight_(kg)'] === '/'){
          row['weight_(kg)'] = 0;
        }

        // 国家有UK的自动替换成GB 国家是AU1、AU2、AU3、AU4的，统一设置为国家为AU(一口价加 报价单去除),邮编为对应的AU1、AU2、AU3、AU4；AU(1)括号剔除
        if (row.shipping_country && typeof row.shipping_country === 'string') {
          if (row.shipping_country.indexOf('UK') != -1) {
            row.shipping_country = 'GB';
          }
          // if (['AU1', 'AU2', 'AU3', 'AU4'].includes(row.shipping_country)) {
          //   row.yb = row.shipping_country;
          //   row.shipping_country = 'AU';
          // }
          if (['AUS-1', 'AUS-2', 'AUS-3', 'AUS-4'].includes(row.shipping_country.toLocaleUpperCase())) {
            row.shipping_country = `AU${row.shipping_country.split('-').pop()}`;
          }
          // 如果字符中可以匹配到中文或者英文括号
          if (/[（|）|(|)]/.test(row.shipping_country)) {
            const str = row.shipping_country.replace(/[（|）|(|)]/g, '');
            row.shipping_country = str;
          }

        }

        // 数据基础格式为f5 \n (（6-12 workdays）)
        const rsl = /\n|\s/;
        if (typeof row.shipping_channel != 'object') {
          let cpspcont = row.shipping_channel;
          if (row.shipping_channel) {
            let strspchancel = row.shipping_channel.split(rsl)[0].match(/\((.*?)\)/) ? row.shipping_channel.split(rsl)[0].match(/\((.*?)\)/)[1] : row.shipping_channel.split(rsl)[0];
            row.shipping_channel = strspchancel.split('-').pop();
            // 时效获取
            let strBySx = cpspcont.split(rsl).join('').replace(' ', '');
            let rgstr = _this.extractBracketContent(strBySx);
            let str2 = Array.isArray(rgstr) ? rgstr.pop() : rgstr;
            row.shipping_channel_sx = str2.replace(row.shipping_channel, '');
          } else {
            row.shipping_channel = "";
          }
        } else if (row.shipping_channel && row.shipping_channel.result) {
          let cpspcont = row.shipping_channel.result;
          let strspchancel = row.shipping_channel.result.split(rsl)[0].match(/\((.*?)\)/) ? row.shipping_channel.result.split(rsl)[0].match(/\((.*?)\)/)[1] : row.shipping_channel.result.split(rsl)[0];
          row.shipping_channel = strspchancel.split('-').pop();
          // 时效获取
          let strBySx = cpspcont.split(rsl).join('').replace(' ', '');
          let rgstr = _this.extractBracketContent(strBySx);
          let str2 = Array.isArray(rgstr) ? rgstr.pop() : rgstr;
          row.shipping_channel_sx = str2.replace(row.shipping_channel, '');
        } else {
          if (row.shipping_channel) {
            row.shipping_channel = row.shipping_channel.richText.map(e => e.text.replace(/\s+/g, '\n')).join('');
            let cpspcont = row.shipping_channel;
            let obnewRowShip = row.shipping_channel.split('\n').filter(e => e != '');
            let strspchancel = obnewRowShip[0].match(/\((.*?)\)/) ? obnewRowShip[0].match(/\((.*?)\)/)[1] : obnewRowShip[0];
            row.shipping_channel = strspchancel.split('-').pop();
            // 时效获取
            let strBySx = cpspcont.split(rsl).join('').replace(' ', '');
            let rgstr = _this.extractBracketContent(strBySx);
            let str2 = Array.isArray(rgstr) ? rgstr.pop() : rgstr;
            row.shipping_channel_sx = str2.replace(row.shipping_channel, '');
          } else {
            row.shipping_channel = '';
          }
        }

        // 处理定制费
        if (row.operation_fee && typeof row.operation_fee === 'object') {
          row.operation_fee = (row.operation_fee && row.operation_fee.result) ? (Math.round(row.operation_fee.result * 100) / 100) : 0;
        } else {
          row.operation_fee = (row.operation_fee) ? (Math.round(row.operation_fee * 100) / 100) : 0;
        }

        // 打包方式如果是图片或者其他的 统一默认为空
        if (row.product_packaging && typeof row.product_packaging === 'object') {
          if (row.product_packaging.result.includes('=DISPIMG')) {
            row.product_packaging = '';
          }
        }

        // 运费 row.shipping_fee = (row.shipping_fee && row.shipping_fee.result) ? row.shipping_fee.result.toFixed(2) : 0; // Math.round(num * 100) / 100
        if (row.shipping_fee && typeof row.shipping_fee === 'object') {
          row.shipping_fee = (row.shipping_fee && row.shipping_fee.result) ? (Math.round(row.shipping_fee.result * 100) / 100) : 0;
        } else {
          row.shipping_fee = (row.shipping_fee) ? (Math.round(row.shipping_fee * 100) / 100) : 0;
        }
        //产品属性 根据Yes/No判断，No时产品属性默认‘Common’，yes展示现在的字段内容
        if (row.product_type && typeof row.product_type === 'string') {
          if (row.yes_no.toLowerCase() === 'no') {
            row.product_type = 'Common';
          }
          if (row.yes_no.toLowerCase() === '/') {
            row.product_type = 'Common';
          }
        } else if (row.product_type && typeof row.product_type === 'object') {
          const str = row.product_type.result;
        }

        // 处理Quantity 数量 有/ 如1box/2pacs时 自动取/后面的值; 否则直接取数字
        let cpInfos = row.quantity;
        if (row.quantity && typeof row.quantity === 'string' && row.quantity.indexOf("/") !== -1) {
          let datstr = row.quantity.split("/")[1];
          if (datstr.includes('box') || datstr.includes('bag')) {
            let strdae = row.quantity.split("/")[0];
            row.quantity = strdae ? strdae.match(regex).join('+') : '';
            row.unit = 'box'; // 数量单位
            // row.packing_method = 'BOX';
          } else {
            row.quantity = datstr ? datstr.match(regex).join('+') : '';
            row.unit = datstr ? cpInfos.split(datstr.match(regex))[1] : '';
            // row.packing_method = _this.packMethods[row.unit] || '';
          }

        } else if (row.quantity && typeof row.quantity === 'string' && row.quantity.indexOf("+") !== -1) {
          let datstr = row.quantity.split("+")[1];
          row.quantity = datstr ? datstr.match(regex).join('+') : '';
          row.unit = datstr ? cpInfos.split(datstr.match(regex))[1] : '';
          // row.packing_method = _this.packMethods[row.unit] || '';
        } else if (row.quantity && typeof row.quantity === 'object') {
          let strobj = row.quantity.richText ? row.quantity.richText[0].text : '';
          row.quantity = strobj ? strobj.match(regex).join('+') : '';
          row.unit = strobj ? cpInfos.split(strobj.match(regex))[1] : '';
          // row.packing_method = _this.packMethods[row.unit] || '';
        } else {
          row.quantity = row.quantity ? (row.quantity.match(regex) ? row.quantity.match(regex).join('+') : '') : '';
          row.unit = cpInfos ? (cpInfos.match(regex) ? cpInfos.split(cpInfos.match(regex))[1] : '') : '';
          // row.packing_method = _this.packMethods[row.unit] || '';
        }
        // 处理1688链接
        if (row.link1688 && typeof row.link1688 === 'object') {
          let str = row.link1688.text;
          row.link1688 = str;
        }
        // 处理产品链接
        if (row.product_url && typeof row.product_url === 'object') {
          let str = row.product_url.text;
          row.product_url = str;
        }

        if (row.number.split('+').length > 1) {
          let dstnumber = row.number.split('+');
          // let dstquantity = row.quantity.split('+');
          // if (dstquantity.length > 1 && dstnumber.length === dstquantity.length) {
          //   dstnumber.forEach((e, i) => {
          //     let iteme = e + '';
          //     if (iteme.indexOf('*') === -1) {
          //       dstnumber[i] = e
          //       // dstnumber[i] = e + "*" + dstquantity[i];
          //     } else {
          //       dstnumber[i] = e?e.split('*')[0]: '';
          //     }
          //   })
          // }
          // if (dstnumber.length > 1 && dstquantity.length === 1) {
          //   dstnumber.forEach((e, i) => {
          //     let iteme = e + '';
          //     if (iteme.indexOf('*') === -1) {
          //       dstnumber[i] = e
          //       // dstnumber[i] = e + "*" + dstquantity;
          //     } else {
          //       dstnumber[i] = e?e.split('*')[0]: '';
          //     }
          //   })
          // }
          if (dstnumber.length > 1) {
            dstnumber.forEach((e, i) => {
              let iteme = e + '';
              if (iteme.indexOf('*') === -1) {
                dstnumber[i] = e + '*1'
                // dstnumber[i] = e + "*" + dstquantity;
              }
            })
          }
          row.number = dstnumber.join('+');
          row.spInfo = row.number;
        } else {
          let iteme = row.number + '';
          // row.spInfo = row.number + "*" + row.quantity;
          if (iteme.indexOf('*') === -1) {
            row.spInfo = row.number + "*1";
            // row.spInfo = row.number + "*" + row.quantity;
          } else {
            row.spInfo = row.number?row.number:'';
          }
        }

        if (row.tax && typeof row.tax === 'object') {

          if (row.tax.formula) {
            if (row.tax.formula.includes('ROUND')) {
              row.tax = row.tax.result ? (Math.round(eval(row.tax.result) * 100) / 100) : 0;
            } else {
              // formula:"(1.01+3*(0.5+0.05)+1.01*2%)*19%" 这种的解析不了
              if(row.tax.result){
                row.tax = Math.round(row.tax.result * 100) / 100;
              }else{
                row.tax = row.tax.formula ? (Math.round(eval(row.tax.formula) * 100) / 100) : 0;
              }
            }
          }

        }
        Object.keys(row).forEach((e) => {
          if (typeof row[e] === 'object') {
            if (row[e] && row[e].result && typeof row[e].result === 'number') {
              // row[e] = row[e].result.toFixed(2) || 0;
              row[e] = (Math.round(row[e].result * 100) / 100) || 0;
            }
          }
        })
        // 处理图片(嵌入型图片)
        if (row.product_picture && typeof row.product_picture === 'object') {
          try {
            if (row.product_picture.result) {
              let strs = row.product_picture.result.match(/[(（](.*?)[)）]/)[1].split(',')[0];
              let metchstr = strs.split('"')[1];
              row.product_picture = imgDataList2[metchstr] || '';
            }
          } catch (error) {
            console.warn('处理product_picture图片失败，已设为空:', error);
            row.product_picture = '';
          }
        }
        if (row.more_details && typeof row.more_details === 'object') {
          try {
            if (row.more_details.result) {
              let strs = row.more_details.result.match(/[(（](.*?)[)）]/)[1].split(',')[0];
              let metchstr = strs.split('"')[1];
              row.more_details = imgDataList2[metchstr] || '';
            }
          } catch (error) {
            console.warn('处理more_details图片失败，已设为空:', error);
            row.more_details = '';
          }
        } else {
          if (row.more_details) {
            row.more_details = '';
          }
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
          if (item.key === 'location') {
            obj[item.key] = locationName;
          } else {
            obj[item.key] = e[item.key];
          }
        });

        // 确保所有图片字段都是字符串类型
        const imageFields = ['product_picture', 'more_details', 'product_picture_2', 'product_picture_3',
          'product_picture_4', 'product_picture_5', 'product_picture_6', 'product_picture_7',
          'product_picture_8', 'product_picture_9'];
        imageFields.forEach(field => {
          if (obj[field] === null || obj[field] === undefined || typeof obj[field] !== 'string') {
            obj[field] = '';
          }
        });

        dataEndRes.push(obj)
      });
      // 在现有生成数据上插入悬浮图 比对转化表格数据与插入数据的行 找到list开始的行目前 国内直发下 "7"；海外仓："8"
      const startNum = _this.fileInfo.location === 'CN' ? 7 : 8;
      imgDataList3.forEach((item, index) => {
        dataEndRes.forEach((e, i) => {
          if (item.x - startNum === i) {
            if (e[item.keyName] === null || e[item.keyName] === undefined || typeof e[item.keyName] !== 'string') {
              e[item.keyName] = '';
            }
            e[item.keyName] = item.imgData ? (e[item.keyName] ? e[item.keyName] + ';' : '') + item.imgData : '';
          }
        })
      })
      // 处理相邻行一致时， 图片没有共同显示在一行
      for (let i = 0; i < dataEndRes.length; i++) {
        if (i > 0) {
          const row = dataEndRes[i];
          const prevRow = dataEndRes[i - 1];
          if (row.spInfo === prevRow.spInfo) {
            // 确保product_picture是字符串类型
            let prevImgList = (prevRow.product_picture && typeof prevRow.product_picture === 'string') ? prevRow.product_picture.split(";") : [];
            let rowImgList = (row.product_picture && typeof row.product_picture === 'string') ? row.product_picture.split(";") : [];
            let arr1 = rowImgList.concat(prevImgList);
            let arr2 = arr1.filter((item, index) => arr1.indexOf(item) === index);
            row.product_picture = arr2.filter(e => e).join(";");
            prevRow.product_picture = arr2.filter(e => e).join(";");

            // 确保more_details是字符串类型
            let prevImgList2 = (prevRow.more_details && typeof prevRow.more_details === 'string') ? prevRow.more_details.split(";") : [];
            let rowImgList2 = (row.more_details && typeof row.more_details === 'string') ? row.more_details.split(";") : [];
            let arr12 = rowImgList2.concat(prevImgList2);
            let arr22 = arr12.filter((item, index) => arr12.indexOf(item) === index);
            row.more_details = arr22.filter(e => e).join(";");
            prevRow.more_details = arr22.filter(e => e).join(";");
          }
        }
      }

      // 处理more_details字段中的多张图片，分配到不同的产品图片字段
      dataEndRes.forEach((row) => {
        try {
          // 定义可用的额外图片字段
          const additionalImageFields = [
            'product_picture_2', 'product_picture_3', 'product_picture_4',
            'product_picture_5', 'product_picture_6', 'product_picture_7',
            'product_picture_8', 'product_picture_9'
          ];

          let currentFieldIndex = 0; // 当前可用字段的索引

          // 处理product_picture字段的多张图片
          if (row.product_picture && typeof row.product_picture === 'string' && row.product_picture.includes(';')) {
            // 将product_picture中的图片按分号分割
            let productImageUrls = row.product_picture.split(';').filter(url => url.trim() !== '');

            if (productImageUrls.length > 1) {
              // 第一张图片保留在product_picture中
              row.product_picture = productImageUrls[0];

              // 将剩余的图片分配到产品图片2-9字段
              for (let i = 1; i < productImageUrls.length && currentFieldIndex < additionalImageFields.length; i++) {
                const fieldKey = additionalImageFields[currentFieldIndex];
                row[fieldKey] = productImageUrls[i];
                currentFieldIndex++;
              }
            }
          }

          // 处理more_details字段的多张图片
          if (row.more_details && typeof row.more_details === 'string' && row.more_details.includes(';')) {
            // 将more_details中的图片按分号分割
            let moreDetailsImageUrls = row.more_details.split(';').filter(url => url.trim() !== '');

            if (moreDetailsImageUrls.length > 1) {
              // 第一张图片保留在more_details中
              row.more_details = moreDetailsImageUrls[0];

              // 将剩余的图片分配到剩余的产品图片字段（从当前索引开始）
              for (let i = 1; i < moreDetailsImageUrls.length && currentFieldIndex < additionalImageFields.length; i++) {
                const fieldKey = additionalImageFields[currentFieldIndex];
                row[fieldKey] = moreDetailsImageUrls[i];
                currentFieldIndex++;
              }
            }
          } else if (row.more_details && typeof row.more_details === 'string' && !row.more_details.includes(';')) {
            // 如果more_details只有一张图片且不包含分号，保持原样
            // 不需要额外处理
          }

        } catch (error) {
          console.warn('处理图片分配失败，已跳过该行:', error);
          // 出现错误时，确保相关字段至少是空字符串
          if (!row.product_picture || typeof row.product_picture !== 'string') {
            row.product_picture = '';
          }
          if (!row.more_details || typeof row.more_details !== 'string') {
            row.more_details = '';
          }
        }
      });

      // 去重(数组对象属性全等)
      let cosarrtable = _this.unique(dataEndRes);
      cosarrtable.forEach(obj => {
        worksheet.addRow(obj);
      })
      // 导出文件
      workbook.xlsx.writeBuffer().then(buffer => {
        const blob = new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        let lenName = _this.fileInfo.name.split('.');
        let fileNm = lenName.splice(0, lenName.length - 1);
        a.download = _this.fileInfo.name ? "报价单" + fileNm + '.xlsx' : 'fixedPrice_data.xlsx';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
        _this.$emit('isLoading', false);
      }).catch(err => {
        console.error(err);
        _this.$message.error(err);
        _this.$emit('isLoading', false);
      });
    },
    // 去重数组
    unique(array) {
      return array.filter((row, index, arr) => {
        // 查找数组中是否有与当前对象属性完全相同的对象
        return arr.findIndex(item => JSON.stringify(item) === JSON.stringify(row)) === index;
      });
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
<style
  scoped
  lang="scss">
.tolboxs {
  box-sizing: border-box;
  padding: 8px;

  .tolboxs-1 {
    box-sizing: border-box;
    padding: 8px;
  }
}

.boxlocation {
  margin-left: 8px;
}
</style>
