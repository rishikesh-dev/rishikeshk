# Build verification

All three checks used an isolated checkout of the portfolio with the existing dependencies, without changing the working copy.

| Scenario | Exit code | Observed result |
| --- | --- | --- |
| Network available | 0 | GitHub's repository metadata API returned HTTP 200. The configured content repository returned HTTP 404, so the build logged the bundled fallback and generated both pages. The build populated the GitHub metadata cache. |
| Network blocked | 0 | IPv4 and IPv6 sockets were denied for the build process and its children. The build used the bundled JSON and cached GitHub metadata for Journeo, FlutterShip, and Inveio, then generated both pages. |
| Missing required project field | 1 | With the network blocked and no content cache, deleting the first project's description stopped the build. |

```text
Portfolio content: src/content/projects.json[0].description: expected a non-empty string.
```

The valid JSON was restored in the isolated checkout and verified byte for byte against the working copy.
