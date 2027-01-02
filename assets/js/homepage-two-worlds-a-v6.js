/* ProAI Expert — Two Worlds R5 Clean Motion Rebuild
   Mobile authority: territory geometry -> one normalized physical progress.
   No timer-driven turn, no forced scroll, no gesture-session gate. */
(function () {
  'use strict';

  var sections=Array.prototype.slice.call(document.querySelectorAll('[data-tw-r5]'));
  if(!sections.length)return;

  var finePointer=window.matchMedia('(hover:hover) and (pointer:fine)');
  var mobileQuery=window.matchMedia('(max-width:980px), ((hover:none) and (pointer:coarse))');
  var landscapeQuery=window.matchMedia('(orientation:landscape) and (max-height:540px) and (max-width:980px)');
  var portraitQuery=window.matchMedia('(orientation:portrait) and (max-width:600px)');
  var reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
  var states=new WeakMap();
  var meters=new Map();

  var AI_AUTHORITY_END=.24;
  var WEB_HOLD_START=.64;
  var IGNORE_SCROLL_PX=2;
  var WIDTH_RECOMPOSE_DELTA=40;
  var HEIGHT_RECOMPOSE_DELTA=12;
  var EPS=.00001;
  var resizeTimer=0;

  function clamp(v,min,max){return Math.max(min,Math.min(max,v));}
  function mix(a,b,t){return a+((b-a)*t);}
  function smoothstep(v){v=clamp(v,0,1);return v*v*(3-(2*v));}
  function shapeTurn(v){
    v=clamp(v,0,1);
    return (.42*v)+(.58*smoothstep(v));
  }
  function stageWidthNow(){
    if(window.visualViewport&&window.visualViewport.width>0)return Math.max(1,Math.round(window.visualViewport.width));
    return Math.max(1,Math.round(document.documentElement.clientWidth||window.innerWidth||1));
  }
  function stageHeightNow(){
    if(window.visualViewport&&window.visualViewport.height>0)return Math.max(1,Math.round(window.visualViewport.height));
    return Math.max(1,Math.round(document.documentElement.clientHeight||window.innerHeight||1));
  }
  function orientationFor(w,h){return w>h?'landscape':'portrait';}

  function stateFor(section){
    var s=states.get(section);
    if(s)return s;
    s={
      mobile:false,
      composed:false,
      orientation:'',
      portraitMotion:false,
      portraitWings:null,
      poseRaf:0,
      stageWidth:0,
      stageHeight:0,
      experienceTop:0,
      travel:1,
      q:0,
      p:0,
      logical:'AI_LOCKED',
      zone:'AI_AUTHORITY',
      direction:0,
      lastScrollY:Math.max(0,window.scrollY||0),
      lastAppliedY:NaN,
      anchored:false,
      anchorScrollY:0,
      anchorRaw:0,
      anchorQ:0,
      moonlit:false,
      targetLightX:0,
      targetLightY:0,
      currentLightX:0,
      currentLightY:0,
      lightRaf:0,
      leaveTimer:0,
      fitTimer:0,
      fitTimer2:0,
      lastFrameAt:0,
      maxFrameDelta:0,
      frameSpikes:0,
      directionChanges:0,
      lastRenderedDirection:0
    };
    states.set(section,s);
    return s;
  }

  function qToP(q){
    q=clamp(q,0,1);
    if(q<=AI_AUTHORITY_END)return 0;
    if(q>=WEB_HOLD_START)return 1;
    return shapeTurn((q-AI_AUTHORITY_END)/(WEB_HOLD_START-AI_AUTHORITY_END));
  }

  function zoneFor(q){
    if(q<=AI_AUTHORITY_END)return 'AI_AUTHORITY';
    if(q>=WEB_HOLD_START)return 'WEB_HOLD';
    return 'TURN_ZONE';
  }

  function logicalFor(p,direction,previous){
    if(p<=EPS)return 'AI_LOCKED';
    if(p>=1-EPS)return 'WEB_LOCKED';
    if(direction<0)return 'TURNING_TO_AI';
    if(direction>0)return 'TURNING_TO_WEB';
    if(previous==='TURNING_TO_AI')return 'TURNING_TO_AI';
    return 'TURNING_TO_WEB';
  }

  function setAccessibility(section,state){
    var ai=section.querySelector('[data-tw-world="ai"]');
    var web=section.querySelector('[data-tw-world="web"]');
    var aiLink=ai&&ai.querySelector('a');
    var webLink=web&&web.querySelector('a');

    if(state==='AI_LOCKED'){
      if(ai)ai.removeAttribute('aria-hidden');
      if(web)web.setAttribute('aria-hidden','true');
      if(aiLink)aiLink.removeAttribute('tabindex');
      if(webLink)webLink.setAttribute('tabindex','-1');
    }else if(state==='WEB_LOCKED'){
      if(ai)ai.setAttribute('aria-hidden','true');
      if(web)web.removeAttribute('aria-hidden');
      if(aiLink)aiLink.setAttribute('tabindex','-1');
      if(webLink)webLink.removeAttribute('tabindex');
    }else{
      if(ai)ai.removeAttribute('aria-hidden');
      if(web)web.removeAttribute('aria-hidden');
      if(aiLink)aiLink.setAttribute('tabindex','-1');
      if(webLink)webLink.setAttribute('tabindex','-1');
    }
  }

  function setBothAccessible(section){
    var ai=section.querySelector('[data-tw-world="ai"]');
    var web=section.querySelector('[data-tw-world="web"]');
    var aiLink=ai&&ai.querySelector('a');
    var webLink=web&&web.querySelector('a');
    if(ai)ai.removeAttribute('aria-hidden');
    if(web)web.removeAttribute('aria-hidden');
    if(aiLink)aiLink.removeAttribute('tabindex');
    if(webLink)webLink.removeAttribute('tabindex');
  }

  function faceCoordinate(viewportPosition){
    return clamp(((viewportPosition*100)+2)/104*100,0,100);
  }

  function geometry(p,s){
    var land=s.orientation==='landscape';
    var travel=land?8.5:10.5;
    var inactiveRotation=land?12.5:14;
    var inactiveDepth=land?-48:-54;

    /* One shared hinge, deliberately off-canvas at both resolved endpoints. */
    var hinge=1.08-(1.16*p);
    var boundary=clamp(hinge,0,1);
    var signed=(p-.5)*2;
    var slope=Math.sin(Math.PI*p)*(land?.010:.014)*signed;
    var topBoundary=clamp(boundary+slope,0,1);
    var bottomBoundary=clamp(boundary-slope,0,1);
    var overlap=1.15*Math.sin(Math.PI*p);

    var topFace=faceCoordinate(topBoundary);
    var bottomFace=faceCoordinate(bottomBoundary);

    return {
      aiX:-travel*p,
      webX:travel*(1-p),
      aiRy:mix(-3,-inactiveRotation,p),
      webRy:mix(inactiveRotation,3,p),
      aiZ:inactiveDepth*p,
      webZ:inactiveDepth*(1-p),
      hinge:hinge,
      foldX:s.stageWidth*hinge,
      foldRy:mix(-5,5,p),
      aiClipTop:clamp(topFace+overlap,0,100),
      aiClipBottom:clamp(bottomFace+overlap,0,100),
      webClipTop:clamp(topFace-overlap,0,100),
      webClipBottom:clamp(bottomFace-overlap,0,100),
      aiContent:1-smoothstep((p-.31)/.29),
      webContent:smoothstep((p-.37)/.32),
      aiInscription:.92*(1-smoothstep((p-.25)/.37)),
      webInscription:.92*smoothstep((p-.32)/.38),
      aiLight:mix(.48,.07,p),
      webLight:mix(.08,.46,p),
      foldResponse:.88+(.10*Math.sin(Math.PI*p))
    };
  }

  function important(node,name,value){
    if(node)node.style.setProperty(name,value,'important');
  }

  function setPortraitWings(section,s,enabled){
    if(enabled&&!s.portraitWings){
      // Outside the two clipped faces, the service names can span the hinge.
      var rail=document.createElement('div');
      rail.className='tw-r5__handoff';
      rail.setAttribute('aria-hidden','true');
      var ru=document.documentElement.lang==='ru';
      [ru?'AI-системы':'AI Systems',ru?'Сайты и брендинг':'Websites & Branding'].forEach(function(label){
        var name=document.createElement('span');
        name.textContent=label;
        rail.appendChild(name);
      });
      section.querySelector('[data-tw-viewport]').appendChild(rail);
      s.handoff=rail;
      s.portraitWings=['ai','web'].map(function(world){
        var face=section.querySelector('[data-tw-world="'+world+'"]');
        if(!face)return null;
        var wing=document.createElement('div');
        wing.style.cssText='position:absolute;inset:0;z-index:2';
        face.parentNode.insertBefore(wing,face);
        wing.appendChild(face);
        return wing;
      });
    }
    if(!enabled&&s.portraitWings){
      s.portraitWings.forEach(function(wing){
        if(!wing)return;
        var face=wing.firstChild;
        var link=face.querySelector('a');
        if(link)link.style.removeProperty('pointer-events');
        wing.parentNode.insertBefore(face,wing);
        wing.remove();
      });
      s.handoff.remove();
      s.handoff=null;
      s.portraitWings=null;
    }
    if(s.poseRaf){window.cancelAnimationFrame(s.poseRaf);s.poseRaf=0;}
    s.portraitMotion=enabled;
  }

  function renderPortraitWings(s,p,ai,web,fold,g){
    // Clip the full viewport, not the translated/rotated faces. Their visible
    // edges and the divider now share one stage-space line in both directions.
    var overrun=44; // More than half the widest mobile divider (76px).
    var x=mix(s.stageWidth+overrun,-overrun,p);
    var left=clamp(x-1.25,0,s.stageWidth);
    var right=clamp(x+1.25,0,s.stageWidth);
    var wings=s.portraitWings;
    important(wings[0],'clip-path','inset(0 '+(s.stageWidth-right).toFixed(3)+'px 0 0)');
    important(wings[1],'clip-path','inset(0 0 0 '+left.toFixed(3)+'px)');
    important(ai,'clip-path','none');
    important(web,'clip-path','none');
    // Clip naturally at the viewport. Do not toggle while a metallic edge is visible.
    important(ai,'visibility','visible');
    important(web,'visibility','visible');
    important(fold,'visibility','visible');
    g.foldX=x;
  }

  function renderMobile(section,p,direction,q,force){
    var s=stateFor(section);
    p=clamp(p,0,1);
    q=clamp(q,0,1);
    if(!force&&Math.abs(p-s.p)<.000001&&zoneFor(q)===s.zone&&direction===s.direction){s.q=q;return;}

    var ai=section.querySelector('[data-tw-world="ai"]');
    var web=section.querySelector('[data-tw-world="web"]');
    var fold=section.querySelector('[data-tw-fold]');
    var aiContent=ai&&ai.querySelector('.tw-r2__content');
    var webContent=web&&web.querySelector('.tw-r2__content');
    var aiInscription=ai&&ai.querySelector('.tw-r2__inscription');
    var webInscription=web&&web.querySelector('.tw-r2__inscription');
    var g=geometry(p,s);

    /* Pure visual writes; zero layout reads in this path. */
    if(s.portraitMotion){
      renderPortraitWings(s,p,ai,web,fold,g);
      // A reversible reading cue follows the same physical progress as the fold.
      s.handoff.style.opacity=smoothstep((Math.min(p,1-p)-.12)/.1).toFixed(3);
      g.aiContent=1-smoothstep((p-.08)/.22);
      g.webContent=smoothstep((p-.70)/.22);
      g.aiInscription=.92*g.aiContent;
      g.webInscription=.92*g.webContent;
    }else{
      important(ai,'clip-path','polygon(0 0,'+g.aiClipTop.toFixed(3)+'% 0,'+g.aiClipBottom.toFixed(3)+'% 100%,0 100%)');
      important(web,'clip-path','polygon('+g.webClipTop.toFixed(3)+'% 0,100% 0,100% 100%,'+g.webClipBottom.toFixed(3)+'% 100%)');
      // Landscape keeps its original projection but lets the band clear
      // the viewport naturally rather than cutting it at its centre.
      var hingeInside=s.orientation==='landscape'?
        (g.foldX>-44&&g.foldX<s.stageWidth+44):
        (g.hinge>EPS&&g.hinge<1-EPS);
      important(ai,'visibility',g.hinge>EPS?'visible':'hidden');
      important(web,'visibility',g.hinge<1-EPS?'visible':'hidden');
      important(fold,'visibility',hingeInside?'visible':'hidden');
    }
    // Widen away from each native transform-origin to cover the outer
    // viewport edge without bringing the opposite projected edge inward.
    var edgeBleed=s.portraitMotion?' scaleX(1.035)':'';
    important(ai,'transform','translate3d('+g.aiX.toFixed(3)+'%,0,'+g.aiZ.toFixed(2)+'px)'+edgeBleed+' perspective(980px) rotateY('+g.aiRy.toFixed(3)+'deg)');
    important(web,'transform','translate3d('+g.webX.toFixed(3)+'%,0,'+g.webZ.toFixed(2)+'px)'+edgeBleed+' perspective(980px) rotateY('+g.webRy.toFixed(3)+'deg)');

    important(fold,'transform','translate3d('+g.foldX.toFixed(2)+'px,0,0) translateX(-50%) perspective(720px) rotateY('+g.foldRy.toFixed(3)+'deg)');
    important(aiContent,'opacity',g.aiContent.toFixed(3));
    important(webContent,'opacity',g.webContent.toFixed(3));
    important(aiInscription,'opacity',g.aiInscription.toFixed(3));
    important(webInscription,'opacity',g.webInscription.toFixed(3));
    section.style.setProperty('--tw-r5-ai-light-opacity',g.aiLight.toFixed(3));
    section.style.setProperty('--tw-r5-web-light-opacity',g.webLight.toFixed(3));
    section.style.setProperty('--tw-r5-fold-response',g.foldResponse.toFixed(3));

    var nextZone=zoneFor(q);
    var nextLogical=logicalFor(p,direction,s.logical);
    if(nextZone!==s.zone){
      s.zone=nextZone;
      section.setAttribute('data-r5-zone',nextZone);
    }
    if(force||nextLogical!==s.logical){
      s.logical=nextLogical;
      section.setAttribute('data-r5-state',nextLogical);
      section.setAttribute('data-focus',nextLogical==='AI_LOCKED'?'ai':(nextLogical==='WEB_LOCKED'?'web':'turn'));
      setAccessibility(section,nextLogical);
      if(s.portraitMotion)['ai','web'].forEach(function(world){
        var face=world==='ai'?ai:web;
        var link=face&&face.querySelector('a');
        if(!link)return;
        var locked=world==='ai'?'AI_LOCKED':'WEB_LOCKED';
        important(link,'pointer-events',nextLogical===locked?'auto':'none');
      });
    }

    s.p=p;
    s.q=q;
    s.direction=direction;
  }

  function clearMobileInline(section){
    ['ai','web'].forEach(function(world){
      var face=section.querySelector('[data-tw-world="'+world+'"]');
      if(!face)return;
      face.style.removeProperty('transform');
      face.style.removeProperty('clip-path');
      face.style.removeProperty('visibility');
      var content=face.querySelector('.tw-r2__content');
      var inscription=face.querySelector('.tw-r2__inscription');
      var link=face.querySelector('a');
      if(content)content.style.removeProperty('opacity');
      if(inscription)inscription.style.removeProperty('opacity');
      if(link)link.style.removeProperty('pointer-events');
    });
    var fold=section.querySelector('[data-tw-fold]');
    if(fold){
      fold.style.removeProperty('transform');
      fold.style.removeProperty('visibility');
    }
    section.style.removeProperty('--tw-r5-ai-light-opacity');
    section.style.removeProperty('--tw-r5-web-light-opacity');
    section.style.removeProperty('--tw-r5-fold-response');
  }

  function actualQ(s,y){
    return clamp((y-s.experienceTop)/Math.max(1,s.travel),0,1);
  }

  function territoryQ(s,y){
    var raw=actualQ(s,y);
    if(!s.anchored)return raw;

    /* Rotation can put the same physical scroll position into a different
       zone. Bend the timeline through the prior pose if still in the scene.
       Both natural exit points stay fixed; this never writes scroll position. */
    if(raw<=0||raw>=1){
      s.anchored=false;
      return raw;
    }
    if(raw<=s.anchorRaw)return mix(0,s.anchorQ,raw/s.anchorRaw);
    return mix(s.anchorQ,1,(raw-s.anchorRaw)/(1-s.anchorRaw));
  }

  function engaged(s,y){
    return s.mobile&&y>=s.experienceTop-2&&y<=s.experienceTop+s.travel+2;
  }

  function updateMobile(section,force,now){
    var s=stateFor(section);
    if(!s.mobile||reducedMotion.matches||!s.composed)return;

    var y=Math.max(0,window.scrollY||0);
    /* The chapter above can finish laying out after initial composition.
       Read one untransformed flow box before visual writes, never a moving face. */
    var track=s.track||(s.track=section.querySelector('[data-tw-experience]'));
    var rect=track.getBoundingClientRect();
    var origin=rect.top+y, span=Math.max(1,rect.height-s.stageHeight);
    var relayout=Math.abs(s.experienceTop-origin)>1||Math.abs(s.travel-span)>1;
    s.experienceTop=origin;
    s.travel=span;
    if(relayout)s.lastAppliedY=NaN;
    var delta=y-s.lastScrollY;
    var direction=Math.abs(delta)>.25?(delta>0?1:-1):s.direction;

    if(direction&&s.lastRenderedDirection&&direction!==s.lastRenderedDirection)s.directionChanges+=1;
    if(direction)s.lastRenderedDirection=direction;
    s.lastScrollY=y;

    var raw=actualQ(s,y);
    var hardSafety=(raw<=AI_AUTHORITY_END)||(raw>=WEB_HOLD_START);
    if(!s.portraitMotion&&s.orientation!=='landscape'&&!force&&Number.isFinite(s.lastAppliedY)&&Math.abs(y-s.lastAppliedY)<=IGNORE_SCROLL_PX&&!hardSafety)return;

    var q=territoryQ(s,y);
    var p=qToP(q);
    renderMobile(section,p,direction,q,force);
    s.lastAppliedY=y;

    if(now){
      if(s.lastFrameAt){
        var dt=now-s.lastFrameAt;
        if(dt>s.maxFrameDelta)s.maxFrameDelta=dt;
        if(dt>22)s.frameSpikes+=1;
      }
      s.lastFrameAt=now;
    }
  }

  function onNativeScroll(){
    if(!mobileQuery.matches||reducedMotion.matches)return;
    /* Phone poses share one frame with the native sticky stage, even if
       scroll, scrollend, and the reconciliation clock all wake it together. */
    var now=performance.now();
    sections.forEach(function(section){queueMobilePose(section,now);});
  }

  function queueMobilePose(section,now){
    var s=stateFor(section);
    if(!s.portraitMotion&&s.orientation!=='landscape'){updateMobile(section,false,now);return;}
    if(!s.poseRaf)s.poseRaf=window.requestAnimationFrame(function(t){
      s.poseRaf=0;
      updateMobile(section,false,t);
    });
  }

  function meterWidth(inscription){
    var style=window.getComputedStyle(inscription);
    var tracking=(parseFloat(style.letterSpacing)||0)/Math.max(1,parseFloat(style.fontSize)||100); var trackingEm=tracking.toFixed(4)+'em';
    var key=inscription.textContent+'|'+style.fontFamily+'|'+style.fontWeight+'|'+trackingEm;
    if(meters.has(key))return meters.get(key);
    var meter=document.createElement('span');
    meter.textContent=inscription.textContent;
    meter.setAttribute('aria-hidden','true');
    meter.style.cssText=[
      'position:fixed','left:-10000px','top:-10000px','visibility:hidden','white-space:nowrap',
      'font-family:'+style.fontFamily,'font-weight:'+style.fontWeight,'font-style:'+style.fontStyle,
      'font-size:100px','letter-spacing:'+trackingEm,'line-height:1'
    ].join(';');
    document.body.appendChild(meter);
    var width=Math.max(1,meter.getBoundingClientRect().width);
    meter.remove();
    meters.set(key,width);
    return width;
  }

  function desktopTerritory(focus,world){
    if(focus==='ai')return world==='ai'?{start:0,end:.75,target:.73}:{start:.75,end:1,target:.72};
    if(focus==='web')return world==='web'?{start:.25,end:1,target:.73}:{start:0,end:.25,target:.72};
    return world==='ai'?{start:0,end:.515,target:.73}:{start:.485,end:1,target:.73};
  }

  function fitDesktopInscription(section,world){
    if(mobileQuery.matches)return;
    var viewport=section.querySelector('[data-tw-viewport]');
    var face=section.querySelector('[data-tw-world="'+world+'"]');
    var inscription=section.querySelector('.tw-r2__inscription--'+world);
    if(!viewport||!face||!inscription||!face.offsetWidth)return;
    var vr=viewport.getBoundingClientRect();
    if(!vr.width)return;
    var focus=section.getAttribute('data-focus')||'neutral';
    var territory=desktopTerritory(focus,world);
    var target=window.innerWidth<=1200?Math.min(.79,territory.target+.06):territory.target;
    var targetCenter=vr.left+vr.width*((territory.start+territory.end)/2);
    var targetWidth=vr.width*(territory.end-territory.start)*target;
    var measured=meterWidth(inscription);
    var visualScale=clamp(face.getBoundingClientRect().width/face.offsetWidth,.58,1.18);
    var size=clamp((100*targetWidth/measured)/visualScale,48,220);
    var localCenter=(targetCenter-vr.left)-face.offsetLeft;
    inscription.style.setProperty('--tw-g-inscription-center',localCenter.toFixed(2)+'px');
    inscription.style.setProperty('--tw-g-inscription-size',size.toFixed(2)+'px');
  }

  function fitDesktop(section){
    fitDesktopInscription(section,'ai');
    fitDesktopInscription(section,'web');
  }

  function scheduleDesktopFit(section){
    var s=stateFor(section);
    window.clearTimeout(s.fitTimer);
    window.clearTimeout(s.fitTimer2);
    s.fitTimer=window.setTimeout(function(){fitDesktop(section);},0);
    s.fitTimer2=window.setTimeout(function(){fitDesktop(section);},720);
  }

  function setLight(section,x,y){
    section.style.setProperty('--tw-g-light-x',x.toFixed(3)+'%');
    section.style.setProperty('--tw-g-light-y',y.toFixed(3)+'%');
  }

  function runLight(section){
    var s=stateFor(section);
    s.lightRaf=0;
    if(reducedMotion.matches||mobileQuery.matches||!finePointer.matches){
      s.currentLightX=s.currentLightY=s.targetLightX=s.targetLightY=0;
      setLight(section,0,0);
      return;
    }
    s.currentLightX+=(s.targetLightX-s.currentLightX)*.075;
    s.currentLightY+=(s.targetLightY-s.currentLightY)*.075;
    if(Math.abs(s.targetLightX-s.currentLightX)<.006)s.currentLightX=s.targetLightX;
    if(Math.abs(s.targetLightY-s.currentLightY)<.006)s.currentLightY=s.targetLightY;
    setLight(section,s.currentLightX,s.currentLightY);
    if(s.currentLightX!==s.targetLightX||s.currentLightY!==s.targetLightY){
      s.lightRaf=window.requestAnimationFrame(function(){runLight(section);});
    }
  }

  function scheduleLight(section){
    var s=stateFor(section);
    if(!s.lightRaf)s.lightRaf=window.requestAnimationFrame(function(){runLight(section);});
  }

  function neutralLight(section){
    var s=stateFor(section);
    s.targetLightX=0;
    s.targetLightY=0;
    scheduleLight(section);
  }

  function bindDesktop(section){
    var viewport=section.querySelector('[data-tw-viewport]');
    var ai=section.querySelector('[data-tw-world="ai"]');
    var web=section.querySelector('[data-tw-world="web"]');
    if(!viewport||!ai||!web)return;

    viewport.addEventListener('pointermove',function(event){
      if(mobileQuery.matches||!finePointer.matches)return;
      var rect=viewport.getBoundingClientRect();
      if(!rect.width||!rect.height)return;
      var x=clamp(event.clientX-rect.left,0,rect.width);
      var y=clamp(event.clientY-rect.top,0,rect.height);
      var pct=x/rect.width*100;
      /* Follow the on-screen folding edge rather than its historical
         center. A 12px seam guard prevents hover chatter during reversal. */
      var fold=section.querySelector('[data-tw-fold]');
      var seam=fold?fold.getBoundingClientRect():null;
      var split=seam&&seam.width?(seam.left+seam.width*.5-rect.left)/rect.width*100:50;
      var guard=1200/rect.width;
      var next=pct<split-guard?'ai':(pct>split+guard?'web':section.getAttribute('data-focus')||'neutral');
      var s=stateFor(section);
      window.clearTimeout(s.leaveTimer);
      if(section.getAttribute('data-focus')!==next){
        section.setAttribute('data-focus',next);
        scheduleDesktopFit(section);
      }
      section.style.setProperty('--tw-pointer-x',(x/rect.width*100).toFixed(2)+'%');
      section.style.setProperty('--tw-pointer-y',(y/rect.height*100).toFixed(2)+'%');
      if(next==='ai'||next==='web'){
        s.targetLightX=clamp(((x/rect.width)-.5)*2,-1,1)*4.5;
        s.targetLightY=clamp(((y/rect.height)-.5)*2,-1,1)*2.6;
        scheduleLight(section);
      }else neutralLight(section);
    },{passive:true});

    viewport.addEventListener('pointerleave',function(){
      if(mobileQuery.matches||!finePointer.matches)return;
      var s=stateFor(section);
      window.clearTimeout(s.leaveTimer);
      neutralLight(section);
      s.leaveTimer=window.setTimeout(function(){
        section.setAttribute('data-focus','neutral');
        scheduleDesktopFit(section);
      },170);
    },{passive:true});

    section.addEventListener('focusin',function(event){
      if(mobileQuery.matches)return;
      if(ai.contains(event.target))section.setAttribute('data-focus','ai');
      if(web.contains(event.target))section.setAttribute('data-focus','web');
      scheduleDesktopFit(section);
    });
    section.addEventListener('focusout',function(){
      if(mobileQuery.matches)return;
      window.requestAnimationFrame(function(){
        if(!section.contains(document.activeElement)){
          section.setAttribute('data-focus','neutral');
          scheduleDesktopFit(section);
        }
      });
    });
  }

  function updateHeaderGuard(section){
    var viewport=section.querySelector('[data-tw-viewport]');
    var experience=section.querySelector('[data-tw-experience]');
    if(viewport)viewport.removeAttribute('data-header-autohide-guard');
    if(!experience)return;
    if(mobileQuery.matches&&!reducedMotion.matches){
      experience.setAttribute('data-header-autohide-guard','two-worlds-r5');
    }else{
      experience.removeAttribute('data-header-autohide-guard');
    }
  }

  function compose(section,preserve){
    var s=stateFor(section);
    var experience=section.querySelector('[data-tw-experience]');
    var viewport=section.querySelector('[data-tw-viewport]');
    if(!experience||!viewport)return;

    var w=stageWidthNow();
    var h=stageHeightNow();
    var mobile=mobileQuery.matches;
    var orientation=orientationFor(w,h);
    var previousQ=s.q;
    var previousMobile=s.mobile;
    var changedOrientation=s.orientation!==orientation;
    var currentScroll=Math.max(0,window.scrollY||0);
    var previousEngaged=engaged(s,currentScroll)||
      (changedOrientation&&s.composed&&engaged(s,s.lastScrollY));

    s.mobile=mobile;
    s.orientation=orientation;
    setPortraitWings(section,s,mobile&&!reducedMotion.matches&&portraitQuery.matches&&orientation==='portrait');
    updateHeaderGuard(section);

    if(reducedMotion.matches){
      s.composed=true;
      s.anchored=false;
      clearMobileInline(section);
      section.style.removeProperty('--tw-r5-travel-height');
      section.style.removeProperty('--tw-r5-stage-height');
      section.setAttribute('data-r5-state','REDUCED');
      section.setAttribute('data-r5-zone','REDUCED');
      section.setAttribute('data-focus','neutral');
      setBothAccessible(section);
      return;
    }

    if(!mobile){
      s.composed=true;
      s.anchored=false;
      clearMobileInline(section);
      section.style.removeProperty('--tw-r5-travel-height');
      section.style.removeProperty('--tw-r5-stage-height');
      s.logical='DESKTOP';
      section.setAttribute('data-r5-state','DESKTOP');
      section.setAttribute('data-r5-zone','DESKTOP');
      section.setAttribute('data-focus','neutral');
      setBothAccessible(section);
      neutralLight(section);
      scheduleDesktopFit(section);
      return;
    }

    s.stageWidth=s.portraitMotion?(viewport.clientWidth||w):w;
    s.stageHeight=h;
    var multiplier=orientation==='landscape'?2.44:2.20;
    section.style.setProperty('--tw-r5-stage-height',h+'px');
    section.style.setProperty('--tw-r5-travel-height',Math.round(h*multiplier)+'px');

    /* Seed the initial flow origin and refresh it from the rendered track on scroll. */
    var rect=experience.getBoundingClientRect();
    s.experienceTop=rect.top+Math.max(0,window.scrollY||0);
    s.travel=Math.max(1,(h*multiplier)-h);
    s.composed=true;

    var currentY=Math.max(0,window.scrollY||0);
    var newRaw=actualQ(s,currentY);
    if(preserve&&changedOrientation&&previousMobile&&previousEngaged&&engaged(s,currentY)&&newRaw>.005&&newRaw<.995){
      s.anchorScrollY=currentY;
      s.anchorRaw=newRaw;
      s.anchorQ=previousQ;
      s.anchored=Math.abs(previousQ-newRaw)>.0001;
    }else if(!preserve||!previousEngaged||newRaw<=0||newRaw>=1||
      (s.anchored&&Math.abs(newRaw-s.anchorRaw)>.02)){
      s.anchored=false;
    }

    s.lastScrollY=Math.max(0,window.scrollY||0);
    s.lastAppliedY=NaN;
    updateMobile(section,true,performance.now());
  }

  function maybeRecompose(section,force){
    var s=stateFor(section);
    var w=stageWidthNow();
    var h=stageHeightNow();
    var orientation=orientationFor(w,h);
    var y=Math.max(0,window.scrollY||0);

    if(force||!s.composed||s.mobile!==mobileQuery.matches||orientation!==s.orientation||Math.abs(w-s.stageWidth)>=WIDTH_RECOMPOSE_DELTA){
      compose(section,true);
      return;
    }

    /* Height-only browser chrome changes are accepted before/after the
       immersive territory, but ignored while the fixed stage owns it. */
    if(s.mobile&&!engaged(s,y)&&Math.abs(h-s.stageHeight)>=HEIGHT_RECOMPOSE_DELTA){
      compose(section,false);
    }
  }

  function armMoonlight(section){
    var s=stateFor(section);
    if(s.moonlit||reducedMotion.matches)return;
    s.moonlit=true;
    section.setAttribute('data-entry-lit','run');
  }

  function setupMoonlight(section){
    var viewport=section.querySelector('[data-tw-viewport]');
    if(!viewport)return;
    if('IntersectionObserver'in window){
      var observer=new IntersectionObserver(function(entries){
        entries.forEach(function(entry){
          if(entry.isIntersecting&&entry.intersectionRatio>=.86){
            armMoonlight(section);
            observer.disconnect();
          }
        });
      },{threshold:[.86]});
      observer.observe(viewport);
    }
  }

  sections.forEach(function(section){
    bindDesktop(section);
    compose(section,false);
    setupMoonlight(section);
  });

  /* Scroll position on a composited sticky stage can already have moved when
     the main-thread event is delayed. Reconcile only when this scene is near
     the viewport. While still, only one scalar is read, never layout/paint.
     This is NOT a timed transition: every pose uses the native scroll offset. */
  var nearTracks=new Set(), positionClock=0;
  function syncClock(){
    var active=!document.hidden&&nearTracks.size&&mobileQuery.matches&&!reducedMotion.matches;
    if(!active&&positionClock){window.clearInterval(positionClock);positionClock=0;}
    if(!active||positionClock)return;
    positionClock=window.setInterval(function(){
      var y=Math.max(0,window.scrollY||0);
      nearTracks.forEach(function(section){
        if(Math.abs(y-stateFor(section).lastScrollY)>.25)
          queueMobilePose(section,performance.now());
      });
    },160);
  }
  if('IntersectionObserver' in window){
    var stageObserver=new IntersectionObserver(function(entries){
      entries.forEach(function(entry){
        var owner=entry.target.closest('[data-tw-r5]');
        if(entry.isIntersecting)nearTracks.add(owner);else nearTracks.delete(owner);
      });
      syncClock();
    },{rootMargin:'30% 0px'});
    sections.forEach(function(section){stageObserver.observe(section.querySelector('[data-tw-experience]'));});
    document.addEventListener('visibilitychange',syncClock);
    [mobileQuery,reducedMotion].forEach(function(query){
      if(query.addEventListener)query.addEventListener('change',syncClock);
      else if(query.addListener)query.addListener(syncClock);
    });
  }

  window.addEventListener('scroll',onNativeScroll,{passive:true});
  window.addEventListener('scrollend',onNativeScroll,{passive:true});

  window.addEventListener('resize',function(){
    window.clearTimeout(resizeTimer);
    resizeTimer=window.setTimeout(function(){
      sections.forEach(function(section){maybeRecompose(section,false);});
    },90);
  },{passive:true});

  window.addEventListener('orientationchange',function(){
    window.clearTimeout(resizeTimer);
    resizeTimer=window.setTimeout(function(){
      sections.forEach(function(section){compose(section,true);});
    },160);
  },{passive:true});

  if(window.visualViewport){
    window.visualViewport.addEventListener('resize',function(){
      window.clearTimeout(resizeTimer);
      resizeTimer=window.setTimeout(function(){
        sections.forEach(function(section){maybeRecompose(section,false);});
      },90);
    },{passive:true});
  }

  [mobileQuery,landscapeQuery,portraitQuery,reducedMotion].forEach(function(query){
    var handler=function(){sections.forEach(function(section){compose(section,true);});};
    if(typeof query.addEventListener==='function')query.addEventListener('change',handler);
    else if(typeof query.addListener==='function')query.addListener(handler);
  });

  if(document.fonts&&document.fonts.ready){
    document.fonts.ready.then(function(){
      sections.forEach(function(section){
        if(!mobileQuery.matches)scheduleDesktopFit(section);
      });
    });
  }

  window.addEventListener('pageshow',function(){
    sections.forEach(function(section){compose(section,false);});
  },{passive:true});

  window.__twR5Snapshot=function(){
    return sections.map(function(section){
      var s=stateFor(section);
      return {
        id:section.id,
        state:s.logical,
        zone:s.zone,
        progress:Number(s.p.toFixed(4)),
        territory:Number(s.q.toFixed(4)),
        direction:s.direction,
        directionChanges:s.directionChanges,
        maxFrameDelta:Number(s.maxFrameDelta.toFixed(2)),
        frameSpikes:s.frameSpikes,
        width:s.stageWidth,
        height:s.stageHeight,
        orientation:s.orientation,
        anchored:s.anchored
      };
    });
  };
}());
