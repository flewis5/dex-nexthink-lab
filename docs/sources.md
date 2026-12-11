# Sources and accuracy

Every product fact in the lab was checked against these pages on 8 December 2026. Nexthink updates its documentation and product often: check the current page before you rely on a detail for a client.

| Fact | Source |
|---|---|
| Collector MSI parameters (DRV_IP, CRD_KEY, ENGAGE, RA_EXECUTION_POLICY and more) | [Nexthink docs: Collector MSI parameters reference table](https://docs.nexthink.com/platform/configuring_nexthink/bringing-data-into-your-nexthink-instance/deploying-nexthink-in-non-vdi-environment/installing-collector/windows-collector-references/collector-msi-parameters-reference-table) |
| Collector on macOS: Full Disk Access, Intune and Jamf | [Nexthink docs: Installing Collector on macOS](https://docs.nexthink.com/platform/configuring_nexthink/bringing-data-into-your-nexthink-instance/deploying-nexthink-in-non-vdi-environment/installing-collector/installing-collector-on-macos) |
| NQL syntax: tables, time frames, where, summarize | [Nexthink docs: NQL syntax overview](https://docs.nexthink.com/platform/understanding-key-data-platform-concepts/nexthink-query-language-nql/nql-syntax-overview) |
| NQL tables and fields used in the NQL lab | [Nexthink docs: NQL data model](https://docs.nexthink.com/platform/understanding-key-data-platform-concepts/nql-data-model) |
| DEX score: Technology and Sentiment, 0 to 30, 31 to 70, 71 to 100 | [Nexthink docs: DEX score](https://docs.nexthink.com/platform/user-guide/dex-score) |
| DEX score fields and score impact | [Nexthink docs: DEX score NQL examples](https://docs.nexthink.com/platform/user-guide/dex-score/dex-score-nql-examples) |
| Remote action scripts: Nxt outputs, signing, run as | [Nexthink docs: Writing scripts for remote actions on Windows](https://docs.nexthink.com/platform/user-guide/remote-actions/setting-up-and-managing-remote-actions/creating-remote-actions/writing-scripts-for-remote-actions-on-windows) |
| Remote action triggers: manual, scheduled, API, workflows, Spark | [Nexthink docs: Executing remote actions](https://docs.nexthink.com/platform/user-guide/remote-actions/using-remote-actions/executing-remote-actions) |
| Campaign triggers, urgent and non-urgent campaigns | [Nexthink docs: Working with campaigns](https://docs.nexthink.com/platform/user-guide/campaigns/working-with-campaigns) |
| Workflow triggers: manual, API, scheduled, events | [Nexthink docs: Triggering workflows](https://docs.nexthink.com/platform/user-guide/workflows/triggering-workflows) |
| Monitors and alerts: detection modes and limits | [Nexthink docs: Alerts FAQ](https://docs.nexthink.com/platform/user-guide/alerts-and-diagnostics/alerts-faq) |
| Remote action run-as account: local system by default, or the interactive user | [Nexthink docs: Creating remote actions](https://docs.nexthink.com/platform/user-guide/remote-actions/getting-started-with-remote-actions/creating-remote-actions) |
| Campaign thinklet: waits for an answer, timeout, Expired exit, single-answer responses | [Nexthink docs: Campaign thinklet](https://docs.nexthink.com/platform/user-guide/workflows/creating-workflows/configuring-thinklets/campaign-thinklet) |
| Custom monitors: NQL ID rules and scheduling frequency (15 minutes to 7 days) | [Nexthink docs: Creating custom monitors](https://docs.nexthink.com/platform/user-guide/alerts-and-diagnostics/managing-alerts/creating-custom-monitors) |
| New Teams cache folder on Windows | [Microsoft Learn: Clear the Teams client cache](https://learn.microsoft.com/troubleshoot/microsoftteams/teams-administration/clear-teams-cache) |
| Library packs: disk cleanup, restart automation, Teams management | [Nexthink Library: Disk space management](https://docs.nexthink.com/platform/library-packs/device-landscape/disk-space-management) |
| Teams poor call thresholds (jitter, round trip, packet loss) | [Nexthink docs: Using the Call View dashboard](https://docs.nexthink.com/platform/user-guide/collaboration-experience/getting-started-with-collaboration-experience/using-the-call-view-dashboard) |
| Hosting regions and data privacy | [Nexthink docs: Privacy](https://docs.nexthink.com/platform/latest/privacy) |
| Nexthink Spark launch (January 2026) | [Nexthink press release](https://nexthink.com/press/nexthink-spark) |
| Public marketplace pricing (36-month contract, units not defined) | [AWS Marketplace: Nexthink Infinity Platform](https://aws.amazon.com/marketplace/pp/prodview-s37x4r5zor74g) |

## What is simplified

- **The DEX score.** Nexthink publishes how the score is structured and its bands (0 to 30 Frustrating, 31 to 70 Average, 71 to 100 Good), and gives customers the exact computation on Nexthink Community. The lab uses a simplified model with the same bands, nodes and thresholds idea, so its numbers teach the method, not Nexthink's exact maths.
- **The fleet.** 200 simulated devices with realistic problems. Nothing connects to Nexthink, Intune or any device.
- **Money.** Nexthink sells on quote, so the licence and set-up figures in the Value tab are examples to replace with your own quote. Hours and tickets come from the simulation.
- **The consoles.** The set-up screens copy real setting names and choices, laid out simply. Menus move between releases.

## Products named in the lab

| Product | What it is |
|---|---|
| Workplace Experience | The core: Collector data, Investigations, Device View, Live Dashboards, Remote Actions, Alerts and Diagnostics. |
| Employee Engagement | Campaigns: notifications and short surveys on employees' screens. |
| Experience Central | The Digital Experience module: the DEX score dashboards and benchmarks. |
| Flow | Workflows: chain remote actions, campaigns and calls to other systems. |
| Application Experience | Web and desktop app performance, with the browser extension. |
| Collaboration Experience | Teams and Zoom call quality through connectors. |
| VDI Experience | Virtual desktop sessions: AVD, Citrix, Horizon, Windows 365. |
| Adopt | In-app guides that help people use business software. |
| Amplify | Nexthink context, diagnostics and fixes inside the ITSM tool, such as ServiceNow. |
| Spark | A personal IT agent that answers employees and fixes issues using DEX data. |

---

8/24 Elite DEX & Nexthink Lab. Facts checked against Nexthink's documentation on 8 December 2026. Country examples use the UK version of the lab; switch to the US in the lab for New York and Chicago, dollars and US privacy law. Copyright 2026 Pitch & Create Limited, trading as 8/24 Elite IT Services. See [LICENSE](../LICENSE).
