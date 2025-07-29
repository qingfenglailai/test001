<template>
  <div class="app-container">
    <div class="registbox">
      <div class="registbox-6">
        <el-calendar v-model="caleOpDate" v-show="isTransLR">
          <template slot="dateCell" slot-scope="{ data }">
            <p class="calendar-day" @click="handleDateSelect(data)">
              <span :class="data.isSelected ? 'is-selected' : ''">{{
                parseInt(data.day.split("-")[2], 10)
              }}</span>
            </p>
          </template>
        </el-calendar>
        <div class="trapezoid-icon trsbox-btn" @click="handleChangeLR">
          <i
            class="trs-icon"
            :class="isTransLR ? 'el-icon-arrow-left' : 'el-icon-arrow-right'"
          ></i>
        </div>
      </div>
      <div class="registbox-18">
        
      </div>
    </div>
  </div>
</template>

<script>
import moment from "moment";
export default {
  name: "Performance",
  props: {},
  data() {
    return {
      isTransLR: true, // 是否日历伸缩
      caleOpDate: new Date(),
      isSeniorFlg: false, // 是否展开高级搜索
      total: 0,
      pageSizes: [100, 200, 300],
      loading: false,
      queryParams: {
        rl: moment(new Date().getTime()).format("YYYY-MM-DD"),
        current: 1,
        size: 100,
      },
      cloneQueryParams: {},
    };
  },
  mounted() {
    this.handleCureChange();
  },
  methods: {
    handleQuery() {
        
    },
    // 日历左右伸缩
    handleChangeLR() {
      this.isTransLR = !this.isTransLR;
      let doms = document.getElementsByClassName("registbox-6");
      let doms2 = document.getElementsByClassName("registbox-18");
      switch (this.isTransLR) {
        case true:
          doms[0].style.width = "308px";
          doms2[0].style.width = "calc(100% - 308px)";
          break;
        case false: // 收缩
          doms[0].style.width = "0px";
          doms2[0].style.width = "100%";
          break;
        default:
          return;
      }
    },
    // 日历-日期选择
    handleCureChange() {
      let _this = this;
      this.$nextTick(() => {
        // 点击上个月
        // 点击今天
        let currBtn = document.querySelector(
          ".el-calendar__button-group .el-button-group>button:nth-child(2)"
        );
        currBtn.addEventListener("click", () => {
          _this.caleOpDate = new Date();
          this.queryParams.rl = _this.parseTime(
            _this.caleOpDate,
            "{y}-{m}-{d}"
          );
          this.handleQuery();
        });
        // 点击下个月
      });
    },
    handleDateSelect(day) {
      this.queryParams.rl = day.day;
      this.handleQuery();
    },
  }
};
</script>

<style lang="scss" scoped>
.calendar-day {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100%;
  margin: 0 auto;
}
.is-selected {
  color: #fff;
  display: inline-block;
  width: 20px;
  height: 20px;
  border-radius: 100%;
  background-color: #1989fa;
  text-align: center;
  line-height: 20px;
  transition: background-color 0.7s ease;
}
.calendarDiv {
  transition: width 0.3s ease;
}
.registbox {
  width: 100%;
  display: flex;
  justify-content: space-between;
  .registbox-6 {
    position: relative;
    width: 308px;
    ::v-deep .el-calendar__title {
      font-size: 14px !important;
    }
    ::v-deep .el-calendar-table .el-calendar-day {
      height: 40px !important;
    }
  }
  .registbox-18 {
    width: calc(100% - 308px);
  }
}

</style>
