import React, { useEffect, useState } from "react";
import {
  configureStore,
  createSlice,
  createAsyncThunk,
  createSelector
} from "@reduxjs/toolkit";
import { Provider, useDispatch, useSelector } from "react-redux";
import "./App.css";

// Sample students
const sampleStudents = [
  { id: "101", name: "A", department: "BCA", semester: "5", section: "A", email: "a@gmail.com" },
  { id: "102", name: "B", department: "BCA", semester: "5", section: "A", email: "b@gmail.com" },
  { id: "103", name: "C", department: "BCA", semester: "5", section: "B", email: "c@gmail.com" },
  { id: "104", name: "D", department: "BCA", semester: "5", section: "A", email: "d@gmail.com" },
  { id: "105", name: "E", department: "BCA", semester: "5", section: "B", email: "e@gmail.com" }
];

// Async Thunk
const fetchStudents = createAsyncThunk(
  "students/fetchStudents",
  async () => {
    return sampleStudents;
  }
);

// Student Slice
const studentSlice = createSlice({
  name: "students",
  initialState: {
    list: JSON.parse(localStorage.getItem("students")) || [],
    loading: false,
    error: null
  },
  reducers: {
    addStudent: (state, action) => {
      if (!state.list.some(s => s.id === action.payload.id)) {
        state.list.push(action.payload);
      }
    },
    editStudent: (state, action) => {
      const index = state.list.findIndex(
        s => s.id === action.payload.id
      );
      if (index !== -1) {
        state.list[index] = action.payload;
      }
    },
    deleteStudent: (state, action) => {
      state.list = state.list.filter(
        s => s.id !== action.payload
      );
    }
  },
  extraReducers: builder => {
    builder
      .addCase(fetchStudents.pending, state => {
        state.loading = true;
      })
      .addCase(fetchStudents.fulfilled, (state, action) => {
        state.loading = false;
        if (state.list.length === 0) {
          state.list = action.payload;
        }
      })
      .addCase(fetchStudents.rejected, state => {
        state.loading = false;
        state.error = "Unable to load students";
      });
  }
});

// Attendance Slice
const attendanceSlice = createSlice({
  name: "attendance",
  initialState: JSON.parse(localStorage.getItem("attendance")) || [],
  reducers: {
    markAttendance: (state, action) => {
      const record = action.payload;

      const existing = state.findIndex(a =>
        a.studentId === record.studentId &&
        a.subject === record.subject &&
        a.date === record.date
      );

      if (existing !== -1) {
        state[existing].status = record.status;
      } else {
        state.push(record);
      }
    }
  }
});

// Filter Slice
const filterSlice = createSlice({
  name: "filters",
  initialState: {
    search: "",
    department: "All",
    semester: "All",
    section: "All",
    threshold: 45
  },
  reducers: {
    setSearch: (state, action) => {
      state.search = action.payload;
    },
    setDepartment: (state, action) => {
      state.department = action.payload;
    },
    setSemester: (state, action) => {
      state.semester = action.payload;
    },
    setSection: (state, action) => {
      state.section = action.payload;
    },
    setThreshold: (state, action) => {
      state.threshold = Number(action.payload);
    }
  }
});

// Custom Middleware
const logger = store => next => action => {
  console.log("Action:", action.type);
  return next(action);
};

// Redux Store
const store = configureStore({
  reducer: {
    students: studentSlice.reducer,
    attendance: attendanceSlice.reducer,
    filters: filterSlice.reducer
  },
  middleware: getDefaultMiddleware =>
    getDefaultMiddleware().concat(logger)
});

// Actions
const {
  addStudent,
  editStudent,
  deleteStudent
} = studentSlice.actions;

const { markAttendance } = attendanceSlice.actions;

const {
  setSearch,
  setDepartment,
  setSemester,
  setSection,
  setThreshold
} = filterSlice.actions;

// Memoized Selector
const selectStudents = state => state.students.list;
const selectFilters = state => state.filters;

const selectFilteredStudents = createSelector(
  [selectStudents, selectFilters],
  (students, filters) => students.filter(s =>
    (s.name.toLowerCase().includes(filters.search.toLowerCase()) ||
     s.id.includes(filters.search)) &&
    (filters.department === "All" ||
     s.department === filters.department) &&
    (filters.semester === "All" ||
     s.semester === filters.semester) &&
    (filters.section === "All" ||
     s.section === filters.section)
  )
);

// Main Application
function AttendanceApp() {
  const dispatch = useDispatch();

  const students = useSelector(selectFilteredStudents);
  const allStudents = useSelector(selectStudents);
  const attendance = useSelector(state => state.attendance);
  const filters = useSelector(state => state.filters);
  const loading = useSelector(state => state.students.loading);
  const error = useSelector(state => state.students.error);

  const [form, setForm] = useState({
    id: "",
    name: "",
    department: "BCA",
    semester: "5",
    section: "A",
    email: ""
  });

  const [editMode, setEditMode] = useState(false);

  const [date, setDate] = useState(
    new Date().toISOString().slice(0, 10)
  );

  const [subject, setSubject] = useState("Python");

  // Load Students
  useEffect(() => {
    dispatch(fetchStudents());
  }, [dispatch]);

  // Save Data
  useEffect(() => {
    localStorage.setItem("students", JSON.stringify(allStudents));
  }, [allStudents]);

  useEffect(() => {
    localStorage.setItem("attendance", JSON.stringify(attendance));
  }, [attendance]);

  // Student Form
  const handleSubmit = e => {
    e.preventDefault();

    if (!form.id || !form.name || !form.email) {
      alert("Please fill all required fields");
      return;
    }

    if (editMode) {
      dispatch(editStudent(form));
      setEditMode(false);
    } else {
      if (allStudents.some(s => s.id === form.id)) {
        alert("Student ID already exists!");
        return;
      }
      dispatch(addStudent(form));
    }

    setForm({
      id: "",
      name: "",
      department: "BCA",
      semester: "5",
      section: "A",
      email: ""
    });
  };

  // Edit Student
  const handleEdit = student => {
    setForm({ ...student });
    setEditMode(true);
  };

  // Attendance Summary
  const getCount = status =>
    attendance.filter(a =>
      a.date === date &&
      a.subject === subject &&
      a.status === status
    ).length;

  const present = getCount("P");
  const absent = getCount("A");
  const internship = getCount("PL");
  const engagement = getCount("E");

  // Individual Percentage
  const getPercentage = studentId => {
    const records = attendance.filter(
      a => a.studentId === studentId
    );

    if (records.length === 0) return 0;

    const attended = records.filter(
      a => ["P", "PL", "E"].includes(a.status)
    ).length;

    return ((attended / records.length) * 100).toFixed(1);
  };

  // CSV Export
  const exportCSV = () => {
    const rows = [
      ["Student ID", "Name", "Subject", "Date", "Status"],
      ...attendance.map(a => [
        a.studentId,
        a.name,
        a.subject,
        a.date,
        a.status
      ])
    ];

    const csv = rows.map(row =>
      row.map(value =>
        `"${String(value).replace(/"/g, '""')}"`
      ).join(",")
    ).join("\n");

    const blob = new Blob([csv], {
      type: "text/csv"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "attendance-report.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="app">

      <header>
        <h1>Student Attendance System</h1>
        <p>Manage Students & Attendance</p>
      </header>

      {/* Add Student */}
      <section className="box">
        <h2>{editMode ? "Edit Student" : "Add Student"}</h2>

        <form onSubmit={handleSubmit} className="student-form">
          <input
            placeholder="Student ID"
            value={form.id}
            disabled={editMode}
            onChange={e =>
              setForm({ ...form, id: e.target.value })
            }
          />

          <input
            placeholder="Student Name"
            value={form.name}
            onChange={e =>
              setForm({ ...form, name: e.target.value })
            }
          />

          <select
            value={form.department}
            onChange={e =>
              setForm({ ...form, department: e.target.value })
            }
          >
            <option>BCA</option>
            <option>BBA</option>
            <option>B.Tech</option>
          </select>

          <select
            value={form.semester}
            onChange={e =>
              setForm({ ...form, semester: e.target.value })
            }
          >
            <option value="1">Semester 1</option>
            <option value="3">Semester 3</option>
            <option value="5">Semester 5</option>
            <option value="6">Semester 6</option>
          </select>

          <select
            value={form.section}
            onChange={e =>
              setForm({ ...form, section: e.target.value })
            }
          >
            <option>A</option>
            <option>B</option>
            <option>C</option>
          </select>

          <input
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={e =>
              setForm({ ...form, email: e.target.value })
            }
          />

          <button type="submit">
            {editMode ? "Update Student" : "Add Student"}
          </button>

          {editMode && (
            <button type="button" onClick={() => {
              setEditMode(false);
              setForm({
                id: "",
                name: "",
                department: "BCA",
                semester: "5",
                section: "A",
                email: ""
              });
            }}>
              Cancel
            </button>
          )}
        </form>
      </section>

      {/* Search and Filter */}
      <section className="box">
        <h2>Student Records</h2>

        <div className="filters">
          <input
            placeholder="Search by ID or Name"
            value={filters.search}
            onChange={e => dispatch(setSearch(e.target.value))}
          />

          <select
            value={filters.department}
            onChange={e => dispatch(setDepartment(e.target.value))}
          >
            <option>All</option>
            <option>BCA</option>
            <option>BBA</option>
            <option>B.Tech</option>
          </select>

          <select
            value={filters.semester}
            onChange={e => dispatch(setSemester(e.target.value))}
          >
            <option>All</option>
            <option value="1">1</option>
            <option value="3">3</option>
            <option value="5">5</option>
            <option value="6">6</option>
          </select>

          <select
            value={filters.section}
            onChange={e => dispatch(setSection(e.target.value))}
          >
            <option>All</option>
            <option>A</option>
            <option>B</option>
            <option>C</option>
          </select>
        </div>

        {loading && <p>Loading students...</p>}
        {error && <p className="error">{error}</p>}

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Department</th>
                <th>Semester</th>
                <th>Section</th>
                <th>Email</th>
                <th>Attendance %</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {students.map(s => (
                <tr key={s.id}>
                  <td>{s.id}</td>
                  <td>{s.name}</td>
                  <td>{s.department}</td>
                  <td>{s.semester}</td>
                  <td>{s.section}</td>
                  <td>{s.email}</td>
                  <td>{getPercentage(s.id)}%</td>
                  <td>
                    <button onClick={() => handleEdit(s)}>
                      Edit
                    </button>

                    <button
                      className="delete"
                      onClick={() => {
                        if (window.confirm("Delete student?")) {
                          dispatch(deleteStudent(s.id));
                        }
                      }}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}

              {students.length === 0 && (
                <tr>
                  <td colSpan="8">No students found</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Mark Attendance */}
      <section className="box">
        <h2>Mark Attendance</h2>

        <div className="filters">
          <label>
            Date:
            <input
              type="date"
              value={date}
              onChange={e => setDate(e.target.value)}
            />
          </label>

          <label>
            Subject:
            <select
              value={subject}
              onChange={e => setSubject(e.target.value)}
            >
              <option>Python</option>
              <option>DBMS</option>
              <option>AI & ML</option>
              <option>Mathematics</option>
            </select>
          </label>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Attendance Status</th>
              </tr>
            </thead>

            <tbody>
              {allStudents.map(s => {
                const current = attendance.find(a =>
                  a.studentId === s.id &&
                  a.subject === subject &&
                  a.date === date
                );

                return (
                  <tr key={s.id}>
                    <td>{s.id}</td>
                    <td>{s.name}</td>
                    <td>
                      <select
                        value={current?.status || ""}
                        onChange={e => {
                          if (!e.target.value) return;

                          dispatch(markAttendance({
                            studentId: s.id,
                            name: s.name,
                            subject,
                            date,
                            status: e.target.value
                          }));
                        }}
                      >
                        <option value="">Select</option>
                        <option value="P">Present (P)</option>
                        <option value="A">Absent (A)</option>
                        <option value="PL">Internship (PL)</option>
                        <option value="E">Official Engagement (E)</option>
                      </select>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Attendance Summary */}
      <section className="box">
        <h2>Attendance Summary</h2>

        <div className="summary">
          <div className="card">
            <h3>Total Students</h3>
            <h2>{allStudents.length}</h2>
          </div>

          <div className="card">
            <h3>Present</h3>
            <h2>{present}</h2>
          </div>

          <div className="card">
            <h3>Absent</h3>
            <h2>{absent}</h2>
          </div>

          <div className="card">
            <h3>Internship</h3>
            <h2>{internship}</h2>
          </div>

          <div className="card">
            <h3>Engagement</h3>
            <h2>{engagement}</h2>
          </div>
        </div>

        <h3>Low Attendance Students</h3>

        <label>
          Threshold (%):
          <input
            type="number"
            min="0"
            max="100"
            value={filters.threshold}
            onChange={e => dispatch(setThreshold(e.target.value))}
          />
        </label>

        {allStudents.filter(
          s => Number(getPercentage(s.id)) < filters.threshold
        ).map(s => (
          <p className="warning" key={s.id}>
            {s.name} ({s.id}) - {getPercentage(s.id)}%
          </p>
        ))}
      </section>

      {/* Reports */}
      <section className="box">
        <h2>Attendance Reports</h2>

        <p>Total Attendance Records: {attendance.length}</p>

        <button onClick={exportCSV}>
          Export Report to CSV
        </button>
      </section>

      <footer>
        <p>Student Attendance Management System</p>
      </footer>

    </div>
  );
}

// App Component
export default function App() {
  return (
    <Provider store={store}>
      <AttendanceApp />
    </Provider>
  );
}