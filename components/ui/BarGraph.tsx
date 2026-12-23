import * as React from 'react';
import styles from './BarGraph.module.css';

export interface DataPoint {
  label: string;
  value: number;
}

export interface BarGraphProps {
  data: DataPoint[];
  width: string;
  height: string;
  colorsPalette: string[];
}

const DEFAULT_COLUMN_SPACING = 8;
const DEFAULT_MIN_BAR_HEIGHT = 5;
const DEFAULT_MIN_COLUMN_WIDTH = 15;
const GRAPH_PADDING = 5;

export const BarGraph: React.FC<BarGraphProps> = ({
  data,
  width,
  height,
  colorsPalette,
}) => {
  // Validate required props
  if (
    !width ||
    !height ||
    !colorsPalette ||
    !Array.isArray(colorsPalette) ||
    colorsPalette.length === 0
  ) {
    console.error(
      'BarGraph: Missing required props. width, height, and colorsPalette are required.',
    );
    return <div>BarGraph: Missing required props</div>;
  }

  // Parse dimensions from string props (e.g., "300px" -> 300)
  const containerWidth = parseInt(width.replace('px', ''), 10);
  const containerHeight = parseInt(height.replace('px', ''), 10);

  // Validate parsed dimensions
  if (
    isNaN(containerWidth) ||
    isNaN(containerHeight) ||
    containerWidth <= 0 ||
    containerHeight <= 0
  ) {
    console.error(
      'BarGraph: Invalid dimensions. Width and height must be valid pixel values (e.g., "300px").',
    );
    return <div>BarGraph: Invalid dimensions</div>;
  }

  // Calculate graph area (subtract padding)
  const graphAreaWidth = containerWidth - GRAPH_PADDING * 2;
  const graphAreaHeight = containerHeight - GRAPH_PADDING * 2;

  // Calculate layout values
  const columnCount = data.length;
  const totalSpacing = Math.max(0, (columnCount - 1) * DEFAULT_COLUMN_SPACING);
  const availableWidth = graphAreaWidth - totalSpacing;
  const columnWidth =
    columnCount > 0
      ? Math.max(DEFAULT_MIN_COLUMN_WIDTH, availableWidth / columnCount)
      : 0;

  // Find maximum value for proportional scaling
  const maxValue = Math.max(...data.map((d) => d.value), 0);

  // Calculate column heights
  const calculateColumnHeight = (value: number): number => {
    if (maxValue === 0) return DEFAULT_MIN_BAR_HEIGHT;
    const proportionalHeight = (value / maxValue) * graphAreaHeight;
    return Math.max(DEFAULT_MIN_BAR_HEIGHT, proportionalHeight);
  };

  // Get color for column
  const getColumnColor = (index: number): string => {
    return colorsPalette[index % colorsPalette.length];
  };

  return (
    <div
      data-testid="bar-graph-container"
      className={styles.container}
      style={{
        width: `${containerWidth}px`,
        height: `${containerHeight}px`,
        padding: `${GRAPH_PADDING}px`,
      }}
    >
      <div
        className={styles.chart}
        data-testid="bar-chart"
        style={{
          display: 'flex',
          alignItems: 'flex-end',
          gap: `${DEFAULT_COLUMN_SPACING}px`,
          height: '100%',
        }}
      >
        {data.map((dataPoint, index) => {
          const columnHeight = calculateColumnHeight(dataPoint.value);
          const columnColor = getColumnColor(index);

          return (
            <div key={index} className={styles.barWrapper}>
              <div
                data-testid="bar"
                className={styles.bar}
                style={{
                  width: `${columnWidth}px`,
                  height: `${columnHeight}px`,
                  backgroundColor: columnColor,
                }}
              />
              <div
                className={styles.label}
                data-testid="x-axis-label"
                title={dataPoint.label}
              >
                {dataPoint.label}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
