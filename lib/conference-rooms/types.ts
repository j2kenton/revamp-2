/**
 * Conference Room Types
 */

export interface ConferenceRoom {
  id: number;
  name: string;
  buildingName: string;
  labels?: number[];
  capacity: number;
  hasProjector: boolean;
  hasTv: boolean;
}

export interface Label {
  id: number;
  name: string;
  parentId: number | null;
}

export interface LabelCapacity {
  /** The label's id: names can repeat in different branches. */
  id: number;
  label: string;
  value: number;
}
