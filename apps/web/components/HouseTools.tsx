/** Tool nhà Sườn studio + thẻ giới thiệu biên tập, bày đầu trang chủ theo hồ sơ design. */
export function HouseTools() {
  return (
    <section className="sec" id="tool-nha">
      <div className="sec-h"><h2>Tool nhà Sườn studio</h2></div>
      <div className="house-grid">
        <a className="house-card" href="/about#tool-nha">
          <span className="badge">Tool nhà Sườn studio</span>
          <h3>Nhà Sao Lưu</h3>
          <p>Sao lưu iPhone về máy tính Windows, dữ liệu nằm trong tay bạn. Sắp mở bán.</p>
          <span className="go">Sắp mở bán →</span>
        </a>
        <a className="house-card" href="/about#tool-nha">
          <span className="badge">Tool nhà Sườn studio</span>
          <h3>Chữ Tay Việt</h3>
          <p>Gõ chữ, ra vở viết tay: 16 font tay có dấu tiếng Việt, giấy ô ly, viết sai gạch sửa, xuất PNG/PDF.</p>
          <span className="go">Dùng thử được ngay →</span>
        </a>
        <a className="house-card editorial-card" href="https://github.com/DayuanJiang/PecoFence/releases" target="_blank" rel="noreferrer">
          <span className="badge green">Repo Xịn giới thiệu · App của tác giả khác</span>
          <h3>PecoFence</h3>
          <p>Gom icon và file trên desktop Windows vào khung kính gọn gàng, tự xếp file mới theo luật. Chưa có tiếng Việt; bản Microsoft Store ký số cài yên tâm nhất.</p>
          <span className="go">Tải cho Windows →</span>
        </a>
      </div>
    </section>
  );
}
