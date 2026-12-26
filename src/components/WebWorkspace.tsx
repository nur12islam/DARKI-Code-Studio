import { useEffect, useRef, useState } from 'react';
import { AlertTriangle, ArrowUpRight, Check, ChevronRight, Code2, Download, FileCode2, FolderOpen, GitBranch, Github, KeyRound, Search, ShieldCheck, Sparkles, X, Zap } from 'lucide-react';
import { askAi, commitRepoFile, exchangeOpenRouterCode, MAX_FILE, openRepo, readRepoFile, readText, safeDisplayPath, startOpenRouterAuth, type AiProposal, type Repo } from '../lib/webIntegrations';
import './webWorkspace.css';

const releaseUrl='https://github.com/nur12islam/DARKI-Code-Studio/releases';
const repoUrl='https://github.com/nur12islam/DARKI-Code-Studio';
const policyUrl=repoUrl+'/blob/dot/release-and-workspace-readiness/PRIVACY.md';
type Entry={path:string;file?:File;sha?:string};
type Panel='files'|'editor'|'ai'|'github';
type Proposal=AiProposal & {path:string;before:string};
function errorText(error:unknown){return error instanceof Error?error.message:'Request failed.';}
const tokens=/(\/\/[^\n]*|\/\*[\s\S]*?\*\/|#[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\b(?:const|let|var|function|return|import|export|from|class|interface|type|async|await|if|else|for|while|true|false|null|undefined|new|def|fn|pub|struct|impl|use|match|try|catch|throw)\b|\b\d+(?:\.\d+)?\b)/g;
function HighlightedEditor({path,value,onChange,disabled}:{path:string;value:string;onChange:(v:string)=>void;disabled:boolean}){
 const pre=useRef<HTMLPreElement>(null);const highlighted=value.length<=100_000;
 return <div className={'web-code '+(highlighted?'highlighted':'')}>{highlighted&&<pre ref={pre} aria-hidden="true">{value.split(tokens).map((t,i)=>i%2?<span key={i} className={/^(\/\/|\/\*|#)/.test(t)?'tok-comment':/^["'`]/.test(t)?'tok-string':/^\d/.test(t)?'tok-number':'tok-keyword'}>{t}</span>:t)}{'\n'}</pre>}<textarea aria-label={'Edit '+path} spellCheck={false} autoCapitalize="off" autoCorrect="off" disabled={disabled} value={value} onChange={e=>onChange(e.target.value)} onScroll={e=>{if(pre.current){pre.current.scrollTop=e.currentTarget.scrollTop;pre.current.scrollLeft=e.currentTarget.scrollLeft;}}}/></div>;
}
export function WebWorkspace(){
 const picker=useRef<HTMLInputElement>(null),filePicker=useRef<HTMLInputElement>(null),epoch=useRef(0),aiAbort=useRef<AbortController|null>(null),verifier=useRef(''),lock=useRef(false);
 const [files,setFiles]=useState<Entry[]>([]),[project,setProject]=useState(''),[repo,setRepo]=useState<Repo|null>(null),[active,setActive]=useState<Entry|null>(null);
 const [original,setOriginal]=useState(''),[content,setContent]=useState(''),[query,setQuery]=useState(''),[error,setError]=useState(''),[notice,setNotice]=useState(''),[busy,setBusy]=useState(false);
 const [panel,setPanel]=useState<Panel>('files'),[side,setSide]=useState<'ai'|'github'>('ai');
 const [repoInput,setRepoInput]=useState(''),[branchInput,setBranchInput]=useState(''),[token,setToken]=useState(''),[commitMessage,setCommitMessage]=useState(''),[commitUrl,setCommitUrl]=useState('');
 const [aiKey,setAiKey]=useState(''),[authLink,setAuthLink]=useState(''),[authCode,setAuthCode]=useState(''),[model,setModel]=useState('openrouter/free'),[prompt,setPrompt]=useState(''),[attach,setAttach]=useState(false),[proposal,setProposal]=useState<Proposal|null>(null),[aiBusy,setAiBusy]=useState(false),[aiError,setAiError]=useState('');
 const dirty=active!==null&&content!==original;
 useEffect(()=>{picker.current?.setAttribute('webkitdirectory','');picker.current?.setAttribute('directory','');},[]);
 useEffect(()=>{if(!dirty)return;const warn=(e:BeforeUnloadEvent)=>e.preventDefault();window.addEventListener('beforeunload',warn);return()=>window.removeEventListener('beforeunload',warn);},[dirty]);
 const discard=()=>!dirty||window.confirm('Discard current changes? Download or commit them first to keep them.');
 const navigate=(p:Panel)=>{setPanel(p);if(p==='ai'||p==='github')setSide(p);};
 const resetFile=()=>{epoch.current++;aiAbort.current?.abort();setActive(null);setOriginal('');setContent('');setProposal(null);setCommitUrl('');setQuery('');setError('');setNotice('');};
 const importFolder=(list:FileList|null)=>{
  if(lock.current||!list?.length||!discard())return;
  const directory=list[0].webkitRelativePath.split('/')[0];
  const selected=Array.from(list).flatMap(file=>{const path=file.webkitRelativePath.split('/').slice(1).join('/')||file.name;return safeDisplayPath(path)&&file.size<=MAX_FILE?[{path,file}]:[];}).sort((a,b)=>a.path.localeCompare(b.path)).slice(0,5000);
  resetFile();setRepo(null);setProject(directory||'Local files');setFiles(selected);navigate('files');
 };
 const connect=async()=>{
  if(lock.current||!discard())return;lock.current=true;setBusy(true);setError('');setNotice('');
  try{const result=await openRepo(repoInput,branchInput,token.trim());resetFile();setRepo(result.repo);setProject(result.repo.owner+'/'+result.repo.name);setFiles(result.files);setNotice(result.limited?'Repository listing limited to 5,000 supported files.':'Repository connected. Choose a file.');navigate('files');}
  catch(e){setError(errorText(e));}finally{setBusy(false);lock.current=false;}
 };
 const open=async(item:Entry)=>{
  if(lock.current||active?.path===item.path||!discard())return;
  lock.current=true;setBusy(true);setError('');setNotice('');const id=++epoch.current;aiAbort.current?.abort();setProposal(null);
  try{let text:string,sha=item.sha;if(item.file){text=readText(await item.file.arrayBuffer());}else if(repo){const result=await readRepoFile(repo,item.path,token.trim());text=result.text;sha=result.sha;}else throw Error('Repository disconnected.');
   if(epoch.current!==id)return;setActive({...item,sha});setOriginal(text);setContent(text);setAttach(false);setCommitUrl('');navigate('editor');
  }catch(e){if(epoch.current===id)setError(errorText(e));}finally{setBusy(false);lock.current=false;}
 };
 const download=()=>{if(!active)return;const a=document.createElement('a'),url=URL.createObjectURL(new Blob([content],{type:'text/plain;charset=utf-8'}));a.href=url;a.download=active.path.split('/').at(-1)||'file.txt';document.body.appendChild(a);a.click();a.remove();window.setTimeout(()=>URL.revokeObjectURL(url),10_000);if(!repo)setOriginal(content);setNotice('Downloaded a copy.');};
 const commit=async()=>{
  if(lock.current||!active?.sha||!repo||!dirty||!token.trim()||!commitMessage.trim())return;
  if(!window.confirm('Commit reviewed changes to '+repo.owner+'/'+repo.name+' / '+repo.branch+' / '+active.path+'?'))return;
  lock.current=true;setBusy(true);setError('');setNotice('');
  try{const result=await commitRepoFile(repo,active.path,active.sha,content,commitMessage,token.trim());setActive({...active,sha:result.sha});setOriginal(content);setCommitUrl(result.url);setNotice('Commit created on '+repo.branch+'.');setCommitMessage('');}
  catch(e){setError(errorText(e));}finally{setBusy(false);lock.current=false;}
 };
 const startAuth=async()=>{try{setAiError('');const auth=await startOpenRouterAuth();verifier.current=auth.verifier;setAuthLink(auth.url);}catch(e){setAiError(errorText(e));}};
 const finishAuth=async()=>{if(aiBusy)return;setAiBusy(true);setAiError('');try{const key=await exchangeOpenRouterCode(authCode,verifier.current);setAiKey(key);setAuthCode('');setAuthLink('');verifier.current='';}catch(e){setAiError(errorText(e));}finally{setAiBusy(false);}};
 const run=async()=>{
  if(aiBusy||!prompt.trim()||!aiKey.trim())return;
  const selected=attach&&active?{path:active.path,content}:null;
  if(selected&&(!safeDisplayPath(selected.path)||selected.content.length>40_000)){setAiError('Choose a supported file under 40,000 characters.');return;}
  const id=epoch.current,controller=new AbortController();aiAbort.current=controller;setAiBusy(true);setAiError('');setProposal(null);
  try{const result=await askAi(aiKey.trim(),model,prompt,selected,controller.signal);if(epoch.current===id&&!controller.signal.aborted)setProposal({...result,replacement:selected?result.replacement:null,path:selected?.path||'',before:selected?.content||''});}
  catch(e){if(!controller.signal.aborted)setAiError(errorText(e));}finally{if(aiAbort.current===controller){setAiBusy(false);aiAbort.current=null;}}
 };
 const canApply=!!proposal&&proposal.replacement!==null&&active?.path===proposal.path&&content===proposal.before&&!busy;
 const reset=()=>{if(lock.current||!discard())return;resetFile();setRepo(null);setProject('');setFiles([]);setToken('');navigate('files');};
 return <div className="web-shell updated-workspace">
  <header className="web-header">
   <div className="web-brand"><span className="web-logo"><Zap size={20}/></span><span><strong>DARKI <i>CODE STUDIO</i></strong><small>Develop on your terms</small></span></div>
   <nav><button className="web-secondary" onClick={()=>navigate('github')}><Github size={16}/> <span>GitHub</span></button><button className="web-ai-button" onClick={()=>navigate('ai')}><Sparkles size={16}/> AI Coding</button><a className="web-desktop-link" href={releaseUrl} target="_blank" rel="noreferrer"><Download size={16}/> Windows</a></nav>
  </header>
  <input type="file" ref={picker} multiple hidden onChange={e=>{importFolder(e.target.files);e.target.value='';}} aria-label="Choose local project folder"/>
  <input type="file" ref={filePicker} multiple hidden onChange={e=>{importFolder(e.target.files);e.target.value='';}} aria-label="Choose local files"/>
  <div className="web-topline"><span><ShieldCheck size={14}/> {repo?'GitHub workspace':project?'Local workspace':'Browser workspace'}</span><a href={policyUrl} target="_blank" rel="noreferrer">Privacy &amp; data</a><a href={repoUrl} target="_blank" rel="noreferrer">Source</a></div>
  <div className="web-alerts" aria-live="polite">{error&&<p className="web-error"><AlertTriangle size={15}/>{error}</p>}{notice&&<p className="web-notice"><Check size={15}/>{notice} {commitUrl&&<a href={commitUrl} target="_blank" rel="noreferrer">View commit</a>}</p>}</div>
  <main className="web-workspace web-workspace-v2">
   <aside className={'web-explorer web-pane '+(panel==='files'?'mobile-active':'')}>
    <div className="web-section-heading"><FolderOpen size={17}/><strong>Explorer</strong>{project&&<button aria-label="Close workspace" className="web-icon" onClick={reset}><X size={16}/></button>}</div>
    <div className="web-project">{project||'No project open'}{repo&&<small><GitBranch size={12}/>{repo.branch}</small>}</div>
    <div className="web-explorer-actions"><button className="web-primary" disabled={busy} onClick={()=>picker.current?.click()}><FolderOpen size={15}/> Folder</button><button className="web-secondary" disabled={busy} onClick={()=>filePicker.current?.click()}><FileCode2 size={15}/> Files</button></div>
    <button className="web-github-entry" onClick={()=>navigate('github')}><Github size={17}/> Open GitHub repository <ChevronRight size={15}/></button>
    <label className="web-search"><Search size={16}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Find a file" aria-label="Find a file"/></label>
    <div className="web-file-count">{files.length} supported text files <span>{repo?'· GitHub':'· local'}</span></div>
    <div className="web-file-list">{files.filter(f=>f.path.toLowerCase().includes(query.toLowerCase())).map(f=><button key={f.path} disabled={busy} className={active?.path===f.path?'active':''} onClick={()=>void open(f)} title={f.path}><FileCode2 size={14} className={/\.tsx?$|\.jsx?$/.test(f.path)?'file-code':/\.css$/.test(f.path)?'file-style':'file-doc'}/><span>{f.path}</span></button>)}</div>
    {!files.length&&<p className="web-hint">Open your project or a public GitHub repo. No demo files are preloaded.</p>}
   </aside>
   <section className={'web-editor web-pane '+(panel==='editor'?'mobile-active':'')}>
    <div className="web-toolbar"><span>{active?.path||'Editor'}{dirty&&<b> · Modified</b>}</span><button className="web-secondary" disabled={!active||busy} onClick={download}><Download size={15}/> Copy</button>{repo&&<button className="web-primary" onClick={()=>navigate('github')} disabled={!dirty||busy}><GitBranch size={14}/> Review commit</button>}</div>
    {busy?<div className="web-editor-empty"><p>Loading…</p></div>:active?<HighlightedEditor path={active.path} value={content} onChange={setContent} disabled={busy}/>:<div className="web-editor-empty"><div className="web-editor-mark"><Code2 size={35}/></div><h1>Start building.</h1><p>Open local code or connect a GitHub repository. Ask the AI assistant to explain or propose changes, then review and apply them yourself.</p><button className="web-primary" onClick={()=>navigate('github')}><Github size={17}/> Connect GitHub</button><button className="web-ai-button" onClick={()=>navigate('ai')}><Sparkles size={17}/> AI Coding</button></div>}
    <div className="web-status"><ShieldCheck size={14}/> {repo?'GitHub writes require an explicit reviewed commit.':'Local edits remain in memory. Download to keep them.'}</div>
   </section>
   <aside className={'web-sidepanel web-pane '+(panel==='ai'||panel==='github'?'mobile-active':'')}>
    <div className="web-side-tabs"><button className={side==='ai'?'selected-ai':''} onClick={()=>navigate('ai')}><Sparkles size={16}/> AI Coding</button><button className={side==='github'?'selected-git':''} onClick={()=>navigate('github')}><Github size={16}/> GitHub</button></div>
    {side==='github'?<div className="web-integration">
      <h2><Github size={19}/> GitHub connector</h2><p>Browse real public or authorized private repositories. No token is required for public reading.</p>
      <label>Repository<input aria-label="GitHub repository" placeholder="owner/repo" value={repoInput} onChange={e=>setRepoInput(e.target.value)} disabled={busy}/></label>
      <label>Branch<input aria-label="GitHub branch" placeholder="Default branch (read-only)" value={branchInput} onChange={e=>setBranchInput(e.target.value)} disabled={busy}/></label>
      <label>Fine-grained access token <small>optional, memory only</small><input type="password" autoComplete="off" aria-label="GitHub token" value={token} onChange={e=>setToken(e.target.value)} disabled={busy||!!repo}/></label>
      <p className="web-mini">For private repos or commits, create a short-lived <a href="https://github.com/settings/personal-access-tokens" target="_blank" rel="noreferrer">repository-scoped token</a> with only Contents permissions. Never use an unrestricted token.</p>
      <button className="web-git-button" disabled={busy||!repoInput.trim()} onClick={()=>void connect()}><Github size={16}/>{busy?'Connecting…':'Open repository'}</button>
      {(repo||token)&&<button className="web-secondary" disabled={busy} onClick={()=>{if(!repo||discard()){if(repo){resetFile();setRepo(null);setProject('');setFiles([]);}setToken('');}}}>Disconnect &amp; clear token</button>}
      {repo&&<div className="web-connected"><Check size={16}/> {repo.owner}/{repo.name}<small>{repo.branch===repo.defaultBranch?'Default branch: read-only':'Review branch: '+repo.branch}</small></div>}
      {repo&&active&&<div className="web-review"><h3>Commit reviewed edit</h3><small>{active.path} · {repo.branch}</small><p>{dirty?'Review the original and edited versions below before committing.':'No unsaved GitHub changes.'}</p>{dirty&&<details><summary>Review original / edited code</summary><p>Original</p><pre>{original}</pre><p>Edited</p><pre>{content}</pre></details>}<label>Commit message<input value={commitMessage} aria-label="Commit message" onChange={e=>setCommitMessage(e.target.value)} placeholder="Describe the change" disabled={busy}/></label><button className="web-git-button" disabled={!dirty||!token.trim()||repo.branch===repo.defaultBranch||!commitMessage.trim()||busy} onClick={()=>void commit()}>Commit to review branch</button>{commitUrl&&<a href={commitUrl} target="_blank" rel="noreferrer">Open commit <ArrowUpRight size={12}/></a>}</div>}
     </div>:<div className="web-integration">
      <h2><Sparkles size={19}/> AI coding assistant</h2><p>Use your own OpenRouter account. Ask a question or propose an edit to the selected file.</p>
      {!aiKey&&<><button className="web-ai-button" onClick={()=>void startAuth()}><KeyRound size={15}/> Connect OpenRouter</button>{authLink&&<div className="web-connect-flow"><a className="web-secondary" href={authLink} target="_blank" rel="noreferrer">Authorize in OpenRouter <ArrowUpRight size={14}/></a><label>Paste authorization code<input value={authCode} aria-label="OpenRouter authorization code" onChange={e=>setAuthCode(e.target.value)} autoComplete="off"/></label><button className="web-ai-button" onClick={()=>void finishAuth()} disabled={aiBusy||!authCode.trim()}>Complete connection</button></div>}</>}
      <details><summary>{aiKey?'Connected · manage key':'Use an existing limited API key'}</summary><label>OpenRouter key<input type="password" autoComplete="off" aria-label="OpenRouter key" value={aiKey} onChange={e=>{setAiKey(e.target.value);setProposal(null);}} disabled={aiBusy}/></label><p className="web-mini">Keys stay in this tab's memory. Use a short-lived key with a small spending limit. Browser keys are not equivalent to the desktop secure store.</p>{aiKey&&<button className="web-secondary" disabled={aiBusy} onClick={()=>{setAiKey('');setProposal(null);}}>Clear key</button>}</details>
      <label>Model<input aria-label="Model ID" value={model} onChange={e=>setModel(e.target.value)} placeholder="openrouter/free" disabled={aiBusy}/></label>
      <label>Request<textarea aria-label="AI request" value={prompt} onChange={e=>setPrompt(e.target.value)} placeholder="Explain this code, fix a bug, or improve this file…" rows={4} disabled={aiBusy}/></label>
      <label className="web-check"><input type="checkbox" checked={attach} onChange={e=>setAttach(e.target.checked)} disabled={!active||aiBusy}/> Send selected file {active?'· '+active.path:''}</label>
      <p className="web-mini">Only your request and selected file (if checked) go to OpenRouter and its model provider. Do not send secrets. Costs depend on the selected model.</p>
      {aiBusy?<button className="web-secondary" onClick={()=>aiAbort.current?.abort()}>Stop request</button>:<button className="web-ai-button" disabled={!aiKey.trim()||!prompt.trim()||!model.trim()} onClick={()=>void run()}><Sparkles size={15}/> Ask AI</button>}
      {aiError&&<p role="alert" className="web-error">{aiError}</p>}
      {proposal&&<div className="web-review"><h3>Model response</h3><pre className="web-ai-response">{proposal.summary}</pre>{proposal.replacement!==null&&<><details open><summary>Proposed edit · {proposal.path}</summary><p>Current code</p><pre>{proposal.before}</pre><p>Proposed code</p><pre>{proposal.replacement}</pre></details><button className="web-primary" disabled={!canApply} onClick={()=>{if(canApply){setContent(proposal.replacement!);setProposal(null);navigate('editor');setNotice('Proposed edit applied to editor only. Review before committing.');}}}>Apply to editor</button>{!canApply&&<p className="web-mini">File changed since this answer: ask again before applying.</p>}</>}</div>}
      <p className="web-mini">Native terminal, multi-step autonomous execution and local Git commands require the Windows app. AI proposals here are never executed automatically.</p>
     </div>}
   </aside>
  </main>
  <nav className="web-mobile-tabs">{([{id:'files',label:'Explorer',Icon:FolderOpen},{id:'editor',label:'Editor',Icon:Code2},{id:'ai',label:'AI Coding',Icon:Sparkles},{id:'github',label:'GitHub',Icon:Github}] as const).map(({id,label,Icon})=><button key={id} className={panel===id?'active '+id:''} onClick={()=>navigate(id)}><Icon size={21}/>{label}</button>)}</nav>
  <footer className="web-desktop-footer">DARKI · Browser preview <span>·</span><a href={repoUrl+'/blob/111e77cefe122dad8787d464b2a8abbaebbc493b/docs/CODE_SIGNING.md'} target="_blank" rel="noreferrer">Code signing policy</a></footer>
 </div>;
}
