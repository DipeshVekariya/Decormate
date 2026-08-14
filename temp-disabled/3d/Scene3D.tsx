import React, { Suspense, useRef, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment, PerspectiveCamera } from '@react-three/drei';
import { Vector3 } from 'three';
import * as THREE from 'three';
import { useRoomPlannerStore } from '../store/roomPlannerStore';
import { Room3D } from './Room3D';
import { Furniture3D } from './Furniture3D';
import { TransformControls } from './TransformControls';
import { Lighting } from './Lighting';
import { Grid3D } from './Grid3D';
import { LoadingFallback } from './LoadingFallback';
import { DragDropHandler } from '../interactions/DragDropHandler';

interface Scene3DProps {
  className?: string;
}

export const Scene3D: React.FC<Scene3DProps> = ({ className }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const {
    selectedRoom,
    selectedFurniture,
    viewMode,
    gridSettings,
    transformMode,
    setCameraPosition,
    setError
  } = useRoomPlannerStore();

  useEffect(() => {
    if (canvasRef.current) {
      // Set up canvas event listeners for camera updates
      const handleCameraChange = () => {
        // Camera position will be updated through OrbitControls
      };
      
      return () => {
        // Cleanup if needed
      };
    }
  }, []);

  if (!selectedRoom) {
    return (
      <div className={`flex items-center justify-center bg-gray-100 ${className || ''}`}>
        <div className="text-center">
          <h3 className="text-lg font-medium text-gray-900 mb-2">No Room Selected</h3>
          <p className="text-gray-600">Create or select a room to start designing</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`relative w-full h-full ${className || ''}`}>
      <Canvas
        ref={canvasRef}
        camera={{
          position: viewMode.camera.position.toArray(),
          fov: 60,
          near: 0.1,
          far: 1000
        }}
        shadows
        onCreated={({ camera }) => {
          // Set up camera controls
          if (camera instanceof THREE.PerspectiveCamera) {
            camera.position.copy(viewMode.camera.position);
            camera.lookAt(viewMode.camera.target);
          }
        }}
      >
        <Suspense fallback={<LoadingFallback />}>
          <DragDropHandler>
            {/* Environment and Lighting */}
            <Environment preset="apartment" />
            <Lighting />
            
            {/* Grid */}
            {gridSettings.enabled && <Grid3D />}
            
            {/* Room */}
            <Room3D room={selectedRoom} />
            
            {/* Furniture */}
            {selectedRoom.furniture.map((furniture) => (
              <Furniture3D
                key={furniture.id}
                furniture={furniture}
                isSelected={selectedFurniture?.id === furniture.id}
              />
            ))}
            
            {/* Transform Controls */}
            {selectedFurniture && transformMode.type !== 'translate' && (
              <TransformControls
                furniture={selectedFurniture}
                mode={transformMode.type}
                space={transformMode.space}
                snapEnabled={transformMode.snapEnabled}
              />
            )}
          </DragDropHandler>
          
          {/* Camera Controls */}
          <OrbitControls
            enablePan={true}
            enableZoom={true}
            enableRotate={true}
            target={viewMode.camera.target.toArray()}
            onChange={(event) => {
              if (event?.target) {
                const controls = event.target as any;
                const position = new Vector3().fromArray(controls.object.position.toArray());
                const target = new Vector3().fromArray(controls.target.toArray());
                setCameraPosition(position, target);
              }
            }}
            minPolarAngle={Math.PI / 6}
            maxPolarAngle={Math.PI - Math.PI / 6}
            minDistance={1}
            maxDistance={20}
          />
          
          {/* Perspective Camera for better control */}
          <PerspectiveCamera
            makeDefault
            position={viewMode.camera.position.toArray()}
            fov={60}
            near={0.1}
            far={1000}
          />
        </Suspense>
      </Canvas>
      
      {/* Error Display */}
      {useRoomPlannerStore.getState().error && (
        <div className="absolute top-4 right-4 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          {useRoomPlannerStore.getState().error}
        </div>
      )}
    </div>
  );
};
