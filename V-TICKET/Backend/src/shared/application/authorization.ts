/** Phạm vi của đối tượng bị thao tác; `scopeResolver` của route suy ra từ dữ liệu, không tin body (authorization §3). */
export type Scope =
  | { type: 'OWN' }
  | { type: 'PLATFORM' }
  | { type: 'ORGANIZATION' | 'VENUE' | 'EVENT' | 'PERFORMANCE'; id: string };

/** MT-11: ngoài scope → NOT_FOUND (404, không lộ tồn tại); trong scope thiếu permission → FORBIDDEN (403). */
export type AccessDecision = 'ALLOW' | 'FORBIDDEN' | 'NOT_FOUND';
