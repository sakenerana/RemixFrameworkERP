import { Avatar, Spin } from "antd";
import { ArrowLeftFromLine, Home } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "@remix-run/react";
import axios from "axios";
import { getCollectionClientTotals, getCollectionGeoTotals, getCollectionBillingParams, getCollectionLoanTypeOptions } from "~/utils/collection-billing";
import type { CollectionBranchResponse, CollectionLoanType } from "~/utils/collection-billing";

const formatPesoValue = (value: number) => {
    const safeValue = Number.isFinite(value) ? value : 0;
    return `\u20B1${Math.abs(safeValue).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

export default function CollectionLgu() {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const location = useLocation();
    const isClientView = location.pathname === "/collection-clients";
    const geoName = searchParams.get("geo") || "";

    const branchName = searchParams.get("branch") || "Main Office";
    const departmentName = searchParams.get("department") || "Unknown Department";
    const selectedYear = searchParams.get("year") || "";
    const selectedMonth = searchParams.get("month") || "";
    const selectedSltCode = searchParams.get("slt_code");
    const hasSelectedLoanType = !!selectedSltCode && selectedSltCode !== "null";
    const [loanType, setLoanType] = useState<{ code: string; label: string } | null>(null);
    const selectedLoanTypeLabel = hasSelectedLoanType
        ? (loanType?.code === selectedSltCode ? loanType.label : `SLT ${selectedSltCode}`)
        : "All loan types";
    const paid = Number(searchParams.get("paid") || 0);
    const billed = Number(searchParams.get("billed") || 0);

    const [geos, setGeos] = useState<ReturnType<typeof getCollectionGeoTotals>>([]);
    const [clients, setClients] = useState<ReturnType<typeof getCollectionClientTotals>>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [hasError, setHasError] = useState(false);
    const selectedGeo = geos.find((geo) => geo.geo === geoName);
    const backParams = new URLSearchParams(searchParams);
    backParams.delete("geo");
    backParams.delete("geos");
    const backLink = isClientView ? `/collection-staff?${backParams.toString()}` : `/collections?${new URLSearchParams({ year: selectedYear, month: selectedMonth, slt_code: selectedSltCode ?? "null" }).toString()}`;
    const getClientsLink = (groupingName: string) => {
        const params = new URLSearchParams(backParams);
        params.set("geo", groupingName);
        return `/collection-clients?${params.toString()}`;
    };

    useEffect(() => {
        if (!selectedSltCode || selectedSltCode === "null") return;
        let ignore = false;
        const controller = new AbortController();
        axios.get<{ error: boolean; data: CollectionLoanType[] }>(
            `${import.meta.env.VITE_IACCS_API_BASE_URL}/api/external/lookup/sltypes`,
            { headers: { "x-external-platform": "erp" }, signal: controller.signal }
        ).then((response) => {
            if (ignore || response.data.error || !Array.isArray(response.data.data)) return;
            const option = getCollectionLoanTypeOptions(response.data.data).find((item) => item.value === selectedSltCode);
            if (option) setLoanType({ code: selectedSltCode, label: option.label.replace(/ \(SLT [^)]+\)$/, "") });
        }).catch(() => {
            // Keep the selected code visible when the lookup is unavailable.
        });
        return () => { ignore = true; controller.abort(); };
    }, [selectedSltCode]);

    useEffect(() => {
        let ignore = false;
        const controller = new AbortController();
        setIsLoading(true);
        setHasError(false);
        setGeos([]);
        setClients([]);

        axios.get<CollectionBranchResponse>(
            `${import.meta.env.VITE_IACCS_API_BASE_URL}/api/external/iaccs-monitoring/billing/department`,
            {
                params: getCollectionBillingParams(selectedYear, selectedMonth, selectedSltCode),
                signal: controller.signal,
            }
        ).then((response) => {
            if (ignore) return;
            if (response.data.error) throw new Error("Unable to load grouping amounts");
            const branches = (response.data.data?.branches ?? []).filter((branch) => branch.branch === branchName);
            setGeos(getCollectionGeoTotals(branches, departmentName));
            if (isClientView) setClients(getCollectionClientTotals(branches, departmentName, geoName));
        }).catch(() => {
            if (!ignore) setHasError(true);
        }).finally(() => {
            if (!ignore) setIsLoading(false);
        });

        return () => {
            ignore = true;
            controller.abort();
        };
    }, [branchName, departmentName, selectedYear, selectedMonth, selectedSltCode, geoName, isClientView]);

    return (
        <div className="min-h-screen bg-gray-100">
            <header className="bg-[#1890ff] flex items-center justify-between h-14 shadow-md px-4">
                <div className="flex items-center">
                    <a href="/landing-page">
                        <button className="h-14 px-5 flex items-center hover:bg-blue-600 transition border-r border-blue-400 bg-blue-700">
                            <Home className="text-white w-5 h-5" />
                        </button>
                    </a>
                    <Link to={backLink} aria-label={isClientView ? "Back to groupings" : "Back to collections"}>
                        <span className="h-14 px-5 flex items-center hover:bg-blue-600 transition">
                            <ArrowLeftFromLine className="text-white w-5 h-5" />
                        </span>
                    </Link>
                </div>

                <div className="flex items-center gap-3 text-white">
                    <div className="hidden md:flex flex-col text-right leading-tight">
                        <span className="text-xs font-bold">CFI Management System</span>
                        <span className="text-[10px] opacity-80">Online</span>
                    </div>
                    <Avatar src="/img/cfi-circle.png" />
                </div>
            </header>

            <div className="bg-slate-800 text-white py-6 shadow-sm">
                <div className="max-w-7xl mx-auto px-6 text-center">
                    <h2 className="text-2xl font-semibold tracking-wide">{isClientView ? "Collection Clients" : "Collection Groupings Details"}</h2>
                    {isClientView && <p className="mt-2 text-base">{geoName}</p>}
                    <p className="text-sm text-gray-300 mt-1">
                        {departmentName} • {branchName}
                    </p>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-6 mt-6 pb-10 space-y-6">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-5">
                    <SummaryCard title="Department" value={departmentName} />
                    <SummaryCard title="Selected Loan Type" value={selectedLoanTypeLabel} />
                    <SummaryCard title="Total Paid" value={isClientView ? (isLoading || hasError ? "—" : formatPesoValue((selectedGeo?.cash_payment ?? 0) + (selectedGeo?.non_cash_payment ?? 0))) : formatPesoValue(paid)} />
                    <SummaryCard title="Total Billed" value={isClientView ? (isLoading || hasError ? "—" : formatPesoValue(selectedGeo?.billed ?? 0)) : formatPesoValue(billed)} />
                    <SummaryCard
                        title="Selected Period"
                        value={selectedYear && selectedMonth ? `${selectedYear} • ${selectedMonth}` : "N/A"}
                    />
                </div>

                <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                    <div className="border-b border-gray-200 px-6 py-4">
                        <h3 className="text-lg font-semibold text-gray-800">{isClientView ? "Clients List" : "Groupings List"}</h3>
                        <p className="text-sm text-gray-500 mt-1">
                            {isClientView ? `Showing clients that belong to ${geoName}.` : `Showing all grouping entries that belong to ${departmentName}. Select a grouping to view its clients.`}
                        </p>
                    </div>

                    {isLoading ? (
                        <div className="px-6 py-10 text-center"><Spin /><p className="mt-3 text-sm text-gray-500">{isClientView ? "Loading clients..." : "Loading grouping amounts..."}</p></div>
                    ) : hasError ? (
                        <div role="alert" className="px-6 py-10 text-center text-sm text-red-600">{isClientView ? "Unable to load clients." : "Unable to load grouping amounts."} Please refresh to try again.</div>
                    ) : (isClientView ? clients.length === 0 : geos.length === 0) ? (
                        <div className="px-6 py-10 text-center text-sm text-gray-500">
                            {isClientView ? "No clients available for this grouping." : "No grouping data available for this department."}
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className={isClientView ? "w-full min-w-[1100px] text-sm" : "w-full min-w-[760px] text-sm"}>
                                <thead className="bg-gray-50 border-b">
                                    <tr className="text-gray-600">
                                        <th className="p-4 text-left">#</th>
                                        {isClientView && <th className="p-4 text-left">Client ID</th>}
                                        <th className="p-4 text-left">{isClientView ? "Client Name" : "Grouping Name"}</th>
                                        {isClientView && <th className="p-4 text-left">Email Address</th>}
                                        {isClientView && <th className="p-4 text-left whitespace-nowrap">Contact Number</th>}
                                        <th className="p-4 text-right whitespace-nowrap">Billed</th>
                                        <th className="p-4 text-right whitespace-nowrap">Cash Payment</th>
                                        <th className="p-4 text-right whitespace-nowrap">Non-Cash Payment</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {isClientView ? clients.map((client, index) => (
                                        <tr key={client.client_id} className="border-b last:border-b-0">
                                            <td className="p-4 font-semibold text-gray-700">{index + 1}</td>
                                            <td className="p-4 text-gray-600">{client.client_id}</td>
                                            <td className="p-4 text-gray-800">{client.client_name}</td>
                                            <td className="p-4 text-gray-800 break-words">{client.email_address || "\u2014"}</td>
                                            <td className="p-4 text-gray-800 whitespace-nowrap">{client.contact_number || "\u2014"}</td>
                                            <td className="p-4 text-right tabular-nums whitespace-nowrap">{formatPesoValue(client.billed)}</td>
                                            <td className="p-4 text-right tabular-nums whitespace-nowrap">{formatPesoValue(client.cash_payment ?? 0)}</td>
                                            <td className="p-4 text-right tabular-nums whitespace-nowrap">{formatPesoValue(client.non_cash_payment ?? 0)}</td>
                                        </tr>
                                    )) : geos.map((geo, index) => (
                                        <tr key={geo.geo} className="border-b last:border-b-0 cursor-pointer hover:bg-blue-50 focus-within:bg-blue-50" onClick={(event) => {
                                            if (!(event.target as HTMLElement).closest("a")) navigate(getClientsLink(geo.geo));
                                        }}>
                                            <td className="p-4 font-semibold text-gray-700">{index + 1}</td>
                                            <td className="p-4 text-gray-800"><Link className="hover:text-blue-600 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-500" to={getClientsLink(geo.geo)}>{geo.geo}</Link></td>
                                            <td className="p-4 text-right tabular-nums whitespace-nowrap">{formatPesoValue(geo.billed)}</td>
                                            <td className="p-4 text-right tabular-nums whitespace-nowrap">{formatPesoValue(geo.cash_payment)}</td>
                                            <td className="p-4 text-right tabular-nums whitespace-nowrap">{formatPesoValue(geo.non_cash_payment)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

function SummaryCard({ title, value }: { title: string; value: string }) {
    return (
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
            <p className="text-xs text-gray-500">{title}</p>
            <p className="text-xl font-semibold text-gray-800 mt-1 break-words">{value}</p>
        </div>
    );
}
