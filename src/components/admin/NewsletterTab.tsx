import React, { useMemo, useState } from "react";
import {
  Mail,
  Search,
  Download,
  Copy,
  Trash2,
  Clock,
  AlertCircle,
} from "lucide-react";
import {
  NewsletterSubscriberItem,
  buildNewsletterCsv,
  deleteNewsletterSubscriber,
} from "../../services/adminService";
import { useToast } from "../Toast";

interface NewsletterTabProps {
  subscribers: NewsletterSubscriberItem[];
  userRole: string;
}

type SourceFilter = "all" | "footer" | "landing" | "contact";

function formatSubscribedAt(iso: string): string {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function sourceBadgeClass(source: string): string {
  switch (source) {
    case "footer":
      return "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/50 dark:text-blue-300 dark:border-blue-900";
    case "landing":
      return "bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-900";
    case "contact":
      return "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-900";
    default:
      return "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700";
  }
}

export default function NewsletterTab({
  subscribers,
  userRole,
}: NewsletterTabProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [sourceFilter, setSourceFilter] = useState<SourceFilter>("all");
  const [deleteTarget, setDeleteTarget] =
    useState<NewsletterSubscriberItem | null>(null);
  const [deleting, setDeleting] = useState(false);
  const toast = useToast();

  const isSuperAdmin = userRole === "super_admin";

  const filtered = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return subscribers.filter((item) => {
      const matchesSearch = !query || item.email.toLowerCase().includes(query);
      const matchesSource =
        sourceFilter === "all" || item.source === sourceFilter;
      return matchesSearch && matchesSource;
    });
  }, [subscribers, searchTerm, sourceFilter]);

  const hasActiveFilter = searchTerm.trim() !== "" || sourceFilter !== "all";

  const handleExportCsv = () => {
    if (filtered.length === 0) return;
    const csv = buildNewsletterCsv(filtered);
    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const dateStamp = new Date().toISOString().slice(0, 10);
    link.href = url;
    link.download = `Move2Deutschland_Newsletter_Subscribers_${dateStamp}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success(
      `Exported ${filtered.length} subscriber${filtered.length === 1 ? "" : "s"} to CSV.`,
    );
  };

  const handleCopyEmails = async () => {
    if (filtered.length === 0) return;
    const emailList = filtered.map((s) => s.email).join(", ");
    try {
      await navigator.clipboard.writeText(emailList);
      toast.success(
        `Copied ${filtered.length} email${filtered.length === 1 ? "" : "s"} to clipboard.`,
      );
    } catch {
      toast.error("Could not copy emails to clipboard.");
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteNewsletterSubscriber(deleteTarget.id, deleteTarget.email);
      toast.success(`Removed ${deleteTarget.email} from newsletter list.`);
      setDeleteTarget(null);
    } catch (err: any) {
      toast.error(`Failed to delete subscriber: ${err.message || "Unknown error"}`);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Summary & Action Bar */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Newsletter Subscribers ({subscribers.length})
            </h2>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-900">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              Live
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Visitors subscribed via the website footer and signup forms.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            type="button"
            onClick={handleCopyEmails}
            disabled={filtered.length === 0}
            className="min-h-11 inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <Copy className="w-4 h-4" aria-hidden="true" />
            Copy Emails
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={filtered.length === 0}
            className="min-h-11 inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-[#003153] text-[#FFCC00] hover:bg-[#002540] disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            Export CSV
          </button>
        </div>
      </div>

      {/* Search & Source Filter Bar */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
        <div className="relative w-full sm:w-80">
          <label htmlFor="newsletter-search" className="sr-only">
            Search subscribers by email
          </label>
          <Search
            className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
            aria-hidden="true"
          />
          <input
            id="newsletter-search"
            type="search"
            placeholder="Search by email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full min-h-10 pl-10 pr-4 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-[#003153] dark:text-white"
          />
        </div>

        <div className="flex items-center gap-2 flex-wrap justify-between sm:justify-end">
          <span className="text-xs text-slate-500 font-medium">Source:</span>
          <div className="flex items-center gap-1.5 flex-wrap" role="group" aria-label="Filter by subscription source">
            {(["all", "footer", "landing", "contact"] as const).map((source) => (
              <button
                key={source}
                type="button"
                aria-pressed={sourceFilter === source}
                onClick={() => setSourceFilter(source)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold capitalize transition-all ${
                  sourceFilter === source
                    ? "bg-[#003153] text-[#FFCC00] shadow-sm"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                }`}
              >
                {source}
              </button>
            ))}
          </div>
        </div>
      </div>

      {hasActiveFilter && (
        <p className="text-xs text-slate-500 px-1" role="status">
          Showing {filtered.length} of {subscribers.length} subscribers
        </p>
      )}

      {/* Subscribers Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        {subscribers.length === 0 ? (
          <div className="py-16 px-4 text-center text-slate-400">
            <Mail className="w-10 h-10 mx-auto mb-3 opacity-30" aria-hidden="true" />
            <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
              No newsletter subscribers yet
            </p>
            <p className="text-xs text-slate-500 mt-1">
              New signups from the footer form will appear here automatically.
            </p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-14 px-4 text-center text-slate-400">
            <Search className="w-9 h-9 mx-auto mb-3 opacity-30" aria-hidden="true" />
            <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
              No subscribers match your filter
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchTerm("");
                setSourceFilter("all");
              }}
              className="mt-3 text-xs font-bold text-[#003153] dark:text-[#FFCC00] hover:underline"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="px-5 py-3.5">Email</th>
                  <th className="px-5 py-3.5">Source</th>
                  <th className="px-5 py-3.5">Subscribed</th>
                  {isSuperAdmin && (
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                {filtered.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="px-5 py-3.5 font-medium">
                      <a
                        href={`mailto:${item.email}`}
                        className="inline-flex items-center gap-2 text-blue-700 dark:text-blue-400 hover:underline break-all"
                      >
                        <Mail className="w-4 h-4 shrink-0 text-slate-400" aria-hidden="true" />
                        <span>{item.email}</span>
                      </a>
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize border ${sourceBadgeClass(item.source)}`}
                      >
                        {item.source}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                        {formatSubscribedAt(item.createdAt)}
                      </span>
                    </td>
                    {isSuperAdmin && (
                      <td className="px-5 py-3.5 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(item)}
                          aria-label={`Delete ${item.email}`}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-rose-600 hover:text-rose-800 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          Delete
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal (Super Admin only) */}
      {isSuperAdmin && deleteTarget && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-subscriber-title"
        >
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full p-6 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4">
            <div className="flex items-start gap-3">
              <div className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 shrink-0">
                <AlertCircle className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <h3
                  id="delete-subscriber-title"
                  className="text-lg font-bold text-slate-900 dark:text-white"
                >
                  Remove subscriber?
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                  This will permanently remove{" "}
                  <span className="font-semibold break-all">
                    {deleteTarget.email}
                  </span>{" "}
                  from the newsletter list.
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeleteTarget(null)}
                className="min-h-10 px-4 py-2 text-sm font-medium rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleConfirmDelete}
                className="min-h-10 px-5 py-2 text-sm font-bold rounded-xl bg-rose-600 text-white hover:bg-rose-700 disabled:opacity-60 transition-colors"
              >
                {deleting ? "Removing..." : "Delete Subscriber"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
