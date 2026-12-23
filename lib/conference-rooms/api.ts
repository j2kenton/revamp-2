/**
 * Conference Room API Functions
 *
 * Simulates async API calls using Promise wrappers around static data.
 */

import { conferenceRoomsData } from './conferenceRoomsData';
import { labelsData } from './labelsData';
import type { ConferenceRoom, Label } from './types';

/**
 * Fetch all conference rooms
 * @returns Promise resolving to array of conference rooms
 */
export function getConferenceRooms(): Promise<ConferenceRoom[]> {
  return Promise.resolve(conferenceRoomsData);
}

/**
 * Fetch all labels
 * @returns Promise resolving to array of labels
 */
export function getLabels(): Promise<Label[]> {
  return Promise.resolve(labelsData);
}
