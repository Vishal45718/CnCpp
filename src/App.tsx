import { useMemo, useState } from 'react';
import { CodePane } from './components/CodePane';
import { MemoryGrid, type MemoryCell } from './components/MemoryGrid';
import { SvgArrows } from './components/SvgArrows';
import { layoutBytes, pointerArithmetic, quizScore } from './lib/learning';

const labs = [
  { title: 'Pointers & nullptr', section: '§7.2 · §7.2.1 · §7.2.2', icon: '↗' },
  { title: 'Arrays, decay & C-strings', section: '§7.3 · §7.3.2 · §7.4.3', icon: '▦' },
  { title: 'Pointer arithmetic', section: '§7.4 · §7.4.1', icon: '±' },
  { title: 'const & pointer types', section: '§7.5', icon: '⊙' },
  { title: 'References & move', section: '§7.7 · §7.7.1 · §7.7.2', icon: '⇢' },
  { title: 'Pointers vs references', section: '§7.7.4 · §7.8', icon: '◈' },
];
const questions = [
  { q: 'An optional object argument may be absent.', options: ['T*', 'T&', 'const T&', 'T&&'], answer: 0, why: 'A pointer can be nullptr to express absence; references must bind to an object.' },
  { q: 'Pass a large read-only object without copying.', options: ['T*', 'T&', 'const T&', 'T&&'], answer: 2, why: 'A const lvalue reference avoids copying and prevents mutation through that name.' },
  { q: 'A function needs to reseat its local handle to another object.', options: ['T*', 'T&', 'const T&', 'T&&'], answer: 0, why: 'A pointer can be reassigned; a reference remains bound to its original object.' },
  { q: 'A sink receives a temporary and may take its resources.', options: ['T*', 'T&', 'const T&', 'T&&'], answer: 3, why: 'An rvalue reference can bind to an rvalue and enable move construction.' },
];

export default function App() {
  const [active, setActive] = useState(0);
  const [done, setDone] = useState<number[]>([]);
  const [breaking, setBreaking] = useState(false);
  const [target, setTarget] = useState<'x' | 'y' | 'null'>('x');
  const [arrayMode, setArrayMode] = useState(false);
  const [index, setIndex] = useState(1);
  const [constMode, setConstMode] = useState(0);
  const [refMode, setRefMode] = useState(false);
  const [lifetimeEnded, setLifetimeEnded] = useState(false);
  const [answer, setAnswer] = useState<number | undefined>();
  const [quizIndex, setQuizIndex] = useState(0);
  const [answered, setAnswered] = useState<Array<number | undefined>>([]);
  const layout = useMemo(() => layoutBytes([{ size: 1, alignment: 1 }, { size: 4, alignment: 4 }, { size: 8, alignment: 8 }]), []);
  const score = quizScore(answered, questions.map(q => q.answer));
  const select = (n: number) => { setActive(n); setBreaking(false); setAnswer(answered[n]); };
  const complete = () => setDone(old => old.includes(active) ? old.filter(n => n !== active) : [...old, active]);
  const breakContent = [
    [ ['Compile error', 'int* p = 42;', 'An integer is not implicitly an object address.'], ['Undefined behaviour', '*static_cast<int*>(nullptr);', 'The cast does not make a null pointer safe to dereference.'] ],
    [ ['Compile error', 'int* p = "hello";', 'A string literal decays to const char*, not int*.'], ['Undefined behaviour', 'char* p = const_cast<char*>("hi"); *p = \'H\';', 'Casting away const does not permit modifying a string literal.'] ],
    [ ['Compile error', 'double d = 1; int* p = &d;', 'Pointer arithmetic requires a pointer to a complete object type.'], ['Undefined behaviour', 'int a[3]{}; int* p = a + 4; *p;', 'Only pointers within the array or one past it may be formed; dereferencing one-past is UB.'] ],
    [ ['Compile error', 'const int* p = &x; *p = 4;', 'The pointed-to int is read-only through this pointer.'], ['Undefined behaviour', 'const int x = 1; *const_cast<int*>(&x) = 2;', 'Changing an object that was actually declared const is undefined behaviour.'] ],
    [ ['Compile error', 'int& r;', 'A reference must be initialized.'], ['Dangling / UB', 'int* p; { int x=1; p=&x; } *p;', 'The local object lifetime ended; p dangles and cannot be used.'] ],
    [ ['Compile error', 'int& r = nullptr;', 'A reference cannot bind to nullptr.'], ['Undefined behaviour', 'int* p=nullptr; ++p;', 'Null pointer arithmetic is not defined as stepping through an array.'] ],
  ][active];

  const code = [
    `int x = 42;\nint y = 99;\nint* p = &x;\nvoid* raw = p;\nint* restored = static_cast<int*>(raw);\n// sizeof(p) = ${8} B · alignof(int*) = ${8} B`,
    `char word[] = "Hi";\nchar* first = word; // array-to-pointer conversion\nvoid print(char text[]) {\n  // parameter is char*\n}\n// sizeof(word) = ${3} B · sizeof(first) = ${8} B`,
    `int values[5] = {10,20,30,40,50};\nint* p = values + ${index};\nptrdiff_t distance = p - values;\n// element offset = ${pointerArithmetic(index, 4).elementOffset}\n// byte offset = ${pointerArithmetic(index, 4).byteOffset} B`,
    `${['int* p', 'const int* p', 'int* const p', 'const int* const p'][constMode]} = &x;\n// ${['both pointee and pointer mutable', 'read-only through p; p can reseat', 'p cannot reseat; *p can change', 'neither pointer nor pointee mutable'][constMode]}`,
    `int x = 10;\nint& lref = x;\nint&& rref = std::move(x);\n// std::move casts to an rvalue reference\n// it does not itself move data`,
    `int* maybe = nullptr; // optional / reseatable\nint value = 10;\nint& alias = value; // must bind, cannot reseat\n// SCORE: ${score} / ${questions.length}`,
  ][active];

  const cells: MemoryCell[] = active === 2
    ? Array.from({ length: 5 }, (_, i) => ({ address: `+${i * (index > -1 ? 4 : 4)} B`, label: `values[${i}]`, value: ['10', '20', '30', '40', '50'][i], tone: (index === i ? 'pointer' : 'reference') as MemoryCell['tone'] }))
    : [{ address: '0x1000 · +0 B', label: lifetimeEnded ? 'int x · lifetime ended' : 'int x · stack', value: lifetimeEnded ? 'expired' : 42, tone: lifetimeEnded ? 'error' : 'reference' }, { address: '0x1004 · +4 B', label: 'int y · stack', value: 99, tone: 'reference' }, { address: '0x1008 · +8 B', label: 'pointer p', value: target === 'null' ? 'nullptr' : lifetimeEnded && target === 'x' ? 'dangling → 0x1000' : `→ ${target}`, tone: target === 'null' ? 'warning' : lifetimeEnded && target === 'x' ? 'error' : 'pointer' }];

  return <div className="shell">
    <aside className="sidebar"><a className="brand" href="#"><b>0x</b><span>MemCanvas<small>Stroustrup Ch. 7 · Memory Lab</small></span></a><div className="progress-label"><span>PROGRESS</span><span>{done.length} / 6</span></div><div className="progress"><i style={{ width: `${done.length / 6 * 100}%` }} /></div><nav>{labs.map((lab, i) => <button key={lab.title} onClick={() => select(i)} className={active === i ? 'selected' : ''}><b className={done.includes(i) ? 'complete' : ''}>{done.includes(i) ? '✓' : lab.icon}</b><span>{lab.title}<small>{lab.section}</small></span></button>)}</nav><footer><span>● Pointers</span><span>● References</span><span>● UB / warning</span></footer></aside>
    <main className="workspace"><header className="topbar"><div><small className="eyebrow">MODULE {String(active + 1).padStart(2, '0')} / 06　·　{labs[active].section}</small><h1>{labs[active].title}</h1></div><div className="top-actions"><button className="quiet" onClick={complete}>{done.includes(active) ? '✓ Mastered' : '○ Mark mastered'}</button><button className="quiet" disabled={!active} onClick={() => select(active - 1)}>← Prev</button><button className="quiet" disabled={active === 5} onClick={() => select(active + 1)}>Next →</button></div></header>
      <section className="content"><div className="lab-grid"><article className="panel memory-panel"><div className="panel-head"><span>MEMORY CANVAS <small>illustrative 64-bit layout</small></span><span className="badge">sizeof(int) 4 B</span><span className="badge">alignof(int) 4 B</span></div><div className="ruler"><span>BYTE OFFSET</span>{[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15].map(n => <i key={n}>{n}</i>)}</div><MemoryGrid cells={cells} /><div className="marker-row"><span className={lifetimeEnded ? 'marker warn' : 'marker safe'}>{lifetimeEnded ? 'Lifetime ended' : 'Lifetime active'}</span><span className={target === 'null' ? 'marker warn' : lifetimeEnded ? 'marker danger' : 'marker'}>{target === 'null' ? 'nullptr · no object' : lifetimeEnded ? 'Dangling pointer' : 'Object alive'}</span><span className="marker danger">UB if invalid dereference</span></div><div className="arrow-wrap"><SvgArrows arrows={[{ id: 'pointer', from: { x: 200, y: 2 }, to: { x: target === 'y' ? 350 : 80, y: 62 }, tone: target === 'null' ? 'muted' : 'pointer-arrow' }]} /></div><p className="explain">The grid shows named objects and pointer values at illustrative addresses. Stack/heap labels describe common storage patterns; actual C++ object layout and addresses depend on the implementation.</p></article>
        <div className="right-col"><section className="panel controls"><h2>INTERACTIVE EXPLORER</h2>{active === 0 && <div className="button-row"><button onClick={() => setTarget('x')}>p = &amp;x</button><button onClick={() => setTarget('y')}>p = &amp;y</button><button onClick={() => setTarget('null')}>p = nullptr</button><button onClick={() => setTarget(target === 'null' ? 'x' : 'null')}>Try *p</button><button onClick={() => setTarget('x')}>void* → static_cast&lt;int*&gt;</button></div>}{active === 1 && <div><label className="switchline"><input type="checkbox" checked={arrayMode} onChange={e => setArrayMode(e.target.checked)} /> Array decay in function parameter</label><p className="explain">{arrayMode ? 'void show(int a[]) is adjusted to void show(int* a); the bound is not carried by the parameter.' : 'int a[5] is an array object here; sizeof(a) is 20 B on this example implementation.'}</p></div>}{active === 2 && <div className="button-row"><button onClick={() => setIndex(Math.max(0, index - 1))}>− previous</button><span className="badge">index {index}</span><button onClick={() => setIndex(Math.min(5, index + 1))}>+ next</button><button onClick={() => setIndex(5)}>one past</button></div>}{active === 3 && <div className="button-row">{['T*', 'const T*', 'T* const', 'const T* const'].map((s, i) => <button className={constMode === i ? 'active' : ''} key={s} onClick={() => setConstMode(i)}>{s}</button>)}</div>}{active === 4 && <div className="button-row"><button className={!refMode ? 'active' : ''} onClick={() => setRefMode(false)}>T&amp; · lvalue</button><button className={refMode ? 'active' : ''} onClick={() => setRefMode(true)}>T&amp;&amp; · rvalue</button><button onClick={() => setRefMode(true)}>std::move(x)</button><button onClick={() => setLifetimeEnded(v => !v)}>{lifetimeEnded ? 'Restore lifetime' : 'End x lifetime'}</button></div>}{active === 5 && <div className="quiz"><p>SCENARIO {quizIndex + 1} / {questions.length}</p><p>{questions[quizIndex].q}</p><div className="button-row">{questions[quizIndex].options.map((o, i) => <button key={o} className={answer === i ? 'active' : ''} onClick={() => { setAnswer(i); setAnswered(old => { const next = [...old]; next[quizIndex] = i; return next; }); }}>{o}</button>)}</div><div className="button-row"><button disabled={!quizIndex} onClick={() => { const n = Math.max(0, quizIndex - 1); setQuizIndex(n); setAnswer(answered[n]); }}>← Previous</button><button disabled={quizIndex === questions.length - 1} onClick={() => { const n = Math.min(questions.length - 1, quizIndex + 1); setQuizIndex(n); setAnswer(answered[n]); }}>Next →</button></div><p className="explain">Score {score} / {questions.length}. {answer !== undefined ? questions[quizIndex].why : 'Choose a type for the current scenario.'}</p></div>}
          <label className="switchline break-toggle"><input type="checkbox" checked={breaking} onChange={e => setBreaking(e.target.checked)} /> Try breaking it <small>compile errors vs runtime UB</small></label>
          {breaking && <div className="break-list">{breakContent.map(([kind, snippet, why]) => <div key={kind}><strong className={kind.includes('error') ? 'red' : 'amber'}>{kind}</strong><code>{snippet}</code><p>{why}</p></div>)}</div>}
        </section><CodePane code={code} activeLine={2} /><section className="panel note"><b>REMEMBER</b><p>{active === 0 ? 'void* stores an object address but has no pointee type: cast back to the correct object-pointer type before using it.' : active === 1 ? 'Array-to-pointer conversion loses the array bound; function parameters written T a[] are adjusted to T*.' : active === 2 ? 'Subtract pointers only when they refer into the same array (or one past it). The result type is ptrdiff_t and counts elements.' : active === 3 ? 'Read the declaration from the identifier outward: const may qualify the pointed-to object, the pointer, or both.' : active === 4 ? 'T& binds to lvalues. T&& binds to rvalues. std::move is a cast that enables moving; it does not move by itself.' : 'Use pointers for optional or reseatable references. Use references when a valid object is required.'}</p></section></div></div></section>
      <div className="module-nav"><button disabled={!active} onClick={() => select(active - 1)}>← Previous concept</button><span>Module {active + 1} of 6</span><button disabled={active === 5} onClick={() => select(active + 1)}>Next concept →</button></div>
    </main>
  </div>;
}
