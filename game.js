const wheel=document.getElementById('wheel'),ctx=wheel.getContext('2d'),spinBtn=document.getElementById('spinBtn'),playBtn=document.getElementById('playBtn'),statusEl=document.getElementById('status'),progressEl=document.getElementById('progressText'),emptyState=document.getElementById('emptyState'),questionCard=document.getElementById('questionCard'),sectionBadge=document.getElementById('sectionBadge'),cardNumber=document.getElementById('cardNumber'),questionTitle=document.getElementById('questionTitle'),questionText=document.getElementById('questionText'),answerText=document.getElementById('answerText'),visualBox=document.getElementById('visualBox'),visualImage=document.getElementById('visualImage'),hintText=document.getElementById('hintText');
const sectionNames=Object.keys(SECTIONS),colors=['#e63946','#7b2cbf','#f97316','#0077b6','#2a9d8f'];let angle=0,spinning=false,pendingSection=null,pendingCard=null,queues={},totalPlayed=0;
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function refillQueue(s){queues[s]=shuffle(SECTIONS[s])}
sectionNames.forEach(refillQueue);
function drawWheel(){let css=wheel.clientWidth,dpr=devicePixelRatio||1;wheel.width=css*dpr;wheel.height=css*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);let r=css/2-10,cx=css/2,s=2*Math.PI/sectionNames.length;ctx.clearRect(0,0,css,css);ctx.save();ctx.translate(cx,cx);sectionNames.forEach((n,i)=>{let a=-Math.PI/2+i*s;ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,r,a,a+s);ctx.closePath();ctx.fillStyle=colors[i];ctx.fill();ctx.strokeStyle='rgba(255,255,255,.2)';ctx.stroke();ctx.save();ctx.rotate(a+s/2);ctx.fillStyle='#fff';ctx.font='900 '+Math.max(12,css*.032)+'px system-ui';ctx.textAlign='center';ctx.fillText(n==='RAPID-FIRE'?'RAPID':n==='VISUAL CLUES'?'VISUAL':n,r*.64,0);ctx.restore()});ctx.restore()}
function nextSection(){return sectionNames[Math.floor(Math.random()*sectionNames.length)]}
function nextCard(s){if(!queues[s]?.length)refillQueue(s);return SECTIONS[s][queues[s].shift()]}
function spin(){
  if(spinning)return;
  spinning=true;
  spinBtn.disabled=true;
  playBtn.disabled=true;
  pendingSection=null;
  pendingCard=null;
  statusEl.textContent='Wheel spinning…';

  const target=nextSection();
  const i=sectionNames.indexOf(target);
  const slice=360/sectionNames.length;
  const targetRotation=-(i*slice+slice/2);
  const currentRotation=((angle*180/Math.PI)%360+360)%360;
  let delta=targetRotation-currentRotation;
  while(delta<=0)delta+=360;
  delta+=(5+Math.floor(Math.random()*3))*360;

  const startDeg=angle*180/Math.PI;
  const endDeg=startDeg+delta;
  angle=endDeg*Math.PI/180;

  wheel.style.transition='transform 3.3s cubic-bezier(.12,.78,.16,1)';
  wheel.style.transform='rotate('+endDeg+'deg)';

  setTimeout(()=>{
    spinning=false;
    pendingSection=target;
    pendingCard=nextCard(target);
    spinBtn.disabled=false;
    playBtn.disabled=false;
    statusEl.textContent='Selected: '+target+'. Press PLAY.';
  },3350);
}
function play(){if(!pendingSection)return;emptyState.classList.add('hidden');questionCard.classList.remove('hidden');let c=pendingCard;sectionBadge.textContent=pendingSection;cardNumber.textContent='Card '+String(SECTIONS[pendingSection].indexOf(c)+1).padStart(2,'0');questionTitle.textContent=c[0];questionText.textContent=c[1];answerText.textContent=c[2];if(pendingSection==='VISUAL CLUES'){visualBox.classList.remove('hidden');visualImage.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 500"><rect width="900" height="500" rx="36" fill="#fff7df"/><text x="450" y="285" text-anchor="middle" font-size="76">'+c[1]+'</text></svg>');visualImage.alt='Visual clue for '+c[0];questionText.textContent='Image dekho. Verbal hint mat do — group ko movie guess karni hai.';questionTitle.textContent='Guess the Movie 🎬'}else visualBox.classList.add('hidden');hintText.textContent='Answer trip leader ke liye hai. Next round ke liye SPIN dabao.';totalPlayed++;progressEl.textContent=totalPlayed+' / 250 played';pendingSection=null;pendingCard=null;playBtn.disabled=true}spinBtn.onclick=spin;playBtn.onclick=play;addEventListener('resize',()=>{wheel.style.transition='none';drawWheel();wheel.style.transform='rotate('+angle*180/Math.PI+'deg)'});drawWheel();