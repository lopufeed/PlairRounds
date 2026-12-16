await document.fonts.ready;
await report('Edge '+innerWidth+'x'+innerHeight+' '+document.fonts.status);
const check=(condition,label)=>{if(!condition)throw Error(label)};
const el=s=>document.querySelector(s);
if(['balance','long','campaign'].includes(qaMode)) await balance();
if(qaMode==='audio'){
 function meter(channel){
 let peak=0,sum=0;
 for(const x of channel){peak=Math.max(peak,Math.abs(x));sum+=x*x}
 return [peak,Math.sqrt(sum/channel.length)].map(x=>Math.round(20*Math.log10(x)*10)/10);
 }
 const offline=async fn=>{
 audio=new OfflineAudioContext(1,48000,48000);audio.resume=async()=>{};sfxOutput=null;fn();
 return meter((await audio.startRendering()).getChannelData(0));
 };
 for(const [scene, music] of Object.entries(tracks)){
   const musicData=await (await fetch(music.src)).arrayBuffer();
   const track=await new OfflineAudioContext(1,1,44100).decodeAudioData(musicData);
   const trackMeter=meter(track.getChannelData(0));
   await report(scene+' peak/rms dB '+JSON.stringify(trackMeter)+' mixed '+trackMeter.map(x=>(x+20*Math.log10(MUSIC_LEVELS[scene])).toFixed(1)));
 }
 const levels={};
 for(const kind of ['planetHit','block','defeat','throw','tick','lastOrbit','signal','upgrade','ballSpawn'])levels[kind]=await offline(()=>sound(kind));
 for(let i=0;i<8;i++)levels['voice'+i]=await offline(()=>sound('component',0,i));
 levels.stack=await offline(()=>{for(let i=0;i<6;i++)sound('block',i%2);sound('defeat');sound('planetHit')});
 await report(JSON.stringify(levels));
 for(const name of ['music','sfx']){
 for(const i of [1,3,5,2]){
 const input=el('#pause-'+name+' input[value="'+i+'"]');input.click();
 check(audioOptions[name]===i/5,'volume '+name);
 input.dispatchEvent(new MouseEvent('dblclick',{bubbles:true}));
 check(audioOptions[name]===0,'mute '+name);
 input.click();check(audioOptions[name]===i/5,'unmute '+name);
 }
 }
 audioOptions.sfx=0;check((await offline(()=>sound('planetHit')))[0]===-Infinity,'silence');
}
if(qaMode==='arg'){
 audioOptions.sfx=0;
 const click=s=>{const b=el(s);check(b&&!b.disabled,'unavailable '+s);b.click()};
 const enter=code=>{el('#universe-key-input').value=code;click('#universe-key-apply')};
 const layouts=new Set();
 const layout=()=>{
 for(const b of document.querySelectorAll('.screen:not(.hidden) h2,.screen:not(.hidden) .relic-card,.screen:not(.hidden) .skin-chip,.screen:not(.hidden) .skin-showcase,.screen:not(.hidden) .skin-start,.screen:not(.hidden) .ai-difficulty-option,.screen:not(.hidden) #arena')){
 const rect=b.getBoundingClientRect();
 if(rect.width&&(rect.left<-.5||rect.right>innerWidth+1||rect.bottom>innerHeight+2||rect.top<-2))layouts.add((b.id||b.className)+' '+[rect.left,rect.top,rect.width,rect.height].map(Math.round));
 if(b.matches('.relic-card')&&b.querySelector('p').getBoundingClientRect().bottom>b.querySelector('.relic-branch-tag').getBoundingClientRect().top)layouts.add('overlap '+b.dataset.card);
 }
 };
 resetCareer();switchScreen('menu');
 for(let i=0;i<230;i++) check(!transmissions.some(t=>t.code===encodeUniverseKeyRank(i)),'save collision');
 click('#open-roster');click('#universe-key-open');enter('ORB');check(transmissionStage()===0,'early unlock');click('#universe-key-close');click('#roster-back');
 for(let tier=0;tier<=4;tier++){
 click('[data-mode="ai"]');check(!!el('[data-tier="4"]')===(tier===4),'echo visibility');
 click('[data-tier="'+tier+'"]'); layout();click('#skin-start');
 for(let party=0;party<5;party++){
 check(state.phase==='upgrade','upgrade '+state.phase);layout();
 click('#card-offers-one .relic-card');chooseUpgrade(1,chooseAIOffer());startDuel();
 for(let round=0;round<2;round++){
 check(state.running&&arenaWrap.classList.contains('deciding')===(party===4),'deciding');
 drawFrameSafely();layout();
 state.roundIntro=0;state.serveBall=null;
 const ball=state.shots[0];Object.assign(ball,{x:W*.12,y:31+ball.radius,vy:-600,vx:0,serveTimer:0,owner:0});
 update(1/60,1/60,performance.now());check(!state.running&&state.matchScore[0]===round+1,'goal '+tier);continueFromCurtain();
 }
 }
 check(state.phase==='ending','ending');layout();click('#ending-menu');
 click('#open-roster');click('#universe-key-open');
 const before=JSON.stringify(career);
 enter('zzz');check(JSON.stringify(career)===before,'invalid save');
 if(tier===0){enter('arc');enter('SUN')}
 if(tier===1){enter('NUS');enter('sun')}
 if(tier===2)enter('orb');
 if(tier===3)enter('orb');
 check(JSON.stringify(career)===before,'signal overwrote save');
 career=loadCareer();storySeen=loadStorySeen();
 check(transmissionStage()===[1,2,2,3,3][tier],'stage '+tier);
 await report('tier '+tier+' '+radioMessage());
 click('#universe-key-close');click('#roster-back');
 }
 check(storySeen.has('echo:home'),'missing secret ending');
 openUniverseKeyDialog();enter('end');check(currentUniverseKey()==='END','END');click('#universe-key-close');
 resetCareer();check(!transmissionStage()&&!loadStorySeen().has('echo:home'),'reset');
 await report('layout '+JSON.stringify([...layouts].slice(0,8)));
}
if(qaMode==='live'){
 const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
 const click=s=>{const b=el(s);check(b&&!b.disabled,'unavailable '+s);b.click()};
 const key=(code,down)=>document.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code,key:code,bubbles:true,cancelable:true}));
 const errors=[];console.error=(...items)=>errors.push(items.join(' '));
 for(const mode of ['ai','pvp']){
 click('[data-mode="'+mode+'"]');click('#skin-start');if(mode==='pvp')click('#skin-start');
 click('#upgrade-menu');click('#exit-stay');
 click('#card-offers-one button');
 if(mode==='pvp')click('#card-offers-two button');
 await sleep(1200);check(state.running,'start '+state.phase);
 key('KeyA',true);key('ArrowRight',mode==='pvp');
 for(let i=0;i<6;i++)await new Promise(requestAnimationFrame);
 await report(JSON.stringify([mode,document.visibilityState,state.phase,state.running,state.roundIntro,...state.keys,state.players[0].x,W,errors[0]]));
 key('KeyA',false);key('ArrowRight',false);
 check(state.players[0].x<W/2,'WASD');
 if(mode==='pvp')check(state.players[1].x>W/2,'arrows');
 click('#back-to-menu');const t=state.roundIntro;await sleep(180);check(state.roundIntro===t,'pause');
 click('#exit-stay');await sleep(1650);
 const bounds=canvas.getBoundingClientRect();
 const x=bounds.left+bounds.width*.69,y=bounds.top+bounds.height*.76;
 const save=canvas.setPointerCapture;canvas.setPointerCapture=()=>{};
 for(const type of ['pointerdown','pointermove','pointerup'])canvas.dispatchEvent(new PointerEvent(type,{clientX:x,clientY:y,pointerId:999,pointerType:'mouse',bubbles:true}));
 canvas.setPointerCapture=save;
 await sleep(230);check(state.players[0].targetX>W*.65,'pointer');
 await report(mode+' arena '+bounds.width+'x'+bounds.height+' phase '+state.phase+' errors '+errors.length);
 click('#back-to-menu');click('#exit-leave');check(state.phase==='ending','surrender');click('#ending-menu');
 }
 check(!errors.length,errors[0]);click('[data-mode="ai"]');click('#skin-start');click('#upgrade-menu');click('#exit-leave');check(state.phase==='ending','exit upgrade');
}
await report('DONE');
