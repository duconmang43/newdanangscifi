/**
 * 94 đơn vị hành chính TP Đà Nẵng mới (sau sáp nhập 1/7/2025)
 * Nguồn: bando.danang.gov.vn — Nghị quyết 1659/NQ-UBTVQH15
 * Không còn cấp quận/huyện
 */

export interface CityZone {
  name: string;
  label: string;
  type: 'phuong' | 'xa' | 'dacKhu' | 'all';
  lat: number;
  lon: number;
  d: number;
  pop?: number;
  area?: number;
  desc: string;
}

export const ZONES: CityZone[] = [
  { name: 'Toàn TP Đà Nẵng', label: 'TOÀN THÀNH PHỐ', type: 'all', lat: 15.85, lon: 108.05, d: 0.55, pop: 3065628, area: 11859.59, desc: '94 đơn vị hành chính — 23 phường · 70 xã · 1 đặc khu' },

  // ── 23 PHƯỜNG ──
  { name: 'Phường Hải Châu', label: 'P. HẢI CHÂU', type: 'phuong', lat: 16.067, lon: 108.22, d: 0.025, desc: 'Trung tâm TP — sáp nhập từ Thanh Bình, Thuận Phước, Thạch Thang, Phước Ninh' },
  { name: 'Phường Thanh Khê', label: 'P. THANH KHÊ', type: 'phuong', lat: 16.067, lon: 108.185, d: 0.025, desc: 'Sáp nhập từ Xuân Hà, Chính Gián, Thạc Gián, Thanh Khê Tây/Đông' },
  { name: 'Phường Sơn Trà', label: 'P. SƠN TRÀ', type: 'phuong', lat: 16.11, lon: 108.25, d: 0.04, desc: 'Bán đảo Sơn Trà — sáp nhập từ Thọ Quang, Nại Hiên Đông, Mân Thái' },
  { name: 'Phường An Hải', label: 'P. AN HẢI', type: 'phuong', lat: 16.065, lon: 108.235, d: 0.02, desc: 'Bờ đông sông Hàn — sáp nhập từ Phước Mỹ, An Hải Bắc/Nam' },
  { name: 'Phường An Khê', label: 'P. AN KHÊ', type: 'phuong', lat: 16.045, lon: 108.20, d: 0.02, desc: 'Sáp nhập từ Hòa An, Hòa Phát, An Khê' },
  { name: 'Phường An Thắng', label: 'P. AN THẮNG', type: 'phuong', lat: 16.047, lon: 108.24, d: 0.015, desc: 'Phường đô thị đông nam' },
  { name: 'Phường Ngũ Hành Sơn', label: 'P. NGŨ HÀNH SƠN', type: 'phuong', lat: 15.99, lon: 108.265, d: 0.03, desc: 'Non Nước — sáp nhập từ Mỹ An, Khuê Mỹ, Hòa Hải, Hòa Quý' },
  { name: 'Phường Hòa Cường', label: 'P. HÒA CƯỜNG', type: 'phuong', lat: 16.035, lon: 108.215, d: 0.02, desc: 'Sáp nhập từ Bình Thuận, Hòa Thuận Tây, Hòa Cường Bắc/Nam' },
  { name: 'Phường Hòa Khánh', label: 'P. HÒA KHÁNH', type: 'phuong', lat: 16.065, lon: 108.145, d: 0.03, desc: 'KCN Hòa Khánh — sáp nhập từ Hòa Khánh Nam, Hòa Minh, Hòa Sơn' },
  { name: 'Phường Hòa Xuân', label: 'P. HÒA XUÂN', type: 'phuong', lat: 16.01, lon: 108.22, d: 0.02, desc: 'Khu đô thị sinh thái phía nam' },
  { name: 'Phường Cẩm Lệ', label: 'P. CẨM LỆ', type: 'phuong', lat: 16.02, lon: 108.20, d: 0.025, pop: 78837, area: 14.05, desc: 'Phường đô thị trung tâm' },
  { name: 'Phường Liên Chiểu', label: 'P. LIÊN CHIỂU', type: 'phuong', lat: 16.085, lon: 108.14, d: 0.035, desc: 'Phường đô thị phía bắc, gần đèo Hải Vân' },
  { name: 'Phường Hội An', label: 'P. HỘI AN', type: 'phuong', lat: 15.88, lon: 108.33, d: 0.025, desc: 'Phố cổ Hội An — Di sản thế giới UNESCO' },
  { name: 'Phường Hội An Đông', label: 'P. HỘI AN ĐÔNG', type: 'phuong', lat: 15.88, lon: 108.35, d: 0.02, desc: 'Phường phía đông Hội An' },
  { name: 'Phường Hội An Tây', label: 'P. HỘI AN TÂY', type: 'phuong', lat: 15.88, lon: 108.31, d: 0.02, desc: 'Phường phía tây Hội An' },
  { name: 'Phường Tam Kỳ', label: 'P. TAM KỲ', type: 'phuong', lat: 15.57, lon: 108.48, d: 0.035, desc: 'Trung tâm cũ tỉnh Quảng Nam' },
  { name: 'Phường Điện Bàn Bắc', label: 'P. ĐIỆN BÀN BẮC', type: 'phuong', lat: 15.92, lon: 108.22, d: 0.025, pop: 30780, area: 36.39, desc: 'Phường Điện Bàn Bắc' },
  { name: 'Phường Điện Bàn Đông', label: 'P. ĐIỆN BÀN ĐÔNG', type: 'phuong', lat: 15.90, lon: 108.27, d: 0.025, desc: 'Phường ven biển Điện Bàn' },
  { name: 'Phường Điện Bàn Tây', label: 'P. ĐIỆN BÀN TÂY', type: 'phuong', lat: 15.90, lon: 108.19, d: 0.025, desc: 'Phường phía tây Điện Bàn' },
  { name: 'Phường Đồng Dương', label: 'P. ĐỒNG DƯƠNG', type: 'phuong', lat: 15.82, lon: 108.37, d: 0.025, desc: 'Di tích Chăm Pa nổi tiếng' },
  { name: 'Phường Đông Giang', label: 'P. ĐÔNG GIANG', type: 'phuong', lat: 15.97, lon: 107.85, d: 0.06, desc: 'Phường miền núi phía tây bắc' },
  { name: 'Phường Đức Phú', label: 'P. ĐỨC PHÚ', type: 'phuong', lat: 15.43, lon: 108.62, d: 0.03, desc: 'Phường phía nam — KKT mở Chu Lai' },

  // ── XÃ TIÊU BIỂU ──
  { name: 'Xã Hòa Vang', label: 'X. HÒA VANG', type: 'xa', lat: 15.98, lon: 108.10, d: 0.06, desc: 'Vùng nông thôn phía tây nội thành' },
  { name: 'Xã Hòa Tiến', label: 'X. HÒA TIẾN', type: 'xa', lat: 15.97, lon: 108.18, d: 0.03, desc: 'Xã nông thôn ngoại ô' },
  { name: 'Xã Bà Nà', label: 'X. BÀ NÀ', type: 'xa', lat: 15.99, lon: 108.00, d: 0.05, pop: 25267, area: 136.41, desc: 'Bà Nà Hills — Sun World' },
  { name: 'Xã Hải Vân', label: 'X. HẢI VÂN', type: 'xa', lat: 16.15, lon: 108.09, d: 0.04, desc: 'Đèo Hải Vân — ranh giới Thừa Thiên Huế' },
  { name: 'Xã Đại Lộc', label: 'X. ĐẠI LỘC', type: 'xa', lat: 15.87, lon: 108.07, d: 0.06, desc: 'Sông Vu Gia' },
  { name: 'Xã Duy Xuyên', label: 'X. DUY XUYÊN', type: 'xa', lat: 15.77, lon: 108.18, d: 0.05, desc: 'Thánh Địa Mỹ Sơn' },
  { name: 'Xã Gò Nổi', label: 'X. GÒ NỔI', type: 'xa', lat: 15.86, lon: 108.27, d: 0.03, desc: 'Vùng đất lịch sử' },
  { name: 'Xã Duy Nghĩa', label: 'X. DUY NGHĨA', type: 'xa', lat: 15.83, lon: 108.38, d: 0.03, desc: 'Xã ven biển' },
  { name: 'Xã Nam Phước', label: 'X. NAM PHƯỚC', type: 'xa', lat: 15.82, lon: 108.23, d: 0.03, desc: 'Ngã ba sông Thu Bồn' },
  { name: 'Xã Núi Thành', label: 'X. NÚI THÀNH', type: 'xa', lat: 15.41, lon: 108.66, d: 0.06, desc: 'KKT mở Chu Lai' },
  { name: 'Xã Tam Anh', label: 'X. TAM ANH', type: 'xa', lat: 15.44, lon: 108.58, d: 0.03, desc: 'Phía nam TP Đà Nẵng' },
  { name: 'Xã Tam Mỹ', label: 'X. TAM MỸ', type: 'xa', lat: 15.38, lon: 108.55, d: 0.04, desc: 'Vùng nông thôn biển' },
  { name: 'Xã Quế Sơn', label: 'X. QUẾ SƠN', type: 'xa', lat: 15.72, lon: 108.28, d: 0.05, desc: 'Vùng trung du' },
  { name: 'Xã Thăng Bình', label: 'X. THĂNG BÌNH', type: 'xa', lat: 15.70, lon: 108.42, d: 0.05, desc: 'Ven biển trung bộ' },
  { name: 'Xã Hiệp Đức', label: 'X. HIỆP ĐỨC', type: 'xa', lat: 15.57, lon: 108.15, d: 0.06, desc: 'Miền núi Hiệp Đức' },
  { name: 'Xã Phú Ninh', label: 'X. PHÚ NINH', type: 'xa', lat: 15.53, lon: 108.42, d: 0.05, desc: 'Hồ Phú Ninh' },
  { name: 'Xã Tiên Phước', label: 'X. TIÊN PHƯỚC', type: 'xa', lat: 15.50, lon: 108.30, d: 0.05, desc: 'Trung du Tiên Phước' },
  { name: 'Xã Nông Sơn', label: 'X. NÔNG SƠN', type: 'xa', lat: 15.72, lon: 108.05, d: 0.05, desc: 'Vùng núi sông Thu Bồn' },
  { name: 'Xã Nam Giang', label: 'X. NAM GIANG', type: 'xa', lat: 15.70, lon: 107.65, d: 0.12, desc: 'Giáp biên giới Lào' },
  { name: 'Xã Tây Giang', label: 'X. TÂY GIANG', type: 'xa', lat: 15.90, lon: 107.55, d: 0.10, desc: 'Vùng cao nhất TP Đà Nẵng' },
  { name: 'Xã Phước Hiệp', label: 'X. PHƯỚC HIỆP', type: 'xa', lat: 15.52, lon: 107.80, d: 0.08, desc: 'Vùng núi phía tây' },
  { name: 'Xã Trà My', label: 'X. TRÀ MY', type: 'xa', lat: 15.35, lon: 108.25, d: 0.08, desc: 'Rừng nguyên sinh' },

  // ── ĐẶC KHU ──
  { name: 'Đặc khu Hoàng Sa', label: 'ĐK. HOÀNG SA', type: 'dacKhu', lat: 16.50, lon: 112.00, d: 0.15, desc: 'Quần đảo Hoàng Sa — Chủ quyền Việt Nam' },
];

// Group indices for dropdown
export const ZONE_GROUPS = [
  { label: '── TOÀN THÀNH PHỐ ──', start: 0, end: 1 },
  { label: '── PHƯỜNG NỘI THÀNH ──', start: 1, end: 13 },
  { label: '── PHƯỜNG MỞ RỘNG ──', start: 13, end: 23 },
  { label: '── XÃ TIÊU BIỂU ──', start: 23, end: 41 },
  { label: '── XÃ MIỀN NÚI ──', start: 41, end: 45 },
  { label: '── ĐẶC KHU ──', start: 45, end: 46 },
];
