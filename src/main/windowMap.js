let windowMap = {}

export const setWindow = (id, window) => {
  windowMap[id] = window
}

export const getWindow = (id) => {
  return windowMap[id]
}

export const deleteWindow = (id) => {
  delete windowMap[id]
}

export const deleteAllWindows = () => {
  Object.values(windowMap).forEach((window) => {
    if (window &&!window.isDestroyed()) {
      window.close()
    }
  })
  windowMap = {}
}
