export interface DependencyCheck {
  name: string;
  status: 'UP' | 'DOWN';
}

/** Kiểm tra dependency bắt buộc cho readiness (BR-OPS-016). Không trả chi tiết lỗi hay hostname. */
export interface ReadinessProbe {
  check(): Promise<DependencyCheck[]>;
}
