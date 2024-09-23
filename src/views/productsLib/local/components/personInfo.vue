<template>
  <el-form
    ref="form"
    class="section"
    :model="formData"
    :rules="rules"
    label-width="100px"
  >
    <div class="section-title">人员信息</div>
    <div class="section-content">
      <el-row :gutter="24">
        <el-col :span="8" v-for="(item, key) in list" :key="key">
          <el-form-item :label="item.label">
            <el-select
              size="small"
              placeholder="请选择"
              v-model="formData[item.key]"
              multiple
              clearable
            >
              <el-option
                :label="option.nickName"
                :value="option.userId"
                :key="option.userId"
                v-for="option in item.list"
              ></el-option>
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
    </div>
  </el-form>
</template>
<script>
import editMixins from "../editMixins";
export default {
  name: "PersonInfo",
  data() {
    return {
      rules: {}
    };
  },
  props: {
    userInfoList: Array
  },
  computed: {
    list() {
      const map = {
        0: {
          label: "业务开发",
          key: "businessRelationUserId",
          list: []
        },
        1: {
          label: "业务维护",
          key: "businessRelationAssistantId",
          list: []
        },
        2: {
          label: "采购",
          key: "businessRelationBuyerId",
          list: []
        },
        3: {
          label: "订单",
          key: "businessRelationOrderPeopleId",
          list: []
        },
        4: {
          label: "财务",
          key: "businessRelationFinanceId",
          list: []
        },
        5: {
          label: "质检",
          key: "businessRelationQualityCheckerId",
          list: []
        }
      };

      const userInfoList = this.userInfoList || [];

      userInfoList.forEach(v => {
        if (map[v.manType]) {
          if (map[v.manType].list.length === 0) {
            this.formData[map[v.manType].key] = [v.userId];
          }
          map[v.manType].list.push(v);
        }
      });

      return map;
    }
  },
  mixins: [editMixins],
  methods: {}
};
</script>
