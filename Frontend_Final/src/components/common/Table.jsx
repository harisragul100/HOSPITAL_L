// columns: [{ key, header, render?(row) }]
export default function Table({ columns, rows, rowKey = "id", empty = "Nothing to show yet." }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-gray-100 text-gray-400">
            {columns.map((c) => (
              <th key={c.key} className="px-3 py-3 font-medium whitespace-nowrap">
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 && (
            <tr>
              <td colSpan={columns.length} className="px-3 py-10 text-center text-gray-400">
                {empty}
              </td>
            </tr>
          )}
          {rows.map((row) => (
            <tr key={row[rowKey]} className="border-b border-gray-50 last:border-0 hover:bg-gray-50/60">
              {columns.map((c) => (
                <td key={c.key} className="px-3 py-3 align-middle">
                  {c.render ? c.render(row) : row[c.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
