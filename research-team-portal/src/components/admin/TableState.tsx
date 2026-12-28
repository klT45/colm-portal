import React from 'react';

interface TableStateProps {
  children: React.ReactNode;
  colSpan?: number;
  className?: string;
}

export const TableState: React.FC<TableStateProps> = ({
  children,
  colSpan,
  className = 'p-8 text-center text-slate-500',
}) => {
  if (colSpan !== undefined) {
    return (
      <tr>
        <td colSpan={colSpan} className={className}>
          {children}
        </td>
      </tr>
    );
  }

  return <div className={className}>{children}</div>;
};
