'use client';
import { useRef, useMemo } from 'react';
import { useDesignStore } from '@/store/design';
import { nailPath } from '@/lib/nail/shapes';
import { get as getGraphic } from '@/lib/graphics/registry';
import { getDeco } from '@/lib/decoration/registry';
import '@/lib/graphics/kinds/ellipse'; 
import '@/lib/graphics/kinds/rect';
import '@/lib/graphics/kinds/stripe';
import '@/lib/graphics/kinds/dotsGrid';

export default function Canvas(){
  const svgRef = useRef<SVGSVGElement|null>(null);
  const { design } = useDesignStore();

  const paletteVars = useMemo(()=> {
    const vars: Record<string,string> = {};
    design.palette.forEach(s=> vars[`--swatch-${s.id}`] = s.hex);
    return vars;
  }, [design.palette]);

  return (
    <svg ref={svgRef} viewBox="0 0 980 320" style={{width:'100%',height:320, ...paletteVars}}>
      {design.fingers.map((f,i)=>{
        const x = 90 + i*170, y = 40, w = 120, h = 220;
        const path = nailPath(f.shape.id, w, h);
        const clipId = `clip-${i}`;
        return (
          <g key={f.id} transform={`translate(${x},${y})`}>
            <defs><clipPath id={clipId}><path d={path}/></clipPath></defs>
            {/* 底色 */}
            <path d={path} fill={`var(--swatch-${f.base.color})`} stroke="#1111" strokeWidth={1}/>
            {/* 平面贴纸（按 z 排序） */}
            <g clipPath={`url(#${clipId})`}>
              {[...f.graphics].sort((a,b)=>(a.z||0)-(b.z||0)).map((g,idx)=>{
                const impl = getGraphic(g.kind);
                return impl ? <g key={idx}>{impl.render(g, { svg: svgRef.current!, clipPathId: clipId })}</g> : null;
              })}
            </g>
            {/* 立体装饰 */}
            {[...f.decorations].sort((a,b)=>(a.z||0)-(b.z||0)).map((d) => {
              const key = (d as any).type ?? (d as any).kind;   
              const impl = getDeco(String(key));
              if (!impl) return null;
              return (
                <g key={d.id} transform={`translate(${d.x},${d.y}) rotate(${d.rot}) scale(${d.scale})`}>
                  {impl.render(d as any)}                        {/* ✅ 兼容参数类型 */}
                </g>
              );
            })}
          </g>
        );
      })}
    </svg>
  );
}