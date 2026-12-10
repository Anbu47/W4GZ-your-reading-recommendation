# Cuốn sách tiếp theo đang đợi bạn — W4GZ

Quiz gợi ý sách của W4GZ. Người chơi trả lời 20 câu về việc lúc này muốn đọc để làm gì và thích chuyện kể ra sao. Kết quả là ba cuốn nên đọc tiếp theo: một cuốn kinh điển hợp với họ (kèm lý do và 2–4 cuốn đọc tiếp tuyển tay), một cuốn mới (2015–2025) ít người biết hơn, và một cuốn "phá lệ" thuộc loại khác.

Mở `index.html` qua một máy chủ web tĩnh để chơi, ví dụ `python3 -m http.server`. Trang không cần build và không dùng thư viện ngoài.

## Cấu trúc câu hỏi

Mỗi người chơi trả lời đúng 20 câu:

| Phần | Câu | Nội dung |
| --- | --- | --- |
| Mở đầu | 1–4 | Mục đích đọc, thời gian, độ khó, loại sách |
| Chọn nhánh | 5a / 5b / 5c / 5e | Lĩnh vực hoặc kiểu truyện, quyết định nhánh |
| Nhánh | 6–15 | 10 câu riêng của nhánh A, B, C, D hoặc E |
| Kết | 16–20 | Cảm giác mang theo, ngưỡng nội dung nặng, lần gần nhất đọc hết một cuốn, ngôn ngữ, điều không muốn đọc |

Người chọn "Làm mình nghĩ, nhìn đời khác đi" ở câu 1 và "Thử thách, đọc chậm mới thấm" ở câu 3 vào **nhánh Sách chuyên môn** ngay sau câu 5: 10 câu L1–L10 thay cho 10 câu của nhánh thường, rồi 5 câu kết, vẫn đủ 20 câu. Mười câu hỏi: câu hỏi họ mang theo (8 chủ đề), lĩnh vực họ học hoặc làm, gần hay khác ngành, cách sách dẫn dắt, muốn hiểu quá khứ, hiện tại hay tương lai, tiếng nói từ đâu, giọng tác giả, sức ảnh hưởng của sách, điều mang theo sau khi đọc, và quy mô. Độ khó lấy từ câu 3, không hỏi lại.

Năm nhánh: A người thật, thế giới thật (câu 5a có năm lựa chọn, trong đó "Thế giới vận hành ra sao" dành cho sách giải thích), B những kiếp người, C gay cấn, D thế giới không có thật, E kỹ năng và tư tưởng.

Người chọn "Sao cũng được" ở câu 4 sẽ trả lời câu 5c với năm lựa chọn. Nếu họ vào nhánh A hoặc E qua câu này, quiz hỏi thêm câu lĩnh vực (5a hoặc 5e) rồi 9 câu đầu của nhánh, để tổng vẫn là 20.

## Chấm điểm

- Cuốn 1 là cuốn hợp nhất trong 120 sách gốc thuộc nhánh người chơi chọn.
- Cuốn 2 là cuốn hợp nhất trong 80 sách mới (`n: true`, khoảng 40% danh sách) cùng nhánh; nhánh không còn sách mới nào thì tìm ở nhánh khác.
- Cuốn 3 "phá lệ" thuộc nhánh khác nhưng giữ cảm giác người chơi muốn mang theo (câu 16) và mọi bộ lọc câu 17–20. Quiz ưu tiên cuốn "bắc cầu" (được tuyển tay làm sách đọc tiếp của những cuốn hợp với họ, hoặc trỏ về nhánh của họ) và cộng điểm cho cuốn khó hơn đúng một nấc. Trang kết quả nói vì sao cuốn này khác mà vẫn hợp.
- Câu 17 (ngưỡng nội dung nặng), câu 19 ("chỉ tiếng Việt") và câu 20 (điều không muốn đọc) loại hẳn những cuốn không hợp. Nếu câu 20 loại hết sách của nhánh, quiz bỏ qua câu 20 và báo cho người chơi.
- Mỗi câu của nhánh khớp được 2 điểm; câu lĩnh vực khớp được 3 điểm. Câu 1, 2, 3 và 16 cộng hoặc trừ điểm theo mục đích, độ dài, độ khó và cảm xúc. Đáp án "Không quan trọng" không tính điểm. Câu E8 hỏi điều người chơi khó chịu, nên sách mắc lỗi đó bị trừ điểm.
- Câu 18 (lần gần nhất đọc hết một cuốn sách) đặt giới hạn độ dài và độ khó, còn câu 3 chọn hướng bên trong giới hạn đó. Ai lâu rồi hoặc chưa từng đọc hết cuốn nào được ưu tiên sách mỏng, dễ vào. Nếu họ vẫn chọn "thử thách" ở câu 3, quiz chọn sách khó mà mỏng và giải thích lý do trên trang kết quả.
- Mỗi cuốn có danh sách đọc tiếp 2–4 cuốn tuyển tay (trường `more`). Cuốn trong danh sách chính đi qua cùng bộ lọc như gợi ý chính. 86 cuốn ngoài danh sách nằm ở `data/outside.js`, mỗi cuốn có mức nội dung nặng (cùng thang 0–3), lời cảnh báo và nội dung sơ bộ (ghi rõ nếu là phần tiếp hoặc thuộc một bộ). Chúng đi qua bộ lọc câu 17 như sách trong danh sách, và cảnh báo chỉ hiện từ mức 2.
- Sách có nội dung nặng luôn hiện lời cảnh báo.
- Mỗi cuốn có một nhãn thể loại (trường `g`) hiện cạnh tên nhánh, ví dụ "Thế giới không có thật · Phản địa đàng". Câu D1 có năm lựa chọn, trong đó "Cổ tích, thần thoại" dành cho truyện cổ và thần thoại.

### Nhánh Sách chuyên môn

- Cuốn 1 là cuốn hợp nhất trong 100 sách chuyên môn (`data/landmarks.js`): khớp câu L1 được 8 điểm; gần ngành (L2 + L3) được 2 điểm, hoặc khác ngành được 1 điểm; đúng cách dẫn dắt L4 được 2 điểm; mỗi câu L5–L10 khớp nhãn của cuốn được 1,2 điểm (chọn Việt Nam hoặc châu Á ở L6 được 2,5 điểm); sách khó được 1,5 điểm và rất khó 1 điểm (theo câu 3 "Thử thách"); cùng loại sách đã chọn ở câu 4/5 được 1 điểm; câu 2, 18, 19 cộng trừ như nhánh thường.
- Cuốn 2 là sách chuyên môn mới (từ năm 2000) cùng câu hỏi L1; không có thì một cuốn khác cùng câu hỏi; vẫn không có thì cuốn mới hợp nhất.
- Cuốn 3 "cùng câu hỏi, khác hình thức" lấy từ `data/twists.js`: tiểu thuyết, truyện tranh, kịch, tập truyện hoặc du ký đã đoạt giải, bàn đúng câu hỏi ở L1. Không cuốn nào cùng câu hỏi qua được bộ lọc thì lấy cuốn gần nhất ở câu hỏi khác và nói rõ.
- Câu 17, 19, 20 lọc sách chuyên môn như sách thường. Bộ lọc loại hết thì nới câu 20; vẫn hết thì quiz trả kết quả của nhánh thường.

## Tệp

- `data/questions.js`: toàn bộ câu hỏi và đáp án.
- `data/books.js`: 200 cuốn sách và nhãn của từng cuốn (120 cuốn gốc và 80 cuốn mới 2015–2025, thêm tháng 12/2026, đánh dấu `n: true`). Đầu tệp giải thích từng trường.
- `data/landmarks.js`: 100 sách chuyên môn, theo bảng "100 sách tượng đài" của W4GZ. Mỗi cuốn thuộc nhóm A (sách kể và giải thích thế giới thật) hoặc E (triết học, lý thuyết, tư tưởng), có độ khó 1–4, khóa câu L1 và L4, nhãn câu L5–L10, giải thưởng và tiếng Anh đi kèm.
- `data/twists.js`: 23 sách "cùng câu hỏi, khác hình thức" cho ô thứ ba của nhánh Sách chuyên môn, không trùng 300 cuốn.
- `engine.js`: đường đi qua các câu hỏi và cách chấm điểm.
- `index.html`: trang quiz.
- `tools/test.js`: chạy `node tools/test.js` để kiểm tra mọi đường đi đủ 20 câu (cả nhánh Sách chuyên môn), dữ liệu hợp lệ, bộ lọc hoạt động đúng và cuốn nào cũng có thể được gợi ý.

## Cần duyệt lại

Số trang, độ khó, mức nội dung nặng và việc sách đã có bản tiếng Việt hay chưa là đánh giá sơ bộ. Hai cuốn đang đánh dấu có thể chưa có bản tiếng Việt: I Know Why the Caged Bird Sings và Things Fall Apart. Tên tiếng Việt của các cuốn còn lại theo bản dịch phổ biến. Nên kiểm tra với ấn bản đang bán trước khi ra mắt.

Với 100 sách chuyên môn, cuốn được coi là có bản tiếng Việt khi bảng gốc ghi tên tiếng Việt (hoặc là sách của tác giả Việt); những cuốn chỉ có tên gốc kèm tên dịch trong ngoặc tạm coi là chưa có. Số trang của nhóm này là ước lượng.

Màu và chữ theo W4GZ Brand Guideline v3.2. Hình trang trí trong `assets/deco/` được cắt từ bảng hình màu nước của W4GZ và tách nền: mỗi nhánh có một hình riêng (A quả địa cầu, B người đứng trước gió, C đồng hồ cát, D cổng vòm, E mầm cây). Chữ theo thang chữ của guideline: hero Big Shoulders 700 đứng, tiêu đề Hanken Grotesk 400 nghiêng, thân Hanken 400, nhãn IBM Plex Mono 400 in hoa giãn +0.25em và không quá một dòng, motto Cormorant Garamond nghiêng viết thường. Đầu trang là logo "W4GZ | App" dẫn về app.w4gz.com; chân trang là banner W4GZ (`assets/banner/`, chép từ `shared/banner.css` của app). Ngắt dòng tiếng Việt dùng `assets/typo/` lấy từ app.w4gz.com (`shared/typo.js`). Phông chữ là bản tự lưu của Google Fonts (SIL Open Font License 1.1).

## Bản trên W4GZ App

Quiz cũng có trong app.w4gz.com, thư mục `reading-quiz/` ([PR #23](https://github.com/hiiamhex/app.w4gz.com/pull/23)). `index.html` ở đây giống bản trong app, chỉ khác đường dẫn tới phông chữ, logo, banner và `typo.js`, và không tải bốn script của app (`config.js`, `share-friend.js`, `vendor/supabase.js`, `w4gz.js`), nên phần ghi lượt chơi, đếm lượt hoàn thành và nút chia sẻ không chạy ở bản riêng này. Khi chạy trong khung của trang chủ app, quiz không thêm bước vào lịch sử trình duyệt (nút Home và nút Back của trình duyệt đóng game); khi mở riêng, nút Back của trình duyệt lùi về câu trước. Khi sửa câu hỏi, sách hoặc thuật toán ở repo này, nhớ chép sang `reading-quiz/` bên app.

## Thẻ kết quả

`sharecard.js` vẽ thẻ kết quả để người chơi tải về và đăng: ảnh bài đăng 1080×1080 và ảnh story 1080×1920, cùng kiểu với thẻ của Your Future Existence. Thẻ có logo W4GZ × Guess what we’re building?, tên sách, tác giả, tranh màu nước của nhánh, ba lý do "Vì sao hợp với tôi" và "Thêm hai cuốn" (cuốn 2 và cuốn 3). Bấm nút là ảnh được tải về máy (trên W4GZ App có ghi sự kiện `share_card`).

