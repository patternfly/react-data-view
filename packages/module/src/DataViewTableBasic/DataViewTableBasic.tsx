import { FC, useMemo, useState, useRef } from 'react';
import {
  ExpandableRowContent,
  InnerScrollContainer,
  OuterScrollContainer,
  Table,
  TableProps,
  Tbody,
  Td,
  Tr,
} from '@patternfly/react-table';
import { useInternalContext } from '../InternalContext';
import { DataViewTableHead } from '../DataViewTableHead';
import { DataViewTh, DataViewTr, isDataViewTdObject, isDataViewTrObject } from '../DataViewTable';
import { DataViewState } from '../DataView/DataView';

export interface ExpandableContent {
  rowId: string | number;
  columnId?: number;
  content: React.ReactNode;
}

/** extends TableProps */
export interface DataViewTableBasicProps extends Omit<TableProps, 'onSelect' | 'rows'> {
  /** Columns definition */
  columns: DataViewTh[];
  /** Current page rows */
  rows: DataViewTr[];
  /** Expanded rows content */
  expandedRows?: ExpandableContent[];
  /** Table head states to be displayed when active */
  headStates?: Partial<Record<DataViewState | string, React.ReactNode>>
  /** Table body states to be displayed when active */
  bodyStates?: Partial<Record<DataViewState | string, React.ReactNode>>
  /** Custom OUIA ID */
  ouiaId?: string;
  /** @hide Indicates if the table is resizable */
  hasResizableColumns?: boolean;
  /** Toggles expandable */
  isExpandable?: boolean;
  /** Toggles sticky columns and header */
  isSticky?: boolean;
  /** Property name used as unique row identifier for expansion tracking. When provided, expanded state follows the data through sort/filter/pagination instead of using the array index. Applicable when rows are objects with an identifying property (e.g., `id`). */
  indexBy?: string;
}

export const DataViewTableBasic: FC<DataViewTableBasicProps> = ({
  columns,
  rows,
  expandedRows,
  ouiaId = 'DataViewTableBasic',
  headStates,
  bodyStates,
  hasResizableColumns,
  isExpandable = false,
  isSticky = false,
  indexBy,
  ...props
}: DataViewTableBasicProps) => {
  const { selection, activeState, isSelectable } = useInternalContext();
  const { onSelect, isSelected, isSelectDisabled } = selection ?? {};

  const activeHeadState = useMemo(() => activeState ? headStates?.[activeState] : undefined, [ activeState, headStates ]);
  const activeBodyState = useMemo(() => activeState ? bodyStates?.[activeState] : undefined, [ activeState, bodyStates ]);

  const [expandedRowsState, setExpandedRowsState] = useState<Record<string | number, boolean>>({})
  const [expandedColumnIndex, setExpandedColumnIndex] = useState<Record<string | number, number>>({})

  const tableRef = useRef<HTMLTableElement>(null);

  const needsSeparateTbody = isExpandable;
  const isCompoundExpandable = isExpandable && !!expandedRows?.length && expandedRows.every((row) => row.columnId !== undefined);

  const renderedRows = useMemo(() => rows.map((row, rowIndex) => {
    const rowIsObject = isDataViewTrObject(row);

    // Preserve the existing key used for expansion state tracking
    const rowKey: string | number = indexBy && rowIsObject && indexBy in row
      ? String((row as unknown as Record<string, unknown>)[indexBy])
      : rowIndex;
    const rowIdentifier = indexBy && rowIsObject ? (row as unknown as Record<string, unknown>)[indexBy] : undefined;
    const reactKey = rowIdentifier != null ? `id:${typeof rowIdentifier}:${String(rowIdentifier)}` : `index:${rowIndex}`;

    const isRowExpanded = expandedRowsState[rowKey] || false;
    const expandedColIndex = expandedColumnIndex[rowKey];

    // Get the first cell to extract the row ID (used for expandable content matching when indexBy is not set)
    const rowData = rowIsObject ? row.row : row;
    const firstCell = rowData[0];
    const rowId = isDataViewTdObject(firstCell) ? (firstCell as { id?: string | number }).id : undefined;

    const matchesRow = (content: ExpandableContent) =>
      indexBy ? String(content.rowId) === String(rowKey) : content.rowId === rowId;

    // Find all expandable contents for this row
    const rowExpandableContents = isExpandable ? expandedRows?.filter(matchesRow) : [];

    // Check if the first cell in this row has isStickyColumn
    const firstCellProps = rowData[0] && isDataViewTdObject(rowData[0]) ? (rowData[0]?.props ?? {}) : {};
    const firstCellIsSticky = firstCellProps.isStickyColumn;

    const rowContent = (
      <Tr key={needsSeparateTbody ? undefined : reactKey} ouiaId={`${ouiaId}-tr-${rowIndex}`} {...(rowIsObject && row?.props)} isContentExpanded={isRowExpanded} isControlRow>
        {isSelectable && (
          <Td
            key={`select-${rowIndex}`}
            isStickyColumn={firstCellIsSticky}
            stickyMinWidth="45px"
            stickyLeftOffset="0px"
            select={{
              rowIndex,
              onSelect: (_event, isSelecting) => {
                onSelect?.(isSelecting, rowIsObject ? row : [ row ]);
              },
              isSelected: isSelected?.(row) || false,
              isDisabled: isSelectDisabled?.(row) || false,
            }}
          />
        )}
        {isExpandable && !isCompoundExpandable && (
          rowExpandableContents?.length
            ? <Td
              expand={{
                isExpanded: isRowExpanded,
                rowIndex,
                expandId: `expandable-${rowKey}`,
                onToggle: () => setExpandedRowsState(prev => ({ ...prev, [rowKey]: !prev[rowKey] })),
              }}
            />
            : <Td />
        )}
        {(rowIsObject ? row.row : row).map((cell, colIndex) => {
          const cellIsObject = isDataViewTdObject(cell);
          const cellExpandableContent = isCompoundExpandable
            ? expandedRows?.find((entry) => matchesRow(entry) && entry.columnId === colIndex)
            : undefined;

          // Get the cell props
          const cellProps = cellIsObject ? (cell?.props ?? {}) : {};
          // If the first column is sticky and selection is enabled, offset it by the selection column width
          const enhancedCellProps = colIndex === 0 && cellProps.isStickyColumn && isSelectable
            ? { ...cellProps, stickyLeftOffset: '45px' }
            : cellProps;

          return (
            <Td
              key={colIndex}
              {...enhancedCellProps}
              {...(cellExpandableContent != null && {
                compoundExpand: {
                  isExpanded: isRowExpanded && expandedColIndex === colIndex,
                  expandId: `expandable-${rowKey}`,
                  onToggle: () => {
                    setExpandedRowsState(prev => {
                      const isSameColumn = expandedColIndex === colIndex;
                      const wasExpanded = prev[rowKey];
                      return { ...prev, [rowKey]: isSameColumn ? !wasExpanded : true };
                    });
                    setExpandedColumnIndex(prev => ({ ...prev, [rowKey]: colIndex }));
                  },
                  rowIndex,
                  columnIndex: colIndex
                }
              })}
              data-ouia-component-id={`${ouiaId}-td-${rowIndex}-${colIndex}`}
            >
              {cellIsObject ? cell.cell : cell}
            </Td>
          );
        })}
      </Tr>
    );

    if (needsSeparateTbody) {
      return (
        <Tbody key={reactKey} isExpanded={isRowExpanded}>
          {rowContent}
          {rowExpandableContents?.map((expandableContent, expandIndex) => (
            <Tr key={`expand-${rowKey}${expandableContent.columnId !== undefined ? `-${expandableContent.columnId}` : `-${expandIndex}`}`} isExpanded={isCompoundExpandable ? isRowExpanded && expandedColIndex === expandableContent.columnId : isRowExpanded}>
              <Td colSpan={rowData.length + (isSelectable ? 1 : 0) + (!isCompoundExpandable ? 1 : 0)} data-expanded-column-index={expandableContent.columnId}>
                <ExpandableRowContent hasNoBackground={!isCompoundExpandable}>
                  {expandableContent.content}
                </ExpandableRowContent>
              </Td>
            </Tr>
          ))}
        </Tbody>
      );
    } else {
      return rowContent;
    }
  }), [ rows, isSelectable, isSelected, isSelectDisabled, onSelect, ouiaId, expandedRowsState, expandedColumnIndex, expandedRows, isExpandable, isCompoundExpandable, needsSeparateTbody, indexBy ]);

  const bodyContent = activeBodyState || (needsSeparateTbody ? renderedRows : <Tbody>{renderedRows}</Tbody>);

  if (isSticky) {
    return (
      <OuterScrollContainer>
        <InnerScrollContainer>
          <Table ref={tableRef} aria-label="Data table" ouiaId={ouiaId} isExpandable={isExpandable} hasAnimations {...props} isStickyHeader >
            { activeHeadState || <DataViewTableHead columns={columns} ouiaId={ouiaId} hasResizableColumns={hasResizableColumns} isSticky={isSticky} /> }
            { bodyContent }
          </Table>
        </InnerScrollContainer>
      </OuterScrollContainer>
    );
  } else {
    return (
      <Table ref={tableRef} aria-label="Data table" ouiaId={ouiaId} isExpandable={isExpandable} hasAnimations {...props}>
        { activeHeadState || <DataViewTableHead columns={columns} ouiaId={ouiaId} hasResizableColumns={hasResizableColumns} isSticky={isSticky} /> }
        { bodyContent }
      </Table>
    );
  }
};

export default DataViewTableBasic;
