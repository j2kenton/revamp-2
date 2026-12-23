/**
 * Conference Rooms Module Index
 */

export { getConferenceRooms, getLabels } from './api';
export {
  getDescendantIds,
  buildLabelDescendantsMap,
  isRoomAssociatedWithLabel,
  calculateCapacityByLabel,
  filterCapacitiesBySelection,
  getLabelDisplayNames,
} from './utils';
export type { ConferenceRoom, Label, LabelCapacity } from './types';
