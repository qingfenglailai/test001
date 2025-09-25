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
      let _this = this;
      const iframe = document.getElementById('iframe');
      let t = setTimeout(()=>{
        clearTimeout(t);
        console.log('iframe 加载完成',  _this.Host);
        iframe.contentWindow.postMessage(
          {
            type: 'params',
            data:{
              token: _this.$store.state.user.token,
              isPrantForm: _this.isPrantForm
            }
          },
          _this.Host // 指定目标源
        );
      }, 1000)

    }
  }
};
</script>

<template>
<div class="memberbox-ifra">
  <iframe :src="Host + '/member-admin/#/MemberDashbord'" frameborder="0" width="100%" height="100%" id="iframe" ref="iframe" @load="onIframeLoad"></iframe>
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
