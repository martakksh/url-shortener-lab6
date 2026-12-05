import {
  insertLink,
  findAllLinks,
  findLinkByCode,
  incrementClicksAndGetUrl,
  updateLinkUrl,
  deleteLinkByCode,
} from '../db/linksRepository.js';
import {
  generateRandomCode,
  isValidHttpUrl,
  validateAlias,
} from '../utils/validators.js';
import { ApiError } from '../middleware/errorHandler.js';

function formatLinkDto(row) {
  const baseUrl = (process.env.BASE_URL || 'http://localhost:8080').replace(/\/$/, '');
  return {
    code: row.code,
    shortUrl: `${baseUrl}/${row.code}`,
    originalUrl: row.original_url,
    clicks: row.clicks,
    createdAt: new Date(row.created_at).toISOString(),
  };
}

export async function createLink(req, res) {
  if (!req.body || typeof req.body !== 'object') {
    throw new ApiError(400, 'BAD_REQUEST', 'Тіло запиту у форматі JSON є обов’язковим (перевірте Content-Type: application/json)');
  }

  const { originalUrl, alias } = req.body;

  if (!isValidHttpUrl(originalUrl)) {
    throw new ApiError(400, 'BAD_REQUEST', 'Поле originalUrl є обов’язковим і має бути коректною HTTP/HTTPS адресою');
  }

  // Якщо користувач передав власний alias
  if (alias !== undefined && alias !== null && alias !== '') {
    const aliasCheck = validateAlias(alias);
    if (!aliasCheck.valid) {
      throw new ApiError(400, 'BAD_REQUEST', aliasCheck.message);
    }

    const created = await insertLink({ code: alias, originalUrl });
    const dto = formatLinkDto(created);
    return res
      .status(201)
      .location(`/api/links/${dto.code}`)
      .json(dto);
  }

  // Автоматична генерація коду із захистом від колізій (до 5 спроб)
  const MAX_ATTEMPTS = 5;
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const generatedCode = generateRandomCode(6);
    try {
      const created = await insertLink({ code: generatedCode, originalUrl });
      const dto = formatLinkDto(created);
      return res
        .status(201)
        .location(`/api/links/${dto.code}`)
        .json(dto);
    } catch (err) {
      if (err.code === '23505' && attempt < MAX_ATTEMPTS - 1) {
        continue; // Повторити генерацію при збігу
      }
      throw err;
    }
  }
}

export async function getAllLinks(req, res) {
  const rows = await findAllLinks();
  return res.status(200).json(rows.map(formatLinkDto));
}

export async function getLinkByCode(req, res) {
  const { code } = req.params;
  const row = await findLinkByCode(code);
  if (!row) {
    throw new ApiError(404, 'NOT_FOUND', 'Посилання із вказаним кодом не існує');
  }
  return res.status(200).json(formatLinkDto(row));
}

export async function updateLink(req, res) {
  if (!req.body || typeof req.body !== 'object') {
    throw new ApiError(400, 'BAD_REQUEST', 'Тіло запиту у форматі JSON є обов’язковим');
  }

  const { code } = req.params;
  const { originalUrl } = req.body;

  if (!isValidHttpUrl(originalUrl)) {
    throw new ApiError(400, 'BAD_REQUEST', 'Поле originalUrl є обов’язковим і має бути коректною HTTP/HTTPS адресою');
  }

  const updated = await updateLinkUrl(code, originalUrl);
  if (!updated) {
    throw new ApiError(404, 'NOT_FOUND', 'Посилання із вказаним кодом не існує');
  }

  return res.status(200).json(formatLinkDto(updated));
}

export async function deleteLink(req, res) {
  const { code } = req.params;
  const deleted = await deleteLinkByCode(code);
  if (!deleted) {
    throw new ApiError(404, 'NOT_FOUND', 'Посилання із вказаним кодом не існує');
  }
  return res.status(204).send();
}

export async function redirectToOriginalUrl(req, res) {
  const { code } = req.params;
  const record = await incrementClicksAndGetUrl(code);
  if (!record) {
    throw new ApiError(404, 'NOT_FOUND', 'Посилання із вказаним кодом не існує');
  }

  res.set('Cache-Control', 'no-store');
  return res.redirect(302, record.original_url);
}
