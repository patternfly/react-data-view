---
# Sidenav top-level section
# should be the same for all markdown files
section: extensions
subsection: Data view
# Sidenav secondary level section
# should be the same for all markdown files
id: Toolbar
title: Data view toolbar
# Tab (react | react-demos | html | html-demos | design-guidelines | accessibility)
source: react
# If you use typescript, the name of the interface to display props for
# These are found through the sourceProps function provided in patternfly-docs.source.js
sortValue: 2
propComponents: ['DataViewToolbar', 'DataViewFilters', 'DataViewTextFilter', 'DataViewCheckboxFilter', 'DataViewTreeFilter']
sourceLink: https://github.com/patternfly/react-data-view/blob/main/packages/module/patternfly-docs/content/extensions/data-view/examples/Toolbar/Toolbar.md
---
import { useMemo, useState, useEffect } from 'react';
import { BrowserRouter, useSearchParams } from 'react-router-dom';
import { Pagination, ToggleGroup, ToggleGroupItem } from '@patternfly/react-core';
import { useDataViewPagination, useDataViewSelection, useDataViewFilters } from '@patternfly/react-data-view/dist/dynamic/Hooks';
import { DataView } from '@patternfly/react-data-view/dist/dynamic/DataView';
import { BulkSelect, BulkSelectValue, ErrorState, ResponsiveAction, ResponsiveActions, SkeletonTableHead, SkeletonTableBody } from '@patternfly/react-component-groups';
import { DataViewToolbar } from '@patternfly/react-data-view/dist/dynamic/DataViewToolbar';
import { DataViewTable } from '@patternfly/react-data-view/dist/dynamic/DataViewTable';
import { DataViewFilters } from '@patternfly/react-data-view/dist/dynamic/DataViewFilters';
import { DataViewTextFilter } from '@patternfly/react-data-view/dist/dynamic/DataViewTextFilter';
import { DataViewCheckboxFilter } from '@patternfly/react-data-view/dist/dynamic/DataViewCheckboxFilter';
import { DataViewTreeFilter } from '@patternfly/react-data-view/dist/dynamic/DataViewTreeFilter';

The **data view toolbar** component renders a default opinionated data view toolbar above or below the data section. 

Data view toolbar can contain pagination, bulk select, filters, actions, or other custom child content. To pass child items to the toolbar, use the [toolbar item](/components/toolbar#toolbar-items) component or predefined `<DataViewToolbar>` props for specific use cases.

You can further customize toolbar interactions by referring to the additional documentation: 
- [Actions](#toolbar-actions)
- [Pagination](#pagination)
- [Selection](#selection)
- [Filters](#filters)

### Toolbar example

```js file="./DataViewToolbarExample.tsx"

```

## Toolbar actions
To support additional user needs, you can pass relevant actions to the toolbar via `actions`. Add standard PatternFly actions (like buttons) or choose predefined [responsive actions](/extensions/component-groups/responsive-actions) which ensure the responsive behavior of multiple actions in 1 toolbar.

### Actions example

```js file="./DataViewToolbarActionsExample.tsx"

```

## Pagination

To help users navigate data records that span multiple pages, add pagination support to your toolbar.

The data view toolbar can display a pagination using the `pagination` prop. You can also pass a custom `ouiaId` to the toolbar for testing purposes. You can also persist pagination values in the URL to make it easier to share or bookmark specific pages of your data.

### Pagination state

The `useDataViewPagination` hook manages the pagination state of the data view. 

**Initial values:**
- `perPage` initial value.
- Optional `page` initial value.
- Optional `searchParams` object.
- Optional `setSearchParams` function.

While the hook works seamlessly with the [React Router](https://reactrouter.com/) library, you do not need to use it to take advantage of URL persistence. The `searchParams` and `setSearchParams` props can be managed using native browser APIs (`URLSearchParams` and `window.history.pushState`) or any other routing library of your choice. If you don't pass these two props, the pagination state will be stored internally without the URL usage.

You can also pass custom `pageParam` or `perPageParam` names, renaming the pagination parameters in the URL.

The retrieved values are named to match the PatternFly pagination component props.

**Return values:**
- Current `page` number.
- `onSetPage` to modify current page.
- Items `perPage` value.
- `onPerPageSelect` to modify per page value.

### Pagination example
This example uses the URL to persist the pagination state.

```js file="./PaginationExample.tsx"

```

## Selection
To allow users to select data records inside the data view, add selection support that displays a row's selection state.

The data view toolbar can display a bulk selection component by using the predefined [component group extension bulk select](/extensions/component-groups/bulk-select) component.

### Selection state

The `useDataViewSelection` hook manages the selection state of the data view. 

**Initial values:**
- Optional `initialSelected` array of record's identifiers selected by default.
- `matchOption` function to check if the record is selected.
    - When no `matchOption` is passed, the `Array.prototype.includes()` operation is performed on the `selected` array.

**Return values:**
- `selected` array of currently selected records.
- `isSelected` function returning the selection state for the record.
- `onSelect` callback to modify the selection state. This accepts the `isSelecting` flag (indicates if records are being selected or deselected) and `items` (affected records).
- `setSelected` function to directly set the selected items array. This is useful for programmatically setting a specific selection state without needing to use the `onSelect` callback.

### Selection example

```js file="./SelectionExample.tsx"

```

## Filters
To allow users to filter data records in the data view, add filtering support that displays the applied filter chips.

The data view toolbar can include a set of filters by passing a React node to the `filters` property. You can use the predefined components `<DataViewFilters>`, `<DataViewTextFilter>`, and `<DataViewCheckboxFilter>` to customize and handle filtering directly in the toolbar. The `<DataViewFilters>` component is a wrapper that allows conditional filtering using multiple attributes. If you need just a single filter, you can use `<DataViewTextFilter>`, `<DataViewCheckboxFilter>`, or a different filter component alone. Props of these filter components are listed in the [props section of this page](#props).

You can either pass a `value` and `onChange` event to every filter separately, or you can pass `values` and `onChange` to the `<DataViewFilters>` wrapper, which makes them available to its children. Props directly passed to child filters have a higher priority than the "inherited" ones. 

### Filters state

The `useDataViewFilters` hook manages the filter state of the data view. It allows you to define default filter values, synchronize filter state with URL parameters, and handle filter changes efficiently.

**Initial values:**
- `initialFilters` object with default filter values (if the filter param allows multiple values, pass an array).
- Optional `searchParams` object for managing URL-based filter state.
- Optional `setSearchParams` function to update the URL when filters are modified.

The `useDataViewFilters` hook works well with the [React Router](https://reactrouter.com/) library to support URL-based filtering. Alternatively, you can manage the filter state in the URL using `URLSearchParams` and `window.history.pushState` APIs, or other routing libraries. If no URL parameters are provided, the filter state is managed internally.

**Return values:**
- `filters` object representing the current filter values.
- `onSetFilters` function to update the filter state.
- `clearAllFilters` function to reset all filters to their initial values.

### Filtering example
This example demonstrates the setup and usage of filters within the data view. It includes text filters for different attributes, the ability to clear all filters, and persistence of filter state in the URL.

```js file="./FiltersExample.tsx"

```

### Grouped filters example
When filters come from different sources or domains, you can organize them in the attribute menu under labelled headings by passing `groups` to `<DataViewFilters>`. Each group defines a unique `id`, a `label`, and the `filterIds` it contains, in display order. Groups are rendered in the order of the `groups` array and separated by dividers.

- Filters not listed in any group are rendered without a heading. Use `ungroupedPosition` to place them at the `start` (default) or `end` of the menu.
- Groups with no matching filters are not rendered, and a filter listed in more than one group appears only in the first one.
- Use `groupLabelHeadingLevel` to set the heading level of group labels so it fits the heading hierarchy of your page (defaults to `h3`).
- When filters in different groups share the same `title`, pass a distinct `chipTitle` to keep the applied filter labels unambiguous.

```js file="./FiltersGroupedExample.tsx"

```

### Tree filter example
This example demonstrates the usage of a tree filter with hierarchical data. The tree filter allows users to select items from a nested structure, making it ideal for categorized or grouped filtering options.

```js file="./TreeFilterExample.tsx"

```

## All/selected data switch
All/selected data switch allows users to toggle between displaying the entire table (All) and only the rows they have selected (Selected). If the user deselects the last selected row, the filter automatically switches back to All, displaying all table rows again. Until at least one row is selected, a tooltip with guidance is displayed, and the Selected button does not perform any action. The Selected button is intentionally not disabled for accessibility reasons but instead has `aria-disabled` set.

### All/selected example
This example demonstrates the setup and usage of All/selected row switch.

```js file="./AllSelectedExample.tsx"

```