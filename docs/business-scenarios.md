# Business scenarios: where Nexthink earns its place

The best first use cases for ten kinds of business, and how to find the right starting point for any client. This is the lab's **Business scenarios** tab, where ten questions score the use cases for you.

## The use cases

| Use case | What it does | Modules |
|---|---|---|
| Service desk deflection and self-help | Fix common issues before people call, and give the service desk device context: remote actions, self-help, workflows. | Workplace Experience, Employee Engagement, Flow; Spark and Amplify later |
| Device performance and smarter refresh | Find what slows devices down and fix it, then spend refresh money where the data says it helps. | Workplace Experience, Experience Central |
| Call and meeting quality | See call quality by person, network and site, and fix the causes. | Collaboration Experience with the Teams or Zoom connector |
| Business app experience | Measure web and desktop business apps as people actually experience them. | Application Experience with the browser extension |
| Safer changes and Windows 11 | Measure every change in a pilot ring before the next ring, and catch problems within hours. | Workplace Experience, Employee Engagement |
| Security and compliance hygiene | Evidence on patching, encryption and agent health across every device. | Workplace Experience: patch, encryption and agent health views |
| Virtual desktop experience | See inside virtual desktop sessions: logon, lag, host and network. | VDI Experience |
| Software adoption and onboarding | Help people use new software with in-app guides, and measure adoption. | Adopt |
| Listening to employees | Ask people how IT feels, tell them what changed, and put sentiment into the DEX score. | Employee Engagement, Experience Central (sentiment in the DEX score) |

## Ten businesses

### Law firm (600 staff in London and Manchester)

Fee earners bill in six-minute units. Every slow logon or crashing document add-in is time that cannot be billed, and partners notice.

**Start with:** Device performance and smarter refresh, then Service desk deflection and self-help, then Call and meeting quality.

**What hurts:**
- Outlook and document management add-in crashes
- Slow logons in the morning and after travel
- Poor call quality when working from home

**The plan:**
- Weeks 1 to 4: brief the partners and staff representatives, agree what is collected, pilot with IT and one practice group
- Weeks 5 to 8: baseline, with Outlook and the document system counted as business apps in the DEX score
- Weeks 9 to 12: fix the add-in crashes (remote action now, vendor fix next), restart reminders with consent, Teams cache self-help
- Month 4 onwards: a monthly DEX review with the chief operating officer, and a short survey each quarter

**Quick wins:**
- Find the add-in crashing Outlook with execution.crashes
- Restart reminders for laptops never restarted
- A self-help fix for Teams

**Measure:** Outlook crashes below 0.2 per person a week; 90% of logons ready in under 30 seconds; DEX score from Average to Good in two quarters.

**Modules:** Workplace Experience,Employee Engagement,Application Experience,Experience Central.

**Watch out for:** Partners are wary of monitoring: explain in writing what is collected and what is not (no email or document content).,Client confidentiality: limit who can open Device View, and consider hashed usernames if your data protection officer asks.

### Hospital (8,000 staff, shared clinical workstations)

Clinicians share workstations on wards, log on dozens of times a shift, and need the clinical record system now, not in two minutes.

**Start with:** Device performance and smarter refresh, then Service desk deflection and self-help, then Security and compliance hygiene.

**What hurts:**
- Slow logons on shared ward PCs
- The clinical system freezing
- Weak Wi-Fi on some wards

**The plan:**
- Months 1 and 2: data protection and clinical safety sign-off, Collector on a ward pilot including the busiest shared PCs
- Month 3: baseline logon times by ward and device model; profile and logon script findings
- Months 4 to 6: fix logon scripts and profiles, add Wi-Fi coverage where NQL shows weak signal, alerts for clinical app freezes
- Ongoing: monthly review with the chief clinical information officer

**Quick wins:**
- Logon script and profile load times by ward
- Wi-Fi signal by site and floor
- A monitor on clinical app freezes

**Measure:** Median logon under 20 seconds on shared PCs; Clinical system freezes halved; Fewer "PC slow" tickets from wards.

**Modules:** Workplace Experience,Application Experience,Experience Central.

**Watch out for:** UK GDPR: health data is sensitive, so keep Nexthink to device and app data and get the data protection officer's sign-off early.,Change windows are tight on wards: no forced restarts or upgrades during a shift.

### Retail chain (300 stores and a head office)

Each store has a few back-office PCs that nobody owns. When one is slow, the manager rings the help desk, and someone drives out.

**Start with:** Service desk deflection and self-help, then Device performance and smarter refresh, then Safer changes and Windows 11.

**What hurts:**
- Store PCs that are never restarted
- Disk full from years of downloads
- Head office tickets queuing behind store tickets

**The plan:**
- Weeks 1 to 6: Collector on head office and 20 pilot stores
- Weeks 7 to 10: weekly scheduled disk cleanup and out-of-hours restarts for shared store PCs
- Weeks 11 to 16: workflows that fix the top three store issues before anyone calls; self-help for head office
- Ongoing: tickets per store per month on the operations dashboard

**Quick wins:**
- Scheduled restarts overnight for shared store PCs
- Weekly light disk cleanup
- A store dashboard for the operations team

**Measure:** Store PC tickets down a third; No store PC up for more than 7 days; Fewer site visits.

**Modules:** Workplace Experience,Flow,Employee Engagement.

**Watch out for:** Shared PCs have no single owner: target by device and site, not by user.,Store opening hours vary: schedule work outside each store's trading hours.

### Contact centre (1,200 agents on virtual desktops)

Agents live on calls in virtual desktops. A laggy session or a broken softphone call is a customer waiting.

**Start with:** Call and meeting quality, then Service desk deflection and self-help, then Virtual desktop experience.

**What hurts:**
- Lag in virtual desktop sessions
- Poor call quality
- Slow logons at shift change

**The plan:**
- Weeks 1 to 4: Collector in the virtual desktop images and on the agents' thin clients or laptops
- Weeks 5 to 8: baseline session lag, logon and call quality by team and site
- Weeks 9 to 12: fix host sizing and profile issues, call quality by network and headset
- Ongoing: real-time alerts to the operations floor

**Quick wins:**
- Session lag by host pool
- Poor calls by site and network
- Logon duration at shift change

**Measure:** Poor calls under 3%; Session lag in the Good band for 95% of sessions; Shift-change logons under 30 seconds.

**Modules:** VDI Experience,Collaboration Experience,Workplace Experience.

**Watch out for:** Session data needs the VDI Experience licence.,Agents are measured enough already: be open about what Nexthink is for.

### Bank (5,000 staff, heavily regulated)

Every change needs approval and evidence. The risk is not one slow laptop: it is a bad update reaching thousands at once.

**Start with:** Safer changes and Windows 11, then Security and compliance hygiene, then Service desk deflection and self-help.

**What hurts:**
- Updates and new builds that break things
- Proving controls to auditors
- Trading and branch apps that must not stall

**The plan:**
- Months 1 to 3: privacy, works council and security reviews, then Collector with remote actions restricted to signed scripts
- Months 3 to 4: baseline; monitors on crashes and app failures per update ring
- Months 5 to 6: every change measured in a pilot ring before the next ring, with campaigns for consent
- Ongoing: evidence packs for audit: encryption, patch level and agent health from NQL

**Quick wins:**
- A monitor on crashes per update ring
- Patch and encryption compliance views
- Signed-only remote action policy

**Measure:** No change reaches a second ring with a crash rise; Audit evidence produced in hours, not weeks; Fewer incidents caused by change.

**Modules:** Workplace Experience,Employee Engagement,Flow,Application Experience.

**Watch out for:** Segregation of duties: the people who write remote actions should not be the only ones who approve them.,Use RA_EXECUTION_POLICY=signed_trusted if policy forbids running scripts signed by a vendor.

### University (4,000 staff and 1,500 lab PCs)

Open-access labs, lecture theatres and a new learning platform every few years. Students are not employees, so data rules differ.

**Start with:** Business app experience, then Software adoption and onboarding, then Device performance and smarter refresh.

**What hurts:**
- Lab PCs slow to log on with large profiles
- Software nobody uses on lab images
- Staff struggling with a new system

**The plan:**
- Months 1 and 2: agree scope with the data protection office (staff and lab devices, not students' own devices)
- Month 3: baseline logons and app use on lab images
- Months 4 to 6: slim lab images using real usage, fix profile loads, in-app guides for the new platform with Adopt
- Ongoing: termly review before each new academic year

**Quick wins:**
- App usage on lab images to remove unused software
- Profile load times in labs
- In-app guides for the new system

**Measure:** Lab logons under 30 seconds; Licences reclaimed from unused software; Fewer "how do I" tickets for the new system.

**Modules:** Workplace Experience,Adopt,Application Experience.

**Watch out for:** Keep students' personal devices out of scope.,Academic staff value autonomy: explain the purpose and the limits.

### Manufacturer (2,500 staff on six sites)

Shop-floor kiosks, engineers on heavy design software, and warehouses with patchy Wi-Fi. Downtime on the line is expensive.

**Start with:** Device performance and smarter refresh, then Service desk deflection and self-help, then Safer changes and Windows 11.

**What hurts:**
- Shared kiosks that are never restarted
- Design software crashing
- Wi-Fi black spots in warehouses

**The plan:**
- Weeks 1 to 6: Collector on offices and a pilot of kiosks and engineering workstations
- Weeks 7 to 10: scheduled restarts outside shift times for kiosks, crash analysis for design software
- Weeks 11 to 16: Wi-Fi fixes where NQL shows weak signal, hardware refresh targeted at the worst devices
- Ongoing: a site-by-site dashboard for plant managers

**Quick wins:**
- Kiosk restarts between shifts
- Crash rates by design software version
- Wi-Fi signal by site

**Measure:** Kiosk tickets halved; Design software crashes down 70%; Refresh spend focused on the worst 20% of devices.

**Modules:** Workplace Experience,Flow,Experience Central.

**Watch out for:** Keep operational technology networks out of scope unless the OT team agrees.,Shift patterns: never interrupt during production.

### Local government (3,500 staff, tight budgets)

Old devices, Windows 10 out of support since October 2025, and no budget to replace everything. Data decides who gets a new laptop.

**Start with:** Device performance and smarter refresh, then Safer changes and Windows 11, then Service desk deflection and self-help.

**What hurts:**
- Old devices slowing everyone down
- Windows 10 devices still in use
- Budget for only part of the estate

**The plan:**
- Months 1 and 2: consultation with unions and the data protection officer; Collector everywhere
- Month 3: baseline device scores and Windows 11 readiness
- Months 4 to 6: upgrade eligible devices with campaigns to pick a time, replace only the worst, add memory where it helps
- Ongoing: refresh decisions from data every quarter

**Quick wins:**
- Windows 11 readiness from Nexthink data
- A "worst 20%" list for refresh
- Memory upgrades where memory is the problem

**Measure:** No Windows 10 devices left; Refresh spend cut by targeting; DEX score up despite fewer new devices.

**Modules:** Workplace Experience,Employee Engagement,Experience Central.

**Watch out for:** Unions will ask about monitoring: agree in writing that it is not used for performance management.,Public scrutiny: document how refresh decisions are made.

### Software scale-up (400 staff, mostly on Macs)

Everyone works hybrid, in SaaS apps and Zoom calls. IT is three people, so anything manual does not scale.

**Start with:** Business app experience, then Call and meeting quality, then Software adoption and onboarding.

**What hurts:**
- SaaS apps slow at certain times
- Zoom calls breaking up at home
- Macs running out of memory

**The plan:**
- Weeks 1 to 3: Collector on Macs with the Full Disk Access profile first, browser extension in Chrome
- Weeks 4 to 6: baseline app experience and call quality
- Weeks 7 to 10: self-help through Spark or a portal, call quality fixes for home networks
- Ongoing: a quarterly pulse survey

**Quick wins:**
- Browser extension for web app timings
- Poor calls by network
- Memory pressure on Macs

**Measure:** Web app page loads in the Good band; Poor calls under 3%; Tickets per person flat as headcount grows.

**Modules:** Application Experience,Collaboration Experience,Workplace Experience,Spark.

**Watch out for:** macOS needs Full Disk Access granted by profile before install.,Engineers dislike agents that cost battery: share the data on its footprint.

### MSP with small clients (Clients of 10 to 50 staff)

Most small clients are too small for an enterprise DEX platform. The honest answer is a mix: the right tool for each client size.

**Start with:** Service desk deflection and self-help, then Device performance and smarter refresh, then Call and meeting quality.

**What hurts:**
- Many small tenants, each different
- Proving value at contract renewal
- Ticket volume growing faster than staff

**The plan:**
- Small clients: RMM monitoring and scripted fixes, plus Intune Endpoint analytics for startup and app reliability scores
- Larger clients (hundreds of devices and up): offer a Nexthink-based DEX service through a Nexthink partner
- Build one standard playbook: restart reminders, disk cleanup, Teams fixes, monthly DEX report
- Keep each client's data separate, and ask Nexthink how partner and multi-client management work

**Quick wins:**
- Endpoint analytics for every Intune client
- A monthly experience report in every contract review
- One playbook for the common fixes

**Measure:** Tickets per user per month down; Renewals with a clear value story; Engineer hours freed per client.

**Modules:** Workplace Experience,Flow,Employee Engagement (for larger clients).

**Watch out for:** Check Nexthink's partner terms and minimum quantities before promising it to small clients.,Never mix clients' data: separate instances or tenants, separate access.

## Is Nexthink the right size?

An honest view for consultancies and MSPs:

| Client size | A sensible approach | Why |
|---|---|---|
| 10 to 50 staff | Intune with Endpoint analytics, an RMM tool for monitoring and scripted fixes, and a short survey now and then | Enterprise DEX platforms are priced and staffed for larger estates. Endpoint analytics already scores startup and app reliability. |
| Hundreds of staff | Consider Nexthink through a partner, starting with one or two use cases | Enough devices for patterns to show and for fixes at scale to pay back. |
| Thousands of staff | A full DEX programme: Collector everywhere, the DEX score, remote actions, campaigns, workflows, alerts | Small percentage gains add up to large numbers of hours and tickets. |

Check minimum quantities and partner terms with Nexthink: they change and depend on the deal.

## Questions for the first client meeting

1. What do people complain about most? (Slow or crashing laptops / Calls dropping and poor audio / Business apps slow or failing / "IT never tells us anything" / Waiting for the service desk)
2. How many tickets a month per employee? (Under 0.5 / 0.5 to 1.5 / Over 1.5)
3. How do most people work? (In the office / Hybrid, home and office / Frontline, on shared devices / On virtual desktops)
4. How old is the device estate? (Mostly under 3 years / Mixed / Many over 5 years)
5. What big change is coming? (Windows 11 or a new device model / A new business app (ERP, CRM) / Nothing big)
6. Is the business regulated (finance, health, public sector)? (No / Yes)
7. What service management tool do you use? (ServiceNow or similar / A simple help desk tool / Email and phone)
8. How much do people live in Teams or Zoom calls? (All day / Some of the day / Rarely)
9. Who would run Nexthink day to day? (A dedicated end-user computing team / The service desk / A partner or MSP)
10. What does leadership want first? (Lower IT costs / Happier, more productive staff / Less risk / Get value from new software)

---

8/24 Elite DEX & Nexthink Lab. Facts checked against Nexthink's documentation on 8 December 2026. Country examples use the UK version of the lab; switch to the US in the lab for New York and Chicago, dollars and US privacy law. Copyright 2026 Pitch & Create Limited, trading as 8/24 Elite IT Services. See [LICENSE](../LICENSE).
