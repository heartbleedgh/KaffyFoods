import test from 'node:test';
import assert from 'node:assert/strict';
import { validateReviewFile, MAX_IMAGE_BYTES, MAX_VIDEO_BYTES } from './reviews-config';
test('screenshot limits and formats', () => {
  for (const type of ['image/jpeg','image/png','image/webp']) assert.equal(validateReviewFile({type,size:MAX_IMAGE_BYTES},'whatsapp'),null);
  assert.notEqual(validateReviewFile({type:'image/png',size:MAX_IMAGE_BYTES+1},'whatsapp'),null);
  assert.notEqual(validateReviewFile({type:'image/svg+xml',size:100},'whatsapp'),null);
  assert.notEqual(validateReviewFile({type:'video/mp4',size:100},'whatsapp'),null);
});
test('video limits and formats', () => {
  for (const type of ['video/mp4','video/webm']) assert.equal(validateReviewFile({type,size:MAX_VIDEO_BYTES},'video'),null);
  assert.notEqual(validateReviewFile({type:'video/mp4',size:MAX_VIDEO_BYTES+1},'video'),null);
  assert.notEqual(validateReviewFile({type:'video/mp4',size:0},'video'),null);
  assert.notEqual(validateReviewFile({type:'text/html',size:10},'video'),null);
});
