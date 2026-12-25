import { useEffect, useRef, useState } from 'react';
import { AlertTriangle, ArrowUpRight, Code2, Download, FileCode2, FolderOpen, Github, Search, ShieldCheck, Sparkles, X, Zap } from 'lucide-react';
import './webWorkspace.css';

const releaseUrl = 'https://github.com/nur12islam/DARKI-Code-Studio/releases';
const repoUrl = 'https://github.com/nur12islam/DARKI-Code-Studio';
const ignored = new Set(['node_modules','.git','.ssh','.aws','dist','build','release','coverage','.next','.venv','venv','.cache']);
const textFile = /\.(?:tsx?|jsx?|mjs|cjs|json|html?|css|scss|md|txt|svg|py|rs|go|java|cs|sh|ps1|ya?ml|toml|xml|sql|vue|svelte|gitignore)$/i;

function safeDisplayPath(path: string) {
  const segments = path.split('/').map(part=>part.toLowerCase());
  const name=segments.at(-1) || '';
  if(segments.some(part=>ignored.has(part)) || /(^\.env(?:\.|$)|^\.npmrc$|^\.netrc$|^auth\.json$|^credentials\.json$|^secrets\.json$|^service-account\.json$|^id_(?:rsa|dsa|ed25519|ecdsa)$|\.(?:pem|p12|pfx|key|jks|keystore)$)/i.test(name)) return false;
  return textFile.test(name) || ['dockerfile','makefile','license','readme'].includes(name);
}

type LocalFile = { path:string; file:File };
export function WebWorkspace() {
  const picker=useRef<HTMLInputElement>(null);
  const filePicker=useRef<HTMLInputElement>(null);
  const request=useRef(0);
  const [files,setFiles]=useState<LocalFile[]>([]);
  const [project,setProject]=useState('');
  const [active,setActive]=useState<LocalFile|null>(null);
  const [original,setOriginal]=useState('');
  const [content,setContent]=useState('');
  const [query,setQuery]=useState('');
  const [error,setError]=useState('');
  const [loading,setLoading]=useState(false);
  const dirty=active!==null&&content!==original;
  useEffect(()=>{
    if(!picker.current)return;
    picker.current.setAttribute('webkitdirectory','');
    picker.current.setAttribute('directory','');
  },[]);
  useEffect(()=>{
    if(!dirty)return;
    const warn=(e:BeforeUnloadEvent)=>{e.preventDefault();};
    window.addEventListener('beforeunload',warn);
    return ()=>window.removeEventListener('beforeunload',warn);
  },[dirty]);
  const discard=()=>!dirty||window.confirm('This browser-only edit has not been downloaded. Discard it?');
  const importFolder=(list:FileList|null)=>{
    if(!list?.length||!discard())return;
    const directory=list[0].webkitRelativePath.split('/')[0];
    const selected=Array.from(list).flatMap(file=>{
      const relative=file.webkitRelativePath.split('/').slice(1).join('/') || file.name;
      return safeDisplayPath(relative)&&file.size<=2_500_000?[{path:relative,file}]:[];
    }).sort((a,b)=>a.path.localeCompare(b.path)).slice(0,5000);
    request.current++;
    setProject(directory || 'Local files');setFiles(selected);setActive(null);setOriginal('');setContent('');setQuery('');setError('');setLoading(false);
  };
  const open=async(item:LocalFile)=>{
    if(active?.path===item.path||!discard())return;
    const id=++request.current;setLoading(true);setError('');
    try{
      const bytes=await item.file.arrayBuffer();
      const parsed=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(bytes);
      if(parsed.includes('\0'))throw new Error('Not a text file.');
      if(id!==request.current)return;
      setActive(item);setOriginal(parsed);setContent(parsed);
    }catch{if(id===request.current)setError('This file is not a supported UTF-8 text document.');}
    finally{if(id===request.current)setLoading(false);}
  };
  const download=()=>{
    if(!active)return;
    const a=document.createElement('a'),url=URL.createObjectURL(new Blob([content],{type:'text/plain;charset=utf-8'}));
    a.href=url;a.download=active.file.name;document.body.appendChild(a);a.click();a.remove();window.setTimeout(()=>URL.revokeObjectURL(url),10000);
    setOriginal(content);
  };
  return <div className="web-shell">
    <header className="web-header">
      <div className="web-brand"><span className="web-logo"><Zap size={20}/></span><span><strong>DARKI Code Studio</strong><small>Open-source coding workspace</small></span></div>
      <nav><a href={repoUrl} target="_blank" rel="noreferrer"><Github size={17}/> <span>Source code</span></a><a href={releaseUrl} target="_blank" rel="noreferrer" className="web-primary"><Download size={16}/> <span>Windows releases</span></a></nav>
    </header>
    <input type="file" ref={picker} multiple hidden onChange={e=>{importFolder(e.target.files);e.target.value='';}} aria-label="Choose local project folder"/>
    <input type="file" ref={filePicker} multiple hidden onChange={e=>{importFolder(e.target.files);e.target.value='';}} aria-label="Choose local files"/>
    {!project?<main className="web-welcome">
      <div className="web-eyebrow"><ShieldCheck size={16}/> MIT LICENSED · REAL WORKSPACE</div>
      <h1>Start with your own code.</h1>
      <p>Open a real folder to browse, search, edit and download files locally. For AI agents, Git, terminals, and development servers, use the Windows app.</p>
      <div className="web-cta"><button className="web-primary" onClick={()=>picker.current?.click()}><FolderOpen size={19}/> Open local folder</button><button className="web-secondary" onClick={()=>filePicker.current?.click()}><FileCode2 size={16}/> Open files</button><a className="web-secondary" href={releaseUrl} target="_blank" rel="noreferrer">Get the desktop app <ArrowUpRight size={17}/></a></div>
      <div className="web-feature-grid">
        <article><Code2 size={23}/><h2>Your project, not a sample</h2><p>Work with files you select. Nothing is uploaded to a server.</p></article>
        <article><Sparkles size={23}/><h2>Real agent on desktop</h2><p>Connect your provider, see tool activity and review code changes before applying them.</p></article>
        <article><ShieldCheck size={23}/><h2>Explicit control</h2><p>Browser edits stay in memory; downloading a file creates a copy instead of modifying the original.</p></article>
      </div>
      <footer>Source is available on GitHub. Verify the signature and checksum of desktop releases before installing. <a href={repoUrl + "/blob/111e77cefe122dad8787d464b2a8abbaebbc493b/PRIVACY.md"} target="_blank" rel="noreferrer">Privacy</a> · <a href={repoUrl + "/blob/111e77cefe122dad8787d464b2a8abbaebbc493b/docs/CODE_SIGNING.md"} target="_blank" rel="noreferrer">Code signing policy</a></footer>
    </main>:
    <main className="web-workspace">
      <aside className="web-explorer"><div className="web-side-title"><FolderOpen size={17}/><strong>{project}</strong><button className="web-icon" title="Switch folder" aria-label="Switch folder" onClick={()=>picker.current?.click()}><FolderOpen size={16}/></button></div>
        <label className="web-search"><Search size={16}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Find a file" aria-label="Find a file"/></label>
        <div className="web-file-count">{files.length} supported text files <span>· local only</span></div>
        <div className="web-file-list">{files.filter(f=>f.path.toLowerCase().includes(query.toLowerCase())).map(f=><button key={f.path} className={active?.path===f.path?'active':''} onClick={()=>void open(f)} title={f.path}><FileCode2 size={14}/><span>{f.path}</span></button>)}</div>
        {!files.length&&<p className="web-hint">No supported text files found. Generated folders and sensitive files are excluded.</p>}
      </aside>
      <section className="web-editor">
        <div className="web-toolbar"><span>{active?.path||'No file selected'}{dirty&&<b> · Unsaved</b>}</span><button className="web-secondary" disabled={!active||loading} onClick={download}><Download size={15}/> Download file</button><button className="web-icon" aria-label="Close folder" title="Close folder" onClick={()=>{if(discard()){request.current++;setProject('');setFiles([]);setActive(null);setContent('');setOriginal('');setLoading(false);setError('');}}}><X size={17}/></button></div>
        {error&&<p className="web-error" role="alert"><AlertTriangle size={15}/>{error}</p>}
        {loading?<p className="web-hint">Reading selected file…</p>:active?<textarea aria-label={'Edit '+active.path} spellCheck={false} value={content} onChange={e=>setContent(e.target.value)} />:<div className="web-editor-empty"><FileCode2 size={32}/><h2>Choose a file to view or edit</h2><p>The original file stays unchanged. Download a copy to keep edits.</p></div>}
        <div className="web-status"><ShieldCheck size={14}/> Local browser workspace · AI, Git and shell require desktop.</div>
      </section>
    </main>}
  </div>;
}
