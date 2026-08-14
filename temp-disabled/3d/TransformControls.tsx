import React, { useRef, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { TransformControls as DreiTransformControls } from '@react-three/drei';
import { TransformControls as ThreeTransformControls } from 'three';
import * as THREE from 'three';
import { FurnitureItem } from '../../types';
import { useRoomPlannerStore } from '../../store/roomPlannerStore';

interface TransformControlsProps {
  furniture: FurnitureItem;
  mode: 'translate' | 'rotate' | 'scale';
  space: 'world' | 'local';
  snapEnabled: boolean;
}

export const TransformControls: React.FC<TransformControlsProps> = ({
  furniture,
  mode,
  space,
  snapEnabled
}) => {
  const controlsRef = useRef<ThreeTransformControls>(null);
  const { camera, gl } = useThree();
  const { updateFurniture, gridSettings } = useRoomPlannerStore();
  
  useEffect(() => {
    if (controlsRef.current) {
      controlsRef.current.addEventListener('change', handleChange);
      controlsRef.current.addEventListener('dragging-changed', handleDragChange);
      
      return () => {
        if (controlsRef.current) {
          controlsRef.current.removeEventListener('change', handleChange);
          controlsRef.current.removeEventListener('dragging-changed', handleDragChange);
        }
      };
    }
  }, [furniture.id]);
  
  const handleChange = () => {
    if (!controlsRef.current) return;
    
    const object = controlsRef.current.object;
    
    if (mode === 'translate') {
      const position = object.position.clone();
      if (snapEnabled) {
        position.x = Math.round(position.x / gridSettings.snapSize) * gridSettings.snapSize;
        position.z = Math.round(position.z / gridSettings.snapSize) * gridSettings.snapSize;
      }
      updateFurniture(furniture.id, { position });
    } else if (mode === 'rotate') {
      const rotation = object.rotation.clone();
      if (snapEnabled) {
        rotation.y = Math.round(rotation.y / (Math.PI / 12)) * (Math.PI / 12); // 15 degree snaps
      }
      updateFurniture(furniture.id, { rotation });
    } else if (mode === 'scale') {
      updateFurniture(furniture.id, { scale: object.scale.clone() });
    }
  };
  
  const handleDragChange = (event: any) => {
    if (controlsRef.current) {
      gl.domElement.style.cursor = event.value ? 'grabbing' : 'grab';
    }
  };
  
  useFrame(() => {
    if (controlsRef.current) {
      controlsRef.current.updateMatrixWorld();
    }
  });
  
  return (
    <DreiTransformControls
      ref={controlsRef}
      object={furniture as any}
      mode={mode}
      space={space}
      size={1}
      translationSnap={snapEnabled ? gridSettings.snapSize : undefined}
      rotationSnap={snapEnabled ? Math.PI / 12 : undefined} // 15 degrees
      scaleSnap={snapEnabled ? 0.1 : undefined}
      showX={true}
      showY={false} // Disable Y translation for furniture
      showZ={true}
      enabled={true}
    />
  );
};
