/**
 * Mock Labels Data
 *
 * Hierarchy (4 levels deep):
 * - West Campus (1)
 *   - Building A (4)
 *     - Floor 1 (6)
 *       - North Wing (8)
 * - Executive (2)
 *   - Department (5)
 *     - Team Room (7)
 *       - Focus Pod (9)
 * - All Hands (3)
 */

import type { Label } from './types';

export const labelsData: Label[] = [
  {
    id: 1,
    name: 'West Campus',
    parentId: null,
  },
  {
    id: 2,
    name: 'Executive',
    parentId: null,
  },
  {
    id: 3,
    name: 'All Hands',
    parentId: null,
  },
  {
    id: 4,
    name: 'Building A',
    parentId: 1,
  },
  {
    id: 5,
    name: 'Department',
    parentId: 2,
  },
  {
    id: 6,
    name: 'Floor 1',
    parentId: 4,
  },
  {
    id: 7,
    name: 'Team Room',
    parentId: 5,
  },
  {
    id: 8,
    name: 'North Wing',
    parentId: 6,
  },
  {
    id: 9,
    name: 'Focus Pod',
    parentId: 7,
  },
];
