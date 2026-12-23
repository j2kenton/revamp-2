/**
 * Conference Room Utility Functions
 *
 * Helpers for label hierarchy traversal and capacity aggregation.
 */

import type { ConferenceRoom, Label, LabelCapacity } from './types';

/**
 * Get all descendant label IDs for a given label (recursive)
 * @param labelId - The parent label ID
 * @param labels - Array of all labels
 * @returns Array of descendant label IDs (not including the parent itself)
 */
export function getDescendantIds(
  labelId: number,
  labels: Label[],
  // Labels already on the path from the top: a hierarchy with a cycle (a label
  // that is its own ancestor) would otherwise recurse until the stack overflows.
  visited: Set<number> = new Set([labelId]),
): number[] {
  const descendants: number[] = [];

  // Find direct children
  const children = labels.filter((label) => label.parentId === labelId);

  for (const child of children) {
    if (visited.has(child.id)) continue;
    visited.add(child.id);
    descendants.push(child.id);
    // Recursively get descendants of this child
    descendants.push(...getDescendantIds(child.id, labels, visited));
  }

  return descendants;
}

/**
 * Build a map of each label ID to all its descendant IDs
 * @param labels - Array of all labels
 * @returns Map of label ID to array of descendant IDs
 */
export function buildLabelDescendantsMap(
  labels: Label[],
): Map<number, number[]> {
  const map = new Map<number, number[]>();

  for (const label of labels) {
    map.set(label.id, getDescendantIds(label.id, labels));
  }

  return map;
}

/**
 * Check if a room is associated with a label
 * A room is associated if it has the label directly OR has any descendant of the label
 * @param room - The conference room
 * @param labelId - The label ID to check
 * @param descendantsMap - Map of label ID to descendant IDs
 * @returns True if the room is associated with the label
 */
export function isRoomAssociatedWithLabel(
  room: ConferenceRoom,
  labelId: number,
  descendantsMap: Map<number, number[]>,
): boolean {
  if (!room.labels || room.labels.length === 0) {
    return false;
  }

  // Check if room has the label directly
  if (room.labels.includes(labelId)) {
    return true;
  }

  // Check if room has any descendant of the label
  const descendants = descendantsMap.get(labelId) ?? [];
  return room.labels.some((roomLabelId) => descendants.includes(roomLabelId));
}

/**
 * Calculate total capacity for each label
 * @param rooms - Array of conference rooms
 * @param labels - Array of labels
 * @returns Array of label capacities for use with BarGraph
 */
export function calculateCapacityByLabel(
  rooms: ConferenceRoom[],
  labels: Label[],
): LabelCapacity[] {
  const descendantsMap = buildLabelDescendantsMap(labels);
  const capacities: LabelCapacity[] = [];

  for (const label of labels) {
    let totalCapacity = 0;

    for (const room of rooms) {
      if (isRoomAssociatedWithLabel(room, label.id, descendantsMap)) {
        totalCapacity += room.capacity;
      }
    }

    capacities.push({
      id: label.id,
      label: label.name,
      value: totalCapacity,
    });
  }

  return capacities;
}

/**
 * Filter capacity data to only include selected labels
 * @param capacities - Full array of label capacities
 * @param selectedLabelIds - Ids of the selected labels (empty = show all). By id,
 *   not name, because two branches can each have a label with the same name.
 * @returns Filtered array of label capacities
 */
export function filterCapacitiesBySelection(
  capacities: LabelCapacity[],
  selectedLabelIds: number[],
): LabelCapacity[] {
  if (selectedLabelIds.length === 0) {
    return capacities;
  }

  return capacities.filter((capacity) =>
    selectedLabelIds.includes(capacity.id),
  );
}

/**
 * A name to show for each label. Unique names are shown as they are; a name
 * that appears more than once gets its ancestor path, e.g.
 * "Floor 1 (West Campus / Building A)", and the label id if even that repeats.
 * @param labels - Array of all labels
 * @returns Map of label ID to display name
 */
export function getLabelDisplayNames(labels: Label[]): Map<number, string> {
  const byId = new Map(labels.map((label) => [label.id, label]));
  const count = (values: string[]) => {
    const counts = new Map<string, number>();
    for (const v of values) counts.set(v, (counts.get(v) ?? 0) + 1);
    return counts;
  };

  const ancestorPath = (label: Label): string => {
    const names: string[] = [];
    const seen = new Set<number>([label.id]);
    let parent = label.parentId === null ? undefined : byId.get(label.parentId);
    while (parent && !seen.has(parent.id)) {
      seen.add(parent.id);
      names.unshift(parent.name);
      parent = parent.parentId === null ? undefined : byId.get(parent.parentId);
    }
    return names.join(' / ');
  };

  const nameCounts = count(labels.map((label) => label.name));
  const withPath = new Map<number, string>();
  for (const label of labels) {
    const path = ancestorPath(label);
    withPath.set(
      label.id,
      (nameCounts.get(label.name) ?? 0) > 1 && path
        ? `${label.name} (${path})`
        : label.name,
    );
  }

  const pathCounts = count([...withPath.values()]);
  const names = new Map<number, string>();
  for (const label of labels) {
    const name = withPath.get(label.id) ?? label.name;
    names.set(
      label.id,
      (pathCounts.get(name) ?? 0) > 1 ? `${name} #${label.id}` : name,
    );
  }
  return names;
}
