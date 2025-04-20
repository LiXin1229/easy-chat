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
