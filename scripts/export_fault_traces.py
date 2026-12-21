"""Export real Fault-ID v4 traces for the website's Fault-ID Tester.

Runs our own fault model (D:\\BatteryPM\\fault_id\\pi\\bpm_fault, class SystemV3)
on held-out, software-injected Samsung 25R and ARTS 30Q runs, and writes static
JSON to public/data/fault-tester/. Nothing here re-implements the model maths:
the trace wrapper calls the same physics3 functions that SystemV3.process()
calls, keeps the values they return, and is checked against process() and
against MATLAB's expected results for every case.

Read-only on D:\\BatteryPM and the scratch data. numpy only.

    python scripts/export_fault_traces.py
    python scripts/export_fault_traces.py --demo-check   # the 4 run_demo cases, v3 fold 1

Environment / flags:
    --bpm      project folder (default D:\\BatteryPM)
    --scratch  scratch data (default $BPM_SCRATCH or F:\\BatteryPM_scratch)
    --pi-bench bench_v4_PI5.csv copied from the Pi (fault_id/results/v4/ on the Pi)
"""

from __future__ import annotations

import argparse
import csv
import json
import math
import os
import subprocess
import sys
import time

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(HERE)
SCRIPT = "scripts/export_fault_traces.py"

# Display cap: a run longer than this is thinned for the chart only (every f-th reading,
# plus onset and every alarm reading kept exactly). Samsung runs (~560-1200) are never thinned.
MAX_POINTS = 1500

# --------------------------------------------------------------------------- fault grid
# fault_id/src/v3/fi3_variants.m with the grid in fault_id/src/v3/fi3_config.m:
# twin `var` = row of this table (1-based); var 0 = the clean run.
GRID = {
    "V": {
        "bias": [0.010, 0.020, 0.050, 0.100, 0.200],
        "gain": [0.005, 0.01, 0.02, 0.05],
        "drift": [0.020, 0.050, 0.100, 0.200],
        "noise": [0.010, 0.020, 0.050, 0.100],
    },
    "I": {
        "bias": [0.025, 0.050, 0.100, 0.200],
        "gain": [0.02, 0.05, 0.10, 0.20],
        "drift": [0.025, 0.050, 0.100, 0.200],
        "noise": [0.010, 0.025, 0.050, 0.100],
    },
    "T": {"bias": [0.5, 1, 2, 5], "gain": [], "drift": [1, 2, 5], "noise": [0.5, 1, 2]},
}
TYPE_CHANS = {"SAM": ["V", "I"], "ARTS": ["V", "I", "T"]}
TYPE_CAP = {"SAM": 2.5, "ARTS": 3.0}
# qualifies(): fault size >= 3 x sensor uncertainty (fi3_config.m c.u, c.qual_factor)
U = {"V": 0.021, "I_off": 0.002, "I_rel": 0.005, "T": 0.5}
QUAL = 3


def variants(type_):
    rows = [None]
    for ch in TYPE_CHANS[type_]:
        for form in ("bias", "gain", "drift", "noise"):
            for s in GRID[ch][form]:
                rows.append((ch, form, s))
        rows.append((ch, "stuck", None))
        rows.append((ch, "dropout", 0.30))
    return rows


def qualifies(type_, ch, form, s):
    if form in ("stuck", "dropout"):
        return True
    if ch == "V":
        return s >= QUAL * (0.005 if form == "gain" else U["V"]) - 1e-12
    if ch == "I":
        if form == "gain":
            return s >= QUAL * U["I_rel"] - 1e-12
        return s >= QUAL * (U["I_off"] + U["I_rel"] * TYPE_CAP[type_]) - 1e-12
    return s >= QUAL * U["T"] - 1e-12


UNIT = {"V": "V", "I": "A", "T": "°C"}
SENSOR_NAME = {"V": "voltage", "I": "current", "T": "temperature"}
FORM_WORD = {
    "bias": "offset",
    "gain": "gain error",
    "drift": "slow drift",
    "noise": "extra noise",
    "stuck": "stuck",
    "dropout": "dropout",
}


def describe(v):
    ch, form, s = v
    if form == "stuck":
        return f"{SENSOR_NAME[ch].capitalize()} sensor stuck (reading freezes)"
    if form == "dropout":
        return f"{SENSOR_NAME[ch].capitalize()} sensor drops 30 % of readings"
    if form == "gain":
        return f"{SENSOR_NAME[ch].capitalize()} sensor gain error {s * 100:+g} %"
    if form == "noise":
        return f"{SENSOR_NAME[ch].capitalize()} sensor extra noise {s:g} {UNIT[ch]}"
    if form == "drift":
        return f"{SENSOR_NAME[ch].capitalize()} sensor drifts to {s:+g} {UNIT[ch]} over 30 min"
    return f"{SENSOR_NAME[ch].capitalize()} sensor offset {s:+g} {UNIT[ch]}"


# --------------------------------------------------------------------------- the cases
# Chosen by reading twins_<type>.csv + expected_<type>.csv (MATLAB v4 results), every
# row from a fold that never saw its cell. Row = 0-based data row of twins_<type>.csv,
# the same numbering demo/run_demo.py uses.
CASES = [
    dict(id="sam-clean", type="SAM", row=0, title="Clean run", group="demo"),
    dict(id="sam-v-stuck", type="SAM", row=18, title="Voltage stuck", group="demo"),
    dict(id="sam-i-offset", type="SAM", row=23, title="Current offset", group="demo"),
    dict(id="sam-v-offset", type="SAM", row=119, title="Voltage offset", group="demo"),
    dict(id="sam-i-stuck", type="SAM", row=74, title="Current stuck", group="extra"),
    dict(id="sam-missed", type="SAM", row=4, title="Missed fault", group="honest"),
    dict(id="sam-false-alarm", type="SAM", row=1330, title="False alarm", group="honest"),
    dict(id="arts-t-offset", type="ARTS", row=41, title="Temperature offset", group="arts"),
    dict(id="arts-i-as-t", type="ARTS", row=23, title="Current read as temperature", group="honest"),
]

WHO = {
    "STAGE0": "Stage 0 rule check",
    "RESIDUAL_V": "Physics residual + CUSUM (voltage)",
    "RESIDUAL_T": "Physics residual + CUSUM (temperature)",
    "RESIDUAL_Q": "Charge check at a rest (SOC residual)",
}

LICENCE = {
    "SAM": {
        "dataset": "Samsung INR18650-25R ageing data (Jeong et al.), Mendeley Data",
        "licence": "CC BY 4.0",
    },
    "ARTS": {
        "dataset": "ARTS-Lab Samsung INR18650-30Q data",
        "licence": "CC BY-SA 4.0 (these derived traces are shared under the same licence)",
    },
}


# --------------------------------------------------------------------------- helpers
def read_csv(path):
    with open(path, newline="", encoding="utf-8") as fh:
        return list(csv.DictReader(fh))


def num(s):
    try:
        return float(s)
    except (TypeError, ValueError):
        return math.nan


def sig3(x):
    if x is None or (isinstance(x, float) and not math.isfinite(x)):
        return None
    if x == 0:
        return 0.0
    return float(f"{x:.3g}")


def git_commit(path):
    try:
        c = subprocess.check_output(["git", "-C", path, "rev-parse", "HEAD"], text=True).strip()
        dirty = subprocess.check_output(
            ["git", "-C", path, "status", "--porcelain", "--", "fault_id"],
            text=True,
        ).strip()
        return c, bool(dirty)
    except Exception:
        return "unknown", None


def load_twin(fault_dir, type_, row, runs):
    """Rebuild one replay run exactly like load_twin() in demo/run_demo.py (any type)."""
    rr = runs[int(row["gidx"])]
    n, o = int(rr["n"]), int(rr["offset"])
    rb = np.fromfile(
        os.path.join(fault_dir, f"runs_{type_}.bin"), dtype=np.float64, count=3 * n, offset=8 * o
    )
    Xi = np.fromfile(
        os.path.join(fault_dir, f"twins_{type_}.bin"),
        dtype=np.int32,
        count=3 * n,
        offset=4 * int(row["offset"]),
    ).reshape(n, 3)
    sig = []
    for j, step in enumerate((0.004, 0.001, 0.0625)):  # rig resolution: 4 mV, 1 mA, 0.0625 degC
        v = Xi[:, j].astype(float) * step
        v[Xi[:, j] == -2147483648] = np.nan  # missing reading (dropout)
        sig.append(v)
    run = {
        "t": rb[:n],
        "V": sig[0],
        "I": sig[1],
        "T": sig[2],
        "Ta": rb[n : 2 * n],
        "cap": float(rr["cap"]),
        "dt": float(rr["dt"]),
    }
    return run, rb[2 * n :] > 0.5


def traced_process(sysm, ph, run, ok, soc0, cellname):
    """SystemV3.process() step by step, keeping what each step already returns.

    Same calls, same order, same arguments as bpm_fault/system3.py process();
    the extra ecm() call only reads back the model voltage behind the residual.
    """
    if ok is None:
        ok = ~np.isnan(run["V"]) & ~np.isnan(run["I"])
    P, off = sysm.cell_model(cellname)
    events = []
    s0 = []
    for k, cls in ph.stage0_run(sysm.cfg, run, ok, sysm.has_T):
        s0.append({"k": int(k), "cls": cls})
        events.append(
            {
                "k": int(k),
                "t_s": float(run["t"][k]),
                "by": "STAGE0",
                "sensor": cls.replace("SENSOR_FAULT_", ""),
            }
        )
    S = ph.residuals(P, run, ok, sysm.opt, soc0)
    H = sysm.H[sysm.opt]
    A, Z = ph.detect(sysm.cfg, S, off, sysm.N, H, ok, sysm.opt)
    for k, src in A:
        x = ph.iso_features(run, S, Z, H, k, src)
        events.append(
            {
                "k": int(k),
                "t_s": float(run["t"][k]),
                "by": "RESIDUAL_" + src,
                "sensor": sysm.name_sensor(x),
            }
        )
    events.sort(key=lambda e: e["k"])
    # model voltage: the residual is V - vm (OPEN) or V - h (EKF) inside ph.ecm
    E = ph.ecm(P, run["t"], run["I"], run["Ta"], run["V"], sysm.opt, soc0)
    vm = E["vm"]
    has = ~np.isnan(run["V"])
    assert np.array_equal(
        (run["V"] - vm)[has], np.asarray(S["rV"])[has]
    ), "model voltage does not reproduce the residual"
    return events, s0, S, Z, H, vm, off


def clean_list(a, nd):
    out = []
    for x in a:
        x = float(x)
        out.append(round(x, nd) if math.isfinite(x) else None)
    return out


def outcome_of(var_info, events, onset_k):
    """First alarm decides. Clean run: any alarm = FALSE ALARM."""
    if var_info is None:
        if not events:
            return "NO ALARM", None
        return "FALSE ALARM", events[0]
    pre = [e for e in events if e["k"] < onset_k]
    post = [e for e in events if e["k"] >= onset_k]
    if pre:
        return "FALSE ALARM", pre[0]
    if not post:
        return "MISSED", None
    e = post[0]
    return ("DETECTED+CORRECT" if e["sensor"] == var_info[0] else "DETECTED+WRONG"), e


# --------------------------------------------------------------------------- main
def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--bpm", default=r"D:\BatteryPM")
    ap.add_argument("--scratch", default=os.environ.get("BPM_SCRATCH", r"F:\BatteryPM_scratch"))
    ap.add_argument("--version", default="v4", choices=["v3", "v4"])
    ap.add_argument("--pi-bench", default=None, help="bench_v4_PI5.csv copied from the Pi")
    ap.add_argument("--out", default=os.path.join(REPO, "public", "data", "fault-tester"))
    ap.add_argument(
        "--demo-check",
        action="store_true",
        help="print the 4 run_demo.py cases (v3 fold 1, like run_demo) and exit",
    )
    a = ap.parse_args()

    sys.dont_write_bytecode = True  # never write __pycache__ into D:\BatteryPM (read-only)
    sys.path.insert(0, os.path.join(a.bpm, "fault_id", "pi"))
    from bpm_fault import physics3 as ph  # noqa: E402
    from bpm_fault.system3 import SystemV3  # noqa: E402

    version = "v3" if a.demo_check else a.version
    fault_dir = os.path.join(a.scratch, "fault", "work", version, "python_check")
    commit, dirty = git_commit(a.bpm)
    print(f"bpm_fault from {os.path.join(a.bpm, 'fault_id', 'pi')} (D:\\BatteryPM commit {commit[:7]}"
          f"{', fault_id/ has local changes' if dirty else ', fault_id/ clean'})")
    print(f"data + fold models: {fault_dir}")

    tables = {}
    sys_cache = {}

    def table(type_):
        if type_ not in tables:
            tw = read_csv(os.path.join(fault_dir, f"twins_{type_}.csv"))
            ex = read_csv(os.path.join(fault_dir, f"expected_{type_}.csv"))
            runs = {int(r["gidx"]): r for r in read_csv(os.path.join(fault_dir, f"runs_{type_}.csv"))}
            assert len(tw) == len(ex)
            tables[type_] = (tw, ex, runs)
        return tables[type_]

    def system(type_, fold):
        key = (type_, fold)
        if key not in sys_cache:
            p = os.path.join(fault_dir, f"sys_{type_}_fold{fold}.json")
            sys_cache[key] = (SystemV3(p), p)
        return sys_cache[key]

    cases = [c for c in CASES if c["group"] == "demo"] if a.demo_check else CASES
    os.makedirs(a.out, exist_ok=True)
    index = []
    all_ok = True
    print()
    print(f"{'case':18s} {'row':>5s} {'run':34s} {'fold':>4s} {'truth':42s} -> outcome")
    for c in cases:
        type_ = c["type"]
        tw, ex, runs = table(type_)
        row, exp = tw[c["row"]], ex[c["row"]]
        assert row["gidx"] == exp["gidx"] and row["var"] == exp["var"]
        fold = int(row["fold"])
        sysm, sys_path = system(type_, fold)
        # the fold model must not contain this cell in training: it lists its held-out cells
        held_out = [v["name"] for v in sysm.d["cells"].values()]
        assert row["cell"] in held_out, f"{row['cell']} not held out in fold {fold}"
        V_ = variants(type_)
        var = int(row["var"])
        vinfo = V_[var]
        run, ok = load_twin(fault_dir, type_, row, runs)
        soc0 = num(row["soc0"])
        onset_k1 = num(row["onset_k"])  # MATLAB 1-based reading index
        onset_k = None if math.isnan(onset_k1) else int(onset_k1) - 1
        onset_s = None if onset_k is None else float(run["t"][onset_k])

        t0 = time.perf_counter()
        ev_ref = sysm.process(run, ok, soc0, row["cell"])
        ms_per = 1000 * (time.perf_counter() - t0) / len(run["t"])
        events, s0, S, Z, H, vm, off = traced_process(sysm, ph, run, ok, soc0, row["cell"])
        same = [(e["k"], e["t_s"], e["by"], e["sensor"]) for e in ev_ref] == [
            (e["k"], e["t_s"], e["by"], e["sensor"]) for e in events
        ]

        # MATLAB (expected_<type>.csv, written by the v4 run): first Stage-0 alarm and the
        # first residual alarm at/after onset (k, 1-based), the source and the RF label.
        opt = sysm.opt
        s0_first = next((e for e in events if e["by"] == "STAGE0"), None)
        res_post = [e for e in events if e["by"] != "STAGE0" and (onset_k is None or e["k"] >= onset_k)]
        res_first = res_post[0] if (res_post and onset_k is not None) else None
        mk = num(exp["k_" + opt])
        m_s0 = num(exp["s0_k"])
        matlab_ok = True
        if not math.isnan(m_s0):
            matlab_ok &= s0_first is not None and s0_first["k"] + 1 == int(m_s0)
        elif onset_k is not None:
            matlab_ok &= s0_first is None or s0_first["k"] < onset_k
        if not math.isnan(mk):
            matlab_ok &= res_first is not None and res_first["k"] + 1 == int(mk)
            matlab_ok &= res_first["by"] == "RESIDUAL_" + exp["src_" + opt]
            matlab_ok &= res_first["sensor"] == exp["p_RF"]
        elif onset_k is not None:
            matlab_ok &= res_first is None
        n_pre_res = sum(
            1
            for e in events
            if e["by"] != "STAGE0" and (onset_k is None or e["k"] < onset_k)
        )
        matlab_ok &= n_pre_res == int(num(exp["pre_" + opt]))
        all_ok &= same and matlab_ok

        label, first = outcome_of(vinfo, events, onset_k if onset_k is not None else 10**9)
        delay = None
        if first is not None and onset_s is not None and first["k"] >= onset_k:
            delay = first["t_s"] - onset_s
        truth = "No fault (clean run)" if vinfo is None else describe(vinfo)
        print(f"{c['id']:18s} {c['row']:5d} {row['run_id'][:34]:34s} {fold:4d} {truth[:42]:42s} -> {label}"
              + (f" at t={first['t_s']:.0f} s by {first['by']}, named {first['sensor']}" if first else "")
              + (f", +{delay:.0f} s" if delay is not None else ""))
        print(f"{'':18s} process()==trace: {'PASS' if same else 'FAIL'}   MATLAB expected_{type_}.csv: "
              f"{'PASS' if matlab_ok else 'FAIL'}   ({len(run['t'])} readings, {ms_per:.2f} ms/reading here)")

        if a.demo_check:
            continue

        # ---- thin for display only (never interpolate)
        n = len(run["t"])
        f = max(1, math.ceil(n / MAX_POINTS))
        keep = set(range(0, n, f)) | {n - 1}
        if onset_k is not None:
            keep.add(onset_k)
        keep |= {e["k"] for e in events}
        idx = np.array(sorted(keep))

        zV = Z["zV"]
        cV = Z["cV"]
        trace = {
            "k": idx.tolist(),
            "t_s": clean_list(run["t"][idx], 3),
            "V": clean_list(run["V"][idx], 4),
            "I": clean_list(run["I"][idx], 4),
            "V_model": clean_list(vm[idx], 5),
            "rV": clean_list(np.asarray(S["rV"])[idx], 5),
            "zV": clean_list(zV[idx], 3),
            "gV_pos": clean_list(cV[idx, 0], 2),
            "gV_neg": clean_list(cV[idx, 1], 2),
        }
        chans = {"V": {"h": H["V"]}}
        if sysm.has_T:
            trace["T"] = clean_list(run["T"][idx], 4)
            trace["rT"] = clean_list(np.asarray(S["rT"])[idx], 4)
            trace["zT"] = clean_list(Z["zT"][idx], 3)
            trace["gT_pos"] = clean_list(Z["cT"][idx, 0], 2)
            trace["gT_neg"] = clean_list(Z["cT"][idx, 1], 2)
            chans["T"] = {"h": H["T"]}
        q_pts = [
            {"k": int(k), "t_s": float(run["t"][k]), "zQ": round(float(Z["zQ"][k]), 4)}
            for k in S["q_idx"].tolist()
            if math.isfinite(float(Z["zQ"][k]))
        ]
        if H["Q"] is not None and math.isfinite(H["Q"]):
            chans["Q"] = {"h": H["Q"]}

        # which channel the page plots in panels B/C: T for temperature cases, else V
        plot_ch = "T" if (sysm.has_T and ((vinfo and vinfo[0] == "T") or (first and first["by"] == "RESIDUAL_T"))) else "V"

        out = {
            "id": c["id"],
            "title": c["title"],
            "type": type_,
            "cell": row["cell"],
            "run_id": row["run_id"],
            "fold": fold,
            "readings": n,
            "dt_s": run["dt"],
            "residual_option": opt,
            "residual_note": (
                "open-loop 1-RC equivalent-circuit model (no Kalman filter)"
                if opt == "OPEN"
                else "1-RC equivalent-circuit model with an extended Kalman filter"
            ),
            "cusum_k": sysm.cfg["cusum_k"],
            "channels": chans,
            "plot_channel": plot_ch,
            "truth": None
            if vinfo is None
            else {
                "sensor": vinfo[0],
                "form": vinfo[1],
                "size": vinfo[2],
                "unit": None if vinfo[1] == "gain" else UNIT[vinfo[0]],
                "text": truth,
                "onset_k": onset_k,
                "onset_s": onset_s,
                "qualifies": qualifies(type_, *vinfo),
            },
            "events": [dict(e, by_text=WHO.get(e["by"], e["by"])) for e in events],
            "stage0": s0,
            "rest_checks": q_pts,
            "outcome": {
                "label": label,
                "first_alarm": None if first is None else dict(first, by_text=WHO.get(first["by"], first["by"])),
                "delay_s": delay,
            },
            "downsample": {"factor": f, "n_raw": n, "n_out": int(idx.size),
                           "rule": "every f-th reading + onset + every alarm reading; no interpolation"},
            "checks": {"process_equals_trace": same, "matches_matlab_expected": matlab_ok,
                       "ms_per_reading_laptop": round(ms_per, 3)},
            "source": {
                "script": SCRIPT,
                "model_code": "D:\\BatteryPM\\fault_id\\pi\\bpm_fault\\system3.py (SystemV3)",
                "model_file": os.path.relpath(sys_path, a.scratch).replace("\\", "/"),
                "data_file": f"fault/work/{version}/python_check/twins_{type_}.csv + .bin, runs_{type_}.csv + .bin",
                "matlab_expected": f"fault/work/{version}/python_check/expected_{type_}.csv",
                "row": c["row"],
                "bpm_commit": commit,
                "bpm_fault_id_dirty": dirty,
                "dataset": LICENCE[type_]["dataset"],
                "licence": LICENCE[type_]["licence"],
                "faults": "software-injected into a real recorded run",
            },
            "trace": trace,
        }
        with open(os.path.join(a.out, f"{c['id']}.json"), "w", encoding="utf-8") as fh:
            json.dump(out, fh, separators=(",", ":"), allow_nan=False)
        index.append(
            {
                "id": c["id"],
                "title": c["title"],
                "type": type_,
                "fault": truth,
                "sensor": None if vinfo is None else vinfo[0],
                "magnitude": None if vinfo is None else vinfo[2],
                "unit": None if vinfo is None or vinfo[1] == "gain" else UNIT[vinfo[0]],
                "cell": row["cell"],
                "run_id": row["run_id"],
                "fold": fold,
                "row": c["row"],
                "outcome": label,
                "delay_s": delay,
            }
        )

    print()
    print("ALL CHECKS PASS" if all_ok else "SOME CHECKS FAILED")
    if a.demo_check:
        return 0 if all_ok else 1

    with open(os.path.join(a.out, "index.json"), "w", encoding="utf-8") as fh:
        json.dump(
            {
                "version": a.version,
                "source": {"script": SCRIPT, "bpm_commit": commit, "data": f"fault/work/{a.version}/python_check"},
                "cases": index,
            },
            fh,
            indent=1,
            allow_nan=False,
        )
    write_summary(a, commit)
    print(f"wrote {len(index)} cases + index.json + summary.json to {a.out}")
    return 0 if all_ok else 1


def write_summary(a, commit):
    res = os.path.join(a.bpm, "fault_id", "results")

    def val(x):
        v = num(x)
        return {"raw": v if math.isfinite(v) else None, "sig3": sig3(v)}

    succ = {}
    for t in ("SAM", "ARTS", "CAT"):
        r = read_csv(os.path.join(res, "v4", f"{t}_success.csv"))[0]
        succ[t] = {k: (val(v) if k != "type" else v) for k, v in r.items()}
    methods = {}
    for t in ("SAM", "ARTS"):
        methods[t] = {
            r["method"]: {k: val(v) for k, v in r.items() if k != "method"}
            for r in read_csv(os.path.join(res, "v4", f"{t}_methods.csv"))
        }
    conf = {}
    for t in ("SAM", "ARTS"):
        rows = read_csv(os.path.join(res, "v4", f"{t}_confusion_SYS.csv"))
        cols = [k for k in rows[0].keys() if k != "Row"]
        conf[t] = {"cols": cols, "rows": [{"true": r["Row"], "counts": [int(r[k]) for k in cols]} for r in rows]}
    ecui = [
        {k: (val(v) if k != "model" else v) for k, v in r.items()}
        for r in read_csv(os.path.join(res, "v3", "ecui_cycle_per_ohm.csv"))
        if r["model"] == "SYS"
    ]
    pi = None
    if a.pi_bench and os.path.exists(a.pi_bench):
        pi = {
            "file": "rpi5-rig-01:~/BatteryPM/fault_id/results/v4/bench_v4_PI5.csv",
            "rows": [
                {k: (val(v) if k not in ("label", "system_file", "residual_option") else v) for k, v in r.items()}
                for r in read_csv(a.pi_bench)
            ],
        }
    out = {
        "source": {
            "script": SCRIPT,
            "bpm_commit": commit,
            "files": [
                "fault_id/results/v4/{SAM,ARTS,CAT}_success.csv",
                "fault_id/results/v4/{SAM,ARTS}_methods.csv",
                "fault_id/results/v4/{SAM,ARTS}_confusion_SYS.csv",
                "fault_id/results/v3/ecui_cycle_per_ohm.csv (model SYS)",
                "bench_v4_PI5.csv measured on the Raspberry Pi 5",
            ],
            "targets": "criterion_v3.md section 7: detection >= 0.80 of qualifying faults, "
            "clean-run false alarms <= 5 %, isolation balanced accuracy >= 0.80 (strict), "
            "correct-detection rate > 0.05 above both comparators (S0, V2RF)",
        },
        "targets": {"detection": 0.80, "false_alarm_runs": 0.05, "isolation": 0.80, "margin": 0.05},
        "success": succ,
        "methods": methods,
        "confusion": conf,
        "ecui_per_ohm": ecui,
        "pi5_bench": pi,
    }
    with open(os.path.join(a.out, "summary.json"), "w", encoding="utf-8") as fh:
        json.dump(out, fh, indent=1, allow_nan=False)


if __name__ == "__main__":
    sys.exit(main())
