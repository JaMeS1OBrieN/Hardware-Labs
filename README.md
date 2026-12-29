# Hardware Labs

**[Visit the Hardware Labs website](https://james1obrien.github.io/Hardware-Labs/)** · [Open the 3D simulator](https://james1obrien.github.io/Hardware-Labs/simulator-v8/)

Learn how a server works by taking one apart in a browser, following its cables and investigating faults. The project includes an offline **3D training simulator** and **RackSentry**, a Python tool that reads health metrics from your computer.

## Try the simulator

[Download the training build](https://github.com/JaMeS1OBrieN/Hardware-Labs/raw/refs/heads/v8-training/simulator-v8/index.html) · [Read the simulator guide](https://github.com/JaMeS1OBrieN/Hardware-Labs/blob/v8-training/simulator-v8/README.md) · [View the training files](https://github.com/JaMeS1OBrieN/Hardware-Labs/tree/v8-training/simulator-v8)

To use the simulator offline, save `index.html`, then open the downloaded file in a current desktop browser with WebGL 2 and graphics acceleration enabled. If GitHub shows the HTML source, use **Download raw file**. The simulator runs offline. It needs no account, installer, Python or server.

### Your first five minutes

1. Choose **Start here**. Drag the model to find the row of cooling fans. Select one.
2. Find a memory stick and a front drive tray. If you get stuck, **Show me on the model** marks an example. The side panel also offers text controls.
3. Answer the question about a saved file after a restart. Try **a fresh question** before moving on.
4. Open **Learn** to continue or choose a different lab. You can leave at any point to explore the server.

### What can I practise?

| Question | Where to try it |
| --- | --- |
| What do fans, memory and storage actually do? | **Start here** on the 3D server |
| Will the server stay up if one power supply fails? | **Learn → Lose one power feed** |
| Is the mirror protected halfway through a rebuild? | **Learn → Protect the last copy** |
| Is one fan faulty or is the air entering the rack too warm? | **Learn → Investigate overheating** |
| Why does a remote ping put the gateway in my ARP table? | **Learn → Read an ARP table** |
| Why can the link light be on while ping still fails? | **Learn → Fix a missing connection**, then **Rack → VLAN fault** |

The six beginner labs contain 23 steps. Work through them in order or open **Learn → Choose a beginner lab**. Follow-up questions change the situation so you can test your reasoning. A missed answer or a hint puts the topic back in the review queue.

### From guided work to independent diagnosis

Open **Tickets** to investigate one of 50 simulated faults. **Learn** explains which check to run next and why. **Practice** lets you request a hint. **Assessment** removes the coaching. A shift gives you three tickets from different topics.

For example, investigate a server that lost contact with a peer after maintenance. Check the physical link, compare the IP settings and ARP entry, and inspect the two switch ports. After an authorised change, retest the original symptom and write a handover.

The training build also includes 15 lessons, four experiments, a 40-rack practice hall, 57 inspectable parts and groups, and a simulated Linux console. The terminal runs a fixed set of commands inside the lab. It cannot change your computer. The fictional R26 model simplifies hardware and service procedures. Follow your site and vendor instructions on real equipment.

### Run the simulator tests

From the repository root on the `v8-training` branch, with Node.js 18 or later:

```bash
node simulator-v8/test.cjs
```

The test suite exercises the model, guided steps, shell, cabling and ticket workflows using a simulated browser environment. It does not measure browser layout or real GPU performance.

## RackSentry

A lightweight Python system inventory and health snapshot tool. It collects CPU, memory, storage and platform information, highlights configurable warning thresholds and exports a timestamped JSON report.

### What it demonstrates
- Reading operating-system and hardware metrics
- CPU, RAM and disk monitoring
- Threshold-based health checks
- Structured JSON reporting
- Dependency isolation and graceful error handling
- Unit testing

### Requirements
- Python 3.10+
- psutil (listed in `requirements.txt`)

### Run
```bash
python -m venv .venv
# Windows: .venv\Scripts\activate
# Linux: source .venv/bin/activate
pip install -r requirements.txt
python -m racksentry
python -m racksentry --json health-report.json
```

Run tests:
```bash
python -m unittest discover -s tests -v
```

The tool reports metrics exposed by the operating system. Some temperatures, SMART disk details and hardware sensors may not be available on every machine or may require elevated permissions. It does not change system settings.

### RackSentry roadmap

- [x] CPU, memory and storage snapshot
- [x] Configurable health thresholds
- [x] JSON report export
- [ ] Temperature and sensor support where available
- [ ] Historical metrics and graphs
- [ ] Server inventory and rack mapping

RAID and power experiments are available in the browser simulator.
