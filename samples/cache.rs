use std::collections::HashMap;
use std::time::{Duration, Instant};

/// A simple in-memory cache with per-key TTL (time-to-live) expiration.
struct TtlCache<V> {
    store: HashMap<String, (V, Instant)>,
    default_ttl: Duration,
}

impl<V: Clone> TtlCache<V> {
    fn new(ttl_secs: u64) -> Self {
        TtlCache {
            store: HashMap::new(),
            default_ttl: Duration::from_secs(ttl_secs),
        }
    }

    /// Insert a key-value pair with the default TTL.
    fn set(&mut self, key: &str, value: V) {
        let expires_at = Instant::now() + self.default_ttl;
        self.store.insert(key.to_string(), (value, expires_at));
    }

    /// Retrieve a value if the key exists and hasn't expired.
    fn get(&self, key: &str) -> Option<&V> {
        self.store.get(key).and_then(|(val, expires_at)| {
            if Instant::now() < *expires_at {
                Some(val)
            } else {
                None
            }
        })
    }

    /// Remove all expired entries from the cache.
    fn evict_expired(&mut self) {
        let now = Instant::now();
        self.store.retain(|_, (_, expires_at)| now < *expires_at);
    }

    /// Return the number of non-expired entries.
    fn len(&self) -> usize {
        let now = Instant::now();
        self.store
            .values()
            .filter(|(_, expires_at)| now < *expires_at)
            .count()
    }
}

fn main() {
    let mut cache = TtlCache::new(60);

    cache.set("user:1", "Alice");
    cache.set("user:2", "Bob");
    cache.set("user:3", "Charlie");

    match cache.get("user:1") {
        Some(name) => println!("Found: {}", name),
        None => println!("Key expired or missing"),
    }

    println!("Cache size: {}", cache.len());

    cache.evict_expired();
    println!("After eviction: {}", cache.len());
}
