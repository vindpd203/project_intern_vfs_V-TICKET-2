/**
 * BR-ACC-044: chấm rủi ro đăng nhập bằng luật (ngưỡng là đề xuất). LOW < 2 ≤ MEDIUM < 4 ≤ HIGH.
 * shortcut: chưa có tín hiệu quốc gia (+2) và di chuyển bất khả (+3) vì chưa có nguồn GeoIP; thêm khi có MOD-16/GeoIP.
 */
export type RiskSignal = 'NEW_DEVICE' | 'RECENT_FAILURES' | 'BLOCKED_IP';
export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH';

export interface LoginRisk {
  level: RiskLevel;
  signals: RiskSignal[];
}

const WEIGHT: Record<RiskSignal, number> = { NEW_DEVICE: 1, RECENT_FAILURES: 1, BLOCKED_IP: 3 };

export const LOW_RISK: LoginRisk = { level: 'LOW', signals: [] };

export function evaluateLoginRisk(input: {
  newDevice: boolean;
  /** Số lần sai trong 15 phút trước lần đăng nhập này. */
  recentFailures: number;
  blockedIp: boolean;
  /** Lần đăng nhập thành công đầu tiên sau đăng ký luôn LOW. */
  firstLogin: boolean;
}): LoginRisk {
  if (input.firstLogin) return LOW_RISK;
  const signals: RiskSignal[] = [];
  if (input.newDevice) signals.push('NEW_DEVICE');
  if (input.recentFailures >= 3) signals.push('RECENT_FAILURES');
  if (input.blockedIp) signals.push('BLOCKED_IP');
  const score = signals.reduce((sum, s) => sum + WEIGHT[s], 0);
  return { level: score >= 4 ? 'HIGH' : score >= 2 ? 'MEDIUM' : 'LOW', signals };
}

/** Tên thiết bị mặc định từ User-Agent, ví dụ "Chrome trên Windows". */
export function describeDevice(userAgent: string | undefined): { name: string; platform: string | null } {
  const ua = userAgent ?? '';
  const browser = /Edg\//.test(ua) ? 'Edge' : /Firefox\//.test(ua) ? 'Firefox' : /Chrome\//.test(ua) ? 'Chrome' : /Safari\//.test(ua) ? 'Safari' : null;
  const platform = /Android/.test(ua)
    ? 'Android'
    : /iPhone|iPad/.test(ua)
      ? 'iOS'
      : /Windows/.test(ua)
        ? 'Windows'
        : /Mac OS X/.test(ua)
          ? 'macOS'
          : /Linux/.test(ua)
            ? 'Linux'
            : null;
  const name = browser && platform ? `${browser} trên ${platform}` : (browser ?? platform ?? 'Thiết bị không rõ');
  return { name, platform };
}
