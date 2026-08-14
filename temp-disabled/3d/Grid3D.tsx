import React from 'react';
import { Grid } from '@react-three/drei';
import { useRoomPlannerStore } from '../store/roomPlannerStore';

export const Grid3D: React.FC = () => {
  const { gridSettings } = useRoomPlannerStore();
  
  if (!gridSettings.enabled) return null;
  
  return (
    <Grid
      position={[0, 0, 0]}
      args={[20, 20]}
      cellSize={gridSettings.size}
      cellThickness={0.5}
      cellColor="#6f6f6f"
      sectionSize={gridSettings.size * 10}
      sectionThickness={1}
      sectionColor="#9d4edd"
      fadeDistance={25}
      fadeStrength={1}
      followCamera={false}
      infiniteGrid={true}
    />
  );
};
