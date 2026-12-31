import { useEffect, useRef } from "react";

// Simplified coastline silhouettes in longitude/latitude, for the hero's
// decorative halftone globe. Project once into a bitmap on mount.
const land = [
  "-17,15 -16,23 -9,28 -6,35 2,36 10,37 11,33 19,30 23,32 34,31 35,24 43,12 51,12 49,5 42,-2 40,-10 36,-18 35,-24 28,-33 18,-35 12,-26 12,-17 14,-13 12,-6 9,1 10,5 3,6 -4,5 -10,6",
  "43,-13 50,-12 49,-20 45,-26 43,-23",
  "-10,36 -9,43 -2,44 -5,48 3,51 8,54 18,54 24,58 29,60 22,64 13,59 7,58 4,63 18,69 29,71 40,69 45,66 53,68 64,68 72,73 85,73 99,77 109,74 116,73 132,71 150,73 180,68 179,63 158,61 162,56 156,51 154,59 142,55 134,44 126,40 127,34 121,40 117,37 122,30 114,22 108,20 108,12 106,9 100,14 102,3 99,7 96,17 91,22 86,20 80,12 77,8 73,15 68,24 61,25 56,27 52,27 45,31 40,38 32,37 26,40 31,42 41,41 37,46 30,45 25,42 23,37 18,40 13,44 17,39 15,38 9,44 4,43 -2,37",
  "35,32 43,33 50,26 55,25 59,22 55,17 44,12 41,17",
  "-7,50 -4,54 -6,58 -3,59 -2,55 1,52 0,51", "-11,52 -8,55 -6,54 -6,52",
  "-25,64 -19,67 -14,66 -15,64","-72,78 -57,82 -29,84 -13,79 -24,70 -45,60 -53,63 -56,72",
  "-168,66 -155,71 -139,69 -124,70 -106,73 -90,70 -80,72 -64,66 -61,55 -52,48 -65,46 -70,43 -73,41 -80,33 -81,25 -85,30 -96,28 -96,21 -90,18 -86,21 -83,14 -77,8 -80,8 -92,15 -102,17 -111,23 -118,33 -125,49 -131,54 -142,60 -158,57",
  "-81,9 -73,13 -60,9 -51,4 -48,-1 -37,-5 -34,-8 -39,-17 -42,-23 -50,-28 -54,-35 -61,-40 -65,-49 -68,-55 -74,-49 -73,-34 -71,-19 -78,-10 -81,-5",
  "113,-22 125,-14 135,-15 143,-11 154,-28 146,-39 134,-32 115,-35",
  "96,5 104,1 107,-6 103,-4","109,1 118,6 116,-4 110,-4","130,31 141,40 144,45 139,35"
];

function draw(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const mask = document.createElement("canvas");
  mask.width = 1440; mask.height = 720;
  const ink = mask.getContext("2d")!;
  for (const shape of land) {
    ink.beginPath();
    for (const point of shape.split(" ")) {
      const [lng, lat] = point.split(",").map(Number);
      ink.lineTo((lng+180)*4,(90-lat)*4);
    }
    ink.fill();
  }
  const pixels = ink.getImageData(0,0,1440,720).data;
  const low = navigator.hardwareConcurrency <= 4 || matchMedia("(max-width:700px)").matches;
  const size = low ? 740 : 1300;
  canvas.width = canvas.height = size;
  const rad = Math.PI/180;
  ctx.translate(size/2,size/2);
  ctx.scale(size/1000,size/1000);
  ctx.rotate(-.22);
  const ocean = ctx.createRadialGradient(-168,-210,15,0,0,490);
  ["#074397","#03255d","#021337","#010921","#003987","#36bdff"].forEach((color,i) =>
    ocean.addColorStop([0,.37,.69,.9,.98,1][i],color));
  ctx.fillStyle = ocean;
  ctx.beginPath(); ctx.arc(0,0,490,0,2*Math.PI);ctx.fill();ctx.clip();
  const tilt = 14*rad;
  function project(lng: number, lat: number) {
    const p=lat*rad, a=(lng-17)*rad;
    const x=Math.cos(p)*Math.sin(a), z=Math.cos(p)*Math.cos(a), y=Math.sin(p);
    return [x*490, (z*Math.sin(tilt)-y*Math.cos(tilt))*490, z*Math.cos(tilt)+y*Math.sin(tilt)];
  }
  ctx.lineWidth=1;
  ctx.strokeStyle="rgba(66,153,255,.32)";
  for(let i=-180;i<180;i+=15) {
    ctx.beginPath();
    for(let j=-180;j<=180;j++) {
      const [x,y,z]=project(j,i);
      if(Math.abs(i)<=90 && z>0) ctx.lineTo(x,y); else ctx.moveTo(x,y);
    }
    ctx.stroke();ctx.beginPath();
    for(let j=-90;j<=90;j++) {
      const [x,y,z]=project(i,j);
      if(z>0) ctx.lineTo(x,y); else ctx.moveTo(x,y);
    }
    ctx.stroke();
  }
  const spacing = low ? 1.36 : .94;
  for(let lat=-88;lat<88;lat+=spacing) {
    const step=spacing/Math.cos(lat*rad);
    for(let lng=-180;lng<180;lng+=step) {
      const [x,y,z] = project(lng,lat);
      if(z<0) continue;
      const index = Math.floor((90-lat)*4)*1440+Math.floor((lng+180)*4);
      const solid = pixels[index*4+3]>120;
      const grain = .5+.5*Math.sin(lng*28.1+lat*78.4);
      ctx.globalAlpha=solid ? .58+.36*grain : .17+.18*grain;
      ctx.fillStyle=solid ? y<-50 ? "#87dfff" : "#36a2ff" : "#2686f2";
      ctx.beginPath();ctx.arc(x,y,spacing*(solid ? 1.7+1.35*z : 1.32),0,Math.PI*2);ctx.fill();
    }
  }
  ctx.globalAlpha=1;
  const shadow=ctx.createLinearGradient(20,-290,90,415);
  shadow.addColorStop(0,"#087bff00");shadow.addColorStop(1,"#000313df");
  ctx.fillStyle=shadow;ctx.fillRect(-500,-500,1000,1000);
}

const connections = [
  "M195 190 Q469 -18 661 337","M346 330 Q509 125 720 246",
  "M195 190 Q211 389 404 433","M404 433 Q492 134 661 337",
  "M346 330 Q425 297 492 505","M492 505 Q615 445 661 337",
];
export default function Globe() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas=ref.current!;
    if (!canvas.dataset.painted) {draw(canvas);canvas.dataset.painted="1"}
  }, []);
  return <div className="planet-stage" aria-hidden="true">
    <div className="planet-space"/>
    <div className="planet">
      <canvas ref={ref}/>
      <svg viewBox="0 0 900 900">
        <defs>
          <linearGradient id="trail" x2="0" y2="1"><stop stopColor="#c1efff"/><stop offset="1" stopColor="#0388ff"/></linearGradient>
          <radialGradient id="beacon"><stop stopColor="white"/><stop offset=".16" stopColor="#90f6ff"/><stop offset=".42" stopColor="#0084ff" stopOpacity=".84"/><stop offset="1" stopColor="#035aff" stopOpacity="0"/></radialGradient>
        </defs>
        <g fill="none" stroke="url(#trail)">
          {connections.map((d,i) => <g key={d}>
            <path d={d} opacity=".49" strokeWidth="1.8"/>
            <path className="signal" d={d} pathLength="100" strokeDasharray="11 89" strokeWidth="3.5" style={{animationDelay:-i*.73+"s"}}/>
          </g>)}
        </g>
        {[[195,190],[661,337],[346,330],[720,246],[404,433],[492,505]].map(([x,y],i)=>
          <g key={x} transform={'translate('+x+' '+y+')'}>
            <circle r="42" fill="url(#beacon)"/><circle className="beacon" r="13" stroke="white" fill="none" style={{animationDelay:-i*.85+"s"}}/><circle r="5" fill="white"/>
          </g>)}
      </svg>
      <div className="planet-light"/>
    </div>
    <div className="orbit"><i/></div><div className="orbit second"><i/></div>
    <div className="planet-flare"/>
  </div>;
}
