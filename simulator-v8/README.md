# Hardware Labs 8.7

Explore a 3D server and investigate hardware and network incidents in a fictional 40-rack data hall. The model uses a generic 2U dual-socket system. The application is an offline teaching simulation. It does not connect to servers or run commands on the host.

## Start

Download **index.html** from this folder, then open the downloaded file in a desktop browser with WebGL 2 and hardware acceleration. No package installation, web server, account or network is required. The HTML contains its own JavaScript, styling and models.

## Your first lab

Choose **Start here** on the server view. A fan, a memory module and a drive are your first three targets. Drag the server to rotate it. Select a part directly, use the matching choice in the panel, or choose **Show me on the model** and select the marker. A wrong choice tells you what you found and lets you retry.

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

## Rack practice

Choose **Rack** in the top navigation. From the hall this opens the last server you inspected. Hover to preview a route or select a socket or cable to pin it. The numbered controls provide a second way to pick a switch port. Each exercise represents a separate training bay associated with one server. Only the amber A07 lead is editable. Other routes provide context. The panel is passive. The link readout refers to the Ethernet path through it.

- Try **Isolate** and **X-ray** (X) together. The dashed run shows how the server connects to the back of panel A07. Click a route endpoint, then **Focus**. Drag to orbit, scroll or pinch to zoom, and drag while zoomed to pan. **Fit** restores the view. Esc returns to the server.
- **VLAN fault** puts S1/18 in VLAN 30. Select **Ping peer**. The cable has carrier, yet the peer in VLAN 20 is unreachable. Choose **Unplug switch end**, select 16, connect A07, and ping again. An alternative VLAN 20 port can restore reachability but does not satisfy this exercise's approved destination.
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

## Tests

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
