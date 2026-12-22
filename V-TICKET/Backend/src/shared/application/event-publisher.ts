/** Ai gây ra event (envelope `actor`, event-driven-design §4). */
export type EventActor = { type: 'USER'; userId: string; role?: string } | { type: 'SYSTEM' | 'JOB' };

/** Event nghiệp vụ trước khi ghi; field hệ thống (eventId, occurredAt…) do publisher điền. */
export interface NewDomainEvent {
  /** Tên canonical `<context>.<aggregate>.<sự kiện>` (domain-events.md). */
  eventType: string;
  schemaVersion?: number;
  aggregateType: string;
  aggregateId: string;
  aggregateVersion: number;
  /** Mặc định `<aggregateType>:<aggregateId>`; booking/ticket dùng `performance:<id>` để giữ thứ tự theo suất. */
  partitionKey?: string;
  /** Mặc định lấy theo request hiện tại (CORR-ID-01). */
  correlationId?: string;
  causationId?: string;
  organizationId?: string;
  actor: EventActor;
  /** Không chứa mật khẩu, token; PII tối thiểu. */
  payload: Record<string, unknown>;
}

/**
 * Ghi event vào event log và outbox trong **transaction đang mở** của nghiệp vụ (ADR-007, Transactional Outbox).
 * `Tx` là client transaction của adapter; use case nhận nó từ unit of work, không tự mở kết nối.
 */
export interface EventPublisher<Tx> {
  /** Trả `eventId`. */
  publish(tx: Tx, event: NewDomainEvent): Promise<string>;
}

/** Envelope relay giao cho consumer (event-driven-design §4); ghi sẵn trong `outbox_messages.payload`. */
export interface EventEnvelope {
  eventId: string;
  eventType: string;
  schemaVersion: number;
  aggregateType: string;
  aggregateId: string;
  aggregateVersion: number;
  partitionKey: string;
  occurredAt: string;
  correlationId: string;
  causationId: string | null;
  actor: EventActor;
  environment: 'LIVE';
  payload: Record<string, unknown>;
}

/**
 * Consumer trong registry của relay. Giao at-least-once: relay gọi `handle` trong transaction đã ghi
 * `processed_events(consumer, event_id)`, nên tác động nghiệp vụ trong `tx` xảy ra đúng một lần (ADR-007 §3).
 */
export interface EventConsumer<Tx> {
  /** Duy nhất, ổn định: đổi tên làm event cũ bị giao lại. */
  name: string;
  eventTypes: string[];
  handle(tx: Tx, event: EventEnvelope): Promise<void>;
}
