/**
 * Conference Room Capacity Graph Component
 *
 * Displays a bar graph of total room capacity aggregated by label,
 * with filtering via multi-select dropdown.
 */

'use client';

import * as React from 'react';
import { BarGraph } from '@/components/ui/BarGraph';
import { Select, type SelectOption } from '@/components/ui/Select';
import {
  getConferenceRooms,
  getLabels,
  calculateCapacityByLabel,
  filterCapacitiesBySelection,
  getLabelDisplayNames,
  type ConferenceRoom,
  type Label,
} from '@/lib/conference-rooms';
import styles from './ConferenceRoomCapacityGraph.module.css';

const GRAPH_COLORS = [
  '#6366f1', // Indigo
  '#8b5cf6', // Violet
  '#ec4899', // Pink
  '#f43f5e', // Rose
  '#f97316', // Orange
  '#eab308', // Yellow
  '#22c55e', // Green
  '#14b8a6', // Teal
  '#06b6d4', // Cyan
  '#3b82f6', // Blue
];

export const ConferenceRoomCapacityGraph: React.FC = () => {
  const [rooms, setRooms] = React.useState<ConferenceRoom[]>([]);
  const [labels, setLabels] = React.useState<Label[]>([]);
  const [selectedLabels, setSelectedLabels] = React.useState<string[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  // Fetch data on mount
  React.useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const [roomsData, labelsData] = await Promise.all([
          getConferenceRooms(),
          getLabels(),
        ]);
        setRooms(roomsData);
        setLabels(labelsData);
      } catch {
        setError('Failed to load data');
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  // Calculate capacity data
  const allCapacities = React.useMemo(() => {
    // No rooms is fine: every label then totals zero.
    return calculateCapacityByLabel(rooms, labels);
  }, [rooms, labels]);

  // Filter by selection
  const filteredCapacities = React.useMemo(() => {
    return filterCapacitiesBySelection(
      allCapacities,
      selectedLabels.map(Number),
    );
  }, [allCapacities, selectedLabels]);

  // One display name per label id, used by the filter, the chart and the
  // legend alike, so labels that share a name can be told apart everywhere.
  const displayNames = React.useMemo(
    () => getLabelDisplayNames(labels),
    [labels],
  );

  // Create select options from labels (values are label ids as strings)
  const selectOptions: SelectOption[] = React.useMemo(() => {
    return labels.map((label) => ({
      value: String(label.id),
      label: displayNames.get(label.id) ?? label.name,
    }));
  }, [labels, displayNames]);

  // Convert to BarGraph data format
  const graphData = React.useMemo(() => {
    return filteredCapacities.map((capacity) => ({
      label: displayNames.get(capacity.id) ?? capacity.label,
      value: capacity.value,
    }));
  }, [filteredCapacities, displayNames]);

  if (isLoading) {
    return (
      <div className={styles.container}>
        <div className={styles.loading} role="status" aria-label="Loading">
          <div className={styles.spinner} />
          <span>Loading conference rooms...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.container}>
        <div className={styles.error} role="alert">
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h2 className={styles.title}>Total Capacity by Label</h2>
        <Select
          options={selectOptions}
          selectedValues={selectedLabels}
          onChange={setSelectedLabels}
          placeholder="Filter labels..."
          id="label-filter"
        />
      </div>

      <div className={styles.graphContainer}>
        <BarGraph
          data={graphData}
          width="600px"
          height="400px"
          colorsPalette={GRAPH_COLORS}
        />
      </div>

      <div className={styles.legend}>
        {filteredCapacities.map((capacity, index) => (
          <div key={capacity.id} className={styles.legendItem}>
            <span
              className={styles.legendColor}
              style={{
                backgroundColor: GRAPH_COLORS[index % GRAPH_COLORS.length],
              }}
            />
            <span className={styles.legendLabel}>
              {displayNames.get(capacity.id) ?? capacity.label}:{' '}
              {capacity.value} seats
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
