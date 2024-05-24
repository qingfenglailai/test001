import {
  getMerchantId,
  setMerchantId,
  getMerchantName,
  setMerchantName
} from '@/utils/storage'

const state = {
  merchantId: getMerchantId(),
  merchantName: getMerchantName()
}

const mutations = {
  settingMerchant: (state, { id, name }) => {
    setMerchantId(id)
    setMerchantName(name)
    state.merchantId = id
    state.merchantName = name
  }
}

const actions = {
  settingMerchant ({ commit }, data) {
    commit('settingMerchant', data)
  }
}

export default {
  namespaced: true,
  state,
  mutations,
  actions
}
