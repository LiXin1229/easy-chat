import { defineStore } from 'pinia'
import { getAllConnectors } from '../api/connect'
import { useUser } from '../stores/user'
import { storeToRefs } from 'pinia'

export const useConnectors = defineStore('connectors', {
  state: () => {
    return {
      connectorsList: []
    }
  },
  actions: {
    async loadAllConnectors () {
      const userStore = useUser()
      const { userInfo } = storeToRefs(userStore)
      const { data: { connectors } } = await getAllConnectors(userInfo.value.wx_id)
      console.log('connectors', connectors)
      Object.assign(this.connectorsList, connectors)
      // this.connectorsList = connectors
    }
  },
  getters: {
    newFriends (state) {
      return state.connectorsList.filter(friend => friend)
    },
    oldFriends (state) {
      return state.connectorsList.filter(friend => friend.relation_status === 0)
    }
  }
})
