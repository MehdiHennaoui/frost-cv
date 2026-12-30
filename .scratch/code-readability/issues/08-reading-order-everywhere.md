# 08: Reading order everywhere

**What to build:** Every remaining file reads from the general to the detail, so the whole app follows the same order.

**Blocked by:** 06, 07

**Status:** ready-for-agent

- [ ] Every source file follows the top-down-file-order rule, except generated files and the shadcn wrappers
- [ ] Only moves inside a file: no rename, no logic change, no new file
- [ ] A constant that must be ready while the module loads stays where it is
- [ ] Existing assertions are unchanged, and lint, typecheck and tests pass
