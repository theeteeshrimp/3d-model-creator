'use client';

import { useState, useRef, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Grid, Box, Sphere, Cylinder, Cone, Torus, TransformControls } from '@react-three/drei';
import * as THREE from 'three';
import { Plus, Trash2, Download, Undo, Redo, Box as BoxIcon, Circle, Triangle, Hexagon } from 'lucide-react';

type PrimitiveType = 'box' | 'sphere' | 'cylinder' | 'cone' | 'torus';

interface SceneObject {
  id: string;
  type: PrimitiveType;
  position: [number, number, number];
  rotation: [number, number, number];
  scale: [number, number, number];
  color: string;
}

function Primitive({ object }: { object: SceneObject }) {
  const meshRef = useRef<THREE.Mesh>(null);
  
  const props = {
    ref: meshRef,
    position: object.position,
    rotation: object.rotation,
    scale: object.scale,
  };

  const material = <meshStandardMaterial color={object.color} />;

  switch (object.type) {
    case 'box':
      return <Box {...props}>{material}</Box>;
    case 'sphere':
      return <Sphere {...props}>{material}</Sphere>;
    case 'cylinder':
      return <Cylinder {...props}>{material}</Cylinder>;
    case 'cone':
      return <Cone {...props}>{material}</Cone>;
    case 'torus':
      return <Torus {...props}>{material}</Torus>;
    default:
      return null;
  }
}

export default function Home() {
  const [objects, setObjects] = useState<SceneObject[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [history, setHistory] = useState<SceneObject[][]>([[]]);
  const [historyIndex, setHistoryIndex] = useState(0);

  const primitives: { type: PrimitiveType; icon: any; label: string }[] = [
    { type: 'box', icon: BoxIcon, label: 'Box' },
    { type: 'sphere', icon: Circle, label: 'Sphere' },
    { type: 'cylinder', icon: Hexagon, label: 'Cylinder' },
    { type: 'cone', icon: Triangle, label: 'Cone' },
    { type: 'torus', icon: Circle, label: 'Torus' },
  ];

  const colors = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#3b82f6', '#8b5cf6', '#ec4899', '#6b7280'];

  const addObject = (type: PrimitiveType) => {
    const newObject: SceneObject = {
      id: Date.now().toString(),
      type,
      position: [0, 0.5, 0],
      rotation: [0, 0, 0],
      scale: [1, 1, 1],
      color: colors[Math.floor(Math.random() * colors.length)],
    };
    const newObjects = [...objects, newObject];
    updateHistory(newObjects);
    setSelectedId(newObject.id);
  };

  const deleteObject = () => {
    if (!selectedId) return;
    const newObjects = objects.filter((o) => o.id !== selectedId);
    updateHistory(newObjects);
    setSelectedId(null);
  };

  const updateObject = (id: string, updates: Partial<SceneObject>) => {
    const newObjects = objects.map((o) => (o.id === id ? { ...o, ...updates } : o));
    setObjects(newObjects);
  };

  const updateHistory = (newObjects: SceneObject[]) => {
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(newObjects);
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
    setObjects(newObjects);
  };

  const undo = () => {
    if (historyIndex > 0) {
      setHistoryIndex(historyIndex - 1);
      setObjects(history[historyIndex - 1]);
    }
  };

  const redo = () => {
    if (historyIndex < history.length - 1) {
      setHistoryIndex(historyIndex + 1);
      setObjects(history[historyIndex + 1]);
    }
  };

  const exportScene = () => {
    const sceneData = JSON.stringify(objects, null, 2);
    const blob = new Blob([sceneData], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'scene.json';
    link.click();
  };

  const selectedObject = objects.find((o) => o.id === selectedId);

  return (
    <div className="h-screen flex flex-col bg-gray-900">
      {/* Header */}
      <header className="bg-gray-800 border-b border-gray-700 px-6 py-4">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-white">🎨 3D Model Creator</h1>
          
          <div className="flex items-center gap-2">
            <button onClick={undo} disabled={historyIndex === 0} className="p-2 bg-gray-700 rounded-lg disabled:opacity-50">
              <Undo size={20} />
            </button>
            <button onClick={redo} disabled={historyIndex === history.length - 1} className="p-2 bg-gray-700 rounded-lg disabled:opacity-50">
              <Redo size={20} />
            </button>
            <button onClick={exportScene} className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg">
              <Download size={18} />
              Export
            </button>
          </div>
        </div>
      </header>

      <div className="flex-1 flex">
        {/* Tools Sidebar */}
        <aside className="w-64 bg-gray-800 border-r border-gray-700 p-4">
          <div className="mb-6">
            <h3 className="text-white font-semibold mb-3">Add Primitive</h3>
            <div className="grid grid-cols-2 gap-2">
              {primitives.map(({ type, icon: Icon, label }) => (
                <button
                  key={type}
                  onClick={() => addObject(type)}
                  className="flex flex-col items-center gap-2 p-3 bg-gray-700 rounded-lg hover:bg-gray-600 transition-colors"
                >
                  <Icon size={24} className="text-gray-300" />
                  <span className="text-xs text-gray-400">{label}</span>
                </button>
              ))}
            </div>
          </div>

          {selectedObject && (
            <div className="mb-6">
              <h3 className="text-white font-semibold mb-3">Properties</h3>
              
              <div className="mb-4">
                <label className="text-gray-400 text-sm">Color</label>
                <div className="flex gap-2 mt-2 flex-wrap">
                  {colors.map((color) => (
                    <button
                      key={color}
                      onClick={() => updateObject(selectedId!, { color })}
                      className={`w-8 h-8 rounded-full border-2 ${
                        selectedObject.color === color ? 'border-white' : 'border-transparent'
                      }`}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </div>

              <button
                onClick={deleteObject}
                className="w-full flex items-center justify-center gap-2 p-3 bg-red-600 text-white rounded-lg hover:bg-red-700"
              >
                <Trash2 size={18} />
                Delete Object
              </button>
            </div>
          )}

          <div>
            <h3 className="text-white font-semibold mb-3">Scene Hierarchy</h3>
            <div className="space-y-1">
              {objects.map((obj) => (
                <button
                  key={obj.id}
                  onClick={() => setSelectedId(obj.id)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm ${
                    selectedId === obj.id
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                  }`}
                >
                  {obj.type} #{obj.id.slice(-4)}
                </button>
              ))}
              {objects.length === 0 && (
                <p className="text-gray-500 text-sm">No objects yet</p>
              )}
            </div>
          </div>
        </aside>

        {/* 3D Canvas */}
        <main className="flex-1 relative">
          <Canvas camera={{ position: [5, 5, 5], fov: 50 }}>
            <ambientLight intensity={0.5} />
            <directionalLight position={[10, 10, 5]} intensity={1} />
            <Grid infinite fadeDistance={50} />
            
            <Suspense fallback={null}>
              {objects.map((obj) => (
                <group key={obj.id} onClick={() => setSelectedId(obj.id)}>
                  {selectedId === obj.id ? (
                    <TransformControls mode="translate">
                      <Primitive object={obj} />
                    </TransformControls>
                  ) : (
                    <Primitive object={obj} />
                  )}
                </group㸬
              ))}
            </Suspense>
            
            <OrbitControls makeDefault />
          </Canvas>
          
          <div className="absolute bottom-4 left-4 text-gray-400 text-sm">
            Click object to select • Drag gizmo to move • Scroll to zoom
          </div>
        </main>
      </div>
    </div>
  );
}
