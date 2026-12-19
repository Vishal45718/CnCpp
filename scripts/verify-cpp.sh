#!/usr/bin/env bash
set -euo pipefail
if ! command -v g++ >/dev/null 2>&1; then echo 'g++ is unavailable; install GCC to run the C++11 verification snippets.' >&2; exit 127; fi
tmpdir=$(mktemp -d)
trap 'rm -rf "$tmpdir"' EXIT
cat > "$tmpdir/snippets.cpp" <<'CPP'
#include <iostream>
#include <utility>
int main() {
  int x = 42;
  int* p = &x;
  std::cout << "pointer: " << *p << '\n';
  int values[] = {10, 20, 30};
  std::cout << "array decay: " << *(values + 1) << '\n';
  int* end = values + 3;
  std::cout << "one past: " << (end - values) << '\n';
  const int fixed = 7;
  const int* readOnly = &fixed;
  std::cout << "const pointer: " << *readOnly << '\n';
  int& alias = x;
  alias = 50;
  std::cout << "reference: " << x << '\n';
  int moved = std::move(x);
  std::cout << "move: " << moved << '\n';
}
CPP
g++ -std=c++11 -Wall -Wextra "$tmpdir/snippets.cpp" -o "$tmpdir/snippets"
"$tmpdir/snippets"
