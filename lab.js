/* IMRAN LAB — offline mini tools */
(()=>{
 const $=id=>document.getElementById(id);if(!$('imran-lab'))return;
 const colorA=$('labColorA'),colorB=$('labColorB'),preview=$('labGradientPreview');
 function paint(){preview.style.background='linear-gradient(120deg,'+colorA.value+','+colorB.value+')'}
 colorA.addEventListener('input',paint);colorB.addEventListener('input',paint);paint();
 $('labCopyGradient').addEventListener('click',async()=>{const value='background: linear-gradient(120deg, '+colorA.value+', '+colorB.value+');';try{await navigator.clipboard.writeText(value);$('labGradientMessage').textContent='CSS কোড কপি হয়েছে।'}catch{$('labGradientMessage').textContent=value}});
 const factors={km:1000,m:1,cm:.01,kg:1,g:.001,mile:1609.344};
 function convert(){const from=$('labConvertFrom').value,to=$('labConvertTo').value,n=Number($('labConvertValue').value);if(!Number.isFinite(n)){$('labConvertResult').textContent='সঠিক সংখ্যা লিখো';return}if((from==='kg'||from==='g')!==(to==='kg'||to==='g')){$('labConvertResult').textContent='দুই পাশে একই ধরনের একক বেছে নাও';return}const result=n*factors[from]/factors[to];$('labConvertResult').textContent=new Intl.NumberFormat('bn-BD',{maximumFractionDigits:6}).format(result)+' '+({km:'কিলোমিটার',m:'মিটার',cm:'সেন্টিমিটার',kg:'কিলোগ্রাম',g:'গ্রাম',mile:'মাইল'}[to])}
 ['labConvertValue','labConvertFrom','labConvertTo'].forEach(id=>$(id).addEventListener('input',convert));convert();
 $('labPickChoice').addEventListener('click',()=>{const choices=$('labChoices').value.split(/[\n,،]+/).map(x=>x.trim()).filter(Boolean);$('labChoiceResult').textContent=choices.length?('✦ নির্বাচিত: '+choices[Math.floor(Math.random()*choices.length)]):'আগে কমপক্ষে দুটি বিকল্প লিখো।'});
 let remaining=1500,timer=null;function showTimer(){const m=Math.floor(remaining/60),s=remaining%60;$('labTimer').textContent=String(m).padStart(2,'0')+':'+String(s).padStart(2,'0')}
 function stopTimer(){clearInterval(timer);timer=null;$('labTimerStart').textContent='শুরু'}
 $('labTimerStart').addEventListener('click',()=>{if(timer){stopTimer();return}if(remaining<=0)remaining=Math.max(1,Math.min(7200,Number($('labTimerMinutes').value)*60||1500));$('labTimerStart').textContent='বিরতি';$('labTimerMessage').textContent='মনোযোগের সময় চলছে।';timer=setInterval(()=>{remaining--;showTimer();if(remaining<=0){stopTimer();$('labTimerMessage').textContent='সময় শেষ! একটু বিরতি নাও।';}},1000)});
 $('labTimerReset').addEventListener('click',()=>{stopTimer();remaining=Math.max(1,Math.min(7200,Number($('labTimerMinutes').value)*60||1500));showTimer();$('labTimerMessage').textContent='টাইমার রিসেট হয়েছে।'});
 $('labTimerMinutes').addEventListener('change',()=>{if(!timer){remaining=Math.max(1,Math.min(7200,Number($('labTimerMinutes').value)*60||1500));showTimer()}});showTimer();
 let reactionState='idle',reactionAt=0,reactionTimeout=null;
 $('labReactionStart').addEventListener('click',()=>{clearTimeout(reactionTimeout);reactionState='waiting';const pad=$('labReactionPad');pad.disabled=false;pad.className='lab-reaction-pad waiting';pad.textContent='অপেক্ষা করো...';$('labReactionResult').textContent='সবুজ হওয়ার আগে চাপবে না!';reactionTimeout=setTimeout(()=>{reactionState='ready';reactionAt=performance.now();pad.className='lab-reaction-pad ready';pad.textContent='এখন চাপো!'},1200+Math.random()*2600)});
 $('labReactionPad').addEventListener('click',()=>{const pad=$('labReactionPad');if(reactionState==='waiting'){clearTimeout(reactionTimeout);reactionState='idle';pad.disabled=true;pad.className='lab-reaction-pad';pad.textContent='প্রস্তুত?';$('labReactionResult').textContent='খুব তাড়াতাড়ি! আবার চেষ্টা করো।'}else if(reactionState==='ready'){const ms=Math.round(performance.now()-reactionAt);reactionState='idle';pad.disabled=true;pad.className='lab-reaction-pad';pad.textContent='প্রস্তুত?';$('labReactionResult').textContent='তোমার সময়: '+ms+' মিলিসেকেন্ড';}});
 const challenges=['আজ নতুন একটি দক্ষতা সম্পর্কে ১০ মিনিট জানো।','আজ একটি পুরোনো কাজ গুছিয়ে শেষ করো।','আজ ১৫ মিনিট মনোযোগ দিয়ে বই পড়ো।','আজ নিজের জন্য একটি ছোট লক্ষ্য ঠিক করো।','আজ একটি নতুন শব্দ শিখে বাক্যে ব্যবহার করো।','আজ অপ্রয়োজনীয় একটি ডিজিটাল ফাইল গুছিয়ে ফেলো।'];
 $('labNewChallenge').addEventListener('click',()=>{$('labChallenge').textContent=challenges[Math.floor(Math.random()*challenges.length)]});
})();
