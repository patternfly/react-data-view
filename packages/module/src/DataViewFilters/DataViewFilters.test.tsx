import { render, fireEvent, screen } from '@testing-library/react';
import { DataViewFilterGroup } from './DataViewFilters';
import DataViewFilters from './DataViewFilters';
import DataViewToolbar from '../DataViewToolbar';
import DataViewTextFilter from '../DataViewTextFilter';

describe('DataViewFilters component', () => {
  const mockOnChange = jest.fn();

  it('should render correctly', () => {
    const { container } = render(
      <DataViewToolbar
        filters={
          <DataViewFilters onChange={mockOnChange} values={{}}>
            <DataViewTextFilter filterId="one" title="One" />
            <DataViewTextFilter filterId="two" title="Two" />
          </DataViewFilters>
        }
      />
    );
    expect(container).toMatchSnapshot();
  });

  it('should call onChange with correct key and value when filter changes', () => {
    const mockOnChange = jest.fn();
    const { getByLabelText } = render(
      <DataViewToolbar
        filters={
          <DataViewFilters onChange={mockOnChange} values={{}}>
            <DataViewTextFilter filterId="one" title="One" />
            <DataViewTextFilter filterId="two" title="Two" />
          </DataViewFilters>
        }
      />
    );
    const input = getByLabelText('One filter');
    input.focus();
    fireEvent.input(input, { target: { value: 'abc' } });
    expect(mockOnChange).toHaveBeenCalledWith('one', { one: 'abc' });
  });

  it('should use defaultActiveFilter as initial active filter', () => {
    const { container } = render(
      <DataViewToolbar
        filters={
          <DataViewFilters onChange={mockOnChange} values={{ one: '', two: '' }} defaultActiveFilter="two">
            <DataViewTextFilter filterId="one" title="One" />
            <DataViewTextFilter filterId="two" title="Two" />
          </DataViewFilters>
        }
      />
    );

    const toggle = container.querySelector('[data-ouia-component-id="DataViewFilters"] .pf-v6-c-menu-toggle') as HTMLButtonElement;
    expect(toggle.textContent).toContain('Two');
  });

  it('should reset active filter to defaultActiveFilter when all values are cleared', () => {
    const { container, rerender } = render(
      <DataViewToolbar
        filters={
          <DataViewFilters onChange={mockOnChange} values={{ one: 'test', two: '' }} defaultActiveFilter="two">
            <DataViewTextFilter filterId="one" title="One" />
            <DataViewTextFilter filterId="two" title="Two" />
          </DataViewFilters>
        }
      />
    );

    const toggle = container.querySelector('[data-ouia-component-id="DataViewFilters"] .pf-v6-c-menu-toggle') as HTMLButtonElement;
    expect(toggle.textContent).toContain('Two');

    rerender(
      <DataViewToolbar
        filters={
          <DataViewFilters onChange={mockOnChange} values={{ one: '', two: '' }} defaultActiveFilter="two">
            <DataViewTextFilter filterId="one" title="One" />
            <DataViewTextFilter filterId="two" title="Two" />
          </DataViewFilters>
        }
      />
    );

    expect(toggle.textContent).toContain('Two');
  });

  it('should reset active filter to first item when all values are cleared without defaultActiveFilter', () => {
    const { container, rerender } = render(
      <DataViewToolbar
        filters={
          <DataViewFilters onChange={mockOnChange} values={{ one: 'test', two: '' }}>
            <DataViewTextFilter filterId="one" title="One" />
            <DataViewTextFilter filterId="two" title="Two" />
          </DataViewFilters>
        }
      />
    );

    const toggle = container.querySelector('[data-ouia-component-id="DataViewFilters"] .pf-v6-c-menu-toggle') as HTMLButtonElement;
    expect(toggle.textContent).toContain('One');

    rerender(
      <DataViewToolbar
        filters={
          <DataViewFilters onChange={mockOnChange} values={{ one: '', two: '' }}>
            <DataViewTextFilter filterId="one" title="One" />
            <DataViewTextFilter filterId="two" title="Two" />
          </DataViewFilters>
        }
      />
    );

    expect(toggle.textContent).toContain('One');
  });

  it('should show only the active filter when multiple filters share the same title', () => {
    const { container, getAllByLabelText } = render(
      <DataViewToolbar
        filters={
          <DataViewFilters onChange={mockOnChange} values={{}}>
            <DataViewTextFilter filterId="advisorStatus" title="Status" ouiaId="AdvisorStatus" />
            <DataViewTextFilter filterId="vulnerabilityStatus" title="Status" ouiaId="VulnerabilityStatus" />
          </DataViewFilters>
        }
      />
    );

    expect(getAllByLabelText('Status filter')).toHaveLength(1);
    expect(container.querySelector('[data-ouia-component-id="AdvisorStatus-input"]')).not.toBeNull();
    expect(container.querySelector('[data-ouia-component-id="VulnerabilityStatus-input"]')).toBeNull();
  });
  describe('filter groups', () => {
    const groups: DataViewFilterGroup[] = [
      { id: 'repository', label: 'Repository', filterIds: [ 'name', 'branch' ] },
      { id: 'workspace', label: 'Workspace', filterIds: [ 'workspace' ] }
    ];

    const renderGroupedFilters = (props: Partial<React.ComponentProps<typeof DataViewFilters>> = {}) => {
      const result = render(
        <DataViewToolbar
          filters={
            <DataViewFilters onChange={mockOnChange} values={{}} groups={groups} {...props}>
              <DataViewTextFilter filterId="name" title="Name" />
              <DataViewTextFilter filterId="branch" title="Branch" />
              <DataViewTextFilter filterId="workspace" title="Workspace" />
              <DataViewTextFilter filterId="owner" title="Owner" />
            </DataViewFilters>
          }
        />
      );
      fireEvent.click(result.container.querySelector('[data-ouia-component-id="DataViewFilters"] .pf-v6-c-menu-toggle') as HTMLButtonElement);
      return result;
    };

    const getMenu = (container: HTMLElement) => container.querySelector('.pf-v6-c-menu') as HTMLElement;
    const getMenuItemLabels = (container: HTMLElement) =>
      Array.from(getMenu(container).querySelectorAll('.pf-v6-c-menu__item-text')).map(item => item.textContent);
    const getGroupLabels = (container: HTMLElement) =>
      Array.from(getMenu(container).querySelectorAll('.pf-v6-c-menu__group-title')).map(item => item.textContent);

    it('should render correctly', () => {
      const { container } = renderGroupedFilters();
      expect(container).toMatchSnapshot();
    });

    it('should render a heading per group in groups order with h3 by default', () => {
      const { container } = renderGroupedFilters();
      expect(getGroupLabels(container)).toEqual([ 'Repository', 'Workspace' ]);
      expect(Array.from(getMenu(container).querySelectorAll('h3')).map(heading => heading.textContent)).toEqual([ 'Repository', 'Workspace' ]);
    });

    it('should use groupLabelHeadingLevel for group headings', () => {
      const { container } = renderGroupedFilters({ groupLabelHeadingLevel: 'h4' });
      expect(getMenu(container).querySelectorAll('h4')).toHaveLength(2);
      expect(getMenu(container).querySelectorAll('h3')).toHaveLength(0);
    });

    it('should render dividers between sections only', () => {
      const { container } = renderGroupedFilters();
      const content = getMenu(container).querySelector('.pf-v6-c-menu__content') as HTMLElement;
      expect(content.querySelectorAll('.pf-v6-c-divider')).toHaveLength(2);
      expect(content.firstElementChild?.classList.contains('pf-v6-c-divider')).toBe(false);
    });

    it('should render ungrouped filters at the start by default', () => {
      const { container } = renderGroupedFilters();
      expect(getMenuItemLabels(container)).toEqual([ 'Owner', 'Name', 'Branch', 'Workspace' ]);
    });

    it('should render ungrouped filters at the end when ungroupedPosition is end', () => {
      const { container } = renderGroupedFilters({ ungroupedPosition: 'end' });
      expect(getMenuItemLabels(container)).toEqual([ 'Name', 'Branch', 'Workspace', 'Owner' ]);
    });

    it('should drop groups with no matching filters', () => {
      const { container } = renderGroupedFilters({
        groups: [ ...groups, { id: 'empty', label: 'Empty', filterIds: [ 'missing' ] } ]
      });
      expect(getGroupLabels(container)).toEqual([ 'Repository', 'Workspace' ]);
    });

    it('should render a filter listed in multiple groups only in the first one', () => {
      const { container } = renderGroupedFilters({
        groups: [ ...groups, { id: 'duplicate', label: 'Duplicate', filterIds: [ 'name' ] } ]
      });
      expect(getGroupLabels(container)).toEqual([ 'Repository', 'Workspace' ]);
      expect(getMenuItemLabels(container).filter(label => label === 'Name')).toHaveLength(1);
    });

    it('should show the selected grouped filter control', () => {
      const { container } = renderGroupedFilters();
      expect(screen.getByLabelText('Name filter')).not.toBeNull();

      const branchItem = Array.from(getMenu(container).querySelectorAll('.pf-v6-c-menu__item'))
        .find(item => item.textContent === 'Branch') as HTMLElement;
      fireEvent.click(branchItem);

      expect(screen.getByLabelText('Branch filter')).not.toBeNull();
      expect(screen.queryByLabelText('Name filter')).toBeNull();
    });
  });
});
