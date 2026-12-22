export interface DeviceView {
  id: string;
  name: string;
  platform: string | null;
  firstSeenAt: Date;
  lastSeenAt: Date;
}

/** `devices` (FEAT-ACC-010). Thiết bị đã gỡ (`removed_at`) không còn nhận diện được. */
export interface DeviceRepository {
  find(userId: string, keyHash: Buffer): Promise<string | null>;
  create(userId: string, keyHash: Buffer, name: string, platform: string | null): Promise<string>;
  touch(id: string): Promise<void>;
  list(userId: string): Promise<DeviceView[]>;
  rename(userId: string, id: string, name: string): Promise<DeviceView | null>;
  remove(userId: string, id: string): Promise<boolean>;
}
