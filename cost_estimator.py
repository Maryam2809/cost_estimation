"""
Project Cost Estimation Tool (with AI task breakdown)
=====================================================
A bottom-up cost estimation application using Three-Point (PERT) estimation,
with an optional AI-powered task breakdown helper.

Developed for IOT591U - Reflective Leadership and Project Management
Coursework 002: Reflective Development Showcase

Estimation method: Three-Point (PERT) with Bottom-Up task breakdown.

The AI feature uses Google's Gemini API ONLY to suggest a task list and
rough O/M/P starting values. All cost estimation math (PERT formula, SD,
variance aggregation, contingency, budget) is performed by this application's
own code. The AI is a UX helper, not the estimator.

Formulas:
    PERT estimate (E)   = (O + 4M + P) / 6
    Standard deviation  = (P - O) / 6
    Project variance    = sum of task variances    (independent tasks)
    Project SD          = sqrt(project variance)
    Budget (~84% conf.) = total PERT + 1 * project SD
    Budget (~97.5%)     = total PERT + 2 * project SD

Setup:
    No installs needed - the AI feature uses urllib from the standard library.
    Get a free Gemini API key at https://aistudio.google.com/apikey
    Either set GEMINI_API_KEY as an environment variable, or paste it into
    the "Generate tasks with AI" dialog when prompted.
"""

import tkinter as tk
from tkinter import ttk, messagebox, filedialog, scrolledtext
import math
import csv
import json
import os
import threading
import urllib.request
import urllib.error


# ---------- Core estimation logic (pure functions) ----------

def pert_estimate(o: float, m: float, p: float) -> float:
    return (o + 4 * m + p) / 6


def pert_sd(o: float, p: float) -> float:
    return (p - o) / 6


def project_totals(tasks):
    total_pert, total_variance = 0.0, 0.0
    for t in tasks:
        e = pert_estimate(t["o"], t["m"], t["p"])
        sd = pert_sd(t["o"], t["p"])
        total_pert += e
        total_variance += sd ** 2
    project_sd = math.sqrt(total_variance)
    return {
        "total_pert": total_pert,
        "project_sd": project_sd,
        "budget_84": total_pert + project_sd,
        "budget_975": total_pert + 2 * project_sd,
    }


def validate_task(name, o, m, p):
    if not str(name).strip():
        return False, "Task name cannot be empty."
    try:
        o, m, p = float(o), float(m), float(p)
    except (ValueError, TypeError):
        return False, "Cost values must be numbers."
    if o < 0 or m < 0 or p < 0:
        return False, "Cost values cannot be negative."
    if not (o <= m <= p):
        return False, "Values must satisfy: Optimistic <= Most Likely <= Pessimistic."
    return True, ""


# ---------- AI task-breakdown helper ----------

AI_SYSTEM_PROMPT = """You are a project management assistant helping to break down \
a software/IT project into estimable tasks for PERT (three-point) cost estimation.

When given a project description, respond with ONLY a JSON array. No prose, no \
markdown fences, no explanation. Each element must be an object with these keys:
  - "name": short task name (string, 3-8 words)
  - "o": optimistic cost estimate in GBP (number, no currency symbol)
  - "m": most likely cost estimate in GBP (number)
  - "p": pessimistic cost estimate in GBP (number)

Rules:
- Generate 5 to 10 tasks covering the full lifecycle (planning through deployment).
- Ensure o <= m <= p for every task.
- Use realistic UK consultancy rates as a rough basis.
- Output must be valid parseable JSON, nothing else.

Example output format:
[{"name": "Requirements gathering", "o": 800, "m": 1200, "p": 2000}, ...]"""


def call_gemini_for_tasks(api_key: str, project_description: str):
    """Call Google Gemini API and return list of task dicts.

    Uses urllib from the standard library - no pip installs needed.
    Raises Exception with human-readable message on failure.
    """
    url = ("https://generativelanguage.googleapis.com/v1beta/"
           "models/gemini-2.5-flash:generateContent")

    body = {
        "contents": [{
            "parts": [{"text": AI_SYSTEM_PROMPT + "\n\nProject description:\n"
                       + project_description}]
        }],
        "generationConfig": {
            "temperature": 0.4,
            "responseMimeType": "application/json",
        },
    }

    req = urllib.request.Request(
        url,
        data=json.dumps(body).encode("utf-8"),
        headers={
            "Content-Type": "application/json",
            "x-goog-api-key": api_key,
        },
        method="POST",
    )

    try:
        with urllib.request.urlopen(req, timeout=30) as resp:
            data = json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as e:
        detail = e.read().decode("utf-8", errors="ignore")
        raise RuntimeError(f"HTTP {e.code} from Gemini API:\n{detail}")
    except urllib.error.URLError as e:
        raise RuntimeError(f"Network error contacting Gemini API: {e.reason}")

    # Extract text from Gemini response structure
    try:
        raw = data["candidates"][0]["content"]["parts"][0]["text"]
    except (KeyError, IndexError):
        raise RuntimeError(f"Unexpected Gemini response shape:\n{data}")

    raw = raw.strip()
    if raw.startswith("```"):
        raw = raw.split("```", 2)[1]
        if raw.startswith("json"):
            raw = raw[4:]
        raw = raw.rstrip("`").strip()

    try:
        tasks = json.loads(raw)
    except json.JSONDecodeError as e:
        raise RuntimeError(f"AI returned malformed JSON: {e}\n\nResponse:\n{raw}")

    if not isinstance(tasks, list) or not tasks:
        raise RuntimeError("AI returned no tasks.")

    cleaned = []
    for t in tasks:
        try:
            cleaned.append({
                "name": str(t["name"]),
                "o": float(t["o"]),
                "m": float(t["m"]),
                "p": float(t["p"]),
            })
        except (KeyError, TypeError, ValueError):
            raise RuntimeError(f"AI returned an invalid task: {t}")
    return cleaned


# ---------- GUI ----------

class CostEstimatorApp:
    SEED_TASKS = [
        {"name": "Requirements gathering", "o": 800,  "m": 1200, "p": 2000},
        {"name": "System design",          "o": 1500, "m": 2500, "p": 4500},
        {"name": "Development",            "o": 6000, "m": 9000, "p": 15000},
        {"name": "Testing & QA",           "o": 1800, "m": 2800, "p": 5000},
        {"name": "Deployment",             "o": 600,  "m": 1000, "p": 1800},
    ]

    def __init__(self, root):
        self.root = root
        root.title("Project Cost Estimator - PERT")
        root.geometry("960x640")

        self.tasks = [dict(t) for t in self.SEED_TASKS]

        self._build_header()
        self._build_summary()
        self._build_table()
        self._build_input_row()
        self._build_footer()
        self.refresh()

    def _build_header(self):
        frame = ttk.Frame(self.root, padding=(12, 12, 12, 6))
        frame.pack(fill="x")
        ttk.Label(frame, text="Project Cost Estimator",
                  font=("Helvetica", 16, "bold")).pack(anchor="w")
        ttk.Label(frame,
                  text="Three-point (PERT) estimation - Bottom-up breakdown",
                  foreground="#666").pack(anchor="w")

    def _build_summary(self):
        self.summary = ttk.LabelFrame(self.root, text="Project summary", padding=10)
        self.summary.pack(fill="x", padx=12, pady=6)
        self.lbl_pert = ttk.Label(self.summary, text="", font=("Helvetica", 11))
        self.lbl_sd = ttk.Label(self.summary, text="", font=("Helvetica", 11))
        self.lbl_b84 = ttk.Label(self.summary, text="", font=("Helvetica", 11, "bold"))
        self.lbl_b975 = ttk.Label(self.summary, text="", font=("Helvetica", 11))
        self.lbl_pert.grid(row=0, column=0, sticky="w", padx=6, pady=2)
        self.lbl_sd.grid(row=0, column=1, sticky="w", padx=20, pady=2)
        self.lbl_b84.grid(row=1, column=0, sticky="w", padx=6, pady=2)
        self.lbl_b975.grid(row=1, column=1, sticky="w", padx=20, pady=2)

    def _build_table(self):
        frame = ttk.Frame(self.root, padding=(12, 6))
        frame.pack(fill="both", expand=True)
        cols = ("name", "o", "m", "p", "pert", "sd")
        self.tree = ttk.Treeview(frame, columns=cols, show="headings", height=12)
        headings = [
            ("name", "Task", 240),
            ("o", "Optimistic (GBP)", 120),
            ("m", "Most Likely (GBP)", 120),
            ("p", "Pessimistic (GBP)", 120),
            ("pert", "PERT estimate (GBP)", 140),
            ("sd", "SD (GBP)", 100),
        ]
        for key, label, width in headings:
            self.tree.heading(key, text=label)
            self.tree.column(key, width=width,
                             anchor="e" if key != "name" else "w")
        vsb = ttk.Scrollbar(frame, orient="vertical", command=self.tree.yview)
        self.tree.configure(yscrollcommand=vsb.set)
        self.tree.pack(side="left", fill="both", expand=True)
        vsb.pack(side="right", fill="y")
        self.tree.bind("<Delete>", lambda e: self.delete_selected())

    def _build_input_row(self):
        frame = ttk.LabelFrame(self.root, text="Add a task manually", padding=10)
        frame.pack(fill="x", padx=12, pady=6)
        ttk.Label(frame, text="Name").grid(row=0, column=0, padx=4)
        ttk.Label(frame, text="O").grid(row=0, column=1, padx=4)
        ttk.Label(frame, text="M").grid(row=0, column=2, padx=4)
        ttk.Label(frame, text="P").grid(row=0, column=3, padx=4)
        self.e_name = ttk.Entry(frame, width=28)
        self.e_o = ttk.Entry(frame, width=10)
        self.e_m = ttk.Entry(frame, width=10)
        self.e_p = ttk.Entry(frame, width=10)
        self.e_name.grid(row=1, column=0, padx=4)
        self.e_o.grid(row=1, column=1, padx=4)
        self.e_m.grid(row=1, column=2, padx=4)
        self.e_p.grid(row=1, column=3, padx=4)
        ttk.Button(frame, text="Add task",
                   command=self.add_task).grid(row=1, column=4, padx=8)
        ttk.Button(frame, text="Delete selected",
                   command=self.delete_selected).grid(row=1, column=5, padx=4)

    def _build_footer(self):
        frame = ttk.Frame(self.root, padding=(12, 6, 12, 12))
        frame.pack(fill="x")
        ttk.Button(frame, text="Generate tasks with AI",
                   command=self.open_ai_dialog).pack(side="left")
        ttk.Button(frame, text="Reset to example",
                   command=self.reset).pack(side="left", padx=6)
        ttk.Button(frame, text="Export CSV",
                   command=self.export_csv).pack(side="left", padx=6)
        ttk.Button(frame, text="Save JSON",
                   command=self.save_json).pack(side="left", padx=6)
        ttk.Button(frame, text="Load JSON",
                   command=self.load_json).pack(side="left", padx=6)
        ttk.Label(frame,
                  text="E = (O + 4M + P)/6  |  SD = (P - O)/6  |  Project SD = sqrt(Sum SD^2)",
                  foreground="#666").pack(side="right")

    def add_task(self):
        name = self.e_name.get()
        o, m, p = self.e_o.get(), self.e_m.get(), self.e_p.get()
        ok, msg = validate_task(name, o, m, p)
        if not ok:
            messagebox.showerror("Invalid input", msg)
            return
        self.tasks.append({"name": name.strip(),
                           "o": float(o), "m": float(m), "p": float(p)})
        for e in (self.e_name, self.e_o, self.e_m, self.e_p):
            e.delete(0, tk.END)
        self.refresh()

    def delete_selected(self):
        sel = self.tree.selection()
        if not sel:
            return
        indices = sorted([self.tree.index(i) for i in sel], reverse=True)
        for i in indices:
            del self.tasks[i]
        self.refresh()

    def reset(self):
        if messagebox.askyesno("Reset", "Reset to the example project?"):
            self.tasks = [dict(t) for t in self.SEED_TASKS]
            self.refresh()

    def export_csv(self):
        path = filedialog.asksaveasfilename(defaultextension=".csv",
                                            filetypes=[("CSV", "*.csv")])
        if not path:
            return
        with open(path, "w", newline="") as f:
            w = csv.writer(f)
            w.writerow(["Task", "Optimistic", "Most Likely", "Pessimistic",
                        "PERT Estimate", "SD"])
            for t in self.tasks:
                e = pert_estimate(t["o"], t["m"], t["p"])
                sd = pert_sd(t["o"], t["p"])
                w.writerow([t["name"], t["o"], t["m"], t["p"],
                            round(e, 2), round(sd, 2)])
            tot = project_totals(self.tasks)
            w.writerow([])
            w.writerow(["Total PERT", "", "", "", round(tot["total_pert"], 2), ""])
            w.writerow(["Project SD", "", "", "", round(tot["project_sd"], 2), ""])
            w.writerow(["Budget (84% conf)", "", "", "", round(tot["budget_84"], 2), ""])
            w.writerow(["Budget (97.5% conf)", "", "", "", round(tot["budget_975"], 2), ""])
        messagebox.showinfo("Exported", f"Saved to {path}")

    def save_json(self):
        path = filedialog.asksaveasfilename(defaultextension=".json",
                                            filetypes=[("JSON", "*.json")])
        if path:
            with open(path, "w") as f:
                json.dump(self.tasks, f, indent=2)

    def load_json(self):
        path = filedialog.askopenfilename(filetypes=[("JSON", "*.json")])
        if path:
            with open(path) as f:
                self.tasks = json.load(f)
            self.refresh()

    def open_ai_dialog(self):
        dlg = tk.Toplevel(self.root)
        dlg.title("AI task breakdown")
        dlg.geometry("560x460")
        dlg.transient(self.root)

        ttk.Label(dlg,
                  text="Describe your project in plain language. The AI will "
                       "suggest tasks\nwith starting O/M/P values. The app's "
                       "own PERT formulas calculate\nthe estimates - the AI "
                       "does not do the estimation math itself.",
                  foreground="#444").pack(anchor="w", padx=12, pady=(12, 6))

        key_frame = ttk.Frame(dlg)
        key_frame.pack(fill="x", padx=12, pady=4)
        ttk.Label(key_frame, text="API key:").pack(side="left")
        key_entry = ttk.Entry(key_frame, show="*", width=50)
        key_entry.pack(side="left", padx=6, fill="x", expand=True)
        env_key = os.environ.get("GEMINI_API_KEY", "")
        if env_key:
            key_entry.insert(0, env_key)
            ttk.Label(key_frame, text="(from env)",
                      foreground="#888").pack(side="left")

        ttk.Label(dlg, text="Project description:").pack(
            anchor="w", padx=12, pady=(10, 2))
        desc = scrolledtext.ScrolledText(dlg, height=10, wrap="word")
        desc.pack(fill="both", expand=True, padx=12)
        desc.insert("1.0",
                    "A small e-commerce website for a local bakery with online "
                    "ordering, Stripe payments, an admin dashboard, and email "
                    "notifications. Built by a 2-person team over ~6 weeks.")

        mode_var = tk.StringVar(value="replace")
        mode_frame = ttk.Frame(dlg)
        mode_frame.pack(fill="x", padx=12, pady=6)
        ttk.Radiobutton(mode_frame, text="Replace current tasks",
                        variable=mode_var, value="replace").pack(side="left")
        ttk.Radiobutton(mode_frame, text="Append to current tasks",
                        variable=mode_var, value="append").pack(side="left", padx=12)

        status = ttk.Label(dlg, text="", foreground="#666")
        status.pack(anchor="w", padx=12)

        btn_frame = ttk.Frame(dlg)
        btn_frame.pack(fill="x", padx=12, pady=10)
        generate_btn = ttk.Button(btn_frame, text="Generate")
        generate_btn.pack(side="right")
        ttk.Button(btn_frame, text="Cancel",
                   command=dlg.destroy).pack(side="right", padx=6)

        def do_generate():
            api_key = key_entry.get().strip()
            description = desc.get("1.0", "end").strip()
            if not api_key:
                messagebox.showerror("Missing key",
                                     "Please paste a Gemini API key.")
                return
            if not description:
                messagebox.showerror("Missing description",
                                     "Please describe the project.")
                return
            generate_btn.config(state="disabled")
            status.config(text="Calling Gemini API... this can take a few seconds.")

            def worker():
                try:
                    new_tasks = call_gemini_for_tasks(api_key, description)
                    self.root.after(0, lambda: on_success(new_tasks))
                except Exception as e:
                    msg = str(e)
                    self.root.after(0, lambda: on_error(msg))

            def on_success(new_tasks):
                if mode_var.get() == "replace":
                    self.tasks = new_tasks
                else:
                    self.tasks.extend(new_tasks)
                self.refresh()
                dlg.destroy()
                messagebox.showinfo(
                    "Tasks generated",
                    f"Added {len(new_tasks)} tasks. Review and adjust the "
                    "O/M/P values - they are starting suggestions, not "
                    "final estimates.")

            def on_error(msg):
                generate_btn.config(state="normal")
                status.config(text="")
                messagebox.showerror("AI request failed", msg)

            threading.Thread(target=worker, daemon=True).start()

        generate_btn.config(command=do_generate)

    def refresh(self):
        for i in self.tree.get_children():
            self.tree.delete(i)
        for t in self.tasks:
            e = pert_estimate(t["o"], t["m"], t["p"])
            sd = pert_sd(t["o"], t["p"])
            self.tree.insert("", "end", values=(
                t["name"],
                f"GBP {t['o']:,.0f}",
                f"GBP {t['m']:,.0f}",
                f"GBP {t['p']:,.0f}",
                f"GBP {e:,.0f}",
                f"GBP {sd:,.0f}",
            ))
        tot = project_totals(self.tasks)
        self.lbl_pert.config(text=f"Expected cost (PERT):  GBP {tot['total_pert']:,.0f}")
        self.lbl_sd.config(text=f"Project SD:  GBP {tot['project_sd']:,.0f}")
        self.lbl_b84.config(text=f"Budget (1 SD, ~84% conf):  GBP {tot['budget_84']:,.0f}")
        self.lbl_b975.config(text=f"Budget (2 SD, ~97.5% conf):  GBP {tot['budget_975']:,.0f}")


def main():
    root = tk.Tk()
    CostEstimatorApp(root)
    root.mainloop()


if __name__ == "__main__":
    main()