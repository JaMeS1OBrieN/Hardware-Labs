# Hardware Labs

**[Open the simulator](https://james1obrien.github.io/Hardware-Labs/simulator-v8/)** · **[Download V8.16 for offline use](https://github.com/JaMeS1OBrieN/Hardware-Labs/raw/refs/heads/v8-training/simulator-v8/index.html)** · [First lab](#your-first-lab) · [Controls](#controls)

Walk through a 40-rack data hall, open a dual-socket 2U server and investigate a fault. Follow a cable to its switch port, compare Linux output with hardware readings and decide whether to repair the server or call another team.

> **Which version should I use?** GitHub Pages served V8.8 on 30 December 2026. Download the training build above for V8.16 and the features described below. For either edition, use a desktop browser with WebGL 2 and graphics acceleration.

## New in V8.16

**31 December 2026 · Desktop release**

Choose **Start here** in the hall to find a cooling fan, a memory stick and a drive. If you have already started a lab, choose **Resume lab**.

- **Prove the repair.** Open **Learn → Operations lab → DHCP · Two hosts, one fault**. After the team fixes the fault, try a ping before requesting an address. What is missing? Retry DHCP on each affected host, check the assigned address and test the gateway from both machines. The case stays open until both tests pass. Experiments during recovery leave your three first-choice marks intact.
- **Trace the route.** Compare `ping 10.20.0.1`, `ping 10.20.0.53`, `ip neigh` and `dig peer.lab` in Linux. Reaching the DNS server by IP does not prove that it can resolve a name. In the subnet mask ticket, check why traffic to .53 now uses the router while .15 is the broadcast address for 10.20.0.0/28. Switch to **Logical** to follow the path after checking the address.
- **Inspect the drive.** Each of the eight carriers has runners, staggered contacts and a keyed connector that mates with the backplane. These are illustrative models. In a storage assessment, take a disk reading before interpreting the indicator. Amber signals wear or failure, a dark indicator can mean a lost path and blue marks a rebuild. Compare **Media** with `hlraid show` before signing off.

## V8.15

**31 December 2026 · Two hosts, one fault**

Open **Learn → Operations lab → DHCP · Two hosts, one fault**. Both link lights are green. One server has a 169.254 address while the other can still reach its gateway.

Inspect the switch ports, trace the request and check the DHCP monitor. Predict what happens at renewal, then verify the team’s fix. The clock skips retries so you can follow an eight-hour lease in a few clicks. Select **Try another fault** to cycle through all three cases. Each case scores your first diagnosis, renewal prediction and verification choice. This exercise runs separately from the 3D rack.

## V8.14

**30 December 2026 · Investigate before you replace**

Two hosts report the same storage alarm. Does the same drive need replacing on both? Try **Tickets → Assessment** and repeat a storage ticket.

- **Assignments change.** A repeat assessment gets a different server. Failed drives, faulty or loose memory modules and stalled fans can move to different positions. Read the ticket and match the asset each time.
- **Check the hardware.** In standard Assessment tickets, drive and power indicators wait for measurements. A loose memory clip is visible. Open **Views → Fan bank** to compare slowed rotor motion with the RPM readings. Reduced motion turns off automatic rotation.
- **Trace the evidence.** Compare `lsblk` with `hlraid show`, a controller command invented for this lab. Linux sees logical disks. The controller identifies the two physical NVMe bays behind each mirror. Check `dmesg` for the memory slot involved in an ECC event and `sensors` for the neighbouring rack temperature.
- **Separate network failures.** A DNS server can be configured and still be unreachable. Compare `cat /etc/resolv.conf`, `dig peer.lab` and a numeric ping while you resolve a two-fault callout.
- **Verify the handover.** In standard Assessment tickets, repeat a relevant check after a rejected response. After the change, choose a finding and attach the reading that verifies the outcome. An opening measurement cannot verify a repair. The simulator checks the selected record and leaves the wording of your notes ungraded.

## V8.13

**30 December 2026 · Independent hardware assessment**

A server cools down after you clear its intake. Is it safe to close the ticket? Check the neighbouring racks before you decide.

- **Six hardware orders.** Investigate two versions each of power, cooling and storage incidents. Each order has two connected problems. A local fix can leave a risk for another team.
- **Visible evidence.** Inspect the power supply lights, drive indicators and intake grille on a separate 3D server. Watch the obstruction move when you clear it. The model also has more detailed rear hardware and counter-rotating fan blades.
- **Scored handovers.** Earn partial credit for gathering evidence, choosing an action, identifying causes, retesting and routing the remaining issue. The review explains lost marks and asks one of 18 follow-up questions.
- **Targeted retries.** Revisit a missed topic with different readings. The simulator keeps the last 20 hardware reviews when browser storage is available.

Choose **Tickets → Hardware orders** to begin. [Read the assessment guide](#independent-hardware-assessment).

## Start

Save `index.html` from the download link and open it in your browser. The file works offline without an account, installer or local server. Commands run inside the simulation and cannot change your computer.

| Choose a task | Where to start | What you will practise |
| --- | --- | --- |
| Identify a component | [Server → Start here](#your-first-lab) | Find a fan, a memory module and a drive among 57 selectable parts and groups. |
| Trace a connection | [Physical → Logical](#explore-the-hall-and-the-network) | Follow the server through the patch panel to the switch and test reachability. |
| Repair a server | [Tickets → Start DIMM repair](#guided-memory-repair) | Match the asset, replace a memory module and verify the next boot. |
| Investigate an outage | [Tickets → Start network callout](#independent-network-assessment) | Diagnose 13 network scenarios, including cases that require escalation without a swap. |
| Interpret readings | [Checks → Linux](#linux-and-bmc-practice) | Compare the operating system with the management controller during startup. |
| Work independently | [Tickets](#your-first-fault-ticket) | Apply the 15 lessons to 50 fault tickets in Learn, Practice or Assessment mode. |

## Independent hardware assessment

Choose **Tickets → Hardware orders**. Pick Power, Cooling or Storage. Each has two versions. Look for two connected problems on a separate server. Your normal server stays unchanged.

1. Take the three starred readings. Rotate or zoom to inspect the hardware. Separate current measurements from past events.
2. Choose one authorised action. Repeat the three checks. What improved and what risk remains?
3. Select your findings and decide who takes over. Submit to see the reasoning and the before-and-after evidence. Answer the follow-up question in your own words. Try the other version to practise with different readings.

Opening evidence earns 30 points, the service decision 20, findings 20, fresh checks 15 and the handover destination 15. Each distinct unsupported request costs 10 points once. Each unsupported finding cancels one correct finding. An incomplete submission can earn partial credit. Notes are ungraded. The last 20 reviews stay in local browser storage when available.

## Explore the hall and the network

1. **Physical** opens in the cold aisle between rows A and B. Use WASD or the touch joystick to walk and drag to turn. Hover over a server to see its rack and unit range. Select it to open the chassis.
2. **Hall map** shows your position and direction. Choose any of the 40 racks to face it directly. The amber mark identifies the rack for an open ticket. Moving to a rack leaves the active server unchanged until you choose a unit. **Server** opens the active unit directly.
3. Choose **Logical** for the active server’s network. Follow its adapter through patch panel A07 and switch S1. Select the local peer, DNS server or remote host to highlight a path. Run a check to record its result in **Checks → History**. A highlighted path shows the intended route. Use the reading to establish reachability.
4. Select the switch and choose **Locate in rack** to inspect the physical port. In free practice, unplug the switch end and return to **Logical**. Check the carrier and ping the peer again. Reconnect the lead and compare readings. **Physical** returns to the view you came from.
5. Under **Server**, open **Parts** and select a drive, fan, power supply or memory module. Once the service controls allow removal, pull the arrow in its indicated direction and release at the prompt. A short drag cancels the extraction. The inspector buttons remain available. On a power supply, the plug control operates the individual lead.

To start a beginner exercise, choose **Start here** in the desktop hall or open **Learn**. Open the sliders at the top right for graphics settings and the embedded classic lessons.

## Guided memory repair

Open **Tickets → Start DIMM repair**. This optional Learn exercise extends two of the original memory cases. It uses the same server and work order through seven stages. The exercise can assign either DIMM A6 or B3.

1. Find the assigned rack and unit in the hall or use **Open assigned server**. Match the label to the order.
2. Compare the event log with the inventory. The controller has taken one 32 GiB module out of service. A repeat module test supports the replacement decision.
3. Confirm the work window and electrostatic discharge (ESD) controls. Drain the workload to the simulated standby host, shut down and isolate both feeds.
4. Open the lid. The socket map follows the model from the front. Select the affected DIMM, open both clips and lift it out. Use **Part only** to inspect the gold V above the offset notch, then **In server** to align the notch with the key. Fit the replacement.
5. Check both ends of the DIMM, confirm seating and return to **Tickets**. Close the lid, restore the feeds and start the host.
6. Verify a passing power-on self-test (POST) and 512 GiB of usable memory on the same boot. A power cycle invalidates both readings.
7. Choose the supported finding and write a handover. **Return to service and close** restores the simulated workload. The debrief includes the original readings, service record and final checks. **Retry** repeats that assignment.

The workload transfer and return are simulated. The guided order uses the combined feed control and does not include physical disconnection or the separate rail practice bay. The gold alignment marks are a teaching aid on this model. Use the procedure for the specific server in real work. Leaving the server retains the open order for the current session. Reloading the file ends a live attempt.

## Independent network assessment

Choose **Tickets → Start network callout**. The report gives you an asset and a symptom. The assignment changes between attempts. The 13 possible scenarios include six with two faults and two requiring referral without a swap. The 50 original tickets are still available below this exercise.

1. Open the assigned server. Use **Checks**, **Linux** or the read-only **Rack** view. The three top buttons run distinct tests. Peer IP checks local reachability, DNS checks the name of that peer and Remote IP checks the routed path. The current readings and past measurements belong to this assignment.
2. Open **Changes**. Match the rack and unit and confirm authorisation. An approved lead or port change also needs ESD controls. The work order does not cover power or internal parts. In a paired fault, either evidence-supported change can come first.
3. Repeat the checks after each change. For example, an IP ping can recover while the name lookup still fails. Review **History** to compare earlier measurements. Results from before the last change cannot close the ticket.
4. Under **Handover**, choose every confirmed finding, record the outcome and write a short note. For a referral, capture the switch record and a failed peer test. Include the unresolved risk and its owner. A successful referral leaves the fault open.
5. The debrief shows the supporting readings, actions and deductions. Free text is saved for reflection. It is not marked. Retry the same faults or draw a different callout. **My progress** keeps the last 30 callouts separate from the 50-ticket score when browser storage is available.

The simulator models a small IPv4 network. Its pass criteria cover ICMP and a DNS lookup. They do not prove that a web application is healthy. Escalations and changes stay inside the simulation.

## Operations lab

Start with **Learn → Operations lab → Technician handbook**. The first six guided labs teach recognition. The 15 lessons connect each part to a symptom, a check and a safe next action. Use **Tickets** for the 50 simulated incidents with equipment state, evidence, work controls and handover. This is independent training on fictional equipment. It cannot confer service authorisation.

### A first network shift

1. Open **Subnet calculator & packet journey**. Read the weights above the eight switches. The last byte of 14 is 00001110 because 8 + 4 + 2 = 14. At /26 the block size is 64. Predict whether .78 is reachable directly from .14. Step through the broadcast, reply and forwarding table. Check why the router's hardware address accompanies the peer's IP address.
2. Select /24. Check which MAC address changes. Remove the cable and repeat. Restore it, switch the access VLAN and repeat. Explain why a link light alone cannot verify the path. This isolated exercise assigns a router to the first usable address of each subnet. It does not configure the 3D server.
3. In **DHCP to web service**, renew once with all services healthy. Block the trunk, then test again. Restore it before switching off DNS. Contrast a link-local address with a working numeric ping. Compare two clients sharing one address with two clients using one-to-one translation. Stop the listener and explain why ping alone cannot close a web incident.
4. In **Terminate and test copper**, match the far-end standard. Select the eight conductors in numbered order. Swap two and inspect the wire map. Repeat for both standards. Real cable certification also measures signal quality.
5. Take **Network checks**, then use **Rack** and **Checks → Linux** to investigate a real-time simulation of a mispatched host.

### Field orders

Choose Learn for worked reasoning, Practice for hints or Assessment for a delayed review. This choice applies to decision drills. Tickets has its own mode selector. The 13 orders cover memory, mirrored storage, redundant power, heat, optical links, access VLANs, broken copper, failed startup, missing boot entries, retirement, installation, removal and cable tracing. Each has seven decisions from matching identifiers to accepting a handover. An assessment records decisions without executing them. Incorrect or hinted steps earn no first-choice credit. Review the recommended action at the end. Missed drills become due after one day. Clean attempts double the prior interval up to 30 days. Review markers use local browser storage when available. Moving the file or restricting storage can reset progress.

### Shell practice

Use **Checks → Linux**. Try `help` or `explain ip route`. Command hints are suppressed during assessed incidents.

| Goal | Examples |
| --- | --- |
| Identify a link and next hop | `ip addr`, `ip link`, `ip route`, `ip neigh`, `arp -a`, `arp -n`, `ethtool eno1` |
| Separate address, path and name | `ping peer.lab`, `ping 10.20.0.15`, `traceroute 10.40.0.9`, `nslookup peer.lab`, `dig peer.lab` |
| Inspect inventory and events | `lsblk`, `lspci`, `dmidecode`, `dmesg`, `journalctl` |
| Compare load and capacity | `top`, `free -h`, `df -h` |
| Practise file access | `pwd`, `ls`, `mkdir notes`, `chmod 700 notes`, `ls -l`, `cd notes`, `cd ..`, `cat /etc/hostname` |

Try `chmod 600 notes` and repeat `cd notes`. A directory needs execute permission to traverse it. Restore 700. Files live only in the simulated host session. Names, packet timings, routes and command options are intentionally bounded. No shell, actual network or physical devices are accessed.

## Your first lab

From the desktop hall, choose **Start here**. A fan, a memory module and a drive are your first three targets. Drag the server to rotate it. Select a part directly, use the matching choice in the panel, or choose **Show me on the model** and select the marker. A wrong choice tells you what you found and lets you retry.

**Learn → Choose a beginner lab** lets you start anywhere. Each step asks for one decision. A hint or a mistake puts the topic back into the recall queue. Try **a fresh question** after finishing a lab. The question changes the situation, so you have to use the idea again.

| Lab | What to notice | Try it independently |
| --- | --- | --- |
| Find your way around | Temporary working memory and saved data behave differently after power loss. | Find a different fan, memory stick and drive. |
| Lose one power feed | One supply has to carry the whole load when the other fails. | In the Power experiment, try 980 W and drop one feed. |
| Protect the last copy | An installed blank drive still needs a complete copy. | In RAID 1, compare a second failure at 50% and 100%. |
| Investigate overheating | Compare inlet temperature, nearby equipment, fan speed and the two processors. | In Cooling, compare a stalled fan with poor cooler contact. |
| Read an ARP table | A local peer and a routed destination use different local lookups. | Open Checks → Linux and repeat the ARP exercise below. |
| Fix a missing connection | Physical link can be up while two ports belong to different VLANs. | Open Rack → VLAN fault, move the amber cable and retest. |

The network labs accept typed commands and offer examples. Use **Follow the ARP request** or **Follow the packet** to inspect the path one hop at a time. The final ping leaves the command to you unless you ask for a hint.

The six beginner labs have 23 steps and six follow-up questions. Guided examples use separate readings. Switching to Rack or Checks returns to your own practice state. **Refocus** resets the camera and **Explore** exits the lesson. Saved steps resume where browser storage is available. If you move or rename the HTML file, your browser may give it a different storage area.

## Your first fault ticket

After the guided network repair, choose **Try a network ticket**. In Learn mode you can also open a case directly under **Tickets**.

1. Open the assigned server. Match its rack and unit with the ticket.
2. Run the suggested check. Read the result and explain to yourself what it rules out before running the next one.
3. Confirm the work authorisation and any required static controls. Use the evidence to decide whether to repair, monitor or escalate. Open **Explain the evidence and suggested action** if you need help.
4. Recheck the outcome with a fresh measurement. Select the finding that supports your decision.
5. Write a handover covering the symptom, what you found, what you did and the result. For example, “The peer stopped replying after a move. The access VLANs differed. Moved the lead to the approved spare. Four replies received on retest.”

The guided prompts cover all 50 tickets in Learn mode. Practice and Assessment leave the choice of checks to you.

## Explore further

1. Choose **Learn** and try the memory lesson. Select a coloured technical term to see its definition. **Trace path** steps through an illustrated sequence on the model.
2. Open **Checks → Thermal view** to see temperatures and fan speeds. Open **Linux** and enter `help`. The console recognises a limited command set and uses simulated readings. The output is abbreviated.
3. Choose **Tickets → Learn → Cooling** and start a case. Open the assigned server. Read current measurements and history in **Checks**. Return to **Tickets** to match the asset and confirm authorisation and ESD controls.
4. Use **Parts** for service or **Other actions & escalation** for software, facilities and network decisions. For internal work the exercise requires shutdown and feed isolation through **Power**. Reassemble and restore power after service. For a failed mirror member, complete both simulated copy stages in **RAID pairs**.
5. Repeat a relevant measurement after the change. Choose the supporting finding, write a handover and review the result. For a handover to another team, document the remaining condition.

## ARP practice

Open **Checks → Linux**. In the simulated terminal, run `arp -a` or `arp -n` to see the local peer. Try `ip neigh show` for the neighbour state. The cache starts with a local lookup. Each server and ticket has its own cache.

1. Run `ip neigh flush dev eno1` in the lab. Check `arp -n` for an empty table.
2. Run `ping 10.20.0.15` then `arp -a`. On healthy wiring, the local peer now has a MAC address.
3. Run `ping 10.40.0.9` then `arp -n`. The table shows the local gateway at 10.20.0.1 for that remote destination.
4. Try **Rack → VLAN fault**, ping the peer again and compare `ip neigh show` before and after the repair.

This simplified IPv4 model tracks lookups for the peer and gateway and updates their resolution status from lab conditions. It omits cache ageing and retry timers. Cache commands affect only the simulator.

## 3D service bay

Choose **Rack → 3D · Power and rails** or **Power → Rack · power and rails** outside a ticket. Practice uses a separate closed 2U model. Switch exercises to reset. The server inspection view and your current network patching remain unchanged.

- **Removal** asks you to verify the asset, drain the workload, label the connections and shut down. Watch the management light as you unplug each power supply. Disconnect NET 1 and the management lead too. Position the lift and wait for it to settle. Extend, reseat, reconnect the four leads, start the server and verify it.
- **Feed loss** asks you to distinguish an upstream power distribution unit (PDU) outage from a faulty power supply. Check the power on the surviving input before deciding who should take the ticket.
- **Shared source** asks what happens if two healthy supplies share a PDU. Predict the result and restore independent paths through a simulated cold reroute.

This practice model uses abbreviated cables, automatic rail stops and a simulated lift. The work order combines authorisation and draining. Real lifting, cable routing and isolation depend on equipment and site procedures.

## Rack practice

Choose **Rack** in the tool strip. From the hall this opens the last server you inspected. Hover to preview a route or select a socket or cable to pin it. The numbered controls provide a second way to pick a switch port. Each exercise represents a separate training bay associated with one server. Only the amber A07 lead is editable. Other routes provide context. The panel is passive. The link readout refers to the Ethernet path through it.

- Try **Isolate** and **X-ray** (X) together. The dashed run shows how the server connects to the back of panel A07. Click a route endpoint, then **Focus**. Drag to orbit, scroll or pinch to zoom, and drag while zoomed to pan. **Fit** restores the view. Esc returns to the server.
- **VLAN fault** puts S1/18 in VLAN 30. Select **Ping peer**. The cable has carrier, yet the peer in VLAN 20 is unreachable. Choose **Unplug switch end**, select 16, connect A07, and ping again. An alternative VLAN 20 port can restore reachability but does not satisfy this exercise's approved destination.
- **Access VLAN** lets you change only the authorised port. Read the record for S1/18, compare S1/12 and select a matching access VLAN. Verify with a new ping. Compare the link and neighbour table in Linux.
- **Port policy** presents a failed link with a passing wire map. Read the port record, preserve the cable and escalate to networking. The link stays down after a correct referral.
- **Broken lead** simulates an open pair. Unplug the switch end, replace the loose lead, reconnect at 18, then ping. Choosing **Restore original wiring** resets the selected practice bay.
- Confirm the result in **Linux console** with `ethtool eno1`, `ip neigh` and `ping 10.20.0.15`. The NIC, switch record, simulated terminal and rack read the same link state. Keep the simulated host powered on and its NIC installed.
- Wiring is kept per server for the session. Ticket topology is separate. During a ticket, use the ticket workflow to make authorised changes. The rack can display that ticket's original or repaired path.

The bay uses perspective projection on a canvas with limited orbit and schematic cable paths. It depicts the selected network interfaces, with two local server endpoints and the remaining devices represented by labels. It does not model cable collision, automatic discovery, packet timing or real hardware. Verification uses the simulated link, expected port, address and VLAN state.

## Experiments and evidence checks

Open **Learn** and choose one of the four experiments. Use the controls beside the model, then answer the question under the readings. The eight checks track progress separately from the 15 lesson questions. Reset repeats an experiment without erasing passed checks. The readings are practice examples and do not change the server. Finish an open ticket and restore the assembled host before starting.

- **ECC** — Toggle one data bit, then a second in the same word. Compare the stored byte with the received and returned data. This illustrates single-error correction and double-error detection with hidden check bits.
- **RAID 1** — Fail bay 4, fit a blank drive and copy twice. Fail bay 3 at 50%. Reset and repeat after a complete copy. Compare which volume is still readable.
- **Power** — Drop B at 980 W and work out the spare capacity of A. Restore B and compare the result at 1,400 W. The exercise models equal sharing, a protective trip and automatic recovery.
- **Cooling** — Compare a warm inlet, a fan stall and poor cooler contact. Look at nearby inlet temperatures, both processors and the fan speeds together. The readings are illustrative.

## Internal service in free exploration

Open **Power**, shut down and isolate both feeds. Choose **Parts → PCIe riser cage** and confirm the ESD bench. Raise the blue lever and lift the cage. Open **Service storage harness**, record both cable positions and release each plug. Lift and refit the controller. Reconnect both plugs, refit the cage and lock its lever. **Power** points you to unfinished steps. Check PCIe inventory once the host starts.

For cooler practice, isolate the server and choose either CPU heatsink. Follow the numbered R26 plate. Lift the cooler, clean the surfaces and fit the fresh interface highlighted in green. Refit the cooler and secure the screws in the marked order. Check cooling after startup. Screw travel and contact preparation are simplified. The example order is specific to the fictional model and torque is not simulated. In tickets, use the authorised response. Cooler inspection jobs require escalation.

## R26 service practice

Use **In server** for physical tasks. The circular control follows the moving handle. The inspector also has buttons for each step. A selection in **Part only** lets you examine the part without changing it.

- **Fan** — In a Cooling ticket, compare the commanded spin test with the RPM reading. For a confirmed fan failure, shut down and isolate both feeds. Lift the red handle, extract the fan, check the arrow against its neighbours, fit the new cartridge and lock it. Restore feeds, start the host and verify cooling.
- **Drive** — In Storage, compare the reported bay with the surviving mirror member. Release the orange handle, slide out the carrier and align both rails. Insert the replacement and lock the handle. In a media failure ticket, complete the two copy stages in **RAID pairs** and read the drive status again. The sandbox only demonstrates mechanical seating and mirror membership.
- **Power** — In free exploration, open **Power**. Both supplies deliver 210 W. Select one and unplug its colour-coded lead. Open **Power** again and inspect the new distribution. Reconnect the lead and check that sharing returns. A power ticket may call for escalation instead of a swap. The short leads end at the model boundary.

These sequences and interlocks belong to the fictional R26. The front drive is hot-pluggable here. Internal fan work requires isolation. A ticket only allows a fan, drive or power lead release after the relevant readings and work-order checks. The teaching model simplifies connector alignment and carrier motion.

## Memory service practice

Choose **Tickets → Learn → Memory**. Case 07 concerns DIMM A6. Read the log and inventory, confirm the work order and prepare the simulated ESD station. Shut down and isolate both feeds under **Power**. Select the affected DIMM in the assembled server. Click the rear and front clip targets, then lift the module. Check the keyed edge before choosing whether to reuse or replace the module. Check both ends of the installed module and confirm seating. Restore the feeds, start the host and verify the memory inventory. The two-clip procedure is specific to this teaching model.

## Practise independently

Learn offers guided evidence and explanations. Practice has an optional hint. Assessment removes coaching. A shift draws three assessment tickets from different topics. The 50 cases include variants involving different boards, slots and causes. Repeated symptoms can need different responses.

The process score starts at 100. Unsafe attempts, unverified changes, unsupported explanations and unnecessary replacements cost points. Repeating an identical recorded mistake does not repeatedly subtract marks. The text of a handover is saved for reflection and is not graded. The assessment uses authored checks and is not a professional qualification.

Completed lesson checks, up to 300 results and shift scores use browser storage when available. The history panel shows the most recent 30 results. Storage for a local file depends on the browser and file location. Work in progress and live hardware state reset when reloaded. Ticket sessions restore the earlier sandbox after closure. Keep identifying details and real incident data out of notes.

## Controls

Drag to orbit or look, scroll to zoom, Shift-drag to pan. Inspect a part and choose **Part only** to view all sides. Hall uses WASD and F to turn. Click a server face to enter. The top right sliders change quality. Desktop is the priority. Touch controls remain available.

## Linux and BMC practice

Open **Checks → Startup trace**. The baseboard management controller (BMC) can run while the host is off. Try a shutdown from Power, inspect the trace, then isolate both feeds and compare. Restore feeds and start the host again. Startup is an instant simulation. The trace explains the stages and stops at the failure. Select the BMC chip or management jack to inspect it in 3D.

In Linux enter `help`, use the arrow keys to recall commands, or choose a quick command. Try `free -h` for available memory and `systemctl status worker` to see what the service is doing. Compare `lsblk` with `df -h` to distinguish a visible disk from a mounted filesystem. The simulated shell uses a fixed list of commands and abbreviated output. In-band ipmitool commands need Linux. Use Checks if startup fails.

**History** keeps 48 readings per server and compares each with the preceding measurement of the same kind. The newest is first. A ticket has its own temporary history. Browsing old readings cannot verify a repair. Repeat the requested check after the work and any mirror rebuild. A recorded handover retains that final reading. The 40-command recall buffer and measurement history reset when the page reloads. Enter `clear` to clear the display.

## Limits

Airflow, power, boot, data, heat, storage and network paths illustrate concepts. They are not CFD, circuit or packet simulations. Sensor colours use example readings. Small soldered devices are representative examples. The lid is a cutaway for study. Safety preparation, authorisation, cable handling and service motions are simplified. Follow your site's authorised procedure and the exact equipment manual when working on actual systems.

## Release checklist

| Phase | Acceptance check |
| --- | --- |
| 1. Preserve and isolate | Rebuild the supplied baseline, compare with the training branch, retain the original exercises and exclude private media from every public file including embedded labs. |
| 2. Teach safe service | Each of 15 lessons has an on-shift example. All 50 tickets finish in each mode. Wrong assets, missing evidence and unsafe actions are blocked or penalised. |
| 3. Investigate networks and Linux | Changing prefix, cable, VLAN, lease, resolver, route, translation and listener changes the appropriate trace. Shell checks reflect host faults and per-host permissions. |
| 4. Practise independently | All 13 orders and 13 network questions support three modes. Assessment defers corrections. Errors trigger a review and shorter interval. |
| 5. Verify distribution | Each HTML file embeds scripts, styling, model and classic exercises. No installation, CDN, account or server is required. Pass bundle regressions and offline browser smoke tests. Manually open each downloaded file on the target desktop and check navigation, saves, frame pacing and touch controls before classroom deployment. |

The browser exercises are simulations. The rack lifecycle orders are decision drills. They do not model lifting, disposal, rail fitting or optical handling as physical actions. Packet traces cover selected IPv4 paths and do not emulate a full switch operating system. Assessment is for self-study. Local scores are editable.

**Roadmap.** Validate direct file opening and sustained performance on a Ryzen 5 5600X, Radeon RX 6650 XT and 16 GB RAM. Test touch devices and assistive technology. Future work includes media custody sequences and supervised novice trials.

## Tests

V8.16 regression coverage includes missed lease renewals, early pings, a skipped host, incorrect network evidence, blocked drive pulls and incomplete rebuilds. The Node tests inspect all eight carrier connectors and compare indicators with the measured drive state.

Two end-to-end simulated drive repairs select controls using visible ticket information. Additional checks cover hidden indicators, stale handover attachments, the loose clip, a stalled fan, disk mapping, ECC slot readings and both fault orders in all six paired network cases.

The hardware assessment tests cover all six variants, blocked requests, repeated mistakes, stale readings, partial credit, escalation decisions and retry behaviour. They also check that the model shows the correct evidence after inspection.

The workspace checks cover rack navigation, shared link state across both views, recording readings only after a check, and interrupted and completed pulls on the server model.

The network callout tests exercise all 13 variants across 19 clean completion paths, plus unsupported changes, stale checks, repeat deductions, referral ownership, saved reviews and retries. The original tickets also check that the debrief retains the required observations and identifies unresolved escalations.

The beginner suite covers the 23 checkpoints, all six follow-up questions, model picking, resume, wrong answers, isolated terminal readings, network path steps, and the guided evidence sequence for all 50 tickets.

Run `node test.cjs` with Node.js 20 or newer. The dependency-free harness loads the bundled scripts, simulates controls, checks model data and runs each incident in each mode. It uses a synthetic DOM and a stub renderer. It cannot certify browser compatibility or frame rate.

## Technical reading

- [Linux kernel reliability and ECC reporting](https://docs.kernel.org/next/admin-guide/ras.html)
- [Cisco inter-VLAN routing](https://www.cisco.com/c/en/us/support/docs/lan-switching/inter-vlan-routing/41260-189.html)
- [Dell electrical and ESD precautions](https://www.dell.com/support/kbdoc/en-ie/000137973/safety-precautions-when-working-with-electrical-equipment)


## Teaching design references

- [Cisco Networking Academy, Packet Tracer basic device configuration](https://www.netacad.com/authoring-resources/courses/ff9e491c-49be-4734-803e-a79e6e83dab1/ee32e637-fab0-598f-8e3c-c7f02376c89b/en-US/assets/12.4.5%20Packet%20Tracer%20-%20Basic%20Device%20Configuration_en-US_289bea1f-bdaa-4e7b-81ab-7d480889413f.pdf) informed the sequence of configuration and verification.
- [PhET activity design](https://phet.colorado.edu/files/guides/PhetGuideActivityDoc_v8-final_en.pdf) informed the prediction and exploration steps.
- [Education Endowment Foundation, independent learning](https://educationendowmentfoundation.org.uk/16-19/developing-independent-learners/metacognition-and-self-regulation) informed the progression from worked examples to fewer prompts.

The scenarios, interface and feedback are written for this simulator.
