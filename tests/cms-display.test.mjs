import test from 'node:test';
import assert from 'node:assert/strict';
import {publicSocials,footerNavigation,resolveGitHubUsername,mergeContent} from '../src/utils/cmsDisplay.js';
test('public socials use saved URLs, display names, order and archive state',()=>{
 const rows=[{id:'email',title:'Email',href:'mailto:owner@example.com',order:4},{id:'linkedin',title:'LinkedIn',href:'https://www.linkedin.com/in/owner/',order:2},{id:'ig',title:'Instagram',href:'https://instagram.com/owner',order:5},{id:'github',title:'GitHub',href:'https://github.com/owner',order:1},{id:'x',title:'X',href:'https://x.com/',order:3},{title:'Hidden',href:'https://example.com',archived:true},{title:'Invalid',href:'javascript:alert(1)'},{title:'Soon',href:'#'}];
 const result=publicSocials(rows);
 assert.deepEqual(result.map(r=>r.kind),['github','linkedin','x','email','instagram']);
 assert.equal(result[1].username,'owner');assert.equal(result[3].username,'owner@example.com');
 assert.deepEqual(publicSocials([]),[]);assert.deepEqual(publicSocials(null),[]);
});
test('footer navigation follows enabled CMS navigation and home sections',()=>{
 const normalize=x=>String(x).replace(/^\/?#?/,'').replace('activity','coding')||'home';
 const rows=[{title:'Home',href:'#home',order:1},{title:'Photos',href:'#photography',order:2},{title:'Projects',href:'#projects',order:3},{title:'Contact',href:'#contact',order:4}];
 const nav=footerNavigation(rows,[{key:'contact'}],normalize,['home','photography','projects','contact']);
 assert.deepEqual(nav.map(x=>x.href),['/','/photography','/#contact']);
 assert.deepEqual(footerNavigation([],null,normalize,['home']),[]);
});
test('GitHub live stats use the explicit username or saved profile URL',()=>{
 assert.equal(resolveGitHubUsername({githubUsername:'new-user',value:'old-user'}),'new-user');
 assert.equal(resolveGitHubUsername({href:'https://github.com/new-user',value:'old-user'}),'new-user');
 assert.equal(resolveGitHubUsername({href:'https://fake.example/new-user'},'fallback'),'fallback');
});

test('content refresh updates edited sections without replacing unchanged sections',()=>{
 const first=mergeContent(null,{socials:[{title:'GitHub',href:'https://github.com/old'}],projects:[{id:'p'}]});
 assert.equal(mergeContent(first,JSON.parse(JSON.stringify(first))),first);
 const second=mergeContent(first,{socials:[{title:'GitHub',href:'https://github.com/new'}],projects:[{id:'p'}]});
 assert.equal(second.projects,first.projects);assert.notEqual(second.socials,first.socials);
 assert.deepEqual(mergeContent(second,{socials:[],projects:second.projects}).socials,[]);
 assert.equal(mergeContent(second,null),second);
});
