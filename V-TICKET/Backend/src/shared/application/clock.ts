/** Đồng hồ tiêm được: code thật dùng `systemClock`, test dùng đồng hồ giả để điều khiển tick không cần chờ. */
export interface Clock {
  now(): Date;
  /** Gọi `fn` mỗi `ms` mili giây; trả về hàm hủy. */
  every(ms: number, fn: () => Promise<void>): () => void;
}

export const systemClock: Clock = {
  now: () => new Date(),
  every(ms, fn) {
    const timer = setInterval(() => void fn(), ms);
    timer.unref();
    return () => clearInterval(timer);
  },
};
