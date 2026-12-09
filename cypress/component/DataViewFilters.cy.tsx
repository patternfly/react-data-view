import React from 'react';
import { useDataViewFilters } from '@patternfly/react-data-view/dist/dynamic/Hooks';
import { DataViewFilters } from '@patternfly/react-data-view/dist/dynamic/DataViewFilters';
import { DataViewTextFilter } from '@patternfly/react-data-view/dist/dynamic/DataViewTextFilter';
import { DataViewToolbar } from '@patternfly/react-data-view/dist/esm/DataViewToolbar';
import { FilterIcon } from '@patternfly/react-icons';

const filtersProps = {
  ouiaId: 'DataViewFilters',
  toggleIcon: <FilterIcon />,
  values: { name: '', branch: '' }
};

interface RepositoryFilters {
  name: string,
  branch: string
};

const DataViewToolbarWithState = (props: any) => { // eslint-disable-line @typescript-eslint/no-explicit-any
  const { filters, onSetFilters, clearAllFilters } = useDataViewFilters<RepositoryFilters>({ initialFilters: { name: '', branch: '' } });

  return (
    <DataViewToolbar
      ouiaId='FiltersExampleHeader'
      clearAllFilters = {clearAllFilters}
      filters={ 
        <DataViewFilters {...filtersProps} onChange={(_e, values) => onSetFilters(values)} values={filters} {...props}>
          <DataViewTextFilter filterId="name" title='Name' placeholder='Filter by name' />
          <DataViewTextFilter filterId="branch" title='Branch' placeholder='Filter by branch' />
        </DataViewFilters>
      }
    />
  );
};

describe('DataViewFilters', () => {
  it('renders DataViewFilters with menu and filter items', () => {
    cy.mount(<DataViewToolbarWithState />);
    cy.get('[data-ouia-component-id="DataViewFilters"]').should('exist');
    cy.get('[data-ouia-component-id="DataViewFilters"] .pf-v6-c-menu-toggle').click();

    cy.contains('Name').should('exist');
    cy.contains('Branch').should('exist');
  });

  it('can select a filter option', () => {
    cy.mount(<DataViewToolbarWithState />);
    cy.get('[data-ouia-component-id="DataViewFilters"]').should('contain.text', 'Name');
    cy.get('[data-ouia-component-id="DataViewFilters"] .pf-v6-c-menu-toggle').click();
    cy.contains('Branch').click();

    cy.get('[data-ouia-component-id="DataViewFilters"]').should('contain.text', 'Branch');
  });

  it('responds to input and clears the filters', () => {
    cy.mount(<DataViewToolbarWithState />);
    cy.get('[data-ouia-component-id="DataViewFilters"] .pf-v6-c-menu-toggle').click();
    cy.contains('Name').click();

    cy.get('input[placeholder="Filter by name"]').type('Repository one');
    cy.get('.pf-v6-c-label__text').should('have.length', 1);
    cy.get('input[placeholder="Filter by name"]').clear();
    cy.get('.pf-v6-c-label__text').should('have.length', 0);
  });

  it('displays labels for selected filters', () => {
    cy.mount(<DataViewToolbarWithState />);
    cy.get('[data-ouia-component-id="DataViewFilters"] .pf-v6-c-menu-toggle').click();
    cy.contains('Name').click();
    cy.get('input[placeholder="Filter by name"]').type('Repository one');

    cy.get('[data-ouia-component-id="DataViewFilters"] .pf-v6-c-menu-toggle').click();
    cy.contains('Branch').click();
    cy.get('input[placeholder="Filter by branch"]').type('Main branch');

    cy.get('.pf-v6-c-label__text').should('have.length', 2);
    cy.get('.pf-v6-c-label__text').eq(0).should('contain.text', 'Repository one');
    cy.get('.pf-v6-c-label__text').eq(1).should('contain.text', 'Main branch');
  });

  it('removes filters by clicking individual labels', () => {
    cy.mount(<DataViewToolbarWithState />);
    cy.get('[data-ouia-component-id="DataViewFilters"] .pf-v6-c-menu-toggle').click();
    cy.contains('Name').click();
    cy.get('input[placeholder="Filter by name"]').type('Repository one');

    cy.get('[data-ouia-component-id="DataViewFilters"] .pf-v6-c-menu-toggle').click();
    cy.contains('Branch').click();
    cy.get('input[placeholder="Filter by branch"]').type('Main branch');

    cy.get('[aria-label="Close Repository one"]').should('have.length', 1);
    cy.get('[aria-label="Close Main branch"]').should('have.length', 1);

    cy.get('[aria-label="Close Repository one"]').click();
    cy.get('[aria-label="Close Repository one"]').should('have.length', 0);

    cy.get('[aria-label="Close Main branch"]').click();
    cy.get('[aria-label="Close Main branch"]').should('have.length', 0);
  });

  it('clears all filters using the clear-all button and resets attribute to first', () => {
    cy.mount(<DataViewToolbarWithState />);
    cy.get('[data-ouia-component-id="DataViewFilters"] .pf-v6-c-menu-toggle').click();
    cy.contains('Name').click();
    cy.get('input[placeholder="Filter by name"]').type('Repository one');

    cy.get('[data-ouia-component-id="DataViewFilters"] .pf-v6-c-menu-toggle').click();
    cy.contains('Branch').click();
    cy.get('input[placeholder="Filter by branch"]').type('Main branch');

    cy.get('[data-ouia-component-id="DataViewFilters"]').should('contain.text', 'Branch');
    cy.get('[data-ouia-component-id="FiltersExampleHeader-clear-all-filters"]').should('exist').click();
    cy.get('[data-ouia-component-id="DataViewFilters"]').should('contain.text', 'Name');
  });

  it('renders grouped filters and selects a grouped filter', () => {
    cy.mount(<DataViewToolbarWithState groups={[ { id: 'source', label: 'Source', filterIds: [ 'branch' ] } ]} ungroupedPosition="end" />);
    cy.get('[data-ouia-component-id="DataViewFilters"] .pf-v6-c-menu-toggle').click();

    cy.get('.pf-v6-c-menu__group h3').should('have.text', 'Source');
    cy.get('.pf-v6-c-menu__content .pf-v6-c-divider').should('have.length', 1);
    cy.get('.pf-v6-c-menu__item-text').then(items => {
      expect(items.toArray().map(item => item.textContent)).to.deep.equal([ 'Branch', 'Name' ]);
    });

    cy.get('.pf-v6-c-menu__group').contains('Branch').click();
    cy.get('input[placeholder="Filter by branch"]').should('exist');
    cy.get('input[placeholder="Filter by name"]').should('not.exist');
  });
});
