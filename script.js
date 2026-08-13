/* Modular dashboard logic: swap the polling URL or interval in CONFIG later. */
const CONFIG = {
  pollUrl: "data/dummy.json",
  pollInterval: 5000
};

const state = { lastPayload: null };

function drawGradeChart() {
  const canvas = document.getElementById("gradeChart");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  canvas.width = rect.width * dpr;
  canvas.height = rect.height * dpr;
  ctx.scale(dpr, dpr);
  const w = rect.width, h = rect.height;
  const pad = {l: 28, r: 12, t: 18, b: 28};
  const values = [68,72,70,78,76,83,81,86,84,88,86,92];
  const labels = ["Sep","","Oct","","Nov","","Dec","","Jan","","Feb","Mar"];
  const min=55,max=100;
  const x=i=>pad.l+(i/(values.length-1))*(w-pad.l-pad.r);
  const y=v=>pad.t+(1-(v-min)/(max-min))*(h-pad.t-pad.b);

  ctx.clearRect(0,0,w,h);
  ctx.strokeStyle="#edf1f5"; ctx.lineWidth=1;
  [60,70,80,90,100].forEach(v=>{ctx.beginPath();ctx.moveTo(pad.l,y(v));ctx.lineTo(w-pad.r,y(v));ctx.stroke();});
  ctx.fillStyle="#a1aab7";ctx.font="9px system-ui";ctx.textAlign="right";
  [60,70,80,90,100].forEach(v=>ctx.fillText(v+"%",pad.l-6,y(v)+3));
  ctx.textAlign="center"; labels.forEach((l,i)=>{if(l)ctx.fillText(l,x(i),h-8)});

  const gradient=ctx.createLinearGradient(0,pad.t,0,h);gradient.addColorStop(0,"rgba(71,120,255,.22)");gradient.addColorStop(1,"rgba(71,120,255,0)");
  ctx.beginPath();ctx.moveTo(x(0),h-pad.b);values.forEach((v,i)=>ctx.lineTo(x(i),y(v)));ctx.lineTo(x(values.length-1),h-pad.b);ctx.closePath();ctx.fillStyle=gradient;ctx.fill();

  ctx.beginPath();values.forEach((v,i)=>i?ctx.lineTo(x(i),y(v)):ctx.moveTo(x(i),y(v)));ctx.strokeStyle="#4778ff";ctx.lineWidth=3;ctx.lineJoin="round";ctx.stroke();
  values.forEach((v,i)=>{ctx.beginPath();ctx.arc(x(i),y(v),3.5,0,Math.PI*2);ctx.fillStyle="#fff";ctx.fill();ctx.strokeStyle="#4778ff";ctx.lineWidth=2;ctx.stroke()});
}

async function pollDashboard() {
  try {
    const response = await fetch(`${CONFIG.pollUrl}?t=${Date.now()}`, {cache:"no-store"});
    const payload = await response.json();
    if (state.lastPayload && JSON.stringify(payload) !== JSON.stringify(state.lastPayload)) {
      showUpdateBadge();
    }
    state.lastPayload = payload;
    updateSyncTime();
  } catch (error) {
    // Demo mode intentionally stays silent when a host blocks local JSON polling.
  }
}

function showUpdateBadge() {
  const badge=document.getElementById("liveBadge");
  badge.classList.add("show");
  window.setTimeout(()=>badge.classList.remove("show"),8000);
}
function updateSyncTime(){
  const now=new Date();
  const text=now.toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"});
  document.getElementById("lastSync").textContent=text;
  document.getElementById("footerSync").textContent=text;
}

document.addEventListener("DOMContentLoaded",()=>{
  drawGradeChart();
  pollDashboard();
  window.setInterval(pollDashboard, CONFIG.pollInterval);
  window.addEventListener("resize", drawGradeChart);

  const sidebar=document.getElementById("sidebar"), overlay=document.getElementById("overlay");
  document.getElementById("menuToggle").addEventListener("click",()=>{sidebar.classList.add("open");overlay.classList.add("show")});
  overlay.addEventListener("click",()=>{sidebar.classList.remove("open");overlay.classList.remove("show")});

  document.querySelector("#liveBadge button").addEventListener("click",()=>document.getElementById("liveBadge").classList.remove("show"));
  document.getElementById("exportBtn").addEventListener("click",()=>{
    const text=`StudentHub Report\nGPA: 3.72\nAttendance: 94.6%\nAssignments: 8/10\nClass rank: #12`;
    const blob=new Blob([text],{type:"text/plain"}),a=document.createElement("a");
    a.href=URL.createObjectURL(blob);a.download="studenthub-report.txt";a.click();URL.revokeObjectURL(a.href);
  });
});
