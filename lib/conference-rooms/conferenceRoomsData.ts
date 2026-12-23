/**
 * Mock Conference Rooms Data
 *
 * Labels Reference:
 * 1: West Campus, 2: Executive, 3: All Hands
 * 4: Building A (→ West Campus), 5: Department (→ Executive)
 * 6: Floor 1 (→ Building A), 7: Team Room (→ Department)
 * 8: North Wing (→ Floor 1), 9: Focus Pod (→ Team Room)
 */

import type { ConferenceRoom } from './types';

export const conferenceRoomsData: ConferenceRoom[] = [
  {
    id: 1,
    name: 'Strawberry',
    buildingName: 'KennedyA',
    labels: [4, 1], // Building A, West Campus
    capacity: 40,
    hasProjector: true,
    hasTv: true,
  },
  {
    id: 2,
    name: 'Blueberry',
    buildingName: 'KennedyA',
    labels: [3, 2], // All Hands, Executive
    capacity: 12,
    hasProjector: true,
    hasTv: false,
  },
  {
    id: 3,
    name: 'Raspberry',
    buildingName: 'KennedyB',
    labels: [4], // Building A
    capacity: 25,
    hasProjector: false,
    hasTv: true,
  },
  {
    id: 4,
    name: 'Blackberry',
    buildingName: 'KennedyB',
    labels: [1], // West Campus
    capacity: 50,
    hasProjector: true,
    hasTv: true,
  },
  {
    id: 5,
    name: 'Cranberry',
    buildingName: 'LincolnA',
    labels: [5, 2], // Department, Executive
    capacity: 8,
    hasProjector: false,
    hasTv: false,
  },
  {
    id: 6,
    name: 'Mulberry',
    buildingName: 'LincolnA',
    labels: [3], // All Hands
    capacity: 15,
    hasProjector: true,
    hasTv: true,
  },
  {
    id: 7,
    name: 'Elderberry',
    buildingName: 'LincolnB',
    labels: [], // No labels
    capacity: 20,
    hasProjector: false,
    hasTv: true,
  },
  {
    id: 8,
    name: 'Gooseberry',
    buildingName: 'LincolnB',
    labels: [5], // Department
    capacity: 6,
    hasProjector: false,
    hasTv: false,
  },
  {
    id: 9,
    name: 'Boysenberry',
    buildingName: 'WashingtonA',
    labels: [6], // Floor 1 (grandchild of West Campus)
    capacity: 100,
    hasProjector: true,
    hasTv: true,
  },
  {
    id: 10,
    name: 'Acai',
    buildingName: 'WashingtonA',
    labels: [7], // Team Room (grandchild of Executive)
    capacity: 4,
    hasProjector: false,
    hasTv: false,
  },
  {
    id: 11,
    name: 'Dragonfruit',
    buildingName: 'WashingtonB',
    labels: [8], // North Wing (great-grandchild of West Campus)
    capacity: 200,
    hasProjector: true,
    hasTv: true,
  },
  {
    id: 12,
    name: 'Lychee',
    buildingName: 'WashingtonB',
    labels: [9], // Focus Pod (great-grandchild of Executive)
    capacity: 2,
    hasProjector: false,
    hasTv: false,
  },
];
