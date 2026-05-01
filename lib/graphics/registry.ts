import type { GraphicLayer } from '@/lib/ncdf/schema';
import { JSX } from 'react';

export type DrawCtx = { svg: SVGSVGElement; clipPathId: string };
export type Renderer = (g: GraphicLayer, ctx: DrawCtx) => JSX.Element | null;
export type HitTest = (g: GraphicLayer, px:number, py:number) => boolean;
export type Bounds = (g: GraphicLayer) => {x:number;y:number;w:number;h:number};

type KindImpl = { render: Renderer; hitTest: HitTest; bounds: Bounds };

const REGISTRY = new Map<string, KindImpl>();
export function register(kind: string, impl: KindImpl){ REGISTRY.set(kind, impl); }
export function get(kind: string){ return REGISTRY.get(kind); }
export function kinds(){ return [...REGISTRY.keys()]; }