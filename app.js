(() => {
'use strict';
const $=selector=>document.querySelector(selector);
const sheet=$('#sheet'), main=$('#content'), booking=$('#booking');
const icon=name=>'<svg aria-hidden="true"><use href="#'+name+'"/></svg>';
const cities=[
  ['Chennai','Tamil Nadu','madras mas'],['Bengaluru','Karnataka','bangalore blr'],
  ['Coimbatore','Tamil Nadu','kovai cbe'],['Hyderabad','Telangana','hyd'],
  ['Madurai','Tamil Nadu','mdu'],['Kochi','Kerala','cochin ernakulam'],
  ['Mysuru','Karnataka','mysore'],['Kozhikode','Kerala','calicut'],
  ['Puducherry','Puducherry','pondicherry pondy'],['Salem','Tamil Nadu',''],
  ['Mangaluru','Karnataka','mangalore'],['Trichy','Tamil Nadu','tiruchirappalli'],
  ['Tirupati','Andhra Pradesh','tirupathi'],['Tirunelveli','Tamil Nadu','nellai'],
  ['Vijayawada','Andhra Pradesh',''],['Vellore','Tamil Nadu','']
];
const routes={from:0,to:1};
const dayLabel=d=>d.toLocaleDateString('en-GB',{weekday:'short'})+', '+d.toLocaleDateString('en-GB',{day:'numeric',month:'short'});
const moveDays=(d,n)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n);
function todayInIndia(){
  const [day,month,year]=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata'}).format(new Date()).split('/').map(Number);
  return new Date(year,month-1,day);
}
const today=todayInIndia();
let departure=moveDays(today,(5-today.getDay()+7)%7),month,turn=0,profile='',saved=[],promo=false;
const schedule=[['21:30','05:00','AC sleeper',849],['22:45','06:30','Premium AC sleeper',1099],['23:15','07:15','AC sleeper',929]];
function remember(){
  try{localStorage.setItem('rove-preview',JSON.stringify({profile,saved}))}catch{}
}
try{
  const data=JSON.parse(localStorage.getItem('rove-preview'));
  if(typeof data?.profile==='string')profile=data.profile.slice(0,24);
  if(Array.isArray(data?.saved))saved=data.saved.filter(t=>t&&[t.a,t.b].every(n=>Number.isInteger(n)&&cities[n])&&Number.isInteger(t.trip)&&schedule[t.trip]&&Number.isFinite(t.date));
}catch{}
function sync(){
  $("#when").textContent=dayLabel(departure);
  $('#start').textContent=cities[routes.from][0];$('#end').textContent=cities[routes.to][0];
  $('#travel-date').textContent=dayLabel(departure);
  $('.profile span').textContent=profile||'Sign in';
}
function show(title,html){
  $('#sheet-title').textContent=title;
  main.innerHTML=html;
  if(!sheet.open)sheet.showModal();
  sheet.scrollTop=0;
  $('.dismiss').focus({preventScroll:true});
}
function selectCity(field){
  const other=field==='from'?'to':'from';
  show(field==='from'?'Leaving from':'Travelling to',
    '<input type="search" id="city-query" aria-label="Search for a city" placeholder="Search for a city" autocomplete="off"><div id="city-list"></div>');
  const input=$('#city-query'),list=$('#city-list');
  function render(){
    const q=input.value.trim().toLowerCase();
    list.innerHTML=cities.map(([name,state,aliases],i)=>{
      if(routes[other]===i||!(name+' '+state+' '+aliases).toLowerCase().includes(q))return '';
      const chosen=i===routes[field];
      return '<button class="locate '+(chosen?'chosen':'')+'" data-index="'+i+'">'+icon('pin')+'<span><b>'+name+'</b><small>'+state+'</small></span>'+(chosen?icon('check'):'')+'</button>';
    }).join('')||'<p>No matching city. Try another city in South India.</p>';
    list.scrollTop=0;
  }
  input.addEventListener('input',render);
  input.addEventListener('keydown',e=>{
    if(e.key==='Enter'){e.preventDefault();list.querySelector('button')?.click()}
    if(e.key==='ArrowDown'){e.preventDefault();list.querySelector('button')?.focus()}
  });
  list.onclick=e=>{
    const b=e.target.closest('[data-index]');if(!b)return;
    routes[field]=+b.dataset.index;sync();sheet.close();
  };
  render();input.focus({preventScroll:true});
}
function calendar(){
  const year=month.getFullYear(),m=month.getMonth();
  const fmt=month.toLocaleDateString('en-GB',{month:'long',year:'numeric'});
  const sameMonth=today.getFullYear()===year&&today.getMonth()===m;
  let cells=['Mo','Tu','We','Th','Fr','Sa','Su'].map(d=>'<small>'+d+'</small>').join('');
  cells+='<span></span>'.repeat((month.getDay()+6)%7);
  for(let d=1;d<=new Date(year,m+1,0).getDate();d++){
    const dt=new Date(year,m,d), chosen=+dt===+departure;
    cells+='<button data-day="'+Number(dt)+'" aria-label="'+d+' '+fmt+'" class="'+(chosen?'chosen ':'')+(+dt===+today?'today':'')+'" aria-pressed="'+chosen+'" '+(dt<today?'disabled':'')+'>'+d+'</button>';
  }
  show('Departure date','<div class="month"><button data-action="previous" aria-label="Previous month" '+(sameMonth?'disabled':'')+'>'+icon('down')+'</button><b aria-live="polite">'+fmt+'</b><button data-action="next" aria-label="Next month">'+icon('down')+'</button></div><div class="days">'+cells+'</div><div class="quick"><button data-day="'+Number(today)+'">Today</button><button data-day="'+Number(moveDays(today,1))+'">Tomorrow</button></div>');
}
const isSaved=(t,s)=>t.a===s.a&&t.b===s.b&&t.trip===s.trip&&t.date===s.date;
const selectedTrip=trip=>({a:routes.from,b:routes.to,date:+departure,trip,promo});
const tripName=t=>cities[t.a][0]+' to '+cities[t.b][0];
function results(){
  const rows=schedule.map(([start,end,kind,fare],i)=>{
    const chosen=saved.some(t=>isSaved(t,selectedTrip(i)));
    const price=promo?Math.round(fare*.9):fare;
    return '<article class="trip"><h3>'+start+' – '+end+' <small>next day</small></h3><p>'+kind+'</p><div class="row"><b class="price">₹'+price.toLocaleString('en-IN')+'</b><button class="secondary '+(chosen?'selected':'')+'" data-save="'+i+'" aria-pressed="'+chosen+'">'+(chosen?'Saved':'Save trip')+'</button></div></article>';
  }).join('');
  show(tripName(selectedTrip(0)),'<p class="muted">'+dayLabel(departure)+' '+departure.getFullYear()+' · Sample departures and fares only</p>'+(promo?'<p class="muted">10% off with ROVE10</p>':'')+rows+'<button class="primary" data-action="trips">View my trips</button>');
}
function trips(){
  const rows=saved.map((t,i)=>{
    const [start,end,kind]=schedule[t.trip];
    return '<article class="trip"><h3>'+tripName(t)+'</h3><p>'+dayLabel(new Date(t.date))+' '+new Date(t.date).getFullYear()+' · '+start+' – '+end+'</p><div class="row"><small>'+kind+'</small><button class="secondary" data-remove="'+i+'">Remove</button></div></article>';
  }).join('');
  show('My trips',(rows?'<p class="muted">Saved on this device. These are sample journeys. No seats have been booked.</p>':'<p class="empty">Search for a bus and save a departure to see it here.</p>')+rows+'<button class="primary" data-action="book">Find a bus</button>');
}
function account(){
  if(profile){
    show('Your profile','<p id="nickname"></p><p class="muted">This demo profile and your saved trips stay in this browser. Signing out clears the name and keeps the trips.</p><button type="button" class="primary" data-action="logout">Sign out</button>');
    $('#nickname').textContent=profile;
  }else{
    show('Sign in','<p>Try a demo profile on this device. Your name stays in this browser.</p><form id="profile-form"><label for="nickname">Display name</label><input id="nickname" maxlength="24" required placeholder="Your first name" autocomplete="off"><button class="primary">Continue</button></form>');
    const input=$('#nickname');
    input.oninput=()=>input.setCustomValidity('');
    $('#profile-form').onsubmit=e=>{
      e.preventDefault();
      if(!input.value.trim()){input.setCustomValidity('Enter a display name.');input.reportValidity();return}
      profile=input.value.trim();remember();sync();sheet.close();
    };
    input.focus();
  }
}
function faqMarkup(){
  const faqs=[
    ['How do I choose a route?','Select From and To, search by city, then pick your departure date. Use the swap button to reverse the journey.'],
    ['Can I buy a ticket?','This is a booking demo. The schedules and prices are examples. You can try a search and save a trip without making a payment.'],
    ['Where are my trips saved?','My trips shows journeys you saved in this browser. Clearing site data removes them.'],
    ['How do I pause the background?','Use the circular pause button near the booking form. The scene starts still if your device has reduced motion enabled.']
  ];
  return (faqs.map(([q,a])=>'<details><summary>'+q+icon('down')+'</summary><p>'+a+'</p></details>').join(''));
}
$("#answers").innerHTML=faqMarkup();function help(){show("How can we help?",faqMarkup())}
const actions={
 close:()=>sheet.close(),
 menu:()=>show('Menu',[['book','Book a bus'],['trips','My trips'],['offers','Offers'],['help','Help']].map(([action,label])=>'<button class="menu-item" data-action="'+action+'">'+label+'</button>').join('')),
 book:()=>{sheet.close();selectCity('from')},
 profile:account,logout:()=>{profile='';remember();sync();sheet.close()},
 from:()=>selectCity('from'),to:()=>selectCity('to'),
 date:()=>{month=new Date(departure.getFullYear(),departure.getMonth(),1);calendar()},
 previous:()=>{month.setMonth(month.getMonth()-1);calendar()},
 next:()=>{month.setMonth(month.getMonth()+1);calendar()},
 swap:()=>{
   [routes.from,routes.to]=[routes.to,routes.from];
   $('.swap svg').style.transform='rotate('+(++turn*180)+'deg)';
   sync();$('#announce').textContent=tripName(selectedTrip(0));
 },
 trips,help,
 offers:()=>show('Offers','<div class="offer"><h3>10% off your night ride</h3><p>Try <code>ROVE10</code> on the sample fares in this demo.</p><button class="primary" data-action="promo">'+(promo?'Remove offer':'Apply offer')+'</button></div>'),
 promo:()=>{promo=!promo;$("#deal").textContent=promo?"Remove offer":"Apply offer";results()}
};
document.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(!b)return;
  const d=b.dataset;
  if(d.route){[routes.from,routes.to]=d.route.split(",").map(Number);sync();results()}
  if(d.action)actions[d.action]?.();
  if(d.day){departure=new Date(+d.day);sync();sheet.close()}
  if(d.save){
    const next=selectedTrip(+d.save);
    const active=saved.some(t=>isSaved(t,next));
    if(active)saved=saved.filter(t=>!isSaved(t,next));else saved.unshift(next);
    remember();b.classList.toggle('selected',!active);b.setAttribute('aria-pressed',String(!active));b.textContent=active?'Save trip':'Saved';
  }
  if(d.remove){saved.splice(+d.remove,1);remember();trips()}
});
sheet.addEventListener('click',e=>{
  if(e.target!==sheet)return;
  const box=sheet.getBoundingClientRect();
  if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)sheet.close();
});
booking.addEventListener('submit',e=>{e.preventDefault();results()});
sync();
})();
