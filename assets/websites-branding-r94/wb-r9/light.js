/* Lumen · all distances except the image width are in thousandths of the frame height. */
globalThis.paintLumen = function paintLumen(canvas, minutes, exposure=100, plan=null) {
  const W = canvas.width, H = canvas.height;
  if (!W || !H) return;
  let c = canvas.getContext('2d');
  const w = 1000 * W / H, water = 596;
  const {max, min, abs, floor, sin, cos, pow, sqrt, PI} = Math;
  const clamp = t => max(0, min(1, t));
  const lerp = (a, b, t) => a + t * (b - a);
  const ease = x => (x = clamp(x), x*x*(3-2*x));
  const narrow = ease((1400-w)/800), lens = 1 + narrow * .72;
  const X = u => w * (.655 + (u-.655) * lens);
  const hour = max(6, min(22, minutes / 60));
  let seed = 311;
  const rand = () => (seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296;
  const mix = (a, b, t) => a.map((v,k) => lerp(v, b[k], t));
  const ink = ([r,g,b], a=1) => 'rgba('+Math.round(r)+','+Math.round(g)+','+Math.round(b)+','+clamp(a)+')';

  // Zenith, sky, horizon, radiance, disc, granite, snow, shadow, mist, spruce, deep water.
  const days = [
    [6,    '19213e 80678b f9a67f ff8950 fff4ce 564760 e9948b 292944 fcb3a2 10152e 1b2441'],
    [7.5,  '233e65 899bb6 ffe2b9 ffbb61 fffbe5 53627a ffe1b9 263d57 ffddba 0f2133 193751'],
    [11,   '19456c 79aec7 e1ece7 fff4cb fffff3 47637d fdfdf3 24445b cbe3e7 0b2631 155062'],
    [15.5, '1f4965 8eb4ba f6edce ffd38a fffff3 4e6878 fff4da 244353 e3e4cf 0a252f 16505b'],
    [18,   '18324b b49085 ffcc78 ffa031 fff8cd 755969 ffd08b 36374f ffb970 111b2b 173647'],
    [19,   '222840 9e6272 ff984b ff6218 fff0a1 623b55 ff9350 322440 ef8970 14172d 1e2842'],
    [20,   '151c3b 604575 ee7a6b ff5638 ffab6c 463764 bb637e 282449 bf6f91 10142d 182146'],
    [21,   '0b1230 253463 916a94 ff795e f9be8e 242b50 685b8a 141e3a 766294 080f23 101b3e'],
    [22,   '030a1d 132752 445b87 8baafa ebf6ff 192949 869ac4 111b34 425988 060c1b 0b1732']
  ];
  let i = 1;
  while (hour > days[i][0]) i++;
  const palette = index => days[index][1].split(' ').map(s => {
    const rgb = parseInt(s, 16);
    return [rgb >> 16, rgb >> 8 & 255, rgb & 255];
  });
  const a = palette(i-1), b = palette(i);
  const weight = ease((hour-days[i-1][0])/(days[i][0]-days[i-1][0]));
  const [top, sky, air, flare, sun, rock, snow, shade, fog, pine, deep] =
    a.map((value, k) => mix(value, b[k], weight));
  const black = [3,9,18], pearl = [228,244,255];
  const night = ease((hour-19.5)/2.4), west = ease((hour-11)/4.5);
  const low = 1 - ease(min(hour-6,20-hour)/4.8);
  const sx = w * (.24 + .04*(hour-6));
  const sy = 142 + 7.3*(hour - 12.1)**2 + 185*narrow*(1-ease(abs(hour-12.1)/6));
  const mx = w*(.69-.05*(hour-21)), my = 236 + 115*narrow - 49*(hour-21);

  function blend(g, stops) {
    for (const [at, color, opacity] of stops) g.addColorStop(at, ink(color, opacity));
    return g;
  }
  function wash(from, to, stops) {
    return blend(c.createLinearGradient(0,from,0,to),stops);
  }
  function glow(x, y, rx, ry, color, alpha) {
    if (alpha < .002) return;
    c.save();
    c.translate(x, y);
    c.scale(rx*lerp(1,.55,narrow*ease((rx-60)/202)), ry);
    c.fillStyle = blend(c.createRadialGradient(0,0,0,0,0,1),
      [[0,color,alpha],[.22,color,alpha*.67],[.54,color,alpha*.24],[1,color,0]]);
    c.fillRect(-1,-1,2,2);
    c.restore();
  }
  function circle(x, y, radius, color) {
    c.fillStyle = color;
    c.beginPath();
    c.arc(x,y,radius,0,2*PI);
    c.fill();
  }
  // Jagged profiles share a deterministic fractal field across every exposure.
  const field = Array.from({length:1024}, () => rand()-.5);
  function noise(x) {
    const j = floor(x);
    return lerp(field[j & 1023],field[j+1 & 1023],x-j);
  }
  function crags(x) {
    return noise(x) + .5*noise(x*2.67) + .27*noise(x*6.8) +
        .14*noise(x*14.5) + .078*noise(x*35) + .043*noise(x*82);
  }
  c.save();
  c.setTransform(H/1000,0,0,H/1000,0,0);
  c.fillStyle = wash(0,water,[[0,top],[.46,sky],[.88,air],[1,fog]]);
  c.fillRect(0,0,w,water+1);
  glow(sx,sy,720,560,flare,(.32+.48*low)*(1-night));
  glow(sx,sy,370,275,air,.63*(1-night));
  glow(sx,sy,235,150,flare,.78*(1-night));
  glow(sx,sy,118,118,sun,.6*(1-night));
  circle(sx, sy, 27+19*low, ink(mix(sun,[255,255,247],.58),1-night));
  if (night > 0) {
    seed = 18497;
    for (let n=0; n<w*.22; n++) {
      const x = rand()*w, y = rand()*390, d = .5+pow(rand(),5)*1.9;
      c.fillStyle = ink(pearl, night*(.33+.65*rand())*(1-y/460));
      c.fillRect(x,y,d,d);
      if (d > 2) glow(x+1,y+1,7,7,pearl,night*.34);
    }
    glow(mx,my,190,190,pearl,night*.17);
    glow(mx,my,58,58,pearl,night*.36);
    circle(mx,my,19,ink(pearl,night));
  }
  // Thin, wind-combed layers of vapour. Each plume has an individual ragged edge.
  seed = 971;
  for (let j=0; j<30; j++) {
    const x = rand()*w, y = 86+rand()*354;
    const span = 60+rand()*380, height = 1+rand()**2*17;
    const drift = (rand()-.5)*14;
    const tint = rand()>.38 ? mix(snow,sky,night) : rock;
    for (let f=0; f<4; f++) {
      c.fillStyle = ink(tint,(.033+.06*rand())*(1-.72*night));
      const dx = x+rand()*40, dy = y+f*height*.21;
      c.beginPath();
      for (let k=0; k<=42; k++) {
        const u=k/42;
        c.lineTo(dx+u*span,dy+u*drift - height*(.5+crags(j*14+u*4+f*.1))*sin(PI*u));
      }
      c.fill();
    }
  }
  const step = max(1,w/1220);
  function ridge(knots, seedX, scale, main = false) {
    const profile = [];
    let q=1;
    for (let k=0; k<=Math.ceil(w/step); k++) {
      const x = k*step;
      while (q<knots.length-1 && x>X(knots[q][0])) q++;
      const [u,l] = knots[q-1], [v,r] = knots[q];
      const y = lerp(l,r,clamp((x-X(u))/(X(v)-X(u))));
      profile.push(y + crags(seedX + x/66)*scale + (main ? narrow*max(0,480-y)*.36 : 0));
    }
    return profile;
  }
  function silhouette(profile, paint) {
    c.beginPath();
    c.moveTo(0,water+2);
    for (let k=0; k<profile.length; k++) c.lineTo(step*k,profile[k]);
    c.lineTo(w+1,water+2);
    c.closePath();
    c.fillStyle = paint;
    c.fill();
  }
  const far = ridge([[0,310],[.29,425],[.44,350],[.59,333],[.625,396],[.663,374],
     [.704,445],[.739,456],[.785,414],[.809,364],[.848,392],[.94,318],[1,360]],18,43,true);
  silhouette(far,wash(305,525,[[0,mix(rock,air,.47)],[1,air]]));
  glow(sx,sy,360,250,flare,.32*ease((sy-393)/68)*(1-night));
  const peaks = ridge([[0,402],[.15,378],[.214,422],[.282,368],[.315,397],
    [.37,410],[.409,364],[.431,375],[.469,321],[.488,317],[.512,266],
    [.526,287],[.54,324],[.556,313],[.572,348],[.61,394],[.642,401],
    [.673,452],[.742,502],[.808,432],[.835,415],[.867,362],[.887,382],
    [.921,303],[.947,342],[.973,321],[1,356]],111,34,true);
  silhouette(peaks,wash(295,573,[[0,rock],[.48,mix(rock,air,.23)],[1,fog]]));
  // Project irregular rock ribs down from the skyline. The illuminated face
  // swaps sides as the light crosses the summit. Snow collects along the ribs.
  seed = 741;
  const at = k => peaks[max(0,min(peaks.length-1,k))];
  for (let k=0; k<peaks.length; k+=2) {
    const x = k*step, y = peaks[k], h = max(0,555-y);
    const macro = (at(k+27)-at(k-27))/54;
    const slope = .49*macro + .3*(at(k+6)-at(k-6))/12 + .21*(at(k+2)-at(k-2))/4;
    const lit = clamp(.45+slope*(west*2-1)*.83 + .14*noise(k/6) + (rand()-.5)*.28);
    const drift = .32*noise(x/81)+.26*noise(x/153)-.24;
    const toe = h*(.35+rand()*.55);
    const cap = clamp((410 + narrow*32-y)/162 + .22*noise(x/22) + (rand()-.5)*.24);
    const light = mix(rock,snow,lit);
    const depth = min(toe,cap*137*(.5+rand()*.62));
    for (let layer=0; layer<2; layer++) {
      const d = layer ? depth : toe;
      const breadth = step*(layer ? 2.5 : 4.2);
      c.beginPath();
      c.moveTo(x,y);
      c.lineTo(x+breadth,at(k+(layer ? 2 : 4)));
      for (let j=1; j<=7; j++) {
        const u = j/7, len = u*d;
        c.lineTo(x + len*drift + noise(k/11+u*3)*len*.23 + breadth*(1-u), y+len);
      }
      for (let j=6; j>0; j--) {
        const u = j/7, len = u*d;
        c.lineTo(x+len*drift+noise(k/11+u*3)*len*.23, y+len);
      }
      c.fillStyle = layer
        ? ink(mix(light,snow,lit*.76),.56+.42*lit)
        : ink(lit>.58 ? snow : shade, abs(lit-.58)*.69);
      c.fill();
    }
  }
  silhouette(peaks,wash(330,560,[[0,fog,0],[.7,fog,.57],[1,fog,.9]]));
  glow(sx,sy,320,204,flare,.58*low*(1-night)*ease((sy-404)/50));
  glow(sx,sy,113,100,sun,.44*(1-night));

  function woods(line, count, size, paint) {
    c.fillStyle = paint;
    c.beginPath();
    for (let j=0; j<count; j++) {
      const x = rand()*w, y = line[floor(x/step)]+1;
      const h = (size*.38+size*rand()**2)*(1+noise(x/18));
      c.moveTo(x-.21*h,y+1);
      c.lineTo(x,y-h);
      c.lineTo(x+.17*h,y+1);
    }
    c.fill();
  }
  const slopes = [
    [[0,367],[.15,401],[.21,392],[.4,452],[.556,415],[.65,497],[.73,532],[.878,439],[1,384]],
    [[0,352],[.22,391],[.38,461],[.495,461],[.57,526],[.697,566],[.831,503],[.945,424],[1,399]],
    [[0,384],[.175,418],[.22,449],[.353,476],[.47,527],[.57,555],[.64,586],[.75,583],[.834,550],[.943,516],[1,484]]
  ];
  slopes.forEach((knots,index) => {
    const line = ridge(knots,index*65+30,17-index*3);
    const tint = mix(rock,shade,index*.42);
    const paint = wash(415+index*45,water,[[0,tint],[1,mix(tint,fog,.95-index*.13)]]);
    silhouette(line,paint);
    if (index) woods(line,w*.53,2+index*2,paint);
    glow(sx,520+index*26,580-index*70,144-index*21,fog,.51*(1-.73*night));
    glow(X(.55),534+index*20,398,10+7*index,air,.28);
  });
  const coast = ridge([[0,403],[.185,459],[.269,464],[.374,528],[.429,537],
    [.526,580],[.573,593],[.754,603],[.815,587],[.879,554],[.941,536],[1,512]],29,8);
  const bank = wash(478,600,[[0,pine],[1,mix(shade,fog,.21)]]);
  silhouette(coast,bank);
  woods(coast,w*.68,11,bank);
  glow(sx,water,440,90,air,.51*(1-night));
  c.fillStyle = ink(air,.7);
  c.fillRect(0,water-1,w,2);

  // A small independent copy allows wave refraction without repeatedly
  // snapshotting the full output canvas. The reflected horizon stays fixed.
  const makeBuffer = (x,y) => {
    const el = canvas.ownerDocument ? canvas.ownerDocument.createElement('canvas') : new canvas.constructor(x,y);
    el.width = x;
    el.height = y;
    return el;
  };
  const lake = makeBuffer(min(W,680), min(224,Math.ceil(H*.46)));
  lake.getContext('2d').drawImage(canvas,0,H*.136,W,H*.46,0,0,lake.width,lake.height);
  c.fillStyle = ink(deep);
  c.fillRect(0,water,w,404);
  seed = 574;
  for (let y=0; y<404;) {
    const z = y/404, dy = 1.6+rand()*(1+z*6);
    const offset = (rand()-.5)*(1+z*46);
    const row = clamp(1-z+(rand()-.5)*(.007+z*.065))*(lake.height-2);
    c.drawImage(lake,0,row,lake.width,2,offset-24,y+water,w+48,dy+.52);
    y += dy;
  }
  c.fillStyle = wash(water,1000,[[0,deep,.18],[.34,deep,.46],[.84,deep,.85],[1,pine,.96]]);
  c.fillRect(0,water,w,404);
  const streak = (x, tone, opacity) => {
    glow(x,734,186,213,tone,.31*opacity);
    glow(x,681,55,129,tone,.55*opacity);
    c.fillStyle = ink(tone,opacity*.82);
    for (let j=0; j<480; j++) {
      const t = rand()**1.3, y = water+1+t*368;
      const dx = (rand()+rand()+rand()-1.5)*(22+t*126);
      const length = (2+rand()*18)*(1+t);
      c.globalAlpha = rand()*(1-t*.81);
      c.fillRect(x+dx-length/2,y,length,.35+rand()*(1+t*1.35));
    }
    c.globalAlpha = 1;
  };
  for (let k=0; k<2; k++) {
    c.fillStyle = ink(k ? air : pine, .19);
    for (let n=0; n<w*.93; n++) {
      const t = rand()**1.75;
      c.fillRect(rand()*w,water+t*404,1+rand()*(11+47*t),.25+rand()*(.75+t));
    }
  }
  streak(sx,sun,(1-night)*(.96-.36*ease((sy-405)/80)));
  streak(mx,pearl,night*.74);
  // The near shore is cut from two planes of firs with individual branch fringes.
  function fir(x,y,h) {
    const lean = (rand()-.5)*.091*h;
    const spread = .12+.127*rand(), crown = .62+rand()*.33;
    const levels = 5+floor(h/16), serrations = h<65 ? 3 : 8;
    c.beginPath();
    c.moveTo(x-.011*h,y);
    c.lineTo(x+lean,y-h);
    c.lineTo(x+.011*h,y);
    for (let side=-1; side<=1; side+=2) {
      for (let j=0; j<levels; j++) {
        const t = (j+.45+rand()*.58)/levels, p = t*crown;
        const origin = x+(1-p)*lean, root = y-h+p*h;
        const length = h*spread*t*(.51+rand()*.49);
        const fall = h*(.025+rand()*.046)+length*.35;
        c.moveTo(origin,root-h*.053);
        for (let n=1; n<=serrations; n++) {
          const u = n/serrations;
          c.lineTo(origin+side*length*u,root-h*.053*(1-u)+(fall+h*(rand()-.48)*.04)*sqrt(u));
        }
        for (let n=serrations-1; n>=0; n--) {
          const u = n/serrations;
          c.lineTo(origin+side*length*u,root+fall*sqrt(u)+h*(.02+rand()*.034)*(1-u));
        }
      }
    }
    c.fill();
  }
  function promontory(side, reach, base, rise, size, color) {
    c.save();
    c.translate(side>0 ? 0 : w,0);
    c.scale(side,1);
    const length = min(w*reach,645);
    const height = x => base-5-rise*pow(1-x/length,1.42) - crags(x/47+33)*9;
    c.fillStyle = ink(color);
    c.beginPath();
    c.moveTo(0,base);
    for (let x=0; x<length; x+=2) c.lineTo(x,height(x));
    c.lineTo(length+15,base+1);
    c.lineTo(0,base+4);
    c.fill();
    for (let x=0; x<length; x+=3+rand()*size*.11) {
      fir(x,height(x)+3,5+size*(.15+rand()**2)*pow(1-x/length,.58));
    }
    for (let j=0; j<87; j++) {
      c.fillStyle = ink(color,rand()*.58);
      c.fillRect(rand()*length,base+rand()**2*rise*.53,rand()*length*.14,1+rand()*2);
    }
    c.restore();
  }
  promontory(-1,.19,639,56,43,mix(shade,pine,.42));
  promontory(1,.316-narrow*.225,711,148,73,pine);
  // Chamber pavilion. All views share the same three continuous roof profiles.
  // Local coordinates run left to right, with height above the lake positive.
  const start = w*(.37-.335*narrow), finish = w*(.909+.056*narrow);
  const span = finish-start;
  const baseY = 691-7*narrow, kx = span/860, ky = min(1.055,max(.73,kx));
  const localTop = 351;
  const drawScale = max(.7,min(2.5, W*span/w/860*1.15));
  const pavilion = makeBuffer(Math.ceil(drawScale*860),Math.ceil(drawScale*localTop));
  const g = pavilion.getContext('2d');
  g.setTransform(pavilion.width/860,0,0,-pavilion.height/localTop,0,pavilion.height);
  const brass = [194,126,66], amber = [255,167,68], opal = [255,233,182];
  const lamps = .16 + .84*max(ease((hour-15.5)/4.6),ease((8.5-hour)/3));
  const dusk = ease((hour-18)/3.8);
  const cedar = mix([157,84,44],amber,.18*lamps);
  const darkWood = mix([60,31,24],black,.64*dusk);
  const anodized = mix([143,96,60],shade,.24+.54*night);
  const reflected = mix(air,sky,.35), metal = mix([49,43,42],pine,.47);
  const gleam = mix(sun,pearl,night);
  const key = lerp(164,658,west);
  const ramp = (x,y,a,b,stops) => blend(g.createLinearGradient(x,y,a,b),stops);
  const along = (stops) => ramp(0,0,860,0,stops);
  const poles = (a,b,stops) => ramp(0,a,0,b,stops);
  function cubic(a,b,d,e,n=50) {
    return Array.from({length:n+1},(_,j) => {
      const t=j/n, u=1-t;
      return [0,1].map(i=>u*u*u*a[i]+3*u*u*t*b[i]+3*u*t*t*d[i]+t*t*t*e[i]);
    });
  }
  const curve = (a,b,d,e,f,h,k) => [...cubic(a,b,d,e,65), ...cubic(e,f,h,k,41).slice(1)];
  const tipA = [5,119], tipB = [854,274];
  const crown = curve(tipA,[200,441],[351,190],[563,190],[671,190],[773,226],tipB);
  const lip = curve(tipA,[198,269],[337,156],[559,156],[691,156],[795,222],tipB);
  const eave = curve(tipA,[211,188],[378,126],[553,118],[762,108],[815,216],tipB);
  const heightAt = (edge,x) => {
    let i=1;
    while(i<edge.length-1 && x>edge[i][0]) i++;
    const [a,b]=edge[i-1],[u,v]=edge[i];
    return lerp(b,v,clamp((x-a)/(u-a)));
  };
  const outline = (one,two) => one.concat(two.slice().reverse());
  const tier = (l,r,y,drop) => cubic([l,y],[l+65,y-drop],[r-90,y-drop*1.07],[r,y],48);
  const plinth = tier(57,807,35,29), deckTop = tier(46,818,54,35);
  const glassFoot = tier(102,755,70,24);
  const underside = deckTop.map(([x,y])=>[x,y-9]);
  const zinc = lip.map(([x,y],i)=>[x,y-7*pow(sin(PI*i/(lip.length-1)),.45)]);
  function contour(points,close=false) {
    g.beginPath();
    for (const [x,y] of points) g.lineTo(x,y);
    if (close) g.closePath();
  }
  function trace(points,color,width=.86,closed=false) {
    contour(points,closed);
    g.lineWidth=width; g.strokeStyle=color; g.stroke();
  }
  function colorIn(points,paint) {
    contour(points,true);
    g.fillStyle=paint; g.fill();
  }
  function halo(x,y,a,b,color,opacity) {
    g.save();g.translate(x,y);g.scale(a,b);
    g.fillStyle=blend(g.createRadialGradient(0,0,0,0,0,1),
      [[0,color,opacity],[.43,color,.34*opacity],[1,color,0]]);
    g.fillRect(-1,-1,2,2);
    g.restore();
  }
  const blueprint = '#ecf9ff', pencil = 'rgba(194,226,243,.7)';
  const penWidth = max(1,1.16/kx);
  function drawHall(drawing) {
    const mass = (points,paint,bold=0) => {
      if(drawing) trace(points,bold ? blueprint : pencil,penWidth*(bold ? 1.35 : .79),true);
      else colorIn(points,paint);
    };
    const rule = (p,q,paint,weight=1) => trace([p,q],drawing ? pencil : paint,drawing ? penWidth*.74 : weight);
    const shell = (left,right,paint) => {
      const part = [[left,heightAt(glassFoot,left)],[right,heightAt(glassFoot,right)],
        [right,heightAt(eave,right)],...eave.filter(([x])=>x>left && x<right).reverse(),[left,heightAt(eave,left)]];
      mass(part,paint);
    };
    // Shadow line, cantilevered stage and the curved flight of landing steps.
    mass(outline(underside,plinth),poles(8,42,[[0,black],[1,metal]]),1);
    const terrace = [...deckTop,[748,78],[135,81]];
    mass(terrace,poles(26,79,[[0,mix(rock,brass,.36)],[1,darkWood]]));
    mass(outline(deckTop,underside),along([[0,metal],[.42,anodized],[1,pine]]),1);
    for(let i=0;i<3;i++) {
      const y=38-i*7;
      const step = [[62-i*8,y+10],[272+i*6,y],[253+i*6,y-4],[42-i*8,y+4]];
      mass(step,ink(mix(rock,opal,.22)));
      mass([step[2],step[3],[42-i*8,y-2],[253+i*6,y-10]],ink(metal));
    }
    if(!drawing) {
      trace(deckTop,ink(gleam,.64),1.5);
      trace(underside,ink(amber,.24+.66*lamps),1.8);
      halo(450,27,240,14,amber,.37*lamps);
    }
    const glassShape = [...glassFoot,[755,heightAt(eave,755)+3],
      ...eave.filter(([x])=>x>102 && x<755).reverse().map(([x,y])=>[x,y+3]),[102,heightAt(eave,102)+3]];
    mass(glassShape,poles(48,175,[[0,metal],[.26,mix(shade,cedar,lamps)],
      [.7,mix(darkWood,brass,.42*lamps)],[1,black]]),1);
    g.save();contour(glassShape,true);g.clip();
    if(!drawing) {
      // Acoustic lining and the warm pools of the house lights.
      for(let j=0;j<102;j++) {
        const x=106+j*6.4;
        rule([x,62],[x,180],ink(j%3?black:amber,.24),1+noise(j*.8));
      }
      for(const x of [185,313,416,521,680]) {
        halo(x,97,76,89,amber,.31+.58*lamps);
        halo(x,76,57,14,opal,.28*lamps);
      }
      trace(tier(150,675,82,14),ink(amber,lamps),3);
    }
    const stage = tier(230,559,78,14);
    mass(outline(stage,stage.map(([x,y])=>[x,y-8])),ink(metal));
    if(!drawing) trace(stage,ink(opal,.78),1.5);
    // Raised lid, tail, legs, music stand and bench of the grand piano.
    const ebony = ink(mix(black,darkWood,.19));
    mass([[329,96],[435,96],[434,88],[393,82],[354,82],[329,87]],ebony);
    mass([[343,97],[425,124],[431,123],[355,97]],ebony,1);
    for(const x of [337,387,423]) rule([x,88],[x-1,68],ebony,3.7);
    rule([410,96],[399,115],ebony,1.9);
    rule([344,97],[338,106],ebony,2.2);
    rule([303,82],[325,82],ebony,4);
    rule([306,82],[306,69],ebony,3);
    rule([322,82],[322,69],ebony,3);
    if(!drawing) {
      rule([329,91],[347,91],ink(opal),1.6);
      rule([350,100],[425,125],ink(opal,.65),.88);
      for(let j=0;j<12;j++){
        const x=463+j*14, y=59+8*(j/12)**2;
        rule([x,y],[x+3,y+17],ebony,2.8);
        rule([x,y+8],[x-9,y+8],ebony,2.8);
      }
      for(const x of [276,320,448,492,536,580]) {
        const y=110+9*cos(x/39);
        rule([x,y],[x,162],ink(metal,.77),.9);
        halo(x,y,18,18,amber,lamps);
        rule([x,y-1],[x,y+4],ink(opal),3.4);
      }
      // A transparent, oblique reflection of the alpine ridge on the bowed glazing.
      colorIn(glassShape,poles(51,155,[[0,deep,.54],[.37,rock,.08],[.78,air,.28*(1-night)],[1,sky,.48]]));
      const reflectedHills = [[102,43]];
      for(let x=101;x<765;x+=3) reflectedHills.push([x,84+17*sin(x/54)+16*crags(x/45)]);
      reflectedHills.push([768,43]);
      colorIn(reflectedHills,ink(pine,.21));
      colorIn([[175,40],[218,40],[347,166],[250,166]],ink(pearl,.085));
      colorIn([[467,40],[539,40],[661,162],[605,162]],ink(pearl,.076));
      halo(key,131,58,107,sun,.49*(1-night));
    }
    g.restore();
    // Fluted timber ends graduate into the glass around the stage.
    shell(102,216,ink(darkWood));shell(649,755,ink(darkWood));
    for (const [l,r] of [[102,236],[627,755]]) {
      for(let x=l;x<r;x+=drawing?14:5) {
        const v=(x-l)/(r-l), z=l===102?1-v:v;
        const y=heightAt(glassFoot,x), t=heightAt(eave,x)+2;
        rule([x,y],[x,t],ink(mix(darkWood,cedar,.36+.62*z)),1+3.6*z);
        if(!drawing)rule([x-1,y],[x-1,t],ink(mix(amber,gleam,.3),.15+.64*z),1.1);
      }
    }
    for(let j=0;j<=10;j++) {
      const x=221+j*42.3, y=heightAt(glassFoot,x), t=heightAt(eave,x);
      rule([x,y],[x,t+2],ink(metal),3.1);
      if(!drawing) rule([x+.9,y],[x+.9,t],ink(gleam,.67),.81);
    }
    if(!drawing) trace(glassFoot,ink(metal),3);
    // Bent glued-laminated timber supports branch into the soffit.
    for(const [x,reach] of [[119,62],[246,48],[613,47],[728,65]]) {
      for(const d of [-1,1]) {
        const tx=x+reach*d, t=heightAt(eave,tx)+6, y=heightAt(deckTop,x)+6;
        const curved=cubic([x,y],[x,88],[x+14*d,t-18],[tx,t],19);
        const edge=curved.map(([a,h],i)=>[a-d*(6+i*.44),h+2]);
        mass(outline(curved,edge),poles(y,t,[[0,darkWood],[.65,cedar],[1,darkWood]]));
        if(!drawing) trace(curved,ink(amber,.61),1.45);
      }
    }
    // A folded bronze shell, stepping seams and a fan of illuminated oak ribs.
    const soffit = outline(lip,eave);
    mass(soffit,along([[0,darkWood],[.26,cedar],[.41,darkWood],[.68,cedar],[.85,darkWood],[1,brass]]),1);
    g.save();contour(soffit,true);g.clip();
    for(let j=0;j<=100;j+=drawing?4:1) {
      const t=j/100, x=5+849*t;
      const x1=x+52*sin((t-.56)*PI);
      const x2=clamp((x-35*sin((t-.56)*PI))/860)*860;
      const y1=heightAt(lip,x)+8, y2=heightAt(eave,x)-14;
      rule([x1,y1],[x2,y2],ink(darkWood,.83),3.7);
      if(!drawing)rule([x1+2,y1],[x2+2,y2],ink(opal,.47),1.04);
    }
    if(!drawing){
      for(const x of [120,209,295,385,473,566,652,734]) {
        const y=heightAt(eave,x)+5;
        halo(x,y,58,32,amber,.22+.58*lamps);
        rule([x-4,y],[x+4,y],ink(opal),2);
      }
    }
    g.restore();
    const fold=outline(crown,lip);
    mass(fold,along([[0,metal],[.109,anodized],[.22,mix(gleam,brass,.56)],
      [.36,anodized],[.54,metal],[.71,anodized],[.89,mix(gleam,brass,.63)],[1,metal]]),1);
    g.save();contour(fold,true);g.clip();
    if(!drawing){
      colorIn(fold,poles(120,273,[[0,black,.54],[.45,pine,.2],[1,sky,.67]]));
      halo(key,223,173,87,sun,.72*(1-night));
      halo(193,273,110,46,reflected,.76);
    }
    for(let j=0;j<64;j+=drawing?3:1) {
      const x=12+j*13.25;
      const a=x-55*cos(PI*x/860);
      const from=[a,heightAt(crown,a)+18], to=[x,heightAt(lip,x)-11];
      rule(from,to,ink(metal,.57),1.8);
      if(!drawing) {
        rule([a+1.2,from[1]],[x+1.2,to[1]],ink(gleam,.58),1.09);
        rule([a+4,from[1]],[x+4,to[1]],ink(gleam,.08+.08*sin(j*2)),6);
      }
    }
    g.restore();
    mass(outline(lip,zinc),along([[0,metal],[.26,black],[.65,metal],[1,darkWood]]),1);
    if(!drawing) {
      trace(lip,ink(mix(gleam,opal,.6),.68),1.4);
      trace(crown,ink(gleam,.87),1.94);
      trace(zinc,ink(amber,.31+.67*lamps),1.95);
      trace(eave,ink(metal),2.25);
    } else {
      g.setLineDash([9,6]);
      for(const x of [119,246,430,613,728]) rule([x,2],[x,heightAt(crown,x)+31],pencil);
      for(const y of [27,119,274])rule([6,y],[848,y],pencil);
      g.setLineDash([]);
      for(const [x,y] of [[119,281],[246,322],[430,293],[613,256],[728,280]]) {
        rule([x,heightAt(crown,x)+3],[x,y],pencil);
        g.beginPath();g.arc(x,y,6.7,0,PI*2);
        g.lineWidth=penWidth;g.strokeStyle=blueprint;g.stroke();
        rule([x-11,y],[x+11,y],pencil);
      }
      for(const y of [31,119,274])rule([33,y-6],[45,y+6],pencil);
      rule([39,16],[39,294],pencil);
      rule([68,15],[795,15],pencil);
      for (const x of [119,246,430,613,728])rule([x-6,9],[x+6,21],pencil);
    }
  }
  // Keep the landscape identical in both layers. Only lighting needs a repaint.
  const original = c;
  if (plan) {
    const sheet = plan.getContext('2d');
    sheet.save();
    sheet.setTransform(1,0,0,1,0,0);
    sheet.drawImage(canvas,0,0);
    sheet.setTransform(H/1000,0,0,H/1000,0,0);
    finishPass(sheet,0);
    g.clearRect(-1,-1,862,localTop+2);
  }
  finishPass(original,clamp(exposure/100));
  function finishPass(destination,reveal) {
  c = destination;
  const cut = start+span*reveal;
  // The drawing and the materials meet at a single, exact section plane.
  // Keep the indigo wash local to the building so the sky never disappears.
  if(reveal<1) {
    g.save();g.beginPath();g.rect(860*reveal,0,860,localTop);g.clip();
    halo(430,168,430,166,[7,31,49],.83);
    const underprint = [...crown,[785,135],[762,71],[818,54],[807,35],...plinth.slice().reverse(),[46,54],[104,72],[104,135]];
    colorIn(underprint,ink([16,48,68],.84));
    drawHall(true);
    g.restore();
  }
  if(reveal>0) {
    g.save();g.beginPath();g.rect(0,0,860*reveal,localTop);g.clip();
    drawHall(false);
    g.restore();
  }
  const hallH = localTop*ky;
  glow(start+.5*span,baseY,span*.6,30,black,.47);
  // The reflected facade breaks up into progressively wider, darker ripples.
  seed=7546;
  c.save();
  const reflectH=hallH*.79;
  const pw=pavilion.width, ph=pavilion.height;
  for(let dy=0;dy<reflectH;) {
    const t=dy/reflectH, dh=(1.8+rand()*2.1)*(1+t*.8);
    const dx=(rand()-.5)*(3+t*span*.072);
    const row=max(0,min(ph-2,ph*(1-t+.044*t*(rand()-.5))-2));
    c.globalAlpha=(.72-.6*t)*(.51+.49*rand());
    c.drawImage(pavilion,0,row,pw,2,start+dx,baseY+dy,span,dh+.4);
    dy+=dh;
  }
  c.restore();
  if(reveal>0) {
    c.save();c.beginPath();c.rect(start,baseY,span*reveal,300);c.clip();
    for(let j=0;j<98;j++){
      const x=start+span*(.16+.68*rand());
      const t=rand()**1.5;
      c.fillStyle=ink(amber,lamps*(1-t)*rand()*.57);
      c.fillRect(x,baseY+8+t*146*ky,span*(.002+.031*rand()),.55+rand()*1.23);
    }
    c.restore();
  }
  c.drawImage(pavilion,start,baseY-hallH,span,hallH);
  if(reveal>0 && reveal<1) {
    c.fillStyle=wash(baseY-hallH,baseY+56,[[0,opal,0],[.13,opal,.83],[.83,opal,.93],[1,opal,0]]);
    c.fillRect(cut-.84,baseY-hallH,1.68,hallH+56);
  }
  seed=978;
  promontory(-1,.16-narrow*.09,829,102,135,mix(pine,black,.49));
  c.fillStyle = ink(mix(pine,black,.7));
  fir(w*(.967+.027*narrow),821,280-narrow*128);
  fir(w*.994,816,378-narrow*139);
  fir(w*(.934+.03*narrow),825,165-narrow*72);
  // Negative space for the title and the timeline, including on tall screens.
  c.fillStyle = blend(c.createLinearGradient(0,0,w*.59,narrow*348),[
    [0,black,.65],[.45,black,.37],[1,black,0]
  ]);
  c.fillRect(0,0,w,1000);
  c.fillStyle = wash(0,1000,[[0,black,.19+.4*narrow],[.26,black,.04+.35*narrow],
    [.4,black,0],[.72,black,0],[.9,black,.43],[1,black,.75]]);
  c.fillRect(0,0,w,1000);
  // A minute, repeatable grain prevents banding in clear sky and mist.
  const grain = makeBuffer(127,127), grainCtx = grain.getContext('2d');
  const pixels = grainCtx.createImageData(127,127);
  seed = 841;
  for (let p=0; p<pixels.data.length; p+=4) {
    const value = rand()>.5 ? 255 : 0;
    pixels.data[p] = pixels.data[p+1] = pixels.data[p+2] = value;
    pixels.data[p+3] = rand()*11;
  }
  grainCtx.putImageData(pixels,0,0);
  c.setTransform(1,0,0,1,0,0);
  c.fillStyle = c.createPattern(grain,'repeat');
  c.fillRect(0,0,W,H);
  c.restore();
  }
};

// Optional off-main-thread rendering. The page itself also uses paintLumen for PNG export.
if (typeof document === 'undefined' && typeof self !== 'undefined') {
  self.onmessage = ({data:{width,height,minutes}}) => {
    const built = new OffscreenCanvas(width,height);
    const drawing = new OffscreenCanvas(width,height);
    self.paintLumen(built,minutes,100,drawing);
    const frames = [built.transferToImageBitmap(),drawing.transferToImageBitmap()];
    self.postMessage(frames,frames);
  };
}
