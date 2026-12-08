import NodeCache from "node-cache";

export const HUBS_CACHE_KEY = "hubs:all";

// 60-second TTL in-memory cache for hub listings
const hubCache = new NodeCache({ stdTTL: 60, checkperiod: 120 });

export default hubCache;
