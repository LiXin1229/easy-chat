import { defineStore } from 'pinia'
import { getAllConnectors } from '../api/connect'

export const useConnectors = defineStore('connectors', {
  state: () => {
    return {
      ConnectorsList: []
    }
  },
  actions: {
    async loadAllConnectors () {
      const { data: { connectors } } = await getAllConnectors()
      // console.log(connectors)
      this.ConnectorsList = connectors
    }
  },
  getters: {
    newFriends (state) {
      return state.ConnectorsList.filter(friend => friend.isnew)
    }
  }
})
