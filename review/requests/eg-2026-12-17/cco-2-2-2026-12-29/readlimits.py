"""Section 2's read limits as git pathspecs for a repository-wide search (review/PROTOCOL.md).

Each exclusion applies at every depth, so a copy of a restricted path below a snapshot prefix is excluded too.
The harness exclusion also removes the UI contract, which the builder may read: a search here skips it.
"""
RESTRICTED_GLOBS = (
    "**/harness/**",
    "**/tools/run-witnesses.mjs",
    "**/tools/lib/**",
    "**/tools/oracle/**",
    "**/aids/**",
    "**/judge*",
    "**/judge*/**",
    "**/m7/ci-*",
    "**/m7/ci-*/**",
    "**/m8/ci-*",
    "**/m8/ci-*/**",
)
EXCLUDES = tuple(f":(exclude,glob){g}" for g in RESTRICTED_GLOBS)
# Not read limits: the pinned ontology inputs themselves, which list every term.
NOT_USAGE = (":(exclude)vendor/", ":(exclude)ontology/")
