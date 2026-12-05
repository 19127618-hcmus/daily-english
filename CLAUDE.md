Project that create webapp for learning english

## Rules

### English only in code
Everything in the codebase must be in English so it reads professionally:
- identifiers (variables, functions, types, CSS classes/variables, DB values and enum values)
- comments and JSDoc, log/error messages in scripts, SQL comments in migrations
- file, folder and route names (`/student`, `/teacher`, not `/hs`, `/gv`), URL query params
- README/docs, and commit messages and PR descriptions

The only allowed Vietnamese:
- the second argument of `tr("English", "Tiếng Việt")` and the `vi` fields of label tables (UI translations for the Vietnamese language option)
- people's names in sample data (e.g. "Minh Anh")
- stored values that existing data depends on (e.g. the `hocsinh.dailyenglish.app` student email domain) — leave them, with an English comment explaining why

Before finishing a change, check new or edited lines for Vietnamese outside those cases.
