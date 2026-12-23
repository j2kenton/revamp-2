# Implementation Plan

- [x] 1. Set up component structure and interfaces

  - [x] 1.1 Create new BarGraph component interface and types
    - Define `DataPoint` interface with `label: string` and `value: number`
    - Define `BarGraphProps` interface with `data`, `width`, `height`, `colorsPalette`
    - Remove old responsive interface and replace with fixed-dimension approach
    - _Requirements: 1.1, 2.1, 4.1_

- [x] 2. Implement core rendering logic

  - [x] 2.1 Implement fixed-dimension container with padding
    - Parse width/height props (remove "px" suffix)
    - Apply fixed dimensions to container element
    - Calculate graph area dimensions (subtract 10px for 5px padding on each side)
    - _Requirements: 1.1, 1.2, 1.3_

  - [x] 2.2 Implement column rendering with proportional heights
    - Calculate `maxValue` from data array values
    - Compute each column height: `Math.max(5, (value / maxValue) * graphAreaHeight)`
    - Calculate column width: `Math.max(15, (availableWidth - totalSpacing) / columnCount)`
    - Handle edge case: all zeros (use 5px minimum height)
    - _Requirements: 2.1, 2.2, 2.3, 3.2_

  - [x] 2.3 Implement column spacing and layout
    - Apply 8px spacing between adjacent columns
    - Use Flexbox with `align-items: flex-end` for bottom alignment
    - Apply calculated column widths and heights
    - _Requirements: 3.1, 5.1_

  - [x] 2.4 Implement external color palette assignment
    - Accept `colorsPalette` prop instead of internal palette
    - Assign color using `colorsPalette[index % colorsPalette.length]`
    - Apply as `backgroundColor` style
    - _Requirements: 4.1, 4.2_

  - [x] 2.5 Implement X-axis labels (remove Y-axis and value labels)
    - Render labels from `data[i].label` under each column
    - Remove Y-axis components and value label components
    - Position labels at bottom of container
    - _Requirements: 2.4, 6.1, 6.2, 6.3_

- [x] 3. Fix existing tests to match new interface

  - [x] 3.1 Update unit tests to use DataPoint interface
    - Replace number arrays with DataPoint objects in test data
    - Remove references to old props (columnSpacing, minBarHeightPercent)
    - Add colorsPalette prop to all test cases
    - Update test assertions to match fixed-dimension behavior
    - _Requirements: 1.1, 2.1, 4.1_

  - [x] 3.2 Update property tests to use new interface
    - Replace number array generators with DataPoint generators
    - Update property test arbitraries to generate valid props
    - Remove tests for removed props and add tests for new props
    - Fix test assertions to match fixed-dimension requirements
    - _Requirements: 1.1, 2.1, 4.1_

- [x] 4. Write property tests for correctness properties

  - [x] 4.1 Write property test for fixed dimension rendering
    - **Property 1: Fixed dimension rendering**
    - **Validates: Requirements 1.1**

  - [x] 4.2 Write property test for padding application
    - **Property 2: Padding application**
    - **Validates: Requirements 1.2, 1.3**

  - [x] 4.3 Write property test for column count
    - **Property 3: Column count equals data length**
    - **Validates: Requirements 2.1**

  - [x] 4.4 Write property test for maximum value height
    - **Property 4: Maximum value fills available height**
    - **Validates: Requirements 2.2**

  - [x] 4.5 Write property test for minimum height enforcement
    - **Property 5: Minimum height enforcement**
    - **Validates: Requirements 2.3**

  - [x] 4.6 Write property test for label display
    - **Property 6: Label display**
    - **Validates: Requirements 2.4, 6.3**

  - [x] 4.7 Write property test for column spacing
    - **Property 7: Column spacing**
    - **Validates: Requirements 3.1**

  - [x] 4.8 Write property test for cyclic color assignment
    - **Property 8: Cyclic color assignment**
    - **Validates: Requirements 4.1, 4.2**

  - [x] 4.9 Write property test for bottom alignment
    - **Property 9: Bottom alignment**
    - **Validates: Requirements 5.1**

  - [x] 4.10 Write property test for data serialization round-trip
    - **Property 10: Data serialization round-trip**
    - **Validates: Requirements 7.1**

- [x] 5. Handle edge cases and add unit tests

  - [x] 5.1 Handle empty data array
    - Render container with fixed dimensions but no columns
    - _Requirements: 2.1_

  - [x] 5.2 Handle single data point case
    - Render single column using full available width (minus padding)
    - _Requirements: 3.2_

  - [x] 5.3 Handle invalid dimensions
    - Provide fallback dimensions or validation
    - _Requirements: 1.1_

  - [x] 5.4 Write unit tests for edge cases
    - Test empty data array
    - Test single data point
    - Test all zero values
    - Test invalid width/height formats
    - _Requirements: 1.1, 2.1, 2.3_

- [x] 6. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 7. Final integration and cleanup

  - [ ] 7.1 Update CSS module for fixed dimensions
    - Replace CSS Grid layout with simple container + Flexbox
    - Remove axis-related CSS classes and styles
    - Apply fixed dimensions and padding styles
    - _Requirements: 1.1, 1.2, 5.1_

  - [ ] 7.2 Update component exports and integration
    - Ensure BarGraph exports the new interface
    - Update any existing usage examples
    - _Requirements: 1.1_

  - [ ] 7.3 Write integration test with sample data
    - Test with the provided sample data: `[{label:"A",value:5}, {label:"C",value:2}, {label:"B",value:23}]`
    - Test with sample color palette: `["#ff0000", "#ff8000", "#00ff80"]`
    - Verify visual rendering matches requirements
    - _Requirements: 1.1, 2.1, 4.1_

- [ ] 8. Final Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.
