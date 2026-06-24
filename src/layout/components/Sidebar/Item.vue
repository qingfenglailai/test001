<script>
export default {
  name: 'MenuItem',
  functional: true,
  props: {
    icon: {
      type: String,
      default: ''
    },
    title: {
      type: String,
      default: ''
    },
    isShowTitle: {
      type: Boolean,
      default: false
    }
  },
  render(h, context) {
    const { icon, title, isShowTitle } = context.props
    const vnodes = []

    if (icon) {
      if (icon.includes('el-icon')) {
        vnodes.push(<i class={[icon, 'sub-el-icon']} />)
      } else {
        vnodes.push(<svg-icon class-name={'sub-item'} icon-class={icon}/>)
      }
    }

    if (title) {
      vnodes.push(<span slot='title' title={isShowTitle? title : ''}>{(title)}</span>)
    }
    return vnodes
  }
}
</script>

<style scoped>
.sub-el-icon {
  color: currentColor;
  width: 1em;
  height: 1em;
}
.sub-item{
  transform: scale(1.5);
}
</style>
