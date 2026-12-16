async function balance(){
 audioOptions.sfx=0;
 let seed=1;
 Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
 let errors=0;
 console.error=(...args)=>{if(!errors++)report('ERROR '+args.join(' '))};
 for(let tier=0;tier<5;tier++){
 const output=[];
 for(const skill of qaMode==='campaign'?[1]:[0,1,2]){
 let won=0,stuck=0,time=0,peak=0;
 const campaign=qaMode==='campaign',count=campaign?27:qaMode==='long'?48:16;
 if(campaign){resetCareer();el('#universe-key-input').value='END';applyUniverseKey();if(tier===4)for(const t of transmissions)receiveTransmission(t.code);newGame('ai');el('[data-difficulty="'+tier+'"]').click();confirmSkinSelection()}
 for(let n=0;n<count;n++){
 seed=n+500;
 if(!campaign){state.mode='ai';state.aiDifficulty=tier;state.selectingPlayer=0;state.chosenSkinHalves=[[0,1],[0,1]];
 confirmSkinSelection()}
 const [p,bot]=state.players;
 const builds=[{swiftmove:1},{satellite:1,chargerate:1,swiftmove:1},{verticaldrive:2,bigshot:1},{rearplates:1,moonmass:1,satellite:1}];
 if(campaign){
 if(state.phase==='upgrade'){chooseUpgrade(1,chooseAIOffer());chooseUpgrade(0,state.upgradeOffers[0][0].id);startDuel()}
 if(!state.running)throw Error('campaign '+state.phase);
 }else{
 p.cards={...builds[n%4]};bot.cards={...builds[n%4]};
 state.nextServeOwner=Math.floor(n/4)%2;state.duelsPlayed=1;
 switchScreen('battle');startRound();}
 let think=0,t=0;
 const step=1/60;
 for(;t<120 && state.running;t+=step){
 if((think-=step)<=0){
 think=[.26,.17,.10][skill];
 const shot=state.shots.filter(b=>b.vy>0).sort((a,b)=>b.y-a.y)[0];
 let x=W/2,y=H*.75;
 if(state.roundIntro>0 && !state.serveOwner){x+=((n%7)-3)*20;y=MID+40}
 else if(shot){
 const delay=Math.max(0,(y-shot.y)/shot.vy);
 x=shot.x+shot.vx*delay*[.53,.81,.97][skill]+(Math.random()-.5)*[130,78,32][skill];
 const edge=28+shot.radius,span=W-2*edge;
 const mod=((x-edge)%(2*span)+2*span)%(2*span);
 x=edge+Math.min(mod,2*span-mod);
 }
 movePlayer(0,x,y);
 }
 const freeze=Math.min(step,state.hitstop);state.hitstop-=freeze;
 updateShotImpacts(step);update(step-.92*freeze,step,t*1000);
 peak=Math.max(peak,state.shots.length);
 if(![bot.x,bot.y,p.x,p.y].every(Number.isFinite))throw Error('nonfinite');
 }
 time+=t;
 if(state.running)stuck++;else won+=state.matchScore[0];
 if(campaign){
 if(state.running)throw Error('timeout '+tier+' '+n);
 continueFromCurtain();
 if(state.phase==='ending')break;
 }else state.running=false;
 clearTimeout(state.continueTimer);
 }
 if(campaign&&state.phase!=='ending')throw Error('no ending');
 output.push(campaign?{score:state.campaignWins,seconds:Math.round(time),peak}:{won,stuck,sec:Math.round(time/count),peak});
 }
 await report(tier+' '+JSON.stringify(output)+' errors '+errors);
 }
}
