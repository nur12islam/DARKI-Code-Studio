import test from 'node:test';
import assert from 'node:assert/strict';
import { safeDisplayPath, parseRepo, utf8Base64, decodeText, openRepo, readRepoFile, commitRepoFile, askAi, parseProposal } from '../src/lib/webIntegrations';
test('paths reject secrets, traversal, workflow and generated directories',()=>{
 for(const p of ['.env','bad/.github/workflows/test.yml','../foo.ts','/a.ts','node_modules/x.js','a/key.pem','a\\file.ts'])assert.equal(safeDisplayPath(p),false,p);
 assert.equal(safeDisplayPath('src/App.tsx'),true);
 assert.deepEqual(parseRepo('https://github.com/example/repo.git'),{owner:'example',name:'repo'});
 assert.throws(()=>parseRepo('https://other.net/a/b'));
 assert.equal(decodeText(utf8Base64('हेलो 日本語 💻')),'हेलो 日本語 💻');
});
test('GitHub reads scoped text tree then commits exact SHA on a non-default branch',async()=>{
 const calls:{url:string;init?:RequestInit}[]=[];
 const mock:typeof fetch=async(input,init)=>{const url=String(input);calls.push({url,init});let result:unknown;
 if(url.endsWith('/repos/demo/code'))result={default_branch:'main'};
 else if(url.includes('/git/trees/'))result={truncated:false,tree:[{type:'blob',mode:'100644',path:'src/a.ts',sha:'old',size:12},{type:'blob',mode:'120000',path:'link.ts',sha:'x',size:1}]};
 else if(init?.method==='PUT')result={content:{sha:'new'},commit:{sha:'commit'}};
 else result={type:'file',encoding:'base64',content:utf8Base64('old'),size:3,sha:'old'};
 return new Response(JSON.stringify(result),{status:200});};
 const {repo,files}=await openRepo('demo/code','test/feature','scoped',mock);
 assert.equal(files.length,1);assert.ok(calls[1].url.includes('test%2Ffeature'));
 const file=await readRepoFile(repo,files[0].path,'scoped',mock);
 assert.equal(file.text,'old');await commitRepoFile(repo,files[0].path,file.sha,'new','Fix','scoped',mock);
 const body=JSON.parse(String(calls.at(-1)?.init?.body));assert.deepEqual(body,{message:'Fix',content:utf8Base64('new'),sha:'old',branch:'test/feature'});
 await assert.rejects(()=>commitRepoFile({...repo,branch:'main'},'src/a.ts','old','new','Fix','scoped',mock),/non-default/);
});
test('AI sends only explicitly supplied context and returns proposed changes, never executes them',async()=>{
 let body:unknown;const mock:typeof fetch=async(url,init)=>{assert.equal(url,'https://openrouter.ai/api/v1/chat/completions');body=JSON.parse(String(init?.body));return new Response(JSON.stringify({choices:[{message:{content:'{"summary":"Fix syntax","replacement":"const x=1;"}'}}]}));};
 const result=await askAi('dummy','test/model','Fix',{path:'src/a.ts',content:'const x ='},undefined,mock);
 assert.deepEqual(result,{summary:'Fix syntax',replacement:'const x=1;'});
 assert.match(JSON.stringify(body),/src\/a.ts/);
 assert.deepEqual(parseProposal('Unstructured answer'),{summary:'Unstructured answer',replacement:null});
});

test('GitHub rate limit respects reset and blocks repeated requests without retrying',async()=>{
 let calls=0;const mock:typeof fetch=async()=>{calls++;return new Response(JSON.stringify({message:'API rate limit exceeded'}),{status:403,headers:{'x-ratelimit-remaining':'0','x-ratelimit-reset':String(Math.ceil(Date.now()/1000)+120)}});};
 await assert.rejects(()=>openRepo('demo/code','','',mock),/rate limit reached.*Retry in about [23] minutes/);
 await assert.rejects(()=>openRepo('demo/code','','',mock),/rate limit reached/);
 assert.equal(calls,1);
});
test('GitHub distinguishes permission denial and secondary rate limits without exposing response body',async()=>{
 const declined:typeof fetch=async()=>new Response(JSON.stringify({message:'Forbidden private detail'}),{status:403});
 await assert.rejects(()=>openRepo('demo/code','','scoped',declined),e=>e instanceof Error&&e.message.includes('denied access (403)')&&!e.message.includes('private detail'));
 const secondary:typeof fetch=async()=>new Response(JSON.stringify({message:'secondary rate limit'}),{status:429,headers:{'retry-after':'90'}});
 await assert.rejects(()=>openRepo('demo/code','','',secondary),/rate limit reached.*Retry in about 2 minutes/);
 const badToken:typeof fetch=async()=>new Response('',{status:401});
 await assert.rejects(()=>openRepo('demo/code','','bad',badToken),/rejected the token/);
});
