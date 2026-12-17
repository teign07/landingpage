/* The opening knows the hour locally. Weather is an explicit, one-time choice. */
(() => {
  'use strict';
  let weatherLine='',skyKind='',pending=false;
  function clockLine(date=new Date()){
    const hour=date.getHours();
    if(hour<5)return 'Have you been to sleep yet? I never know whether to call this last night or this morning.';
    if(hour<9)return 'Good morning. What’s the first thing you heard when you woke up? Did it owe you an apology?';
    if(hour<17)return 'What’s happened since you got up? I’d like to hear the bit you’d leave out if somebody asked how your day was.';
    if(hour<21)return 'It’s evening where you are. If you could have five minutes of today over again, which five would you pick?';
    return 'It’s late. What happened today that you’d still like to remember in a year?';
  }
  function skyLine(code){
    if(code===0)return 'The sky is clear near you. All that room overhead, and here we are looking into a little rectangle.';
    if(code<=3)return 'There are clouds near you. Do any of them look like anyone you know?';
    if(code<=48)return 'There’s fog near you. How much of your street’s missing?';
    if(code<=57)return 'It’s drizzling near you. The sky is writing very small.';
    if(code<=67)return 'It’s raining near you. The outside is tapping. It would like a word.';
    if(code<=77)return 'There’s snow near you. I’d like to know who made the first footprints.';
    if(code<=82)return 'There are rain showers near you. The sky keeps interrupting itself.';
    if(code<=86)return 'There are snow showers near you. Has any of it stuck to anything yet?';
    return 'There’s a thunderstorm near you. The sky has found its loud voice.';
  }
  // A coarse kind of sky, for pages that want to react without being handed a forecast.
  function kindOf(code){
    if(code===0)return 'clear';if(code<=3)return 'cloud';if(code<=48)return 'fog';if(code<=67)return 'rain';
    if(code<=77)return 'snow';if(code<=82)return 'rain';if(code<=86)return 'snow';return 'storm';
  }
  window.PublicSky={kind:()=>skyKind};
  function render(){
    document.querySelectorAll('#hero-opener').forEach(el=>el.textContent=weatherLine||clockLine());
    // The sky page shows the reader's own weather, and only once they ask.
    document.querySelectorAll('[data-sky-line]').forEach(el=>{el.textContent=weatherLine;el.hidden=!weatherLine;});
    document.querySelectorAll('[data-read-sky]').forEach(button=>{button.disabled=pending;button.textContent=weatherLine?'Read the weather again':(button.dataset.skyLabel||'Let this Page read my weather');});
    document.querySelectorAll('[data-sky-once]').forEach(el=>{el.hidden=!!weatherLine;});
  }
  function status(text){document.querySelectorAll('[data-sky-status]').forEach(el=>el.textContent=text);}
  document.addEventListener('click',async event=>{
    if(!event.target.closest('[data-read-sky]')||pending)return;
    if(!navigator.geolocation){status('This browser can’t share a location. The clock still works.');return;}
    pending=true;render();status('Your browser will ask. You can say no.');
    try{
      const coords=await new Promise((resolve,reject)=>navigator.geolocation.getCurrentPosition(p=>resolve(p.coords),reject,{enableHighAccuracy:false,timeout:10000,maximumAge:300000}));
      const controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),10000);
      let response;
      try{response=await fetch('https://api.open-meteo.com/v1/forecast?'+new URLSearchParams({latitude:coords.latitude.toFixed(2),longitude:coords.longitude.toFixed(2),current:'weather_code',timezone:'auto'}),{signal:controller.signal});}finally{clearTimeout(timeout);}
      if(!response.ok)throw new Error('weather');
      const data=await response.json(),code=data?.current?.weather_code;
      if(!Number.isInteger(code)||code<0||code>99)throw new Error('weather');
      weatherLine=skyLine(code);skyKind=kindOf(code);document.dispatchEvent(new Event('public-sky'));status('Current weather from Open-Meteo. Location used once, not stored.');
    }catch{status('I couldn’t read the sky. You can keep reading, or try again.');}
    finally{pending=false;render();}
  });
  render();document.addEventListener('visibilitychange',()=>{if(!document.hidden)render();});
})();
