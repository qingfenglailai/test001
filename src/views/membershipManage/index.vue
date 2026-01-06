<!-- 会员管理 iframe 嵌套(暂时不用) -->
<script>
export default {
  name: "index",
  data(){
    return {
      Host: process.env.VUE_APP_MEMBER_SYSTEM_URL,
      // Host: 'http://192.168.171.126:1026',
      isPrantForm: true
    }
  },
  methods:{
    handleMessage(event){
      // if (event.origin !== 'http://192.168.171.126:1026') return;
      const { type, data } = event.data;
      if (type === 'navigate') {
        this.$router.push({
          path: data.path,
          query: data.query || {},
        });
      }
    }
  },
  mounted() {
    window.addEventListener('message', this.handleMessage);
  },
  beforeDestroy() {
    window.removeEventListener('message', this.handleMessage);
  },
};
</script>

<template>
<div class="memberbox-ifra">
  <iframe :src="Host + `/#/memberLevel?isChildSys=${isPrantForm}`" frameborder="0" width="100%" height="100%" id="iframe" ref="iframe"></iframe>
  <!-- <iframe :src="Host + '/#/MemberDashbord'" frameborder="0" width="100%" height="100%" id="iframe" ref="iframe" @load="onIframeLoad"></iframe> -->
</div>
</template>

<style
  scoped
  lang="scss">
.memberbox-ifra{
  width: 100%;
  height: calc(100vh - 85px);
}
</style>
