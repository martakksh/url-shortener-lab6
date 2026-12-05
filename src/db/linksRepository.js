import db from './index.js';

export async function insertLink({ code, originalUrl }) {
  return db.one(
    `INSERT INTO links (code, original_url)
     VALUES ($[code], $[originalUrl])
     RETURNING id, code, original_url, clicks, created_at`,
    { code, originalUrl }
  );
}

export async function findAllLinks() {
  return db.any(
    `SELECT id, code, original_url, clicks, created_at
     FROM links
     ORDER BY created_at DESC`
  );
}

export async function findLinkByCode(code) {
  return db.oneOrNone(
    `SELECT id, code, original_url, clicks, created_at
     FROM links
     WHERE code = $[code]`,
    { code }
  );
}

export async function incrementClicksAndGetUrl(code) {
  return db.oneOrNone(
    `UPDATE links
     SET clicks = clicks + 1
     WHERE code = $[code]
     RETURNING original_url`,
    { code }
  );
}

export async function updateLinkUrl(code, originalUrl) {
  return db.oneOrNone(
    `UPDATE links
     SET original_url = $[originalUrl]
     WHERE code = $[code]
     RETURNING id, code, original_url, clicks, created_at`,
    { code, originalUrl }
  );
}

export async function deleteLinkByCode(code) {
  const result = await db.result(
    `DELETE FROM links
     WHERE code = $[code]`,
    { code }
  );
  return result.rowCount > 0;
}
