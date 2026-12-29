import React from 'react';
import { cn } from '../../utils/cn';

export interface TableColumn<T> {
  key: string;
  header: string;
  align?: 'left' | 'right' | 'center';
  className?: string;
  render: (row: T) => React.ReactNode;
}

interface DataTableProps<T> {
  columns: TableColumn<T>[];
  data: T[];
  rowKey: (row: T) => string;
  footer?: React.ReactNode;
  className?: string;
}

export function DataTable<T>({
  columns,
  data,
  rowKey,
  footer,
  className,
}: DataTableProps<T>) {
  return (
    <section
      className={cn(
        'bg-surface border border-outline rounded-lg overflow-hidden shadow-sm',
        className,
      )}
    >
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead className="bg-surface-container-low border-b border-outline">
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key}
                  scope="col"
                  className={cn(
                    'px-gutter-md py-3 text-on-surface-variant font-label text-label-md whitespace-nowrap',
                    col.align === 'right' && 'text-right',
                    col.align === 'center' && 'text-center',
                    col.className,
                  )}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-outline">
            {data.map((row) => (
              <tr
                key={rowKey(row)}
                className="hover:bg-surface-container-low transition-colors duration-state-change"
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={cn(
                      'px-gutter-md py-3.5',
                      col.align === 'right' && 'text-right',
                      col.align === 'center' && 'text-center',
                      col.className,
                    )}
                  >
                    {col.render(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {footer && (
        <footer className="px-gutter-md py-3 border-t border-outline bg-surface-container-low">
          {footer}
        </footer>
      )}
    </section>
  );
}
