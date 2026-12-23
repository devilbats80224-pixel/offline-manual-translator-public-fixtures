import {createHash} from 'node:crypto';
const sha=v=>createHash('sha256').update(JSON.stringify(v)).digest('hex');
// Exact scoped source/target association, not just repeated sentence hashes.
export function runtimeProofIdentity(entry){const a=entry?.association;if(!a)return null;return sha([entry.scope,a.edition,a.page,a.rotation,a.pageSha,a.unitSha,a.targetSha,a.reviewSha,a.boxes,a.neighbors]);}
export function findRuntimeProof(entry,statuses){const key=runtimeProofIdentity(entry),matches=statuses.filter(s=>s.identity===key);return matches.length===1?matches[0]:null;}
