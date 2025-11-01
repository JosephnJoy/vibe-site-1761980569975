import React from 'react';
import type { SimulationNodeDatum } from 'd3-force';

export interface CoreModel {
  id: string;
  name: string;
}

export interface Zone {
  id: string;
  name: string;
  color: string;
}

export interface Application {
  id: string;
  name: string;
  size: number;
  zones: string[];
  core: string;
  description: string;
}

export interface Workflow {
  id: string;
  name: string;
  steps: string[];
}

// FIX: Explicitly defined d3-force properties on AppNode to resolve TypeScript errors.
// The properties 'x', 'y', 'fx', 'fy', etc., were not being correctly inferred
// from the extended SimulationNodeDatum type in the project's environment.
export interface AppNode extends Application, SimulationNodeDatum {
  zoneData: Zone[];
  // Fix: Explicitly define d3-force properties to resolve type errors.
  x?: number;
  y?: number;
  fx?: number | null;
  fy?: number | null;
}

export interface TooltipData {
  x: number;
  y: number;
  content: React.ReactNode;
}