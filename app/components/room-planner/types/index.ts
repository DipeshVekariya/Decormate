
import { Vector3, Euler } from 'three';

export interface FurnitureItem {
  id: string;
  name: string;
  description: string;
  price: string;
  image: string;
  category: 'living' | 'bedroom' | 'kitchen' | 'bathroom';
  dimensions: {
    width: number;
    height: number;
    depth: number;
  };
  position: Vector3;
  rotation: Euler;
  scale: Vector3;
  modelUrl?: string;
  materials?: MaterialVariant[];
  placementRules?: PlacementRule[];
}

export interface MaterialVariant {
  id: string;
  name: string;
  type: 'albedo' | 'normal' | 'roughness' | 'ao';
  url: string;
}

export interface PlacementRule {
  type: 'wall' | 'floor' | 'ceiling' | 'corner';
  offset?: number;
  constraints?: string[];
}

export interface Wall {
  id: string;
  start: Vector3;
  end: Vector3;
  height: number;
  thickness: number;
  material: string;
  openings: Opening[];
}

export interface Opening {
  id: string;
  type: 'door' | 'window';
  position: Vector3;
  width: number;
  height: number;
  depth: number;
}

export interface Room {
  id: string;
  name: string;
  type: 'living' | 'bedroom' | 'kitchen' | 'bathroom' | 'office';
  walls: Wall[];
  floor: {
    material: string;
    texture: string;
  };
  ceiling: {
    material: string;
    texture: string;
  };
  furniture: FurnitureItem[];
}

export interface Project {
  id: string;
  name: string;
  rooms: Room[];
  createdAt: Date;
  updatedAt: Date;
  thumbnail?: string;
}

export interface ViewMode {
  type: '2d' | '3d' | 'first-person';
  camera: {
    position: Vector3;
    target: Vector3;
  };
}

export interface GridSettings {
  enabled: boolean;
  size: number;
  snapEnabled: boolean;
  snapSize: number;
}

export interface TransformMode {
  type: 'translate' | 'rotate' | 'scale';
  space: 'world' | 'local';
  snapEnabled: boolean;
}

export interface RoomPlannerState {
  currentProject: Project | null;
  selectedRoom: Room | null;
  selectedFurniture: FurnitureItem | null;
  viewMode: ViewMode;
  gridSettings: GridSettings;
  transformMode: TransformMode;
  isEditing: boolean;
  isLoading: boolean;
  error: string | null;
}

export interface CatalogItem {
  id: string;
  name: string;
  category: string;
  thumbnail: string;
  modelUrl: string;
  dimensions: {
    width: number;
    height: number;
    depth: number;
  };
  price: number;
  materials: MaterialVariant[];
  tags: string[];
}

export interface DragState {
  isDragging: boolean;
  dragItem: CatalogItem | null;
  dragPosition: Vector3 | null;
  isValidPosition: boolean;
}
