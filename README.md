# MemCanvas: C++ Chapter 7 Memory Lab

A small interactive lab for exploring pointers, arrays, and references from Stroustrup's *The C++ Programming Language*, 4th edition. The canvas uses illustrative addresses so you can follow relationships without depending on your machine's actual address layout.

## Run it locally

Requirements: Node.js 20 or newer and npm.

```sh
npm install
npm run dev
```

Open the local URL printed by Vite. To create and test a production build:

```sh
npm test
npm run build
```

`npm run verify:cpp` also compiles short examples with `g++ -std=c++11 -Wall -Wextra` when GCC is installed.

## Chapter 7 concept map

| Lab | Topics | Sections |
| --- | --- | --- |
| Pointers & nullptr | Object addresses, indirection, null pointers, `void*` and casts | §7.2, §7.2.1, §7.2.2 |
| Arrays, decay & C-strings | Array storage, array-to-pointer conversion, function parameters, terminators | §7.3, §7.3.2, §7.4.3 |
| Pointer arithmetic | Element-scaled movement, same-array subtraction, `ptrdiff_t`, one-past pointers | §7.4, §7.4.1 |
| const & pointer types | `const T*`, `T* const`, `const T* const` | §7.5 |
| References & move | Lvalue references, rvalue references, `std::move`, lifetime and dangling references | §7.7, §7.7.1, §7.7.2 |
| Pointers vs references | Optional and reseatable handles, reference parameters, choosing interfaces | §7.7.4, §7.8 |

Each lab has a “Try breaking it” switch with a compile-time error and a separate runtime undefined-behaviour or lifetime example. Those snippets are teaching examples; the app does not execute unsafe code.

## What the memory canvas represents

The displayed byte addresses are an explanatory model, not addresses read from a running C++ process. In common implementations, local automatic objects are associated with stack storage and dynamic objects created with `new` are associated with a free store/heap. The C++ language specifies object lifetimes and storage duration, not a universal physical stack/heap layout. A pointer becomes dangling when the pointed-to object's lifetime ends; its old address does not keep that object alive. `nullptr` represents a null pointer value that points to no object, so it must not be dereferenced.

The `sizeof` and `alignof` badges and padding ruler illustrate layout rules; the shown sizes are assumptions for the displayed example, not portable promises for every target.

## Add a lab module

1. Add the module's title, section reference, and icon to the `labs` list in `src/App.tsx`.
2. Add its interaction state with `useState` and a focused control section. Keep explanatory details behind a toggle when they are secondary.
3. Add its code sample and memory cells to the `code` and `cells` selections. Use `MemoryGrid`, `SvgArrows`, and `CodePane` for the shared canvas pieces.
4. Add an entry to `breakContent` with one compile error and one clearly labeled UB or lifetime case.
5. Run `npm test` and `npm run build` before submitting.

Pure layout, arithmetic, or scoring logic belongs in `src/lib/learning.ts`; its Vitest tests live beside it in `src/lib/learning.test.ts`.
