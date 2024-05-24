export function getMerchantId () {
  return localStorage.getItem('merchantId')
}

export function setMerchantId (token) {
  return localStorage.setItem('merchantId', token)
}

export function removeMerchantId () {
  return localStorage.removeItem('merchantId')
}

export function getMerchantName () {
  return localStorage.getItem('merchantName')
}

export function setMerchantName (token) {
  return localStorage.setItem('merchantName', token)
}

export function removeMerchantName () {
  return localStorage.removeItem('merchantName')
}
