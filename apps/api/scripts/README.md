# Developer scripts

Add scripts only when their commands work. Useful later: starting a disposable test database, applying migrations, loading redistributable image fixtures, running direct-HTTP acceptance, and collecting benchmark/profile evidence.

Keep credentials in the environment, fail on errors, print actionable usage, and never download private user images as fixtures. The root Makefile already covers basic Go verification and builds.
