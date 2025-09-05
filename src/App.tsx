import React, { useMemo, useState, useEffect } from "react";

export type BillStatus = "paid" | "unpaid";

export interface Bill {
  id: string;
  name: string;
  amount: number;
  status: BillStatus;
  createdAt: number;
}

const uid = () => Math.random().toString(36).slice(2, 9);
const formatCurrency = (v: number) =>
  v.toLocaleString("vi-VN", { style: "currency", currency: "VND" });

function Header() {
  return (
    <header className="bg-yellow-500 text-white py-6 rounded-md shadow-md w-full">
      <div className="max-w-4xl mx-auto px-4 text-center">
        <h1 className="text-2xl font-semibold"> Quản Lý Hóa Đơn Tiền Điện</h1>
      </div>
    </header>
  );
}

function Badge({ status }: { status: BillStatus }) {
  return (
    <span
      className={`px-3 py-1 rounded-full text-sm font-medium ${
        status === "paid" ? "bg-blue-100 text-blue-700" : "bg-yellow-100 text-yellow-700"
      }`}
    >
      {status === "paid" ? "Đã thanh toán" : "Chưa thanh toán"}
    </span>
  );
}

function Modal({
  title,
  children,
  onClose,
  onConfirm,
}: {
  title?: string;
  children?: React.ReactNode;
  onClose: () => void;
  onConfirm: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-lg shadow-lg w-[min(480px,95%)] p-4">
        <h3 className="text-lg font-semibold">{title ?? "Xác nhận"}</h3>
        <div className="mt-3">{children}</div>
        <div className="mt-4 flex justify-end gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-md border hover:bg-gray-50"
          >
            Hủy
          </button>
          <button
            onClick={onConfirm}
            className="px-4 py-2 rounded-md bg-red-500 text-white hover:bg-red-600"
          >
            Xóa
          </button>
        </div>
      </div>
    </div>
  );
}

function AddForm({ onAdd }: { onAdd: (b: Omit<Bill, "id" | "createdAt">) => void }) {
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [status, setStatus] = useState<BillStatus>("unpaid");
  const [errors, setErrors] = useState<{ name?: string; amount?: string }>({});

  const validate = () => {
    const e: typeof errors = {};
    if (!name.trim()) e.name = "Vui lòng nhập tên chủ hộ";
    const num = Number(amount);
    if (!amount.trim() || Number.isNaN(num) || num <= 0)
      e.amount = "Vui lòng nhập số tiền hợp lệ (>0)";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (ev?: React.FormEvent) => {
    ev?.preventDefault();
    if (!validate()) return;
    const payload = { name: name.trim(), amount: Number(amount), status };
    onAdd(payload);
    setName("");
    setAmount("");
    setStatus("unpaid");
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-md shadow p-4 space-y-3 max-w-4xl mx-auto"
    >
      <h3 className="text-lg font-medium">Thêm hóa đơn mới</h3>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
        <div>
          <label className="block text-sm">Tên chủ hộ</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={`mt-1 block w-full rounded-md border px-3 py-2 ${
              errors.name ? "border-red-400" : "border-gray-200"
            }`}
            placeholder="Tên chủ hộ"
          />
          {errors.name && (
            <div className="text-red-500 text-xs mt-1">{errors.name}</div>
          )}
        </div>

        <div>
          <label className="block text-sm">Số tiền (VND)</label>
          <input
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            inputMode="numeric"
            className={`mt-1 block w-full rounded-md border px-3 py-2 ${
              errors.amount ? "border-red-400" : "border-gray-200"
            }`}
            placeholder="Ví dụ: 450000"
          />
          {errors.amount && (
            <div className="text-red-500 text-xs mt-1">{errors.amount}</div>
          )}
        </div>

        <div>
          <label className="block text-sm">Trạng thái</label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as BillStatus)}
            className="mt-1 block w-full rounded-md border px-3 py-2"
          >
            <option value="unpaid">Chưa thanh toán</option>
            <option value="paid">Đã thanh toán</option>
          </select>
        </div>
      </div>

      <div className="flex justify-end gap-2">
        <button
          type="submit"
          className="px-4 py-2 rounded-md bg-blue-600 text-white"
        >
          Thêm
        </button>
      </div>
    </form>
  );
}

function Table({
  bills,
  onDelete,
  page,
  pageSize,
  total,
  onPageChange,
}: {
  bills: Bill[];
  onDelete: (b: Bill) => void;
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (p: number) => void;
}) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  return (
    <div className="bg-white rounded-md shadow p-4 max-w-4xl mx-auto mt-4">
      <h4 className="text-md font-medium mb-3">Danh sách hóa đơn</h4>
      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="text-left">
              <th className="py-2 px-3">Tên chủ hộ</th>
              <th className="py-2 px-3">Số tiền (VND)</th>
              <th className="py-2 px-3">Trạng thái</th>
              <th className="py-2 px-3">Hành động</th>
            </tr>
          </thead>
          <tbody>
            {bills.length === 0 ? (
              <tr>
                <td colSpan={4} className="py-6 text-center text-gray-500">
                  Không có hóa đơn
                </td>
              </tr>
            ) : (
              bills.map((b) => (
                <tr key={b.id} className="border-t">
                  <td className="py-3 px-3 align-top">{b.name}</td>
                  <td className="py-3 px-3 align-top">{formatCurrency(b.amount)}</td>
                  <td className="py-3 px-3 align-top">
                    <Badge status={b.status} />
                  </td>
                  <td className="py-3 px-3 align-top">
                    <button
                      onClick={() => onDelete(b)}
                      className="px-3 py-1 border rounded-md text-sm text-red-600 hover:bg-red-50"
                    >
                      Xóa
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex items-center justify-between">
        <div className="text-sm text-gray-600">Tổng {total} bản ghi</div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => onPageChange(Math.max(1, page - 1))}
            className="px-2 py-1 rounded border"
            disabled={page === 1}
          >
            ‹
          </button>
          {Array.from({ length: totalPages }).map((_, i) => (
            <button
              key={i}
              onClick={() => onPageChange(i + 1)}
              className={`px-3 py-1 rounded border text-sm ${
                page === i + 1 ? "bg-blue-600 text-white" : ""
              }`}
            >
              {i + 1}
            </button>
          ))}
          <button
            onClick={() => onPageChange(Math.min(totalPages, page + 1))}
            className="px-2 py-1 rounded border"
            disabled={page === totalPages}
          >
            ›
          </button>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [bills, setBills] = useState<Bill[]>([]);
  const [toDelete, setToDelete] = useState<Bill | null>(null);

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);

  const addBill = (payload: Omit<Bill, "id" | "createdAt">) => {
    const b: Bill = { ...payload, id: uid(), createdAt: Date.now() };
    setBills((s) => [b, ...s]);
    setPage(1);
  };

  const removeBill = (id: string) => {
    setBills((s) => s.filter((x) => x.id !== id));
    setToDelete(null);
  };

  const total = bills.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [totalPages]);

  const sliced = useMemo(() => {
    const start = (page - 1) * pageSize;
    return bills.slice(start, start + pageSize);
  }, [bills, page, pageSize]);

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <Header />

        <AddForm onAdd={addBill} />

        <Table
          bills={sliced}
          onDelete={(b) => setToDelete(b)}
          page={page}
          pageSize={pageSize}
          total={total}
          onPageChange={(p) => setPage(p)}
        />

        <div className="max-w-4xl mx-auto mt-3 px-4 flex justify-end">
          <label className="flex items-center gap-2 text-sm">
            Bản ghi / trang:
            <select
              value={pageSize}
              onChange={(e) => setPageSize(Number(e.target.value))}
              className="ml-2 rounded border px-2 py-1"
            >
              <option value={3}>3</option>
              <option value={5}>5</option>
            </select>
          </label>
        </div>

        {toDelete && (
          <Modal
            title="Xác nhận xóa hóa đơn"
            onClose={() => setToDelete(null)}
            onConfirm={() => removeBill(toDelete.id)}
          >
            <div>
              Bạn có chắc muốn xóa hóa đơn của <strong>{toDelete.name}</strong>?
            </div>
          </Modal>
        )}
      </div>
    </div>
  );
}
