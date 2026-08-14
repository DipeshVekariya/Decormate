import React, { useMemo } from 'react';
import { useLoader } from '@react-three/fiber';
import { TextureLoader } from 'three';
import { Room } from '../../types';

interface Room3DProps {
  room: Room;
}

export const Room3D: React.FC<Room3DProps> = ({ room }) => {
  // Load textures for floor and walls
  const floorTexture = useLoader(TextureLoader, `/textures/${room.floor.texture}.jpg`);
  const ceilingTexture = useLoader(TextureLoader, `/textures/ceiling-white.jpg`);
  
  // Calculate room dimensions from walls
  const roomBounds = useMemo(() => {
    if (room.walls.length === 0) {
      // Default room if no walls
      return {
        minX: -2, maxX: 2,
        minZ: -2, maxZ: 2,
        width: 4, depth: 4
      };
    }
    
    let minX = Infinity, maxX = -Infinity;
    let minZ = Infinity, maxZ = -Infinity;
    
    room.walls.forEach(wall => {
      minX = Math.min(minX, wall.start.x, wall.end.x);
      maxX = Math.max(maxX, wall.start.x, wall.end.x);
      minZ = Math.min(minZ, wall.start.z, wall.end.z);
      maxZ = Math.max(maxZ, wall.start.z, wall.end.z);
    });
    
    return {
      minX, maxX, minZ, maxZ,
      width: maxX - minX,
      depth: maxZ - minZ
    };
  }, [room.walls]);
  
  const roomHeight = room.walls[0]?.height || 2.7;
  
  return (
    <group>
      {/* Floor */}
      <mesh position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[roomBounds.width, roomBounds.depth]} />
        <meshStandardMaterial map={floorTexture} />
      </mesh>
      
      {/* Ceiling */}
      <mesh position={[0, roomHeight, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[roomBounds.width, roomBounds.depth]} />
        <meshStandardMaterial map={ceilingTexture} />
      </mesh>
      
      {/* Walls */}
      {room.walls.map((wall) => (
        <Wall3D key={wall.id} wall={wall} />
      ))}
    </group>
  );
};

interface Wall3DProps {
  wall: any;
}

const Wall3D: React.FC<Wall3DProps> = ({ wall }) => {
  const wallLength = wall.start.distanceTo(wall.end);
  const wallCenter = wall.start.clone().add(wall.end).multiplyScalar(0.5);
  
  // Calculate wall rotation
  const direction = wall.end.clone().sub(wall.start).normalize();
  const angle = Math.atan2(direction.x, direction.z);
  
  return (
    <group>
      {/* Main wall */}
      <mesh 
        position={[wallCenter.x, wall.height / 2, wallCenter.z]}
        rotation={[0, angle, 0]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[wallLength, wall.height, wall.thickness]} />
        <meshStandardMaterial color="#f5f5f5" />
      </mesh>
      
      {/* Wall openings (doors/windows) */}
      {wall.openings.map((opening: any) => (
        <Opening3D key={opening.id} opening={opening} wall={wall} />
      ))}
    </group>
  );
};

interface Opening3DProps {
  opening: any;
  wall: any;
}

const Opening3D: React.FC<Opening3DProps> = ({ opening, wall }) => {
  return (
    <mesh 
      position={[opening.position.x, opening.position.y + opening.height / 2, opening.position.z]}
      castShadow
      receiveShadow
    >
      <boxGeometry args={[opening.width, opening.height, opening.depth]} />
      <meshStandardMaterial 
        color={opening.type === 'door' ? '#8B4513' : '#87CEEB'}
        transparent
        opacity={opening.type === 'window' ? 0.7 : 1}
      />
    </mesh>
  );
};
