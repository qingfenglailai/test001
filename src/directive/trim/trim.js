// 输入框禁止/去除空格（兼容 element-ui el-input / el-input(type=textarea) 以及原生 input/textarea）
/***
 默认：禁止所有空格输入（键入、粘贴、IME 输入法都会即时过滤）
 <el-input v-model="form.name" v-trim />          <!-- 去所有空格（默认）-->
 <el-input v-model="form.phone" v-trim.edge />    <!-- 仅去首尾空格（失焦/粘贴时触发） -->
 **/

const getElInputInstance = (vnode) => {
  const instance = vnode && vnode.componentInstance
  if (instance && instance.$options && instance.$options.name === 'ElInput') {
    return instance
  }
  return null
}

const syncValue = (vnode, nativeInput, newVal) => {
  const elInput = getElInputInstance(vnode)
  if (elInput) {
    // 同步 DOM，避免光标跳动 / 残留
    if (nativeInput.value !== newVal) nativeInput.value = newVal
    // 通过 el-input 的 v-model 通道更新父组件数据
    elInput.$emit('input', newVal)
  } else {
    nativeInput.value = newVal
    nativeInput.dispatchEvent(new Event('input', { bubbles: true }))
  }
}

export default {
  inserted(el, binding, vnode) {
    if (binding.value === 'noIsTrim') return;
    const nativeInput =
      el.tagName === 'INPUT' || el.tagName === 'TEXTAREA'
        ? el
        : el.querySelector('input, textarea')
    if (!nativeInput) return

    // 修饰符：.edge 表示只去首尾；默认去所有空格
    const edgeOnly = !!binding.modifiers.edge

    let composing = false

    const onCompositionStart = () => { composing = true }
    const onCompositionEnd = (e) => {
      composing = false
      // 中文输入法结束后再处理一次，防止输入法把空格带进来
      handleInput(e)
    }

    const handleInput = () => {
      if (composing) return // 输入法组合输入期间不处理，避免打断中文输入
      const val = nativeInput.value
      if (edgeOnly) return // 边界模式不在 input 阶段处理，留给 blur/paste
      const processed = val.replace(/\s/g, '')
      if (processed !== val) {
        // 保留光标位置
        const start = nativeInput.selectionStart
        const end = nativeInput.selectionEnd
        const diff = val.length - processed.length
        syncValue(vnode, nativeInput, processed)
        // 下一帧恢复光标
        requestAnimationFrame(() => {
          try {
            const pos = Math.max(0, (start || 0) - diff)
            nativeInput.setSelectionRange(pos, Math.max(0, (end || 0) - diff))
          } catch (_) { /* 某些 input 类型不支持 setSelectionRange */ }
        })
      }
    }

    const onKeydown = (e) => {
      if (edgeOnly) return
      // 拦截空格键（包括 Space / Tab 等空白字符按键中的空格）
      if (e.key === ' ' || e.code === 'Space' || e.keyCode === 32) {
        e.preventDefault()
      }
    }

    const onPaste = () => {
      // 粘贴后处理（粘贴内容已进入 input，再过滤一次）
      setTimeout(() => {
        const val = nativeInput.value
        const processed = edgeOnly ? val.trim() : val.replace(/\s/g, '')
        if (processed !== val) syncValue(vnode, nativeInput, processed)
      }, 0)
    }

    const onBlur = () => {
      const val = nativeInput.value
      const processed = edgeOnly ? val.trim() : val.replace(/\s/g, '')
      if (processed !== val) syncValue(vnode, nativeInput, processed)
    }

    nativeInput.addEventListener('compositionstart', onCompositionStart)
    nativeInput.addEventListener('compositionend', onCompositionEnd)
    nativeInput.addEventListener('input', handleInput)
    nativeInput.addEventListener('keydown', onKeydown)
    nativeInput.addEventListener('paste', onPaste)
    nativeInput.addEventListener('blur', onBlur)

    el._trimCleanup = () => {
      nativeInput.removeEventListener('compositionstart', onCompositionStart)
      nativeInput.removeEventListener('compositionend', onCompositionEnd)
      nativeInput.removeEventListener('input', handleInput)
      nativeInput.removeEventListener('keydown', onKeydown)
      nativeInput.removeEventListener('paste', onPaste)
      nativeInput.removeEventListener('blur', onBlur)
    }
  },
  unbind(el) {
    el._trimCleanup && el._trimCleanup()
    el._trimCleanup = null
  }
}
