export class ApiError extends Error {
  constructor(statusCode, code, message) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
  }
}

export function errorHandler(err, req, res, next) {
  // Помилка парсингу невалідного JSON у express.json()
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      error: {
        code: 'INVALID_JSON',
        message: 'Некоректний синтаксис JSON у тілі запиту',
      },
    });
  }

  // Порушення унікальності в PostgreSQL (unique_violation)
  if (err.code === '23505') {
    return res.status(409).json({
      error: {
        code: 'ALIAS_CONFLICT',
        message: 'Цей alias уже зайнятий іншим посиланням',
      },
    });
  }

  if (err instanceof ApiError) {
    return res.status(err.statusCode).json({
      error: {
        code: err.code,
        message: err.message,
      },
    });
  }

  console.error('Unhandled error:', err);
  return res.status(500).json({
    error: {
      code: 'INTERNAL_ERROR',
      message: 'Внутрішня помилка сервера',
    },
  });
}
