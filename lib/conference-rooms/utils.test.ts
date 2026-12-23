/**
 * Unit tests for Conference Room utility functions
 */

import {
  getDescendantIds,
  buildLabelDescendantsMap,
  isRoomAssociatedWithLabel,
  calculateCapacityByLabel,
  filterCapacitiesBySelection,
  getLabelDisplayNames,
} from './utils';
import type { ConferenceRoom, Label } from './types';

describe('getDescendantIds', () => {
  const labels: Label[] = [
    { id: 1, name: 'Large', parentId: null },
    { id: 2, name: 'Small', parentId: null },
    { id: 3, name: 'Medium', parentId: null },
    { id: 4, name: 'X-Large', parentId: 1 }, // child of Large
    { id: 5, name: 'Tiny', parentId: 2 }, // child of Small
    { id: 6, name: 'XX-Large', parentId: 4 }, // child of X-Large (grandchild of Large)
    { id: 7, name: 'Micro', parentId: 5 }, // child of Tiny (grandchild of Small)
    { id: 8, name: 'XXX-Large', parentId: 6 }, // great-grandchild of Large
  ];

  it('returns empty array for labels with no children', () => {
    expect(getDescendantIds(3, labels)).toEqual([]);
    expect(getDescendantIds(8, labels)).toEqual([]); // leaf node
  });

  it('returns direct children for labels with only direct children', () => {
    // X-Large (4) has only XX-Large (6) as direct child, which has XXX-Large (8)
    const descendants = getDescendantIds(4, labels);
    expect(descendants).toContain(6);
    expect(descendants).toContain(8);
    expect(descendants).toHaveLength(2);
  });

  it('returns all descendants recursively for deep hierarchies', () => {
    // Large (1) -> X-Large (4) -> XX-Large (6) -> XXX-Large (8)
    const descendants = getDescendantIds(1, labels);
    expect(descendants).toContain(4); // child
    expect(descendants).toContain(6); // grandchild
    expect(descendants).toContain(8); // great-grandchild
    expect(descendants).toHaveLength(3);
  });

  it('handles two-level hierarchy correctly', () => {
    // Small (2) -> Tiny (5) -> Micro (7)
    const descendants = getDescendantIds(2, labels);
    expect(descendants).toContain(5); // child
    expect(descendants).toContain(7); // grandchild
    expect(descendants).toHaveLength(2);
  });
});

describe('buildLabelDescendantsMap', () => {
  const labels: Label[] = [
    { id: 1, name: 'Large', parentId: null },
    { id: 2, name: 'X-Large', parentId: 1 },
    { id: 3, name: 'XX-Large', parentId: 2 },
  ];

  it('builds a map with descendants for each label', () => {
    const map = buildLabelDescendantsMap(labels);

    expect(map.get(1)).toEqual([2, 3]); // Large has X-Large and XX-Large
    expect(map.get(2)).toEqual([3]); // X-Large has XX-Large
    expect(map.get(3)).toEqual([]); // XX-Large has no children
  });
});

describe('isRoomAssociatedWithLabel', () => {
  const labels: Label[] = [
    { id: 1, name: 'Large', parentId: null },
    { id: 2, name: 'X-Large', parentId: 1 },
    { id: 3, name: 'XX-Large', parentId: 2 },
  ];
  const descendantsMap = buildLabelDescendantsMap(labels);

  it('returns true when room has the label directly', () => {
    const room: ConferenceRoom = {
      id: 1,
      name: 'Room A',
      buildingName: 'Building 1',
      labels: [1],
      capacity: 10,
      hasProjector: true,
      hasTv: false,
    };
    expect(isRoomAssociatedWithLabel(room, 1, descendantsMap)).toBe(true);
  });

  it('returns true when room has a descendant of the label', () => {
    const room: ConferenceRoom = {
      id: 1,
      name: 'Room A',
      buildingName: 'Building 1',
      labels: [3], // XX-Large (grandchild of Large)
      capacity: 10,
      hasProjector: true,
      hasTv: false,
    };
    // Room with XX-Large should be associated with Large
    expect(isRoomAssociatedWithLabel(room, 1, descendantsMap)).toBe(true);
    // Room with XX-Large should be associated with X-Large
    expect(isRoomAssociatedWithLabel(room, 2, descendantsMap)).toBe(true);
  });

  it('returns false when room has no labels', () => {
    const room: ConferenceRoom = {
      id: 1,
      name: 'Room A',
      buildingName: 'Building 1',
      labels: [],
      capacity: 10,
      hasProjector: true,
      hasTv: false,
    };
    expect(isRoomAssociatedWithLabel(room, 1, descendantsMap)).toBe(false);
  });

  it('returns false when room has unrelated labels', () => {
    const room: ConferenceRoom = {
      id: 1,
      name: 'Room A',
      buildingName: 'Building 1',
      labels: [3], // XX-Large
      capacity: 10,
      hasProjector: true,
      hasTv: false,
    };
    // XX-Large is NOT associated with a hypothetical label 99
    expect(isRoomAssociatedWithLabel(room, 99, descendantsMap)).toBe(false);
  });
});

describe('calculateCapacityByLabel', () => {
  const labels: Label[] = [
    { id: 1, name: 'Large', parentId: null },
    { id: 2, name: 'X-Large', parentId: 1 },
  ];

  it('aggregates capacity including descendant labels', () => {
    const rooms: ConferenceRoom[] = [
      {
        id: 1,
        name: 'Room A',
        buildingName: 'B1',
        labels: [1], // Large
        capacity: 50,
        hasProjector: true,
        hasTv: false,
      },
      {
        id: 2,
        name: 'Room B',
        buildingName: 'B1',
        labels: [2], // X-Large (child of Large)
        capacity: 100,
        hasProjector: true,
        hasTv: false,
      },
    ];

    const capacities = calculateCapacityByLabel(rooms, labels);

    // Large should include Room A (50) + Room B (100) = 150
    const largeCapacity = capacities.find((c) => c.label === 'Large');
    expect(largeCapacity?.value).toBe(150);

    // X-Large should only include Room B (100)
    const xLargeCapacity = capacities.find((c) => c.label === 'X-Large');
    expect(xLargeCapacity?.value).toBe(100);
  });

  it('handles three-level deep hierarchy', () => {
    const deepLabels: Label[] = [
      { id: 1, name: 'Parent', parentId: null },
      { id: 2, name: 'Child', parentId: 1 },
      { id: 3, name: 'Grandchild', parentId: 2 },
    ];

    const rooms: ConferenceRoom[] = [
      {
        id: 1,
        name: 'Room A',
        buildingName: 'B1',
        labels: [3], // Only has Grandchild label
        capacity: 25,
        hasProjector: true,
        hasTv: false,
      },
    ];

    const capacities = calculateCapacityByLabel(rooms, deepLabels);

    // Parent should include the room (via grandchild)
    expect(capacities.find((c) => c.label === 'Parent')?.value).toBe(25);
    // Child should include the room (via grandchild)
    expect(capacities.find((c) => c.label === 'Child')?.value).toBe(25);
    // Grandchild should include the room (direct)
    expect(capacities.find((c) => c.label === 'Grandchild')?.value).toBe(25);
  });
});

describe('labels that share a name', () => {
  // Two branches each have a "Floor 1".
  const labels: Label[] = [
    { id: 1, name: 'Building A', parentId: null },
    { id: 2, name: 'Building B', parentId: null },
    { id: 3, name: 'Floor 1', parentId: 1 },
    { id: 4, name: 'Floor 1', parentId: 2 },
  ];
  const rooms: ConferenceRoom[] = [
    {
      id: 1,
      name: 'R1',
      buildingName: 'A',
      labels: [3],
      capacity: 10,
      hasProjector: false,
      hasTv: false,
    },
    {
      id: 2,
      name: 'R2',
      buildingName: 'B',
      labels: [4],
      capacity: 30,
      hasProjector: false,
      hasTv: false,
    },
  ];

  it('keeps a separate total for each label id', () => {
    const capacities = calculateCapacityByLabel(rooms, labels);
    expect(capacities.find((c) => c.id === 3)?.value).toBe(10);
    expect(capacities.find((c) => c.id === 4)?.value).toBe(30);
  });

  it('selecting one of them returns only that one', () => {
    const capacities = calculateCapacityByLabel(rooms, labels);
    const selected = filterCapacitiesBySelection(capacities, [4]);
    expect(selected).toEqual([{ id: 4, label: 'Floor 1', value: 30 }]);
  });

  it('an empty selection returns every label', () => {
    const capacities = calculateCapacityByLabel(rooms, labels);
    expect(filterCapacitiesBySelection(capacities, [])).toHaveLength(4);
  });
});

describe('no rooms', () => {
  it('gives every label a total of zero', () => {
    const labels: Label[] = [
      { id: 1, name: 'Large', parentId: null },
      { id: 2, name: 'X-Large', parentId: 1 },
    ];
    expect(calculateCapacityByLabel([], labels)).toEqual([
      { id: 1, label: 'Large', value: 0 },
      { id: 2, label: 'X-Large', value: 0 },
    ]);
  });
});

describe('getLabelDisplayNames', () => {
  it('keeps unique names and adds the ancestor path to repeated ones', () => {
    const labels: Label[] = [
      { id: 1, name: 'West', parentId: null },
      { id: 2, name: 'East', parentId: null },
      { id: 3, name: 'Building A', parentId: 1 },
      { id: 4, name: 'Building A', parentId: 2 },
      { id: 5, name: 'Floor 1', parentId: 3 },
      { id: 6, name: 'Floor 1', parentId: 4 },
    ];
    const names = getLabelDisplayNames(labels);
    expect(names.get(1)).toBe('West');
    expect(names.get(3)).toBe('Building A (West)');
    expect(names.get(5)).toBe('Floor 1 (West / Building A)');
    expect(names.get(6)).toBe('Floor 1 (East / Building A)');
  });

  it('falls back to the id when even the paths match', () => {
    const labels: Label[] = [
      { id: 1, name: 'Floor 1', parentId: null },
      { id: 2, name: 'Floor 1', parentId: null },
    ];
    const names = getLabelDisplayNames(labels);
    expect(names.get(1)).toBe('Floor 1 #1');
    expect(names.get(2)).toBe('Floor 1 #2');
  });
});

describe('a hierarchy with a cycle', () => {
  it('does not recurse forever', () => {
    const labels: Label[] = [
      { id: 1, name: 'A', parentId: 2 },
      { id: 2, name: 'B', parentId: 1 },
      { id: 3, name: 'Self', parentId: 3 },
    ];
    expect(getDescendantIds(1, labels)).toEqual([2]);
    expect(getDescendantIds(3, labels)).toEqual([]);
    expect(() => calculateCapacityByLabel([], labels)).not.toThrow();
    expect(() => getLabelDisplayNames(labels)).not.toThrow();
  });
});
