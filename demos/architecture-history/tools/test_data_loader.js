#!/usr/bin/env node
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { createHash, webcrypto } = require('node:crypto');
const { TextDecoder } = require('node:util');

const ROOT = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT, 'assets/data');
const COVERAGE_CONFIG = 'methodology/wikidata-coverage-config.json';
const LOADER_PATH = path.join(ROOT, 'assets/js/data-loader.js');
const LOADER_SOURCE = fs.readFileSync(LOADER_PATH, 'utf8');

function arrayBuffer(bytes) {
  return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
}

function makeHarness(options = {}) {
  const requests = [];
  let corruptRemaining = options.corruptShardRequests || 0;
  const context = {
    TextDecoder,
    TextEncoder: require('node:util').TextEncoder,
    console,
    window: { crypto: webcrypto },
    fetch: async function (url) {
      requests.push(url);
      const relativePath = url.split('?')[0];
      let bytes = fs.readFileSync(path.join(ROOT, relativePath));
      if (
        corruptRemaining > 0 &&
        relativePath.startsWith('assets/data/' + 'claims/')
      ) {
        corruptRemaining -= 1;
        bytes = Buffer.concat([bytes, Buffer.from(' ')]);
      }
      return {
        ok: true,
        status: 200,
        arrayBuffer: async function () {
          return arrayBuffer(bytes);
        },
      };
    },
  };
  vm.runInNewContext(LOADER_SOURCE, context, { filename: LOADER_PATH });
  return { loader: context.window.ARCH_DATA, requests };
}

function shardRequests(requests) {
  return requests.filter(function (url) {
    return url.split('?')[0].includes('/claims/shard-');
  });
}

function shardFile(bucket) {
  return `claims/shard-${String(bucket).padStart(2, '0')}.json`;
}

function readPublicBytes(filename) {
  try {
    return fs.readFileSync(path.join(DATA_DIR, filename));
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    return undefined;
  }
}

function sha256(bytes) {
  return createHash('sha256').update(bytes).digest('hex');
}

function verifiedRows(manifest, filename, key, readBytes) {
  const expected = manifest.files[filename];
  assert.ok(expected, `${filename}: missing manifest entry`);
  const bytes = readBytes(filename);
  assert.ok(bytes, `${filename}: missing public file`);
  assert.ok(sha256(bytes) === expected.sha256, `${filename}: SHA-256 mismatch`);
  const payload = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
  assert.ok(Array.isArray(payload?.[key]), `${filename}: expected ${key} array`);
  assert.equal(payload[key].length, expected.count, `${filename}: manifest count mismatch`);
  // Claims shards store evidence rows slim (see claims_shards.py); expand
  // them with the same rules the loader uses so assertions see the full
  // 16-key evidence shape.
  const sources = payload.sources;
  if (!sources) return payload[key];
  return payload[key].map(claim => {
    const evidence = claim?.evidence;
    if (!Array.isArray(evidence) || !evidence.length ||
        !evidence.every(row => row && typeof row === 'object' && typeof row.ref === 'string')) {
      return claim;
    }
    return {
      ...claim,
      evidence: evidence.map(slim => {
        const src = sources[slim.ref];
        assert.ok(src, `${filename}: unknown source reference ${slim.ref}`);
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
      }),
    };
  });
}

function indexRows(rows, table) {
  const index = new Map();
  for (const row of rows) {
    assert.ok(typeof row?.id === 'string' && row.id && !index.has(row.id),
      `${table}: missing or duplicate id ${row?.id}`);
    index.set(row.id, row);
  }
  return index;
}

function checkPublicProjection(data, loader, readBytes = readPublicBytes) {
  const { manifest } = data;
  const shards = Array.from({ length: loader.CLAIMS_SHARD_COUNT }, (_, bucket) => shardFile(bucket));
  const shardNames = new Set(shards);
  assert.ok(Object.keys(manifest.files).every(file => !file.startsWith('claims/') || shardNames.has(file)),
    'Manifest declares a noncanonical claims shard');

  // 首屏文件的 SHA 和表计数已由真实 loader 校验。这里只额外读取公开分片和审校者表，
  // 不读取 manifest.files 中仅作来源追溯的输入。
  assert.equal(manifest.files[COVERAGE_CONFIG]?.count, 1, `${COVERAGE_CONFIG}: expected one config`);
  const grid = data.coverageConfig?.coverage_grid;
  assert.ok(Array.isArray(grid?.regions) && Array.isArray(grid?.periods),
    `${COVERAGE_CONFIG}: missing coverage grid`);
  const reviewerRows = verifiedRows(manifest, 'reviewers.json', 'reviewers', readBytes);
  for (const key of ['works', 'people', 'practices', 'places', 'relations', 'sources']) {
    assert.equal(data[key].length, manifest.counts[key], `Manifest total count mismatch for ${key}`);
  }
  assert.equal(reviewerRows.length, manifest.counts.reviewers, 'Manifest total count mismatch for reviewers');

  const entities = indexRows([...data.works, ...data.people, ...data.practices, ...data.places], 'entities');
  const relations = indexRows(data.relations, 'relations');
  const sources = indexRows(data.sources, 'sources');
  const reviewers = indexRows(reviewerRows, 'reviewers');
  for (const id of relations.keys()) {
    assert.ok(!entities.has(id), `Duplicate entity/relation subject id ${id}`);
  }
  for (const { id, claim_ids: claimIds } of entities.values()) {
    assert.ok(Array.isArray(claimIds) && new Set(claimIds).size === claimIds.length,
      `${id}: missing or duplicate claim_ids`);
  }

  // 逐桶读取，只保留 claim ID → 主体 ID，不在内存中累积完整证据记录。
  const claimOwners = new Map();
  for (const [bucket, filename] of shards.entries()) {
    for (const claim of verifiedRows(manifest, filename, 'claims', readBytes)) {
      const { id, subject_id: subjectId } = claim;
      assert.ok(typeof id === 'string' && id && !claimOwners.has(id),
        `${filename}: missing or duplicate claim id ${id}`);
      const entity = entities.get(subjectId);
      assert.ok(entity || relations.has(subjectId), `${filename}: ${id} has unknown subject ${subjectId}`);
      assert.equal(loader.claimsBucket(subjectId), bucket, `${filename}: ${id} belongs in a different claims bucket`);
      assert.ok(!entity || entity.claim_ids.includes(id), `${filename}: ${id} not listed in subject claim_ids`);
      assert.ok(claim.object && (!Object.hasOwn(claim.object, 'entity_id') || entities.has(claim.object.entity_id)),
        `${filename}: ${id} has unknown object entity`);
      assert.ok(Array.isArray(claim.evidence) && claim.evidence.every(item => sources.has(item?.source_id)),
        `${filename}: ${id} has unknown evidence source`);
      assert.ok(claim.reviewed_by === null || reviewers.has(claim.reviewed_by), `${filename}: ${id} has unknown reviewer`);
      claimOwners.set(id, subjectId);
    }
  }
  assert.equal(claimOwners.size, manifest.counts.claims, 'Manifest total count mismatch for claims');

  function assertOwnedClaim(claimId, subjectId) {
    assert.equal(claimOwners.get(claimId), subjectId, `${subjectId}: missing or wrong owner for claim ${claimId}`);
  }
  for (const entity of entities.values()) {
    for (const claimId of entity.claim_ids) assertOwnedClaim(claimId, entity.id);
  }
  const contributorTypes = new Set(['person', 'practice']);
  for (const relation of relations.values()) {
    for (const id of [relation.from_id, relation.to_id]) {
      assert.ok(contributorTypes.has(entities.get(id)?.entity_type), `${relation.id}: unknown endpoint ${id}`);
    }
    const { practice_id: practiceId, work_id: workId } = relation.context;
    assert.ok(practiceId === null || entities.get(practiceId)?.entity_type === 'practice',
      `${relation.id}: unknown context practice ${practiceId}`);
    assert.ok(workId === null || entities.get(workId)?.entity_type === 'work',
      `${relation.id}: unknown context work ${workId}`);
    assertOwnedClaim(relation.claim_id, relation.id);
  }
  for (const work of data.works) {
    assert.equal(entities.get(work.place_id)?.entity_type, 'place', `${work.id}: unknown place ${work.place_id}`);
    if (work.coordinates.claim_id !== null) {
      assert.ok(claimOwners.has(work.coordinates.claim_id), `${work.id}: unknown coordinates claim`);
    }
    for (const credit of work.credits) {
      assert.ok(contributorTypes.has(credit.entity_type) && entities.get(credit.entity_id)?.entity_type === credit.entity_type,
        `${work.id}: unknown contributor ${credit.entity_id}`);
      assertOwnedClaim(credit.claim_id, work.id);
    }
    for (const credit of work.unresolved_credits) assertOwnedClaim(credit.claim_id, work.id);
  }
}

function testUnopenedShard(data, loader, openedSubject, requests) {
  // 选择原有交互用例未触及的桶；用内存覆盖模拟丢失、损坏及重新盖章后仍有错的分片。
  const otherBucket = loader.claimsBucket(openedSubject.id) === 0 ? 1 : 0;
  const filename = shardFile(otherBucket);
  assert.ok(!shardRequests(requests).some(url => url.split('?')[0] === 'assets/data/' + filename));
  const withBytes = bytes => file => file === filename ? bytes : readPublicBytes(file);
  assert.throws(() => checkPublicProjection(data, loader, withBytes(undefined)),
    { message: `${filename}: missing public file` });
  const changed = Buffer.concat([readPublicBytes(filename), Buffer.from(' ')]);
  assert.throws(() => checkPublicProjection(data, loader, withBytes(changed)),
    { message: `${filename}: SHA-256 mismatch` });

  const fixture = { ...data, manifest: { ...data.manifest, files: { ...data.manifest.files } } };
  delete fixture.manifest.files[filename];
  assert.throws(() => checkPublicProjection(fixture, loader),
    { message: `${filename}: missing manifest entry` });

  function rehashedClaim(claim, count = 1) {
    const bytes = Buffer.from(JSON.stringify({ claims: [claim] }));
    fixture.manifest.files[filename] = { sha256: sha256(bytes), count };
    return () => checkPublicProjection(fixture, loader, withBytes(bytes));
  }
  const claim = { id: 'fixture-claim', subject_id: openedSubject.id };
  assert.throws(rehashedClaim(claim, 0),
    error => error.message.startsWith(`${filename}: manifest count mismatch`));
  assert.throws(rehashedClaim(claim),
    error => error.message.startsWith(`${filename}: ${claim.id} belongs in a different claims bucket`));
  const unknownSubject = 'fixture-missing-subject';
  assert.throws(rehashedClaim({ ...claim, subject_id: unknownSubject }),
    { message: `${filename}: ${claim.id} has unknown subject ${unknownSubject}` });
}

async function main() {
  const normal = makeHarness();
  const initial = await normal.loader.load();
  assert.equal(initial.manifest.files['claims.json'], undefined);
  assert.equal(shardRequests(normal.requests).length, 0);

  // A person whose claim_ids promise at least one claim.
  const subject = initial.people.find(function (person) {
    return person.claim_ids && person.claim_ids.length > 0;
  });
  assert.ok(subject, 'fixture catalog has a person with claims');
  const bucket = normal.loader.claimsBucket(subject.id);
  assert.ok(bucket >= 0 && bucket < normal.loader.CLAIMS_SHARD_COUNT);

  // Concurrent loads of the same subject share one shard request.
  const concurrent = await Promise.all([
    normal.loader.loadClaimsForSubject(subject.id),
    normal.loader.loadClaimsForSubject(subject.id),
  ]);
  assert.deepStrictEqual(concurrent[0], concurrent[1]);
  assert.equal(concurrent[0].length, subject.claim_ids.length);
  assert.ok(concurrent[0].every(function (claim) {
    return claim.subject_id === subject.id;
  }));
  assert.equal(shardRequests(normal.requests).length, 1);

  // A different subject in the same bucket is served from the cached shard.
  const sameBucket = initial.people.find(function (person) {
    return (
      person.id !== subject.id &&
      person.claim_ids && person.claim_ids.length > 0 &&
      normal.loader.claimsBucket(person.id) === bucket
    );
  });
  if (sameBucket) {
    const cached = await normal.loader.loadClaimsForSubject(sameBucket.id);
    assert.equal(shardRequests(normal.requests).length, 1);
    assert.equal(cached.length, sameBucket.claim_ids.length);
  }

  checkPublicProjection(initial, normal.loader);
  testUnopenedShard(initial, normal.loader, subject, normal.requests);

  // A corrupted shard fails closed, then recovers on retry.
  const retry = makeHarness({ corruptShardRequests: 1 });
  await retry.loader.load();
  await assert.rejects(
    retry.loader.loadClaimsForSubject(subject.id),
    /SHA-256 mismatch while loading claims\/shard-/
  );
  const recovered = await retry.loader.loadClaimsForSubject(subject.id);
  assert.equal(recovered.length, subject.claim_ids.length);
  assert.equal(shardRequests(retry.requests).length, 2);
  console.log('Data loader and all public projection files verified');
}

main().catch(function (error) {
  console.error(error);
  process.exitCode = 1;
});
