// Compact ISNA prayer-time calculation (PrayTimes.org method). Fajr/Isha 15°, Asr Shafi.
function prayerTimes(date, lat, lng, tzName){
  const d2r=Math.PI/180, r2d=180/Math.PI, fix=(a,b)=>{a=a-b*Math.floor(a/b);return a<0?a+b:a};
  const y=date.getFullYear(), m=date.getMonth()+1, day=date.getDate();
  // timezone offset (hours) for this date in tzName
  const noon=new Date(Date.UTC(y,m-1,day,12));
  const parts=new Intl.DateTimeFormat('en-US',{timeZone:tzName,hour:'numeric',hourCycle:'h23'}).formatToParts(noon);
  const tz=+parts.find(p=>p.type==='hour').value-12;
  let Y=y,M=m; if(M<=2){Y-=1;M+=12}
  const A=Math.floor(Y/100), B=2-A+Math.floor(A/4);
  const jd=Math.floor(365.25*(Y+4716))+Math.floor(30.6001*(M+1))+day+B-1524.5 - lng/(15*24);
  const sun=t=>{const D=jd-2451545+t, g=fix(357.529+0.98560028*D,360), q=fix(280.459+0.98564736*D,360),
    L=fix(q+1.915*Math.sin(g*d2r)+0.020*Math.sin(2*g*d2r),360), e=23.439-0.00000036*D,
    RA=fix(Math.atan2(Math.cos(e*d2r)*Math.sin(L*d2r),Math.cos(L*d2r))*r2d,360)/15;
    return {decl:Math.asin(Math.sin(e*d2r)*Math.sin(L*d2r))*r2d, eqt:q/15-fix(RA,24)}};
  const fixh=h=>fix(h,24), mid=t=>fixh(12-sun(t).eqt);
  const ang=(a,t,ccw)=>{const s=sun(t), D=s.decl;
    const T=Math.acos((-Math.sin(a*d2r)-Math.sin(D*d2r)*Math.sin(lat*d2r))/(Math.cos(D*d2r)*Math.cos(lat*d2r)))*r2d/15;
    return mid(t)+(ccw?-T:T)};
  const asrA=t=>{const D=sun(t).decl;return -Math.atan(1/(1+Math.tan(Math.abs(lat-D)*d2r)))*r2d};
  let t={fajr:5,sunrise:6,dhuhr:12,asr:13,maghrib:18,isha:18};
  for(let i=0;i<2;i++){const p={}; for(const k in t)p[k]=t[k]/24;
    t={fajr:ang(15,p.fajr,1),sunrise:ang(0.833,p.sunrise,1),dhuhr:mid(p.dhuhr),asr:ang(asrA(p.asr),p.asr),maghrib:ang(0.833,p.maghrib),isha:ang(15,p.isha)}}
  const out={}; for(const k in t){const h=t[k]+tz-lng/15; out[k]=Math.round(fixh(h)*60)} // minutes after midnight
  return out;
}
if(typeof module!=='undefined') module.exports=prayerTimes;
