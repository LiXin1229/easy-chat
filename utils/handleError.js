const handleError = (req, res, next) => {
  res.errHandle = (err, message = 'fail') => {
    res.send({
      code: 400,
      message,
      data: {
        message: err instanceof Error ? err.message : err
      }
    })
  }
  next()
}

module.exports = handleError
