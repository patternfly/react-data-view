import { Children, Fragment, isValidElement, cloneElement, useMemo, useCallback, useState, useRef, useEffect, ReactElement, ReactNode } from 'react';
import {
  Divider, Menu, MenuContent, MenuGroup, MenuItem, MenuList, MenuToggle, Popper, ToolbarGroup, ToolbarToggleGroup, ToolbarToggleGroupProps,
} from '@patternfly/react-core';
import { FilterIcon } from '@patternfly/react-icons';

export interface DataViewFilterOption {
  /** Filter option label */
  label: ReactNode;
  /** Filter option value */
  value: string;
}

export interface DataViewFilterGroup {
  /** Unique identifier of the group */
  id: string;
  /** Group heading rendered above its filters in the attribute menu */
  label: ReactNode;
  /** Filter IDs belonging to the group, in display order */
  filterIds: string[];
}

// helper interface to generate attribute menu
interface DataViewFilterIdentifiers {
  filterId: string;
  title: string;
}

// helper interface describing a rendered section of the attribute menu
interface DataViewFilterMenuSection {
  id: string;
  label?: ReactNode;
  items: DataViewFilterIdentifiers[];
}

/**
 * Splits filters into attribute menu sections. Groups keep their array order, a filter ID listed in multiple groups
 * belongs to the first one only, empty groups are dropped and filters not listed in any group form an unlabelled section.
 */
const resolveFilterSections = (
  filterItems: DataViewFilterIdentifiers[],
  groups: DataViewFilterGroup[],
  ungroupedPosition: 'start' | 'end'
): DataViewFilterMenuSection[] => {
  const itemsById = new Map(filterItems.map(item => [ item.filterId, item ]));
  const claimed = new Set<string>();

  const groupSections = groups.map(group => ({
    id: group.id,
    label: group.label,
    items: group.filterIds.reduce<DataViewFilterIdentifiers[]>((acc, filterId) => {
      const item = itemsById.get(filterId);
      if (item && !claimed.has(filterId)) {
        claimed.add(filterId);
        acc.push(item);
      }
      return acc;
    }, [])
  })).filter(section => section.items.length > 0);

  const ungroupedItems = filterItems.filter(item => !claimed.has(item.filterId));
  if (ungroupedItems.length === 0) {
    return groupSections;
  }

  const ungroupedSection = { id: 'ungrouped', items: ungroupedItems };
  return ungroupedPosition === 'start' ? [ ungroupedSection, ...groupSections ] : [ ...groupSections, ungroupedSection ];
};

/** extends ToolbarToggleGroupProps */
export interface DataViewFiltersProps<T extends object> extends Omit<ToolbarToggleGroupProps, 'toggleIcon' | 'breakpoint' | 'onChange'> {
  /** Content rendered inside the data view */
  children: React.ReactNode;
  /** Optional onChange callback shared across filters */
  onChange?: (key: string, newValues: Partial<T>) => void;
  /** Optional values shared across filters */
  values?: T;
  /** Icon for the toolbar toggle group */
  toggleIcon?: ToolbarToggleGroupProps['toggleIcon'];
  /** Breakpoint for the toolbar toggle group */
  breakpoint?: ToolbarToggleGroupProps['breakpoint'];
  /** Custom OUIA ID */
  ouiaId?: string;
  /** Optional filterId to use as the default active filter. Falls back to the first filter when not specified. The active filter resets to this value when all filter values are cleared. */
  defaultActiveFilter?: string;
  /** Optional groups organizing filters in the attribute menu under labelled headings. Filters not listed in any group are rendered without a heading. */
  groups?: DataViewFilterGroup[];
  /** Heading level of the group labels */
  groupLabelHeadingLevel?: 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
  /** Position of filters not listed in any group relative to the groups */
  ungroupedPosition?: 'start' | 'end';
};


export const DataViewFilters = <T extends object>({
  children,
  ouiaId = 'DataViewFilters',
  toggleIcon = <FilterIcon />,
  breakpoint = 'xl',
  onChange,
  values,
  defaultActiveFilter,
  groups,
  groupLabelHeadingLevel = 'h3',
  ungroupedPosition = 'start',
  ...props
}: DataViewFiltersProps<T>) => {
  const [ activeFilterId, setActiveFilterId ] = useState<string>('');
  const [ isAttributeMenuOpen, setIsAttributeMenuOpen ] = useState(false);
  const attributeToggleRef = useRef<HTMLButtonElement>(null);
  const attributeMenuRef = useRef<HTMLDivElement>(null);
  const attributeContainerRef = useRef<HTMLDivElement>(null);

  const childrenHash = useMemo(() => JSON.stringify(
    Children.map(children, (child) =>
      isValidElement(child) ? { type: child.type, key: child.key, props: child.props } : child
    )
  ), [ children ]);

  const filterItems: DataViewFilterIdentifiers[] = useMemo(() => Children.toArray(children)
    .map(child =>
      isValidElement(child) ? { filterId: String((child.props as any).filterId), title: String((child.props as any).title) } : undefined
    ).filter((item): item is DataViewFilterIdentifiers => !!item), [ childrenHash ]);  // eslint-disable-line react-hooks/exhaustive-deps

  const getDefaultFilterId = useCallback(() => {
    if (defaultActiveFilter && filterItems.some(item => item.filterId === defaultActiveFilter)) {
      return defaultActiveFilter;
    }
    return filterItems.length > 0 ? filterItems[0].filterId : '';
  }, [ defaultActiveFilter, filterItems ]);

  useEffect(() => {
    if (!activeFilterId || !filterItems.some(item => item.filterId === activeFilterId)) {
      setActiveFilterId(getDefaultFilterId());
    }
  }, [ filterItems, getDefaultFilterId ]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (values && Object.values(values).every(v => v === '' || v === undefined || (Array.isArray(v) && v.length === 0))) {
      setActiveFilterId(getDefaultFilterId());
    }
  }, [ values, getDefaultFilterId ]);

  const menuSections = useMemo(
    () => (groups?.length ? resolveFilterSections(filterItems, groups, ungroupedPosition) : undefined),
    [ filterItems, groups, ungroupedPosition ]
  );

  const activeFilterTitle = filterItems.find(item => item.filterId === activeFilterId)?.title ?? '';

  const handleClickOutside = (event: MouseEvent) => 
    isAttributeMenuOpen &&
    !attributeMenuRef.current?.contains(event.target as Node) &&
    !attributeToggleRef.current?.contains(event.target as Node)
    && setIsAttributeMenuOpen(false);

  useEffect(() => {
    window.addEventListener('click', handleClickOutside);
    return () => {
      window.removeEventListener('click', handleClickOutside);
    };
  }, [ isAttributeMenuOpen ]); // eslint-disable-line react-hooks/exhaustive-deps

  const attributeToggle = (
    <MenuToggle
      ref={attributeToggleRef}
      onClick={() => setIsAttributeMenuOpen(!isAttributeMenuOpen)}
      isExpanded={isAttributeMenuOpen}
      icon={toggleIcon}
    >
      {activeFilterTitle}
    </MenuToggle>
  );

  const renderMenuList = (items: DataViewFilterIdentifiers[]) => (
    <MenuList>
      {items.map(item => (
        <MenuItem key={item.filterId} itemId={item.filterId}>
          {item.title}
        </MenuItem>
      ))}
    </MenuList>
  );

  const attributeMenu = (
    <Menu
      ref={attributeMenuRef}
      onSelect={(_ev, itemId) => {
        const selectedItem = filterItems.find(item => item.filterId === itemId);
        selectedItem && setActiveFilterId(selectedItem.filterId);
        setIsAttributeMenuOpen(false);
      }}
    >
      <MenuContent>
        {menuSections ? menuSections.map((section, index) => (
          <Fragment key={section.id}>
            {index > 0 && <Divider />}
            {section.label ? (
              <MenuGroup label={section.label} labelHeadingLevel={groupLabelHeadingLevel}>
                {renderMenuList(section.items)}
              </MenuGroup>
            ) : renderMenuList(section.items)}
          </Fragment>
        )) : renderMenuList(filterItems)}
      </MenuContent>
    </Menu>
  );

  return (
    <ToolbarToggleGroup data-ouia-component-id={ouiaId} toggleIcon={toggleIcon} breakpoint={breakpoint} {...props}>
      <ToolbarGroup variant="filter-group">
        <div ref={attributeContainerRef}>
          <Popper
            trigger={attributeToggle}
            triggerRef={attributeToggleRef}
            popper={attributeMenu}
            popperRef={attributeMenuRef}
            appendTo={attributeContainerRef.current || undefined}
            isVisible={isAttributeMenuOpen}
          />
        </div>
        {Children.map(children, (child) =>
          isValidElement(child)
            ? cloneElement(child as ReactElement<{
              showToolbarItem: boolean;
              onChange: (_e: unknown, values: unknown) => void;
              value: unknown;
            }>, {
              showToolbarItem: activeFilterId === String((child.props as any).filterId),
              onChange: (event, value) => onChange?.((child.props as any).filterId, { [(child.props as any).filterId]: value } as Partial<T>),
              value: values?.[(child.props as any).filterId],
              ...(child.props as any)
            })
            : child
        )}
      </ToolbarGroup>
    </ToolbarToggleGroup>
  );
};

export default DataViewFilters;
