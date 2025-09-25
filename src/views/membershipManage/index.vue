<script>
export default {
  name: "index",
  data(){
    return {
      Host: process.env.VUE_APP_MEMBER_SYSTEM_URL,
      isPrantForm: true
    }
  },
};
</script>

<template>
<div class="memberbox-ifra">
  <iframe :src="Host + `/#/MemberDashbord?isChildSys=${isPrantForm}`" frameborder="0" width="100%" height="100%" id="iframe" ref="iframe"></iframe>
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
