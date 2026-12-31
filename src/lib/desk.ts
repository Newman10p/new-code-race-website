import { competitionsSeed, type Competition } from '../data/competitionsData'
import {academyCourses} from '../data/academyData'
import {projectCompetitions} from '../data/submissionsData'
import type {AnnouncementRecord} from '../data/communicationsData'
export function stored<T>(key:string, fallback:T):T{
 try{return JSON.parse(localStorage.getItem(key)||'null')??fallback}catch{return fallback}
}
export type Desk={events:Competition[],visibility:Record<string,boolean>,posts:AnnouncementRecord[],resolved:string[],sharing:Record<string,boolean>,courses:Record<string,boolean>}
export const desk=stored<Desk>('cq-desk',{events:[],visibility:{},posts:[],resolved:[],sharing:{},courses:{}})
export const calendar=()=>[...desk.events,...competitionsSeed].filter(c=>desk.visibility[c.id]??c.publication_status==='published')
export function sync(){
 academyCourses.forEach(c=>c.published=desk.courses[c.id]??c.published)
 projectCompetitions.forEach(c=>c.config.showcase.enabled=desk.sharing[c.id]??c.config.showcase.enabled)
}
sync()
