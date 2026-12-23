# Design Document: BarGraph Component

## 1. Component Architecture

### 1.1 File Structure

```text
src/
└── components/
    └── BarGraph/
        ├── BarGraph.tsx        # Main component
        ├── BarGraph.types.ts   # TypeScript interfaces
        └── index.ts            # Public exports
```

### 1.2 Component Hierarchy

```text
BarGraph (container)
└── Bar (repeated for each data point)
    └── Tooltip (on hover)
```

## 2. TypeScript Interfaces

```typescript
// BarGraph.types.ts

export interface DataPoint {
  label: string;
  value: number;
}

export interface BarGraphProps {
  data: DataPoint[];
  height: number;
  barWidth: number;
  spacing: number;
  minBarHeight: number;
}

interface BarProps {
  label: string;
  value: number;
  height: number;
  width: number;
  color: string;
  left: number;
}
```

## 3. Constants

```typescript
// Color palette (internal constant)
const COLOR_PALETTE = [
  '#4CAF50',  // Green
  '#2196F3',  // Blue
  '#FF9800',  // Orange
  '#E91E63',  // Pink
  '#9C27B0',  // Purple
  '#00BCD4',  // Cyan
];
```

## 4. Core Algorithm

### 4.1 Graph Width Calculation (Auto)

```typescript
function calculateGraphWidth(barCount: number, barWidth: number, spacing: number): number {
  if (barCount === 0) return 0;
  return (barWidth * barCount) + (spacing * (barCount - 1));
}
```

### 4.2 Bar Height Calculation

```typescript
function calculateBarHeight(
  value: number,
  maxValue: number,
  containerHeight: number,
  minBarHeight: number
): number {
  if (maxValue === 0) return minBarHeight;
  const proportionalHeight = (value / maxValue) * containerHeight;
  return Math.max(minBarHeight, proportionalHeight);
}
```

### 4.3 Cyclic Color Selection

```typescript
function getBarColor(index: number): string {
  return COLOR_PALETTE[index % COLOR_PALETTE.length];
}
```

### 4.4 Bar Position Calculation

```typescript
function calculateBarLeft(index: number, barWidth: number, spacing: number): number {
  return index * (barWidth + spacing);
}
```

## 5. Component Implementation Outline

```tsx
// BarGraph.tsx

export const BarGraph: React.FC<BarGraphProps> = ({
  data,
  height,
  barWidth,
  spacing,
  minBarHeight,
}) => {
  // Edge case: empty data
  if (data.length === 0) {
    return <div style={{ height }} aria-label="Empty bar graph" />;
  }

  // Calculate dimensions
  const maxValue = Math.max(...data.map(d => d.value));
  const graphWidth = calculateGraphWidth(data.length, barWidth, spacing);

  return (
    <div
      style={{
        position: 'relative',
        width: graphWidth,
        height,
        display: 'flex',
        alignItems: 'flex-end',
      }}
      role="img"
      aria-label="Bar graph"
    >
      {data.map((item, index) => {
        const barHeight = calculateBarHeight(item.value, maxValue, height, minBarHeight);
        const color = getBarColor(index);
        const left = calculateBarLeft(index, barWidth, spacing);

        return (
          <div
            key={index}
            style={{
              position: 'absolute',
              bottom: 0,
              left,
              width: barWidth,
              height: barHeight,
              backgroundColor: color,
            }}
            role="graphics-symbol"
            aria-label={`${item.label}: ${item.value}`}
            title={`${item.label}: ${item.value}`}
          />
        );
      })}
    </div>
  );
};
```

## 6. Styling Strategy

### 6.1 Inline Styles Approach

Using inline styles for maximum portability:

| Element | Styles |
|---------|--------|
| Container | `position: relative`, `display: flex`, `alignItems: flex-end`, auto `width` |
| Bar | `position: absolute`, `bottom: 0`, dynamic `left`, fixed `width`, dynamic `height`, `backgroundColor` |

## 7. Edge Cases Handling

| Scenario | Handling |
|----------|----------|
| Empty data array | Render empty container with aria-label |
| Single data point | Width = barWidth (no spacing) |
| All zero values | All bars render at minBarHeight |
| Negative values | Treat as zero (or clamp to 0) |

## 8. Accessibility Implementation

- Container: `role="img"` with descriptive `aria-label`
- Each bar: `role="graphics-symbol"` with value in `aria-label`
- Native `title` attribute for hover tooltips
- Sufficient color contrast in palette selection

## 9. Testing Strategy

### 9.1 Unit Tests

- Calculation functions (graph width, bar height, color, position)
- Edge cases (empty data, single item, all zeros)

### 9.2 Component Tests

- Renders correct number of bars
- Applies correct colors cyclically
- Respects minimum height constraint
- Auto-calculates width correctly
- Accessibility attributes present

### 9.3 Visual Regression Tests

- Snapshot testing with various data configurations

## 10. Performance Considerations

- Memoize calculations if data is large
- Avoid unnecessary re-renders with `React.memo`

## 11. Future Enhancements (Out of Scope)

- Animated transitions
- X/Y axis labels
- Legend component
- Horizontal bar orientation
- Stacked/grouped bars
