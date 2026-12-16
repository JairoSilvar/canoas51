// Collision utility for fictional construction gates, independent of graphics.
export function gateContact(g,p,previous,margin=2.6){
 if(Math.abs(p.y-g.y)>3.0)return null;
 const al=(p.x-g.x)*g.dx+(p.z-g.z)*g.dz,old=(previous.x-g.x)*g.dx+(previous.z-g.z)*g.dz;
 const lat=(p.x-g.x)*(-g.dz)+(p.z-g.z)*g.dx;
 if(Math.abs(lat)>g.half+1.1||al< -margin||old>al+.05||old>6||old< -25)return null;
 return {x:p.x-g.dx*(al+margin),z:p.z-g.dz*(al+margin),nx:g.dx,nz:g.dz};
}
export function inScope(bounds,x,z){return x>=bounds[0]&&x<=bounds[1]&&z>=bounds[2]&&z<=bounds[3]}
