import React from 'react';
import { useThree } from '@react-three/fiber';
import { useRoomPlannerStore } from '../store/roomPlannerStore';

export const Lighting: React.FC = () => {
  const { selectedRoom } = useRoomPlannerStore();
  
  return (
    <>
      {/* Ambient Light - Base lighting */}
      <ambientLight intensity={0.4} color="#ffffff" />
      
      {/* Main Directional Light - Sun simulation */}
      <directionalLight
        position={[10, 10, 5]}
        intensity={1.0}
        color="#ffffff"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-far={50}
        shadow-camera-left={-10}
        shadow-camera-right={10}
        shadow-camera-top={10}
        shadow-camera-bottom={-10}
        shadow-bias={-0.0001}
      />
      
      {/* Fill Light - Soft shadows */}
      <directionalLight
        position={[-5, 5, -5]}
        intensity={0.3}
        color="#ffffff"
      />
      
      {/* Room-specific lighting based on room type */}
      {selectedRoom && (
        <>
          {selectedRoom.type === 'living' && (
            <>
              {/* Living room accent lights */}
              <pointLight
                position={[0, 2, 0]}
                intensity={0.5}
                color="#fff8e1"
                distance={8}
                decay={2}
              />
            </>
          )}
          
          {selectedRoom.type === 'bedroom' && (
            <>
              {/* Bedroom bedside lighting */}
              <pointLight
                position={[-1.5, 1, 0]}
                intensity={0.4}
                color="#fff8e1"
                distance={4}
                decay={2}
              />
              <pointLight
                position={[1.5, 1, 0]}
                intensity={0.4}
                color="#fff8e1"
                distance={4}
                decay={2}
              />
            </>
          )}
          
          {selectedRoom.type === 'kitchen' && (
            <>
              {/* Kitchen under-cabinet lighting */}
              <pointLight
                position={[0, 2.2, -2]}
                intensity={0.6}
                color="#ffffff"
                distance={6}
                decay={2}
              />
              <pointLight
                position={[-1.5, 2.2, -2]}
                intensity={0.6}
                color="#ffffff"
                distance={6}
                decay={2}
              />
              <pointLight
                position={[1.5, 2.2, -2]}
                intensity={0.6}
                color="#ffffff"
                distance={6}
                decay={2}
              />
            </>
          )}
          
          {selectedRoom.type === 'bathroom' && (
            <>
              {/* Bathroom vanity lighting */}
              <pointLight
                position={[0, 2, -1.5]}
                intensity={0.8}
                color="#ffffff"
                distance={5}
                decay={2}
              />
              {/* Shower lighting */}
              <pointLight
                position={[0, 2, 1.5]}
                intensity={0.4}
                color="#ffffff"
                distance={3}
                decay={2}
              />
            </>
          )}
        </>
      )}
      
      {/* Hemisphere Light - Sky and ground colors */}
      <hemisphereLight
        skyColor="#87CEEB"
        groundColor="#8B4513"
        intensity={0.2}
      />
    </>
  );
};
