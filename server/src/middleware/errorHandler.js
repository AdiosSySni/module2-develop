function errorHandler(err, req, res, next) {
  console.error(err.message || err)

  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(422).json({
      message: 'Ошибка валидации',
      errors: { cover: ['Размер файла не должен превышать 2 МБ'] },
    })
  }

  if (err.code === 'INVALID_FILE_TYPE') {
    return res.status(422).json({
      message: 'Ошибка валидации',
      errors: { cover: ['Обложка должна быть в формате JPG'] },
    })
  }

  res.status(500).json({ message: 'Внутренняя ошибка сервера' })
}

module.exports = { errorHandler }
