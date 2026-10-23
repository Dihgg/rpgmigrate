# Releasing RPG Migrate

RPG Migrate uses Conventional Commit messages and
[`commit-and-tag-version`](https://www.npmjs.com/package/commit-and-tag-version)
for semantic versions, changelog generation, release commits, and Git tags.
GitHub Actions publishes pushed `v*` tags to npm through trusted publishing;
the repository does not need an npm access-token secret.

## Initial publication

npm requires a package to exist before a trusted publisher can be attached.
Publish `1.0.0` once from an npm account protected by 2FA:

```bash
npm login
npm publish --access public
```

Then configure the package's trusted publisher on npmjs.com:

- Provider: GitHub Actions
- Organization or user: `Dihgg`
- Repository: `rpgmigrate`
- Workflow filename: `publish.yml`
- Environment: leave empty
- Allowed action: `npm publish`

The first successful trusted publication must happen within two days of
creating the relationship. Create the next patch release promptly by following
the normal release process below.

## Normal release process

Start from a clean, current `main` branch:

```bash
git switch main
git pull --ff-only
npm ci
npm run check
npm test
```

Choose the appropriate semantic-version increment:

```bash
npm run release:patch
npm run release:minor
npm run release:major
```

The release command updates `package.json` and `package-lock.json`, updates
`CHANGELOG.md`, creates a release commit, and creates a matching `v*` tag.
Review both before pushing:

```bash
git show --stat
git tag --points-at HEAD
```

Push the release commit and tag:

```bash
git push --follow-tags origin main
```

The tag starts `.github/workflows/publish.yml`. The workflow checks that the
tag matches the package version, installs from the lockfile, validates the
source, runs tests, previews the tarball, and publishes through npm OIDC.

After the workflow finishes:

```bash
npm view rpgmigrate version
npx --yes rpgmigrate@latest --help
```
