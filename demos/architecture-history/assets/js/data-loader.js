/* Deterministic public-data loader for Architecture Lineages. */
(function () {
  'use strict';

  const DATA_VERSION = '7ff2c6968a6d5b7a7916e175f5466c19cab7cff3cf4817b19022feb1051c4413';
  const MANIFEST_SHA256 = '39d96780c9ff2511656736aacdeb709bcec4c54d700b6e61a48cc6dcedb92d13';
  const SCHEMA_ID = 'architecture-lineages';
  const SCHEMA_VERSION = '1.5.0';
  const MANIFEST_FILE = 'manifest.json';
  const CLAIMS_SHARD_COUNT = 32;
  const CLAIMS_DIR = 'claims';
  const WORK_SHARD_COUNT = 24;
  const WORKS_DIR = 'works';
  const INITIAL_FILES = {
    people: 'people.json',
    practices: 'practices.json',
    places: 'places.json',
    relations: 'relations.json',
    sources: 'source-registry.json',
    coverageConfig: 'methodology/wikidata-coverage-config.json',
  };

  let cache = null;
  let manifestCache = null;
  const claimsShardCache = new Map();
  const claimsShardPromises = new Map();

  function assertArray(payload, key, filename) {
    if (!payload || !Array.isArray(payload[key])) {
      throw new Error('Invalid architecture-history payload: ' + filename + ' → ' + key);
    }
    return payload[key];
  }

  function bytesToHex(bytes) {
    return Array.from(new Uint8Array(bytes), function (value) {
      return value.toString(16).padStart(2, '0');
    }).join('');
  }

  async function fetchJson(filename, expectedFile) {
    const token = expectedFile ? expectedFile.sha256.slice(0, 16) : DATA_VERSION.slice(0, 16);
    const response = await fetch(
      'assets/data/' + filename + '?v=' + token,
      { credentials: 'same-origin' }
    );
    if (!response.ok) {
      throw new Error('HTTP ' + response.status + ' while loading ' + filename);
    }
    const bytes = await response.arrayBuffer();
    if (expectedFile) {
      if (!window.crypto || !window.crypto.subtle) {
        throw new Error('Web Crypto is required to verify ' + filename);
      }
      const digest = await window.crypto.subtle.digest('SHA-256', bytes);
      const actual = bytesToHex(digest);
      if (actual !== expectedFile.sha256) {
        throw new Error('SHA-256 mismatch while loading ' + filename);
      }
    }
    return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
  }

  function assertCount(records, manifest, filename) {
    const expected = manifest.files && manifest.files[filename];
    if (!expected) throw new Error('Manifest does not declare ' + filename);
    if (records.length !== expected.count) {
      throw new Error(
        'Manifest count mismatch for ' + filename + ': expected ' +
        expected.count + ', received ' + records.length
      );
    }
    return records;
  }

  // Claims shards store evidence rows slim: the six per-source fields live
  // in a per-shard `sources` table keyed by a content hash, and fields equal
  // to these defaults are omitted. Must stay identical to
  // tools/claims_shards.py read_shards(): expand every slim row back to the
  // full 16-key evidence shape so consumers see the same objects as before.
  function expandClaimShard(payload) {
    const sources = payload.sources || {};
    const claims = payload.claims;
    if (!Array.isArray(claims) || typeof sources !== 'object' || sources === null) {
      throw new Error('Invalid claims shard payload');
    }
    return claims.map(function (claim) {
      const evidence = claim && claim.evidence;
      if (
        !Array.isArray(evidence) ||
        !evidence.length ||
        !evidence.every(function (row) {
          return row && typeof row === 'object' && typeof row.ref === 'string';
        })
      ) {
        return claim;
      }
      const full = Object.assign({}, claim);
      full.evidence = evidence.map(function (slim) {
        const src = sources[slim.ref];
        if (!src) {
          throw new Error('Unknown source reference in claims shard');
        }
        return {
          accessed: src.acc,
          contributors: [],
          extraction_method: slim.m !== undefined ? slim.m : 'structured_mapping',
          language: slim.l !== undefined ? slim.l : null,
          locator: slim.loc,
          native_field_path: slim.path,
          native_predicate: slim.pred,
          native_record_id: src.rid,
          qualifiers: slim.q !== undefined ? slim.q : [],
          rank: slim.r !== undefined ? slim.r : 'normal',
          references: slim.refs !== undefined ? slim.refs : [],
          snapshot_id: src.snap,
          source_id: src.src,
          source_record_sha256: src.sha,
          support: slim.sup !== undefined ? slim.sup : 'explicit',
          url: src.u,
        };
      });
      return full;
    });
  }

  // Must stay identical to tools/claims_shards.py: FNV-1a over the UTF-8
  // bytes of the subject id, mod the shard count.
  function claimsBucket(subjectId) {
    const bytes = new TextEncoder().encode(subjectId);
    let hash = 0x811c9dc5;
    for (let i = 0; i < bytes.length; i++) {
      hash ^= bytes[i];
      // Math.imul keeps the multiplication in 32-bit integers; a plain float64
      // multiply loses precision above 2^53 and drifts from the Python bucket.
      hash = Math.imul(hash, 0x01000193) >>> 0;
    }
    return hash % CLAIMS_SHARD_COUNT;
  }

  function claimsShardFile(index) {
    return CLAIMS_DIR + '/shard-' + String(index).padStart(2, '0') + '.json';
  }

  async function loadClaimsShard(index) {
    if (claimsShardCache.has(index)) return claimsShardCache.get(index);
    if (claimsShardPromises.has(index)) return claimsShardPromises.get(index);
    const filename = claimsShardFile(index);
    const request = (async function () {
      if (!manifestCache) await load();
      const expected = manifestCache.files && manifestCache.files[filename];
      if (!expected) throw new Error('Manifest does not declare ' + filename);
      const payload = await fetchJson(filename, expected);
      const expanded = expandClaimShard(payload);
      return assertCount(
        assertArray({ claims: expanded }, 'claims', filename),
        manifestCache,
        filename
      );
    })();
    claimsShardPromises.set(index, request);
    try {
      const records = await request;
      claimsShardCache.set(index, records);
      return records;
    } catch (error) {
      // A transient local-server or cache failure can be retried from the
      // visible detail fallback without weakening hash/count validation.
      claimsShardPromises.delete(index);
      throw error;
    }
  }

  async function loadClaimsForSubject(subjectId) {
    if (typeof subjectId !== 'string' || !subjectId) {
      throw new Error('A subject id is required to load claims');
    }
    const shard = await loadClaimsShard(claimsBucket(subjectId));
    return shard.filter(function (claim) {
      return claim.subject_id === subjectId;
    });
  }

  // Works are sharded (see tools/work_shards.py — FNV-1a over the UTF-8
  // bytes of the work id, 24 buckets): every bucket is fetched in parallel
  // because the page filters and sorts the full in-memory work set.
  function workShardFile(index) {
    return WORKS_DIR + '/shard-' + String(index).padStart(2, '0') + '.json';
  }

  async function loadWorkShards(manifest) {
    const buckets = [];
    for (let index = 0; index < WORK_SHARD_COUNT; index++) {
      const filename = workShardFile(index);
      const expected = manifest.files && manifest.files[filename];
      if (!expected) throw new Error('Manifest does not declare ' + filename);
      buckets.push(fetchJson(filename, expected));
    }
    const payloads = await Promise.all(buckets);
    const works = [];
    let total = 0;
    for (const payload of payloads) {
      if (!payload || !Array.isArray(payload.works)) {
        throw new Error('Invalid works shard payload');
      }
      works.push(...payload.works);
      total += payload.works.length;
    }
    const expectedTotal = manifest.counts && manifest.counts.works;
    if (typeof expectedTotal === 'number' && total !== expectedTotal) {
      throw new Error(
        'Manifest works count mismatch: expected ' + expectedTotal +
        ', received ' + total
      );
    }
    return works;
  }

  async function load() {
    if (cache) return cache;
    const manifest = await fetchJson(MANIFEST_FILE, { sha256: MANIFEST_SHA256 });
    if (
      !manifest ||
      manifest.schema_id !== SCHEMA_ID ||
      manifest.schema_version !== SCHEMA_VERSION ||
      manifest.hash_algorithm !== 'sha256' ||
      manifest.data_version !== DATA_VERSION
    ) {
      throw new Error('Data manifest and loader version do not match');
    }
    const entries = await Promise.all(
      Object.entries(INITIAL_FILES).map(async function (entry) {
        const expected = manifest.files && manifest.files[entry[1]];
        if (!expected) throw new Error('Manifest does not declare ' + entry[1]);
        return [entry[0], await fetchJson(entry[1], expected)];
      })
    );
    const raw = Object.assign({ manifest: manifest }, Object.fromEntries(entries));
    raw.works = await loadWorkShards(manifest);
    const data = {
      manifest: raw.manifest,
      coverageConfig: raw.coverageConfig,
      works: raw.works,
      people: assertCount(
        assertArray(raw.people, 'people', INITIAL_FILES.people),
        manifest,
        INITIAL_FILES.people
      ),
      practices: assertCount(
        assertArray(raw.practices, 'practices', INITIAL_FILES.practices),
        manifest,
        INITIAL_FILES.practices
      ),
      places: assertCount(
        assertArray(raw.places, 'places', INITIAL_FILES.places),
        manifest,
        INITIAL_FILES.places
      ),
      relations: assertCount(
        assertArray(raw.relations, 'relations', INITIAL_FILES.relations),
        manifest,
        INITIAL_FILES.relations
      ),
      sources: assertCount(
        assertArray(raw.sources, 'sources', INITIAL_FILES.sources),
        manifest,
        INITIAL_FILES.sources
      ),
      dataVersion: DATA_VERSION,
    };
    manifestCache = manifest;
    cache = data;
    return data;
  }

  window.ARCH_DATA = {
    DATA_VERSION: DATA_VERSION,
    MANIFEST_SHA256: MANIFEST_SHA256,
    CLAIMS_SHARD_COUNT: CLAIMS_SHARD_COUNT,
    claimsBucket: claimsBucket,
    load: load,
    loadClaimsForSubject: loadClaimsForSubject,
  };
})();
