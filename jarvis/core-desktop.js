import {getFeed} from './orbit-sectors.js';

export function renderCoreDesktop(owner,{click,icon,escape},{atlas,attention,online,wave}){
  const {live}=owner;
  const panel=(title,body,className='')=>'<section class="glass core-panel '+className+'"><h3>'+title+'</h3>'+body+'</section>';
  const row=(action,glyph,title,subtitle,value='')=>click(action,
    '<span class="core-row-icon">'+icon(glyph,15)+'</span><span class="core-row-copy"><strong>'+escape(title)+'</strong>'+
    (subtitle?'<small>'+escape(subtitle)+'</small>':'')+'</span>'+(value===''?'':'<b>'+escape(value)+'</b>'),'core-row');
  const source=(id,glyph,title)=>{
    const feed=getFeed(id,owner);
    return row('detail:orbit-module/'+id,glyph,title,
      feed.state==='connected'?(feed.label||'Connected'):feed.state.replaceAll('_',' '),
      feed.state==='connected'&&feed.value!==null?feed.value:'');
  };
  const overview=panel('System overview',
    row('detail:queue','wifi','Browser connection','',online?'Online':'Offline')+
    row('detail:orbit-module/today-upcoming','calendar','Upcoming cleans','Owner dashboard',live.upcomingCount)+
    row('detail:orbit-module/today-completed','command','Completed cleans','Today',live.todayCompleted)+
    row('detail:orbit-module/active-clients','users','Active clients','Owner dashboard',live.clientsActive));
  const connections=panel('Connections',
    source('muse','link','Muse bridge')+source('neural','activity','AI provider')+
    source('connectors','layers','Integrations'));
  const schedule=panel('Today’s schedule',
    live.todayTimeline.length?live.todayTimeline.slice(0,4).map(([time,name])=>row('detail:business/bookings','calendar',name,'Today',time)).join(''):
      '<p class="core-empty">No cleans on today’s schedule.</p>');
  const voice=panel('J.A.R.V.I.S. voice',click('dock-voice',icon('mic',23)+wave(28)+'<span data-core-voice-label>Talk to Jarvis</span>',
    'core-voice-button','aria-pressed="false"'),'core-voice-panel');
  const city=panel('Downtown Cleveland, Ohio','<div class="core-map">'+atlas+'</div>','core-city');
  const operations=panel('Current operations',
    row('detail:routes','route','Route forecast','Cleveland service route')+
    source('factory','layers','Factory operations')+
    row('orbit-sector:operations','arrow','Operations Spine','Open desktop'));
  const tasks=panel('Tasks and approvals',source('tasks','inbox','Task grid')+source('approvals','eye','Owner approvals'));
  const quick=panel('Quick actions',
    row('dock-voice','mic','Voice command','')+
    row('detail:business/bookings','calendar','Open schedule','')+
    row('detail:search','search','Search Jarvis','')+
    row('detail:orbit-system/front/sources','settings','Source diagnostics','')+
    row('detail:activation-center','settings','Activation center','Fill blanks and review sources'));
  const commands=panel('Command shortcuts',
    row('detail:command','terminal','Command console','Type or review commands')+
    row('orbit-sector:nexus','activity','Nexus','Intelligence desktop')+
    row('detail:orbit-system/front/activity','layers','Orbit activity','Recent session events'));
  return '<div class="core-desktop" aria-label="City / Core command center">'+
    '<div class="core-column core-overview">'+overview+connections+schedule+'</div>'+
    '<div class="core-column core-main">'+city+voice+'</div>'+
    '<div class="core-column core-work">'+tasks+operations+attention+'</div>'+
    '<div class="core-column core-actions">'+quick+commands+'</div></div>';
}
