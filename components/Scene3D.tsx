import React, { forwardRef, useImperativeHandle, useRef } from 'react';
import { Canvas, ThreeElements } from '@react-three/fiber';
import { OrbitControls, Stage, Grid, Edges } from '@react-three/drei';
import * as THREE from 'three';
import { BoxState } from '../types';

// Fix: Augment JSX.IntrinsicElements to include React Three Fiber elements
declare global {
  namespace JSX {
    interface IntrinsicElements extends ThreeElements {}
  }
}

const CM_TO_UNIT = 0.1;
const ACRYLIC_COLOR = '#e8f4f8';
const MDF_COLOR = '#a0855b';

const AcrylicMaterial = () => (
  <meshPhysicalMaterial
    transparent
    opacity={0.35}
    roughness={0.1}
    metalness={0.1}
    transmission={0.9}
    thickness={0.5}
    clearcoat={1}
    clearcoatRoughness={0.1}
    color={ACRYLIC_COLOR}
    side={THREE.DoubleSide}
  />
);

const MDFMaterial = () => (
  <meshStandardMaterial
    color={MDF_COLOR}
    roughness={0.9}
    metalness={0.0}
  />
);

const DimensionsHUD: React.FC<{ state: BoxState }> = ({ state }) => {
  return (
    <div className="absolute top-4 left-4 bg-indigo-900/90 backdrop-blur-md p-4 rounded-xl border border-indigo-700/50 text-white shadow-lg pointer-events-none z-10 flex flex-col gap-2 min-w-[150px]">
      <h3 className="text-xs font-bold uppercase tracking-widest text-indigo-300 border-b border-indigo-700 pb-1 mb-1">
        Dimensões Atuais
      </h3>
      <div className="flex justify-between items-center">
        <span className="text-sm text-gray-300">Largura:</span>
        <span className="text-lg font-mono font-bold text-white">{state.width} <span className="text-xs">cm</span></span>
      </div>
      <div className="flex justify-between items-center">
        <span className="text-sm text-gray-300">Altura:</span>
        <span className="text-lg font-mono font-bold text-white">{state.height} <span className="text-xs">cm</span></span>
      </div>
      <div className="flex justify-between items-center">
        <span className="text-sm text-gray-300">Prof.:</span>
        <span className="text-lg font-mono font-bold text-white">{state.depth} <span className="text-xs">cm</span></span>
      </div>
    </div>
  );
};

const Wall = ({ size, pos, rotation = [0, 0, 0] }: { size: [number, number, number], pos: [number, number, number], rotation?: [number, number, number] }) => (
  <mesh position={pos} rotation={rotation}>
    <boxGeometry args={size} />
    <AcrylicMaterial />
    <Edges color="white" threshold={15} />
  </mesh>
);

const BoxMesh: React.FC<{ state: BoxState }> = ({ state }) => {
  const { width, height, depth, thickness, lidType } = state;
  
  const w = width * CM_TO_UNIT;
  const h = height * CM_TO_UNIT;
  const d = depth * CM_TO_UNIT;
  const t = (thickness / 10) * CM_TO_UNIT;

  const isMDFBase = lidType === 'mdf_base';

  return (
    <group>
      <group 
        rotation={isMDFBase ? [Math.PI, 0, 0] : [0, 0, 0]} 
        position={isMDFBase ? [0, h, 0] : [0, 0, 0]}
      >
        <Wall size={[w, t, d]} pos={[0, 0, 0]} />
        <Wall size={[w, h, t]} pos={[0, h/2, d/2 - t/2]} />
        <Wall size={[w, h, t]} pos={[0, h/2, -d/2 + t/2]} />
        <Wall size={[t, h, d - 2*t]} pos={[-w/2 + t/2, h/2, 0]} />
        <Wall size={[t, h, d - 2*t]} pos={[w/2 - t/2, h/2, 0]} />
      </group>

      {isMDFBase && (
        <group position={[0, 0, 0]}>
          {(() => {
            const mdfThickness = 1.5 * CM_TO_UNIT;
            const innerW = w - 2*t;
            const innerD = d - 2*t;
            return (
              <mesh position={[0, mdfThickness/2, 0]}>
                 <boxGeometry args={[innerW, mdfThickness, innerD]} />
                 <MDFMaterial />
                 <Edges color="#5c4d35" />
              </mesh>
            );
          })()}

          {(() => {
             const mdfHeightRef = (1.5 * CM_TO_UNIT) / 2;
             return (
               <group position={[0, mdfHeightRef, 0]}>
                 <mesh position={[0, 0, d/2]} rotation={[Math.PI/2, 0, 0]}>
                   <cylinderGeometry args={[0.03, 0.03, 0.15]} />
                   <meshStandardMaterial color="silver" metalness={1} roughness={0.2} />
                 </mesh>
                 <mesh position={[0, 0, -d/2]} rotation={[Math.PI/2, 0, 0]}>
                   <cylinderGeometry args={[0.03, 0.03, 0.15]} />
                   <meshStandardMaterial color="silver" metalness={1} roughness={0.2} />
                 </mesh>
                 <mesh position={[w/2, 0, 0]} rotation={[0, 0, Math.PI/2]}>
                   <cylinderGeometry args={[0.03, 0.03, 0.15]} />
                   <meshStandardMaterial color="silver" metalness={1} roughness={0.2} />
                 </mesh>
                 <mesh position={[-w/2, 0, 0]} rotation={[0, 0, Math.PI/2]}>
                   <cylinderGeometry args={[0.03, 0.03, 0.15]} />
                   <meshStandardMaterial color="silver" metalness={1} roughness={0.2} />
                 </mesh>
               </group>
             )
          })()}
        </group>
      )}

      {lidType === 'shoe' && (
        <group position={[0, h, 0]}>
          {(() => {
             const lipHeight = 2 * CM_TO_UNIT; 
             const fitGap = 0.04; 
             const lidW = w + fitGap + (2 * t);
             const lidD = d + fitGap + (2 * t);
             return (
               <>
                 <Wall size={[lidW, t, lidD]} pos={[0, t/2, 0]} />
                 <Wall size={[lidW, lipHeight, t]} pos={[0, -lipHeight/2, lidD/2 - t/2]} />
                 <Wall size={[lidW, lipHeight, t]} pos={[0, -lipHeight/2, -lidD/2 + t/2]} />
                 <Wall size={[t, lipHeight, lidD - 2*t]} pos={[-lidW/2 + t/2, -lipHeight/2, 0]} />
                 <Wall size={[t, lipHeight, lidD - 2*t]} pos={[lidW/2 - t/2, -lipHeight/2, 0]} />
               </>
             )
          })()}
        </group>
      )}

      {(lidType === 'hinged' || lidType === 'hinged_simple') && (
        <group position={[0, h, 0]}>
          <Wall size={[w, t, d]} pos={[0, t/2, 0]} />

          {lidType === 'hinged_simple' && (
             <group>
               {[-1, 1].map((side) => {
                 const pivotSize = 1.5 * CM_TO_UNIT;
                 const zPos = -d/2 + pivotSize/2 + 0.05; 
                 const xPos = side * (w/2 + t/2); 
                 const yPos = -pivotSize/2 + t; 
                 return (
                   <group key={side} position={[xPos, yPos, zPos]}>
                      <mesh>
                        <boxGeometry args={[t, pivotSize, pivotSize]} />
                        <AcrylicMaterial />
                        <Edges color="#ccc" threshold={15} />
                      </mesh>
                      <mesh rotation={[0, Math.PI/2, 0]} position={[side * 0.01, 0, 0]}>
                        <circleGeometry args={[0.2 * pivotSize, 16]} />
                        <meshStandardMaterial color="#333" side={THREE.DoubleSide} />
                      </mesh>
                   </group>
                 );
               })}
             </group>
          )}

          {lidType === 'hinged' && (
            <>
              <group position={[0, t, -d/2 + 0.02]}>
                {[-w/4, w/4].map((xPos, i) => (
                  <group key={i} position={[xPos, 0, 0]}>
                    <mesh position={[0, 0.05, 0]}>
                      <boxGeometry args={[0.3, 0.1, 0.4]} />
                      <AcrylicMaterial />
                      <Edges color="#ccc" threshold={15} />
                    </mesh>
                    <mesh rotation={[0, 0, Math.PI/2]} position={[0, 0.05, -0.1]}>
                      <cylinderGeometry args={[0.02, 0.02, 0.32]} />
                      <meshStandardMaterial color="#888" metalness={0.8} roughness={0.2} />
                    </mesh>
                  </group>
                ))}
              </group>
              <group position={[0, -h/4, d/2]}>
                <group position={[0, h/4, 0]}> 
                    <mesh position={[0, 0, 0.05]}>
                      <boxGeometry args={[0.2, 0.4, 0.05]} />
                      <AcrylicMaterial />
                      <Edges color="#ccc" />
                    </mesh>
                    <mesh position={[0, -0.15, 0.08]} rotation={[Math.PI/2, 0, 0]}>
                        <cylinderGeometry args={[0.03, 0.03, 0.1]} />
                        <meshStandardMaterial color="#aaa" metalness={0.9} roughness={0.2} />
                    </mesh>
                </group>
                <mesh position={[0, 0, 0.05]}>
                    <boxGeometry args={[0.2, 0.3, 0.05]} />
                    <AcrylicMaterial />
                    <Edges color="#ccc" />
                </mesh>
                <mesh position={[0, 0.05, 0.1]} rotation={[Math.PI/2, 0, 0]}>
                      <cylinderGeometry args={[0.04, 0.04, 0.1]} />
                      <meshStandardMaterial color="#aaa" metalness={0.9} roughness={0.2} />
                </mesh>
              </group>
            </>
          )}
        </group>
      )}
    </group>
  );
};

export interface Scene3DRef {
  captureSnapshot: () => string;
}

export const Scene3D = forwardRef<Scene3DRef, { state: BoxState }>(({ state }, ref) => {
  const canvasRef = useRef<HTMLCanvasElement>(null!);

  useImperativeHandle(ref, () => ({
    captureSnapshot: () => {
      if (canvasRef.current) {
        return canvasRef.current.toDataURL('image/png');
      }
      return '';
    }
  }));

  return (
    <div className="w-full h-full bg-gradient-to-br from-gray-100 to-gray-200 relative rounded-2xl overflow-hidden border border-gray-200">
      <DimensionsHUD state={state} />
      
      <Canvas 
        ref={canvasRef}
        shadows 
        dpr={[1, 2]} 
        camera={{ position: [4, 4, 4], fov: 50 }}
        gl={{ preserveDrawingBuffer: true }}
      >
        <fog attach="fog" args={['#f3f4f6', 10, 20]} />
        <OrbitControls makeDefault autoRotate autoRotateSpeed={0.5} minPolarAngle={0} maxPolarAngle={Math.PI / 1.8} />
        
        <Stage environment="city" intensity={0.6} adjustCamera={1.2}>
          <BoxMesh state={state} />
        </Stage>
        
        <Grid 
            renderOrder={-1} 
            position={[0, 0, 0]} 
            infiniteGrid 
            cellSize={1} 
            sectionSize={5} 
            fadeDistance={20} 
            sectionColor="#9ca3af" 
            cellColor="#e5e7eb" 
        />
      </Canvas>
      <div className="absolute bottom-4 right-4 bg-white/80 backdrop-blur px-3 py-1 rounded-full text-xs font-semibold text-gray-500 shadow-sm pointer-events-none">
        Pré-visualização Interativa 3D
      </div>
    </div>
  );
});

Scene3D.displayName = 'Scene3D';
