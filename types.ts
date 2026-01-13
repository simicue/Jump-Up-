
export enum GameState {
  START = 'START',
  PLAYING = 'PLAYING',
  GAME_OVER = 'GAME_OVER',
  SHOP = 'SHOP',
  PAUSED = 'PAUSED'
}

export enum PlatformType {
  NORMAL = 'NORMAL',
  MOVING = 'MOVING',
  BREAKABLE = 'BREAKABLE'
}

export type Rarity = 'common' | 'rare' | 'epic' | 'legendary';
export type Language = 'en' | 'es' | 'ja';

export interface Platform {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  type: PlatformType;
  direction: number;
  isBroken: boolean;
  hasCoin: boolean;
}

export interface Obstacle {
  id: string;
  x: number;
  y: number;
  radius: number;
  vx: number;
}

export interface Player {
  x: number;
  y: number;
  width: number;
  height: number;
  vx: number;
  vy: number;
}

export interface ShopItem {
  id: string;
  name: string;
  price: number;
  type: 'skin' | 'bg' | 'premium' | 'utility';
  color: string;
  owned: boolean;
  rarity?: Rarity;
  description?: string;
}
