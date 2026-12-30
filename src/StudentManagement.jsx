import { useState } from "react";

const DEPTS = {
  "Computer Engineering": ["B.Tech", "M.Tech", "Diploma"],
  "Information Technology": ["B.Tech", "M.Tech"],
  "Mechanical Engineering": ["B.Tech", "Diploma"],
  "Civil Engineering": ["B.Tech", "Diploma"],
  "Management": ["BBA", "MBA"],
};
const PROGRAMS = [...new Set(Object.values(DEPTS).flat())];

const FIELDS = [
  ["name", "Full name"], ["roll", "Roll number"], ["prn", "PRN number"],
  ["email", "Email", "email"], ["phone", "Mobile number", "tel"], ["dob", "Date of birth", "date"],
  ["gender", "Gender", ["Female", "Male", "Other"]], ["department", "Department", Object.keys(DEPTS)],
  ["program", "Program", "program"], ["year", "Year of study", ["1", "2", "3", "4"]],
  ["admitted", "Admission date", "date"], ["status", "Status", ["Active", "Inactive"]],
  ["guardian", "Guardian name"], ["guardianPhone", "Guardian mobile", "tel"], ["address", "Address", "area"],
];

const EMPTY = Object.fromEntries(FIELDS.map(([k]) => [k, ""]));
EMPTY.status = "Active";

const SEED = [
  ["Aarav Sharma", "Male", "Computer Engineering", "B.Tech", "3", "Active"],
  ["Priya Patil", "Female", "Information Technology", "B.Tech", "2", "Active"],
  ["Rohan Deshmukh", "Male", "Mechanical Engineering", "Diploma", "1", "Inactive"],
  ["Sneha Kulkarni", "Female", "Management", "MBA", "2", "Active"],
  ["Imran Shaikh", "Male", "Civil Engineering", "B.Tech", "4", "Active"],
  ["Neha Joshi", "Female", "Computer Engineering", "M.Tech", "1", "Inactive"],
].map(([name, gender, department, program, year, status], i) => ({
  id: i + 1, name, gender, department, program, year, status,
  roll: "R" + (101 + i), prn: String(2024010001 + i),
  email: name.split(" ")[0].toLowerCase() + "@example.com",
  phone: "900000000" + i, dob: "2004-0" + (i + 1) + "-15", admitted: "2024-08-01",
  guardian: "Guardian of " + name.split(" ")[0], guardianPhone: "800000000" + i, address: "Pune, Maharashtra",
}));

function validate(f, others) {
  const e = {};
  FIELDS.forEach(([k, label]) => { if (!String(f[k]).trim()) e[k] = label + " is required."; });
  const check = (k, ok, msg) => { if (!e[k] && !ok) e[k] = msg; };
  const today = new Date().toISOString().slice(0, 10);
  check("name", /^[A-Za-z][A-Za-z .'-]+$/.test(f.name.trim()), "Use letters only, at least 2.");
  check("email", /^\S+@\S+\.\S+$/.test(f.email), "Enter a valid email address.");
  check("phone", /^[6-9]\d{9}$/.test(f.phone), "Enter a 10-digit mobile number.");
  check("guardianPhone", /^[6-9]\d{9}$/.test(f.guardianPhone), "Enter a 10-digit mobile number.");
  check("prn", /^\d{8,16}$/.test(f.prn), "PRN must be 8 to 16 digits.");
  check("dob", f.dob < today, "Date of birth must be in the past.");
  check("admitted", f.admitted > f.dob, "Admission date must be after date of birth.");
  ["roll", "prn", "email"].forEach((k) =>
    check(k, !others.some((s) => s[k].toLowerCase() === f[k].trim().toLowerCase()), "Another student already uses this."));
  return e;
}

const input = "w-full rounded-md border border-blue-200 bg-white px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500";
const primary = "rounded-md bg-blue-700 px-4 py-2 font-medium text-white hover:bg-blue-800";
const ghost = "rounded-md border border-blue-300 bg-white px-4 py-2 font-medium text-blue-800 hover:bg-blue-50";

const Badge = ({ s }) => (
  <span className={"rounded-full px-2 py-1 text-xs font-medium " + (s === "Active" ? "bg-blue-100 text-blue-800" : "bg-slate-200 text-slate-700")}>{s}</span>
);
const Select = ({ value, onChange, options, all, label }) => (
  <select aria-label={label} className={input} value={value} onChange={(e) => onChange(e.target.value)}>
    <option value="">{all}</option>
    {options.map((o) => <option key={o}>{o}</option>)}
  </select>
);

function StudentForm({ initial, others, onSave, onCancel }) {
  const [f, setF] = useState(initial);
  const [errors, setErrors] = useState({});
  const set = (k, v) => setF({ ...f, [k]: v, ...(k === "department" ? { program: "" } : {}) });
  const save = () => {
    const e = validate(f, others);
    setErrors(e);
    if (!Object.keys(e).length) onSave({ ...f, name: f.name.trim(), roll: f.roll.trim() });
  };
  return (
    <div className="rounded-lg border border-blue-100 bg-white p-4 md:p-6">
      <div className="grid gap-4 md:grid-cols-2">
        {FIELDS.map(([k, label, type]) => (
          <label key={k} className={"block text-sm font-medium text-blue-900 " + (type === "area" ? "md:col-span-2" : "")}>
            <span className="mb-1 block">{label}</span>
            {Array.isArray(type) || type === "program" ? (
              <Select label={label} value={f[k]} onChange={(v) => set(k, v)} all={"Select " + label.toLowerCase()}
                options={type === "program" ? DEPTS[f.department] || [] : type} />
            ) : type === "area" ? (
              <textarea className={input} rows="2" value={f[k]} onChange={(e) => set(k, e.target.value)} />
            ) : (
              <input className={input} type={type || "text"} value={f[k]} onChange={(e) => set(k, e.target.value)} />
            )}
            {errors[k] && <span className="mt-1 block text-red-600">{errors[k]}</span>}
          </label>
        ))}
      </div>
      {Object.keys(errors).length > 0 && <p className="mt-4 text-red-600">Fix the highlighted fields to save.</p>}
      <div className="mt-6 flex gap-3">
        <button className={primary} onClick={save}>Save student</button>
        <button className={ghost} onClick={onCancel}>Cancel</button>
      </div>
    </div>
  );
}

function Table({ rows, open, edit, remove }) {
  if (!rows.length) return <p className="rounded-lg border border-blue-100 bg-white p-6 text-slate-600">No students match. Try a different search or filter.</p>;
  return (
    <div className="overflow-x-auto rounded-lg border border-blue-100 bg-white">
      <table className="w-full whitespace-nowrap text-left text-sm">
        <thead className="bg-blue-800 text-white">
          <tr>{["Roll no.", "Name", "PRN", "Department", "Program", "Status", "Actions"].map((h) => <th key={h} className="px-3 py-3">{h}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((s) => (
            <tr key={s.id} className="border-t border-blue-100 hover:bg-blue-50">
              <td className="px-3 py-2">{s.roll}</td>
              <td className="px-3 py-2 font-medium">{s.name}</td>
              <td className="px-3 py-2">{s.prn}</td>
              <td className="px-3 py-2">{s.department}</td>
              <td className="px-3 py-2">{s.program}</td>
              <td className="px-3 py-2"><Badge s={s.status} /></td>
              <td className="space-x-3 px-3 py-2">
                <button className="text-blue-700 underline" onClick={() => open(s.id)}>View</button>
                <button className="text-blue-700 underline" onClick={() => edit(s.id)}>Edit</button>
                <button className="text-red-600 underline" onClick={() => remove(s)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function StudentManagement() {
  const [students, setStudents] = useState(SEED);
  const [page, setPage] = useState("Dashboard");
  const [id, setId] = useState(null);
  const [doomed, setDoomed] = useState(null);
  const [notice, setNotice] = useState("");
  const [filter, setFilter] = useState({ department: "", program: "", status: "" });
  const [query, setQuery] = useState("");
  const [by, setBy] = useState("name");

  const current = students.find((s) => s.id === id);
  const go = (p, sid = null) => { setPage(p); setId(sid); setNotice(""); };
  const actions = { open: (i) => go("Profile", i), edit: (i) => go("Update", i), remove: setDoomed };

  const save = (data) => {
    const sid = data.id || Date.now();
    setStudents(data.id ? students.map((s) => (s.id === sid ? data : s)) : [...students, { ...data, id: sid }]);
    go("Profile", sid);
    setNotice(data.id ? "Changes saved." : "Student added.");
  };
  const confirmDelete = () => {
    setStudents(students.filter((s) => s.id !== doomed.id));
    if (page === "Profile") go("Student list");
    setNotice(doomed.name + " was deleted.");
    setDoomed(null);
  };

  const active = students.filter((s) => s.status === "Active").length;
  const filtered = students.filter((s) => Object.entries(filter).every(([k, v]) => !v || s[k] === v));
  const found = students.filter((s) => s[by].toLowerCase().includes(query.trim().toLowerCase()));
  const title = { Profile: "Student profile", Update: "Update student", Register: "Student registration", Search: "Student search" }[page] || page;

  return (
    <div className="min-h-screen bg-blue-50 text-slate-800">
      <header className="bg-blue-900 text-white">
        <div className="mx-auto max-w-6xl px-4 pt-4">
          <p className="text-lg font-bold">Student Management</p>
          <nav className="mt-3 flex gap-1 overflow-x-auto">
            {["Dashboard", "Register", "Student list", "Search"].map((p) => (
              <button key={p} onClick={() => go(p)}
                className={"whitespace-nowrap rounded-t-md px-4 py-2 " + (page === p ? "bg-blue-50 font-semibold text-blue-900" : "text-blue-100 hover:bg-blue-800")}>{p}</button>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-4 p-4">
        <h1 className="text-2xl font-bold text-blue-900">{title}</h1>
        {notice && <p role="status" className="rounded-md border border-blue-300 bg-white px-4 py-2 text-blue-800">{notice}</p>}

        {page === "Dashboard" && (
          <>
            <div className="grid gap-4 sm:grid-cols-3">
              {[["Total students", students.length, ""], ["Active students", active, "Active"], ["Inactive students", students.length - active, "Inactive"]].map(([label, n, status]) => (
                <button key={label} onClick={() => { setFilter({ department: "", program: "", status }); go("Student list"); }}
                  className="rounded-lg border-t-4 border-blue-700 bg-white p-5 text-left hover:bg-blue-100">
                  <span className="block text-4xl font-bold text-blue-800">{n}</span>{label}
                </button>
              ))}
            </div>
            <section className="rounded-lg bg-white p-5">
              <h2 className="mb-3 font-semibold text-blue-900">Students by department</h2>
              {Object.keys(DEPTS).map((d) => {
                const n = students.filter((s) => s.department === d).length;
                return (
                  <div key={d} className="mb-3">
                    <div className="flex justify-between text-sm"><span>{d}</span><span>{n}</span></div>
                    <div className="h-2 rounded bg-blue-100">
                      <div className="h-2 rounded bg-blue-600" style={{ width: (students.length ? (n / students.length) * 100 : 0) + "%" }} />
                    </div>
                  </div>
                );
              })}
            </section>
          </>
        )}

        {page === "Register" && <StudentForm key="new" initial={EMPTY} others={students} onSave={save} onCancel={() => go("Dashboard")} />}
        {page === "Update" && current && (
          <StudentForm key={id} initial={current} others={students.filter((s) => s.id !== id)} onSave={save} onCancel={() => go("Profile", id)} />
        )}

        {page === "Student list" && (
          <>
            <div className="grid gap-3 sm:grid-cols-4">
              {[["department", "All departments", Object.keys(DEPTS)], ["program", "All programs", PROGRAMS], ["status", "All statuses", ["Active", "Inactive"]]].map(([k, all, opts]) => (
                <Select key={k} label={k} all={all} options={opts} value={filter[k]} onChange={(v) => setFilter({ ...filter, [k]: v })} />
              ))}
              <button className={ghost} onClick={() => setFilter({ department: "", program: "", status: "" })}>Clear filters</button>
            </div>
            <Table rows={filtered} {...actions} />
          </>
        )}

        {page === "Search" && (
          <>
            <div className="flex flex-col gap-3 sm:flex-row">
              <select aria-label="Search by" className={input + " sm:w-48"} value={by} onChange={(e) => setBy(e.target.value)}>
                <option value="name">Name</option>
                <option value="roll">Roll number</option>
                <option value="prn">PRN number</option>
              </select>
              <input aria-label="Search text" className={input} placeholder="Type to search" value={query} onChange={(e) => setQuery(e.target.value)} />
            </div>
            {query.trim() ? <Table rows={found} {...actions} /> : <p className="text-slate-600">Enter a name, roll number or PRN to find a student.</p>}
          </>
        )}

        {page === "Profile" && current && (
          <div className="rounded-lg bg-white p-5">
            <div className="flex flex-wrap items-center gap-3 border-b border-blue-100 pb-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-blue-700 text-xl font-bold text-white">
                {current.name.split(" ").map((w) => w[0]).join("").slice(0, 2)}
              </div>
              <h2 className="text-xl font-bold text-blue-900">{current.name}</h2>
              <Badge s={current.status} />
            </div>
            <dl className="grid gap-4 py-4 sm:grid-cols-2 md:grid-cols-3">
              {FIELDS.map(([k, label]) => (
                <div key={k}><dt className="text-sm text-blue-700">{label}</dt><dd className="break-words font-medium">{current[k]}</dd></div>
              ))}
            </dl>
            <div className="flex flex-wrap gap-3">
              <button className={primary} onClick={() => go("Update", id)}>Edit details</button>
              <button className={ghost} onClick={() => go("Student list")}>Back to list</button>
              <button className="px-4 py-2 text-red-600 underline" onClick={() => setDoomed(current)}>Delete student</button>
            </div>
          </div>
        )}
      </main>

      {doomed && (
        <div className="fixed inset-0 z-10 flex items-center justify-center bg-blue-900 bg-opacity-50 p-4">
          <div role="alertdialog" aria-modal="true" aria-label="Confirm deletion" className="w-full max-w-sm rounded-lg bg-white p-5">
            <h2 className="text-lg font-bold text-blue-900">Delete {doomed.name}?</h2>
            <p className="my-3 text-slate-600">This removes the record for roll number {doomed.roll}. You can’t undo it.</p>
            <div className="flex justify-end gap-3">
              <button autoFocus className={ghost} onClick={() => setDoomed(null)}>Cancel</button>
              <button className="rounded-md bg-red-600 px-4 py-2 font-medium text-white" onClick={confirmDelete}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
