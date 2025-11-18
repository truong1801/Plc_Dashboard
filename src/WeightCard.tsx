import { Card, Table, DatePicker, Button, Space, message, Select } from "antd";
import type { ColumnsType } from "antd/es/table";
import {
  SearchOutlined,
  ReloadOutlined,
  DownloadOutlined,
} from "@ant-design/icons";
import { useEffect, useState } from "react";
import type { Dayjs } from "dayjs";
import { connection } from "./SignalR";
import dayjs from "dayjs";

const { RangePicker } = DatePicker;

interface WeightRecord {
  id: number;
  value: number;
  unit: string;
  createdAt: string;
  machineId: string;
}

const WeightTable = () => {
  const [data, setData] = useState<WeightRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(false);

  const [dateRange, setDateRange] = useState<
    [Dayjs | null, Dayjs | null] | null
  >(null);
  const [machineId, setMachineId] = useState<string>("");

  const fetchData = async (isSearch = false) => {
    try {
      setLoading(true);

      let url = "http://localhost:5036/api/Plc/getdata";

      if (isSearch && dateRange && dateRange[0] && dateRange[1]) {
        const fromStr = dateRange[0].format("YYYY-MM-DDTHH:mm:ss");
        const toStr = dateRange[1].format("YYYY-MM-DDTHH:mm:ss");

        url = `http://localhost:5036/api/Plc/search?from=${fromStr}&to=${toStr}`;

        if (machineId) {
          url += `&machineId=${machineId}`;
        }
      }

      const res = await fetch(url);
      if (!res.ok) throw new Error("Lỗi gọi API");

      const json = await res.json();
      setData(json);

      if (isSearch) message.success(`Tìm thấy ${json.length} bản ghi`);
    } catch (err) {
      console.error("Lỗi:", err);
      message.error("Không thể tải dữ liệu");
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async () => {
    try {
      message.loading("Đang tạo file Excel...");

      let url = "http://localhost:5036/api/Plc/export";

      const params = new URLSearchParams();
      if (dateRange && dateRange[0] && dateRange[1]) {
        params.append("from", dateRange[0].format("YYYY-MM-DDTHH:mm:ss"));
        params.append("to", dateRange[1].format("YYYY-MM-DDTHH:mm:ss"));
      }
      if (machineId) params.append("machineId", machineId);

      const response = await fetch(`${url}?${params.toString()}`);

      if (!response.ok) throw new Error("Lỗi khi xuất file");

      const blob = await response.blob();

      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = downloadUrl;

      link.download = `BaoCao_Can_${dayjs().format("DDMMYYYY_HHmm")}.xlsx`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      message.success("Xuất file thành công!");
    } catch (error) {
      console.error(error);
      message.error("Xuất file thất bại");
    }
  };

  useEffect(() => {
    fetchData(false);
  }, []);

  useEffect(() => {
    const handler = (dataFromHub: any) => {
      const newRecord: WeightRecord = {
        id: dataFromHub.id,
        value: dataFromHub.value,
        unit: "kg",
        createdAt: dataFromHub.createdAt,
        machineId: dataFromHub.machineId ?? "Unknown",
      };
      if (dateRange === null) {
        setData((prev) => [newRecord, ...prev]);
      }
    };

    connection.on("weightUpdated", handler);
    return () => {
      connection.off("weightUpdated", handler);
    };
  }, [dateRange]);

  const columns: ColumnsType<WeightRecord> = [
    { title: "Máy", dataIndex: "machineId", width: 150 },
    {
      title: "Giá trị",
      dataIndex: "value",
      render: (value) => (
        <span style={{ fontWeight: "bold", color: "#1890ff" }}>
          {value.toFixed(2)} g
        </span>
      ),
    },
    {
      title: "Thời gian",
      dataIndex: "createdAt",
      width: 200,
      align: "right",
      render: (val) => new Date(val).toLocaleString("vi-VN"),
    },
  ];

  return (
    <div style={{ width: "100%", padding: "20px" }}>
      <Card
        title="Tra cứu dữ liệu cân"
        bordered={false}
        style={{ width: "100%" }}
      >
        <Space style={{ marginBottom: 20, flexWrap: "wrap" }}>
          <RangePicker
            showTime={{ format: "HH:mm" }}
            format="DD/MM/YYYY HH:mm"
            onChange={(dates) => setDateRange(dates as any)}
            value={dateRange}
            placeholder={["Từ ngày giờ", "Đến ngày giờ"]}
            style={{ width: 350 }}
          />

          <Select
            placeholder="Chọn máy (VD: Line 13)"
            value={machineId || undefined}
            onChange={(value) => setMachineId(value)}
            style={{ width: 200 }}
            allowClear
            options={[
              { value: "Weight_Line13", label: "Line 13" },
              //   { value: 'Weight_Line14', label: 'Line 14' },
              //   { value: 'Weight_Line15', label: 'Line 15' },
            ]}
          />

          <Button
            type="primary"
            icon={<SearchOutlined />}
            onClick={() => fetchData(true)}
            loading={loading}
          >
            Tìm kiếm
          </Button>
          <Button
            type="default"
            icon={<DownloadOutlined />}
            onClick={handleExport}
            style={{
              marginLeft: 8,
              backgroundColor: "#28a745",
              color: "white",
              borderColor: "#28a745",
            }}
          >
            Xuất Excel
          </Button>
          <Button
            icon={<ReloadOutlined />}
            onClick={() => {
              setDateRange(null);
              setMachineId("");
              fetchData(false);
            }}
          >
            Làm mới
          </Button>
        </Space>

        <Table<WeightRecord>
          rowKey="id"
          columns={columns}
          dataSource={data}
          loading={loading}
          pagination={{ pageSize: 10 }}
          scroll={{ x: 800 }}
          size="middle"
        />
      </Card>
    </div>
  );
};

export default WeightTable;
