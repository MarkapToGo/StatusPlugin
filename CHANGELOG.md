# Changelog

All notable changes to the **StatusPlugin** project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [Unreleased]

### Fixed
- The update check asked Modrinth for a project that does not exist, so admins were never told about new versions. It now uses the right address.

---

## [7.1.6] - 2026-12-23

### Added
- Support for Minecraft 26.4 and 26.4.1. The plugin is still compiled against Paper API 26.2 with `api-version: '26.2'`, so 26.2 and 26.3 servers keep working. Tests now run against Paper API 26.4.1.

---

## [7.1.5] - 2026-10-09

### Added
- Online admins (`statusplugin.admin`) are notified when a player suggests a status, with a clickable `[View]` that opens `/status-admin requests list`. The message is `admin-requests-new` in `language.yml`.

---

## [7.1.4] - 2026-10-03

### Changed
- Tab list refresh computes server-wide placeholders (online count, world counts, TPS, time, …) once per refresh instead of once per line and player, and parses header/footer lines without player-specific placeholders only once. With 100 players a refresh dropped from ~110 ms to ~6 ms on the main thread.
- List names, nametag team prefixes and header/footer are only sent when they changed. Previously every refresh broadcast ~20,000 packets at 100 players (~0.7 MB/s); now only the header/footer is re-sent.
- Joining no longer refreshes every online player's tab list; others only get an updated header/footer (online count) on the next tick, shared by all joins in that tick. The online count now also updates right after a player quits.
- Chat messages are rendered once instead of once per viewer (`ChatRenderer.viewerUnaware`), ~100× less work per message at 100 players. This also avoids one main-thread PlaceholderAPI lookup per viewer when the chat format contains PAPI placeholders.
- Parsed status, death count, name/status color and URL hover components are cached instead of re-parsed on every use; config values like `tablist.enabled`, `chat.enabled` and the sorting priority are read once per (re)load.
- The tab refresh only re-renders a list name or sort team when the player's status, deaths or country changed (list names using PlaceholderAPI are still re-rendered every time). Names and teams changed by other plugins are still restored on the next refresh.
- Player statuses and status requests are saved in the background (at most every 5 seconds) instead of rewriting the whole file on the main thread for every `/status`, `/status-clear`, suggestion, accept/deny and first join with a default status. Data is still saved immediately on reload and shutdown.
- The LibertyBans mute check uses LibertyBans' cache of online players' mutes instead of a database query per chat message. It now also catches IP mutes, the same mutes LibertyBans itself enforces.

### Fixed
- A chat message or placeholder request during `/status-admin reload` (or while a status suggestion is accepted) could briefly see no status for a player.

### Added
- `benchmark/`: test-server benchmark with 100 bots, plus a check that two plugin versions render identical tab lists, nametags and chat (see `benchmark/README.md`).

---

## [7.1.3] - 2026-09-09

### Fixed
- Fixed `java.lang.IllegalStateException: zip file closed` error in the `OkHttp TaskRunner` thread during plugin disablement or server shutdown by removing shaded OkHttp background threads and switching to the standard library HTTP client.

### Changed
- Migrated all HTTP requests in `VersionChecker` (Modrinth update checking) and `CountryManager` (IP geolocation lookup) to native JDK `java.net.http.HttpClient`.
- Cleaned up HTTP resource teardown using modern `HttpClient.close()`.

### Removed
- Removed dependencies on `com.squareup.okhttp3:okhttp`, `okio`, and `kotlin-stdlib`, significantly reducing shaded plugin JAR size from ~2.8 MB to ~159 KB (~94% reduction).

---

## [7.1.2] - 2026-09-06

### Added
- New setting `requests.append-clear-color` (default: `true`) to automatically append a clear color code (`<reset>`) at the end of suggested statuses, ensuring the player's name does not inherit the status color in chat or tablist/nametag.

---

## [7.1.1] - 2026-09-06

### Added
- Recommended color code generator website setting (`requests.generator-website`) in `config.yml` (default: `https://www.birdflop.com/resources/rgb/`), shown with an interactive clickable link in `/status-suggest info` (hidden if set to empty).
- Dedicated aliases for commands: `/statusadmin`, `/statussuggest`, `/statusclear`, `/statuspreview`, and `/st`.
- Automated unit test suite in `StatusAdminCommandTest`.

### Fixed
- Fixed `ArrayIndexOutOfBoundsException` when tab-completing `/status-admin` with empty or null argument arrays.
- Fixed format examples in `/status-suggest info` translating the syntax code on the left into color instead of showing literal tags.
- Hardened all command suggestion handlers against empty or null arguments.

---

## [7.1] - 2026-09-06

### Added
- **Status Suggestion System**:
  - `/status-suggest <format>`: Allows players to submit custom status suggestions directly in-game.
  - `/status-suggest info`: Provides guidelines, submission limits, syntax examples, and live preview rendering.
  - Bracket requirement enforcement (must start with `[` and end with `]`), configurable in `config.yml`.
  - Configurable minimum/maximum length constraints (excluding color/formatting tags) and submission throttling per player.
  - Interactive admin review tools:
    - `/status-admin requests list` featuring interactive MiniMessage click actions (`[✔ Accept]`, `[✖ Deny]`).
    - `/status-admin requests accept <id> <name>`: Automatically injects accepted status into `status-options.yml`, assigns it to the submitter, and notifies them.
    - `/status-admin requests deny <id> <reason>`: Rejects the submission with an admin-specified explanation.
  - Offline player notification delivery upon reconnection for approved or rejected requests.
  - Persistent data storage for suggestion tracking in `status-requests.yml`.
- **Testing & Quality Assurance**:
  - Configured JUnit 5 (`junit-jupiter`) in Gradle build script.
  - Added unit test suite (`ColorUtilTest`) validating MiniMessage gradients, Bukkit legacy hex format (`&x&r&r...`), bracket detection, and suggestion lifecycle records.
- **Permission Declarations**:
  - Added explicit permission trees to `paper-plugin.yml` (`statusplugin.admin`, `statusplugin.reload`, `statusplugin.mod`).

### Changed
- **Platform & Toolchain Migration**:
  - Updated target Paper API to `26.2.build.+` with `api-version: '26.2'`.
  - Configured Gradle Java toolchain for Java 25.
  - Enabled compiler warnings (`-Xlint:all`, `-Xlint:-processing`) and resource filtering for `paper-plugin.yml`.
- **Scoreboard Team & Sorting Management**:
  - Overhauled team management in `TabListManager` and `NametagManager` to prevent team collision and scoreboard pollution.
  - Added startup and shutdown cleanup routines targeting stale `sp_` and `sp_sort_` scoreboard teams.
  - Enforced thread-safe operations for scoreboard modifications and tab list header/footer updates.
- **Color & Placeholder Utilities**:
  - Added support for Bukkit legacy hex syntax (`&x&6&5&F&F&6&4`), standard hex (`&#rrggbb`), and MiniMessage tags.
  - Hardened `PlaceholderUtil` against asynchronous execution with main-thread synchronization dispatch.
  - Added HTTP resource disposal (`OkHttpClient` connection pool & dispatcher cleanup) in `VersionChecker.shutdown()`.

### Fixed
- Fixed `/status-admin` tab completion throwing out-of-bounds exception on empty arguments.
- Ensured all `/status-admin` subcommands (`set`, `reload`, `deaths`, `requests`, `help`) and arguments properly tab-complete.
- Fixed integer overflow potential with rotating tab list index (`rotatingIndex.get() & Integer.MAX_VALUE`).
- Fixed duplicate read timeout initialization in `VersionChecker`.
- Fixed tab list list-name async invocation warning by checking `Bukkit.isPrimaryThread()`.

---

## [7.0.9] - 2026-01-18

### Added
- Name coloring for chat and player tab list.
- Configurable color presets for player display names.

---

## [7.0.8] - 2026-01-15

### Changed
- Excluded vanished players (via Vanish API / metadata) from online player count placeholders.

---

## [7.0.7] - 2026-01-12

### Added
- Modular chat color formatting and permission-based color options.

---

## [7.0.6] - 2026-01-10

### Added
- Admin chat color configuration and dedicated rank colors.

---

## [7.0.5] - 2026-01-08

### Changed
- Added safeguards and configuration documentation regarding scoreboard team conflicts with external tab/nametag plugins.

---

## [7.0.4] - 2026-01-05

### Added
- Configuration toggle to enable or disable the version update checker.

---

## [7.0.2] - 2026-01-02

### Added
- PlaceholderAPI support and compatibility improvements for SimpleNicks.

---

## [7.0.1] - 2026-01-01

### Added
- Initial complete rewrite for Paper 1.20+ with native MiniMessage formatting.
- `AsyncChatEvent` integration via custom non-canceling `ChatRenderer`.
- Dynamic tab list formatting with header/footer, rotating announcements, and status sorting.
- Optional scoreboard nametag system with death message and join message cleaning.
- Persistent death tracker with administration commands.
- Geographic country display via GeoIP / IP lookup integration.
- Soft-dependency hooks for PlaceholderAPI, TAB, and LibertyBans.
