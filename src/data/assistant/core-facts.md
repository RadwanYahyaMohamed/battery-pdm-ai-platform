# Current facts about the project (checked 21 Dec 2026)

These facts are the newest. When an older document says something different, these win.

## The project

- Name: Battery PdM (website pdm.engineer). Paper title: "Calibration-Audited Dual-Branch Edge Diagnostics for Lithium-Ion Battery Prognostics and Fault Isolation on ARM64 Hardware", DOI 10.13140/RG.2.2.26464.32009. Source: paper; website.
- Team: Amr Mousa Abdel-Haii, Radwan Yahia Mohamed and Abdalrhman Mohamed Adel, Assiut STEM School (Group 14335), Assiut, Egypt. Source: paper author list; website.
- What it is: a low-cost Raspberry Pi 5 edge station (4,678 L.E., about US$94 for the active parts) that watches one 18650 lithium-ion cell. It has calibrated sensors, a life branch (Track A: state of health and remaining useful life, RUL) and a fault branch (Track B: Fault-ID, which names a faulty voltage, current or temperature sensor). Source: paper abstract; website.

## The station today

- The cell fitted in the station is a Samsung INR18650-25R (2.5 Ah). Older documents name an EVE ICR18650/26V or a MOTOMA cell; those were earlier cells and are no longer in the station. Source: team, 21 Dec 2026.
- Hardware: Raspberry Pi 5 (name rpi5-rig-01), INA219 (voltage and current), DS18B20 (cell temperature), DHT11 (room temperature). Source: paper; station services.
- What runs live: the Pi reads the sensors and sends one calibrated reading every 5 seconds to the cloud database (Appwrite, table sensor_readings). Readings are queued on the Pi first, so nothing is lost when the internet drops. Source: station services, 20 Dec 2026.
- The dashboard shows the station "Live" while the newest reading is less than 15 seconds old, otherwise "Offline". Times on the website are Cairo time. Source: website code.
- The Pi waits for its clock to sync over the internet (NTP) before it records, because it has no real-time-clock battery. Source: station service patch, 20 Dec 2026; power-cut test 21 Dec 2026.
- The life model (TREND-W) and the fault model (Fault-ID v4) are installed on the Pi and their speed was measured there, but they do not yet run live on the station's own readings. Reasons: no discharge load is wired yet, the sensor stream is every 5 s while Fault-ID expects 1 reading per second, and the fault models are trained per cell type. Source: model inventory of the Pi, 20 Dec 2026.
- The "Pi life prediction" on the dashboard is a replay: on 20 Dec 2026 the Pi ran TREND-W over all 168 discharges of NASA cell B0005 and uploaded each result (125 OK, 34 TREND, 9 HISTORY; median 1.34 ms per discharge). It is not a prediction for the station's own cell. Source: replay run log, 20 Dec 2026.
- The tables fault_predictions and rul_estimates are empty: nothing writes to them yet. Source: model inventory, 20 Dec 2026.

## Fault-ID v4 results (held-out cells, injected sensor faults)

- The faults are injected in software into real recorded runs of held-out cells (Samsung 25R lab data and ARTS Samsung 30Q data); they are not real faults on the station. Source: export script; website Fault Tester.
- Fault-ID v4 did not pass its own pre-registered criteria (targets: detection at least 80 %, clean-run false alarms at most 5 %, isolation balanced accuracy at least 80 %, lead over simpler methods more than 5 points):
  - Samsung 25R: detection 64.1 % (fail), false alarms 6.9 % (fail), isolation 99.3 % (pass), lead over simpler methods -14.4 points (fail).
  - Samsung 30Q (ARTS): detection 73.2 % (fail), false alarms 27.8 % (fail), isolation 89.7 % (pass), lead +20.0 points (pass).
  - Panasonic NCR18650B (Catenaro, CAT): detection 75.3 %, false alarms 13.3 %, isolation 85.1 %.
    Source: fault_id/results/v4/*_success.csv.
- The isolation numbers count only faults that were detected (conditional isolation).
- Main confusion: on Samsung 30Q, 116 of 785 current faults (14.8 %) were named as temperature faults, because a current error heats the cell like a temperature error. Source: ARTS_confusion_SYS.csv.
- Speed on the Raspberry Pi 5: 0.30 ms per reading (Samsung 25R, open-loop model), 0.78 ms with the Kalman-filter option, 0.91 ms worst model option, 30.9 ms worst case for a reading plus naming the sensor at an alarm. Source: bench_v4_PI5.csv measured on the Pi.
- Phase II plan: a per-cell CUSUM burn-in and adaptive thresholds to cut the false alarms. Source: website Fault Tester.

## Website pages

- Overview (/), Telemetry Dashboard (/dashboard: NASA B0005 replay, Samsung 25R replay, our station live, Pi records with Excel/CSV export), Calibration Lab (/calibration), Fault Diagnosis (/fault-diagnosis), Fault Tester (/fault-diagnosis/tester), RUL Prognostics (/rul), Model Benchmarks (/models), Datasets & Protocol (/datasets), Industrial Roadmap (/business-model), BMC (/bmc), Settings & Health (/settings), Ask the project (/assistant).
