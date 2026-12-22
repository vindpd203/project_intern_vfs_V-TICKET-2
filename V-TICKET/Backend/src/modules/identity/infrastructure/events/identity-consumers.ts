import type { EventConsumer } from '../../../../shared/application/event-publisher';
import type { Queryable } from '../../../../shared/infrastructure/database/postgres';
import type { IdentityUseCases } from '../../application/use-cases';
import { reposOn } from '../persistence/pg-identity.unit-of-work';

/** Consumer outbox của MOD-01: chạy trong transaction của relay, cùng dòng `processed_events` (idempotent theo eventId). */
export function identityConsumers(useCases: IdentityUseCases): EventConsumer<Queryable>[] {
  return [
    {
      name: 'identity.violation-signals',
      eventTypes: ['access.risk.flagged', 'ml.anomaly.detected'],
      handle: (tx, event) => useCases.violations.ingestSignal(reposOn(tx), event),
    },
  ];
}
