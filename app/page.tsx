"use client";

import React, { useState, useEffect, useRef } from "react";
import { 
  GripVertical, 
  Trash2, 
  UserPlus, 
  Printer, 
  RotateCcw, 
  Layers, 
  MinusCircle, 
  PlusCircle,
  Building2,
  HardDrive,
  Server,
  Undo2,
  Redo2,
  Check,
  Loader2,
  Lock,
  Type,
  Rows3,
  Eye,
  EyeOff
} from "lucide-react";

interface StaffItem {
  id: string;
  name: string;
  role: string;
  hasBlackBarAbove?: boolean;
}

interface AppSnapshot {
  staff: StaffItem[];
  frontPageCapacity: number;
  nameFontSize: number;
  rowHeight: number;
  reportDay: string;
  reportDate: string;
  sealPosition?: { x: number; y: number };
  sealSize?: number;
}

const DEFAULT_STAFF: StaffItem[] = [
  { id: "1", name: "Md AKBAR", role: "Electrician" },
  { id: "2", name: "MANOJ NAYAK", role: "Sweeper" },
  { id: "3", name: "ROHIT NAYAK", role: "Sweeper" },
  { id: "4", name: "RAMESH", role: "Sweeper" },
  { id: "5", name: "PRAFULLA BERA", role: "Cleaner" },
  { id: "6", name: "DEBASIS", role: "Cleaner" },
  { id: "7", name: "SUMIT", role: "Cleaner" },
  { id: "8", name: "SAWAN NAG", role: "Cleaner" },
  { id: "9", name: "NITYANANDA MAHATA", role: "Cleaner" },
  { id: "10", name: "BHUTEN MAHATA", role: "Cleaner" },
  { id: "11", name: "SANDIP MAHATA", role: "Cleaner" },
  { id: "12", name: "DASARATHI ROY", role: "Mali" },
  { id: "13", name: "SK ARMAN", role: "Mali" },
  { id: "14", name: "T. VENKAT RAO", role: "Helper" },
  { id: "15", name: "SK NASIR", role: "Helper" },
  { id: "16", name: "MAGHU SAREN", role: "Helper" },
  { id: "17", name: "RAMCHANDRA", role: "Helper" },
  { id: "18", name: "BIJOY", role: "Helper" },
  { id: "19", name: "CHANCHAL", role: "Helper" },
  { id: "20", name: "KARISMA BIBI", role: "Helper" },
  { id: "21", name: "SONI PATRA", role: "Cleaner" },
  { id: "22", name: "SARATHI SHEET", role: "Cleaner" },
  { id: "23", name: "SIMA RANA", role: "Helper" },
  { id: "24", name: "PUJA KARMAKAR", role: "Helper" },
  { id: "25", name: "CHAMPA RANA", role: "Helper" },
  { id: "26", name: "PORI KARMAKAR", role: "Helper" },
  { id: "27", name: "KAJAL RANA", role: "Helper" },
  { id: "28", name: "DIPALI", role: "Helper" },
  { id: "29", name: "BIPLAB DUTTA", role: "Supervisor" },
  { id: "30", name: "SOUKAT", role: "Driver" },
  { id: "31", name: "SRIMANTA MAHAPATRA", role: "Cook" },
  { id: "32", name: "RAJU PATRA", role: "" },
  { id: "33", name: "PURNA MAHATA", role: "" },
  { id: "34", name: "MOHAN PATRA", role: "Driver", hasBlackBarAbove: true },
  { id: "35", name: "KHOKAN BERA", role: "Driver" },
  { id: "36", name: "CHANDAN DANDAPATH", role: "Driver" },
  { id: "37", name: "SWAPAN MAHAPATRA", role: "Driver" },
  { id: "38", name: "MAHIUDDIN", role: "Driver" },
  { id: "39", name: "KUDRAT ALI", role: "Driver" },
  { id: "40", name: "SK WASIM", role: "Driver" },
  { id: "41", name: "SUNIL MAITY", role: "Driver" },
  { id: "42", name: "SAMIR", role: "Driver" },
  { id: "43", name: "BISWAJIT MAHAPATRA", role: "Driver" },
  { id: "44", name: "SK SONABUL", role: "Driver" },
  { id: "45", name: "PREMASIS DAS", role: "Driver" },
  { id: "46", name: "SHYAMAL MAHATA", role: "Driver" },
  { id: "47", name: "K. RAMADASU", role: "Driver" },
  { id: "48", name: "SOUMEN ROY", role: "Driver" },
  { id: "49", name: "VIVEK", role: "Driver" },
  { id: "50", name: "PREM SINGH", role: "Driver" },
  { id: "51", name: "OMAR", role: "Driver" }
];

const LOCAL_STORAGE_CACHE_KEY = "kva_movement_report_local_cache";
const DEFAULT_FONT_SIZE = 10.5;
const DEFAULT_ROW_HEIGHT = 28.0;

export default function MovementReportApp() {
  const [staff, setStaff] = useState<StaffItem[]>(DEFAULT_STAFF);
  const [frontPageCapacity, setFrontPageCapacity] = useState<number>(30);
  
  const [nameFontSize, setNameFontSize] = useState<number>(DEFAULT_FONT_SIZE);
  const [fontSizeInput, setFontSizeInput] = useState<string>(DEFAULT_FONT_SIZE.toFixed(1));

  const [rowHeight, setRowHeight] = useState<number>(DEFAULT_ROW_HEIGHT);
  const [rowHeightInput, setRowHeightInput] = useState<string>(DEFAULT_ROW_HEIGHT.toFixed(1));

  const [reportDay, setReportDay] = useState("");
  const [reportDate, setReportDate] = useState("");
  const [newName, setNewName] = useState("");
  const [newRole, setNewRole] = useState("");
  const [newSlNo, setNewSlNo] = useState("");
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);

  // Movable/resizable academy stamp on the printable first page.
  const [sealPosition, setSealPosition] = useState({ x: 82, y: 3 });
  const [sealSize, setSealSize] = useState(68);
  const [sealHidden, setSealHidden] = useState(false);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [showLogin, setShowLogin] = useState(false);
  const [loginUsername, setLoginUsername] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [sealAction, setSealAction] = useState<"move" | "resize" | null>(null);
  const sealPageRef = useRef<HTMLElement | null>(null);
  const sealPointerStart = useRef({ x: 0, y: 0, left: 0, top: 0, size: 68 });

  const startSealAction = (action: "move" | "resize", e: React.PointerEvent) => {
    e.preventDefault();
    e.stopPropagation();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    sealPointerStart.current = {
      x: e.clientX,
      y: e.clientY,
      left: sealPosition.x,
      top: sealPosition.y,
      size: sealSize
    };
    setSealAction(action);
  };

  const updateSealAction = (e: React.PointerEvent) => {
    if (!sealAction || !sealPageRef.current) return;
    const bounds = sealPageRef.current.getBoundingClientRect();
    const dx = e.clientX - sealPointerStart.current.x;
    const dy = e.clientY - sealPointerStart.current.y;
    if (sealAction === "move") {
      // Allow the stamp to travel beyond the page edges (up to half a page).
      setSealPosition({
        x: Math.max(-50, Math.min(150, sealPointerStart.current.left + (dx / bounds.width) * 100)),
        y: Math.max(-50, Math.min(150, sealPointerStart.current.top + (dy / bounds.height) * 100))
      });
    } else {
      setSealSize(Math.max(28, Math.min(180, sealPointerStart.current.size + dx)));
    }
  };

  const stopSealAction = () => setSealAction(null);

  const [saveCacheSuccess, setSaveCacheSuccess] = useState(false);
  const [isSavingServer, setIsSavingServer] = useState(false);
  const [saveServerSuccess, setSaveServerSuccess] = useState(false);
  const [serverDbWarning, setServerDbWarning] = useState(false);


  const [history, setHistory] = useState<AppSnapshot[]>([
    {
      staff: DEFAULT_STAFF,
      frontPageCapacity: 30,
      nameFontSize: DEFAULT_FONT_SIZE,
      rowHeight: DEFAULT_ROW_HEIGHT,
      reportDay: "",
      reportDate: ""
    }
  ]);
  const [historyIndex, setHistoryIndex] = useState<number>(0);

  const commitSnapshot = (
    newStaff: StaffItem[],
    newCapacity = frontPageCapacity,
    newFontSize = nameFontSize,
    newRowHeight = rowHeight,
    newDay = reportDay,
    newDate = reportDate
  ) => {
    const nextSnapshot: AppSnapshot = {
      staff: newStaff,
      frontPageCapacity: newCapacity,
      nameFontSize: newFontSize,
      rowHeight: newRowHeight,
      reportDay: newDay,
      reportDate: newDate
    };
    const truncatedHistory = history.slice(0, historyIndex + 1);
    setHistory([...truncatedHistory, nextSnapshot]);
    setHistoryIndex(truncatedHistory.length);
  };

  useEffect(() => {
    async function initData() {
      try {
        const res = await fetch("/api/report", { cache: "no-store" });
        const json = await res.json();
        if (json.persistent === false) {
          setServerDbWarning(true);
        }
        if (json.success && json.data) {
          const remote: AppSnapshot = json.data;
          const loadedSnapshot: AppSnapshot = {
            staff: remote.staff || DEFAULT_STAFF,
            frontPageCapacity: remote.frontPageCapacity || 30,
            nameFontSize: remote.nameFontSize || DEFAULT_FONT_SIZE,
            rowHeight: remote.rowHeight || DEFAULT_ROW_HEIGHT,
            reportDay: remote.reportDay || "",
            reportDate: remote.reportDate || "",
            sealPosition: remote.sealPosition || { x: 82, y: 3 },
            sealSize: remote.sealSize || 68
          };
          setSealPosition(loadedSnapshot.sealPosition!);
          setSealSize(loadedSnapshot.sealSize!);
          setStaff(loadedSnapshot.staff);
          setFrontPageCapacity(loadedSnapshot.frontPageCapacity);
          setNameFontSize(loadedSnapshot.nameFontSize);
          setFontSizeInput(loadedSnapshot.nameFontSize.toFixed(1));
          setRowHeight(loadedSnapshot.rowHeight);
          setRowHeightInput(loadedSnapshot.rowHeight.toFixed(1));
          setReportDay(loadedSnapshot.reportDay);
          setReportDate(loadedSnapshot.reportDate);
          setHistory([loadedSnapshot]);
          setHistoryIndex(0);
          setIsInitialLoading(false);
          return;
        }
      } catch (err) {
        // Fallback to local cache
      }

      const cached = localStorage.getItem(LOCAL_STORAGE_CACHE_KEY);
      if (cached) {
        try {
          const parsed: AppSnapshot = JSON.parse(cached);
          if (parsed.staff && Array.isArray(parsed.staff)) {
            const loadedSnapshot: AppSnapshot = {
              staff: parsed.staff,
              frontPageCapacity: parsed.frontPageCapacity || 30,
              nameFontSize: parsed.nameFontSize || DEFAULT_FONT_SIZE,
              rowHeight: parsed.rowHeight || DEFAULT_ROW_HEIGHT,
              reportDay: parsed.reportDay || "",
              reportDate: parsed.reportDate || "",
              sealPosition: parsed.sealPosition || { x: 82, y: 3 },
              sealSize: parsed.sealSize || 68
            };
            setSealPosition(loadedSnapshot.sealPosition!);
            setSealSize(loadedSnapshot.sealSize!);
            setStaff(loadedSnapshot.staff);
            setFrontPageCapacity(loadedSnapshot.frontPageCapacity);
            setNameFontSize(loadedSnapshot.nameFontSize);
            setFontSizeInput(loadedSnapshot.nameFontSize.toFixed(1));
            setRowHeight(loadedSnapshot.rowHeight);
            setRowHeightInput(loadedSnapshot.rowHeight.toFixed(1));
            setReportDay(loadedSnapshot.reportDay);
            setReportDate(loadedSnapshot.reportDate);
            setHistory([loadedSnapshot]);
            setHistoryIndex(0);
          }
        } catch (e) {
          console.error("Local cache load failed:", e);
        }
      }
      setIsInitialLoading(false);
    }
    async function checkLoginAndLoad() {
      try {
        const authRes = await fetch("/api/auth", { cache: "no-store" });
        const auth = await authRes.json();
        if (auth.authenticated) {
          await initData();
        } else {
          setShowLogin(true);
          setIsInitialLoading(false);
        }
      } catch {
        setShowLogin(true);
        setIsInitialLoading(false);
      }
    }
    checkLoginAndLoad();
  }, []);

  const handleSaveToCache = () => {
    const stateToSave: AppSnapshot = {
      staff,
      frontPageCapacity,
      nameFontSize,
      rowHeight,
      reportDay,
      reportDate,
      sealPosition,
      sealSize
    };
    localStorage.setItem(LOCAL_STORAGE_CACHE_KEY, JSON.stringify(stateToSave));
    setSaveCacheSuccess(true);
    setTimeout(() => setSaveCacheSuccess(false), 2200);
  };

  const executeServerSave = async () => {
    setIsSavingServer(true);
    try {
      const stateToSave: AppSnapshot = {
        staff,
        frontPageCapacity,
        nameFontSize,
        rowHeight,
        reportDay,
        reportDate,
        sealPosition,
        sealSize
      };
      // Also update local cache as safety backup
      localStorage.setItem(LOCAL_STORAGE_CACHE_KEY, JSON.stringify(stateToSave));

      const res = await fetch("/api/report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(stateToSave)
      });
      const data = await res.json();
      if (data.success) {
        setServerDbWarning(data.persistent === false);
        setSaveServerSuccess(true);
        setTimeout(() => setSaveServerSuccess(false), 2500);
      }
    } catch (err) {
      console.error("Failed to save on server:", err);
    } finally {
      setIsSavingServer(false);
    }
  };

  const handleSaveToServerClick = () => {
    executeServerSave();
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoggingIn(true);
    setLoginError("");
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: loginUsername.trim(), password: loginPassword }),
      });
      const result = await res.json();
      if (!res.ok || !result.success) {
        setLoginError(result.error || "Login failed. Please try again.");
        return;
      }
      setShowLogin(false);
      setIsInitialLoading(true);
      window.location.reload();
    } catch {
      setLoginError("Unable to connect. Please check your internet and try again.");
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleUndo = () => {
    if (historyIndex > 0) {
      const targetIndex = historyIndex - 1;
      const snapshot = history[targetIndex];
      const nextFont = snapshot.nameFontSize ?? DEFAULT_FONT_SIZE;
      const nextHeight = snapshot.rowHeight ?? DEFAULT_ROW_HEIGHT;
      setStaff(snapshot.staff);
      setFrontPageCapacity(snapshot.frontPageCapacity);
      setNameFontSize(nextFont);
      setFontSizeInput(nextFont.toFixed(1));
      setRowHeight(nextHeight);
      setRowHeightInput(nextHeight.toFixed(1));
      setReportDay(snapshot.reportDay);
      setReportDate(snapshot.reportDate);
      setHistoryIndex(targetIndex);
    }
  };

  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
      const targetIndex = historyIndex + 1;
      const snapshot = history[targetIndex];
      const nextFont = snapshot.nameFontSize ?? DEFAULT_FONT_SIZE;
      const nextHeight = snapshot.rowHeight ?? DEFAULT_ROW_HEIGHT;
      setStaff(snapshot.staff);
      setFrontPageCapacity(snapshot.frontPageCapacity);
      setNameFontSize(nextFont);
      setFontSizeInput(nextFont.toFixed(1));
      setRowHeight(nextHeight);
      setRowHeightInput(nextHeight.toFixed(1));
      setReportDay(snapshot.reportDay);
      setReportDate(snapshot.reportDate);
      setHistoryIndex(targetIndex);
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
        if (e.shiftKey) {
          e.preventDefault();
          handleRedo();
        } else {
          e.preventDefault();
          handleUndo();
        }
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "y") {
        e.preventDefault();
        handleRedo();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        handleSaveToServerClick();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  const handleFontSizeStep = (delta: number) => {
    const nextSize = Math.min(24, Math.max(6, Math.round((nameFontSize + delta) * 10) / 10));
    setNameFontSize(nextSize);
    setFontSizeInput(nextSize.toFixed(1));
    commitSnapshot(staff, frontPageCapacity, nextSize, rowHeight);
  };

  const handleFontSizeTyping = (val: string) => {
    setFontSizeInput(val);
    const parsed = parseFloat(val);
    if (!isNaN(parsed) && parsed >= 6 && parsed <= 24) {
      setNameFontSize(Math.round(parsed * 10) / 10);
    }
  };

  const commitFontSizeTyping = () => {
    const parsed = parseFloat(fontSizeInput);
    const finalSize = isNaN(parsed)
      ? nameFontSize
      : Math.min(24, Math.max(6, Math.round(parsed * 10) / 10));
    setNameFontSize(finalSize);
    setFontSizeInput(finalSize.toFixed(1));
    if (finalSize !== nameFontSize) {
      commitSnapshot(staff, frontPageCapacity, finalSize, rowHeight);
    }
  };

  const handleRowHeightStep = (delta: number) => {
    const nextHeight = Math.min(60, Math.max(14, Math.round((rowHeight + delta) * 10) / 10));
    setRowHeight(nextHeight);
    setRowHeightInput(nextHeight.toFixed(1));
    commitSnapshot(staff, frontPageCapacity, nameFontSize, nextHeight);
  };

  const handleRowHeightTyping = (val: string) => {
    setRowHeightInput(val);
    const parsed = parseFloat(val);
    if (!isNaN(parsed) && parsed >= 14 && parsed <= 60) {
      setRowHeight(Math.round(parsed * 10) / 10);
    }
  };

  const commitRowHeightTyping = () => {
    const parsed = parseFloat(rowHeightInput);
    const finalHeight = isNaN(parsed)
      ? rowHeight
      : Math.min(60, Math.max(14, Math.round(parsed * 10) / 10));
    setRowHeight(finalHeight);
    setRowHeightInput(finalHeight.toFixed(1));
    if (finalHeight !== rowHeight) {
      commitSnapshot(staff, frontPageCapacity, nameFontSize, finalHeight);
    }
  };

  const handleDragStart = (index: number) => {
    setDraggedIndex(index);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (targetIndex: number) => {
    if (draggedIndex === null || draggedIndex === targetIndex) return;
    const reordered = [...staff];
    const [movedItem] = reordered.splice(draggedIndex, 1);
    reordered.splice(targetIndex, 0, movedItem);
    setStaff(reordered);
    commitSnapshot(reordered);
    setDraggedIndex(null);
  };

  const handleAddStaff = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const newPerson: StaffItem = {
      id: Date.now().toString(),
      name: newName.trim(),
      role: newRole.trim(),
      hasBlackBarAbove: false
    };
    const requestedSlNo = newSlNo.trim() === "" ? null : Number.parseInt(newSlNo, 10);
    const insertAt = requestedSlNo !== null && Number.isFinite(requestedSlNo)
      ? Math.max(0, Math.min(staff.length, requestedSlNo - 1))
      : staff.length;
    const updated = [...staff];
    updated.splice(insertAt, 0, newPerson);
    setStaff(updated);
    commitSnapshot(updated);
    setNewName("");
    setNewRole("");
    setNewSlNo("");
  };

  const handleDelete = (id: string) => {
    const person = staff.find((s) => s.id === id);
    if (!person) return;
    const confirmed = window.confirm(`"${person.name}"-কে তালিকা থেকে Delete করতে চান?`);
    if (!confirmed) return;
    const updated = staff.filter((s) => s.id !== id);
    setStaff(updated);
    commitSnapshot(updated);
  };


  const handleUpdate = (id: string, field: "name" | "role", value: string) => {
    const updated = staff.map((s) => (s.id === id ? { ...s, [field]: value } : s));
    setStaff(updated);
  };

  const handleBlurCommit = () => {
    commitSnapshot(staff);
  };

  const toggleBlackBar = (id: string) => {
    const updated = staff.map((s) =>
      s.id === id ? { ...s, hasBlackBarAbove: !s.hasBlackBarAbove } : s
    );
    setStaff(updated);
    commitSnapshot(updated);
  };

  const handleReset = () => {
    setStaff(DEFAULT_STAFF);
    setFrontPageCapacity(30);
    setNameFontSize(DEFAULT_FONT_SIZE);
    setFontSizeInput(DEFAULT_FONT_SIZE.toFixed(1));
    setRowHeight(DEFAULT_ROW_HEIGHT);
    setRowHeightInput(DEFAULT_ROW_HEIGHT.toFixed(1));
    setReportDay("");
    setReportDate("");
    commitSnapshot(DEFAULT_STAFF, 30, DEFAULT_FONT_SIZE, DEFAULT_ROW_HEIGHT, "", "");
  };

  const page1Items = staff.slice(0, frontPageCapacity);
  const page2Items = staff.slice(frontPageCapacity);

  // Table Renderer
  const renderTable = (items: StaffItem[], startIndex: number, isFirstPage: boolean) => (
    <table className="w-full border-collapse border-[1.5px] border-black text-[10.5px] font-sans">
      <thead>
        {/* MOVEMENT REPORT, DAY, DATE row with exact same height as other rows */}
        {isFirstPage && (
          <tr
            style={{ height: `${rowHeight}px` }}
            className="border-b-[1.5px] border-black text-xs font-bold text-black"
          >
            <th className="no-print border-r border-black p-0 w-7 bg-slate-100"></th>
            <th
              colSpan={2}
              className="border-r border-black text-center font-black tracking-wide text-xs px-1 py-0 uppercase text-black"
            >
              MOVEMENT REPORT
            </th>
            <th colSpan={4} className="border-r border-black text-left px-2 py-0">
              DAY:{" "}
              <input
                type="text"
                value={reportDay}
                onChange={(e) => setReportDay(e.target.value.toUpperCase())}
                onBlur={handleBlurCommit}
                className="bg-transparent outline-none font-normal w-28 focus:bg-amber-100 text-black border-none p-0 ml-1"
              />
            </th>
            <th colSpan={4} className="border-r border-black text-left px-2 py-0">
              DATE:{" "}
              <input
                type="text"
                value={reportDate}
                onChange={(e) => setReportDate(e.target.value)}
                onBlur={handleBlurCommit}
                className="bg-transparent outline-none font-normal w-28 focus:bg-amber-100 text-black border-none p-0 ml-1"
              />
            </th>
            <th className="no-print border-l border-black p-0 w-16 bg-slate-100"></th>
          </tr>
        )}

        {/* Column Headers row with exact same height as other rows & "Name of Person" centered */}
        <tr
          style={{ height: `${rowHeight}px` }}
          className="border-b-[1.5px] border-black bg-slate-50 print:bg-transparent font-bold text-center text-black"
        >
          <th className="no-print w-7 border-r border-black px-1 py-0">#</th>
          <th className="w-10 border-r border-black px-1 py-0">Sl. No</th>
          <th className="w-48 sm:w-52 border-r border-black px-2 py-0 text-center">Name of Person</th>
          <th className="w-12 border-r border-black px-1 py-0">In Time</th>
          <th className="w-12 border-r border-black px-1 py-0">Out Time</th>
          <th className="w-12 border-r border-black px-1 py-0">In Time</th>
          <th className="w-12 border-r border-black px-1 py-0">Out Time</th>
          <th className="w-12 border-r border-black px-1 py-0">In Time</th>
          <th className="w-12 border-r border-black px-1 py-0">Out Time</th>
          <th className="w-10 border-r border-black px-1 py-0">In</th>
          <th className="w-10 border-black px-1 py-0">Out</th>
          <th className="no-print w-16 border-l border-black px-1 py-0">Action</th>
        </tr>
      </thead>
      <tbody>
        {items.map((item, localIndex) => {
          const globalIndex = startIndex + localIndex;
          const trimmedRole = item.role.trim();

          return (
            <React.Fragment key={item.id}>
              {item.hasBlackBarAbove && (
                <tr className="black-divider-row bg-black h-3.5 print:h-3">
                  <td className="no-print bg-black border border-black p-0 h-3.5"></td>
                  <td colSpan={10} className="bg-black border border-black p-0 h-3.5"></td>
                  <td className="no-print bg-black border border-black p-0 h-3.5"></td>
                </tr>
              )}

              <tr
                draggable
                onDragStart={() => handleDragStart(globalIndex)}
                onDragOver={handleDragOver}
                onDrop={() => handleDrop(globalIndex)}
                style={{ height: `${rowHeight}px` }}
                className={`border-b border-black transition-colors ${
                  draggedIndex === globalIndex
                    ? "bg-indigo-100 opacity-50"
                    : "hover:bg-slate-50 print:hover:bg-transparent"
                }`}
              >
                <td className="no-print border-r border-black text-center cursor-grab active:cursor-grabbing px-1 py-0 text-slate-400 hover:text-slate-700">
                  <GripVertical className="w-4 h-4 mx-auto" />
                </td>

                <td className="border-r border-black text-center font-bold px-1 py-0 text-black">
                  {globalIndex + 1}
                </td>

                <td className="border-r border-black px-1.5 py-0 font-semibold text-black">
                  <div
                    className="flex items-center"
                    style={{ fontSize: `${nameFontSize}px` }}
                  >
                    <span className="select-none whitespace-pre">&nbsp;</span>
                    
                    <input
                      type="text"
                      value={item.name}
                      onChange={(e) => handleUpdate(item.id, "name", e.target.value)}
                      onBlur={handleBlurCommit}
                      style={{ fontSize: `${nameFontSize}px` }}
                      className="min-w-0 flex-1 bg-transparent outline-none focus:bg-amber-100 font-semibold leading-none"
                    />
                    <input
                      type="text"
                      aria-label={`Role for ${item.name}`}
                      placeholder="Role"
                      value={item.role}
                      onChange={(e) => handleUpdate(item.id, "role", e.target.value)}
                      onBlur={handleBlurCommit}
                      className="no-print w-20 min-w-0 ml-1 text-[9px] bg-slate-100 focus:bg-amber-100 rounded px-1 py-0.5 outline-none text-center font-normal"
                    />
                    {trimmedRole !== "" && (
                      <span className="hidden print:inline font-normal text-black whitespace-nowrap ml-1 leading-none">
                        ({trimmedRole})
                      </span>
                    )}
                  </div>
                </td>

                <td className="border-r border-black p-0"></td>
                <td className="border-r border-black p-0"></td>
                <td className="border-r border-black p-0"></td>
                <td className="border-r border-black p-0"></td>
                <td className="border-r border-black p-0"></td>
                <td className="border-r border-black p-0"></td>
                <td className="border-r border-black p-0"></td>
                <td className="border-black p-0"></td>

                <td className="no-print border-l border-black px-1 py-0 text-center">
                  <div className="flex items-center justify-center gap-1">
                    <button
                      type="button"
                      onClick={() => toggleBlackBar(item.id)}
                      title="Toggle black divider above this row"
                      className={`text-[9px] px-1.5 py-0.5 rounded border font-semibold ${
                        item.hasBlackBarAbove
                          ? "bg-black text-white border-black"
                          : "bg-slate-100 text-slate-700 hover:bg-slate-200 border-slate-300"
                      }`}
                    >
                      Bar
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(item.id)}
                      className="text-red-500 hover:text-red-700 p-0.5"
                      title="Delete entry"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            </React.Fragment>
          );
        })}
      </tbody>
    </table>
  );

  if (showLogin) {
    return (
      <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-slate-950 px-4 py-8">
        <div className="w-full max-w-sm rounded-3xl border border-white/10 bg-white p-7 shadow-2xl">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-700">
            <Lock className="h-7 w-7" />
          </div>
          <h1 className="text-center text-xl font-black text-slate-900">KVA Movement Report</h1>
          <p className="mt-1 text-center text-sm text-slate-500">Please log in to continue</p>
          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-600">Username</label>
              <input autoComplete="username" required value={loginUsername} onChange={(e) => setLoginUsername(e.target.value)} placeholder="Enter username" className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100" />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-600">Password</label>
              <input type="password" autoComplete="current-password" required value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)} placeholder="Enter password" className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100" />
            </div>
            {loginError && <p className="rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-600">{loginError}</p>}
            <button disabled={isLoggingIn} type="submit" className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3 text-sm font-bold text-white transition hover:bg-indigo-700 disabled:cursor-wait disabled:opacity-60">
              {isLoggingIn ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />}
              {isLoggingIn ? "Logging in..." : "Login"}
            </button>
          </form>
          <p className="mt-5 text-center text-[11px] text-slate-400">Authorized access only</p>
        </div>
      </div>
    );
  }

  if (isInitialLoading) {
    return (
      <div className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-slate-950 text-white">
        <div className="h-12 w-12 rounded-full border-4 border-white/20 border-t-indigo-400 animate-spin" />
        <h2 className="mt-5 text-lg font-bold tracking-wide">Loading Movement Report</h2>
        <p className="mt-2 text-sm text-slate-300">Please wait while data is loading from server...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-6 px-3 sm:px-6 max-w-5xl mx-auto">
      {/* ================= CONTROLS (NO-PRINT) ================= */}
      <div className="no-print bg-white p-5 rounded-2xl shadow-lg border border-slate-200 mb-8 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h1 className="text-lg font-black text-slate-800 tracking-wide uppercase flex items-center gap-2">
              <Building2 className="w-5 h-5 text-indigo-600" />
              Kharagpur Vision Academy Movement Report
            </h1>
            <p className="text-xs text-slate-500">
              Drag rows to reorder. Serial numbers adjust automatically.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleUndo}
              disabled={historyIndex <= 0}
              className={`p-1.5 rounded-lg border text-xs font-medium flex items-center gap-1 transition ${
                historyIndex > 0
                  ? "bg-white border-slate-300 hover:bg-slate-100 text-slate-700"
                  : "bg-slate-50 border-slate-200 text-slate-300 cursor-not-allowed"
              }`}
              title="Undo (Ctrl+Z)"
            >
              <Undo2 className="w-4 h-4" />
            </button>
            <button
              onClick={handleRedo}
              disabled={historyIndex >= history.length - 1}
              className={`p-1.5 rounded-lg border text-xs font-medium flex items-center gap-1 transition ${
                historyIndex < history.length - 1
                  ? "bg-white border-slate-300 hover:bg-slate-100 text-slate-700"
                  : "bg-slate-50 border-slate-200 text-slate-300 cursor-not-allowed"
              }`}
              title="Redo (Ctrl+Y)"
            >
              <Redo2 className="w-4 h-4" />
            </button>

            <button
              onClick={handleSaveToCache}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg flex items-center gap-1.5 transition border ${
                saveCacheSuccess
                  ? "bg-emerald-600 border-emerald-600 text-white"
                  : "bg-slate-50 border-slate-300 hover:bg-slate-100 text-slate-700"
              }`}
            >
              {saveCacheSuccess ? (
                <>
                  <Check className="w-3.5 h-3.5" /> Cache Saved!
                </>
              ) : (
                <>
                  <HardDrive className="w-3.5 h-3.5" /> Save Cache
                </>
              )}
            </button>

            <button
              onClick={handleSaveToServerClick}
              disabled={isSavingServer}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg flex items-center gap-1.5 transition shadow-sm ${
                saveServerSuccess
                  ? "bg-emerald-600 text-white"
                  : "bg-indigo-600 hover:bg-indigo-700 text-white"
              }`}
            >
              {isSavingServer ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" /> Saving...
                </>
              ) : saveServerSuccess ? (
                <>
                  <Check className="w-3.5 h-3.5" /> Server Saved!
                </>
              ) : (
                <>
                  <Server className="w-3.5 h-3.5" /> Save Server
                </>
              )}
            </button>

            <button
              onClick={handleReset}
              className="px-3 py-1.5 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg flex items-center gap-1 transition"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset
            </button>

            <button
              onClick={() => setSealHidden((hidden) => !hidden)}
              className="px-3 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 rounded-lg flex items-center gap-1.5 transition"
              title={sealHidden ? "Show academy stamp" : "Hide academy stamp"}
            >
              {sealHidden ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
              {sealHidden ? "Show Stamp" : "Hide Stamp"}
            </button>
            <button
              onClick={() => window.print()}
              className="px-4 py-2 text-xs font-bold text-white bg-slate-900 hover:bg-black rounded-lg shadow flex items-center gap-1.5 transition"
            >
              <Printer className="w-4 h-4" /> Export A4 PDF
            </button>
          </div>
        </div>

        {/* Warning banner if Vercel Databasee is not connected yet */}
        {serverDbWarning && (
          <div className="bg-amber-50 border border-amber-200 text-amber-800 px-3 py-2 rounded-lg text-[11px] flex items-center justify-between gap-2">
            <span>
              <strong>নোট:</strong> স্থায়ীভাবে সার্ভারে সেভ রাখতে Vercel ড্যাশবোর্ডের <strong>Storage</strong> থেকে ফ্রি <strong>Upstash Redis</strong> ডাটাবেস যুক্ত করুন।
            </span>
            <button
              onClick={() => setServerDbWarning(false)}
              className="text-amber-600 hover:text-amber-900 font-bold"
            >
              ✕
            </button>
          </div>
        )}

        {/* Controls Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {/* 1. Front Page Capacity */}
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-indigo-100 text-indigo-700 rounded-lg">
                <Layers className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[11px] font-bold text-slate-700 uppercase tracking-wider block">
                  Front Page Rows
                </span>
                <span className="text-[10px] text-slate-500">
                  P1: {page1Items.length} | P2: {page2Items.length}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1.5 bg-white px-2 py-1 rounded-lg border border-slate-300">
              <button
                type="button"
                onClick={() => {
                  const newCap = Math.max(5, frontPageCapacity - 1);
                  setFrontPageCapacity(newCap);
                  commitSnapshot(staff, newCap, nameFontSize, rowHeight);
                }}
                className="text-slate-500 hover:text-indigo-600"
              >
                <MinusCircle className="w-4 h-4" />
              </button>
              <span className="text-xs font-extrabold w-6 text-center text-slate-800">
                {frontPageCapacity}
              </span>
              <button
                type="button"
                onClick={() => {
                  const newCap = Math.min(staff.length, frontPageCapacity + 1);
                  setFrontPageCapacity(newCap);
                  commitSnapshot(staff, newCap, nameFontSize, rowHeight);
                }}
                className="text-slate-500 hover:text-indigo-600"
              >
                <PlusCircle className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* 2. Font Size */}
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-emerald-100 text-emerald-700 rounded-lg">
                <Type className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[11px] font-bold text-slate-700 uppercase tracking-wider block">
                  Font Size
                </span>
                <span className="text-[10px] text-slate-500">
                  Type or ±0.1 px
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1 bg-white px-2 py-1 rounded-lg border border-slate-300">
              <button
                type="button"
                onClick={() => handleFontSizeStep(-0.1)}
                className="text-slate-500 hover:text-emerald-600"
              >
                <MinusCircle className="w-4 h-4" />
              </button>
              <div className="flex items-center">
                <input
                  type="text"
                  inputMode="decimal"
                  value={fontSizeInput}
                  onChange={(e) => handleFontSizeTyping(e.target.value)}
                  onBlur={commitFontSizeTyping}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      commitFontSizeTyping();
                    }
                  }}
                  className="w-10 text-xs font-extrabold text-center text-slate-800 bg-transparent outline-none focus:bg-emerald-50 rounded"
                />
                <span className="text-[10px] font-semibold text-slate-400">px</span>
              </div>
              <button
                type="button"
                onClick={() => handleFontSizeStep(0.1)}
                className="text-slate-500 hover:text-emerald-600"
              >
                <PlusCircle className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* 3. Row Height */}
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-amber-100 text-amber-700 rounded-lg">
                <Rows3 className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[11px] font-bold text-slate-700 uppercase tracking-wider block">
                  Row Height
                </span>
                <span className="text-[10px] text-slate-500">
                  Type or ±0.1 px
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1 bg-white px-2 py-1 rounded-lg border border-slate-300">
              <button
                type="button"
                onClick={() => handleRowHeightStep(-0.1)}
                className="text-slate-500 hover:text-amber-600"
              >
                <MinusCircle className="w-4 h-4" />
              </button>
              <div className="flex items-center">
                <input
                  type="text"
                  inputMode="decimal"
                  value={rowHeightInput}
                  onChange={(e) => handleRowHeightTyping(e.target.value)}
                  onBlur={commitRowHeightTyping}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      commitRowHeightTyping();
                    }
                  }}
                  className="w-10 text-xs font-extrabold text-center text-slate-800 bg-transparent outline-none focus:bg-amber-50 rounded"
                />
                <span className="text-[10px] font-semibold text-slate-400">px</span>
              </div>
              <button
                type="button"
                onClick={() => handleRowHeightStep(0.1)}
                className="text-slate-500 hover:text-amber-600"
              >
                <PlusCircle className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Add Staff Form */}
        <form onSubmit={handleAddStaff} className="flex flex-wrap items-end gap-3 pt-1">
          <div className="w-24">
            <label className="block text-xs font-bold text-slate-600 mb-1">Sl. No (optional)</label>
            <input
              type="number"
              min="1"
              max={staff.length + 1}
              step="1"
              placeholder={`1-${staff.length + 1}`}
              value={newSlNo}
              onChange={(e) => setNewSlNo(e.target.value)}
              className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-md outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div className="flex-1 min-w-[200px]">
            <label className="block text-xs font-bold text-slate-600 mb-1">Name of Person</label>
            <input
              type="text"
              placeholder="Full Name"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-md outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
            />
          </div>
          <div className="w-44">
            <label className="block text-xs font-bold text-slate-600 mb-1">
              Role <span className="text-[10px] font-normal text-slate-400">(optional)</span>
            </label>
            <input
              type="text"
              placeholder="e.g. Driver"
              value={newRole}
              onChange={(e) => setNewRole(e.target.value)}
              className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-md outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-md text-xs font-bold flex items-center gap-1.5 transition"
          >
            <UserPlus className="w-3.5 h-3.5" /> Add Staff
          </button>
        </form>
      </div>

      {/* ================= PRINTABLE DOCUMENT ================= */}
      <div className="space-y-10 print:space-y-0">
        {/* PAGE 1 */}
        <section ref={sealPageRef} className="print-page relative bg-white p-6 sm:p-8 rounded-xl shadow-md border border-slate-300 print:shadow-none print:border-none print:p-0">
          <div className="w-[calc(100%+32px)] -ml-[16px] border-[1.5px] border-black px-4 py-1.5 flex flex-col items-start gap-0 text-xs font-bold text-black mb-1">
            <span>1st Half:&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;   2nd Half:</span>
          </div>

          <div className="relative text-center mb-1 min-h-[48px] flex items-center justify-center">
            <h1 className="text-xl sm:text-2xl font-black tracking-widest text-black uppercase">
              KHARAGPUR VISION ACADEMY
            </h1>

          </div>

            {!sealHidden && <div
              className="absolute z-[100] touch-none select-none cursor-move"
              style={{ left: `${sealPosition.x}%`, top: `${sealPosition.y}%`, width: `${sealSize}px`, height: `${sealSize}px` }}
              onPointerDown={(e) => startSealAction("move", e)}
              onPointerMove={updateSealAction}
              onPointerUp={stopSealAction}
              onPointerCancel={stopSealAction}
              title="Drag to move stamp; use the corner handle to resize"
            >
              <img
                src="/academy-seal.png"
                alt="Academy seal"
                draggable={false}
                className="pointer-events-none w-full h-full object-contain"
              />
              <span className="no-print absolute -inset-1 border border-dashed border-indigo-500 rounded-sm pointer-events-none" />
              <button
                type="button"
                aria-label="Resize academy stamp"
                className="no-print absolute -right-2 -bottom-2 z-[101] w-5 h-5 rounded-full bg-indigo-600 border-2 border-white shadow cursor-nwse-resize touch-none"
                onPointerDown={(e) => startSealAction("resize", e)}
                onPointerMove={updateSealAction}
                onPointerUp={stopSealAction}
                onPointerCancel={stopSealAction}
              />
            </div>}

          {renderTable(page1Items, 0, true)}

          <div className="no-print mt-3 text-right text-[11px] text-slate-400 font-semibold">
            Front Page (Rows 1 to {page1Items.length})
          </div>
        </section>

        {/* PAGE 2 */}
        {page2Items.length > 0 && (
          <section className="print-page bg-white px-6 pt-10 pb-6 sm:px-8 sm:pt-12 sm:pb-8 rounded-xl shadow-md border border-slate-300 print:shadow-none print:border-none print:px-0 print:pt-[12mm] print:pb-0">
            {renderTable(page2Items, frontPageCapacity, false)}

            <div className="no-print mt-3 text-right text-[11px] text-slate-400 font-semibold">
              Page 2 (Rows {frontPageCapacity + 1} to {staff.length})
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
