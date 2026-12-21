import { describeDevice, evaluateLoginRisk } from '../../src/modules/identity/domain/login-risk';

const base = { newDevice: false, recentFailures: 0, blockedIp: false, firstLogin: false };

test('TC-ACC-089: cộng điểm theo tín hiệu, LOW < 2 ≤ MEDIUM < 4 ≤ HIGH', () => {
  expect(evaluateLoginRisk(base)).toEqual({ level: 'LOW', signals: [] });
  expect(evaluateLoginRisk({ ...base, newDevice: true })).toEqual({ level: 'LOW', signals: ['NEW_DEVICE'] });
  expect(evaluateLoginRisk({ ...base, newDevice: true, recentFailures: 3 }).level).toBe('MEDIUM');
  expect(evaluateLoginRisk({ ...base, recentFailures: 2, newDevice: true }).level).toBe('LOW');
  expect(evaluateLoginRisk({ ...base, blockedIp: true }).level).toBe('MEDIUM');
  expect(evaluateLoginRisk({ ...base, blockedIp: true, newDevice: true })).toEqual({ level: 'HIGH', signals: ['NEW_DEVICE', 'BLOCKED_IP'] });
});

test('lần đăng nhập đầu sau đăng ký luôn LOW', () => {
  expect(evaluateLoginRisk({ newDevice: true, recentFailures: 5, blockedIp: true, firstLogin: true }).level).toBe('LOW');
});

test('tên thiết bị từ User-Agent', () => {
  expect(describeDevice('Mozilla/5.0 (Windows NT 10.0) AppleWebKit/537.36 Chrome/131.0 Safari/537.36').name).toBe('Chrome trên Windows');
  expect(describeDevice('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605 Version/18 Safari/604.1')).toEqual({ name: 'Safari trên iOS', platform: 'iOS' });
  expect(describeDevice(undefined).name).toBe('Thiết bị không rõ');
});
