# ☕ WebGameChill - Rainy Lofi Cyber Cafe

Chào mừng đến với **WebGameChill**, một không gian quán cà phê Cyberpunk Lofi thư giãn, nơi bạn có thể hòa mình vào tiếng mưa rơi, thưởng thức âm nhạc và thử thách bản thân với hệ thống "Barista Node" gồm 20 mini-game độc đáo.

## 🌟 Tính Năng Nổi Bật

### 1. 🌧️ Chill Mode (Giao diện chính)
- **Window View:** Hiệu ứng mưa rơi full-màn hình trên cửa kính quán cà phê, tạo cảm giác ấm cúng, thư giãn.
- **Audio Player:** Hệ thống âm thanh tích hợp sẵn với tiếng mưa (Rain SFX) và nhạc nền Lofi (Music), có thể điều chỉnh âm lượng riêng biệt.
- **Cyber Tablet (Youtube Widget):** Một máy tính bảng ảo cho phép bạn tìm kiếm và phát nhạc trực tiếp từ Youtube ngay trong game.

### 2. 🕹️ Barista Node (Hệ thống Mini-game)
Thanh công cụ bên trái (tự động ẩn/hiện) chứa 20 giao thức trò chơi được chia làm 2 nhóm:

#### 🟢 Core Decode Protocols (Tư duy & Logic)
1.  **Binary Pouring:** Pha chế cafe bằng mã nhị phân (0 & 1).
2.  **Sequence Memory:** Ghi nhớ chuỗi công thức pha chế.
3.  **Hydraulic Flow:** Đào đất để dẫn dòng cà phê vào ly (phong cách Where's My Water).
4.  **Ingredient Catch:** Hứng nguyên liệu rơi, tránh rác và lỗi.
5.  **Perfect Pressure:** Căn thời gian chuẩn xác để nén cafe.
6.  **Layer Stacker:** Xếp tầng layer đồ uống sao cho khít nhất.
7.  **Virus Slasher:** Chém diệt virus, tránh chém nhầm dữ liệu tốt.
8.  **Shadow Match:** Xoay khối 3D để khớp với bóng in trên tường.
9.  **Bit-Drop Puzzle:** Xếp các khối bit (0/1) để giải phóng bộ nhớ.
10. **The Final Bridge:** Xây cầu dữ liệu để vượt qua vực thẳm.

#### 🟣 Entertainment Protocols (Giải trí)
11. **Cyber Snake:** Rắn săn hạt cafe phong cách Neon.
12. **Barista Tic-Tac-Toe:** Cờ caro phiên bản Cafe vs Sữa.
13. **Ingredient Match:** Tìm cặp giống nhau (Pikachu).
14. **Wood Block Puzzle:** Xếp gạch vào lưới 8x8.
15. **Fruit Barista Slasher:** Chém hoa quả làm nước ép.
16. **Tetris OS:** Xếp gạch cổ điển.
17. **2048 Coffee:** Ghép số để tạo ra hạt cafe thượng hạng.
18. **Minesweeper Decoder:** Dò mìn phong cách Hacker.
19. **Flappy Cup:** Điều khiển ly cafe bay qua chướng ngại vật.
20. **Breakout Barista:** Hứng bóng phá gạch.

### 🎮 CHI TIẾT VẬN HÀNH: GIAO THỨC 3 - HYDRAULIC FLOW
Thay vì nối dây điện, mục tiêu của bạn là dẫn dòng Cà phê đặc biệt từ bồn chứa đi qua các chướng ngại vật để đổ đầy vào chiếc ly của khách hàng.
1. **Cơ chế cốt lõi (Core Mechanics):**
   - **Đào đất (Deformable Terrain):** Sử dụng chuột để "vẽ" xóa đi các mảng đất để tạo đường hầm cho chất lỏng chảy qua.
   - **Vật lý chất lỏng (Liquid Physics):** Chất lỏng được tạo ra từ hàng trăm hạt tròn nhỏ (particles) có tính chất va chạm, trọng lực và độ nhớt.
   - **Màn chơi:** 10 màn chơi với độ khó tăng dần về địa hình và vị trí ly.
2. **Cách thắng & Thua:**
   - **Điều kiện thắng:** Đổ đầy ly cà phê đạt đến vạch định mức (Target Fill).
   - **Điều kiện thua:** Không còn đủ hạt cà phê để đổ đầy ly (chảy ra ngoài hoặc kẹt).

## 🎮 Hướng Dẫn Điều Khiển

Hệ thống hỗ trợ cả hai tay để thuận tiện nhất cho người chơi:

- **Di chuyển / Điều hướng:**
  - Tay trái: `W`, `A`, `S`, `D`
  - Tay phải: `Arrow Up`, `Left`, `Down`, `Right`
- **Hành động (Nhảy / Chọn / Xoay):**
  - `Space`, `Enter` hoặc `Click chuột`.

## 🛠️ Công Nghệ Sử Dụng (Tech Stack)

### Frontend (Client)
- **Core:** React 19, Vite.
- **Styling:** Styled-components (CSS-in-JS), Framer Motion (Animations).
- **Audio:** Howler.js (Quản lý âm thanh chuyên nghiệp).
- **Graphics:** HTML5 Canvas API (cho các game hiệu năng cao).

### Backend (Server)
- **Runtime:** Node.js.
- **Framework:** Express.js.
- **Real-time:** Socket.io (Hỗ trợ tương tác thời gian thực).
- **Database:** MongoDB (Mongoose ODM).

## 🚀 Cài Đặt & Chạy Dự Án

### Yêu cầu
- Node.js (v14 trở lên).
- MongoDB (đang chạy local hoặc cloud).

### Các bước thực hiện

1.  **Clone dự án:**
    ```bash
    git clone <repository-url>
    cd webgamechill
    ```

2.  **Cài đặt dependencies:**
    *   **Server:**
        ```bash
        cd server
        npm install
        ```
    *   **Client:**
        ```bash
        cd client
        npm install
        ```

3.  **Cấu hình môi trường:**
    - Tạo file `server/.env` (nếu chưa có) và cấu hình `MONGO_URI`.

4.  **Chạy dự án:**
    - Mở 2 terminal riêng biệt:
    
    *   **Terminal 1 (Server):**
        ```bash
        cd server
        npm run dev
        ```
    
    *   **Terminal 2 (Client):**
        ```bash
        cd client
        npm run dev
        ```

5.  **Truy cập:**
    - Mở trình duyệt và vào: `http://localhost:5173`

## 📂 Cấu Trúc Thư Mục

```
webgamechill/
├── client/                 # React Frontend
│   ├── public/assets/      # Tài nguyên tĩnh (Ảnh, Âm thanh)
│   ├── src/
│   │   ├── components/
│   │   │   ├── BaristaNode/  # 20 Mini-games components
│   │   │   ├── WindowView.jsx # Màn hình chính (Mưa)
│   │   │   ├── AudioPlayer.jsx # Máy phát nhạc
│   │   │   └── ...
│   │   ├── context/        # React Context (Socket)
│   │   └── ...
├── server/                 # Express Backend
│   ├── models/             # Database Models
│   └── index.js            # Entry point
└── README.md               # Tài liệu dự án
```

---
*Dự án được phát triển với niềm đam mê Code & Coffee.* ☕💻
