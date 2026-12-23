# 8/24 Elite DEX & Nexthink Lab

An interactive lab for digital employee experience (DEX) with Nexthink: build it from the ground up, simulate a fleet and its DEX score, remediate devices without upsetting the people using them, learn NQL, and choose the right first use cases for different businesses. Written for people who have used Nexthink a little or not at all, and for anyone moving from service desk and 2nd or 3rd line support into end-user computing and Modern Workplace roles.

It is one self-contained web page: open `index.html` in a browser, host it on GitHub Pages, or run it from a USB stick. Nothing connects to Nexthink, Intune or any device.

![The start page](docs/img/start.png)

## What is inside

| Tab | What you do |
|---|---|
| Start here | How Nexthink fits together, your path through the lab, and progress. |
| DEX basics | Twelve short steps, each with an analogy and something to try: what DEX is, the Collector, your instance and region, NQL, the DEX score, score impact, Device View, remote actions, campaigns, workflows, alerts and the DEX loop. |
| Build it | The whole configuration process in six phases and 34 steps, a Collector rollout planner, and the Collector settings that write the install command, the Intune Win32 app, the Mac steps and the check query. |
| Simulator | A fleet of 200 devices over six weeks. Pick fixes from a playbook of fourteen, gentle to forceful, and watch the DEX score, sentiment, friction, tickets and spend, including a bad update in week 3. |
| Business scenarios | Ten questions score nine use cases for any client, and ten kinds of business (law, health, retail, contact centre, bank, university, manufacturing, public sector, tech, MSP) each have a best-case plan. |
| Console lab | Simulated set-up screens for the Collector package in Intune, a remote action, a campaign, a workflow, a monitor and the DEX score settings. They start on realistic defaults, some unsafe: spot them, save, then test what you built. |
| NQL lab | Eighteen checked tasks in four tracks, and a free query mode, against the simulated fleet. |
| Value | Turns hours given back and tickets avoided into money, with the method shown. |
| Missions | Fifty client briefs from Starter to Advanced across the simulator, the build, business scenarios, the console lab and the NQL lab, checked live, with hints and worked solutions, plus twenty fault tickets to diagnose. |
| Troubleshooting | Six real faults on a simulated Nexthink estate of about 2,400 devices: an office that vanished after its move because the new firewall had no rule for Nexthink, low disk alerts sent to someone who had left, a scheduled remote action that dropped everyone's VPN at 11:00, a refresh report 460 laptops short of Intune, signed scripts broken by Git's line endings, and self-healing that stopped raising ServiceNow incidents after a secret was rotated. Read the logs, the settings, the network, who has access and the NQL and PowerShell output, pin the evidence, name the cause, then choose the fixes and watch the estate prove them. |
| Videos | Videos that play inside the page, with chapters, captions, a transcript and an optional voice-over read by your device: seven explainers (what DEX is, how the Collector gets its data, NQL, the DEX score, remote actions, campaigns, workflows and alerts), a walkthrough of every console lab screen from its defaults to the safe answer, and a fix-it video for every fault ticket and troubleshooting case. |
| Handbook | A searchable reference for Nexthink: consoles and addresses, an NQL cheat sheet, Collector settings, remote actions, campaigns, workflows and alerts, error messages and statuses, limits, playbooks and a glossary. One search also finds the matching tickets and cases. Copy it or download it as Markdown. |
| Academy and Interview prep | Seven short modules with quizzes, a glossary, and twenty interview questions with model answers. |

Names, offices, the hosting region, money and privacy law follow the country you pick: **UK** (London and Manchester, pounds, UK GDPR) or **US** (New York and Chicago, dollars). There is a background colour setting, and the page follows your device's light or dark mode.

![The simulator](docs/img/simulator.png)

![The console lab](docs/img/console.png)

## Run it

- **Locally:** download the repo and open `index.html`.
- **GitHub Pages:** Settings > Pages > Deploy from a branch > `main`, folder `/ (root)`.
- **Change it:** edit the files in `src/`, then run `python3 build.py` to rebuild `index.html`.

```
src/
  data.js, data_content.js, missions.js     countries, sources, industries, tickets, academy, missions
  fleet.js                                  the simulated fleet, DEX score model and playbook
  nqlengine.js                              a small NQL engine over the simulated data
  calc.js                                   Collector command, rollout planner, scenarios, value, mission checks
  app.js, arch.js, basics.js, simview.js, buildview.js, scen.js, console.js, nqlview.js   the views
  styles.css, shell.html
  xvideos.js, xhandbook.js, xtrouble.js, xcon.js, xstyles.css   the shared engines for the videos, handbook and troubleshooting lab
  xlab.js                                   connects them to this lab
  xexplain.js, xhb.js, xtrb.js, xcases.js   explainer videos, the handbook, the simulated estate and the six cases
scripts/   real remote action scripts, Collector deployment and an NQL query library (see scripts/README.md)
docs/      configuration process, remediation playbook, business scenarios, NQL cheat sheet, sources
```

## Documents

- [The configuration process](docs/config-process.md): six phases, 34 steps, the Collector settings, Intune packaging, Macs and a rollout plan.
- [DEX remediation playbook](docs/dex-remediation-playbook.md): fourteen fixes with their options, what people feel, and the NQL to find the targets.
- [Business scenarios](docs/business-scenarios.md): the use cases, ten businesses, an honest view of when Nexthink is the right size, and the questions for a first meeting.
- [NQL cheat sheet](docs/nql-cheat-sheet.md) and the [query library](scripts/nql/query-library.md).
- [Sources and accuracy](docs/sources.md).

![The NQL lab](docs/img/nql.png)

## Accuracy

Product facts (Collector parameters, remote action rules, campaign and workflow behaviour, DEX score bands, NQL syntax) were checked against Nexthink's documentation on 8 December 2026: see [docs/sources.md](docs/sources.md). The handbook, videos and troubleshooting cases added on 23 December 2026 follow the same facts; the cases' logs and messages are simplified so they teach the method and the words to search for. The DEX score in the lab is a simplified teaching model: Nexthink gives customers the exact computation on Nexthink Community. Nexthink sells on quote, so money figures in the Value tab are examples to replace with your own. Check the current documentation before you rely on a detail for a client.

## Licence

Copyright 2026 Pitch & Create Limited, trading as 8/24 Elite IT Services. All rights reserved. See [LICENSE](LICENSE). Nexthink is a trademark of Nexthink SA. Microsoft, Windows, Intune, Entra and Teams are trademarks of Microsoft. This project is independent and not affiliated with or endorsed by either company.
