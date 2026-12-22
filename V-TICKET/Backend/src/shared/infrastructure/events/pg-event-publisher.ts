import { randomUUID } from 'node:crypto';
import type { EventEnvelope, EventPublisher, NewDomainEvent } from '../../application/event-publisher';
import type { Queryable } from '../database/postgres';
import { currentCorrelationId, currentRequestId } from '../observability/logger';

/** Event log + outbox trên PostgreSQL; gọi bằng client của transaction nghiệp vụ, không dùng pool riêng. */
export class PgEventPublisher implements EventPublisher<Queryable> {
  async publish(db: Queryable, event: NewDomainEvent): Promise<string> {
    const eventId = randomUUID();
    const schemaVersion = event.schemaVersion ?? 1;
    const partitionKey = event.partitionKey ?? `${event.aggregateType}:${event.aggregateId}`;
    const correlationId = event.correlationId ?? currentCorrelationId() ?? randomUUID();
    const actorUserId = event.actor.type === 'USER' ? event.actor.userId : null;
    const actorRole = event.actor.type === 'USER' ? (event.actor.role ?? null) : null;

    const { rows } = await db.query<{ occurred_at: Date }>(
      `INSERT INTO domain_events (event_id, event_type, schema_version, aggregate_type, aggregate_id, aggregate_version,
         partition_key, correlation_id, causation_id, trace_id, actor_user_id, actor_role, organization_id, payload)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
       RETURNING occurred_at`,
      [
        eventId, event.eventType, schemaVersion, event.aggregateType, event.aggregateId, event.aggregateVersion,
        partitionKey, correlationId, event.causationId ?? null, currentRequestId() ?? null, actorUserId, actorRole,
        event.organizationId ?? null, event.payload,
      ],
    );
    const envelope: EventEnvelope = {
      eventId,
      eventType: event.eventType,
      schemaVersion,
      aggregateType: event.aggregateType,
      aggregateId: event.aggregateId,
      aggregateVersion: event.aggregateVersion,
      partitionKey,
      occurredAt: rows[0].occurred_at.toISOString(),
      correlationId,
      causationId: event.causationId ?? null,
      actor: event.actor,
      environment: 'LIVE',
      payload: event.payload,
    };
    await db.query(
      'INSERT INTO outbox_messages (event_id, event_type, partition_key, payload) VALUES ($1, $2, $3, $4)',
      [eventId, event.eventType, partitionKey, envelope],
    );
    return eventId;
  }
}
