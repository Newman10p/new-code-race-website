import {useState} from 'react'
import {BookOpen,Flag,MessagesSquare,NotebookPen,Trophy,LayoutGrid,Users} from 'lucide-react'
import {Wordmark,ThemeToggle} from '../components/Navbar'
import {desk,stored,sync,calendar} from '../lib/desk'
import {competitionsSeed,type Competition} from '../data/competitionsData'
import {seedProjects,projectCompetitions,type Project} from '../data/submissionsData'
import {academyCourses} from '../data/academyData'
import {Link,parseRoute,useRoute} from '../lib/router'
const roles=['Student','Developer','Organizer','Patron','Judge','Admin']
export function Roles(){
 return <div className="roles">{roles.map(r=><Link key={r} to={'/dashboard/'+(r==='Student'?'user':r.toLowerCase())}>{r}</Link>)}</div>
}
const tabs=['Overview','Competitions','Academy','Announcements','Reviews','Reports']
const icons=[LayoutGrid,Trophy,BookOpen,MessagesSquare,NotebookPen,Flag]
const allowed:Record<string,number[]>={Admin:[0,1,2,3,4,5],Developer:[0,1,2,3],Organizer:[0,1,3,4],Judge:[0,4],Patron:[0,4,3,2]}
export default function Staff(){
 const parts=parseRoute(useRoute()).path.split('/')
 const role=roles.find(r=>r.toLowerCase()===parts[2])||'Admin'
 const active=allowed[role].find(i=>tabs[i].toLowerCase()===parts[3])??0
 const [projects,setProjects]=useState<Project[]>(()=>stored('cq-submissions-v1',seedProjects))
 const [note,set]=useState(''),[,update]=useState(0)
 const [judge,switchMode]=useState(role==='Judge')
 const reports=stored<{reports:{id:string,kind:string,reason:string,refId:string}[]}>('cq-hub-app-v1',{reports:[]}).reports||[]
 const events=[...desk.events,...competitionsSeed]
 const reviews=projects.filter(p=>p[judge?'judging':'patron'].status!=='NOT SUBMITTED')
 function save(msg:string){
 sync();localStorage.setItem('cq-desk',JSON.stringify(desk));update(x=>x+1);set(msg);setTimeout(()=>set(''),2300)
 }
 const href=(i:number)=>'/dashboard/'+role.toLowerCase()+'/'+tabs[i].toLowerCase()
 const totals=[0,calendar().length,academyCourses.filter(c=>c.published).length,desk.posts.length,reviews.length,reports.filter(r=>!desk.resolved.includes(r.id)).length]
 const details=['','Published rounds','Published courses','Your notices','Submitted projects','Open reports']
 return <div className="staff">
 <aside><Wordmark/><nav>{allowed[role].map(i=>{const Icon=icons[i];return <Link key={i} aria-current={active===i?'page':undefined} to={href(i)}><Icon size={18}/>{tabs[i]}</Link>})}</nav><Link to="/dashboard/user"><Users size={18}/>Student view</Link></aside>
 <article><header><span>{role} workspace</span><ThemeToggle/></header>
 <div className="mono-label">Local preview · {role}</div><h1>{tabs[active]}</h1>
 {active===0&&<><div className="totals">{allowed[role].slice(1).map(i=>{const Icon=icons[i];return <Link key={i} to={href(i)}><Icon/><strong>{totals[i]}</strong>{details[i]}</Link>})}</div><h2>Switch workspace</h2><Roles/><p>Preview changes are shared across roles in this browser.</p></>}
 {active===1&&<>
 <details><summary>Create a competition</summary><form onSubmit={e=>{
 e.preventDefault();const f=e.currentTarget,d=new FormData(f),v=(k:string)=>String(d.get(k)).trim()
 const start=+new Date(v('start')),minutes=+v('minutes'),id='local-'+Date.now(),base=competitionsSeed[0],round=base.rounds[0]
 const c:Competition={...base,id,title:v('title'),description:[v('description')],shortDescription:v('description'),publication_status:'draft',starts_at:new Date(start).toISOString(),ends_at:new Date(start+minutes*60000).toISOString(),waiting_room_opens:new Date(start-900000).toISOString(),registration_closes:new Date(start).toISOString(),durationMinutes:minutes,results_at:new Date(start+(minutes+30)*60000).toISOString(),rounds:[{...round,id:id+'r',name:'Challenge',durationMinutes:minutes,blurb:v('description'),questions:[{id:id+'q',kind:'mcq',title:v('question'),points:10,options:[v('a'),v('b'),v('c')],correctIndex:+v('answer'),explanation:v('reason')},...round.questions.filter(q=>q.kind!=='mcq')]}],waitingRoomAnnouncements:[],participants:[],schoolCount:1,registeredCount:1,scoring:['10 points for the quiz plus written and coding tasks.']}
 c.totalPoints=c.rounds[0].questions.reduce((a,q)=>a+q.points,0)
 desk.events.unshift(c);save('Draft created');f.reset();f.closest('details')!.open=false
 }}><label>Competition name<input required name="title"/></label><label>Brief<textarea required name="description"/></label>
 <label>Starts in local time<input type="datetime-local" name="start" required/></label><label>Duration in minutes<input type="number" name="minutes" min="1" max="360" defaultValue="45" required/></label>
 <p>The Algorithms round includes the written and coding tasks from Algorithm Masters. Add your opening quiz below.</p>
 <label>Question<input name="question" required/></label>{['a','b','c'].map(k=><label key={k}>Option {k.toUpperCase()}<input required name={k}/></label>)}<label>Correct answer<select name="answer"><option value="0">A</option><option value="1">B</option><option value="2">C</option></select></label>
 <label>Explanation<input name="reason" required/></label><button>Save draft</button></form></details>
 {events.map(c=>{const live=calendar().some(x=>x.id===c.id);return <section key={c.id}><div><b>{c.title}</b><p>{c.category} · {c.durationMinutes} min · {live?'Published':'Draft'}</p></div><button onClick={()=>{desk.visibility[c.id]=!live;save(live?'Moved to drafts':'Published to competitions')}}>{live?'Unpublish':'Publish'}</button></section>})}
 <h2>Public project sharing</h2>{projectCompetitions.map(c=><section key={c.id}>{c.name}<button onClick={()=>{desk.sharing[c.id]=!c.config.showcase.enabled;save('Sharing updated')}}>{c.config.showcase.enabled?'Disable':'Enable'}</button></section>)}</>}
 {active===2&&academyCourses.map(c=><section key={c.id}><div><b>{c.title}</b><p>{c.subject} · {c.modules.length} modules</p></div><button onClick={()=>{desk.courses[c.id]=!c.published;save('Academy updated')}}>{c.published?'Unpublish':'Publish'}</button></section>)}
 {active===3&&<><form onSubmit={e=>{e.preventDefault();const f=e.currentTarget,d=new FormData(f),at=new Date().toISOString();desk.posts.unshift({id:'post'+Date.now(),title:String(d.get('title')),content:[String(d.get('body'))],published_at:at,updated_at:at,source_type:role==='Patron'?'patron':'developer',author_id:role,author_name:role,category:'School notices',priority:d.has('pin')?'important':'normal',attachments:[],is_pinned:d.has('pin'),status:'published'});save('Published to student announcements');f.reset()}}>
 <label>Title<input name="title" required/></label><label>Message<textarea name="body" required/></label><label><input type="checkbox" name="pin"/> Pin this notice</label><button>Publish announcement</button></form>
 {desk.posts.map(p=><section key={p.id}><div><b>{p.title}</b><p>{p.content}</p></div><button onClick={()=>{desk.posts=desk.posts.filter(x=>x!==p);save('Notice withdrawn')}}>Withdraw</button></section>)}</>}
 {active===4&&<>{!['Judge','Patron'].includes(role)&&<button onClick={()=>switchMode(!judge)}>Switch to {judge?'patron':'judge'} review</button>}
 <h2>{judge?'Judging':'Patron feedback'}</h2>{reviews.length===0&&<p>No projects submitted for this review.</p>}
 {reviews.map(p=><details key={p.id+judge}><summary>{p.title} · {p[judge?'judging':'patron'].status}</summary><p>{p.summary}</p><p>{p.solution}</p>
 <form onSubmit={e=>{e.preventDefault();const d=new FormData(e.currentTarget),overall=String(d.get('feedback')),at=new Date().toISOString(),score=Number(d.get('score'))
 if(judge){p.judging.status='RESULTS PUBLISHED';p.judging.result={score,maxScore:100,comments:overall,criteria:[{name:'Overall',score,max:100,comment:overall}],strengths:[],weaknesses:[],recommendations:[],rank:1,field:1,leaderboard:[{name:'You',school:'Local review',rank:1,score,you:true}]};p.judging.timeline.push({at,label:'Results published'})}
 else{p.patron.status='FEEDBACK AVAILABLE';p.patron.feedback={at,overall,strengths:[],improvements:[],suggestions:[],attachments:[],recommendation:d.has('revise')?'Revise and resubmit':'Ready for official judging'};p.patron.timeline.push({at,label:'Feedback returned'})}
 localStorage.setItem('cq-submissions-v1',JSON.stringify(projects));setProjects([...projects]);save('Review returned');e.currentTarget.closest('details')!.open=false}}>
 {judge?<label>Score out of 100<input name="score" type="number" min="0" max="100" required/></label>:<label><input type="checkbox" name="revise"/> Request revision</label>}
 <label>Feedback<textarea name="feedback" required defaultValue={judge?p.judging.result?.comments:p.patron.feedback?.overall}/></label><button>{judge?'Publish score':'Return feedback'}</button></form></details>)}</>}
 {active===5&&<>{!reports.length&&<p>No reports yet. Reports submitted in the Student Hub will appear here.</p>}{reports.map(r=><section key={r.id}><div>{r.kind} · {r.refId}<p>{r.reason}</p></div>{desk.resolved.includes(r.id)?'Resolved':<button onClick={()=>{desk.resolved.push(r.id);save('Resolved')}}>Resolve</button>}</section>)}</>}
 {note&&<output>{note}</output>}</article></div>
}
