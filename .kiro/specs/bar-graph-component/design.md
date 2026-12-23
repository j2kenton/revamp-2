# BarGraph Component Design Document

## Overview

The BarGraph component is a React component that renders a simple visual bar chart with fixed pixel dimensions. It accepts data points containing labels and values, renders them as proportionally-sized vertical bars with cyclic coloring from a provided palette, and displays X-axis labels only. The component uses a straightforward layout with 5px padding, 8px column spacing, and ensures columns have a minimum width of 15px and minimum height of 5px.

## Architecture

The BarGraph component follows a functional React component pattern with a simple container-based structure:

```text
BarGraph Container (Fixed Width × Height)
├── 5px Padding (all sides)
└── Graph Area
    ├── Column 1 (with bottom label)
    ├── 8px spacing
    ├── Column 2 (with bottom label)  
    ├── 8px spacing
    └── ... Column N (with bottom label)
```

The component uses a simple div container with fixed dimensions and Flexbox for column arrangement with bottom alignment and fixed gaps.

### Component Layout Structure

```mermaid
graph TB
    subgraph Container["BarGraph Container (Fixed Dimensions)"]
        subgraph Padding["5px Padding"]
            subgraph GraphArea["Graph Area (Flexbox)"]
                Col1["Column 1<br/>Height: Proportional<br/>Width: Calculated<br/>Color: Palette[0]"]
                Label1["Label: A"]
                Spacing1["8px Gap"]
                Col2["Column 2<br/>Height: Proportional<br/>Width: Calculated<br/>Color: Palette[1]"]
                Label2["Label: C"]
                Spacing2["8px Gap"]
                Col3["Column 3<br/>Height: Proportional<br/>Width: Calculated<br/>Color: Palette[2]"]
                Label3["Label: B"]
                
                Col1 --- Label1
                Col1 --- Spacing1
                Spacing1 --- Col2
                Col2 --- Label2
                Col2 --- Spacing2
                Spacing2 --- Col3
                Col3 --- Label3
            end
        end
    end
```

### Data Flow Architecture

```mermaid
flowchart LR
    subgraph Input["Input Props"]
        Data["data: {label, value}[]"]
        Width["width: string (px)"]
        Height["height: string (px)"]
        Colors["colorsPalette: string[]"]
    end
    
    subgraph Processing["Data Processing"]
        ParseDims["Parse Dimensions"]
        CalcArea["Calculate Graph Area<br/>(subtract 10px padding)"]
        CalcMax["Calculate Max Value"]
        CalcColWidth["Calculate Column Width<br/>(area - gaps) / count"]
        CalcHeights["Calculate Column Heights"]
        AssignColors["Assign Colors (Cyclic)"]
    end
    
    subgraph Rendering["Rendering Components"]
        RenderContainer["Container with Fixed Size"]
        RenderColumns["Column Elements"]
        RenderLabels["X-Axis Labels"]
    end
    
    Input --> Processing
    Processing --> Rendering
    
    Data --> CalcMax
    Data --> CalcHeights
    Data --> AssignColors
    Width --> ParseDims
    Height --> ParseDims
    ParseDims --> CalcArea
    CalcArea --> CalcColWidth
    Colors --> AssignColors
```

### Layout Calculation Process

```mermaid
flowchart TD
    A[Props: width, height, data, colorsPalette] --> B[Parse Dimensions]
    B --> C[Container: width x height pixels]
    B --> D[Graph Area: width-10 x height-10 pixels]
    D --> E[Available Width: graphWidth - N-1 x 8px spacing]
    E --> F[Column Width: max 15px, availableWidth / N]
    D --> G[Available Height: graphHeight]
    G --> H[Calculate Column Heights: max 5px, proportional]
    A --> I[Assign Colors: colorsPalette i mod length]
    F --> J[Render Layout]
    H --> J
    I --> J
```

### Proportional Height Calculation

```mermaid
graph TB
    subgraph HeightCalc["Height Calculation Process"]
        InputData["Input Data: label A value 5, label C value 2, label B value 23"]
        FindMax["Find Max Value: 23"]
        CalcRatio["Calculate Ratios: 5/23≈0.22, 2/23≈0.09, 23/23=1.0"]
        ApplyHeight["Apply Available Height 190px: 0.22x190≈42px, 0.09x190≈17px, 1.0x190=190px"]
        EnforceMin["Enforce Min Height 5px: max 42,5 = 42px, max 17,5 = 17px, max 190,5 = 190px"]
        
        InputData --> FindMax
        FindMax --> CalcRatio
        CalcRatio --> ApplyHeight
        ApplyHeight --> EnforceMin
    end
    
    subgraph VisualResult["Visual Result"]
        Bar1["Column A: 42px"]
        Bar2["Column C: 17px"]
        Bar3["Column B: 190px"]
    end
    
    EnforceMin --> VisualResult
```

## Components and Interfaces

### BarGraph Component

```typescript
interface DataPoint {
  label: string; // Single capital letter (A, B, C, etc.)
  value: number; // Non-negative number
}

interface BarGraphProps {
  data: DataPoint[];
  width: string;        // e.g., "300px"
  height: string;       // e.g., "200px"
  colorsPalette: string[]; // e.g., ["#ff0000", "#ff8000", "#00ff80"]
}

const BarGraph: React.FC<BarGraphProps> = ({ 
  data, 
  width, 
  height, 
  colorsPalette
}) => {
  // Implementation
};
```

### Layout Calculations

```typescript
interface LayoutCalculations {
  containerWidth: number;    // Parsed from width prop
  containerHeight: number;   // Parsed from height prop
  graphAreaWidth: number;    // containerWidth - 10px (padding)
  graphAreaHeight: number;   // containerHeight - 10px (padding)
  columnWidth: number;       // max(15px, (graphAreaWidth - gaps) / count)
  maxValue: number;          // Maximum value in data array
}
```

### Color Assignment

```typescript
const getColumnColor = (index: number, palette: string[]): string => {
  return palette[index % palette.length];
};
```

## Data Models

### Input Data

- `data`: Array of DataPoint objects with `label` (single capital letter) and `value` (non-negative number)
- `width`: String with "px" suffix representing total component width (e.g., "300px")
- `height`: String with "px" suffix representing total component height (e.g., "200px")  
- `colorsPalette`: Array of color strings (hex format) for cyclic column coloring

### Computed Values

- `containerWidth`: Parsed integer from width prop (e.g., 300 from "300px")
- `containerHeight`: Parsed integer from height prop (e.g., 200 from "200px")
- `graphAreaWidth`: `containerWidth - 10` (subtracting 5px padding on each side)
- `graphAreaHeight`: `containerHeight - 10` (subtracting 5px padding on each side)
- `totalSpacing`: `(data.length - 1) * 8` (8px between each adjacent column)
- `availableWidth`: `graphAreaWidth - totalSpacing`
- `columnWidth`: `Math.max(15, availableWidth / data.length)` (minimum 15px width)
- `maxValue`: Maximum value in the data array (used for proportional scaling)
- `columnHeight`: `Math.max(5, (value / maxValue) * graphAreaHeight)` for each column
- `columnColor`: `colorsPalette[index % colorsPalette.length]`

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system-essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Fixed dimension rendering

*For any* width and height strings with "px" suffix, the rendered BarGraph container SHALL have those exact pixel dimensions.
**Validates: Requirements 1.1**

### Property 2: Padding application

*For any* container dimensions, the graph area SHALL have dimensions equal to container dimensions minus 10px (5px padding on each side).
**Validates: Requirements 1.2, 1.3**

### Property 3: Column count equals data length

*For any* data point array of length N, the rendered BarGraph SHALL contain exactly N column elements.
**Validates: Requirements 2.1**

### Property 4: Maximum value fills available height

*For any* data point array with maximum value M, the column with value M SHALL have height equal to the available graph area height.
**Validates: Requirements 2.2**

### Property 5: Minimum height enforcement

*For any* column that would be shorter than 5px based on proportional scaling, that column SHALL have height of at least 5px.
**Validates: Requirements 2.3**

### Property 6: Label display

*For any* data point with label L, there SHALL be a text element displaying L positioned under the corresponding column.
**Validates: Requirements 2.4, 6.3**

### Property 7: Column spacing

*For any* data array with N > 1 columns, the horizontal gap between adjacent columns SHALL equal 8px.
**Validates: Requirements 3.1**

### Property 8: Column width calculation

*For any* data array and container width, each column width SHALL equal max(15px, (availableWidth - totalSpacing) / columnCount).
**Validates: Requirements 3.2**

### Property 9: Cyclic color assignment

*For any* data array and color palette, the column at index i SHALL have backgroundColor equal to colorsPalette[i % colorsPalette.length].
**Validates: Requirements 4.1, 4.2**

### Property 10: Bottom alignment

*For any* rendered columns within the BarGraph, all columns SHALL be aligned to the bottom of the graph area.
**Validates: Requirements 5.1**

### Property 11: X-axis labels only

*For any* rendered BarGraph, X-axis label elements SHALL be present and Y-axis label elements SHALL NOT be present.
**Validates: Requirements 6.1, 6.2**

### Property 12: Data serialization round-trip

*For any* valid data point array, serializing to JSON and deserializing SHALL produce an array that is deeply equal to the original.
**Validates: Requirements 7.1**

## Error Handling

| Scenario | Handling |
|----------|----------|
| Empty data array | Render empty container with fixed dimensions, no columns |
| Invalid width/height format | Use default dimensions or throw validation error |
| Negative values in data | Treat as 0 (render with minimum height) |
| All zero values | Render all columns with 5px minimum height |
| Single data point | Render single column using full available width |
| Empty color palette | Use default fallback colors |
| Missing labels | Use empty string or default placeholder |
| Very small container | Enforce minimum column width (15px) and height (5px) |

## Testing Strategy

### Testing Architecture Overview

```mermaid
graph TB
    subgraph TestingLayers["Testing Strategy Layers"]
        subgraph UnitTests["Unit Tests (Jest + RTL)"]
            UT1["Rendering Tests"]
            UT2["Edge Case Tests"]
            UT3["Props Validation"]
            UT4["Layout Calculations"]
        end
        
        subgraph PropertyTests["Property-Based Tests (fast-check)"]
            PT1["Dimension Properties"]
            PT2["Layout Properties"]
            PT3["Color Properties"]
            PT4["Serialization Properties"]
        end
        
        subgraph IntegrationTests["Integration Tests"]
            IT1["Component Integration"]
            IT2["Visual Regression"]
        end
    end
    
    subgraph TestData["Test Data Generation"]
        StaticData["Static Test Cases<br/>- Empty arrays<br/>- Single values<br/>- Known edge cases"]
        
        GeneratedData["Generated Test Cases<br/>- Random data points<br/>- Random dimensions<br/>- Random color palettes"]
    end
    
    TestingLayers --> TestData
    UnitTests --> StaticData
    PropertyTests --> GeneratedData
    IntegrationTests --> StaticData
```

### Property-Based Testing Library

The component will use **fast-check** for property-based testing.

### Unit Tests

Unit tests will cover:

- Rendering with typical data values
- Edge case: empty data array
- Edge case: single data point
- Edge case: all zero values
- Dimension parsing and application
- Color assignment verification

### Property-Based Tests

Each correctness property will be implemented as a property-based test using fast-check:

1. **Fixed dimension test**: Generate random width/height strings, verify container dimensions
2. **Padding test**: Generate random dimensions, verify graph area calculations
3. **Column count test**: Generate random-length data arrays, verify column count matches
4. **Maximum height test**: Generate random data, verify tallest column uses full height
5. **Minimum height test**: Generate data with small values, verify 5px minimum enforcement
6. **Label display test**: Generate random data with labels, verify label presence and content
7. **Column spacing test**: Generate random data, verify 8px gaps between columns
8. **Column width test**: Generate various data lengths and container widths, verify width calculations
9. **Cyclic color test**: Generate data arrays and color palettes, verify color cycling
10. **Bottom alignment test**: Generate random data, verify all columns bottom-aligned
11. **X-axis only test**: Generate random data, verify X-axis labels present and Y-axis absent
12. **Round-trip test**: Generate random data point arrays, verify JSON serialization round-trip

Each property-based test will:

- Run a minimum of 100 iterations
- Be tagged with the format: `**Feature: bar-graph-component, Property {number}: {property_text}**`

### Test File Structure

```text
components/ui/
├── BarGraph.tsx
├── BarGraph.test.tsx           # Unit tests
└── BarGraph.property.test.tsx  # Property-based tests
```
