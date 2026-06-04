<template>
  <div class="quote-alias-cell-wrap">
    <el-input
      v-if="editing"
      ref="inputRef"
      v-model="draft"
      class="quote-alias-cell-input"
      size="mini"
      clearable
      maxlength="150"
      placeholder="请输入"
      @blur="finishEdit"
      @keyup.enter.native="finishEdit"
    />
    <span
      v-else
      class="quote-alias-cell"
      :title="displayText || '双击编辑'"
      @dblclick.stop="enterEdit"
    >{{ displayText }}</span>
  </div>
</template>

<script>
export default {
  name: "QuoteAliasCell",
  props: {
    row: {
      type: Object,
      required: true
    }
  },
  data() {
    return {
      editing: false,
      draft: "",
      beforeEdit: ""
    };
  },
  computed: {
    displayText() {
      const v = this.row.quoteAlias;
      return v != null && String(v).trim() !== "" ? String(v).trim() : "";
    }
  },
  methods: {
    enterEdit() {
      this.beforeEdit =
        this.row.quoteAlias != null ? String(this.row.quoteAlias) : "";
      this.draft = this.beforeEdit;
      this.editing = true;
      this.$nextTick(() => {
        const ref = this.$refs.inputRef;
        if (ref && ref.focus) {
          ref.focus();
        }
      });
    },
    finishEdit() {
      if (!this.editing) {
        return;
      }
      this.editing = false;
      const value = (this.draft || "").trim().slice(0, 150);
      const prev = (this.beforeEdit || "").trim();
      this.$emit("save", { row: this.row, value, prev });
    }
  }
};
</script>

<style scoped lang="scss">
.quote-alias-cell-wrap {
  width: 100%;
  min-height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.quote-alias-cell {
  display: block;
  width: 100%;
  min-height: 28px;
  line-height: 28px;
  padding: 0 8px;
  box-sizing: border-box;
  border-radius: 4px;
  cursor: default;
  color: #606266;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  transition: background-color 0.15s ease;

  &:hover {
    background-color: #f5f7fa;
  }
}

.quote-alias-cell-input.el-input--mini .el-input__inner {
  padding-right: 36px;
}
</style>
