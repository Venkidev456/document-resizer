export interface ArticleSection {
  heading: string;
  paragraphs: string[];
  table?: { headers: string[]; rows: string[][]; caption?: string };
}

/** Server-rendered long-form help for a tool page: how it works, when to use it, what to watch out for. */
export default function ToolArticle({ sections }: { sections: ArticleSection[] }) {
  return (
    <section className="mx-auto max-w-5xl px-4 pb-12" data-testid="tool-article">
      {sections.map((section) => (
        <div key={section.heading} className="mt-10 first:mt-0">
          <h2 className="text-2xl font-bold">{section.heading}</h2>
          {section.paragraphs.map((paragraph) => (
            <p key={paragraph.slice(0, 40)} className="mt-4 max-w-3xl leading-7 text-gray-700">
              {paragraph}
            </p>
          ))}
          {section.table && (
            <>
              <div className="mt-5 overflow-x-auto" tabIndex={0} role="region" aria-label={section.heading}>
                <table className="w-full min-w-[28rem] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b-2 border-gray-300">
                      {section.table.headers.map((header) => (
                        <th key={header} scope="col" className="px-3 py-2 font-semibold text-gray-900">
                          {header}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {section.table.rows.map((row) => (
                      <tr key={row[0]} className="border-b border-gray-200">
                        <th scope="row" className="px-3 py-2 font-medium text-gray-900">{row[0]}</th>
                        {row.slice(1).map((cell, i) => (
                          <td key={i} className="px-3 py-2 text-gray-700">{cell}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {section.table.caption && <p className="mt-3 max-w-3xl text-sm text-gray-600">{section.table.caption}</p>}
            </>
          )}
        </div>
      ))}
    </section>
  );
}
