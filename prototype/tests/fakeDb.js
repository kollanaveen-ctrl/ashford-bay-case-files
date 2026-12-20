// In-memory stand-in for Redis (the Upstash REST pipeline), with a switch to simulate an outage.
export function fakeDb() {
  const data = new Map();
  const hash = (key) => { if (!data.has(key)) data.set(key, new Map()); return data.get(key); };
  const set = (key) => { if (!data.has(key)) data.set(key, new Set()); return data.get(key); };
  const db = {
    data, down: false, calls: [],
    async pipeline(commands) {
      db.calls.push(commands);
      if (db.down) return null;
      return commands.map(([cmd, key, ...args]) => {
        if (cmd === 'HINCRBY') { const h = hash(key); h.set(args[0], (h.get(args[0]) ?? 0) + Number(args[1])); return h.get(args[0]); }
        if (cmd === 'HGETALL') return [...(data.get(key) ?? new Map())].flat().map(String);
        if (cmd === 'SET') { data.set(key, String(args[0])); return 'OK'; }
        if (cmd === 'GET') { const v = data.get(key); return typeof v === 'string' ? v : null; }
        if (cmd === 'DEL') return data.delete(key) ? 1 : 0;
        if (cmd === 'INCR') { const n = Number(data.get(key) ?? 0) + 1; data.set(key, n); return n; }
        if (cmd === 'EXPIRE') return 1;
        if (cmd === 'SADD') { const s = set(key); const had = s.has(args[0]); s.add(args[0]); return had ? 0 : 1; }
        if (cmd === 'SREM') return data.get(key)?.delete(args[0]) ? 1 : 0;
        if (cmd === 'SCARD') return data.get(key)?.size ?? 0;
        if (cmd === 'SISMEMBER') return data.get(key)?.has(args[0]) ? 1 : 0;
        if (cmd === 'SMEMBERS') return [...(data.get(key) ?? new Set())];
        throw new Error(`fake db: unknown command ${cmd}`);
      });
    },
  };
  return db;
}
