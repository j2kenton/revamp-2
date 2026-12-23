# Requirements Document: BarGraph Component

## Overview

Create a reusable `BarGraph` component that renders a bar graph visualization based on provided data. The graph width is automatically calculated based on the number of bars, bar width, and spacing.

## Props Interface

| Prop | Type | Required | Description |
|------|------|----------|-------------|
| `data` | `Array<{ label: string, value: number }>` | Yes | Array of data points to visualize |
| `height` | `number` | Yes | Total height of the bar graph in pixels |
| `barWidth` | `number` | Yes | Width of each individual bar in pixels |
| `spacing` | `number` | Yes | Spacing between bars in pixels (e.g., 8px) |
| `minBarHeight` | `number` | Yes | Minimum height for any bar in pixels (e.g., 5px) |

## Auto-Calculated Dimensions

### Graph Width

The total graph width is automatically calculated based on contents:

```javascript
graphWidth = (barWidth * numBars) + (spacing * (numBars - 1))
```

This ensures the component grows or shrinks based on the data provided.

## Visual Constraints

### Column/Bar Spacing

- **Spacing between bars**: Configurable via `spacing` prop
- Bars are arranged side by side with consistent spacing

### Minimum Bar Height

- **Minimum height**: Configurable via `minBarHeight` prop
- Even bars with very small values should render with at least the minimum height for visibility
- Bars scale proportionally based on the maximum value in the dataset

### Layout

- Bars should be arranged horizontally (side by side)
- Each bar grows vertically from the bottom of the container
- All bars have the same width (specified by `barWidth` prop)

## Cyclic Coloring Logic

Bars should use a cyclic color scheme that repeats through a predefined color palette:

```javascript
colors = ['#4CAF50', '#2196F3', '#FF9800', '#E91E63', '#9C27B0', '#00BCD4']
barColor = colors[index % colors.length]
```

This ensures:

- Consistent color assignment based on bar position
- Automatic color cycling when data points exceed the palette size
- Visual distinction between adjacent bars

## Functional Requirements

1. **Data Handling**
   - Accept an array of data objects with label and value properties
   - Handle empty data arrays gracefully (render empty container)
   - Support any number of data points

2. **Responsive Scaling**
   - Bar heights should scale relative to the maximum value in the dataset
   - Formula: `barHeight = max(minBarHeight, (value / maxValue) * height)`

3. **Accessibility**
   - Include appropriate ARIA labels for screen readers
   - Each bar should have a title/tooltip showing the label and value

## Example Usage

```jsx
<BarGraph
  data={[
    { label: 'January', value: 100 },
    { label: 'February', value: 150 },
    { label: 'March', value: 80 },
    { label: 'April', value: 200 },
  ]}
  height={300}
  barWidth={40}
  spacing={8}
  minBarHeight={5}
/>
```

## Technical Notes

- Component should be implemented as a functional React component
- Use inline styles or CSS-in-JS for styling to ensure portability
- No external charting library dependencies
