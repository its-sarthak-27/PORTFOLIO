import test from 'node:test';
import assert from 'node:assert/strict';
import {selectHomePhotos,resolveLeetCodeUsername,leetCodeUsernameFromUrl} from '../src/utils/portfolioContent.js';
import {resolveLeetCodeUsername as adminResolve,schema} from '../public/schema.js';

test('homepage shows a bounded fallback when imported photos are not featured',()=>{
 const photos=Array.from({length:54},(_,i)=>({id:i,image:'photo.webp',featured:false}));
 assert.deepEqual(selectHomePhotos(photos,p=>!!p.image).map(x=>x.id),[0,1,2,3,4,5,6,7]);
 photos[15].featured=true;photos[20].featured=true;
 assert.deepEqual(selectHomePhotos(photos,p=>!!p.image).map(x=>x.id),[15,20]);
 assert.deepEqual(selectHomePhotos([{archived:true,image:'a'},{image:''}],p=>!!p.image),[]);
});
test('LeetCode uses own username from profile URL instead of stale metric',()=>{
 const row={title:'LeetCode',value:'priyaayadav',githubUsername:'Sarthak27_',href:'https://leetcode.com/u/Sarthak27_/'};
 for(const resolve of [resolveLeetCodeUsername,adminResolve]){
  assert.equal(resolve(row),'Sarthak27_');
  assert.equal(resolve({...row,leetcodeUsername:'new_name'}),'new_name');
  assert.equal(resolve({githubUsername:'legacy_name'}),'legacy_name');
  assert.equal(resolve(null,'Sarthak27_'),'Sarthak27_');
 }
 assert.equal(leetCodeUsernameFromUrl('https://example.com/u/fake/'),'');
 assert.equal(leetCodeUsernameFromUrl('https://leetcode.com/u/Sarthak27_/'),'Sarthak27_');
 assert.ok(schema.activity.fields.some(f=>f.key==='leetcodeUsername'&&f.label==='LeetCode username'));
});
