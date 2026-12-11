# Deploying the Nexthink Collector to Macs

The Mac Collector needs two things the Windows one does not: permission to read the disk, and protection from being switched off. Do them in this order, so the Collector starts with full access instead of asking people for it.

## 1. Grant Full Disk Access first

Create a configuration profile with a **Privacy Preferences Policy Control (PPPC)** payload that allows Full Disk Access for the Collector. Use the bundle identifiers and code requirements listed in Nexthink's macOS installation documentation for your Collector version: do not guess them, and check again when you upgrade.

- **Intune:** Devices > macOS > Configuration > Create > Settings catalog > Privacy > Privacy Preferences Policy Control, or upload a custom `.mobileconfig`.
- **Jamf Pro:** Configuration Profiles > New > Privacy Preferences Policy Control.

Assign it to the Mac pilot group and let it arrive before the Collector does. From Collector 26.5, the Collector runs in a limited mode until Full Disk Access is granted.

## 2. Stop people switching it off

On macOS Ventura and later, people can turn background items off in System Settings > General > Login Items. Add a **managed login items** payload (Service Management) for the Collector, with the identifiers from Nexthink's documentation, so it stays on.

## 3. Install the Collector

- **Intune:** a macOS shell script that downloads or unpacks the installer and runs it with your instance address and customer key, or a macOS app package (PKG) if your version supports it.
- **Jamf Pro:** a package in a policy, with the configuration passed by the installer's parameters or a script.

Keep the customer key out of any script you share. Intune shell scripts are visible to Intune administrators, so limit who can read them.

## 4. Check it worked

- The Mac appears in Investigations within an hour: `devices during past 1d | where operating_system.platform == macOS`.
- Device View shows boots, crashes and network data, not just the hardware.
- Nothing asks the employee for permission. If it does, the PPPC profile did not apply first.

## Good to know

- The Collector runs in user mode, with no kernel extension.
- Remote actions on Macs are Bash scripts, with outputs written by Nexthink's `nxt_ra_script_output.sh` helper.

Sources: Nexthink documentation, "Installing Collector on macOS" and "Writing scripts for remote actions on Mac". Checked December 2026.
