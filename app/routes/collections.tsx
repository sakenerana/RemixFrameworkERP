import { useEffect, useMemo, useState } from "react";
import { ConfigProvider, Avatar, DatePicker, Select, Spin } from "antd";
import axios from "axios";
import dayjs, { Dayjs } from "dayjs";
import { useSearchParams } from "@remix-run/react";
import { ProtectedRoute } from "~/components/ProtectedRoute";
import { ArrowLeftFromLine, Home } from "lucide-react";
import MetricCardCollection from "~/components/MetricCardCollection";
import BranchTopRightSider from "~/components/BranchTopRightSider";
import { getPaidAmount, getCollectionDepartmentTotals, getCollectionBillingParams, getCollectionLoanTypeOptions, getCollectionMonthRange } from "~/utils/collection-billing";
import type { CollectionBranchResponse, CollectionLoanType } from "~/utils/collection-billing";

interface Staff {
    id: string;
    name: string;
    tasks?: number;
    inventory?: number;
    taskCompleted: number;
    replenishmentDays: number;
    avgDailySales?: number;
    totalSales?: string;
    status: "critical" | "warning" | "stable" | "good";
    geos?: string[];
}

interface BranchCardData {
    id: number;
    title: string;
    subtitle: string;
    value: string;
    percentage: number;
    percentageColor: string;
    subtitleValue: string;
    totalCashPaymentValue: string;
    totalNonCashPaymentValue: string;
    topStaffLabel: string;
    topStaffName: string;
    staffs: Staff[];
    type: "tasks";
    branchName: string;
    selectedYear: number;
    selectedMonthLabel: string;
}

const getPercentageColor = (rank: number) => {
    if (rank === 0) return "bg-green-500";
    if (rank === 1) return "bg-orange-500";
    return "bg-red-500";
};

const getStatusByPerformance = (paid: number, billed: number): Staff["status"] => {
    const safeBilled = Math.abs(Number(billed ?? 0));
    const safePaid = Math.abs(Number(paid ?? 0));
    const collectionRate = safeBilled > 0 ? safePaid / safeBilled : 0;

    if (collectionRate >= 0.9) return "good";
    if (collectionRate >= 0.75) return "stable";
    if (collectionRate >= 0.5) return "warning";
    return "critical";
};

const getRangeMonthParam = (months: [number, number]) => {
    const [startMonth, endMonth] = months;
    const startValue = startMonth + 1;
    const endValue = endMonth + 1;

    return startValue === endValue ? `${startValue}` : `${startValue}-${endValue}`;
};

const getMonthsDivisorForRange = (months: [number, number]) => {
    const [startMonth, endMonth] = months;
    return endMonth - startMonth + 1;
};

const getCollectionEfficiencyPercent = (paid: number, billed: number) => {
    const safePaid = Math.abs(Number(paid ?? 0));
    const safeBilled = Math.abs(Number(billed ?? 0));
    if (safeBilled <= 0) return 0;
    return Math.min(100, Number(((safePaid / safeBilled) * 100).toFixed(2)));
};

export default function CollectionsLayoutIndex() {
    const [searchParams, setSearchParams] = useSearchParams();
    const currentYear = dayjs().year();
    const queryYear = Number(searchParams.get("year"));
    const initialYear =
        Number.isInteger(queryYear) && queryYear > 0 ? queryYear : currentYear;
    const [selectedYear, setSelectedYear] = useState(initialYear);
    const [selectedSltCode, setSelectedSltCode] = useState<string | null>(() => {
        const value = searchParams.get("slt_code");
        return value && value !== "null" ? value : null;
    });
    const [loanTypes, setLoanTypes] = useState<ReturnType<typeof getCollectionLoanTypeOptions>>([]);
    const [isLoanTypesLoading, setIsLoanTypesLoading] = useState(true);
    const [loanTypesError, setLoanTypesError] = useState(false);

    const [branches, setBranches] = useState<BranchCardData[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [hasError, setHasError] = useState(false);
    const defaultMonth = initialYear === currentYear ? dayjs().month() : 0;
    const [selectedMonthRange, setSelectedMonthRange] = useState<[number, number]>(() => getCollectionMonthRange(searchParams.get("month"), defaultMonth));
    const monthParam = useMemo(() => getRangeMonthParam(selectedMonthRange), [selectedMonthRange]);
    const monthsDivisor = useMemo(
        () => getMonthsDivisorForRange(selectedMonthRange),
        [selectedMonthRange]
    );

    useEffect(() => {
        let ignore = false;
        const controller = new AbortController();
        axios.get<{ error: boolean; data: CollectionLoanType[] }>(
            `${import.meta.env.VITE_IACCS_API_BASE_URL}/api/external/lookup/sltypes`,
            { headers: { "x-external-platform": "erp" }, signal: controller.signal }
        ).then((response) => {
            if (ignore) return;
            if (response.data.error || !Array.isArray(response.data.data)) throw new Error("Unable to load loan types");
            setLoanTypes(getCollectionLoanTypeOptions(response.data.data));
        }).catch(() => {
            if (!ignore) setLoanTypesError(true);
        }).finally(() => {
            if (!ignore) setIsLoanTypesLoading(false);
        });
        return () => { ignore = true; controller.abort(); };
    }, []);

    useEffect(() => {
        const params = new URLSearchParams(searchParams);
        params.set("year", String(selectedYear));
        params.set("month", monthParam);
        params.set("slt_code", selectedSltCode ?? "null");
        if (params.toString() !== searchParams.toString()) setSearchParams(params, { replace: true });
    }, [selectedYear, monthParam, selectedSltCode, searchParams, setSearchParams]);

    useEffect(() => {
        let ignore = false;
        const controller = new AbortController();

        const fetchCollectionBranchData = async () => {
            setIsLoading(true);
            setHasError(false);

            try {
                const response = await axios.get<CollectionBranchResponse>(
                    `${import.meta.env.VITE_IACCS_API_BASE_URL}/api/external/iaccs-monitoring/billing/department`,
                    {
                        params: getCollectionBillingParams(selectedYear, monthParam, selectedSltCode),
                        signal: controller.signal,
                    }
                );

                if (ignore) {
                    return;
                }

                const branchMap = new Map<
                    string,
                    {
                        branchTotal: number;
                        branchBilled: number;
                        branchCashPayment: number;
                        branchNonCashPayment: number;
                        satellites: Map<string, { paid: number; billed: number; geos: string[] }>;
                    }
                >();

                const apiBranches = Array.isArray(response.data?.data?.branches) ? response.data.data.branches : [];

                apiBranches.forEach((branch) => {
                    const branchName = branch.branch;
                    const existingBranch = branchMap.get(branchName) ?? {
                        branchTotal: 0,
                        branchBilled: 0,
                        branchCashPayment: 0,
                        branchNonCashPayment: 0,
                        satellites: new Map<string, { paid: number; billed: number; geos: string[] }>(),
                    };

                    existingBranch.branchTotal += Math.abs(getPaidAmount(branch));
                    existingBranch.branchBilled += Math.abs(Number(branch.total_billed ?? 0));
                    existingBranch.branchCashPayment += Math.abs(Number(branch.total_cash_payment ?? 0));
                    existingBranch.branchNonCashPayment += Math.abs(Number(branch.total_non_cash_payment ?? 0));

                    getCollectionDepartmentTotals([branch]).forEach((department, departmentName) => {
                        const currentTotal = existingBranch.satellites.get(departmentName) ?? {
                            paid: 0,
                            billed: 0,
                            geos: [],
                        };
                        existingBranch.satellites.set(departmentName, {
                            billed: currentTotal.billed + department.billed,
                            paid: currentTotal.paid + department.paid,
                            geos: [...new Set([...currentTotal.geos, ...department.geos])],
                        });
                    });

                    branchMap.set(branchName, existingBranch);
                });

                const mappedBranches = Array.from(branchMap.entries())
                    .map(([branchName, branchData]) => {
                        const sortedSatellites = Array.from(branchData.satellites.entries())
                            .map(([satelliteName, satelliteTotals]) => ({
                                satellite_name: satelliteName,
                                satellite_total: satelliteTotals.paid,
                                satellite_billed: satelliteTotals.billed,
                                geos: satelliteTotals.geos,
                            }))
                            .sort((a, b) => b.satellite_total - a.satellite_total);

                        const staffs: Staff[] =
                            sortedSatellites.length > 0
                                ? sortedSatellites.map((satellite, index) => ({
                                      id: `${branchName}-${satellite.satellite_name}-${index}`,
                                      name: satellite.satellite_name,
                                      tasks: Number(satellite.satellite_total ?? 0),
                                      taskCompleted: Number(satellite.satellite_billed ?? 0),
                                      replenishmentDays: 0,
                                      status: getStatusByPerformance(
                                          Number(satellite.satellite_total ?? 0),
                                          Number(satellite.satellite_billed ?? 0)
                                      ),
                                      geos: satellite.geos,
                                  }))
                                : [
                                      {
                                          id: `${branchName}-no-satellite`,
                                          name: "N/A",
                                          tasks: 0,
                                          taskCompleted: 0,
                                          replenishmentDays: 0,
                                          status: "good",
                                          geos: [],
                                      },
                                  ];

                        return {
                            branchName,
                            branchTotal: branchData.branchTotal,
                            branchBilled: branchData.branchBilled,
                            branchCashPayment: branchData.branchCashPayment,
                            branchNonCashPayment: branchData.branchNonCashPayment,
                            topSatellite: sortedSatellites[0]?.satellite_name ?? "N/A",
                            staffs,
                        };
                    })
                    .sort((a, b) => b.branchTotal - a.branchTotal)
                    .map((branch, index) => ({
                        id: index + 1,
                        title: branch.branchName,
                        subtitle: "Total Collection",
                        value: branch.branchTotal.toLocaleString(),
                        percentage: getCollectionEfficiencyPercent(
                            branch.branchTotal,
                            branch.branchBilled
                        ),
                        percentageColor: getPercentageColor(index),
                        subtitleValue: branch.branchBilled.toLocaleString(),
                        totalCashPaymentValue: branch.branchCashPayment.toLocaleString(),
                        totalNonCashPaymentValue: branch.branchNonCashPayment.toLocaleString(),
                        topStaffLabel: "Most Active Department",
                        topStaffName: branch.topSatellite,
                        staffs: branch.staffs,
                        type: "tasks" as const,
                        branchName: branch.branchName,
                        selectedYear,
                        selectedMonthLabel: monthParam,
                    }));

                setBranches(mappedBranches);
            } catch {
                if (!ignore) {
                    setBranches([]);
                    setHasError(true);
                }
            } finally {
                if (!ignore) {
                    setIsLoading(false);
                }
            }
        };

        fetchCollectionBranchData();

        return () => {
            ignore = true;
            controller.abort();
        };
    }, [monthParam, monthsDivisor, selectedYear, selectedSltCode]);

    useEffect(() => {
        setSelectedMonthRange((currentRange) => {
            const fallbackMonth = selectedYear === currentYear ? dayjs().month() : 0;

            if (selectedYear === currentYear) {
                const clampedEnd = Math.min(currentRange[1], dayjs().month());
                const clampedStart = Math.min(currentRange[0], clampedEnd);
                return [clampedStart, clampedEnd];
            }

            if (currentRange[0] === currentRange[1] && currentRange[0] === fallbackMonth) {
                return [fallbackMonth, fallbackMonth];
            }

            return currentRange;
        });
    }, [currentYear, selectedYear]);

    const selectedRangeValue = useMemo<[Dayjs, Dayjs]>(
        () => [
            dayjs().year(selectedYear).month(selectedMonthRange[0]).startOf("month"),
            dayjs().year(selectedYear).month(selectedMonthRange[1]).startOf("month"),
        ],
        [selectedMonthRange, selectedYear]
    );

    const handleRangeChange = (dates: null | [Dayjs | null, Dayjs | null]) => {
        if (!dates || !dates[0] || !dates[1]) {
            return;
        }

        const rangeYear = dates[0].year();
        const startMonth = dates[0].month();
        const endMonth = dates[1].month();

        setSelectedYear(rangeYear);
        setSelectedMonthRange(startMonth <= endMonth ? [startMonth, endMonth] : [endMonth, startMonth]);
    };

    const content = useMemo(() => {
        if (isLoading) {
            return (
                <div className="rounded-sm border border-gray-300 bg-white px-6 py-16 shadow-sm">
                    <div className="flex items-center justify-center">
                        <Spin size="large" />
                    </div>
                </div>
            );
        }

        if (hasError) {
            return (
                <div className="rounded-sm border border-red-200 bg-red-50 px-6 py-10 text-center text-sm text-red-600 shadow-sm">
                    Unable to load collection data for {selectedYear}.
                </div>
            );
        }

        if (branches.length === 0) {
            return (
                <div className="rounded-sm border border-gray-300 bg-white px-6 py-10 text-center text-sm text-gray-500 shadow-sm">
                    No collection branch data available for {selectedYear}.
                </div>
            );
        }

        return (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {branches.map((branch) => (
                    <MetricCardCollection
                        key={branch.id}
                        title={branch.title}
                        subtitle={branch.subtitle}
                        value={branch.value}
                        percentage={branch.percentage}
                        percentageColor={branch.percentageColor}
                        subtitleValue={branch.subtitleValue}
                        totalCashPaymentValue={branch.totalCashPaymentValue}
                        totalNonCashPaymentValue={branch.totalNonCashPaymentValue}
                        topStaffLabel={branch.topStaffLabel}
                        topStaffName={branch.topStaffName}
                        staffs={branch.staffs}
                        type={branch.type}
                        branchName={branch.branchName}
                        selectedYear={branch.selectedYear}
                        selectedMonthLabel={branch.selectedMonthLabel}
                        selectedSltCode={selectedSltCode}
                    />
                ))}
            </div>
        );
    }, [branches, hasError, isLoading, selectedYear, selectedSltCode]);

    return (
        <ProtectedRoute>
            <ConfigProvider
                theme={{
                    token: {
                        colorPrimary: "#1890ff",
                        borderRadius: 4,
                    },
                }}
            >
                <div className="flex h-screen bg-[#f3f4f6] overflow-hidden">
                    <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
                        <header className="bg-[#1890ff] px-0 flex items-center justify-between h-14 sticky top-0 z-50 shadow-md">
                            <div className="flex items-center">
                                <div className="flex items-center h-14">
                                    <a href="/landing-page" className="h-full">
                                        <button className="h-full px-6 flex items-center justify-center hover:bg-blue-600 transition-colors border-r border-blue-400 bg-blue-700">
                                            <Home className="text-white w-5 h-5" />
                                        </button>
                                    </a>
                                    <a href="/performancereport" className="h-full">
                                        <button className="h-full px-6 flex items-center justify-center hover:bg-blue-600 transition-colors border-r border-blue-400">
                                            <ArrowLeftFromLine className="text-white w-5 h-5" />
                                        </button>
                                    </a>
                                </div>
                            </div>
                            <div className="flex items-center px-6 gap-4">
                                <div className="hidden md:flex flex-col items-end text-white leading-tight">
                                    <span className="text-xs font-bold">CFI Management System</span>
                                    <span className="text-[10px] opacity-80">Online</span>
                                </div>
                                <Avatar src="/img/cfi-circle.png" />
                            </div>
                        </header>

                        <main className="p-6 space-y-8">
                            <section>
                                <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                                    <h2 className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">
                                        Collections by Branches
                                    </h2>
                                    <div className="flex flex-wrap items-end gap-3">
                                        <div className="flex flex-col gap-1">
                                            <label htmlFor="collection-loan-type" className="text-xs text-gray-500">Loan type</label>
                                            <Select
                                                id="collection-loan-type"
                                                showSearch
                                                optionFilterProp="label"
                                                value={selectedSltCode ?? "all"}
                                                onChange={(value: string) => setSelectedSltCode(value === "all" ? null : value)}
                                                loading={isLoanTypesLoading}
                                                className="w-72 max-w-full"
                                                options={[
                                                    { value: "all", label: "All loan types" },
                                                    ...(selectedSltCode && !loanTypes.some((option) => option.value === selectedSltCode)
                                                        ? [{ value: selectedSltCode, label: `SLT ${selectedSltCode}` }] : []),
                                                    ...loanTypes,
                                                ]}
                                            />
                                            {loanTypesError && <span role="alert" className="text-xs text-red-600">Loan types could not be loaded. Refresh to retry.</span>}
                                        </div>
                                        <div className="flex flex-col gap-1">
                                        <span className="text-xs text-gray-500">Period</span>
                                        <DatePicker.RangePicker
                                            picker="month"
                                            allowClear={false}
                                            value={selectedRangeValue}
                                            onChange={handleRangeChange}
                                            className="self-start md:self-auto"
                                        />
                                        </div>
                                    </div>
                                </div>
                                {content}
                            </section>
                        </main>
                    </div>

                    <BranchTopRightSider
                        selectedYear={selectedYear}
                        selectedMonthRange={selectedMonthRange}
                        selectedSltCode={selectedSltCode}
                        useBillingBranchApi
                        metricLabel="collection"
                    />
                </div>
            </ConfigProvider>
        </ProtectedRoute>
    );
}
