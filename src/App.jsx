import { useEffect, useState } from "react";
import { Database, LogOut } from "lucide-react";
import { INITIAL_REVIEWS } from "./data/seedData.js";
import { ArchitectureModal } from "./components/ArchitectureModal.jsx";
import { LoginScreen } from "./features/auth/LoginScreen.jsx";
import { ManagerDashboard } from "./features/manager/ManagerDashboard.jsx";
import { EmployeeDashboard } from "./features/employee/EmployeeDashboard.jsx";

export default function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [isArchModalOpen, setIsArchModalOpen] = useState(false);

  // Persist reviews in localStorage so changes survive page reloads
  const [reviews, setReviews] = useState(() => {
    try {
      const saved = localStorage.getItem('crystal_people_reviews_v1');
      return saved ? JSON.parse(saved) : INITIAL_REVIEWS;
    } catch {
      return INITIAL_REVIEWS;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('crystal_people_reviews_v1', JSON.stringify(reviews));
    } catch {
      // Ignore storage quota errors in sandboxed iframes
    }
  }, [reviews]);

  // Upsert one review per (employee_id, month) matching Supabase UNIQUE(employee_id, month)
  const handleSaveReview = (newReview) => {
    setReviews((prev) => {
      const filtered = prev.filter(
        (r) => !(r.employee_id === newReview.employee_id && r.month === newReview.month)
      );
      return [newReview, ...filtered];
    });
  };

  const handleResetDemoData = () => {
    setReviews(INITIAL_REVIEWS);
    localStorage.removeItem('crystal_people_reviews_v1');
  };

  if (!currentUser) {
    return (
      <>
        <LoginScreen
          onLogin={setCurrentUser}
          reviews={reviews}
          onOpenArchitecture={() => setIsArchModalOpen(true)}
        />
        <ArchitectureModal
          isOpen={isArchModalOpen}
          onClose={() => setIsArchModalOpen(false)}
        />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col">
      {/* Sticky Application Navbar */}
      <header className="sticky top-0 z-30 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          {/* Brand */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-600 text-white flex items-center justify-center font-black text-base shadow-sm">
              C
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-base tracking-tight text-slate-900 dark:text-white">
                  Crystal People
                </span>
                <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300">
                  {currentUser.role === 'manager' ? 'Manager Console' : 'Employee Portal'}
                </span>
              </div>
              <p className="text-[11px] text-slate-400 hidden sm:block">
                Crystal Group • Monthly Performance Check-Ins
              </p>
            </div>
          </div>

          {/* Right User Controls */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            <button
              onClick={() => setIsArchModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition"
            >
              <Database className="w-3.5 h-3.5 text-indigo-600" />
              <span className="hidden md:inline">Supabase & Docs</span>
            </button>

            <div className="hidden sm:flex items-center gap-2.5 pl-3 border-l border-slate-200 dark:border-slate-800">
              <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white font-bold text-xs flex items-center justify-center">
                {currentUser.avatar}
              </div>
              <div className="text-left">
                <div className="text-xs font-bold text-slate-900 dark:text-white leading-none">
                  {currentUser.name}
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5">{currentUser.title}</div>
              </div>
            </div>

            <button
              onClick={() => setCurrentUser(null)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 hover:bg-rose-50 dark:hover:bg-rose-950/40 hover:text-rose-600 hover:border-rose-200 transition"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Switch Role</span>
            </button>
          </div>
        </div>
      </header>

      {/* Active Role Workspace */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {currentUser.role === 'manager' ? (
          <ManagerDashboard
            reviews={reviews}
            onSaveReview={handleSaveReview}
            onResetDemoData={handleResetDemoData}
          />
        ) : (
          <EmployeeDashboard employee={currentUser} reviews={reviews} />
        )}
      </main>

      <ArchitectureModal
        isOpen={isArchModalOpen}
        onClose={() => setIsArchModalOpen(false)}
      />
    </div>
  );
}
