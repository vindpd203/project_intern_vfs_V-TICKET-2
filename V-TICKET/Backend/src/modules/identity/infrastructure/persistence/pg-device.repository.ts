import { queryOne, type Queryable } from '../../../../shared/infrastructure/database/postgres';
import type { DeviceRepository, DeviceView } from '../../application/ports';

const VIEW = `id, name, platform, first_seen_at AS "firstSeenAt", last_seen_at AS "lastSeenAt"`;

export class PgDeviceRepository implements DeviceRepository {
  constructor(private readonly db: Queryable) {}

  async find(userId: string, keyHash: Buffer): Promise<string | null> {
    const row = await queryOne<{ id: string }>(
      this.db,
      'SELECT id FROM devices WHERE user_id = $1 AND device_key_hash = $2 AND removed_at IS NULL',
      [userId, keyHash],
    );
    return row?.id ?? null;
  }

  async create(userId: string, keyHash: Buffer, name: string, platform: string | null): Promise<string> {
    const row = await queryOne<{ id: string }>(
      this.db,
      'INSERT INTO devices (user_id, device_key_hash, name, platform) VALUES ($1, $2, $3, $4) RETURNING id',
      [userId, keyHash, name, platform],
    );
    return row!.id;
  }

  async touch(id: string): Promise<void> {
    await this.db.query('UPDATE devices SET last_seen_at = now() WHERE id = $1', [id]);
  }

  async list(userId: string): Promise<DeviceView[]> {
    const { rows } = await this.db.query<DeviceView>(
      `SELECT ${VIEW} FROM devices WHERE user_id = $1 AND removed_at IS NULL ORDER BY last_seen_at DESC`,
      [userId],
    );
    return rows;
  }

  rename(userId: string, id: string, name: string): Promise<DeviceView | null> {
    return queryOne<DeviceView>(
      this.db,
      `UPDATE devices SET name = $3 WHERE id = $2 AND user_id = $1 AND removed_at IS NULL RETURNING ${VIEW}`,
      [userId, id, name],
    );
  }

  async remove(userId: string, id: string): Promise<boolean> {
    const { rowCount } = await this.db.query(
      'UPDATE devices SET removed_at = now() WHERE id = $2 AND user_id = $1 AND removed_at IS NULL',
      [userId, id],
    );
    return rowCount === 1;
  }
}
