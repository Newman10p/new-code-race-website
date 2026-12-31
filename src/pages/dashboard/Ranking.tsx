import {useState} from 'react'
import {usePractice} from '../../lib/practiceStore'
import {initialLeaderboard} from '../../data'
import {currentStudent} from '../../data/dashboardData'
export default function Ranking(){
 const [league,toggle]=useState(false),[query,filter]=useState('')
 const {rank}=usePractice()
 const rows=league?initialLeaderboard.map((r,i)=>({place:i+1,name:r.name,detail:r.school,value:r.points+' pts'})):rank.board.map(r=>({place:r.rank,name:r.you?currentStudent.name:r.name,detail:r.you?'You':currentStudent.school,value:r.xp+' XP'}))
 const visible=rows.filter(r=>(r.name+' '+r.detail).toLowerCase().includes(query.toLowerCase()))
 return <div className="mx-auto max-w-4xl"><p className="mono-label">Season 01 · Preview standings</p><h1 className="display text-4xl font-semibold my-5">Leaderboard</h1>
 <div className="flex flex-wrap items-center gap-3 mb-6">{['My school','Inter-school'].map((v,i)=><button key={v} className="rounded-xl px-4 py-3 aria-pressed:bg-[var(--blue-soft)] aria-pressed:text-[var(--blue)]" aria-pressed={league===!!i} onClick={()=>{toggle(!!i);filter('')}}>{v}</button>)}<input type="search" className="p-3 rounded-xl sm:ml-auto border border-[var(--border)] bg-[var(--surface)]" value={query} onChange={e=>filter(e.target.value)} placeholder="Search rankings"/></div>
 {visible.map(r=><div key={r.place} className="flex items-center gap-6 py-5 border-b border-[var(--border)]"><span className="text-[var(--blue)] font-mono">#{r.place}</span><div>{r.name}<div className="text-sm text-[var(--text-2)]">{r.detail}</div></div><strong className="ml-auto">{r.value}</strong></div>)}
 {!visible.length&&<p>No matching students or schools.</p>}</div>
}
