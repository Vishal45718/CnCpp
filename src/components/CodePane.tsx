export function CodePane({ code, activeLine, title = 'main.cpp' }: { code: string; activeLine?: number; title?: string }) {
  return <section className="code-pane"><header><span>{title}</span><span>C++11</span></header><pre>{code.split('\n').map((line, i) => <code className={i + 1 === activeLine ? 'active' : ''} key={i}><i>{i + 1}</i>{line || ' '}</code>)}</pre></section>;
}
