// A stack of nine printing dies. Local +Z faces the viewer.
export function createType(T) {
  const group = new T.Group();
  group.name = 'ProAI · Letterpress';
  const layers = [];

  // The inset keeps the stem, counter and diagonal heel optically parallel.
  function letter(d, depth, bevel, segments = 3) {
    const s = new T.Shape(), counter = new T.Path();
    s.moveTo(-1.616+d,-1.925+1.65*d);
    s.lineTo(-1.616+d,1.82-d);
    s.quadraticCurveTo(-1.616+d,2.018-d,-1.418+d,2.018-d);
    s.lineTo(.111,2.018-d);
    s.bezierCurveTo(1.08-.52*d,2.018-d,1.616-d,1.51-.45*d,1.616-d,.64);
    s.bezierCurveTo(1.616-d,-.216+.45*d,1.041-.52*d,-.743+d,.111,-.743+d);
    s.lineTo(-.498-d,-.743+d);
    s.quadraticCurveTo(-.611-d,-.743+d,-.611-d,-.856+d);
    s.lineTo(-.611-d,-1.408+.54*d);
    s.quadraticCurveTo(-.611-d,-1.538+.54*d,-.727-d,-1.6+.54*d);
    s.lineTo(-1.468+d,-1.998+1.65*d);
    s.bezierCurveTo(-1.544+d,-2.039+1.65*d,-1.616+d,-2.007+1.65*d,-1.616+d,-1.925+1.65*d);
    s.closePath();
    counter.moveTo(-.611-d,.072-d);
    counter.quadraticCurveTo(-.611-d,-.017-d,-.522-d,-.017-d);
    counter.lineTo(.055,-.017-d);
    counter.bezierCurveTo(.487+.5*d,-.017-d,.718+d,.22-.55*d,.718+d,.64);
    counter.bezierCurveTo(.718+d,1.053+.55*d,.483+.5*d,1.303+d,.055,1.303+d);
    counter.lineTo(-.522-d,1.303+d);
    counter.quadraticCurveTo(-.611-d,1.303+d,-.611-d,1.214+d);
    counter.closePath();
    s.holes.push(counter);
    const mesh = new T.ExtrudeGeometry(s, {
      depth, steps:1, curveSegments:22, bevelEnabled:true,
      bevelThickness:bevel, bevelSize:bevel, bevelSegments:segments
    });
    mesh.translate(0,0,-depth/2);
    return mesh;
  }

  // Fine linear brushing, shared by every edge. No bitmap or network dependency.
  const pixels = new Uint8Array(128*256*4);
  let seed = 803;
  const random = () => (seed = (Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
  for (let j=0; j<256; j++) {
    const line = 173+random()*65;
    for (let i=0; i<128; i++) {
      const k = 4*(128*j+i);
      pixels[k] = pixels[k+1] = pixels[k+2] = line+random()*16;
      pixels[k+3] = 255;
    }
  }
  const brush = new T.DataTexture(pixels,128,256);
  brush.wrapS = brush.wrapT = T.RepeatWrapping;
  brush.repeat.set(.88,2.7);
  brush.magFilter = T.LinearFilter;
  brush.minFilter = T.LinearMipmapLinearFilter;
  brush.generateMipmaps = true;
  brush.needsUpdate = true;
  const metal = (color,roughness,metalness) => new T.MeshStandardMaterial({
    color, roughness, metalness, roughnessMap:brush, bumpMap:brush, bumpScale:.004,
    envMapIntensity:.9
  });
  const copper = metal(0xd07b49,.47,.74), amber = metal(0xecaf74,.43,.74);
  const umber = metal(0x623727,.52,.68), patina = metal(0x104e52,.47,.45);
  const oxide = metal(0x153236,.54,.37);
  const lacquer = new T.MeshPhysicalMaterial({
    color:0xffffff, vertexColors:true, metalness:.26, roughness:.335,
    clearcoat:.42, clearcoatRoughness:.31, envMapIntensity:.79
  });
  // A masked studio strip reflected in the enamel. Its strength is bounded even
  // where it crosses the rounded lip. The copper and the ink remain distinct.
  const strip={value:0};
  lacquer.onBeforeCompile=shader=>{
    shader.uniforms.pressStrip=strip;
    shader.vertexShader='varying vec3 dieXYZ;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n dieXYZ=position;');
    shader.fragmentShader='varying vec3 dieXYZ; uniform float pressStrip;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      float reflection=dieXYZ.x+.58*dieXYZ.y+pressStrip+.1*sin(dieXYZ.y*2.);
      float broad=exp(-pow(abs(reflection)*1.88,2.));
      float fine=exp(-pow(abs(reflection-.46)*11.,2.));
      float laser=.5+.5*sin(280.*dieXYZ.y-20.*dieXYZ.x);
      outgoingLight=outgoingLight*(.96+.038*laser)+vec3(.042,.091,.069)*(broad+.38*fine);
      outgoingLight=min(outgoingLight,vec3(.26,.39,.31));
      #include <opaque_fragment>`);
  };
  function cast(parent,geometry,material,z) {
    const part = new T.Mesh(geometry,material);
    part.position.z = z;
    part.castShadow = part.receiveShadow = true;
    parent.add(part);
    return part;
  }

  const die = letter(0,.063,.016);
  const finishes = [
    [umber,copper],[copper,amber],[oxide,patina],[umber,copper],
    [copper,amber],[oxide,patina],[umber,copper],[copper,amber],[amber,copper]
  ];
  for (const finish of finishes) {
    const layer = new T.Group();
    cast(layer,die,finish,0);
    layers.push(layer);
    group.add(layer);
  }
  const front = layers[layers.length-1];
  // A polished bezel, a recessed dark keyline and a domed enamel insert.
  cast(front,letter(.055,.008,.006),oxide,.056);
  const face = letter(.086,.019,.015,5);
  const pos = face.attributes.position, colors = new Float32Array(pos.count*3);
  const light = new T.Color(0x187975), dark = new T.Color(0x021c20), tone = new T.Color();
  for(let i=0; i<pos.count; i++) {
    const u=pos.getX(i),v=pos.getY(i);
    const t=.47+.12*v-.1*u;
    tone.copy(dark).lerp(light,Math.min(1,Math.max(0,t))).toArray(colors,3*i);
  }
  face.setAttribute('color',new T.BufferAttribute(colors,3));
  cast(front,face,[lacquer,patina],.087);
  // Three inlaid strokes echo the cut of the heel.
  for(let n=0;n<3;n++) {
    const stroke = cast(front,new T.BoxGeometry(.38-.085*n,.015,.006),amber,.113);
    stroke.position.x = -1.247-.038*n;
    stroke.position.y = -1.577+.046*n;
    stroke.rotation.z = Math.atan(.537);
  }

  function pose(p=1,x=0,y=0,focus=0) {
    const t=Math.max(0,Math.min(1,p));
    strip.value=1.33*Math.cos(t*Math.PI*1.4)+.72*x-.31*y;
    const spread = t<.46 ? .68+.32*Math.sin(t/.46*Math.PI*.5)
                         : .62+.38*(.5+.5*Math.cos((t-.46)/.54*Math.PI))+.09*focus;
    const pitch=.117+.159*spread;
    for(let i=0;i<layers.length;i++) {
      const a=(i-4)/4, arc=1-a*a;
      const layer=layers[i];
      layer.position.set(
        a*(.028+spread*(.05+.075*x)) + arc*spread*.052,
        a*(.023+spread*(.29-.083*y)) - arc*spread*.094,
        (i-4)*pitch-.032
      );
      layer.rotation.z = a*spread*(.131+.024*x-.015*y);
    }
  }
  pose(1);
  return {group,pose};
}

