import {renderMembers} from './team.js';
const teamList=document.getElementById('team-members');
if(teamList)renderMembers(teamList);
const icons={
 'arrow-up-right':'M7 17 17 7M7 7h10v10','arrow-right':'M4 12h16m-6-6 6 6-6 6',download:'M12 3v12m-5-5 5 5 5-5M5 17v4h14v-4',
 check:'m5 12 4 4L19 6',map:'m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3V6m6-3v15m6-12v15',pin:'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
 heart:'M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z',activity:'M3 12h4l3-8 4 16 3-8h4',
 calendar:'M4 5h16v16H4ZM8 3v4m8-4v4M4 10h16',code:'m8 5-7 7 7 7m8-14 7 7-7 7m-3-16-2 18',
 monitor:'M3 4h18v13H3Zm9 13v4m-5 0h10',smartphone:'M7 2h10a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1Zm3 3h4m-3 14h2',
 instagram:'M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4Zm9 9a4 4 0 1 1-8 0 4 4 0 0 1 8 0Zm1-5h.01'
};
document.querySelectorAll('[data-icon]').forEach(el=>{el.innerHTML=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[el.dataset.icon]||icons['arrow-up-right']}"></path></svg>`;});
document.querySelectorAll('[data-apk]').forEach(el=>{el.href=window.APP_CONFIG?.apkUrl||'/downloads/mapa-da-comunidade.apk';});
const toggle=document.getElementById('menu-toggle'),nav=document.getElementById('site-nav');
const closeMenu=()=>{toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-label','Abrir menu');nav.classList.remove('is-open');};
toggle.addEventListener('click',()=>{const open=toggle.getAttribute('aria-expanded')!=='true';toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'Fechar menu':'Abrir menu');nav.classList.toggle('is-open',open);});
nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&toggle.getAttribute('aria-expanded')==='true'){closeMenu();toggle.focus();}});
document.addEventListener('click',e=>{if(!e.target.closest('.site-header'))closeMenu();});
window.matchMedia('(min-width: 901px)').addEventListener('change',e=>{if(e.matches)closeMenu();});
