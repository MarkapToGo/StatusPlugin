<div align="center">

<img src="docs/icon.png" width="112" alt="The icon of StatusPlugin: the word STATUS in golden pixel letters">

# StatusPlugin

**Let your players show what they're up to.**<br>
A status in front of the name, in chat and in the tab list, like in CraftAttack.

[**Download on Modrinth**](https://modrinth.com/plugin/statusplugin-like-in-craftattack) &nbsp;·&nbsp; [GitHub releases](https://github.com/MarkapToGo/StatusPlugin/releases) &nbsp;·&nbsp; [Report a problem](https://github.com/MarkapToGo/StatusPlugin/issues)

[What it can do](#what-it-can-do) &nbsp;·&nbsp; [Install](#install) &nbsp;·&nbsp; [Commands](#commands) &nbsp;·&nbsp; [Make it yours](#make-it-yours)

</div>

## What it can do

<img src="docs/pictures/features.png" width="100%" alt="The features of StatusPlugin. The list below has the same as text.">

<details>
<summary>The same as text</summary>

- **Show what you're up to:** Players pick a status. It stands in front of their name.
- **A tidy tab list:** Sorted by status, with your own header and footer.
- **Players suggest their own:** You accept or deny. Admins who are online hear about it.
- **Any color you like:** Gradients, hex colors and hover text with [MiniMessage](https://docs.advntr.dev/minimessage/format.html).
- **Every death counts:** Next to the name, and as a total for the server.
- **Rotating messages:** In the header or footer
- **Countries:** Name or code, off at first
- **Above the head:** Status as a nametag, if you like
- **PlaceholderAPI:** Use the values in other plugins
- **TAB and LibertyBans:** Work together with it
- **Your words:** Every message can be changed

</details>

## Install

1. Download the file from [Modrinth](https://modrinth.com/plugin/statusplugin-like-in-craftattack/versions).
2. Put it into the `plugins` folder of your server.
3. Restart the server. Players can use `/status` right away.

You need a Paper server. Modrinth shows which Minecraft versions each file is for. [PlaceholderAPI](https://modrinth.com/plugin/placeholderapi), TAB and LibertyBans are optional.

> [!NOTE]
> The tab list order and the nametags use scoreboard teams. If another plugin does too and they get in each other's way, switch off `tablist.sorting` and `nametag` in `config.yml`.

## Commands

<img src="docs/pictures/commands.png" width="100%" alt="The commands for everyone and for admins, and the three permissions. The list below has the same as text.">

Operators have all three permissions. You can lock any other status behind a permission too, see [Make it yours](#make-it-yours).

<details>
<summary>The same as text, with every option</summary>

```text
For everyone
  /status [status]                                  See your status or set a new one
  /status-clear                                     Remove your status
  /status-preview <status>                          See how a status looks in chat
  /status-suggest <format>                          Suggest a new status
  /status-suggest info                              Learn how to write one

For admins
  /status-admin set <player> <status>               Set the status of another player
  /status-admin deaths <player> [view]              See how often someone died
  /status-admin deaths <player> add <amount>        Add deaths (also: remove, set)
  /status-admin deaths <player> reset               Back to zero
  /status-admin requests list                       List the suggestions
  /status-admin requests accept <id> <name>         Accept one and give it a name
  /status-admin requests deny <id> <reason>         Deny one and say why
  /status-admin reload                              Load the settings again

Permissions
  statusplugin.admin                                All admin commands and the status ADMIN
  statusplugin.reload                               Only /status-admin reload
  statusplugin.mod                                  The status MOD
```

</details>

## Make it yours

The files are in `plugins/StatusPlugin`. After a change, run `/status-admin reload`.

| File | What is in it |
|:--|:--|
| `status-options.yml` | The statuses, and who may use them |
| `config.yml` | Chat, sorting, nametags, deaths, countries and suggestions |
| `tablist.yml` | Header, footer and rotating messages |
| `language.yml` | Every message of the plugin |

A new status is one line in `status-options.yml`:

```yaml
statuses:
  CHAMPION: "<gradient:gold:yellow>[Champion]</gradient>"

restrictions:
  CHAMPION: "myserver.champion"   # leave this out to allow everyone
```

> [!IMPORTANT]
> Countries are off at first, for privacy. If you switch them on, the plugin sends the IP addresses of your players to ip-api.com, or to iplocation.net if that fails.

<details>
<summary>Placeholders for the tab list</summary>

These work in the header, the footer and the rotating messages:

| Placeholder | What it shows |
|:--|:--|
| `<status>` `<player>` | Status and name of the player |
| `<deaths>` `<deaths_formatted>` `<total_deaths>` | Deaths as a number, as `[☠ 5]`, and of the whole server |
| `<country>` `<countrycode>` | Country, such as `Germany` or `DE` |
| `<online>` `<max>` | Players online and the most that fit |
| `<overworld>` `<nether>` `<end>` | Players in each world |
| `<tps>` `<tps_5m>` `<tps_15m>` | TPS over 1, 5 and 15 minutes |
| `<mspt>` `<performance>` | Milliseconds per tick, and the TPS in color |
| `<time>` | Time of the server |
| `<rotating>` | The current rotating message |

</details>

<details>
<summary>Placeholders for PlaceholderAPI</summary>

| Placeholder | What it shows |
|:--|:--|
| `%statusplugin_status%` `%statusplugin_status_raw%` | The status of the player |
| `%statusplugin_deaths%` `%statusplugin_deaths_formatted%` | The deaths of the player |
| `%statusplugin_total_deaths%` `%statusplugin_total_deaths_raw%` | The deaths of the whole server |
| `%statusplugin_country%` `%statusplugin_countrycode%` | The country of the player |
| `%statusplugin_performance%` `%statusplugin_mspt%` | How well the server runs |

</details>

## Build it yourself

You need Java 25.

```bash
git clone https://github.com/MarkapToGo/StatusPlugin.git
cd StatusPlugin
./gradlew build
```

The finished plugin is in `build/libs`.

<details>
<summary>More for developers</summary>

- [`benchmark`](benchmark) compares two versions of the plugin on a real server with 100 bots.
- `./scripts/pictures.sh` draws the pictures on this page.
- [`CHANGELOG.md`](CHANGELOG.md) lists what changed in each version.

</details>

## License

StatusPlugin has [its own license](LICENSE). In short:

| | |
|:--|:--|
| ✓ | Change the code for yourself or your server |
| ✓ | Share and fork the source code on GitHub or GitLab |
| – | Upload it to Modrinth, SpigotMC, Hangar, CurseForge or similar sites |
| – | Sell it, changed or not |

---

<sub>Not an official Minecraft product. Not connected to Mojang, Microsoft or CraftAttack.</sub>
