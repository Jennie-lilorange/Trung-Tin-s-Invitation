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

  // Ảnh của Tín: chép ảnh vào thư mục assets rồi ghi tên vào đây, ví dụ
  // photos: ['assets/tin1.jpg', 'assets/tin2.jpg', 'assets/tin3.jpg']
  // Để trống thì phần ảnh tự ẩn.
  photos: [],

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

  place: 'Sân trường Khu E, Trường Đại học Hutech, 10/80C Song Hành Xa Lộ Hà Nội, Phường Tân Phú, Thủ Đức, TP. Hồ Chí Minh',
  map: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d692.6865413496879!2d106.78509987435493!3d10.85510652932441!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x317527c3debb5aad%3A0x5fb58956eb4194d0!2zxJDhuqFpIEjhu41jIEh1dGVjaCBLaHUgRQ!5e0!3m2!1svi!2s!4v1774285863618!5m2!1svi!2s',

  // Nhạc: chép file vào assets rồi ghi tên, ví dụ 'assets/nhac.mp3'. Để trống thì chơi beat có sẵn.
  music: '',

  // Địa chỉ Apps Script của Sheet RIÊNG cho Tín (xem HUONG-DAN.md). Để trống thì sổ lưu bút,
  // phần xác nhận tham dự và bảng điểm tung mũ tự ẩn.
  wishesApi: ''
};
