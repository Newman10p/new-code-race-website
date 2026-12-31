import { useEffect, useState } from "react";
import { cn } from "../utils/cn";
import { Link, parseRoute, useRoute } from "../lib/router";
import { useTheme } from "../lib/theme";

import { LogoMark, MoonIcon, SunIcon } from "./icons";


export function ThemeToggle({ className }: { className?: string }) {
  const { theme, toggle } = useTheme();
  return (
    <button
      onClick={toggle}
      aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
      className={cn(
        "clip-oct-sm relative flex h-9 w-9 items-center justify-center border border-[var(--border-strong)] bg-[var(--surface-2)] text-[var(--text-2)] transition-all duration-300 hover:border-[var(--blue)] hover:text-[var(--blue)]",
        className
      )}
    >
      <SunIcon
        className={cn(
          "absolute h-[17px] w-[17px] transition-all duration-500",
          theme === "dark" ? "scale-100 rotate-0 opacity-100" : "scale-50 -rotate-90 opacity-0"
        )}
      />
      <MoonIcon
        className={cn(
          "absolute h-[17px] w-[17px] transition-all duration-500",
          theme === "light" ? "scale-100 rotate-0 opacity-100" : "scale-50 rotate-90 opacity-0"
        )}
      />
    </button>
  );
}

import { Menu, X, UserRound } from "lucide-react";
export function Wordmark({className}:{className?:string}){
 return <Link to="/" className={cn("cq-logo",className)}><LogoMark/>CodeQuest</Link>
}
function Scramble({label}:{label:string}){
 const [v,set]=useState(label),ref=useRef(0)
 useEffect(()=>()=>clearInterval(ref.current),[])
 return <span aria-label={label} onMouseEnter={()=>{
 if(!matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches)return
 clearInterval(ref.current);let n=0;ref.current=window.setInterval(()=>{n++;set(label.split('').map((x,i)=>i<n?x:'{}0/01+'[Math.floor(Math.random()*7)]).join(''));if(n>=label.length)clearInterval(ref.current)},36)
 }}>{v}</span>
}
import {useRef} from "react"
export default function Navbar(){
 const route=useRoute(),{path}=parseRoute(route),[open,set]=useState(false),[solid,fill]=useState(false)
 useEffect(()=>{set(false);const f=()=>fill(scrollY>36);f();window.addEventListener('scroll',f);return()=>removeEventListener('scroll',f)},[route])
 return <header className={'cq-nav '+(path==='/'?'sky-nav ':'')+(path==='/'||path==='/about'?'landing ':'')+(solid||open?'solid':'')}><div><Wordmark/>
 <nav className={open?'expanded':''}>{[['Home','/'],['About','/about'],['Timeline','/timeline'],['Gallery','/gallery'],['Contact','/contact']].map(([label,url])=><Link key={url} to={url} onClick={()=>set(false)} aria-current={path===url?'page':undefined}><Scramble label={label}/></Link>)}</nav>
 <div className="home-actions">{path === "/" && <ThemeToggle className="sky-switch"/>}
 <Link className="signin" to="/login"><UserRound size={16}/> Sign in</Link></div><button className="hamb" aria-label="Navigation menu" aria-expanded={open} onClick={()=>set(!open)}>{open?<X/>:<Menu/>}</button></div></header>
}
