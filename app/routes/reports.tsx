import { Button, Card, ConfigProvider, Layout, Tag, Typography } from "antd";
import {
  BarChart3,
  Boxes,
  CircleDollarSign,
  FileBarChart,
  FileText,
  UsersRound,
  Workflow,
} from "lucide-react";
import { useNavigate } from "@remix-run/react";
import type { ReactNode } from "react";
import { ProtectedRoute } from "~/components/ProtectedRoute";

const { Content } = Layout;
const { Text, Title } = Typography;

interface ReportOption {
  title: string;
  description: string;
  icon: ReactNode;
  path?: string;
  status: "Available";
  available: boolean;
}

const reportOptions: ReportOption[] = [
  {
    title: "Performance Report",
    description: "Open operational performance reports for membership, loan release, collection, and personnel metrics.",
    icon: <BarChart3 className="h-8 w-8" />,
    path: "/performancereport",
    status: "Available",
    available: true,
  },
  {
    title: "Asset Management Report",
    description: "Open inventory asset reporting and export tools.",
    icon: <Boxes className="h-8 w-8" />,
    path: "/inventory/reports/custom-asset-report",
    status: "Available",
    available: true,
  },
  {
    title: "Budget Monitoring Report",
    description: "Open budget history, approvals, allocations, and utilization reporting.",
    icon: <CircleDollarSign className="h-8 w-8" />,
    path: "/budget/report",
    status: "Available",
    available: true,
  },
  {
    title: "Workflow Metric Report",
    description: "Open workflow history, request activity, status tracking, and exports.",
    icon: <Workflow className="h-8 w-8" />,
    path: "/workflow/report",
    status: "Available",
    available: true,
  },
  {
    title: "Personnel Report",
    description: "Open personnel activity, branch performance, and staff reporting.",
    icon: <UsersRound className="h-8 w-8" />,
    path: "/personnel",
    status: "Available",
    available: true,
  },
  {
    title: "Collection Report",
    description: "Open collection, billing, branch, and LGU drilldown reporting.",
    icon: <FileBarChart className="h-8 w-8" />,
    path: "/collections",
    status: "Available",
    available: true,
  },
];

export default function ReportsPage() {
  const navigate = useNavigate();

  return (
    <ProtectedRoute>
      <ConfigProvider
        theme={{
          token: {
            colorPrimary: "#1890ff",
            borderRadius: 6,
          },
        }}
      >
        <Layout className="min-h-screen bg-[#ecf0f1]">
          <Content className="p-4 sm:p-6">
            <div className="mx-auto max-w-7xl">
              <div className="mb-6 flex flex-col gap-2">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-md bg-blue-600 text-white">
                    <FileText className="h-6 w-6" />
                  </div>
                  <div>
                    <Title level={3} className="!m-0 !text-slate-800">
                      Reports
                    </Title>
                    <Text className="text-slate-500">
                      Choose a report to open.
                    </Text>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                {reportOptions.map((report) => (
                  <Card
                    key={report.title}
                    className="h-full border border-slate-200 shadow-sm"
                    bodyStyle={{ height: "100%", padding: 20 }}
                  >
                    <div className="flex h-full flex-col">
                      <div className="mb-5 flex items-start justify-between gap-4">
                        <div
                          className={`flex h-14 w-14 items-center justify-center rounded-md ${
                            report.available
                              ? "bg-blue-50 text-blue-600"
                              : "bg-slate-100 text-slate-400"
                          }`}
                        >
                          {report.icon}
                        </div>
                        <Tag color={report.available ? "blue" : "default"} className="m-0">
                          {report.status}
                        </Tag>
                      </div>

                      <Title level={4} className="!mb-2 !text-slate-800">
                        {report.title}
                      </Title>
                      <Text className="min-h-[48px] text-slate-500">
                        {report.description}
                      </Text>

                      <div className="mt-6 flex items-center gap-2">
                        <Button
                          type="primary"
                          onClick={() => report.path && navigate(report.path)}
                          className="w-full font-semibold"
                        >
                          Open Report
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          </Content>
        </Layout>
      </ConfigProvider>
    </ProtectedRoute>
  );
}
