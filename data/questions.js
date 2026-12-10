// Câu hỏi của quiz "Cuốn sách tiếp theo đang đợi bạn" (bản rẽ nhánh 20 câu).
// Mỗi người chơi trả lời 20 câu: 4 câu mở đầu, 1 câu chọn nhánh (5a, 5b, 5c hoặc 5e),
// 10 câu của nhánh (A, B, C, D hoặc E), rồi 5 câu kết chung. Người chọn đọc sâu (câu 1 B và câu 3 C)
// vào nhánh Sách chuyên môn ngay sau câu 5: 10 câu L1–L10 thay cho 10 câu của nhánh, vẫn đủ 20 câu.
// Đáp án có "neutral: true" là "không quan trọng": không cộng, không trừ điểm cho sách nào.
// "decides" là điều câu hỏi giúp quyết định; trang kết quả dùng nó để giải thích vì sao hợp.

var QUESTIONS = {
  // ---------- Phần chung ----------
  q1: { text: "Lúc này bạn muốn một cuốn sách làm gì cho bạn?", decides: "Mục đích đọc", options: [
    { key: "a", text: "Làm mình khóc, chạm vào lòng" },
    { key: "b", text: "Làm mình nghĩ, nhìn đời khác đi" },
    { key: "c", text: "Làm mình cười, nhẹ đầu" },
    { key: "d", text: "Đưa mình đi thật xa khỏi đời thực" } ] },
  q2: { text: "Mỗi ngày bạn có bao nhiêu thời gian để đọc?", decides: "Độ dài sách", options: [
    { key: "a", text: "Vài phút trước khi ngủ" },
    { key: "b", text: "Khoảng nửa tiếng" },
    { key: "c", text: "Một, hai tiếng" },
    { key: "d", text: "Có thể đọc cả ngày" } ] },
  q3: { text: "Bạn muốn cuốn tiếp theo thế nào?", decides: "Độ khó", options: [
    { key: "a", text: "Dễ vào, cuốn ngay từ trang đầu" },
    { key: "b", text: "Vừa phải, cần chút kiên nhẫn" },
    { key: "c", text: "Thử thách, đọc chậm mới thấm" },
    { key: "d", text: "Sao cũng được, miễn hay", neutral: true } ] },
  q4: { text: "Bạn muốn đọc loại sách nào?", decides: "Loại sách", options: [
    { key: "a", text: "Người thật, thế giới thật: hồi ký, lịch sử, sách giải thích" },
    { key: "b", text: "Truyện hư cấu, do tác giả sáng tạo" },
    { key: "c", text: "Sách giúp mình sống tốt hơn: kỹ năng, tư duy, phát triển bản thân" },
    { key: "d", text: "Sao cũng được, miễn hay" } ] },
  q5a: { text: "Bạn muốn đọc về điều gì có thật?", decides: "Lĩnh vực", options: [
    { key: "a", text: "Tâm trí và cảm xúc: những ca, những con người được kể lại" },
    { key: "b", text: "Một cuộc đời: hồi ký, nhật ký, tiểu sử" },
    { key: "c", text: "Lịch sử và xã hội: chiến tranh, biến cố, một thời đại" },
    { key: "d", text: "Khám phá: thám hiểm, khoa học, những người đi trước" },
    { key: "e", text: "Thế giới vận hành ra sao: sách giải thích dễ hiểu" } ] },
  q5b: { text: "Bạn muốn câu chuyện diễn ra thế nào?", decides: "Kiểu truyện", options: [
    { key: "a", text: "Về đời người: gia đình, tình yêu, lớn lên, kể cả ở những thời đã qua" },
    { key: "b", text: "Gay cấn: phá án, giật gân, kinh dị" },
    { key: "c", text: "Ở một thế giới không có thật: phép thuật, tương lai, hành tinh khác" } ] },
  q5e: { text: "Bạn muốn cải thiện điều gì nhất?", decides: "Lĩnh vực", options: [
    { key: "a", text: "Hiểu và chăm sóc tâm trí mình" },
    { key: "b", text: "Các mối quan hệ, cách giao tiếp" },
    { key: "c", text: "Công việc, tiền bạc, thói quen" },
    { key: "d", text: "Ý nghĩa sống, cách nhìn đời" } ] },
  q5c: { text: "Trong năm loại này, bạn muốn thử loại nào nhất?", decides: "Loại sách", options: [
    { key: "a", text: "Truyện hư cấu về đời người: gia đình, tình yêu, lớn lên, kể cả ở những thời đã qua" },
    { key: "b", text: "Truyện gay cấn: phá án, giật gân, kinh dị" },
    { key: "c", text: "Truyện ở thế giới không có thật: phép thuật, tương lai, hành tinh khác" },
    { key: "d", text: "Người thật, thế giới thật: hồi ký, lịch sử, sách giải thích" },
    { key: "e", text: "Sách giúp mình sống tốt hơn" } ] },

  // ---------- Nhánh A: người thật, thế giới thật ----------
  A1: { text: "Bạn thích chuyện được kể theo cách nào?", decides: "Cách kể", options: [
    { key: "a", text: "Qua từng con người, từng ca cụ thể" },
    { key: "b", text: "Như một cuốn tiểu thuyết, có cảnh và thoại" },
    { key: "c", text: "Như phóng sự điều tra" },
    { key: "d", text: "Như nhật ký, thư từ" } ] },
  A2: { text: "Bạn muốn câu chuyện giúp bạn điều gì?", decides: "Mục đích", options: [
    { key: "a", text: "Hiểu chính mình" },
    { key: "b", text: "Hiểu người khác" },
    { key: "c", text: "Hiểu một thời đã qua" },
    { key: "d", text: "Thêm sức để sống tiếp" } ] },
  A3: { text: "Bạn muốn nhìn từ tầm nào?", decides: "Quy mô", options: [
    { key: "a", text: "Một người cụ thể" },
    { key: "b", text: "Một gia đình, một cộng đồng" },
    { key: "c", text: "Cả một đất nước, một thời đại" },
    { key: "d", text: "Nhiều nơi trên thế giới" } ] },
  A4: { text: "Ai kể lại câu chuyện?", decides: "Người viết", options: [
    { key: "a", text: "Chính người trong cuộc" },
    { key: "b", text: "Người làm nghề chứng kiến: bác sĩ, giáo viên" },
    { key: "c", text: "Nhà báo" },
    { key: "d", text: "Nhà sử học" } ] },
  A5: { text: "Chuyện xảy ra vào lúc nào?", decides: "Thời kỳ", options: [
    { key: "a", text: "Những năm gần đây" },
    { key: "b", text: "Thế kỷ trước" },
    { key: "c", text: "Thời xa xưa" },
    { key: "d", text: "Không quan trọng", neutral: true } ] },
  A6: { text: "Chuyện xảy ra ở đâu?", decides: "Địa điểm", options: [
    { key: "a", text: "Việt Nam" },
    { key: "b", text: "Châu Á" },
    { key: "c", text: "Châu Âu, châu Mỹ" },
    { key: "d", text: "Ở đâu cũng được", neutral: true } ] },
  A7: { text: "Nhân vật chính là ai?", decides: "Nhân vật", options: [
    { key: "a", text: "Một đứa trẻ, một người trẻ" },
    { key: "b", text: "Một người bình thường vượt qua khó khăn" },
    { key: "c", text: "Một người nổi tiếng" },
    { key: "d", text: "Một nhóm người cùng trải qua biến cố" } ] },
  A8: { text: "Bạn muốn sách thiên về cảm xúc hay thông tin?", decides: "Cảm xúc hay tư liệu", options: [
    { key: "a", text: "Nhiều cảm xúc" },
    { key: "b", text: "Cân bằng" },
    { key: "c", text: "Nhiều sự kiện, chi tiết" },
    { key: "d", text: "Không quan trọng", neutral: true } ] },
  A9: { text: "Bạn muốn tác giả dẫn dắt thế nào?", decides: "Cách dẫn dắt", options: [
    { key: "a", text: "Nói thẳng điều mình rút ra" },
    { key: "b", text: "Đưa nhiều góc nhìn để mình tự nghĩ" },
    { key: "c", text: "Kể chuyện, để câu chuyện tự nói" },
    { key: "d", text: "Xen giữa kể và giải thích" } ] },
  A10: { text: "Gấp sách lại, bạn muốn điều gì?", decides: "Dư âm", options: [
    { key: "a", text: "Thấy hy vọng" },
    { key: "b", text: "Thấy rõ sự thật dù đau" },
    { key: "c", text: "Muốn làm gì đó khác đi" },
    { key: "d", text: "Muốn tìm hiểu thêm" } ] },

  // ---------- Nhánh B: những kiếp người ----------
  B1: { text: "Câu hỏi lớn nào trong đời làm bạn tò mò nhất?", decides: "Chủ đề", options: [
    { key: "a", text: "Mình là ai, mình muốn trở thành ai?" },
    { key: "b", text: "Yêu thương và mất mát có ý nghĩa gì?" },
    { key: "c", text: "Vì sao thế giới bất công?" },
    { key: "d", text: "Sống thế nào cho đáng?" } ] },
  B2: { text: "Bạn muốn sách đưa bạn tới đâu?", decides: "Bối cảnh", options: [
    { key: "a", text: "Một thời đã qua" },
    { key: "b", text: "Một đất nước xa lạ" },
    { key: "c", text: "Đời sống hôm nay quanh mình" },
    { key: "d", text: "Gần gũi văn hóa Việt và châu Á" } ] },
  B3: { text: "Bạn muốn đi cùng ai?", decides: "Nhân vật", options: [
    { key: "a", text: "Một người trẻ đang tìm đường" },
    { key: "b", text: "Một gia đình qua nhiều thế hệ" },
    { key: "c", text: "Một người bị gạt ra ngoài" },
    { key: "d", text: "Người bình thường giữa biến cố lớn" } ] },
  B4: { text: "Điều gì giữ bạn đọc tiếp?", decides: "Cốt truyện hay nội tâm", options: [
    { key: "a", text: "Muốn biết chuyện gì xảy ra tiếp" },
    { key: "b", text: "Muốn hiểu nhân vật nghĩ gì" },
    { key: "c", text: "Không khí của từng trang" },
    { key: "d", text: "Ý tưởng làm mình suy nghĩ" } ] },
  B5: { text: "Giọng kể nào bạn thích?", decides: "Giọng văn", options: [
    { key: "a", text: "Như một người bạn kể chuyện riêng" },
    { key: "b", text: "Rõ ràng, giản dị" },
    { key: "c", text: "Đẹp, giàu hình ảnh" },
    { key: "d", text: "Dí dỏm, châm biếm" } ] },
  B6: { text: "Chuyện nên thật đến mức nào?", decides: "Hiện thực hay huyền ảo", options: [
    { key: "a", text: "Hoàn toàn đời thực" },
    { key: "b", text: "Đời thực pha chút huyền ảo" },
    { key: "c", text: "Như ngụ ngôn, giàu biểu tượng" },
    { key: "d", text: "Không quan trọng", neutral: true } ] },
  B7: { text: "Chuyện tình yêu nên ở đâu trong sách?", decides: "Mức lãng mạn", options: [
    { key: "a", text: "Là trung tâm câu chuyện" },
    { key: "b", text: "Một mạch phụ" },
    { key: "c", text: "Thoáng qua thôi" },
    { key: "d", text: "Không cần có" } ] },
  B8: { text: "Nhịp truyện nào hợp với bạn?", decides: "Nhịp", options: [
    { key: "a", text: "Nhanh, nhiều biến cố" },
    { key: "b", text: "Chậm rãi, nhiều suy tư" },
    { key: "c", text: "Lúc nhanh lúc chậm" },
    { key: "d", text: "Dừng lâu ở từng khoảnh khắc" } ] },
  B9: { text: "Bạn thích ai kể chuyện?", decides: "Ngôi kể", options: [
    { key: "a", text: "Chính nhân vật, xưng \"tôi\"" },
    { key: "b", text: "Người kể biết hết mọi chuyện" },
    { key: "c", text: "Nhiều người kể, mỗi người một góc" },
    { key: "d", text: "Người kể có thể đang giấu điều gì" } ] },
  B10: { text: "Bạn thích kết thúc thế nào?", decides: "Kiểu kết thúc", options: [
    { key: "a", text: "Có hậu" },
    { key: "b", text: "Buồn mà thật" },
    { key: "c", text: "Mở, để mình tự nghĩ" },
    { key: "d", text: "Bất ngờ, lật ngược" } ] },

  // ---------- Nhánh C: gay cấn ----------
  C1: { text: "Kiểu gay cấn nào bạn thích?", decides: "Tiểu loại", options: [
    { key: "a", text: "Phá án, tìm thủ phạm" },
    { key: "b", text: "Rượt đuổi, âm mưu" },
    { key: "c", text: "Kinh dị, ma quái" },
    { key: "d", text: "Tâm lý: ai đang nói dối?" } ] },
  C2: { text: "Bạn muốn đi cùng ai?", decides: "Nhân vật", options: [
    { key: "a", text: "Một thám tử tài giỏi" },
    { key: "b", text: "Người bình thường bị cuốn vào" },
    { key: "c", text: "Chính kẻ có tội" },
    { key: "d", text: "Nhiều người, ai cũng đáng ngờ" } ] },
  C3: { text: "Bạn muốn sợ tới mức nào?", decides: "Mức đáng sợ", options: [
    { key: "a", text: "Hồi hộp nhẹ" },
    { key: "b", text: "Căng thẳng" },
    { key: "c", text: "Rợn người" },
    { key: "d", text: "Ám ảnh mất ngủ" } ] },
  C4: { text: "Chuyện nên xảy ra ở đâu?", decides: "Bối cảnh", options: [
    { key: "a", text: "Một nơi nhỏ, kín, ai cũng quen nhau" },
    { key: "b", text: "Một thành phố lớn" },
    { key: "c", text: "Một nơi cổ xưa, u tối" },
    { key: "d", text: "Dựa trên một vụ án có thật" } ] },
  C5: { text: "Chuyện nên xảy ra vào lúc nào?", decides: "Thời kỳ", options: [
    { key: "a", text: "Hôm nay" },
    { key: "b", text: "Thế kỷ trước" },
    { key: "c", text: "Thời xa xưa" },
    { key: "d", text: "Không quan trọng", neutral: true } ] },
  C6: { text: "Nhịp nào hợp với bạn?", decides: "Nhịp", options: [
    { key: "a", text: "Nhanh, chương ngắn" },
    { key: "b", text: "Chậm, ngột ngạt dần" },
    { key: "c", text: "Nhiều tuyến xen kẽ" },
    { key: "d", text: "Nhảy qua lại giữa các thời điểm" } ] },
  C7: { text: "Bạn thích đoán thế nào?", decides: "Cách chơi với người đọc", options: [
    { key: "a", text: "Đoán cùng thám tử từ manh mối" },
    { key: "b", text: "Bị dắt mũi tới trang cuối" },
    { key: "c", text: "Biết trước thủ phạm, xem họ bị bắt" },
    { key: "d", text: "Không đoán, chỉ thưởng thức" } ] },
  C8: { text: "Phía bên kia là ai?", decides: "Phản diện", options: [
    { key: "a", text: "Một kẻ thông minh đáng sợ" },
    { key: "b", text: "Người bình thường bị dồn đến đường cùng" },
    { key: "c", text: "Một tổ chức, thế lực lớn" },
    { key: "d", text: "Thứ gì đó siêu nhiên" } ] },
  C9: { text: "Bạn chịu được cảnh bạo lực tới đâu?", decides: "Ngưỡng bạo lực", options: [
    { key: "a", text: "Gần như không có" },
    { key: "b", text: "Có nhưng không tả kỹ" },
    { key: "c", text: "Tả rõ cũng được" },
    { key: "d", text: "Càng gắt càng tốt" } ] },
  C10: { text: "Sau khi mọi chuyện sáng tỏ, bạn muốn gì?", decides: "Kết thúc", options: [
    { key: "a", text: "Công lý được thực thi" },
    { key: "b", text: "Sự thật gây đau" },
    { key: "c", text: "Vẫn còn điều bí ẩn" },
    { key: "d", text: "Đọc tiếp cả bộ" } ] },

  // ---------- Nhánh D: thế giới không có thật ----------
  D1: { text: "Bạn muốn bước vào thế giới nào?", decides: "Tiểu loại", options: [
    { key: "a", text: "Phép thuật, rồng, vương quốc" },
    { key: "b", text: "Tương lai: công nghệ, xã hội đen tối" },
    { key: "c", text: "Vũ trụ, hành tinh khác" },
    { key: "d", text: "Thế giới của mình nhưng có điều kỳ lạ" },
    { key: "e", text: "Cổ tích, thần thoại" } ] },
  D2: { text: "Bạn muốn một hành trình ra sao?", decides: "Cốt truyện", options: [
    { key: "a", text: "Một cuộc phiêu lưu lớn" },
    { key: "b", text: "Lớn lên, học phép, tìm bản thân" },
    { key: "c", text: "Chống lại một chế độ" },
    { key: "d", text: "Khám phá một bí ẩn" } ] },
  D3: { text: "Câu chuyện nên lớn cỡ nào?", decides: "Quy mô", options: [
    { key: "a", text: "Một nhóm bạn nhỏ" },
    { key: "b", text: "Cả một vương quốc" },
    { key: "c", text: "Cả thiên hà" },
    { key: "d", text: "Một thị trấn nhỏ" } ] },
  D4: { text: "Thế giới đó nên chặt chẽ tới đâu?", decides: "Độ cứng của thế giới", options: [
    { key: "a", text: "Luật lệ rõ ràng, khoa học tin được" },
    { key: "b", text: "Nhẹ nhàng, không cần giải thích" },
    { key: "c", text: "Như ẩn dụ cho đời thật" },
    { key: "d", text: "Mơ hồ như một giấc mơ" } ] },
  D5: { text: "Không khí nào bạn thích?", decides: "Tông", options: [
    { key: "a", text: "Ấm áp như cổ tích" },
    { key: "b", text: "Hùng tráng như sử thi" },
    { key: "c", text: "U tối, gai góc" },
    { key: "d", text: "Hài hước, tinh nghịch" } ] },
  D6: { text: "Ý tưởng nào cuốn bạn nhất?", decides: "Chủ đề", options: [
    { key: "a", text: "Con người và công nghệ" },
    { key: "b", text: "Thiện và ác" },
    { key: "c", text: "Tự do và quyền lực" },
    { key: "d", text: "Tình bạn và lòng dũng cảm" } ] },
  D7: { text: "Bạn muốn đọc bao nhiêu cuốn?", decides: "Sách lẻ hay series", options: [
    { key: "a", text: "Một cuốn trọn vẹn" },
    { key: "b", text: "Một bộ ba" },
    { key: "c", text: "Một series dài" },
    { key: "d", text: "Những truyện ngắn" } ] },
  D8: { text: "Nhân vật chính là ai?", decides: "Nhân vật", options: [
    { key: "a", text: "Một đứa trẻ bình thường" },
    { key: "b", text: "Người được chọn" },
    { key: "c", text: "Kẻ không hoàn hảo, đôi khi làm sai" },
    { key: "d", text: "Một sinh vật không phải người" } ] },
  D9: { text: "Thế giới được kể chi tiết tới đâu?", decides: "Mức xây dựng thế giới", options: [
    { key: "a", text: "Rất chi tiết: bản đồ, lịch sử, ngôn ngữ" },
    { key: "b", text: "Vừa đủ để hiểu" },
    { key: "c", text: "Lướt nhẹ, tập trung vào nhân vật" },
    { key: "d", text: "Kỳ quặc, phi lý, không cần hiểu hết" } ] },
  D10: { text: "Bạn muốn câu chuyện kết thúc ra sao?", decides: "Kiểu kết thúc", options: [
    { key: "a", text: "Chiến thắng trọn vẹn" },
    { key: "b", text: "Thắng nhưng có mất mát" },
    { key: "c", text: "Mở, thế giới vẫn tiếp diễn" },
    { key: "d", text: "Bất ngờ, lật ngược" } ] },

  // ---------- Nhánh E: kỹ năng và tư tưởng ----------
  E1: { text: "Bạn muốn sách giúp bạn theo cách nào?", decides: "Kiểu sách", options: [
    { key: "a", text: "Hướng dẫn từng bước, làm được ngay" },
    { key: "b", text: "Truyền cảm hứng, tiếp thêm động lực" },
    { key: "c", text: "Giải thích vì sao ta như vậy, dựa trên nghiên cứu" },
    { key: "d", text: "Gợi suy ngẫm để mình tự rút ra" } ] },
  E2: { text: "Bạn tin lời khuyên từ ai hơn?", decides: "Người viết", options: [
    { key: "a", text: "Nhà khoa học, chuyên gia" },
    { key: "b", text: "Người đã trải qua và làm được" },
    { key: "c", text: "Nhà hiền triết, triết gia xưa" },
    { key: "d", text: "Người bình thường như mình" } ] },
  E3: { text: "Bạn đang ở giai đoạn nào?", decides: "Giai đoạn đời", options: [
    { key: "a", text: "Đang đi học" },
    { key: "b", text: "Mới đi làm" },
    { key: "c", text: "Đi làm đã lâu" },
    { key: "d", text: "Đang ở ngã rẽ, muốn thay đổi" } ] },
  E4: { text: "Bạn muốn sách tập trung vào đâu?", decides: "Phạm vi", options: [
    { key: "a", text: "Một kỹ năng cụ thể" },
    { key: "b", text: "Một thói quen nhỏ" },
    { key: "c", text: "Thay đổi cách nghĩ" },
    { key: "d", text: "Cả một triết lý sống" } ] },
  E5: { text: "Bạn muốn sách có bao nhiêu câu chuyện minh họa?", decides: "Tỉ lệ chuyện kể", options: [
    { key: "a", text: "Rất nhiều, mình nhớ qua câu chuyện" },
    { key: "b", text: "Vừa phải" },
    { key: "c", text: "Ít thôi, đi thẳng vào ý" },
    { key: "d", text: "Không quan trọng", neutral: true } ] },
  E6: { text: "Giọng văn nào hợp với bạn?", decides: "Giọng văn", options: [
    { key: "a", text: "Thân mật như một người bạn" },
    { key: "b", text: "Nghiêm túc, chuyên nghiệp" },
    { key: "c", text: "Hài hước, thẳng thắn" },
    { key: "d", text: "Nhẹ nhàng, chữa lành" } ] },
  E7: { text: "Bạn muốn sách đến từ truyền thống nào?", decides: "Nguồn tư tưởng", options: [
    { key: "a", text: "Phương Tây hiện đại" },
    { key: "b", text: "Phương Đông: Phật giáo, Lão Trang, Nhật Bản" },
    { key: "c", text: "Cổ đại: Hy Lạp, La Mã" },
    { key: "d", text: "Không quan trọng", neutral: true } ] },
  // Câu E8 hỏi điều người chơi KHÓ CHỊU: sách mắc lỗi đó bị trừ điểm.
  E8: { text: "Điều gì làm bạn khó chịu nhất ở sách kỹ năng?", decides: "Điều cần tránh", avoid: true, options: [
    { key: "a", text: "Lời khuyên sáo rỗng" },
    { key: "b", text: "Quá dài cho một ý" },
    { key: "c", text: "Quá học thuật" },
    { key: "d", text: "Không hợp hoàn cảnh của mình" } ] },
  E9: { text: "Đọc xong, bạn muốn làm gì?", decides: "Cách dùng sách", options: [
    { key: "a", text: "Thử ngay một việc nhỏ" },
    { key: "b", text: "Ghi chép, suy ngẫm lâu dài" },
    { key: "c", text: "Chia sẻ với người khác" },
    { key: "d", text: "Để đó, đọc lại khi cần" } ] },
  E10: { text: "Bạn muốn đọc tác giả Việt hay tác giả nước ngoài?", decides: "Tác giả", options: [
    { key: "a", text: "Tác giả Việt, gần hoàn cảnh mình" },
    { key: "b", text: "Tác giả nước ngoài" },
    { key: "c", text: "Không quan trọng", neutral: true } ] },

  // ---------- Nhánh Sách chuyên môn (chỉ hỏi khi câu 1 là "Làm mình nghĩ" và câu 3 là "Thử thách") ----------
  // 10 câu này hỏi ngay sau câu 5, thay cho 10 câu của nhánh thường; chọn trong 100 sách chuyên môn (data/landmarks.js).
  L1: { text: "Câu hỏi nào cứ lởn vởn trong đầu bạn?", decides: "Câu hỏi bạn mang theo", options: [
    { key: "a", text: "Mình là ai, ý thức từ đâu ra" },
    { key: "b", text: "Xã hội vận hành ra sao" },
    { key: "c", text: "Tiền bạc, quyền lực, nhà nước" },
    { key: "d", text: "Khoa học được làm ra thế nào" },
    { key: "e", text: "Sống thế nào cho có ý nghĩa" },
    { key: "f", text: "Nghệ thuật, ngôn ngữ, đô thị" },
    { key: "g", text: "Thiên nhiên và Trái Đất" },
    { key: "h", text: "Tư tưởng phương Đông và Việt Nam" } ] },
  L2: { text: "Bạn đang học hoặc làm trong lĩnh vực nào?", decides: "Lĩnh vực của bạn", options: [
    { key: "a", text: "Khoa học xã hội, nhân văn" },
    { key: "b", text: "Kinh tế, kinh doanh, luật" },
    { key: "c", text: "Khoa học, kỹ thuật, y" },
    { key: "d", text: "Nghệ thuật, thiết kế, truyền thông" },
    { key: "e", text: "Chưa đi làm, hoặc lĩnh vực khác", neutral: true } ] },
  L3: { text: "Bạn muốn đọc gần ngành mình hay khác hẳn?", decides: "Gần hay khác ngành", options: [
    { key: "a", text: "Gần ngành, để hiểu sâu hơn" },
    { key: "b", text: "Một ngành khác hẳn, để mở mắt" },
    { key: "c", text: "Sao cũng được", neutral: true } ] },
  L4: { text: "Bạn muốn được dẫn vào bằng gì?", decides: "Cách sách dẫn dắt", options: [
    { key: "a", text: "Một câu chuyện có thật" },
    { key: "b", text: "Một lập luận ngắn, sắc" },
    { key: "c", text: "Một hệ thống lớn giải thích cả thế giới" },
    { key: "d", text: "Sao cũng được", neutral: true } ] },
  L5: { text: "Bạn muốn cuốn sách giúp bạn hiểu điều gì?", decides: "Điều bạn muốn hiểu", options: [
    { key: "p", text: "Quá khứ: con người đã đi qua những gì" },
    { key: "n", text: "Hiện tại: thế giới đang vận hành ra sao" },
    { key: "f", text: "Tương lai: rồi mình sẽ đi về đâu" },
    { key: "d", text: "Sao cũng được", neutral: true } ] },
  L6: { text: "Bạn muốn nghe tiếng nói từ đâu?", decides: "Tiếng nói", options: [
    { key: "v", text: "Việt Nam" },
    { key: "a", text: "Châu Á" },
    { key: "w", text: "Phương Tây" },
    { key: "d", text: "Sao cũng được", neutral: true } ] },
  L7: { text: "Bạn thích tác giả thế nào?", decides: "Giọng tác giả", options: [
    { key: "s", text: "Bảo vệ một quan điểm mạnh, sẵn sàng gây tranh cãi" },
    { key: "b", text: "Dẫn mình đi qua nhiều góc nhìn" },
    { key: "c", text: "Sao cũng được", neutral: true } ] },
  L8: { text: "Bạn muốn một cuốn sách đã từng thay đổi điều gì?", decides: "Sức ảnh hưởng", options: [
    { key: "f", text: "Thay đổi cả một ngành học" },
    { key: "g", text: "Thay đổi cách công chúng nghĩ" },
    { key: "c", text: "Sao cũng được", neutral: true } ] },
  L9: { text: "Sau khi đọc xong, bạn muốn mang theo điều gì?", decides: "Điều mang theo", options: [
    { key: "k", text: "Một khái niệm mới để nhìn mọi thứ" },
    { key: "s", text: "Những câu chuyện, ví dụ để kể lại" },
    { key: "d", text: "Số liệu, bằng chứng để tranh luận" },
    { key: "c", text: "Sao cũng được", neutral: true } ] },
  L10: { text: "Bạn muốn sách bàn chuyện ở quy mô nào?", decides: "Quy mô", options: [
    { key: "m", text: "Một con người, một ca cụ thể" },
    { key: "c", text: "Một cộng đồng, thành phố, quốc gia" },
    { key: "w", text: "Cả nhân loại, cả hành tinh" },
    { key: "d", text: "Sao cũng được", neutral: true } ] },

  // ---------- Phần kết ----------
  q16: { text: "Gấp sách lại, bạn muốn mang theo cảm giác gì?", decides: "Tông cảm xúc", options: [
    { key: "a", text: "Ấm áp, hy vọng" },
    { key: "b", text: "Lặng người, man mác buồn" },
    { key: "c", text: "Bồn chồn, ám ảnh" },
    { key: "d", text: "Phấn khích, sảng khoái" } ] },
  q17: { text: "Bạn đọc được chuyện đau buồn, nặng nề tới mức nào?", decides: "Ngưỡng nội dung nặng", options: [
    { key: "a", text: "Nhẹ nhàng thôi" },
    { key: "b", text: "Có buồn, có mất mát" },
    { key: "c", text: "Đau nhưng có lý do" },
    { key: "d", text: "Mình đọc được cả những chuyện rất nặng" } ] },
  // Câu 18 cho biết người chơi thật sự đọc được tới đâu; câu 3 là điều họ muốn.
  // Câu 18 đặt giới hạn độ dài, câu 3 chọn hướng bên trong giới hạn đó.
  q18: { text: "Lần gần nhất bạn đọc hết một cuốn sách là khi nào?", decides: "Thói quen đọc", options: [
    { key: "a", text: "Trong tháng này" },
    { key: "b", text: "Vài tháng trước" },
    { key: "c", text: "Lâu lắm rồi" },
    { key: "d", text: "Mình chưa từng đọc hết cuốn nào" } ] },
  q19: { text: "Bạn thường đọc bằng ngôn ngữ nào?", decides: "Có cần bản dịch", options: [
    { key: "a", text: "Chỉ tiếng Việt" },
    { key: "b", text: "Chủ yếu tiếng Việt, đôi khi tiếng Anh" },
    { key: "c", text: "Cả hai như nhau" },
    { key: "d", text: "Chủ yếu tiếng Anh" } ] },
  q20: { text: "Lúc này bạn chắc chắn không muốn đọc gì?", decides: "Loại khỏi kết quả", options: [
    { key: "a", text: "Chuyện tình cảm sướt mướt" },
    { key: "b", text: "Sách quá dày" },
    { key: "c", text: "Văn cổ, khó đọc" },
    { key: "d", text: "Không có gì, mình sẵn sàng thử" } ] }
};

var BRANCH_NAMES = {
  A: "Người thật, thế giới thật",
  B: "Những kiếp người",
  C: "Gay cấn",
  D: "Thế giới không có thật",
  E: "Kỹ năng và tư tưởng",
  L: "Sách chuyên môn",
  T: "Ngoài danh sách 300 cuốn"
};
