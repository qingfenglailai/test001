<script>
export default {
  name: "index",
  data(){
    return {
      Host: process.env.VUE_APP_MEMBER_SYSTEM_URL,
      isPrantForm: true
    }
  },
  methods:{
    onIframeLoad() {
      // 使用postMessage发送参数到iframe
      console.log('iframe加载完成')
      this.$refs.iframe.contentWindow.postMessage(
        {
          type: 'params',
          data:{
            token: this.$store.state.user.token,
            isPrantForm: this.isPrantForm
          }
        },
        'http://192.168.171.121:1025/' // 指定目标源
      );
    }
  }
};
</script>

<template>
<div class="memberbox-ifra">
  <iframe :src="'http://192.168.171.126:1025/#/MemberDashbord'" frameborder="0" width="100%" height="100%" ref="iframe" @load="onIframeLoad"></iframe>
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
