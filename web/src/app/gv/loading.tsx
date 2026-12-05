// Hiện ngay khi bấm chuyển trang, trong lúc server đang lấy dữ liệu
export default function Loading() {
  return (
    <div className="loading" role="status" aria-live="polite">
      <span className="dots"><i /><i /><i /></span>
      Đang tải…
    </div>
  );
}
