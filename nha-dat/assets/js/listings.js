/* Tin mẫu, không phải nhà đất có thật. Thêm tin: thêm 1 object vào LISTINGS.
   gia: triệu đồng. truoc / sau / dai: mét (cạnh mặt đường, cạnh sau, chiều sâu), diện tích tự tính.
   duong: bề rộng đường (mét). huong: hướng mặt tiền. goc: lô góc. suoi: phía sau giáp suối.
   anh: tên file trong assets/images, ảnh đầu là ảnh bìa. ve: 4 góc thửa khoanh trên ảnh bìa, theo hệ 1200 x 800,
   thứ tự: hai góc mặt đường rồi hai góc sau. Tin mới nhất để trên cùng. */
window.AREAS = { 'ea-drang': 'Ea Drăng', 'buon-ho': 'Buôn Hồ', 'buon-ma-thuot': 'Buôn Ma Thuột', 'tan-lap': 'Tân Lập', 'ea-kao': 'Ea Kao' };
window.TYPES = { 'dat-o': 'Đất ở', 'dat-vuon': 'Đất vườn, rẫy', 'nha': 'Nhà' };
window.LISTINGS = [
  { id: 'dat-tran-quoc-toan', loai: 'dat-o', ten: 'Đất mặt tiền đường Trần Quốc Toản', khu: 'ea-drang', gia: 1250, truoc: 6, sau: 6, dai: 30, duong: 12, tenDuong: 'Đường nhựa', huong: 'Đông Nam', so: 'Sổ riêng', dat: '100 m² đất ở, 80 m² cây lâu năm',
    anh: ['flycam-dat-trong'], ve: [[790, 240], [705, 480], [1010, 560], [1100, 310]],
    mota: ['Thửa đất vuông vức nằm ngay mặt đường nhựa, xe tải vào tận nơi. Xung quanh đã có nhà ở, điện và nước máy kéo tới trước đất.', 'Hợp để xây nhà ở kèm mặt bằng kinh doanh nhỏ. Nền đất bằng mặt đường, không phải đổ thêm.'] },
  { id: 'nha-hai-tang-tan-lap', loai: 'nha', ten: 'Nhà hai tầng có sân đậu ô tô', khu: 'tan-lap', gia: 5900, truoc: 8, sau: 8, dai: 22, duong: 10, tenDuong: 'Đường nhựa', huong: 'Đông', so: 'Sổ riêng, đã hoàn công', dat: '176 m² đất ở', phong: 4, tam: 3, san: 210,
    anh: ['nha-tan-lap', 'khach-2', 'bep-1', 'ngu-1'],
    mota: ['Nhà xây năm 2023, chủ ở kỹ. Tầng dưới có phòng khách, bếp và một phòng ngủ cho người lớn tuổi. Tầng trên ba phòng ngủ và sân phơi.', 'Sân trước để vừa một ô tô và vài xe máy. Chủ để lại tủ bếp, máy nước nóng và máy lạnh.'] },
  { id: 'dat-vuon-ben-suoi', loai: 'dat-vuon', ten: 'Đất vườn sau lưng có suối', khu: 'ea-drang', gia: 1450, truoc: 42, sau: 38, dai: 125, duong: 5, tenDuong: 'Đường bê tông', huong: 'Tây Nam', so: 'Sổ riêng', dat: '5.000 m² cây hằng năm', suoi: true,
    anh: ['flycam-ben-suoi', 'thung-lung'], ve: [[1118, 612], [1100, 722], [600, 698], [585, 612]],
    mota: ['Đất bằng, đang trồng lúa và bắp. Cuối vườn giáp suối, mùa khô vẫn có nước tưới.', 'Đường bê tông tới đầu vườn, xe tải nhỏ vào được. Hợp để làm vườn, dựng chòi nghỉ cuối tuần.'] },
  { id: 'lo-goc-tan-lap', loai: 'dat-o', ten: 'Lô góc hai mặt tiền khu dân cư', khu: 'tan-lap', gia: 4300, truoc: 8, sau: 8, dai: 20, duong: 14, tenDuong: 'Đường nhựa', huong: 'Đông Bắc', so: 'Sổ riêng', dat: '160 m² đất ở', goc: true,
    anh: ['flycam-nga-tu', 'flycam-nha-pho'], ve: [[925, 452], [1190, 485], [1195, 362], [945, 335]],
    mota: ['Lô góc có hai mặt đường, dễ mở cửa hàng hoặc xây nhà lấy sáng hai phía. Khu dân cư đã có người ở, vỉa hè và cống thoát nước đầy đủ.', 'Góc đất vát theo quy hoạch, phần còn lại xây được trọn chiều ngang.'] },
  { id: 'nha-trang-buon-ma-thuot', loai: 'nha', ten: 'Nhà một trệt một lầu, hẻm ô tô', khu: 'buon-ma-thuot', gia: 4750, truoc: 7, sau: 7, dai: 20, duong: 6, tenDuong: 'Hẻm nhựa', huong: 'Nam', so: 'Sổ riêng, đã hoàn công', dat: '140 m² đất ở', phong: 3, tam: 2, san: 165,
    anh: ['nha-trang', 'khach-1', 'an-1', 'tam-1'],
    mota: ['Nhà nằm trong hẻm sáu mét, ô tô vào tới cửa. Khu yên tĩnh, đi bộ ra chợ và trường học.', 'Nhà ba phòng ngủ, hai phòng tắm, có gara và sân nhỏ phía trước. Dọn vào ở ngay.'] },
  { id: 'dat-gan-cho-ea-drang', loai: 'dat-o', ten: 'Đất hẻm ô tô gần chợ Ea Drăng', khu: 'ea-drang', gia: 560, truoc: 5, sau: 5, dai: 25, duong: 5, tenDuong: 'Hẻm bê tông', huong: 'Bắc', so: 'Sổ riêng', dat: '60 m² đất ở, 65 m² cây lâu năm',
    anh: ['flycam-khu-nha'], ve: [[420, 682], [520, 785], [672, 722], [560, 628]],
    mota: ['Thửa nhỏ, vừa tiền cho người mua lần đầu. Hẻm bê tông năm mét, ô tô con vào được.', 'Xung quanh là nhà ở, đi chợ vài phút. Đất trống, xây được ngay sau khi xin phép.'] },
  { id: 'biet-thu-ea-kao', loai: 'nha', ten: 'Biệt thự sân vườn có hồ bơi', khu: 'ea-kao', gia: 12500, truoc: 18, sau: 18, dai: 30, duong: 8, tenDuong: 'Đường nhựa', huong: 'Đông Nam', so: 'Sổ riêng, đã hoàn công', dat: '300 m² đất ở, 240 m² cây lâu năm', phong: 5, tam: 5, san: 380,
    anh: ['biet-thu', 'khach-4', 'bep-2', 'ngu-1'],
    mota: ['Biệt thự hai tầng, hồ bơi và sân vườn phía trước. Phòng khách mở ra hồ, năm phòng ngủ đều có phòng tắm riêng.', 'Có thể ở hoặc làm nhà nghỉ cho thuê nguyên căn. Chủ bán kèm nội thất.'] },
  { id: 'ray-sau-rieng-buon-ho', loai: 'dat-vuon', ten: 'Rẫy sầu riêng đang cho trái', khu: 'buon-ho', gia: 3200, truoc: 60, sau: 64, dai: 150, duong: 6, tenDuong: 'Đường cấp phối', huong: 'Tây', so: 'Sổ riêng', dat: '9.300 m² cây lâu năm',
    anh: ['flycam-ray', 'sau-rieng', 'sau-rieng-cay'], ve: [[640, 384], [850, 345], [905, 555], [700, 500]],
    mota: ['Sầu riêng trồng xen cà phê, cây lớn đã cho trái. Có giếng khoan, hồ chứa và hệ thống tưới tận gốc.', 'Đất thoải nhẹ, không ngập. Điện ba pha kéo tới rẫy.'] },
  { id: 'nha-vuon-buon-ho', loai: 'nha', ten: 'Nhà vườn hai tầng, sân cỏ rộng', khu: 'buon-ho', gia: 3900, truoc: 12, sau: 12, dai: 40, duong: 7, tenDuong: 'Đường nhựa', huong: 'Nam', so: 'Sổ riêng, đã hoàn công', dat: '200 m² đất ở, 280 m² cây lâu năm', phong: 3, tam: 3, san: 190,
    anh: ['nha-vuon', 'hien-nha', 'khach-3', 'tam-1'],
    mota: ['Nhà hai tầng nhìn ra sân cỏ và hàng cau. Cửa kính mở thẳng ra vườn, trong nhà sáng cả ngày.', 'Phần vườn sau còn rộng, đủ trồng rau, nuôi gà hoặc xây thêm phòng.'] },
  { id: 'dat-gan-ho-ea-kao', loai: 'dat-o', ten: 'Đất rộng gần hồ Ea Kao', khu: 'ea-kao', gia: 2600, truoc: 10, sau: 10, dai: 40, duong: 7, tenDuong: 'Đường nhựa', huong: 'Tây Bắc', so: 'Sổ riêng', dat: '100 m² đất ở, 300 m² cây lâu năm',
    anh: ['flycam-duong-cong', 'thung-lung'], ve: [[778, 215], [880, 378], [1015, 275], [895, 110]],
    mota: ['Mặt tiền mười mét, đủ làm nhà vườn hoặc nhà nghỉ cuối tuần. Đi xe máy vài phút là tới hồ.', 'Đất cao ráo, trong đất có sẵn vài cây ăn trái và giếng đào.'] },
  { id: 'nha-mat-tien-ea-drang', loai: 'nha', ten: 'Nhà mặt tiền xây mới, tường đá', khu: 'ea-drang', gia: 2850, truoc: 8, sau: 8, dai: 25, duong: 12, tenDuong: 'Đường nhựa', huong: 'Đông Bắc', so: 'Sổ riêng', dat: '120 m² đất ở, 80 m² cây lâu năm', phong: 3, tam: 2, san: 180,
    anh: ['nha-mat-tien', 'khach-1', 'bep-1', 'ngu-1'],
    mota: ['Mặt tiền tám mét, tường ốp đá và lam gỗ che nắng. Tầng dưới rộng, dùng làm văn phòng hoặc phòng trưng bày được.', 'Phía sau còn khoảng đất trống để làm kho. Nhà chưa hoàn công, chủ đang làm thủ tục.'] },
  { id: 'dat-no-hau-buon-ho', loai: 'dat-o', ten: 'Đất nở hậu trung tâm Buôn Hồ', khu: 'buon-ho', gia: 1180, truoc: 7, sau: 9, dai: 28, duong: 8, tenDuong: 'Đường nhựa', huong: 'Đông', so: 'Sổ riêng', dat: '100 m² đất ở, 124 m² cây lâu năm',
    anh: ['flycam-nha-pho'], ve: [[565, 688], [800, 688], [850, 785], [520, 785]],
    mota: ['Mặt tiền bảy mét, phía sau rộng chín mét. Đường nhựa tám mét, hai xe tránh nhau thoải mái.', 'Gần trường học và trạm y tế. Hàng xóm đã ở ổn định, ranh đất có mốc bê tông.'] }
];
