# Nexthink from the ground up: the configuration process

How to set up Nexthink for an organisation, in six phases and 34 steps, from the first conversation with HR to the monthly review. It matches the **Build it** tab of the lab, where you can tick the steps off and plan the rollout.

## At a glance

| Phase | Goal | Steps |
|---|---|---|
| 1. Plan and agree | Agree what success looks like and how employee data is protected, before any device reports. | 5 |
| 2. Set up the instance | Secure access, sensible roles and the data that gives context. | 6 |
| 3. Deploy the Collector | Every device reporting, with nobody able to switch it off. | 6 |
| 4. Baseline and configure | Know where you start before you change anything. | 6 |
| 5. Fix safely | Remove the biggest causes of lost time without making people's day worse. | 6 |
| 6. Run and prove | Make DEX a habit, not a project. | 5 |

## 1. Plan and agree

Agree what success looks like and how employee data is protected, before any device reports.

### 1.1 Agree three outcomes and how you will measure them

- **Where:** A one-page charter signed by IT and the business
- **Why:** Without outcomes, Nexthink becomes one more dashboard. Good examples: raise the DEX score from Average to Good, cut device tickets by a quarter, halve slow logons.

### 1.2 Do the privacy work and consult staff

- **Where:** Data protection officer, HR, legal and staff representatives
- **Why:** DEX data is about employees. UK GDPR: be open about what is collected and why. Trust is also what makes people answer surveys honestly.

### 1.3 Choose the hosting region

- **Where:** The order form with Nexthink or the partner
- **Why:** Your instance lives in one region you choose (Nexthink hosts on AWS in regions including the UK, Europe and the US). Pick it with data residency in mind: it is not something to change later.

### 1.4 Choose modules and quantities

- **Where:** Nexthink or a certified partner
- **Why:** Workplace Experience is the core. Add Employee Engagement for campaigns, Flow for workflows, Experience Central for DEX score dashboards, and others as use cases need them. Nexthink sells on quote, so check minimum quantities.

### 1.5 Pick a pilot group

- **Where:** A security group in Entra ID
- **Why:** IT plus champions from every team, every hardware model, every site and both Windows and macOS. A pilot that misses a model misses that model's problems.


## 2. Set up the instance

Secure access, sensible roles and the data that gives context.

### 2.1 Set up single sign-on for the web interface

- **Where:** Administration: single sign-on, with an Entra ID enterprise application
- **Why:** No shared accounts, and Entra Conditional Access and MFA protect the console. Keep one break-glass local administrator.

### 2.2 Create roles with least privilege

- **Where:** Administration: roles
- **Why:** Service desk: view and run approved remote actions. Engineers: build content. Administrators: everything. Limit what each role can see, for example by region, if teams should only see their own devices.

### 2.3 Connect Entra ID

- **Where:** Administration: inbound connectors
- **Why:** Brings department, office and job title into NQL (users.ad.department), so you can compare teams and target fixes.

### 2.4 Organise devices into a hierarchy

- **Where:** Administration: organisation hierarchies or entities
- **Why:** Group devices by site, country or department so dashboards and permissions follow how the business is run.

### 2.5 Set the privacy settings for collection

- **Where:** Administration: device configuration profiles
- **Why:** Usernames, user principal names, Wi-Fi network names and focus time. On migrated tenants these settings live here, not in the installer.

### 2.6 Note the instance address and customer key

- **Where:** Administration: Collector configuration
- **Why:** The installer needs both. Treat the customer key like a secret: never put it in a public repository.


## 3. Deploy the Collector

Every device reporting, with nobody able to switch it off.

### 3.1 Package the Windows Collector

- **Where:** Intune: Apps > Windows > Add > Windows app (Win32)
- **Why:** Wrap Nexthink_Collector.msi with the install command from the generator below. Intune reads the MSI product code for detection. Return code 3010 means a restart is needed: the command suppresses it.

### 3.2 Prepare macOS before installing

- **Where:** Intune settings catalog: Privacy Preferences Policy Control. Jamf: configuration profile
- **Why:** Grant Full Disk Access to the Collector first (Nexthink publishes signed profiles), then install, then make it a managed login and background item so people cannot turn it off. Intune does not guarantee the profile lands before the script, so check before installing.

### 3.3 Open the way out

- **Where:** Firewall and proxy
- **Why:** The Collector connects out on TCP 443 to your instance. Nothing connects in. If a proxy is forced, set PROXY_ADDRESS and PROXY_PORT.

### 3.4 Pilot and check every model reports

- **Where:** Investigations
- **Why:** Run devices during past 1d | summarize devices = count() by hardware.model, and compare with your asset list. Missing models mean a packaging or permission problem.

### 3.5 Add the browser extension

- **Where:** Intune: Edge and Chrome extension policies, or INSTALL_BROWSER_EXTENSION
- **Why:** Needed for web app experience: page load times and errors in business web apps.

### 3.6 Roll out in waves and chase stragglers

- **Where:** Intune assignments, then NQL
- **Why:** Watch for devices in your asset list that never report. Tag waves with DRV_STRING_TAG to compare them.


## 4. Baseline and configure

Know where you start before you change anything.

### 4.1 Collect at least two weeks of data

- **Where:** Nothing to click: wait
- **Why:** A baseline lets you prove later that a fix worked, rather than arguing about it.

### 4.2 Install Library packs

- **Where:** Nexthink Library
- **Why:** Start with the Digital Experience Score pack, Disk space management, device restart automation, MS Teams management and Call Quality Diagnosis. Read each pack's configuration guide before turning things on.

### 4.3 Configure the DEX score

- **Where:** Administration: DEX score > Score metrics
- **Why:** Choose the endpoint nodes and their Average and Frustrating thresholds, the business apps that count (there is a limit), and collaboration data. Change thresholds only with a reason, and note when you did.

### 4.4 Connect Teams or Zoom

- **Where:** Administration: inbound connectors
- **Why:** Call quality needs the connector. Teams needs admin consent for CallRecords.Read.All.

### 4.5 Run a baseline sentiment survey

- **Where:** Campaigns
- **Why:** Three questions to everyone or a fair sample. Sentiment is half of what the DEX score measures.

### 4.6 Build one dashboard for everyone

- **Where:** Live Dashboards
- **Why:** DEX score, the biggest score impacts, tickets, by site and department. One page that the service desk, managers and leadership all read.


## 5. Fix safely

Remove the biggest causes of lost time without making people's day worse.

### 5.1 Rank fixes by score impact

- **Where:** Digital Experience, or NQL on dex.scores
- **Why:** Fix the node that takes most points off the score first. Use the Simulator tab to practise.

### 5.2 Import or write remote actions, and sign them

- **Where:** Remote Actions > Manage remote actions
- **Why:** Library actions are signed by Nexthink. Sign your own with Set-AuthenticodeSignature and a timestamp, and push your code-signing certificate to Local Computer > Trusted Publishers with Intune.

### 5.3 Test on the pilot, then schedule or automate

- **Where:** Remote Actions, then Workflows
- **Why:** Check outputs and remote_action.executions status first. Remote actions run as local system by default: switch to the interactive user when the script needs no administrator rights or works in the employee's profile.

### 5.4 Ask before you interrupt

- **Where:** Campaigns
- **Why:** Use a campaign for consent before restarts, cache clears or upgrades. Non-urgent campaigns wait until people are not presenting. Keep surveys to three to five questions.

### 5.5 Automate the common fixes

- **Where:** Workflows
- **Why:** For example: Teams crashes (events trigger), ask permission (campaign thinklet with a timeout), clear the cache (remote action thinklet), and raise a ticket if it fails.

### 5.6 Set up monitors and alerts

- **Where:** Alerts and Diagnostics
- **Why:** Start with built-in monitors, then add custom ones with sensible thresholds and send them to the team that can act, by email or webhook.


## 6. Run and prove

Make DEX a habit, not a project.

### 6.1 Hold a monthly DEX review

- **Where:** A 30-minute meeting
- **Why:** Score, biggest impacts, what was fixed, what is next. Same dashboard every month.

### 6.2 Report the value

- **Where:** The Value tab
- **Why:** Hours back and tickets avoided, with the method shown. Time saved is capacity given back, not cash in the bank.

### 6.3 Govern remote actions

- **Where:** Roles, and your change process
- **Why:** Who may create, who may run, pilot first, peer review of scripts, and audit logs. A remote action can touch every device at once.

### 6.4 Tell people what changed

- **Where:** Campaigns
- **Why:** "You said, we did" notes build trust and lift sentiment.

### 6.5 Expand when ready

- **Where:** Spark, Amplify, Adopt, VDI Experience
- **Why:** Add the personal IT agent, DEX context in ServiceNow, in-app guides, or virtual desktop data as the programme matures.

## Collector settings on Windows

The Collector is an MSI with settings passed as properties. Names follow Nexthink's MSI parameter reference: write them in capitals. The lab's **Build it** tab writes the command for you as you choose.

| Setting | What it is for |
|---|---|
| Instance address (DRV_IP) | The fully qualified name of your instance, from the Collector configuration page. Mandatory. |
| Customer key (CRD_KEY) | Ties the device to your instance. Mandatory. Treat it like a secret: keep it out of public repositories. |
| Text tag (DRV_STRING_TAG) | Up to 2,048 characters, visible in NQL as collector.tag_string. Handy to tell pilot devices from the rest. |
| Proxy address (PROXY_ADDRESS) | The Collector connects out on TCP 443. If your network forces a proxy, set it here or with PROXY_PAC_ADDRESS. |
| Proxy port (PROXY_PORT) | The proxy port, if you set a proxy address. |
| Campaigns on devices (ENGAGE) | Campaigns only reach devices where Engage is on. Servers rarely have a person to answer, hence the default. Options: `enable_except_on_server_os`, `enable`, `disable`. |
| Which remote action scripts may run (RA_EXECUTION_POLICY) | The default lets Nexthink Library scripts run and your own scripts once you sign them with a certificate in Trusted Publishers. Unrestricted is for a test lab only. Options: `signed_trusted_or_nexthink`, `signed_trusted`, `unrestricted`, `disabled`. |
| Browser extension (INSTALL_BROWSER_EXTENSION) | Web app experience (page load times and errors in Edge and Chrome) needs the browser extension. Options: `not_set`, `enable`, `disable`. |
| Nxtcfg configuration tool (CFG_INSTALL) | Nxtcfg lets an administrator change Collector settings later from the command line. Nexthink advises against changing them from a remote action. Options: `1`, `0`. |
| Virtual desktop images (VDI_PLATFORM_TYPE) | Only for the Collector baked into virtual desktop images. Session metrics need the VDI Experience licence. Options: `Auto`, `AVD`, `Citrix`, `Horizon`, `Windows365`. |
| Usernames (ANONYMIZE_USERNAME) | Hashed usernames protect privacy but stop the service desk searching for a person. Agree it with your data protection officer. Options: `cleartext`, `hashed`, `no_import`. |
| User principal names (UPN_PRIVACY) | The UPN links a device user to Entra ID, for example to match tickets or Teams calls to people. Options: `no_import`, `hashed`, `cleartext`. |

The safe default command (the customer key comes from the Nexthink web interface: keep it secret):

```
msiexec.exe /qn /i Nexthink_Collector.msi /l*v "%WINDIR%\Temp\NexthinkCollector.log" DRV_IP=contoso.eu.nexthink.cloud CRD_PORT=443 CRD_KEY=<customer key> DATA_OVER_TCP=enable REBOOT=ReallySuppress
```

## Packaging the Collector in Intune

```
Intune: Apps > Windows > Add > Windows app (Win32)

App package file:   Nexthink_Collector.intunewin (made with the Microsoft Win32 Content Prep Tool from the folder holding the MSI)
Install command:    msiexec.exe /qn /i Nexthink_Collector.msi /l*v "%WINDIR%\Temp\NexthinkCollector.log" DRV_IP=contoso.eu.nexthink.cloud CRD_PORT=443 CRD_KEY=<customer key> DATA_OVER_TCP=enable REBOOT=ReallySuppress
Uninstall command:  msiexec.exe /x Nexthink_Collector.msi /qn
Install behaviour:  System
Device restart:     Determine behaviour based on return codes
Return codes:       0 success, 1707 success, 3010 soft reboot, 1641 hard reboot, 1618 retry
Requirements:       64-bit Windows 10 or 11
Detection rules:    MSI (Intune fills in the product code from the MSI)
Assignments:        Required for the pilot group first, then the wave groups
```

The repo's [Install-NexthinkCollector.ps1](../scripts/collector/Install-NexthinkCollector.ps1) does the same from a script, reading the key from a file kept out of source control.

## Macs

```
macOS with Intune (in this order)

1. Devices > macOS > Configuration > Create > Settings catalog > Privacy Preferences Policy Control
   Add the Collector components with Identifier Type: Bundle ID and allow Full Disk Access
   (Nexthink publishes signed .mobileconfig profiles you can upload instead).
2. Check the profile shows as succeeded on the pilot Macs before going on.
3. Devices > macOS > Scripts: add the Collector installation script from the Nexthink documentation,
   with your instance address and customer key, run as root.
4. Add a managed login and background item for the Collector, so people cannot switch it off.
5. Check in Investigations: devices during past 1d | where operating_system.platform == macOS

Jamf Pro: the same order, using a Privacy Preferences Policy Control profile and a package.
```

More in [scripts/collector/macOS.md](../scripts/collector/macOS.md).

## Check that devices report

Run this in Investigations a day after each wave. Every model and site you deployed to should appear.

```
devices during past 1d
| summarize devices = count() by hardware.model, operating_system.platform
| sort devices desc
```

## A rollout plan for 200 devices

The lab's planner, with 152 Windows devices and 48 Macs, a 5% pilot and 60 devices a working day:

| Stage | Weeks | What happens |
|---|---|---|
| Prepare | 2 | Privacy assessment and staff consultation, instance and single sign-on, packages and pilot group |
| Pilot | 2 | 10 devices: IT and champions from every team, on every model |
| Broad rollout | 1 | 190 devices, about 300 a week |
| Baseline | 2 | Collect data before changing anything, so you can prove the difference |

Total: about 7 weeks from kick-off to a baseline you can trust. Change the numbers in the lab to see your own plan.

---

8/24 Elite DEX & Nexthink Lab. Facts checked against Nexthink's documentation on 8 December 2026. Country examples use the UK version of the lab; switch to the US in the lab for New York and Chicago, dollars and US privacy law. Copyright 2026 Pitch & Create Limited, trading as 8/24 Elite IT Services. See [LICENSE](../LICENSE).
