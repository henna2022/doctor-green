// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// IP별 호출 횟수 제한 (서버 API 전용)
// ponytail: 인스턴스마다 따로 세는 메모리 카운터라 전체 상한은 아님. 정확한 한도가 필요하면 DB 카운터나 Vercel 방화벽.
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

export function createRateLimit(limit: number, windowMs: number) {
  const hits = new Map<string, number[]>();
  return (req: Request): boolean => {
    const ip = (req.headers.get("x-real-ip") ?? req.headers.get("x-forwarded-for") ?? "unknown")
      .split(",")[0]
      .trim();
    const now = Date.now();
    const recent = (hits.get(ip) ?? []).filter((t) => now - t < windowMs);
    if (hits.size > 10_000) hits.clear();
    hits.set(ip, recent);
    if (recent.length >= limit) return true;
    recent.push(now);
    return false;
  };
}
