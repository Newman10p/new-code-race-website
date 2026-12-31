import {useEffect,useState} from 'react'
import {Link} from '../lib/router'
import {Plus,Minus} from 'lucide-react'
import './story.css'

const clamp = (v:number) => Math.min(1,Math.max(0,v))

// Keep the accessible text and the widths of the original glyphs intact.
// Only the decorative overlay changes while the characters resolve.
function decode(el:HTMLElement, stop:()=>boolean) {
  const original = el.textContent ?? ""
  const chars = '01/{}<>+*#%X'
  const start = performance.now()
  el.classList.add("decoding")
  const tick = () => {
    const t = (performance.now() - start) / 680
    if (t >= 1 || stop()) {
      el.classList.remove("decoding")
      delete el.dataset.cipher
      return
    }
    el.dataset.cipher = Array.from(original,(ch,i) => i < original.length*t || ch === " " ?
      ch : chars[Math.floor(Math.random()*chars.length)]).join("")
    timer = window.setTimeout(tick, 52)
  }
  let timer = 0
  tick()
  return () => { clearTimeout(timer);el.classList.remove("decoding");delete el.dataset.cipher }
}

export function usePageMotion(){
  useEffect(()=>{
    const root=document.querySelector<HTMLElement>('.journey')!
    const hero=root.querySelector<HTMLElement>('.crystal')!
    const sky=root.querySelector<HTMLElement>('.cq-sky')!
    const targets=Array.from(root.querySelectorAll<HTMLElement>('.slice,.rank-row,.season-track,.season-stop,.final-quest,.teasers,.leaf,h2,.stage-control'))
    const visible=new Set<HTMLElement>()
    const cleanups: Array<()=>void> = []
    let frame=0, px=0, py=0, still=false, lean=false, last=0, sluggish=0
    const stop = () => still || document.hidden
    const draw = (time:number) => {
      frame=0
      if(still || document.hidden) return
      const h=innerHeight
      const period=sky.clientHeight || h
      const scroll=Math.max(0,scrollY)
      // Measure untransformed positions so this frame's movement never
      // feeds back into the next one. Sticky cards keep their natural top.
      const values=Array.from(visible, el => {
        const box=el.getBoundingClientRect()
        const y=Number(el.dataset.entryOffset || 0)
        return {el, top:box.top-y, height:box.height}
      })
      sky.style.setProperty('--far', -(scroll*.085 % period)+'px')
      sky.style.setProperty('--near', -(scroll*.265 % period)+'px')
      const progress=clamp(scroll/h)
      hero.style.setProperty('--lift', -60*progress+'px')
      hero.style.setProperty('--shift', 206*progress+'px')
      hero.style.setProperty('--zoom', String(1+.16*progress))
      hero.style.setProperty('--px', (lean ? 0 : px)+'px')
      hero.style.setProperty('--py', (lean ? 0 : py)+'px')
      for(const {el,top,height} of values) {
        const pass=clamp((h-top)/(h*.76+height*.12))
        const entry=clamp((h-top)/(h*.36))
        el.style.setProperty('--entry', String(entry))
        el.style.setProperty('--slide', String(clamp((h*.65-top)/(h*.55))))
        el.style.setProperty('--pass', String(pass))
        if(el.tagName==='H2' || el.classList.contains('season-stop')) {
          const y=(1-entry)*52
          el.dataset.entryOffset=String(y)
          el.style.setProperty('--rise', y+'px')
        }
      }
      // Detect consecutive slow frames, ignoring gaps between gestures.
      if(time-last > 120) sluggish=0
      else if(time-last > 36) sluggish++
      else sluggish=Math.max(0,sluggish-1)
      last=time
      const nextLean = sluggish >= 6 || (lean && sluggish > 0)
      if (lean !== nextLean) {
        lean = nextLean
        root.classList.toggle("lean", lean)
        request()
      }
    }
    const request=()=>{if(!frame && !still)frame=requestAnimationFrame(draw)}
    const changes=()=>{
      still=hero.classList.contains('still')
      root.classList.toggle('quiet',still)
      if(still) {
        for(const el of targets) for(const name of ['--entry','--slide','--pass','--rise']) el.style.removeProperty(name)
        for(const el of targets) delete el.dataset.entryOffset
        for(const name of ['--px','--py','--lift','--shift','--zoom']) hero.style.removeProperty(name)
      } else request()
    }
    const pointer=(e:PointerEvent)=>{
      if (stop() || e.pointerType==="touch") return
      px=(e.clientX/innerWidth-.5)*34;py=(e.clientY/innerHeight-.5)*30;request()
    }
    const reset=()=>{px=py=0;request()}
    const visibility=()=>{
      root.classList.toggle("sleep",document.hidden)
      if(!document.hidden)request()
    }
    changes()
    const observer=new IntersectionObserver(entries=>{
      for(const entry of entries) {
        const el=entry.target as HTMLElement
        if(entry.isIntersecting) visible.add(el)
        else visible.delete(el)
      }
      request()
    },{rootMargin:"100px 0px"})
    targets.forEach(el=>observer.observe(el))
    const reveal=new IntersectionObserver(entries=>{
      for(const entry of entries) {
        if(!entry.isIntersecting)continue
        const el=entry.target as HTMLElement
        reveal.unobserve(el)
        if(!stop()) cleanups.push(decode(el,stop))
      }
    },{threshold:.55})
    const start=()=>{
      root.querySelectorAll<HTMLElement>('[data-decode],.journey .mono-label.mb-4 span:last-child,.teasers>.mono-label').forEach(el=>reveal.observe(el))
    }
    if(document.getElementById("cq-boot")?.classList.contains("ready")) start()
    else window.addEventListener("cq:ready",start,{once:true})
    const watch=new MutationObserver(changes)
    watch.observe(hero,{attributes:true,attributeFilter:['class']})
    const layout=new ResizeObserver(request);layout.observe(root)
    hero.addEventListener("pointermove",pointer,{passive:true})
    hero.addEventListener("pointerleave",reset)
    document.addEventListener("visibilitychange",visibility)
    window.addEventListener('scroll',request,{passive:true})
    window.addEventListener('resize',request)
    return()=>{
      watch.disconnect();layout.disconnect();observer.disconnect();reveal.disconnect()
      for(const clean of cleanups)clean()
      cancelAnimationFrame(frame)
      window.removeEventListener("cq:ready",start)
      window.removeEventListener('scroll',request)
      window.removeEventListener('resize',request)
      hero.removeEventListener("pointermove",pointer)
      hero.removeEventListener("pointerleave",reset)
      document.removeEventListener("visibilitychange",visibility)
    }
  },[])
}
const pages=[
 ['About us','/about','blueprint','Turn the photo sphere and explore the stories behind the competition.'],
 ['Gallery','/gallery','print','See how the arena, scoring board and medals take shape.'],
 ['Contact','/contact','tiles','Ask about entering a school or helping out as a mentor.']
]
export function Teasers(){
 const [open,set]=useState<number|null>(null)
 return <section className="teasers"><div className="mono-label">Discover CodeQuest</div><h2>Beyond the arena.</h2>
 <div className="fan">{pages.map(([name,url,image,copy],i)=><article className={'leaf '+(i===open?'split':'')} key={name} onPointerEnter={e=>{if(e.pointerType==="mouse"&&matchMedia("(min-width:851px)").matches)e.currentTarget.classList.add("preview")}} onPointerLeave={e=>e.currentTarget.classList.remove("preview")}>
 <div className="cover" style={{backgroundImage:'url(images/gallery/'+image+'.jpg)'}}/>
 <button aria-expanded={i===open} aria-controls={'leaf'+i} onClick={()=>set(i===open?null:i)}>{name}{i===open?<Minus/>:<Plus/>}</button>
 <div id={'leaf'+i} className="explain"><p>{copy}</p><Link to={url}>Open {name.toLowerCase()}</Link></div>
 </article>)}</div></section>
}
