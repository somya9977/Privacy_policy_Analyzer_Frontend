import { Link, useNavigate } from "react-router-dom"
import { StatusBadge, RiskMeter } from "./Badges"
import { hostOf, timeAgo, fullDate } from "../utils/format"

export default function ScanTable({ scans }) {
    const navigate = useNavigate()

    return (
        <div className="overflow-hidden rounded-2xl bg-white ring-1 ring-slate-200">
            <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 text-slate-500">
                    <tr>
                        <th className="px-5 py-3 font-medium">Website</th>
                        <th className="px-5 py-3 font-medium">Risk</th>
                        <th className="hidden px-5 py-3 font-medium sm:table-cell">Status</th>
                        <th className="hidden px-5 py-3 font-medium md:table-cell">Scanned</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                    {scans.map((s) => (
                        <tr
                            key={s._id}
                            onClick={() => navigate(`/scans/${s._id}`)}
                            className="cursor-pointer transition hover:bg-slate-50"
                        >
                            <td className="px-5 py-4">
                                <Link
                                    to={`/scans/${s._id}`}
                                    onClick={(e) => e.stopPropagation()}
                                    className="font-medium text-slate-900 hover:underline"
                                >
                                    {hostOf(s.websiteUrl)}
                                </Link>
                                {s.status === "failed" && s.errorMessage && (
                                    <p className="mt-0.5 max-w-xs truncate text-xs text-red-600" title={s.errorMessage}>
                                        {s.errorMessage}
                                    </p>
                                )}
                                <div className="mt-1 sm:hidden">
                                    <StatusBadge status={s.status} />
                                </div>
                            </td>
                            <td className="px-5 py-4">
                                <RiskMeter level={s.riskLevel} score={s.riskScore} />
                            </td>
                            <td className="hidden px-5 py-4 sm:table-cell">
                                <StatusBadge status={s.status} />
                            </td>
                            <td className="hidden px-5 py-4 text-slate-500 md:table-cell" title={fullDate(s.createdAt)}>
                                {timeAgo(s.createdAt)}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}