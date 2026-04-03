/**
 * Neural Cartography — Đà Nẵng 2025
 * Bản đồ 3D thành phố Đà Nẵng sau sáp nhập 1/7/2025
 * Nguồn: bando.danang.gov.vn + OpenStreetMap
 * Màu: Đường bộ (cyan) · Sông ngòi (xanh lá neon) · Đường sắt (cam neon)
 */

import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import * as THREE from 'three';
import { Search, Map as MapIcon, Loader2, Download, Maximize2 } from 'lucide-react';
import { OrbitControls, Text } from '@react-three/drei';
import { ZONES, ZONE_GROUPS } from './data/zones';
import { fetchCityDetails, type CityData, type RoadLabel } from './data/fetcher';

/* ══════════ COLORS ══════════ */
const C = {
  cyan: '#00ffd5',     // đường bộ
  green: '#39ff14',    // sông ngòi
  orange: '#ff6f00',   // đường sắt
  border: '#ff2d95',   // ranh giới
  label: '#00ffd5',
  accent: '#00ffd5',
  accentDim: 'rgba(0,255,213,0.35)',
  textHi: 'rgba(255,255,255,0.85)',
  textMid: 'rgba(255,255,255,0.45)',
  textLo: 'rgba(255,255,255,0.18)',
  glass: 'rgba(15,23,42,0.65)',
  glassBorder: 'rgba(255,255,255,0.06)',
};

/* ══════════ 3D HELPERS ══════════ */
const buildLineSegments = (lines: [number, number][][]) => {
  let count = 0;
  lines.forEach(l => { count += (l.length - 1) * 2; });
  const pos = new Float32Array(count * 3);
  let idx = 0;
  lines.forEach(l => {
    for (let i = 0; i < l.length - 1; i++) {
      pos[idx++] = l[i][0]; pos[idx++] = l[i][1]; pos[idx++] = 0;
      pos[idx++] = l[i+1][0]; pos[idx++] = l[i+1][1]; pos[idx++] = 0;
    }
  });
  return pos;
};

/* ══════════ ANIMATED LAYER ══════════ */
function AnimatedLayer({ lines, color, speed = 1, delay = 0, agentId, onComplete }: {
  lines: [number, number][][]; color: string; speed?: number; delay?: number; agentId: string; onComplete: (id: string) => void;
}) {
  const matRef = useRef<THREE.LineBasicMaterial>(null);
  const groupRef = useRef<THREE.Group>(null);
  const [visible, setVisible] = useState(false);
  const progressRef = useRef(0);
  const completedRef = useRef(false);
  const startRef = useRef<number | null>(null);
  const positions = useMemo(() => buildLineSegments(lines), [lines]);
  const total = positions.length / 6;

  useEffect(() => { const t = setTimeout(() => setVisible(true), delay); return () => clearTimeout(t); }, [delay]);
  useFrame((state) => {
    if (!visible || completedRef.current) return;
    if (startRef.current === null) startRef.current = state.clock.elapsedTime;
    progressRef.current = Math.min(1, (state.clock.elapsedTime - startRef.current) * speed * 0.3);
    if (groupRef.current) {
      const vis = Math.floor(progressRef.current * total);
      groupRef.current.children.forEach(c => { if (c instanceof THREE.LineSegments) c.geometry.setDrawRange(0, vis * 2); });
    }
    if (progressRef.current >= 1 && !completedRef.current) { completedRef.current = true; onComplete(agentId); }
    if (matRef.current) matRef.current.opacity = completedRef.current ? 0.9 : 0.7 + 0.3 * Math.sin(state.clock.elapsedTime * 2);
  });

  if (!visible || lines.length === 0) return null;
  return (
    <group ref={groupRef}>
      <lineSegments>
        <bufferGeometry><bufferAttribute attach="attributes-position" args={[positions, 3]} count={positions.length / 3} /></bufferGeometry>
        <lineBasicMaterial ref={matRef} color={color} transparent opacity={0.8} depthWrite={false} />
      </lineSegments>
    </group>
  );
}

/* ══════════ RUNNERS ══════════ */
function Runners({ lines, color, count = 5, speed = 2, delay = 0 }: {
  lines: [number, number][][]; color: string; count?: number; speed?: number; delay?: number;
}) {
  const ref = useRef<THREE.Points>(null);
  const [visible, setVisible] = useState(false);
  const flat = useMemo(() => { const p: [number, number][] = []; lines.forEach(l => l.forEach(pt => p.push(pt))); return p; }, [lines]);
  useEffect(() => { const t = setTimeout(() => setVisible(true), delay); return () => clearTimeout(t); }, [delay]);
  useFrame((s) => {
    if (!visible || !ref.current || flat.length === 0) return;
    const arr = ref.current.geometry.attributes.position.array as Float32Array;
    for (let i = 0; i < count; i++) {
      const t = ((s.clock.elapsedTime * speed * 0.1 + i * 0.8) % 1);
      const idx = Math.floor(t * (flat.length - 1));
      const p = flat[idx];
      if (p) { arr[i*3] = p[0]; arr[i*3+1] = p[1]; arr[i*3+2] = 0.05; }
    }
    ref.current.geometry.attributes.position.needsUpdate = true;
  });
  if (!visible || flat.length === 0) return null;
  return (
    <points ref={ref}>
      <bufferGeometry><bufferAttribute attach="attributes-position" args={[new Float32Array(count * 3), 3]} count={count} /></bufferGeometry>
      <pointsMaterial color={color} size={3} sizeAttenuation={false} transparent opacity={0.9} depthWrite={false} />
    </points>
  );
}

/* ══════════ STAMP FRAME ══════════ */
function StampFrame() {
  const { viewport } = useThree();
  const w = viewport.width * 0.42, h = viewport.height * 0.42, cl = 1.2, dg = 0.5;
  const corners = useMemo(() => {
    const p: number[] = [];
    p.push(-w,h,0,-w+cl,h,0, -w,h,0,-w,h-cl,0);
    p.push(w,h,0,w-cl,h,0, w,h,0,w,h-cl,0);
    p.push(-w,-h,0,-w+cl,-h,0, -w,-h,0,-w,-h+cl,0);
    p.push(w,-h,0,w-cl,-h,0, w,-h,0,w,-h+cl,0);
    return new Float32Array(p);
  }, [w, h]);
  const dashes = useMemo(() => {
    const p: number[] = [];
    for (let x = -w+cl+dg; x < w-cl; x += dg*2) { const xe = Math.min(x+dg, w-cl); p.push(x,h,0,xe,h,0, x,-h,0,xe,-h,0); }
    for (let y = -h+cl+dg; y < h-cl; y += dg*2) { const ye = Math.min(y+dg, h-cl); p.push(-w,y,0,-w,ye,0, w,y,0,w,ye,0); }
    return new Float32Array(p);
  }, [w, h]);
  return (
    <group>
      <lineSegments><bufferGeometry><bufferAttribute attach="attributes-position" args={[corners, 3]} count={corners.length/3} /></bufferGeometry>
        <lineBasicMaterial color={C.border} transparent opacity={0.5} depthWrite={false} /></lineSegments>
      <lineSegments><bufferGeometry><bufferAttribute attach="attributes-position" args={[dashes, 3]} count={dashes.length/3} /></bufferGeometry>
        <lineBasicMaterial color={C.border} transparent opacity={0.1} depthWrite={false} /></lineSegments>
    </group>
  );
}

/* ══════════ CITY LABEL ══════════ */
function CityLabel({ name, delay, onComplete }: { name: string; delay: number; onComplete: () => void }) {
  const [visible, setVisible] = useState(false);
  const meshRef = useRef<any>(null);
  const done = useRef(false);
  useEffect(() => { const t = setTimeout(() => { setVisible(true); if (!done.current) { done.current = true; onComplete(); } }, delay); return () => clearTimeout(t); }, [delay, onComplete]);
  useFrame((s) => { if (meshRef.current) meshRef.current.material.opacity = 0.18 + 0.05 * Math.sin(s.clock.elapsedTime * 0.5); });
  if (!visible) return null;
  return (
    <Text ref={meshRef} position={[0, -11.5, 0]} fontSize={0.6} letterSpacing={0.3} color={C.label}
      anchorX="center" anchorY="middle"
      font="https://fonts.gstatic.com/s/jetbrainsmono/v18/tDbY2o-flEEny0FZhsfKu5WU4zr3E_BX0PnT8RD8yKxTOlOTk6OThhvA.woff"
      material-transparent material-opacity={0.2} material-depthWrite={false}>
      {name.toUpperCase()}
    </Text>
  );
}

/* ══════════ ROAD LABELS (visible on zoom) ══════════ */
function RoadLabels({ labels }: { labels: RoadLabel[] }) {
  const { camera } = useThree();
  const groupRef = useRef<THREE.Group>(null);
  const [visible, setVisible] = useState(false);

  useFrame(() => {
    const z = camera.position.z;
    const shouldShow = z < 18;
    if (shouldShow !== visible) setVisible(shouldShow);
    if (groupRef.current) {
      // Gentle fade: more transparent at distance, caps at 0.45
      const opacity = z < 6 ? 0.45 : z < 10 ? 0.3 : z < 14 ? 0.18 : z < 18 ? 0.08 : 0;
      groupRef.current.children.forEach(c => {
        if ((c as any).material) (c as any).material.opacity = opacity;
      });
    }
  });

  if (!visible || labels.length === 0) return null;
  return (
    <group ref={groupRef}>
      {labels.slice(0, 80).map((label, i) => (
        <Text key={i} position={[label.x, label.y, 0.1]}
          fontSize={0.12} letterSpacing={0.03} color="#e0e8ff"
          anchorX="center" anchorY="middle"
          rotation={[0, 0, label.angle]}
          font="https://fonts.gstatic.com/s/jetbrainsmono/v18/tDbY2o-flEEny0FZhsfKu5WU4zr3E_BX0PnT8RD8yKxTOlOTk6OThhvA.woff"
          material-transparent material-opacity={0.2} material-depthWrite={false}>
          {label.name}
        </Text>
      ))}
    </group>
  );
}

/* ══════════ DOWNLOAD HELPER ══════════ */
function DownloadHelper({ zoneName, downloadRef }: { zoneName: string; downloadRef: React.MutableRefObject<() => void> }) {
  const { gl, camera, scene } = useThree();
  useEffect(() => {
    downloadRef.current = () => {
      gl.render(scene, camera);
      gl.domElement.toBlob(blob => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a'); a.href = url;
        a.download = `danang-${zoneName.toLowerCase().replace(/\s+/g, '-')}.png`;
        document.body.appendChild(a); a.click(); document.body.removeChild(a); URL.revokeObjectURL(url);
      });
    };
  }, [gl, camera, scene, zoneName, downloadRef]);
  return null;
}

/* ══════════ CITY MAP 3D ══════════ */
function CityMap({ data, zoneName, onComplete, onAgentComplete, forceFit }: {
  data: CityData; zoneName: string; onComplete: () => void; onAgentComplete: (id: string) => void; forceFit: number;
}) {
  const { camera } = useThree();
  const completed = useRef(new Set<string>());
  const totalAgents = useRef(0);

  useEffect(() => {
    let c = 0;
    if (data.boundaries.length > 0) c++;
    c += Math.min(3, Math.max(1, Math.ceil(data.roads.length / Math.max(1, Math.ceil(data.roads.length / 3)))));
    if (data.water.length > 0) c++;
    if (data.railways.length > 0) c++;
    c++; // label
    totalAgents.current = c;
  }, [data]);

  const handleDone = useCallback((id: string) => {
    completed.current.add(id); onAgentComplete(id);
    if (completed.current.size >= totalAgents.current) onComplete();
  }, [onAgentComplete, onComplete]);

  useEffect(() => {
    if (camera instanceof THREE.PerspectiveCamera) { camera.position.set(0, 0, 28); camera.lookAt(0, 0, 0); }
  }, [camera, forceFit]);

  const roadChunks = useMemo(() => {
    const sz = Math.ceil(data.roads.length / 3);
    const ch: [number, number][][][] = [];
    for (let i = 0; i < 3; i++) { const c = data.roads.slice(i * sz, (i + 1) * sz); if (c.length > 0) ch.push(c); }
    return ch;
  }, [data.roads]);

  return (
    <group>
      {data.boundaries.length > 0 && (<>
        <AnimatedLayer lines={data.boundaries} color={C.border} speed={1.5} delay={0} agentId="boundaries-0" onComplete={handleDone} />
        <Runners lines={data.boundaries} color={C.border} count={4} speed={3} delay={200} />
      </>)}
      {roadChunks.map((chunk, i) => (
        <React.Fragment key={`r-${i}`}>
          <AnimatedLayer lines={chunk} color={C.cyan} speed={0.8} delay={800 + i * 600} agentId={`roads-${i}`} onComplete={handleDone} />
          <Runners lines={chunk} color={C.cyan} count={6} speed={2.5} delay={1000 + i * 600} />
        </React.Fragment>
      ))}
      {data.water.length > 0 && (<>
        <AnimatedLayer lines={data.water} color={C.green} speed={1} delay={2500} agentId="water-0" onComplete={handleDone} />
        <Runners lines={data.water} color={C.green} count={4} speed={1.5} delay={2700} />
      </>)}
      {data.railways.length > 0 && (<>
        <AnimatedLayer lines={data.railways} color={C.orange} speed={1.2} delay={3200} agentId="railways-0" onComplete={handleDone} />
        <Runners lines={data.railways} color={C.orange} count={3} speed={3} delay={3400} />
      </>)}
      <CityLabel name={zoneName} delay={3800} onComplete={() => handleDone('label-0')} />
      {data.roadLabels && data.roadLabels.length > 0 && <RoadLabels labels={data.roadLabels} />}
    </group>
  );
}

/* ══════════ AGENTS ══════════ */
type AgentStatus = 'idle' | 'working' | 'done';
const AGENTS = [
  { id: 'boundaries-0', label: 'RANH GIỚI', color: C.border },
  { id: 'roads-0', label: 'ĐƯỜNG BỘ A', color: C.cyan },
  { id: 'roads-1', label: 'ĐƯỜNG BỘ B', color: C.cyan },
  { id: 'roads-2', label: 'ĐƯỜNG BỘ C', color: C.cyan },
  { id: 'water-0', label: 'SÔNG NGÒI', color: C.green },
  { id: 'railways-0', label: 'ĐƯỜNG SẮT', color: C.orange },
  { id: 'label-0', label: 'NHẬN DIỆN', color: C.label },
];

/* ══════════ MAIN APP ══════════ */
export default function App() {
  const [selectedZone, setSelectedZone] = useState(1);
  const [cityData, setCityData] = useState<CityData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isDrawingComplete, setIsDrawingComplete] = useState(false);
  const [forceFit, setForceFit] = useState(0);
  const [agentStatuses, setAgentStatuses] = useState<Record<string, AgentStatus>>({});
  const [searchId, setSearchId] = useState(0);
  const [stats, setStats] = useState<{ roads: number; water: number; railways: number } | null>(null);
  const downloadRef = useRef<() => void>(() => {});

  const zone = ZONES[selectedZone];

  const handleSearch = async () => {
    setLoading(true); setError(null); setCityData(null); setIsDrawingComplete(false); setSearchId(s => s + 1); setStats(null);
    const init: Record<string, AgentStatus> = {}; AGENTS.forEach(a => init[a.id] = 'working'); setAgentStatuses(init);
    try {
      const data = await fetchCityDetails(zone.name, zone.lat, zone.lon, zone.d);
      setCityData(data);
      setStats({ roads: data.roads.length, water: data.water.length, railways: data.railways.length });
    } catch (err: any) {
      setError(err.message);
      const e: Record<string, AgentStatus> = {}; AGENTS.forEach(a => e[a.id] = 'idle'); setAgentStatuses(e);
    } finally { setLoading(false); }
  };

  const handleAgentComplete = useCallback((id: string) => { setAgentStatuses(p => ({ ...p, [id]: 'done' })); }, []);

  // Badge
  const typeBadge = zone.type === 'phuong' ? { text: 'PHƯỜNG', bg: 'rgba(0,255,213,0.12)', color: C.cyan }
    : zone.type === 'xa' ? { text: 'XÃ', bg: 'rgba(57,255,20,0.12)', color: C.green }
    : zone.type === 'dacKhu' ? { text: 'ĐẶC KHU', bg: 'rgba(255,111,0,0.12)', color: C.orange }
    : { text: 'TOÀN TP', bg: 'rgba(255,45,149,0.12)', color: C.border };

  return (
    <div style={{ width: '100%', height: '100vh', background: 'linear-gradient(135deg, #0a0e1a 0%, #0d1525 45%, #111827 100%)',
      fontFamily: "'JetBrains Mono', monospace", overflow: 'hidden', position: 'relative' }}>

      {/* Canvas */}
      <Canvas camera={{ position: [0, 0, 28], fov: 50 }} gl={{ preserveDrawingBuffer: true }} style={{ position: 'absolute', inset: 0 }}>
        <color attach="background" args={['#0a0e1a']} />
        <ambientLight intensity={0.5} />
        <OrbitControls makeDefault enableDamping dampingFactor={0.06} maxDistance={60} minDistance={4} maxPolarAngle={Math.PI / 2.2} screenSpacePanning />
        <StampFrame />
        <DownloadHelper zoneName={zone.name} downloadRef={downloadRef} />
        {cityData && (
          <CityMap key={`${searchId}`} data={cityData} zoneName={zone.name}
            onComplete={() => setIsDrawingComplete(true)} onAgentComplete={handleAgentComplete} forceFit={forceFit} />
        )}
        <EffectComposer><Bloom luminanceThreshold={0.3} luminanceSmoothing={0.9} intensity={0.8} /></EffectComposer>
      </Canvas>

      {/* ── Header ── */}
      <div style={{ position: 'absolute', top: 0, left: 0, padding: '20px', zIndex: 10, pointerEvents: 'none', userSelect: 'none' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
          <MapIcon size={16} color={C.cyan} />
          <span style={{ fontSize: '11px', letterSpacing: '0.45em', textTransform: 'uppercase', color: C.textHi, animation: 'glowPulse 3s ease-in-out infinite' }}>
            Neural Cartography
          </span>
        </div>
        <p style={{ fontSize: '8px', color: C.accentDim, letterSpacing: '0.3em', textTransform: 'uppercase', paddingLeft: '26px' }}>
          Đà Nẵng Mới — Không Còn Quận/Huyện — Từ 01/07/2025
        </p>
        <p style={{ fontSize: '7px', color: C.textLo, letterSpacing: '0.2em', textTransform: 'uppercase', paddingLeft: '26px', marginTop: '2px' }}>
          11.859 km² — 3.065.628 dân — 23 phường · 70 xã · 1 đặc khu
        </p>
      </div>

      {/* ── Selector ── */}
      <div style={{ position: 'absolute', top: 0, right: 0, padding: '20px', zIndex: 10, display: 'flex', flexDirection: 'column', gap: '8px', width: '300px' }}>
        {/* Badge */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '8px', padding: '2px 8px', borderRadius: '3px', background: typeBadge.bg, color: typeBadge.color,
            letterSpacing: '0.2em', border: `1px solid ${typeBadge.color}33` }}>{typeBadge.text}</span>
          <span style={{ fontSize: '7px', color: C.textLo, letterSpacing: '0.15em' }}>
            {zone.pop ? `${zone.pop.toLocaleString()} dân` : ''}{zone.area ? ` · ${zone.area} km²` : ''}
          </span>
        </div>

        <div style={{ position: 'relative' }}>
          <div style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}>
            {loading ? <Loader2 size={14} color={C.cyan} style={{ animation: 'spin 1s linear infinite' }} /> : <Search size={14} color={C.accentDim} />}
          </div>
          <select value={selectedZone} onChange={e => setSelectedZone(Number(e.target.value))} disabled={loading}
            style={{ width: '100%', background: C.glass, backdropFilter: 'blur(12px)', border: 'none',
              borderBottom: `1px solid ${C.glassBorder}`, padding: '10px 28px 10px 36px', fontSize: '11px',
              letterSpacing: '0.2em', outline: 'none', color: C.cyan, cursor: 'pointer', fontFamily: 'inherit',
              appearance: 'none' as const, opacity: loading ? 0.4 : 1, borderRadius: '6px' }}>
            {ZONE_GROUPS.map(g => (
              <optgroup key={g.label} label={g.label} style={{ background: '#0d1525', color: C.accentDim }}>
                {ZONES.slice(g.start, g.end).map((z, i) => (
                  <option key={g.start + i} value={g.start + i} style={{ background: '#0d1525', color: C.cyan }}>{z.label}</option>
                ))}
              </optgroup>
            ))}
          </select>
          <div style={{ position: 'absolute', right: '8px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: C.accentDim, fontSize: '9px' }}>▼</div>
        </div>

        <p style={{ fontSize: '8px', color: C.textMid, letterSpacing: '0.15em', lineHeight: '1.5', padding: '0 4px' }}>{zone.desc}</p>

        <button onClick={handleSearch} disabled={loading}
          style={{ width: '100%', padding: '10px', border: `1px solid ${C.accent}55`, background: 'rgba(0,255,213,0.04)',
            backdropFilter: 'blur(8px)', color: C.cyan, fontSize: '10px', letterSpacing: '0.35em', textTransform: 'uppercase',
            cursor: loading ? 'not-allowed' : 'pointer', fontFamily: 'inherit', opacity: loading ? 0.4 : 1,
            transition: 'all 0.3s', borderRadius: '6px' }}
          onMouseEnter={e => { if (!loading) { e.currentTarget.style.borderColor = C.cyan; e.currentTarget.style.background = 'rgba(0,255,213,0.08)'; }}}
          onMouseLeave={e => { e.currentTarget.style.borderColor = `${C.accent}55`; e.currentTarget.style.background = 'rgba(0,255,213,0.04)'; }}>
          {loading ? '⟳ ĐANG QUÉT...' : '◈ KHỞI ĐỘNG QUÉT'}
        </button>

        {error && <p style={{ fontSize: '9px', color: '#ef4444', padding: '8px', background: 'rgba(239,68,68,0.08)', borderRadius: '4px', border: '1px solid rgba(239,68,68,0.2)' }}>✗ {error}</p>}
      </div>

      {/* ── Legend ── */}
      <div style={{ position: 'absolute', top: '50%', right: '20px', transform: 'translateY(-50%)', zIndex: 10,
        pointerEvents: 'none', display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {[{ c: C.cyan, l: 'Đường bộ' }, { c: C.green, l: 'Sông ngòi' }, { c: C.orange, l: 'Đường sắt' }, { c: C.border, l: 'Ranh giới' }].map(({ c, l }) => (
          <div key={l} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ width: '16px', height: '2px', background: c, boxShadow: `0 0 6px ${c}` }} />
            <span style={{ fontSize: '7px', color: C.textMid, letterSpacing: '0.2em', textTransform: 'uppercase' }}>{l}</span>
          </div>
        ))}
      </div>

      {/* ── Agents + Stats ── */}
      <div style={{ position: 'absolute', bottom: '20px', left: '20px', zIndex: 10, pointerEvents: 'none', userSelect: 'none', display: 'flex', flexDirection: 'column', gap: '5px' }}>
        {AGENTS.map(agent => {
          const st = agentStatuses[agent.id] || 'idle';
          return (
            <div key={agent.id} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div style={{ width: '4px', height: '4px', borderRadius: '50%',
                background: st === 'working' ? agent.color : st === 'done' ? `${agent.color}66` : 'rgba(255,255,255,0.1)',
                animation: st === 'working' ? 'pulse 1s ease-in-out infinite' : 'none',
                boxShadow: st === 'working' ? `0 0 6px ${agent.color}` : 'none' }} />
              <span style={{ fontSize: '9px', letterSpacing: '0.15em',
                color: st === 'working' ? agent.color : st === 'done' ? C.textMid : C.textLo }}>{agent.label}</span>
            </div>
          );
        })}
        {stats && isDrawingComplete && (
          <div style={{ marginTop: '8px', borderTop: `1px solid ${C.glassBorder}`, paddingTop: '8px' }}>
            <p style={{ fontSize: '8px', color: C.accentDim, letterSpacing: '0.2em' }}>
              ▸ <span style={{ color: C.cyan }}>ĐƯỜNG: {stats.roads.toLocaleString()}</span>
              {' | '}<span style={{ color: C.green }}>SÔNG: {stats.water}</span>
              {' | '}<span style={{ color: C.orange }}>Đ.SẮT: {stats.railways}</span>
            </p>
          </div>
        )}
      </div>

      {/* ── Bottom buttons ── */}
      <div style={{ position: 'absolute', bottom: '20px', left: '50%', transform: 'translateX(-50%)', zIndex: 10, display: 'flex', gap: '12px' }}>
        {isDrawingComplete && (<>
          <button onClick={() => setForceFit(f => f + 1)}
            style={{ padding: '8px 16px', border: `1px solid ${C.glassBorder}`, background: C.glass, backdropFilter: 'blur(8px)',
              color: C.textMid, fontSize: '9px', letterSpacing: '0.3em', textTransform: 'uppercase', cursor: 'pointer',
              fontFamily: 'inherit', display: 'flex', alignItems: 'center', gap: '6px', transition: 'all 0.3s', borderRadius: '6px' }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = C.accent; e.currentTarget.style.color = C.cyan; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = C.glassBorder; e.currentTarget.style.color = C.textMid; }}>
            <Maximize2 size={10} /> GIỮA MÀN HÌNH
          </button>
          <button onClick={() => downloadRef.current()}
            style={{ padding: '8px 16px', border: `1px solid ${C.accent}44`, background: 'rgba(0,255,213,0.04)',
              backdropFilter: 'blur(8px)', color: C.cyan, fontSize: '9px', letterSpacing: '0.3em', textTransform: 'uppercase',
              cursor: 'pointer', fontFamily: 'inherit', display: 'flex', alignItems: 'center', gap: '6px',
              transition: 'all 0.3s', borderRadius: '6px' }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = C.cyan; e.currentTarget.style.background = 'rgba(0,255,213,0.08)'; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = `${C.accent}44`; e.currentTarget.style.background = 'rgba(0,255,213,0.04)'; }}>
            <Download size={10} /> TẢI XUỐNG
          </button>
        </>)}
      </div>

      {/* ── Attribution ── */}
      <div style={{ position: 'absolute', bottom: '20px', right: '20px', zIndex: 10, fontSize: '8px', color: C.textLo,
        letterSpacing: '0.35em', textTransform: 'uppercase', pointerEvents: 'none', userSelect: 'none', textAlign: 'right', lineHeight: '1.6' }}>
        <span>Nguồn: bando.danang.gov.vn + OSM</span><br />
        <span style={{ color: C.accentDim }}>TP Đà Nẵng — 2025</span>
      </div>

      <style>{`@keyframes spin{to{transform:rotate(360deg)}}@keyframes pulse{0%,100%{opacity:1}50%{opacity:.4}}@keyframes glowPulse{0%,100%{text-shadow:0 0 8px ${C.cyan},0 0 16px rgba(0,255,213,.3)}50%{text-shadow:0 0 14px ${C.cyan},0 0 28px rgba(0,255,213,.5)}}`}</style>
    </div>
  );
}
