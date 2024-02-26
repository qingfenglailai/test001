import { Message } from 'element-ui'
 
export function errorFieldFind(message) {
  // 获取报错dom元素
  return new Promise((resolve) => {
    const isError = document.getElementsByClassName('is-error')
    setTimeout(() => {
      isError[0].querySelector('input').focus()
      Message.error(message)
      resolve()
    }, 100)
  })
}