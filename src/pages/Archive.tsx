import {useState,useRef,useLayoutEffect} from 'react'
import {ChevronLeft,ChevronRight,Grid2x2,Orbit,X,Hand} from 'lucide-react'
import './archive.css'

const stories=[
 ['Pair programming','One student drives the keyboard while a partner watches the logic. Swapping seats halfway through makes both students explain the solution.'],
 ['The first attempt','An empty editor can be intimidating. A short daily challenge gives you a place to start and a test you can run straight away.'],
 ['A shared lab','A school lab puts different levels of experience in the same room. The Academy lets each student pick up from their own last lesson.'],
 ['Reading the problem','Before opening the editor, try tracing the smallest input by hand. It often reveals a rule you missed on the first read.'],
 ['Beyond the screen','A blinking LED is a useful test. It shows the moment an idea in a program changes something in the physical world.'],
 ['The final test','The most satisfying green check is often the last one. In the Hub, students can share the small change that finally made it pass.'],
 ['A second opinion','Send a project to a patron before judging. A reviewer can point to one confusing part of your solution while there is still time to revise it.'],
 ['School colours','Each school brings a different way of learning. The inter-school standings give those classrooms a shared place to compete.'],
 ['Thinking on paper','A notebook is a good place to test an idea cheaply. Draw a few inputs and mark exactly where the answer changes.'],
 ['The qualifier','A timed round brings quizzes, written explanations and coding into one workspace. Flagging a hard question lets you return to it later.'],
 ['Building a prototype','When a robot turns too far, change one parameter and run it again. That same habit helps isolate bugs in a much larger program.'],
 ['A shared win','A classmate who finds a failing example is helping you improve. The Student Hub gives that kind of collaboration a home between rounds.'],
 ['Finding focus','The waiting room is a chance to check the rules and settle in. Once the timer starts, your questions and progress stay together.'],
 ['What we celebrate','The trophy marks one result. Your practice history also records the work that made the next round possible.'],
 ['Working it out','Explaining a solution on a board forces every assumption into the open. A teammate can then test the part you took for granted.'],
 ['After the round','A contest ends when the clock runs out. The conversations continue in communities where students compare approaches and start new projects.'],
 ['The arena','The repeating cells in our visual identity echo the way individual students form a wider field of competitors.','arena'],
 ['One blue tile','A single highlighted cell gives the eye a starting point. The same blue marks the current step in a learning path.','tiles'],
 ['The result board','A ranking is a snapshot. Look at the change between rounds to see how consistent practice adds up.','lightboard'],
 ['The medallion','The eight-sided mark connects the competition artwork with the checkpoints students pass on the way to the final.','medallion'],
 ['Drawing the grid','Behind a repeating pattern is an algorithm. Drawing one tile and deciding where the next belongs is a small coding challenge in itself.','blueprint']
].map(([title,body,art],i)=>({title,body,src:art?'images/gallery/'+art+'.jpg':'images/archive/'+i+'.webp'}))
const points=stories.map((_,i)=>{
 const y=1-(2*i+1)/stories.length,r=Math.sqrt(1-y*y),a=i*Math.PI*(3-Math.sqrt(5))
 return [r*Math.cos(a),y,r*Math.sin(a)]
})
const order=[1,7,6,16,3,9,4,17,15,0,12,19,11,8,2,20,13,5,14,18,10]
const clamp=(n:number)=>Math.min(1,Math.max(0,n))
export default function Archive(){
 const [grid,view]=useState(false),[index,select]=useState(0)
 const box=useRef<HTMLDialogElement>(null),stage=useRef<HTMLDivElement>(null)
 const angle=useRef({yaw:.35,pitch:-.07}),turn=useRef((_n:number)=>{}),origin=useRef<DOMRect|null>(null)
 const active=stories[index]
 useLayoutEffect(()=>{
  const el=stage.current!
  if(grid)return
  const cards=Array.from(el.querySelectorAll<HTMLButtonElement>('.still-card'))
  const reduced=matchMedia('(prefers-reduced-motion:reduce)')
  const a=angle.current
  let frame=0,dx=0,dy=0,x=0,y=0,id=-1,moved=false,w=0,h=0,then=0
  function draw(t:number){
   frame=0
   const dt=Math.min(2,(t-then)/16.67);then=t
   if(id<0&&!box.current?.open){
    a.yaw+=dx*dt;a.pitch+=dy*dt;dx*=.92**dt;dy*=.92**dt
   }
   a.pitch=Math.max(-.56,Math.min(.56,a.pitch))
   const sy=Math.sin(a.yaw),cy=Math.cos(a.yaw),sx=Math.sin(a.pitch),cx=Math.cos(a.pitch)
   const zoom=reduced.matches?1:1+.075*clamp(-el.parentElement!.getBoundingClientRect().top/(h*.16))
   const rx=Math.min(w*(w<760?.37:.408),h*.75),ry=Math.min(h*.337,w*.66)
   cards.forEach((card,i)=>{
    const [u,v,b]=points[i],z0=b*cy-u*sy,z=z0*cx+v*sx
    const scale=zoom/(1-z*.285),px=(u*cy+b*sy)*scale,py=(v*cx-z0*sx)*scale
    const clear=clamp((Math.hypot(px*(w<760?.65:1.28),py*1.8)-.47)*2.7)
    card.style.transform='translate3d('+rx*px+'px,'+ry*py+'px,0) translate(-50%,-50%) scale('+scale+')'
    card.style.zIndex=String(Math.round(110+z*100))
    card.style.setProperty('--shade',String(1-(.72+z*.28)*(.16+.84*clear)))
   })
   if(id<0&&Math.abs(dx)+Math.abs(dy)>.00025&&!box.current?.open)request()
  }
  function request(){if(!frame)frame=requestAnimationFrame(draw)}
  function resize(){w=el.clientWidth;h=el.clientHeight;request()}
  function down(e:PointerEvent){
   if(e.button!==0||id!==-1)return
   id=e.pointerId;x=e.clientX;y=e.clientY;dx=dy=0;moved=false
  }
  function drag(e:PointerEvent){
   if(e.pointerId!==id)return
   const mx=e.clientX-x,my=e.clientY-y
   if(!moved&&Math.hypot(mx,my)<6)return
   moved=true;el.setPointerCapture(id);x=e.clientX;y=e.clientY
   dx=mx*3/w;dy=-my*2/h;a.yaw+=dx;a.pitch+=dy;request()
  }
  function up(e:PointerEvent){
   if(id!==e.pointerId)return
   id=-1;if(reduced.matches||e.type==='pointercancel'||performance.now()-then>85)dx=dy=0
   dx=Math.min(.065,Math.max(-.065,dx));dy=Math.min(.045,Math.max(-.045,dy));request()
  }
  function tap(e:MouseEvent){if(moved&&e.detail){e.stopPropagation();moved=false}}
  turn.current=n=>{a.yaw+=n*.48;dx=dy=0;request()}
  const observer=new ResizeObserver(resize);observer.observe(el);resize()
  el.addEventListener('pointerdown',down);window.addEventListener('pointermove',drag);window.addEventListener('pointerup',up);window.addEventListener('pointercancel',up);el.addEventListener('click',tap,true);window.addEventListener('scroll',request,{passive:true})
  return()=>{cancelAnimationFrame(frame);observer.disconnect();el.removeEventListener('pointerdown',down);window.removeEventListener('pointermove',drag);window.removeEventListener('pointerup',up);window.removeEventListener('pointercancel',up);el.removeEventListener('click',tap,true);window.removeEventListener('scroll',request)}
 },[grid])
 function flip(reverse=false){
  const d=box.current!,r=origin.current
  if(!r||matchMedia('(prefers-reduced-motion:reduce)').matches){if(reverse)d.close();return}
  const b=d.getBoundingClientRect(),k=[{transform:'translate('+(r.x+r.width/2-b.x-b.width/2)+'px,'+(r.y+r.height/2-b.y-b.height/2)+'px) scale('+r.width/b.width+')',opacity:.15},{transform:'none',opacity:1}]
  const animation=d.animate(reverse?k.reverse():k,{duration:reverse?240:410,easing:'cubic-bezier(.22,.7,.25,1)'})
  if(reverse)animation.onfinish=()=>d.close()
 }
 function change(n:number){select(i=>(i+n+stories.length)%stories.length)}
 return <section className={'archive '+(grid?'gridmode':'')} aria-label="About CodeQuest">
 <div className="archive-tools">
 <span>About us</span><button onClick={()=>{view(!grid);window.scrollTo({top:0,behavior:'instant'})}}>{grid?<Orbit size={17}/>:<Grid2x2 size={16}/>}{grid?'Sphere':'Grid'}</button>
 </div>
 <div key={String(grid)} className="sphere" ref={stage} onKeyDown={e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight')turn.current(e.key==='ArrowLeft'?-1:1)}}>
 <h1>Built by students,<br/><em>for students.</em></h1>
 {(grid?stories.map((_,i)=>i):order).map(i=><button aria-label={stories[i].title} key={i} className="still-card" onClick={e=>{origin.current=e.currentTarget.getBoundingClientRect();select(i);box.current!.showModal();requestAnimationFrame(()=>flip())}}>
 <figure><img draggable="false" src={stories[i].src} alt=""/></figure>{grid&&<span>{stories[i].title}</span>}
 </button>)}
 </div>
 {!grid&&<div className="rotate-controls"><button aria-label="Rotate left" onClick={()=>turn.current(-1)}><ChevronLeft/></button><span><Hand size={16}/>Drag to rotate · Tap to open</span><button aria-label="Rotate right" onClick={()=>turn.current(1)}><ChevronRight/></button></div>}
 <dialog ref={box} aria-labelledby="plate-title" onClick={e=>{if(e.target===box.current)flip(true)}} onKeyDown={e=>{if(e.key==='ArrowLeft')change(-1);if(e.key==='ArrowRight')change(1)}}>
 <div><img key={active.src} className="plate" src={active.src} alt={active.title}/><button className="close-story" onClick={()=>flip(true)} aria-label="Close story"><X/></button>
 <div className="story-copy" aria-live="polite"><small>{index<16?'Illustrated school scenes':'CodeQuest artwork'} · {index+1} / 21</small><h2 id="plate-title">{active.title}</h2><p>{active.body}</p>
 <div><button onClick={()=>change(-1)}>Previous</button><button onClick={()=>change(1)}>Next</button></div></div></div></dialog>
 </section>
}
