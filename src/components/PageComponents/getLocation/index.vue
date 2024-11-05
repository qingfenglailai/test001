<template>
<el-dialog
  append-to-body
  title="获取位置信息"
  :visible.sync="getPositionFlag"
  width="30%"
  :before-close="handleClose">

  <div
    class="amap-page-container"
    style="width: 85%; position: relative; height: 500px; margin: 30px 10%"
  >
    <el-amap-search-box
      class="search-box"
      :search-option="searchOption"
      :on-search-result="onSearchResult"
    ></el-amap-search-box>
    <el-amap
      ref="map"
      vid="amapDemo"
      :amap-manager="amapManager"
      :center="center"
      :zoom="zoom"
      :plugin="plugin"
      :events="events"
      class="amap-demo"
    >
    </el-amap>
    <div style="display:flex;justify-content:space-between;">
    <div>


    <p>{{ address }}</p>
    <p>{{ center }}</p>
    </div>
    <el-button type='success' size='mini' @click="handleClose" style="height:40px;margin-top:20px" :disabled="!address">确定</el-button>
    </div>
  </div>

</el-dialog>
</template>
<script>
import { AMapManager } from "vue-amap";

let amapManager = new AMapManager();
let map_self = null;
let marker_point = null;
export default {
  name:'getPosition',
  props:{
    getPositionFlag:{
      type:Boolean,
      default:false
    },
    mapLocaPoint:{
      type: String,
      default: ''
    }
  },
    data() {

    const self = this;

    return {
      locationMsg:{},
      searchOption: {
        // city: "北京", //搜索范围
        // citylimit: true, //限制搜索范围
        city: "",
        citylimit: false, // 不限制搜索范围搜索，比如想全国搜索
      },
      lng: "",
      lat: "",
      address: "",
      marker: "",
      amapManager,
      zoom: 16,
      center: [120.21,30.25],
      events: {
        init: (o) => {
          map_self = o;
          o.getCity((result) => {

            let par = document.getElementsByClassName("search-box-wrapper")[0];
            par.firstChild.setAttribute(
              "placeholder",
              "您可以在这里输入要搜索的地址"
            );
            //todo 定位到搜索位置
            this.searchOption.city = result.city;
          });
        },
        moveend: () => {},
        zoomchange: () => {},
        click: (e) => {
           // 如果有自定义点位 marker_point 存在 地图清楚
          if(map_self && marker_point){
            map_self.remove(marker_point);
          }

          self.lng = e.lnglat.lng;
          self.lat = e.lnglat.lat;
          self.center = [self.lng, self.lat];

          let o = amapManager.getMap();
          if (!self.marker) {
            self.marker = new AMap.Marker({
              position: e.lnglat,
            });
            self.marker.setMap(o);
          }
          self.marker.setPosition(e.lnglat);
          let geocoder = new AMap.Geocoder({});
          geocoder.getAddress(e.lnglat, function (status, result) {
            if (status === "complete" && result.regeocode) {
              self.address = result.regeocode.formattedAddress;

            } else {
              console.log("根据经纬度查询地址失败");
            }
          });
        },
      },
      plugin: [
        "ToolBar",
        {
          pName: "MapType",
          defaultType: 0,
          events: {
            init(o) {
            },
          },
        },

        {
          pName: "Geolocation",
          events: {
            init(o) {
              // o 是高德地图定位插件实例
              // o.getCurrentPosition((status, result) => {
              //   if (result && result.position) {
              //     self.lng = result.position.lng;
              //     self.lat = result.position.lat;
              //     self.address = result.formattedAddress;
              //     self.center = [self.lng, self.lat];
              //     let o = amapManager.getMap();
              //     if (!self.marker) {
              //       self.marker = new AMap.Marker({
              //         position: self.center,
              //       });
              //       self.marker.setMap(o);
              //     }
              //     self.marker.setPosition(self.center);
              //   }
              // });
            },
          },
        },


      ],
    };
  },
  watch:{
    mapLocaPoint:{
      handler(ne, oe){
        if(ne){
          if(ne.indexOf('/') !== -1){
            let point = ne.split('/').map(e=>{return Number(e)});
              let _this = this;
              let t = setTimeout(()=>{
                clearTimeout(t);

                marker_point = new AMap.Marker({
                  position: new AMap.LngLat(point[0], point[1]),   // 经纬度对象，也可以是经纬度构成的一维数组[116.39, 39.9]
                });
                _this.center = point;
                map_self.add(marker_point);
                let geocoder = new AMap.Geocoder({});
                geocoder.getAddress(point, function(status, result) {
                  if (status === 'complete'&&result.regeocode) {
                    _this.address = result.regeocode.formattedAddress;
                  }else{
                    log.error('根据经纬度查询地址失败')
                  }
                });
              }, 1000)
          }
        }
      },
      deep: true,
      immediate: true
    }
  },
  methods: {
      handleClose() {
        this.locationMsg.name = this.address;
        this.locationMsg.location = {
          lng: this.center[0],
          lat: this.center[1]
        };
        // this.$emit('getLocation',this.locationMsg);
        // 没有获取到详细地址时 返回空坐标
        this.$emit('getLocation',this.locationMsg);
        this.$emit('close');
      },
     onSearchResult(pois) {
      if (pois.length > 0) {
        let { lng, lat, name, location,address } = pois[0];
        //?显示
        this.address=address+name
        this.center=location
        this.locationMsg.name=address+name
        this.locationMsg.location=location
        let center = [lng, lat];
        this.lng = lng;
        this.lat = lat;
        this.center = [lng, lat];
        let o = amapManager.getMap();
        if (!this.marker) {
          this.marker = new AMap.Marker({
            position: center,
          });
          this.marker.setMap(o);
        }
        this.marker.setPosition(center);
      }
    },
  },
};
</script>
<style scoped>
::v-deep .el-dialog{
  width: 60% !important;
}
.amap-page-container{
 margin: 0 100px 100px 100px !important;
}
.search-box {
  z-index: 999;
  position: absolute;
  top: 25px;
  right: 120px;
}
.amap-page-container {
  position: relative;
}
</style>
