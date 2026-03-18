const plantumlEncoder = require("plantuml-encoder");
const axios = require("axios");
const fs = require("fs");
const path = require("path");

/**
 * Hàm nén code và tải ảnh về lưu vào máy
 * @param {string} pumlCode - Code PlantUML
 * @param {string} fileName - Tên file muốn lưu (ví dụ: 'diagram.png')
 */
async function savePlantUMLImage(pumlCode, fileName) {
  try {
    // 1. Encode code sang mã hash
    const encoded = plantumlEncoder.encode(pumlCode);
    const url = `http://www.plantuml.com/plantuml/png/${encoded}`;

    console.log("Đang tải ảnh từ:", url);

    // 2. Dùng axios để lấy dữ liệu ảnh dưới dạng stream
    const response = await axios({
      method: "get",
      url: url,
      responseType: "stream",
    });

    // 3. Tạo stream để ghi file vào ổ cứng
    const filePath = path.join(__dirname, fileName);
    const writer = fs.createWriteStream(filePath);

    response.data.pipe(writer);

    return new Promise((resolve, reject) => {
      writer.on("finish", () => {
        console.log(`✅ Đã lưu file thành công tại: ${filePath}`);
        resolve();
      });
      writer.on("error", reject);
    });
  } catch (error) {
    console.error("❌ Có biến rồi ní ơi:", error.message);
  }
}

// --- TEST THỬ ---
const myCode = `
@startuml
title Activity Diagram: UC-001 Đăng ký tài khoản

|Người dùng|
start
:Nhập SĐT, mật khẩu, xác nhận mật khẩu;
:Nhấn nút "Đăng ký";

|Hệ thống (FE/BE)|
if (Kiểm tra định dạng Regex?) then (Không hợp lệ)
  :Hiển thị lỗi định dạng;
  stop
else (Hợp lệ)
  :Kiểm tra SĐT đã tồn tại?;
  if (SĐT đã đăng ký?) then (Có)
    :Thông báo SĐT đã tồn tại;
    stop
  else (Chưa)
    :Hash mật khẩu với Salt (Bcrypt);
    :Lưu User (Role: "User", Status: "Chưa xác thực");
    :Gửi mã OTP qua Zalo;
    :Hiển thị thông báo đăng ký thành công;
    stop
  endif
endif
@enduml
`;

savePlantUMLImage(myCode, "output_cua_ni.png");
