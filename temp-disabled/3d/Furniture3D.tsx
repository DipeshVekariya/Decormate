import React, { useRef, useState } from 'react';
import { useFrame, useLoader } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import { Mesh, Vector3, Euler } from 'three';
import { FurnitureItem } from '../../types';
import { useRoomPlannerStore } from '../../store/roomPlannerStore';

interface Furniture3DProps {
  furniture: FurnitureItem;
  isSelected: boolean;
}

export const Furniture3D: React.FC<Furniture3DProps> = ({ furniture, isSelected }) => {
  const meshRef = useRef<Mesh>(null);
  const [hovered, setHovered] = useState(false);
  const { selectFurniture, moveFurniture, isDragging } = useRoomPlannerStore();
  
  // Load 3D model if available, otherwise use placeholder geometry
  let model = null;
  try {
    if (furniture.modelUrl) {
      model = useGLTF(furniture.modelUrl);
    }
  } catch (error) {
    console.warn(`Failed to load model: ${furniture.modelUrl}`, error);
  }
  
  // Animation for selected/hovered state
  useFrame((state) => {
    if (meshRef.current) {
      if (isSelected || hovered) {
        meshRef.current.position.y = furniture.position.y + Math.sin(state.clock.elapsedTime * 2) * 0.02;
      } else {
        meshRef.current.position.y = furniture.position.y;
      }
    }
  });
  
  const handleClick = (event: any) => {
    event.stopPropagation();
    selectFurniture(furniture.id);
  };
  
  const handlePointerOver = () => {
    setHovered(true);
    document.body.style.cursor = 'pointer';
  };
  
  const handlePointerOut = () => {
    setHovered(false);
    document.body.style.cursor = 'default';
  };
  
  const getFurnitureGeometry = () => {
    const { width, height, depth } = furniture.dimensions;
    
    switch (furniture.category) {
      case 'living':
        if (furniture.name.toLowerCase().includes('sofa')) {
          return <boxGeometry args={[width, height * 0.8, depth]} />;
        } else if (furniture.name.toLowerCase().includes('table')) {
          return <boxGeometry args={[width, height * 0.1, depth]} />;
        } else if (furniture.name.toLowerCase().includes('chair')) {
          return <boxGeometry args={[width * 0.8, height, depth * 0.8]} />;
        }
        break;
      case 'bedroom':
        if (furniture.name.toLowerCase().includes('bed')) {
          return <boxGeometry args={[width, height * 0.3, depth]} />;
        } else if (furniture.name.toLowerCase().includes('nightstand')) {
          return <boxGeometry args={[width, height, depth]} />;
        } else if (furniture.name.toLowerCase().includes('dresser')) {
          return <boxGeometry args={[width, height, depth]} />;
        }
        break;
      case 'kitchen':
        if (furniture.name.toLowerCase().includes('stool')) {
          return <cylinderGeometry args={[0.2, 0.2, height, 8]} />;
        } else if (furniture.name.toLowerCase().includes('island')) {
          return <boxGeometry args={[width, height, depth]} />;
        } else if (furniture.name.toLowerCase().includes('table')) {
          return <boxGeometry args={[width, height * 0.1, depth]} />;
        }
        break;
      case 'bathroom':
        if (furniture.name.toLowerCase().includes('vanity')) {
          return <boxGeometry args={[width, height, depth]} />;
        } else if (furniture.name.toLowerCase().includes('tower')) {
          return <boxGeometry args={[width, height, depth]} />;
        } else if (furniture.name.toLowerCase().includes('mirror')) {
          return <boxGeometry args={[width, height, depth * 0.1]} />;
        }
        break;
    }
    
    // Default geometry
    return <boxGeometry args={[width, height, depth]} />;
  };
  
  const getFurnitureMaterial = () => {
    const baseColor = getCategoryColor(furniture.category);
    const opacity = isDragging && !isSelected ? 0.5 : 1;
    
    return (
      <meshStandardMaterial
        color={baseColor}
        opacity={opacity}
        transparent={opacity < 1}
        roughness={0.7}
        metalness={0.1}
      />
    );
  };
  
  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'living': return '#8B4513'; // Brown
      case 'bedroom': return '#4169E1'; // Royal Blue
      case 'kitchen': return '#FF6347'; // Tomato
      case 'bathroom': return '#20B2AA'; // Light Sea Green
      default: return '#696969'; // Dim Gray
    }
  };
  
  return (
    <group
      position={furniture.position.toArray()}
      rotation={furniture.rotation.toArray()}
      scale={furniture.scale.toArray()}
    >
      {/* Selection outline */}
      {isSelected && (
        <mesh position={[0, furniture.dimensions.height / 2 + 0.1, 0]}>
          <boxGeometry args={[
            furniture.dimensions.width + 0.2,
            0.1,
            furniture.dimensions.depth + 0.2
          ]} />
          <meshBasicMaterial color="#00ff00" transparent opacity={0.5} />
        </mesh>
      )}
      
      {/* Main furniture mesh */}
      <mesh
        ref={meshRef}
        onClick={handleClick}
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
        castShadow
        receiveShadow
      >
        {model ? (
          <primitive object={model.scene} />
        ) : (
          <>
            {getFurnitureGeometry()}
            {getFurnitureMaterial()}
          </>
        )}
      </mesh>
      
      {/* Hover effect */}
      {hovered && !isSelected && (
        <mesh position={[0, furniture.dimensions.height / 2 + 0.05, 0]}>
          <boxGeometry args={[
            furniture.dimensions.width + 0.1,
            0.05,
            furniture.dimensions.depth + 0.1
          ]} />
          <meshBasicMaterial color="#ffff00" transparent opacity={0.3} />
        </mesh>
      )}
      
      {/* Furniture label */}
      {isSelected && (
        <mesh position={[0, furniture.dimensions.height + 0.5, 0]}>
          <planeGeometry args={[2, 0.3]} />
          <meshBasicMaterial color="#000000" transparent opacity={0.7} />
        </mesh>
      )}
    </group>
  );
};
