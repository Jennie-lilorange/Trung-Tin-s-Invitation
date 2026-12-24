// Chỉnh thông tin thiệp ở đây, lưu lại rồi mở index.html để xem.
window.THIEP = {
  // Giờ gặp: đổi cả ba dòng nếu dời giờ.
  time: '15:15 - 17:30',
  start: '2027-01-24T15:15:00+07:00',
  end: '2027-01-24T17:30:00+07:00',

  // Lời mời, mỗi dòng là một đoạn.
  letter: [
    'Một hành trình khép lại cũng là lúc mở ra những chặng đường mới đầy hứa hẹn. Mình thật sự trân trọng và biết ơn vì luôn có mọi người bên cạnh, đồng hành và tiếp thêm động lực trong suốt thời gian qua.',
    'Sẽ thật tuyệt vời nếu ngày đặc biệt này có sự góp mặt của tất cả mọi người. Hẹn gặp mọi người tại sân trường nhé! ♡'
  ],

  // Ảnh đời thường của Tín (mục "bản nháp"): tấm đầu hiện lớn nhất.
  portraits: [
    { src: 'assets/tin-1.jpg', name: 'tin_final.jpg', alt: 'Tín đeo kính râm, cầm dù, gác chân tạo dáng giữa công viên' },
    { src: 'assets/tin-2.jpg', name: 'tin_final_sua_lai.jpg', alt: 'Tín ngồi cầm máy ảnh, nhìn sang bên' },
    { src: 'assets/tin-3.jpg', name: 'tin_final_chot.jpg', alt: 'Tín đứng trước bức tường lấp lánh, ngước nhìn lên' }
  ],

  // Ảnh mặc áo tốt nghiệp (mục "bản chính thức"): chép ảnh vào thư mục assets rồi ghi tên vào đây, ví dụ
  // photos: ['assets/ao-1.jpg', 'assets/ao-2.jpg']
  // Để trống thì mục này hiện tạm các ảnh ở photosTam; cả hai đều trống thì tự ẩn.
  photos: [],
  photosTam: [
    { src: 'assets/tin-5.jpg', alt: 'Tín ngồi gác chân lên lan can ngắm hoàng hôn' },
    { src: 'assets/tin-4.jpg', alt: 'Tín đeo kính râm ngồi ghế giữa vườn hoa' }
  ],

  // Sau ngày lễ, thiệp tự đổi thành trang cảm ơn. Ảnh chụp trong ngày lễ để ở đây.
  afterPhotos: [],
  // Link album chung (Google Photos hoặc Drive) để khách góp ảnh, chỉ hiện sau ngày lễ.
  albumLink: '',

  // Chỉ dẫn cho khách. Mục nào để trống thì không hiện; trống hết thì cả phần này ẩn.
  guide: [
    { title: 'Gửi xe', text: '' },
    { title: 'Cổng vào', text: '' },
    { title: 'Lạc đường thì gọi', text: '', phone: '' }
  ],

  place: 'ThuDuc Campus (Hutech E), 10/80C Song Hành Xa Lộ Hà Nội, Phường Tân Phú, Thủ Đức, TP. Hồ Chí Minh',
  map: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d692.6865413496879!2d106.78509987435493!3d10.85510652932441!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x317527c3debb5aad%3A0x5fb58956eb4194d0!2zxJDhuqFpIEjhu41jIEh1dGVjaCBLaHUgRQ!5e0!3m2!1svi!2s!4v1774285863618!5m2!1svi!2s',

  // Nhạc nền phát từ video chính thức trên YouTube. Đổi bài thì thay id (phần sau watch?v=), tên bài và ca sĩ;
  // start là giây bắt đầu phát.
  // Không phát được (mất mạng, kênh không cho nhúng) thì thiệp tự chơi nhạc funk có sẵn.
  youtube: { id: 'j7_lSP8Vc3o', start: 0, title: 'I AM THE BEST', by: '2NE1' },

  // Nhạc: chép file vào assets rồi ghi tên, ví dụ 'assets/nhac.mp3'. Chỉ dùng khi bỏ trống youtube; cả hai trống thì chơi funk có sẵn.
  music: '',

  // Địa chỉ Apps Script của Sheet RIÊNG cho Tín (xem HUONG-DAN.md). Để trống thì sổ lưu bút,
  // phần xác nhận tham dự và bảng điểm tung mũ tự ẩn.
  wishesApi: ''
};
