interface CollectionPayments {
    cash_payment?: number;
    non_cash_payment?: number;
    paid?: number;
}

export interface CollectionClient extends CollectionPayments {
    client_id: number;
    client_name: string;
    contact_number?: string | null;
    email_address?: string | null;
    billed: number;
}

export interface CollectionGeo extends CollectionPayments {
    geo: string;
    billed: number;
    clients?: CollectionClient[];
}

export interface CollectionDepartment extends CollectionPayments {
    department: string;
    billed: number;
    geos?: CollectionGeo[];
}

export interface CollectionBranch {
    branch: string;
    total_billed: number;
    total_cash_payment?: number;
    total_non_cash_payment?: number;
    total_paid?: number;
    departments?: CollectionDepartment[];
}

export interface CollectionBranchResponse {
    error: boolean;
    data: {
        year: string;
        month: string | number;
        branches: CollectionBranch[];
    };
}

export const getCollectionGeoTotals = (branches: CollectionBranch[], departmentName: string) => {
    const totals = new Map<string, { geo: string; billed: number; cash_payment: number; non_cash_payment: number }>();
    branches.forEach((branch) => {
        (branch.departments ?? []).filter((department) => department.department === departmentName)
            .forEach((department) => {
                (department.geos ?? []).forEach((geo) => {
                    const current = totals.get(geo.geo) ?? { geo: geo.geo, billed: 0, cash_payment: 0, non_cash_payment: 0 };
                    totals.set(geo.geo, {
                        geo: geo.geo,
                        billed: current.billed + Math.abs(Number(geo.billed ?? 0)),
                        cash_payment: current.cash_payment + Math.abs(Number(geo.cash_payment ?? 0)),
                        non_cash_payment: current.non_cash_payment + Math.abs(Number(geo.non_cash_payment ?? 0)),
                    });
                });
            });
    });
    return Array.from(totals.values());
};

export const getCollectionClientTotals = (branches: CollectionBranch[], departmentName: string, geoName: string) => {
    const totals = new Map<number, CollectionClient>();
    branches.forEach((branch) => {
        (branch.departments ?? []).filter((department) => department.department === departmentName)
            .forEach((department) => {
                (department.geos ?? []).filter((geo) => geo.geo === geoName).forEach((geo) => {
                    (geo.clients ?? []).forEach((client) => {
                        const current = totals.get(client.client_id);
                        const contactNumber = client.contact_number?.trim() || current?.contact_number;
                        const emailAddress = client.email_address?.trim() || current?.email_address;
                        totals.set(client.client_id, {
                            client_id: client.client_id,
                            client_name: client.client_name,
                            ...(contactNumber ? { contact_number: contactNumber } : {}),
                            ...(emailAddress ? { email_address: emailAddress } : {}),
                            billed: (current?.billed ?? 0) + Math.abs(Number(client.billed ?? 0)),
                            cash_payment: (current?.cash_payment ?? 0) + Math.abs(Number(client.cash_payment ?? 0)),
                            non_cash_payment: (current?.non_cash_payment ?? 0) + Math.abs(Number(client.non_cash_payment ?? 0)),
                        });
                    });
                });
            });
    });
    return Array.from(totals.values());
};

export const getPaidAmount = (source: CollectionPayments & {
    total_cash_payment?: number;
    total_non_cash_payment?: number;
    total_paid?: number;
}) => {
    const hasCashNonCash =
        source.total_cash_payment !== undefined ||
        source.total_non_cash_payment !== undefined ||
        source.cash_payment !== undefined ||
        source.non_cash_payment !== undefined;

    if (hasCashNonCash) {
        return Number(source.total_cash_payment ?? source.cash_payment ?? 0) +
            Number(source.total_non_cash_payment ?? source.non_cash_payment ?? 0);
    }

    return Number(source.total_paid ?? source.paid ?? 0);
};

export const getCollectionDepartmentTotals = (branches: CollectionBranch[]) => {
    const totals = new Map<string, { paid: number; billed: number; geos: string[] }>();

    branches.forEach((branch) => {
        (branch.departments ?? []).forEach((department) => {
            const current = totals.get(department.department) ?? { paid: 0, billed: 0, geos: [] };
            // Department amounts already include their groupings and clients.
            // Adding child amounts here would count the same payments twice.
            totals.set(department.department, {
                paid: current.paid + Math.abs(getPaidAmount(department)),
                billed: current.billed + Math.abs(Number(department.billed ?? 0)),
                geos: [...new Set([...current.geos, ...(department.geos ?? []).map((geo) => geo.geo)])],
            });
        });
    });

    return totals;
};

/** The API requires slt_code to be present; its query string accepts literal null for all loan types. */
export const getCollectionBillingParams = (
    year: number | string,
    month: number | string,
    sltCode: number | string | null = null,
) => ({
    year: Number(year),
    month: /^\d+$/.test(String(month)) ? Number(month) : month,
    slt_code: sltCode ?? "null",
});

export interface CollectionLoanType {
    slc_code: number;
    slt_code: number;
    description: string;
    description_2?: string | null;
}

export const getCollectionLoanTypeOptions = (rows: CollectionLoanType[]) => {
    const codes = new Map<string, Set<string>>();
    rows.forEach((row) => {
        const code = String(row.slt_code);
        const labels = codes.get(code) ?? new Set<string>();
        const label = (row.description_2 || row.description || "").trim();
        if (label) labels.add(label);
        codes.set(code, labels);
    });
    return Array.from(codes, ([value, labels]) => ({
        value,
        label: labels.size ? `${[...labels].join(" / ")} (SLT ${value})` : `SLT ${value}`,
    })).sort((a, b) => Number(a.value) - Number(b.value));
};

export const getCollectionMonthRange = (month: string | null, fallbackMonth: number): [number, number] => {
    const parts = (month ?? "").split("-").map(Number);
    if (parts.length >= 1 && parts.length <= 2 && parts.every((n) => Number.isInteger(n) && n >= 1 && n <= 12)) {
        const [start, end = start] = parts;
        if (start <= end) return [start - 1, end - 1];
    }
    return [fallbackMonth, fallbackMonth];
};
