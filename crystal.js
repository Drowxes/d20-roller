// Small software renderer. All points are in die space until projection.
const Crystal = (() => {
  const { sin, cos, PI, sqrt } = Math;
  const dot = (a,b) => a.reduce((n,x,i) => n+x*b[i],0);
  const sub = (a,b) => a.map((x,i) => x-b[i]);
  const unit = a => a.map(x => x/Math.hypot(...a));
  const cross = ([x,y,z],[u,v,w]) => [y*w-z*v,z*u-x*w,x*v-y*u];
  const center = points => [0,1,2].map(i => points.reduce((s,p) => s+p[i],0)/points.length);
  const models = new Map();

  function vertices(n) {
    const points = [];
    const phi = (1+sqrt(5))/2;
    const signs = [-1,1];
    if (n===100) {
      // A spherical convex hull of 52 points gives 100 triangular faces.
      return Array.from({length:52}, (_,i) => {
        const y = 1-2*(i+.5)/52, r = sqrt(1-y*y);
        return [r*cos(2*PI*i/phi),y,r*sin(2*PI*i/phi)];
      });
    }
    if (n===10) {
      const h = (1-cos(PI/5))/(1+cos(PI/5));
      for (let i=0;i<10;i++) points.push([cos(i*PI/5),sin(i*PI/5),i%2?h:-h]);
      return [...points,[0,0,1],[0,0,-1]];
    }
    for (const x of signs) {
      if (n===8) points.push([x,0,0],[0,x,0],[0,0,x]);
      for (const y of signs) {
        if (n===4) points.push([x,y,x*y]);
        if (n===6 || n===12) for (const z of signs) points.push([x,y,z]);
        if (n===12 || n===20) {
          const a = n===12 ? x/phi : x, b = y*phi;
          points.push([0,a,b],[a,b,0],[b,0,a]);
        }
      }
    }
    return points.map(unit);
  }

  function model(n) {
    if (models.has(n)) return models.get(n);
    const points = vertices(n), faces = [];
    // Find supporting planes, then order each coplanar polygon around its normal.
    points.forEach((a,i) => {
      for (let j=i+1;j<points.length;j++) {
        for (let k=j+1;k<points.length;k++) {
          let normal = unit(cross(sub(points[j],a),sub(points[k],a)));
          if (dot(normal,a)<0) normal = normal.map(x => -x);
          const plane = dot(normal,a);
          if (points.some(p => dot(normal,p)>plane+1e-6)) continue;
          const ids = points.map((p,id)=>id).filter(id=>Math.abs(dot(normal,points[id])-plane)<1e-6);
          if (ids[0]!==i || ids[1]!==j || ids[2]!==k) continue;
          const axis = unit(sub(points[j],a)), up = cross(normal,axis);
          const angle = id => Math.atan2(dot(points[id],up),dot(points[id],axis));
          faces.push(ids.sort((a,b)=>angle(a)-angle(b)));
        }
      }
    });
    const face = faces[0].map(i=>points[i]);
    const z = unit(cross(sub(face[1],face[0]),sub(face[2],face[0])));
    const x = unit(sub(face[1],face[0])), y = cross(z,x);
    const aligned = points.map(p => [dot(x,p),dot(y,p),dot(z,p)]);
    const mesh = {points:aligned,faces};
    models.set(n,mesh);
    return mesh;
  }

  const themes = {
    Rogue: [275, '#f6bdff', 'M-10 10 L8 -11 11 -10 8 -3 -4 7Z M-10 1 L-1 10 M-6 6 L-11 11'],
    Druid: [88, '#edff91', 'M-8 8 Q-16 -6 10 -12 Q13 11 -8 8 L-12 13 M-8 8 L5 -6 M-3 3 V-4'],
    Bard: [326, '#ffdaee', 'M-5 6 V-8 L9 -12 V3 M-5 -4 L9 -8 M-5 6 a4 3 0 1 0 0 .1 M9 3 a4 3 0 1 0 0 .1'],
    Frost: [186, '#e1ffff', 'M0 -13 V13 M-11 -6 L11 6 M-11 6 L11 -6 M-4 -10 L0 -6 4 -10 M-4 10 L0 6 4 10'],
    Warrior: [357, '#ffca86', 'M0 -14 L3 -9 V4 H9 V7 H2 V12 H-2 V7 H-9 V4 H-3 V-9Z'],
    Archer: [157, '#c4ff9d', 'M-11 11 L11 -11 M4 -11 H11 V-4 M-10 -7 Q8 -9 8 10 L-10 -7 M-9 6 L-9 10 H-5'],
    Mage: [218, '#9cffff', 'M0 -13 L3 -4 11 0 3 3 0 13 -3 3 -11 0 -3 -4Z M-9 -10 V-4 M-12 -7 H-6'],
    Cleric: [38, '#fffac5', 'M0 -13 L4 -6 0 9 -4 -6Z M-10 -3 L-6 1 0 3 6 1 10 -3 M0 5 V13 M-4 10 H4']
  };
  function paint(canvas,n,skin,number,t=1,index=0,variation=0) {
    const ctx = canvas.getContext('2d');
    const {points,faces} = model(n);
    const [hue,trim,crest] = themes[skin];
    const dir = index ? -1 : 1;
    const remaining = (1-t)**1.65;
    // Successively shorter parabolic hops with a small settling rock.
    const hop = (start,end) => {
      const u = (t-start)/(end-start);
      return u>0 && u<1 ? 4*u*(1-u) : 0;
    };
    const lift = 30*hop(0,.55)+11*hop(.55,.84)+3*hop(.84,1);
    const pitch = (n===6 ? -.38 : n===4 ? .23 : .035) + (10+variation)*remaining + lift*.013;
    const yaw = (n===6 ? .52 : n===8 ? .16 : 0) + dir*(7+variation)*remaining;
    const spin = dir*(remaining*4 + .14*Math.sin(t*6*PI)*(1-t));
    const rotate = ([a,b,c]) => {
      const y = b*cos(pitch)-c*sin(pitch), z = b*sin(pitch)+c*cos(pitch);
      const x = a*cos(yaw)+z*sin(yaw);
      return [x*cos(spin)-y*sin(spin),x*sin(spin)+y*cos(spin),z*cos(yaw)-a*sin(yaw)];
    };
    const pts = points.map(rotate);
    const project = ([x,y,z]) => [x*106/(1-z*.16),y*106/(1-z*.16)];
    ctx.globalAlpha=1;
    ctx.setTransform(2,0,0,2,300,300);
    ctx.clearRect(-150,-150,300,300);
    ctx.save();
    ctx.translate(0,117);
    ctx.scale(1,.12);
    const shadow = ctx.createRadialGradient(0,0,0,0,0,99-lift);
    shadow.addColorStop(0,'#04021dcc'); shadow.addColorStop(1,'#05042000');
    ctx.fillStyle=shadow; ctx.fillRect(-100,-100,200,200);
    ctx.restore();
    ctx.strokeStyle=trim;
    ctx.globalAlpha=.75;
    for (const r of [131,137]) {
      ctx.setLineDash(r===131 ? [] : [1,6]);
      ctx.beginPath(); ctx.arc(0,0,r,0,2*PI); ctx.stroke();
    }
    ctx.setLineDash([]); ctx.globalAlpha=1;
    ctx.translate(-dir*remaining*38,-lift+remaining*10);
    ctx.scale(1-.18*remaining,1-.18*remaining);
    ctx.lineJoin='round';
    faces.forEach((ids,i) => {
      const polygon = ids.map(id=>pts[id]);
      const [a,b,c] = polygon;
      const normal = unit(cross(sub(b,a),sub(c,a)));
      if (dot(normal,sub([0,0,6.25],a))<=0) return;
      const path = new Path2D();
      polygon.forEach((p,j)=>path[j?'lineTo':'moveTo'](...project(p)));
      path.closePath();
      const [x,y] = project(center(polygon));
      const light = dot(normal,[-.5,-.7,.5]);
      const l = 32+light*23;
      const grad = ctx.createLinearGradient(x-35,y-53,x+25,y+55);
      grad.addColorStop(0,'hsl('+(hue-19)+' 98% '+(l+21)+'%)');
      grad.addColorStop(.48,'hsl('+hue+' 84% '+l+'%)');
      grad.addColorStop(1,'hsl('+(hue+15)+' 86% '+(l*.55)+'%)');
      ctx.fillStyle=grad; ctx.fill(path);
      ctx.strokeStyle=trim; ctx.lineWidth=n === 100 ? 1.15 : 1.9; ctx.stroke(path);
      ctx.save();
      ctx.clip(path);
      ctx.translate(x,y);
      ctx.scale(.88,.88); ctx.translate(-x,-y);
      ctx.strokeStyle='#ffffff66'; ctx.lineWidth=1; ctx.stroke(path);
      ctx.restore();
      if ((i || t<.71) && n!==100 && number!=='?') {
        ctx.save();
        ctx.clip(path);
        ctx.translate(x,y);
        const edge = sub(project(b),project(a));
        ctx.rotate(Math.atan2(edge[1],edge[0]));
        ctx.scale(1,Math.max(.16,normal[2]));
        ctx.fillStyle='#ffffffaa'; ctx.textAlign='center'; ctx.font='bold 26px Georgia';
        ctx.fillText((number+i-1)%n+1,0,8);
        ctx.restore();
      }
    });
    ctx.globalAlpha=Math.min(1,Math.max(0,(t-.71)/.29));
    ctx.fillStyle='#100d37ce'; ctx.strokeStyle=trim; ctx.lineWidth=1.5;
    ctx.beginPath(); ctx.arc(0,0,47,0,2*PI); ctx.fill(); ctx.stroke();
    ctx.fillStyle='white'; ctx.textAlign='center';
    ctx.font='bold '+(number===100?43:56)+'px Georgia';
    ctx.fillText(number,0,18);
    ctx.translate(0,-54);
    ctx.beginPath(); ctx.arc(0,0,17,0,2*PI); ctx.fillStyle='#171231'; ctx.fill();ctx.stroke();
    ctx.strokeStyle=trim;ctx.lineWidth=2.2;ctx.stroke(new Path2D(crest));
  }
  return {paint,themes,model};
})();
