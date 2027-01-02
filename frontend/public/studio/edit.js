/* ================= หน้าแก้การ์ด =================
   หลักคิด: แตะตรงไหน แก้ตรงนั้น บนการ์ดจริง ไม่มีหน้าจำลองแยก
   ไม่ให้ลากวางอิสระ เพราะการ์ดต้องสวยทุกครั้งไม่ว่าลูกค้าแก้อะไร */
{
  const root = document.documentElement;
  const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); for (const k in props) if (/^(aria-|data-)/.test(k)) e.setAttribute(k, props[k]); e.append(...kids.filter(k => k != null)); return e; };
  const icon = d => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS(s.namespaceURI, 'path'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', d); s.append(p); return s; };
  const I = { music: 'M9 18V6l11-2v12M9 18a2.500 2.500 0 11-5 0 2.500 2.500 0 015 0zM20 16a2.500 2.500 0 11-5 0 2.500 2.500 0 015 0z', pin: 'M12 21c-4.500-5-7-8.300-7-11.500a7 7 0 0114 0c0 3.200-2.500 6.500-7 11.500zM12 12a2.500 2.500 0 100-5 2.500 2.500 0 000 5z',
    flame: 'M12 2.500c.8 3.600 5.800 5.700 5.800 11.200A5.800 5.800 0 0112 19.700a5.800 5.800 0 01-5.800-6c0-2.300 1-3.900 2.200-5.200.2 1.500.8 2.400 1.700 2.900-.3-3.400.4-6.500 1.900-8.900z', find: 'M10.500 17a6.500 6.500 0 100-13 6.500 6.500 0 000 13zM15.500 15.500L20 20', out: 'M14 4h6v6M20 4l-9 9M18 14v6H4V6h6',
    home: 'M4 11l8-7 8 7M6 9.500V20h12V9.500M10 20v-6h4v6', check: 'M5 12.500l4.500 4.500L19 7.500', disk: 'M5 4h11l3 3v13H5zM8 4v5h7V4M8 20v-6h8v6', warn: 'M12 4l9 16H3zM12 10v4M12 17h.01',
    info: 'M4 5h16v15H4zM4 10h16M8 3v4M16 3v4', color: 'M12 3s6.500 7 6.500 11.500a6.500 6.500 0 01-13 0C5.500 10 12 3 12 3zM9 15a3 3 0 003 3', font: 'M5 19l6-14h2l6 14M7.500 14h9', photo: 'M4 5h16v14H4zM4 16l5-5 4 4 2-2 5 5M15.500 9.500h.01', list: 'M4 6h16M4 12h16M4 18h16', doll: 'M8.500 11a3.500 3.500 0 100-7 3.500 3.500 0 000 7zM2.500 20c0-4 2.500-6 6-6s6 2 6 6M16.500 11.500a3 3 0 10-1-5.800M17 14.200c2.800.3 4.500 2.300 4.500 5.800',
    undo: 'M9 6L4 11l5 5M4 11h10a5 5 0 010 10h-2', redo: 'M15 6l5 5-5 5M20 11H10a5 5 0 000 10h2', eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 100 6 3 3 0 000-6', x: 'M6 6l12 12M18 6L6 18', up: 'M6 15l6-6 6 6', down: 'M6 9l6 6 6-6', send: 'M21 3L3 10.500l7.500 3L13.500 21z', left: 'M15 6l-6 6 6 6', right: 'M9 6l6 6-6 6', plus: 'M12 5v14M5 12h14', bin: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13'
  };
  const btn = (label, d, onclick, cls = '') => el('button', { type: 'button', className: cls, onclick, 'aria-label': label, title: label }, icon(d));

  /* ---------- ชุดสีและแบบอักษร ---------- */
  // แต่ละชุดสีมีสีชุดแขกที่เข้ากันมาให้ จนกว่าลูกค้าจะเลือกสีชุดเอง
  const SKINS = {
    rose: { name: 'กุหลาบพีช', dots: ['#8a4a50', '#f0a981', '#f4cfc0'], dress: [['#d98f7e', 'พีชกุหลาบ', 'Peach rose'], ['#e8c9b0', 'ครีมพีช', 'Peach cream'], ['#8a4a50', 'แดงกุหลาบแห้ง', 'Dried rose']] },
    lavender: { name: 'ลาเวนเดอร์', dots: ['#54457d', '#b58de0', '#dccdf0'], dress: [['#b9a3cf', 'ม่วงลาเวนเดอร์', 'Lavender'], ['#a9b0bd', 'เทาเงิน', 'Silver grey'], ['#4d3a86', 'ม่วงเข้ม', 'Deep violet']] },
    blue: { name: 'ฟ้าหมอก', dots: ['#3f6f86', '#86aee6', '#c7daee'], dress: [['#9db9d6', 'ฟ้าหมอก', 'Dusty blue'], ['#c4b8a6', 'ทราย', 'Sand'], ['#27466f', 'กรมท่า', 'Navy']] },
    sage: { name: 'ขาวเสจ', dots: ['#6d7355', '#c8c2ac', '#f3efe0'], dress: [['#a9b494', 'เขียวเสจ', 'Sage'], ['#cdbfa3', 'แชมเปญ', 'Champagne'], ['#5d6b43', 'เขียวมะกอก', 'Olive']] },
    lotus: { name: 'บัวหลวงยามเช้า', dots: ['#b8456a', '#f0bd5c', '#fbdfd8'], dress: [['#efb3bf', 'ชมพูกลีบบัว', 'Lotus pink'], ['#dcc08a', 'ทองอ่อน', 'Pale gold'], ['#7f9a72', 'เขียวใบบัว', 'Lotus leaf']] },
    night: { name: 'คืนดาวเต็มฟ้า', dots: ['#101a3f', '#e7c277', '#b9c4e6'], dress: [['#33426f', 'น้ำเงินเที่ยงคืน', 'Midnight blue'], ['#b4bccd', 'เงินแสงจันทร์', 'Moonlight silver'], ['#cdb283', 'ทองแชมเปญ', 'Champagne gold']] },
    sky: { name: 'ประตูสู่ฟ้า', dots: ['#5a8fd4', '#ffffff', '#fbdcc4'], dress: [['#a9c3e6', 'ฟ้าใส', 'Sky blue'], ['#ecd3bd', 'พีชเมฆเย็น', 'Peach cloud'], ['#5f7fb4', 'น้ำเงินหม่น', 'Dusty navy']] },
    villa: { name: 'วิลล่าหลังม่าน', dots: ['#8b8a68', '#a990d4', '#f3cfc6'], dress: [['#b9a5da', 'ม่วงวิสทีเรีย', 'Wisteria'], ['#e6b9b2', 'ชมพูปูนเก่า', 'Plaster pink'], ['#8b8a68', 'เขียวมะกอก', 'Olive']] },
    palace: { name: 'วังทองยามเย็น', dots: ['#b67a30', '#e9a27c', '#6b2a34'], dress: [['#dcb478', 'ทองแชมเปญ', 'Champagne gold'], ['#c9806a', 'ดินเผา', 'Terracotta'], ['#7b3540', 'แดงไวน์', 'Wine red']] },
    vine: { name: 'ไร่องุ่นสีทอง', dots: ['#2a2320', '#d9a85c', '#6b2f45'], dress: [['#d9a77f', 'แอปริคอต', 'Apricot'], ['#8a9a68', 'เขียวมะกอก', 'Olive'], ['#6b2f45', 'ม่วงองุ่น', 'Grape']] },
    coast: { name: 'ชายฝั่งสีคราม', dots: ['#2f63b2', '#f2c94c', '#ffffff'], dress: [['#8fb2e2', 'ฟ้าทะเล', 'Sea blue'], ['#f3dc92', 'เหลืองเลมอน', 'Lemon'], ['#2a5596', 'น้ำเงินคราม', 'Cobalt']] },
    forest: { name: 'สวนในม่านหมอก', dots: ['#3f6a4c', '#eab6cf', '#f7f8ea'], dress: [['#a9bf9c', 'เขียวมอส', 'Moss'], ['#e6b8cb', 'ชมพูกล้วยไม้', 'Orchid pink'], ['#3f5f49', 'เขียวป่า', 'Forest']] },
    fair: { name: 'คืนงานวัด', dots: ['#2b2768', '#d8473f', '#f2ab35'], dress: [['#e08a80', 'แดงลูกกวาด', 'Candy red'], ['#efc070', 'เหลืองหลอดไฟ', 'Bulb gold'], ['#2f7f80', 'เขียวหัวเป็ด', 'Teal']] },
    space: { name: 'ทะยานสู่ดวงจันทร์', dots: ['#262c63', '#ff6f4e', '#c6b4ee'], dress: [['#5663bd', 'น้ำเงินอวกาศ', 'Space blue'], ['#f0917a', 'ส้มคอรัล', 'Coral'], ['#c3b2ea', 'ม่วงดาวเหนือ', 'Starlight lilac']] },
    zoo: { name: 'สวนสัตว์ในฝัน', dots: ['#3f7a44', '#ef8a4a', '#fff0cf'], dress: [['#cdb08a', 'น้ำตาลยีราฟ', 'Giraffe tan'], ['#f0a273', 'ส้มสิงโต', 'Lion orange'], ['#7fa877', 'เขียวใบไม้', 'Leaf green']] },
    seal: { name: 'ตราครั่งสีฟ้า', dots: ['#5f80a8', '#dfe7f1', '#93a78a'], dress: [['#7f9cc0', 'ฟ้าหม่น', 'Dusty blue'], ['#dcd6c8', 'ครีมงาช้าง', 'Ivory'], ['#93a78a', 'เขียวเสจ', 'Sage']] },
    gatsby: { name: 'ค่ำคืนแกตส์บี้', dots: ['#0d4634', '#e2b04a', '#f6eedb'], dress: [['#1f6a4f', 'เขียวมรกต', 'Emerald'], ['#c89a45', 'ทอง', 'Gold'], ['#2b2b2b', 'ดำ', 'Black']] },
    velvet: { name: 'กำมะหยี่สีไวน์', dots: ['#7a1730', '#fbf3e8', '#d98a97'], dress: [['#7a1730', 'แดงไวน์', 'Burgundy'], ['#c98390', 'ชมพูกุหลาบ', 'Dusty rose'], ['#a8876a', 'น้ำตาลทอง', 'Champagne tan']] },
    ivy: { name: 'สวนซุ้มโค้ง', dots: ['#1f4a37', '#fffdf4', '#a9bfa0'], dress: [['#1f4a37', 'เขียวเข้ม', 'Deep green'], ['#8fa585', 'เขียวเสจ', 'Sage'], ['#d8d3c2', 'งาช้าง', 'Ivory']] },
    pearl: { name: 'มุกกุหลาบ', dots: ['#c39390', '#fbf3e6', '#6f4f50'], dress: [['#d9aaa4', 'ชมพูกุหลาบ', 'Dusty rose'], ['#e3d3bd', 'ครีมมุก', 'Pearl cream'], ['#8a6460', 'น้ำตาลกุหลาบ', 'Rose brown']] },
    autumn: { name: 'ใบไม้ร่วง', dots: ['#b5532f', '#f3eadf', '#e0a04a'], dress: [['#b5532f', 'อิฐแดง', 'Terracotta'], ['#cf9a5a', 'น้ำตาลทอง', 'Golden tan'], ['#5a3322', 'น้ำตาลไม้', 'Wood brown']] },
    mocha: { name: 'โบว์ซาตินมอคค่า', dots: ['#4a2a1e', '#fbf7f1', '#d2a765'], dress: [['#6b4433', 'น้ำตาลมอคค่า', 'Mocha'], ['#c9a48a', 'น้ำตาลนม', 'Latte'], ['#a58391', 'ม่วงหม่น', 'Dusty mauve']] },
    emerald: { name: 'มรกตใต้แสงเทียน', dots: ['#0a1d14', '#d6d0c2', '#c79a90'], dress: [['#14402e', 'เขียวมรกต', 'Emerald'], ['#7f9484', 'เขียวหม่น', 'Muted green'], ['#cfc5ae', 'ครีมหิน', 'Stone']] },
    folk: { name: 'ผ้าทอทุ่งหญ้า', dots: ['#5b432e', '#f3dfb4', '#b5533c'], dress: [['#6d4e36', 'น้ำตาลไม้', 'Wood brown'], ['#c79a63', 'น้ำผึ้ง', 'Honey'], ['#8a8a5c', 'เขียวหญ้าแห้ง', 'Dry grass']] },
    meadow: { name: 'ดอกไม้ป่าสีไวน์', dots: ['#6d1a2b', '#fdf7ea', '#d98a5a'], dress: [['#6d1a2b', 'แดงไวน์', 'Wine'], ['#d99a94', 'ชมพูดอกไม้', 'Petal pink'], ['#8d9468', 'เขียวใบไม้แห้ง', 'Pressed leaf']] },
    olive: { name: 'ริมทะเลสาบมะกอก', dots: ['#5a6142', '#f4f0e2', '#b0b58c'], dress: [['#5a6142', 'เขียวมะกอก', 'Olive'], ['#a3a883', 'เขียวหญ้าอ่อน', 'Soft olive'], ['#d8cfb4', 'ครีมลินิน', 'Linen']] },
    navy: { name: 'จดหมายกรมท่า', dots: ['#1b2f5c', '#fcfbf6', '#c79a45'], dress: [['#1b2f5c', 'กรมท่า', 'Navy'], ['#8fa3c4', 'ฟ้าหม่น', 'Dusty blue'], ['#d2b98a', 'ทองแชมเปญ', 'Champagne']] },
    locket: { name: 'ล็อกเก็ตลูกไม้แดง', dots: ['#5c0a1a', '#f6efe3', '#e9c1b0'], dress: [['#7a1226', 'แดงไวน์', 'Wine'], ['#174a36', 'เขียวมรกต', 'Emerald'], ['#c9a45c', 'ทองเก่า', 'Old gold']] },
    glass: { name: 'เรือนกระจก', dots: ['#5f7146', '#f3ede0', '#c9c8ae'], dress: [['#6f8258', 'เขียวใบไม้', 'Leaf green'], ['#b4bd9a', 'เขียวเสจ', 'Sage'], ['#dccdaa', 'ครีมทราย', 'Sand']] },
    gilt: { name: 'ใบไม้เส้นทอง', dots: ['#4c5340', '#f1ebe0', '#b98a36'], dress: [['#4c5340', 'เขียวมะกอกเข้ม', 'Deep olive'], ['#8d957f', 'เขียวเสจ', 'Sage'], ['#cdb68c', 'เบจทอง', 'Golden beige']] },
    euca: { name: 'ยูคาลิปตัสสีน้ำ', dots: ['#8a9a78', '#faf6ea', '#34422e'], dress: [['#7f9470', 'เขียวยูคาลิปตัส', 'Eucalyptus'], ['#b9c5aa', 'เขียวอ่อน', 'Soft green'], ['#e0d5bd', 'ครีมงาช้าง', 'Ivory']] },
    letter: { name: 'จดหมายรักสีฟ้า', dots: ['#5a799c', '#ffffff', '#dcbfa6'], dress: [['#6484a6', 'ฟ้าหม่น', 'Dusty blue'], ['#b9cadb', 'ฟ้าอ่อน', 'Pale blue'], ['#d9c4b0', 'แชมเปญ', 'Champagne']] },
    mauve: { name: 'แมกโนเลียม่วงหม่น', dots: ['#8a6672', '#f9f3f1', '#c49a52'], dress: [['#8a6672', 'ม่วงหม่น', 'Dusty mauve'], ['#d8bcc0', 'ชมพูกลีบบัว', 'Soft pink'], ['#e9dccb', 'ครีมงาช้าง', 'Ivory']] },
    terra: { name: 'ซองอิฐใบเมเปิล', dots: ['#a9482b', '#fcf5ea', '#e89a6c'], dress: [['#a9482b', 'ส้มอิฐ', 'Terracotta'], ['#dc9a68', 'พีชอบอุ่น', 'Warm peach'], ['#8b8a54', 'เขียวมะกอกอ่อน', 'Soft olive']] },
    dusk: { name: 'โพล้เพล้ไฮเดรนเยีย', dots: ['#34496b', '#f4e9dc', '#7391c0'], dress: [['#34496b', 'น้ำเงินหม่น', 'Dusty navy'], ['#7f95b5', 'ฟ้าหม่น', 'Dusty blue'], ['#efe2cd', 'ครีมอุ่น', 'Warm cream']] },
    garden: { name: 'ซองขาวสวนเสจ', dots: ['#76834c', '#fdfdfa', '#c0d0bf'], dress: [['#76834c', 'เขียวมะกอก', 'Olive'], ['#a9b38a', 'เขียวเสจ', 'Sage'], ['#d9d29a', 'เหลืองนวล', 'Pale yellow']] },
    toile: { name: 'ภาพพิมพ์วิลล่าไวน์', dots: ['#4a0c18', '#ece3d3', '#b98d3c'], dress: [['#5a1220', 'ไวน์เบอร์กันดี', 'Burgundy'], ['#d8b798', 'เบจแชมเปญ', 'Champagne'], ['#8a5560', 'กุหลาบแห้ง', 'Dusty rose']] },
    relief: { name: 'กระดาษฉลุโบตั๋น', dots: ['#6d1524', '#f6e6db', '#c4525a'], dress: [['#6d1524', 'แดงเบอร์กันดี', 'Burgundy'], ['#b5595f', 'กุหลาบเข้ม', 'Deep rose'], ['#dcb398', 'เบจพีช', 'Peach beige']] },
    arch: { name: 'ซุ้มปูนมะลิขาว', dots: ['#4d6338', '#f4ede2', '#a99a7e'], dress: [['#4d6338', 'เขียวใบไม้', 'Leaf green'], ['#a3b08c', 'เขียวเสจ', 'Sage'], ['#dccbb0', 'เบจครีม', 'Cream beige']] },
    podere: { name: 'ประตูสวนไซเปรส', dots: ['#3f4630', '#f3ece0', '#b9995a'], dress: [['#3f4630', 'เขียวมะกอกเข้ม', 'Deep olive'], ['#8a7a4e', 'ทองหม่น', 'Antique gold'], ['#d9c7a5', 'เบจทราย', 'Sand beige']] },
    jade: { name: 'หินหยกเส้นทอง', dots: ['#0f3a2f', '#f5efe5', '#c9a45c'], dress: [['#0f3a2f', 'เขียวหยกเข้ม', 'Deep jade'], ['#b98d3c', 'ทอง', 'Gold'], ['#e3d5bd', 'แชมเปญ', 'Champagne']] },
    etch: { name: 'ภาพพิมพ์กิ่งมะกอก', dots: ['#4b5238', '#efe7da', '#b98d4a'], dress: [['#4b5238', 'เขียวมะกอก', 'Olive'], ['#a59a7c', 'เบจเขียว', 'Khaki'], ['#e6dac4', 'ครีมกระดาษ', 'Paper cream']] },
    vellum: { name: 'ซองไวน์กระดาษไข', dots: ['#5c1523', '#f6e7dc', '#c49a5a'], dress: [['#5c1523', 'ไวน์เบอร์กันดี', 'Burgundy'], ['#d3a08f', 'ชมพูนู้ด', 'Nude blush'], ['#c9a873', 'แชมเปญทอง', 'Champagne gold']] },
    candela: { name: 'แสงเทียนกุหลาบไวน์', dots: ['#efe3e3', '#5b0f22', '#7f9cc4'], dress: [['#651229', 'ไวน์เบอร์กันดี', 'Burgundy'], ['#7f9cc4', 'ฟ้าหม่น', 'Dusty blue'], ['#cfc3c4', 'เทาอ่อน', 'Soft grey']] },
    keepsake: { name: 'สมุดภาพโบตั๋นไวน์', dots: ['#f6efe6', '#651a2b', '#6a6a48'], dress: [['#651a2b', 'ไวน์เบอร์กันดี', 'Burgundy'], ['#6a6a48', 'เขียวมะกอก', 'Olive'], ['#c9a78c', 'เบจอบอุ่น', 'Warm beige']] },
    satin: { name: 'โบว์ต่วนเบอร์กันดี', dots: ['#5a0c1f', '#4c5427', '#5b6533'], dress: [['#5a0c1f', 'เบอร์กันดี', 'Burgundy'], ['#5b6533', 'เขียวมะกอก', 'Olive'], ['#e6cfa4', 'แชมเปญ', 'Champagne']] },
    bordeaux: { name: 'บานซุ้มกำมะหยี่', dots: ['#430817', '#2b3019', '#3a4220'], dress: [['#430817', 'บอร์โดเข้ม', 'Bordeaux'], ['#3a4220', 'เขียวมะกอกเข้ม', 'Deep olive'], ['#cdb08a', 'เบจทอง', 'Golden beige']] },
    blush: { name: 'ซุ้มพีโอนีชมพู', dots: ['#fbe7e7', '#8f4a5c', '#e5a9b5'], dress: [['#8f4a5c', 'กุหลาบแห้ง', 'Dusty rose'], ['#e5a9b5', 'ชมพูพีโอนี', 'Peony pink'], ['#b9a5cc', 'ม่วงไลแลค', 'Lilac']] },
    crystal: { name: 'โคมคริสตัลฟ้าใส', dots: ['#e3edf7', '#4d6d94', '#a9c3de'], dress: [['#4d6d94', 'ฟ้าหม่น', 'Steel blue'], ['#a9c3de', 'ฟ้าน้ำแข็ง', 'Ice blue'], ['#c3cad3', 'เงิน', 'Silver']] },
    lace: { name: 'ลูกไม้ผ้าไหมงาช้าง', dots: ['#f1e8db', '#5e1426', '#737f4e'], dress: [['#5e1426', 'ไวน์', 'Wine'], ['#737f4e', 'เขียวมะกอก', 'Olive'], ['#eadfcb', 'ครีม', 'Cream']] },
    lily: { name: 'ลิลลี่ไวน์ริบบิ้นบาง', dots: ['#f3e9dc', '#5c1020', '#b06a6a'], dress: [['#5c1020', 'ไวน์เข้ม', 'Deep wine'], ['#b06a6a', 'ชมพูอิฐ', 'Brick rose'], ['#dcc9b0', 'แชมเปญ', 'Champagne']] },
    aisle: { name: 'ทางเดินม่านฟ้า', dots: ['#7897bd', '#5a1022', '#7897bd'], dress: [['#5a1022', 'เบอร์กันดี', 'Burgundy'], ['#7897bd', 'ฟ้าหม่น', 'Dusty blue'], ['#d9b77c', 'ทอง', 'Gold']] },
    cocoa: { name: 'ช็อกโกแลตเดซี่', dots: ['#3e2416', '#4f6a30', '#5c7a3c'], dress: [['#3e2416', 'ช็อกโกแลต', 'Chocolate'], ['#5c7a3c', 'เขียวมอส', 'Moss green'], ['#c9a98c', 'ลาเต้', 'Latte']] }
  };
  const FONTS = { hand: 'ลายมืออ่อนหวาน', classic: 'หรูคลาสสิก', modern: 'เรียบโมเดิร์น' };
  // ชุดฟอนต์ที่จับคู่มาแล้ว: [ชื่อ, แบบเดิมของระบบ หรือ ฟอนต์หัวข้อ, ฟอนต์เนื้อหา]
  const PAIRS = [['ของธีมนี้', 'hand'], ['หรูคลาสสิก', 'classic'], ['เรียบโมเดิร์น', 'modern'], ['หวานละมุน', 'charm', 'maitree'], ['โรแมนติก', 'srisakdi', 'taviraj'], ['นิตยสาร', 'fahkwang', 'krub'], ['พิธีการ', 'chonburi', 'sarabun'], ['อบอุ่น', 'sriracha', 'niramit'], ['น่ารัก', 'mali', 'mali'], ['มินิมอล', 'anuphan', 'anuphan']];
  const KINDS = { '': 'ทั้งหมด', hand: 'ลายมือ', elegant: 'หรูหรา', read: 'อ่านง่าย', modern: 'โมเดิร์น', fun: 'สนุก' };
  const NAMES = { gallery: 'รูปของเรา', count: 'นับถอยหลัง', place: 'สถานที่', plan: 'กำหนดการ', dress: 'การแต่งกาย', menu: 'เมนูอาหาร', gift: 'ซองของขวัญ', rsvp: 'ตอบรับคำเชิญ' };
  const PLAN_ICONS = [...BASE.config.plan.map(p => p[1]),
    'M24 42c-12-9-17-15-17-22a9 9 0 0117-4 9 9 0 0117 4c0 7-5 13-17 22z', 'M6 15h9l3-5h12l3 5h9v24H6zM24 19a7.500 7.500 0 100 15 7.500 7.500 0 000-15z',
    'M24 40c-10 0-17-6-19-15 6 0 10 2 13 6-3-8-1-15 6-22 7 7 9 14 6 22 3-4 7-6 13-6-2 9-9 15-19 15z', 'M8 21h32v20H8zM6 14h36v7H6zM24 14v27M24 14c-9 0-12-3-10-7s8 0 10 7c2-7 8-11 10-7s-1 7-10 7z'];

  /* ---------- ฉบับร่าง + ย้อนกลับ ---------- */
  // คัดลอกโครงแต่ใช้สตริงร่วมกัน รูปที่ฝังมาจึงไม่ถูกทำซ้ำทุกขั้นที่ย้อนได้
  const copy = v => Array.isArray(v) ? v.map(copy) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, copy(x)])) : v;
  let past = [], future = [], lastKey = '', lastAt = 0, saveT = 0;
  const d = () => Draft.data;
  function save() { clearTimeout(saveT); saveT = setTimeout(() => { if (!Draft.write()) toast.bad('เครื่องนี้เก็บเพิ่มไม่ได้แล้ว ลองลดจำนวนรูป'); Cloud.later(); }, 250); }
  addEventListener('pagehide', () => d() && Draft.write());
  // พิมพ์ต่อเนื่องที่เดิมนับเป็นขั้นเดียว กดย้อนครั้งเดียวกลับทั้งประโยค
  // วาดการ์ดใหม่ทั้งใบทำให้หน้าสั้นลงชั่วครู่ เบราว์เซอร์จึงเลื่อนหน้าเอง จำที่ของชิ้นที่กำลังแก้ไว้แล้วพากลับ
  function redraw() {
    const e = marked, y = scrollY, top = e?.getBoundingClientRect().top, done = applyDraft();
    const by = e?.isConnected ? e.getBoundingClientRect().top - top : y - scrollY; if (Math.abs(by) > 1) scrollBy({ top: by, behavior: 'instant' }); return done;
  }
  function change(key, fn, live) {
    if (key !== lastKey || Date.now() - lastAt > 2500) { past.push(copy(d())); if (past.length > 40) past.shift(); }
    Track.hit('change'); lastKey = key; lastAt = Date.now(); future = []; fn(d()); save(); bar(); return live ? live() : redraw();
  }
  function step(from, to) { if (!from.length || root.classList.contains('busy')) return; /* กำลังเปลี่ยนธีมอยู่ ย้อนตอนนี้จะโดนธีมใหม่เขียนทับ */ to.push(copy(d())); Draft.data = from.pop(); lastKey = ''; save(); redraw(); bar(); if (view) sheets[view.kind](view.arg); }
  const words = (l, k) => k.split('.').reduce((o, i) => o?.[i], TEXT[l]);
  function put(dr, l, key, val) {
    const [top, ...rest] = key.split('.'); if (!rest.length) return void (dr.text[l][top] = val);
    const v = copy(TEXT[l][top]); let o = v; while (rest.length > 1) o = o[rest.shift()]; o[rest[0]] = val; dr.text[l][top] = v;
  }
  const liveText = (l, key) => () => { TEXT[l][key.split('.')[0]] = d().text[l][key.split('.')[0]]; if (l === lang) $$(`[data-t="${key}"]`).forEach(fillText); if (key.startsWith('photos.') && l === lang) onLang.forEach(f => f()); };

  /* ---------- วันที่: แก้ที่เดียว ข้อความวันที่ทุกแห่งเปลี่ยนตาม ---------- */
  const say2 = (t, l) => new Date(t).toLocaleDateString(l === 'th' ? 'th-TH-u-ca-buddhist' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Bangkok' }).replace('พ.ศ. ', '');
  const MONTH = 30 * 864e5;
  function setDate(day, time) {
    const iso = `${day}T${time}:00+07:00`; if (isNaN(new Date(iso))) return;
    const was = +new Date(CONFIG.date), now = +new Date(iso);
    change('date', dr => {
      dr.date = iso;
      for (const l of ['th', 'en']) for (const k of ['date', 'seeYou', 'joinNote', 'quote1', 'quote2', 'until']) {
        const s = TEXT[l][k], n = s.replaceAll(say2(was, l), say2(now, l)).replaceAll(say2(was - MONTH, l), say2(now - MONTH, l)); if (n !== s) dr.text[l][k] = n;
      }
    });
  }
  const parts = () => { const t = new Date(+new Date(CONFIG.date) + 7 * 36e5).toISOString(); return [t.slice(0, 10), t.slice(11, 16)]; };

  /* ---------- รูป: เลือก จัดตำแหน่ง ย่อ ---------- */
  function pickFile() { return new Promise(ok => { const i = el('input', { type: 'file', accept: 'image/*', hidden: true }); i.onchange = () => { ok(i.files[0]); i.remove(); }; i.oncancel = () => { ok(null); i.remove(); }; document.body.append(i); i.click(); }); }
  async function openImage() {
    const f = await pickFile(); if (!f) return null; const url = URL.createObjectURL(f), im = new Image();
    try { await new Promise((ok, no) => { im.onload = ok; im.onerror = no; im.src = url; }); return im; } catch { toast.bad('เปิดรูปนี้ไม่ได้ ลองเลือกไฟล์ JPG หรือ PNG'); URL.revokeObjectURL(url); return null; }
  }
  // ลากเลื่อนและซูมในกรอบเดียวกับที่จะเห็นบนการ์ด จะได้ไม่ตัดหน้าใครออก
  async function crop(w, h, done, round) {
    const im = await openImage(); if (!im) return; const cv = el('canvas', { width: w, height: h, className: 'cropper' + (round ? ' round' : '') }), c = cv.getContext('2d');
    const base = Math.max(w / im.naturalWidth, h / im.naturalHeight); let z = 1, x = .5, y = .4;
    const draw = () => { const s = base * z, iw = im.naturalWidth * s, ih = im.naturalHeight * s; c.imageSmoothingQuality = 'high'; c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.drawImage(im, (w - iw) * x, (h - ih) * y, iw, ih); };
    let p = null; cv.onpointerdown = e => { p = [e.clientX, e.clientY, x, y]; cv.setPointerCapture(e.pointerId); }; cv.onpointerup = cv.onpointercancel = () => p = null;
    cv.onpointermove = e => { if (!p) return; const k = w / cv.clientWidth, s = base * z, rx = im.naturalWidth * s - w, ry = im.naturalHeight * s - h, lim = v => Math.min(1, Math.max(0, v)); if (rx > 1) x = lim(p[2] - (e.clientX - p[0]) * k / rx); if (ry > 1) y = lim(p[3] - (e.clientY - p[1]) * k / ry); draw(); };
    draw(); const back = view;
    open('จัดรูปให้พอดี', { kind: 'crop' }, cv, field('ซูม', el('input', { type: 'range', id: 'ed-zoom', min: 1, max: 3, step: .01, value: 1, oninput: e => { z = +e.target.value; draw(); } })), el('p', { className: 'tip' }, 'ลากรูปเพื่อเลื่อนตำแหน่ง'),
      el('button', { type: 'button', className: 'main', onclick: () => { const u = cv.toDataURL('image/jpeg', .84); URL.revokeObjectURL(im.src); view = back; done(u); if (back && sheets[back.kind]) sheets[back.kind](back.arg); else shut(); } }, 'ใช้รูปนี้'));
  }

  /* ---------- แผ่นเครื่องมือ ---------- */
  let view = null, marked = null;
  const title = el('h2', { id: 'ed-title' }), body = el('div', { className: 'body' }), sheet = el('section', { id: 'sheet', hidden: true, 'aria-labelledby': 'ed-title' }, el('header', {}, title, btn('ปิด', I.x, () => shut(), 'close')), body);
  const field = (label, input, extra) => el('label', { className: 'field' }, el('span', {}, label), input, extra);
  function open(name, v, ...kids) {
    if (v.kind === 'share') { Track.hit('share'); Track.view('share'); } else if (view?.kind === 'share') Track.view('edit');
    const same = view && view.kind === v.kind && view.arg === v.arg, top = body.scrollTop; view = v; title.textContent = name; body.replaceChildren(...kids.filter(Boolean)); body.scrollTop = same ? top : 0;
    sheet.hidden = false; frame(); root.classList.add('sheet-open'); root.classList.toggle('cropping', v.kind === 'crop'); bar();
  }
  function shut() { if (view?.kind === 'share') Track.view('edit'); view = null; frame(); sheet.hidden = true; root.classList.remove('sheet-open', 'cropping'); mark(null); bar(); }
  function mark(e) { marked?.classList.remove('picked'); marked = e; e?.classList.add('picked'); }
  /* แตะตรงไหนต้องแก้อยู่ตรงนั้น: เห็นครบแล้วไม่ขยับเลย ถูกแผ่นเครื่องมือบังจึงเลื่อนเท่าที่พอให้พ้น ห้ามพาไปจัดกลางจอ
     ของที่สูงกว่าที่ว่าง (รูปเต็มจอ) ให้เต็มช่องที่เห็นก็พอ */
  function reveal(e) { requestAnimationFrame(() => {
    const r = e.getBoundingClientRect(), a = 76, b = (innerWidth >= 1000 || sheet.hidden ? innerHeight : sheet.offsetTop) - 16; /* offsetTop: แผ่นยังเลื่อนขึ้นไม่สุด ตำแหน่งที่วาดอยู่ตอนนี้จึงใช้ไม่ได้ */ if (!r.width && !r.height) return;
    const up = r.top - a, down = r.bottom - b, by = r.height <= b - a ? (up < 0 ? up : Math.max(0, down)) : up > 0 ? up : Math.min(0, down);
    if (Math.abs(by) > 1) scrollBy({ top: by, behavior: calm ? 'instant' : 'smooth' });
  }); }

  const area = (l, key, id) => { const v = words(l, key) ?? '', t = el('textarea', { id, value: v, rows: Math.max(1, v.split('\n').length), lang: l, maxLength: 220 }); t.oninput = () => { t.rows = Math.max(1, t.value.split('\n').length); change(`${l}.${key}`, dr => put(dr, l, key, t.value), liveText(l, key)); }; return t; };
  const two = key => [lang, lang === 'th' ? 'en' : 'th'].map((l, i) => field(l === 'th' ? 'ภาษาไทย' : 'ภาษาอังกฤษ', area(l, key, 'ed-t' + i)));
  const move = (list, i, by) => { const a = [...list], [x] = a.splice(i, 1); a.splice(i + by, 0, x); return a; };

  /* ---------- แต่งตัวหนังสือ: ฟอนต์ ขนาด สี หนา ----------
     ช่องที่ขึ้นต้นด้วย @ คือทั้งการ์ด (@head หัวข้อกับชื่อ, @text ข้อความที่เหลือ) นอกนั้นคือเฉพาะจุดที่แตะ */
  let planPart = 'planName', dotsOpen = false, listFrom = null;
  // หลังบ้านรุ่นเก่ายังเก็บค่าพวกนี้ไม่ได้ ถ้าเปิดให้ใช้ การ์ดจะบันทึกไม่ผ่าน
  const canPic = () => !('price' in Cloud.config) || Cloud.config.hall >= 2;
  // แต่ละธีมใช้กรอบคนละสัดส่วน ให้จัดรูปในกรอบเดียวกับที่จะเห็นจริง ธีมที่ยังเป็นภาพวาดไม่มีกรอบให้วัด ใช้แนวนอน
  const shape = im => { const cs = getComputedStyle(im), W = im.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), H = im.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom), k = W > 40 && H > 40 ? Math.min(2, Math.max(.6, H / W)) : .8, w = k > 1.3 ? 900 : 1000; return [w, Math.round(w * k)]; };
  const canHall = () => !('price' in Cloud.config) || Cloud.config.hall >= 1;
  // ทางเข้าสำรองของรูปสถานที่ บางธีมเป็นภาพวาด แตะที่รูปไม่ได้
  const hallButton = () => canHall() && !(CONFIG.hidden || []).includes('place') && el('button', { type: 'button', className: 'quiet', onclick: () => { mark(null); go('place'); sheets.hall(); } }, 'รูปสถานที่จัดงาน');
  const canStyle = () => !('price' in Cloud.config) || Cloud.config.type >= 1;
  const look = k => k[0] === '@' ? { f: d().fonts?.[k.slice(1)], s: d().size?.[k.slice(1)] } : d().style?.[k] || {};
  const relook = () => { for (const k of ['fonts', 'size', 'style']) { if (d()[k]) CONFIG[k] = copy(d()[k]); else delete CONFIG[k]; } Acts.fit(); };
  function setLook(k, o, key = 'look') {
    change(`${key}.${k}`, dr => {
      const drop = (a, b) => { if (!Object.keys(a[b]).length) delete a[b]; };
      if (k[0] === '@') { const w = k.slice(1); for (const [p, v] of Object.entries(o)) { const t = p === 'f' ? 'fonts' : 'size'; dr[t] = { ...dr[t] }; if (v == null || p === 's' && v === 100) delete dr[t][w]; else dr[t][w] = v; drop(dr, t); } return; }
      const n = { ...dr.style?.[k], ...o }; for (const p in n) if (n[p] == null || p === 's' && n[p] === 100) delete n[p]; dr.style = { ...dr.style, [k]: n }; if (!Object.keys(n).length) delete dr.style[k]; drop(dr, 'style');
    }, relook);
  }
  const clampSize = s => Math.max(50, Math.min(220, Math.round(s)));
  const faceName = k => { const own = look(k).f; if (own) return Type.FACES[own]?.name || own; if (k[0] === '@') return 'ฟอนต์ของธีม'; const b = Type.blocks(k)[0], g = CONFIG.fonts?.[b && Type.isHead(k, b) ? 'head' : 'text']; return Type.FACES[g]?.name || Type.now(k)?.font || 'ฟอนต์ของธีม'; };
  function styler(k) {
    if (!k || !canStyle()) return null; const all = k[0] === '@', L = look(k), now = all ? null : Type.now(k); if (!all && !now) return null;
    const s = () => look(k).s || 100, unit = now ? now.px / (s() * now.part) : 1; let full = false;
    const box = el('input', { type: 'text', inputMode: 'numeric', 'aria-label': all ? 'ขนาดเป็นเปอร์เซ็นต์' : 'ขนาดตัวหนังสือ', maxLength: 4 });
    const show = () => { const n = all ? s() : Type.now(k)?.px || 0; box.value = Math.round(n) + (all ? '%' : ''); minus.disabled = s() <= 50; plus.disabled = s() >= 220; };
    // ชนขอบการ์ดแล้วเก็บเท่าที่พอดีจริง กดลดครั้งต่อไปจะได้เห็นผลทันที
    const to = v => { const want = clampSize(v); setLook(k, { s: want }, 'size'); const r = all ? 1 : Type.now(k)?.part ?? 1; if (r < .995) { setLook(k, { s: clampSize(Math.max(Math.min(want, 100), want * r)) }, 'size'); if (!full) toast.ok('ใหญ่สุดแล้ว ใหญ่กว่านี้จะชนภาพหรือขอบ'); full = true; } else full = false; show(); };
    const by = n => n > 0 && !all && Type.now(k).part < .995 ? toast.ok('ใหญ่สุดแล้ว ใหญ่กว่านี้จะชนภาพหรือขอบ') : all ? to(s() + n * 5) : to((Math.round(Type.now(k).px) + n) / unit);
    const hold = (b, n) => { let t = 0; const stop = () => { clearTimeout(t); t = 0; }; b.onpointerdown = () => { const go = w => t = setTimeout(() => { if (b.disabled) return; by(n); go(70); }, w); go(420); }; b.onpointerup = b.onpointerleave = b.onpointercancel = stop; b.onclick = () => by(n); };
    const minus = el('button', { type: 'button', 'aria-label': 'เล็กลง' }, '−'), plus = el('button', { type: 'button', 'aria-label': 'ใหญ่ขึ้น' }, '+'); hold(minus, -1); hold(plus, 1);
    box.onfocus = () => box.select(); box.onkeydown = e => { if (e.key === 'Enter') box.blur(); if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); by(e.key === 'ArrowUp' ? 1 : -1); } };
    box.onchange = () => { const n = parseFloat(box.value.replace(/[^\d.]/g, '')); if (n) to(all ? n : n / unit); else show(); };
    const fb = el('button', { type: 'button', className: 'face', 'aria-label': `ฟอนต์ ${faceName(k)} แตะเพื่อเปลี่ยน`, onclick: () => { listFrom = view; sheets.face(k); } }, el('span', {}, faceName(k)), icon(I.down)); const f = Type.load(L.f); if (f) fb.firstChild.style.fontFamily = Type.css(f);
    const row = el('div', { className: 'styler', role: 'toolbar', 'aria-label': 'แต่งตัวหนังสือ' }, fb, el('div', { className: 'size' + (all ? ' pc' : '') }, minus, box, plus)); const wrap = el('div', { className: 'stylebox' }, row); wrap.fresh = show; show(); if (all) return wrap;
    const again = () => { const n = styler(k); wrap.replaceWith(n); };
    const one = Type.FACES[L.f]?.w.length === 1; if (k !== 'date') row.append(el('button', { type: 'button', className: 'bold', 'aria-label': 'ตัวหนา', 'aria-pressed': String(now.bold && !one), disabled: one, onclick: () => { setLook(k, { b: !now.bold }, 'bold'); again(); } }, 'B'));
    const tint = el('button', { type: 'button', className: 'tint', 'aria-label': 'สีตัวหนังสือ', 'aria-expanded': String(dotsOpen), onclick: () => { dotsOpen = !dotsOpen; again(); const b = spot(); if (b) reveal(b); } }, 'A'); tint.style.setProperty('--c', now.color); row.append(tint);
    if (dotsOpen) {
      const sk = SKINS[CONFIG.skin || 'rose'], cols = [...new Set([...[...sk.dots, ...(sk.dress || []).map(x => x[0])].slice(0, 5), '#2d2427', '#ffffff', '#b98a36', '#7a1730'].map(c => c.toLowerCase()))];
      const pickC = c => { setLook(k, { c }, 'tint'); tint.style.setProperty('--c', c || Type.now(k).color); $$('button', dots).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.c === (c || '')))); };
      const own = el('input', { type: 'color', value: L.c || '#8a4a50', 'aria-label': 'เลือกสีเอง', oninput: e => pickC(e.target.value) });
      const dots = el('div', { className: 'dots', role: 'group', 'aria-label': 'สีตัวหนังสือ' }, el('button', { type: 'button', className: 'auto', 'data-c': '', 'aria-pressed': String(!L.c), onclick: () => { pickC(null); again(); } }, 'สีของธีม'), ...cols.map(c => { const b = el('button', { type: 'button', 'data-c': c, 'aria-label': 'สี ' + c, 'aria-pressed': String(L.c === c), onclick: () => pickC(c) }); b.style.setProperty('--c', c); return b; }), el('label', { className: 'own', title: 'เลือกสีเอง' }, own)); wrap.append(dots);
    }
    if (d().style?.[k]) wrap.append(el('button', { type: 'button', className: 'undo1', onclick: () => { setLook(k, { f: null, s: null, c: null, b: null }, 'reset'); again(); } }, 'กลับเป็นแบบของธีม'));
    return wrap;
  }
  /** รายการฟอนต์ เห็นข้อความจริงของตัวเองในทุกแบบ โหลดไฟล์ฟอนต์เฉพาะแถวที่เลื่อนมาถึง */
  let kind = '';
  function fontList(k) {
    const all = k[0] === '@', b = all ? null : Type.blocks(k)[0], names = `${words(lang, 'name1')} & ${words(lang, 'name2')}`;
    const sample = (k === '@text' ? words(lang, 'quote1') + ' ' + words(lang, 'quote2').split('\n')[0] : all || k === 'names' || k === 'sign' ? names : k === 'date' ? words(lang, 'date') : (b?.innerText || names).split('\n').find(x => x.trim()) || names).slice(0, 34);
    const see = new IntersectionObserver(E => { for (const e of E) if (e.isIntersecting) { const f = Type.load(e.target.dataset.face); if (f) e.target.firstChild.style.fontFamily = Type.css(f); see.unobserve(e.target); } }, { root: body, rootMargin: '160px 0px' });
    const row = (id, text, label) => el('button', { type: 'button', 'data-face': id, 'aria-pressed': String((look(k).f || '') === id), onclick: () => { setLook(k, { f: id || null }, 'face'); $$('.faces button', body).forEach(x => x.setAttribute('aria-pressed', String(x.dataset.face === id))); } }, el('b', {}, text), el('span', {}, label));
    const rows = el('div', { className: 'faces', role: 'group', 'aria-label': 'ฟอนต์' }), draw = () => { see.disconnect(); rows.replaceChildren(...(kind ? [] : [row('', 'ฟอนต์ของธีม', 'แบบที่ธีมนี้ออกแบบมา')]), ...Object.values(Type.FACES).filter(f => !kind || f.kind === kind).map(f => row(f.id, sample, f.name))); $$('[data-face]:not([data-face=""])', rows).forEach(e => see.observe(e)); $$('button', chips).forEach(c => c.setAttribute('aria-pressed', String(c.dataset.kind === kind))); };
    const chips = el('div', { className: 'chips', role: 'group', 'aria-label': 'แนวฟอนต์' }, ...Object.entries(KINDS).map(([id, n]) => el('button', { type: 'button', 'data-kind': id, onclick: () => { kind = id; draw(); body.scrollTop = 0; } }, n)));
    const from = listFrom, prev = el('button', { type: 'button', className: 'prev', onclick: () => from && sheets[from.kind] ? sheets[from.kind](from.arg) : sheets.font() }, icon(I.left), 'กลับ');
    open('เลือกฟอนต์', { kind: 'face', arg: k }, el('div', { className: 'facetop' }, prev, chips), rows); draw(); requestAnimationFrame(() => { const on = $('.faces [aria-pressed=true]', body); if (on?.dataset.face) on.scrollIntoView({ block: 'center' }); });
  }
  function fontHome() {
    const now = d().fonts, old = CONFIG.font || 'hand', set = ([, h, t]) => { change('pair', dr => { if (t) dr.fonts = { head: h, text: t }; else { delete dr.fonts; dr.font = h; } }); fontHome(); };
    const [TS, TB] = Type.theme(), cards = el('div', { className: 'pairs', role: 'group', 'aria-label': 'ชุดฟอนต์' }, ...PAIRS.map(p => { const [n, h, t] = p, H = t && Type.load(h), B = t && Type.load(t); const b = el('b', t ? {} : { className: 'script' }, `${words(lang, 'name1')} & ${words(lang, 'name2')}`), s = el('i', {}, words(lang, 'quote1')); if (h === 'hand') { b.style.fontFamily = TS; s.style.fontFamily = TB; } if (H) b.style.fontFamily = Type.css(H); if (B) s.style.fontFamily = Type.css(B); return el('button', { type: 'button', ...(t ? {} : { 'data-font': h }), 'aria-pressed': String(t ? now?.head === h && now?.text === t : !now && old === h), onclick: () => set(p) }, b, s, el('span', {}, n)); }));
    const any = d().fonts || d().size || d().style;
    open('ตัวอักษร', { kind: 'font' }, el('p', { className: 'tip' }, 'แตะข้อความบนการ์ดเพื่อแต่งเฉพาะจุด หรือเปลี่ยนทั้งการ์ดที่นี่'), cards, el('h3', {}, 'ชื่อและหัวข้อ ทั้งการ์ด'), styler('@head'), el('h3', {}, 'ข้อความ ทั้งการ์ด'), styler('@text'),
      any && el('button', { type: 'button', className: 'quiet', onclick: () => { change('look-reset', dr => { delete dr.fonts; delete dr.size; delete dr.style; delete dr.font; }); fontHome(); } }, 'ล้างที่แต่งไว้ กลับเป็นของธีม'));
  }
  /* กรอบรอบข้อความที่เลือก ลากจุดมุมขวาล่างเพื่อย่อขยายได้เหมือนโปรแกรมออกแบบ */
  const grip = el('button', { type: 'button', 'aria-label': 'ลากเพื่อย่อหรือขยายข้อความ' }), tag = el('output', {}), pick = el('div', { id: 'edpick', hidden: true }, el('i', {}), el('i', {}), el('i', {}), grip, tag);
  let held = null, wait = 0;
  const slotNow = () => view?.kind === 'text' || view?.kind === 'face' || view?.kind === 'info' && view.arg === 'date' || view?.kind === 'plan' && view.arg != null || view?.kind === 'photos' && view.arg != null ? (view.kind === 'face' ? view.arg : view.kind === 'plan' ? planPart : view.kind === 'photos' ? 'cap' : view.kind === 'info' ? 'date' : marked && Type.slotOf(marked)) : null;
  const target = () => { if (marked && !marked.isConnected && view?.kind === 'plan') mark($$('#plan li')[view.arg]); /* แก้กำหนดการแล้วแถวถูกสร้างใหม่ เลือกแถวเดิมต่อ */ const k = slotNow(); if (!k || k[0] === '@' || !canStyle()) return null; const L = Type.blocks(k).filter(b => b.getClientRects().length); return L.find(b => marked && (b === marked || b.contains(marked) || marked.contains(b))) || L[0]; };
  // ช่องเดียวกันอาจอยู่หลายที่บนการ์ด (วันที่มีทั้งหน้าแรกและปฏิทิน) ถ้าชิ้นที่เลือกได้ไม่ใช่ตรงที่แตะ ให้ยึดตรงที่แตะ
  const spot = () => { const b = target(); return marked && !(b && (b === marked || b.contains(marked) || marked.contains(b))) ? marked : b; };
  function place() {
    const b = spot(), text = b && b === target(); pick.hidden = !b; pick.classList.toggle('whole', !text); /* รูป แผนที่ ปฏิทิน ได้กรอบเลือกแบบเดียวกับตัวหนังสือ แต่ย่อขยายไม่ได้ */ root.classList.toggle('framed', !!b); if (!b) return; // วันที่บางธีมแยกเป็นหลายชิ้นติดกัน กรอบเดียวคลุมให้ครบ
    const me = Type.box(b), R = [me, ...(text && slotNow() === 'date' ? Type.blocks('date').filter(e => e !== b && e.getClientRects().length).map(Type.box).filter(r => r.top < me.bottom + 60 && r.bottom > me.top - 60) : [])], q = { left: Math.min(...R.map(r => r.left)), top: Math.min(...R.map(r => r.top)), right: Math.max(...R.map(r => r.right)), bottom: Math.max(...R.map(r => r.bottom)) }; q.height = q.bottom - q.top;
    const c = $('#card').getBoundingClientRect(), x = Math.max(c.left + 4, q.left - 9), y = q.top - 5, w = Math.min(c.right - 4, q.right + 9) - x; Object.assign(pick.style, { left: x + scrollX + 'px', top: y + scrollY + 'px', width: w + 'px', height: q.height + 10 + 'px' });
  }
  const frame = () => { cancelAnimationFrame(wait); wait = requestAnimationFrame(() => { place(); setTimeout(place, 450); }); };
  Type.hear.push(() => { frame(); if (!held) $$('.stylebox', body).forEach(e => e.fresh?.()); });
  grip.onpointerdown = e => { const k = slotNow(), n = Type.now(k); if (!n) return; e.preventDefault(); grip.setPointerCapture(e.pointerId); const r = pick.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2; held = { k, cx, cy, s: look(k).s || 100, far: Math.hypot(e.clientX - cx, e.clientY - cy) || 1 }; pick.classList.add('held'); };
  grip.onpointermove = e => { if (!held) return; const s = clampSize(held.s * Math.hypot(e.clientX - held.cx, e.clientY - held.cy) / held.far); if (s === (look(held.k).s || 100)) return; setLook(held.k, { s }, 'grip'); tag.value = Math.round(Type.now(held.k)?.px || 0); };
  grip.onpointerup = grip.onpointercancel = () => { if (!held) return; const { k } = held, p = Type.now(k)?.part ?? 1; held = null; pick.classList.remove('held'); if (p < .995) setLook(k, { s: clampSize(Math.max(100, (look(k).s || 100) * p)) }, 'grip'); $$('.stylebox', body).forEach(x => x.fresh?.()); };
  grip.onkeydown = e => { const n = { ArrowUp: 5, ArrowRight: 5, ArrowDown: -5, ArrowLeft: -5 }[e.key]; if (!n) return; e.preventDefault(); const k = slotNow(); setLook(k, { s: clampSize((look(k).s || 100) + n) }, 'grip'); };

  /* ---------- ตุ๊กตาคู่บ่าวสาว ---------- */
  const DOLL = {
    hair: { slick: 'เรียบเสย', side: 'ปัดข้าง', messy: 'เซ็ตยุ่ง', curly: 'หยิก', bun: 'มวยต่ำ', long: 'ผมยาว', pony: 'หางม้า', bob: 'บ๊อบ' },
    tint: [['#1d1918', 'ดำ'], ['#4a2c22', 'น้ำตาลเข้ม'], ['#8a5533', 'น้ำตาลทอง'], ['#c79a62', 'บลอนด์'], ['#7a2430', 'แดงไวน์'], ['#a9a6a8', 'เทาเงิน']],
    skin: [['#fbdccb', 'ขาวอมชมพู'], ['#f1c9b2', 'ขาวเหลือง'], ['#dfab88', 'น้ำผึ้งอ่อน'], ['#c58a63', 'น้ำผึ้ง'], ['#9a6544', 'แทน'], ['#6b442f', 'เข้ม']],
    cloth: { g: [['#2e292a', 'ดำ'], ['#24365f', 'กรมท่า'], ['#8b8e97', 'เทา'], ['#e9dfcd', 'ครีม'], ['#6d2233', 'ไวน์แดง'], ['#3f5a45', 'เขียวเข้ม']], f: [['#ffffff', 'ขาว'], ['#f0dfc4', 'แชมเปญ'], ['#f4c3cb', 'ชมพูอ่อน'], ['#c5d6ee', 'ฟ้าอ่อน'], ['#d4c5e8', 'ม่วงอ่อน'], ['#b23a4e', 'แดง']] }
  };
  let who = 'f', stage = null;
  // เวทีในแผ่นเครื่องมือ: แผ่นนี้บังตุ๊กตาบนการ์ดในมือถือ จึงต้องเห็นตุ๊กตาตัวเดียวกันตรงนี้
  function dollStage(theme) {
    const S = Doll.SETS[theme], cv = el('canvas', { width: S.w, height: S.h }), mix = [0, 1].map(() => el('canvas', { width: S.w, height: S.h })), fx = el('canvas', { className: 'fx' }), box = el('div', { className: 'stage', 'data-theme': theme, role: 'img', 'aria-label': 'ตุ๊กตาที่กำลังแต่ง ปัดซ้ายขวาเพื่อหมุน' }, cv, fx), c = cv.getContext('2d');
    let o = null, at = S.face, id = 0, sp = null; const paint = () => o && Doll.draw(theme, o, at, cv);
    // ปัดนิ้วเพื่อหมุนดูรอบตัว
    let x0 = 0, a0 = 0, drag = false; box.onpointerdown = e => { drag = true; id++; x0 = e.clientX; a0 = at; box.setPointerCapture(e.pointerId); };
    box.onpointermove = e => { if (!drag) return; const n = Math.max(S.spin[0], Math.min(S.spin[1], Math.round(a0 + (e.clientX - x0) / box.clientWidth * (S.spin[1] - S.spin[0]) * 1.3))); if (n !== at) { at = n; paint(); } };
    box.onpointerup = box.onpointercancel = () => { drag = false; };
    return {
      box, theme,
      async set(next, show) {
        const was = o && structuredClone(o), me = ++id; next = structuredClone(next || {}); try { await Doll.load(theme, next); } catch { if (me === id) toast.bad('โหลดตุ๊กตาไม่สำเร็จ เช็กอินเทอร์เน็ตแล้วลองอีกครั้ง'); return; } if (me !== id) return; o = next;
        if (!was || !show || calm) { at = show || !was ? S.face : at; return paint(); }
        // หมุนหนึ่งรอบ แล้วลุคใหม่ไล่ขึ้นจากชายผ้าพร้อมประกาย
        const t0 = performance.now(), from = S.spin[0], T = 1150; sp ||= sparks(fx); let shot = 0;
        const f = t => {
          if (me !== id) return; const k = Math.min(1, Math.max(0, (t - t0) / T)), e = k * k * (3 - 2 * k); at = Math.round(from + (S.face - from) * e); const y = S.h * (1.08 - 1.16 * e);
          Doll.draw(theme, was, at, mix[0]); Doll.draw(theme, o, at, mix[1]); c.clearRect(0, 0, S.w, S.h); c.save(); c.beginPath(); c.rect(0, 0, S.w, y); c.clip(); c.drawImage(mix[0], 0, 0); c.restore(); c.save(); c.beginPath(); c.rect(0, y, S.w, S.h); c.clip(); c.drawImage(mix[1], 0, 0); c.restore();
          const g = c.createLinearGradient(0, y - 34, 0, y + 34); g.addColorStop(0, '#fff3cf00'); g.addColorStop(.5, '#fff6dce6'); g.addColorStop(1, '#fff3cf00'); c.globalCompositeOperation = 'source-atop'; c.fillStyle = g; c.fillRect(0, y - 34, S.w, 68); c.globalCompositeOperation = 'source-over';
          if (k > shot * .25 && shot < 4) { sp.burst(sp.w * (.36 + .28 * (shot % 2)), sp.h * Math.max(.1, y / S.h), 14, 90, ['#f0c465', '#fff1c9', '#ffffff'], { g: 50, life: 1, s: 1.8 }); shot++; }
          k < 1 ? requestAnimationFrame(f) : paint();
        };
        requestAnimationFrame(f);
      }
    };
  }
  function setDoll(k, val) {
    const w = who, was = CONFIG.dolls; if ((k === 'cloth' && val.toLowerCase()) === Doll.full(themeOf(skin), was)[w].cloth) return;
    change(`doll-${w}-${k}`, dr => { const n = copy(dr.dolls || {}); n[w] = { ...n[w], [k]: val }; dr.dolls = n; }); sheets.doll(); stage.set(CONFIG.dolls, true);
  }
  // ภาพย่อทรงผมตัดจากตุ๊กตาตัวจริง จึงเห็นสีผมและสีผิวที่เลือกไว้แล้ว
  async function hairThumb(cv, theme, w, id) {
    const o = copy(CONFIG.dolls || {}); o[w] = { ...o[w], hair: id }; try { await Doll.load(theme, o); } catch { return; } if (!cv.isConnected) return;
    const S = Doll.SETS[theme], t = el('canvas', { width: S.w, height: S.h }), [x, y] = Doll.head(theme, w), z = S.h * (theme === 'night' ? .15 : .2); Doll.draw(theme, o, S.face, t); cv.getContext('2d').drawImage(t, x - z / 2, y - z * .36, z, z, 0, 0, cv.width, cv.height);
  }

  const canSong = () => !('price' in Cloud.config) || Cloud.config.song >= 2;
  const canTube = () => !('price' in Cloud.config) || Cloud.config.song >= 3, songSites = () => canTube() ? 'YouTube, SoundCloud, Spotify' : 'SoundCloud, Spotify';
  const songOf = s => {
    let u; try { u = new URL(s.match(/https?:\/\/\S+/)[0]); } catch { return null; } const h = u.hostname.replace(/^(www|m)\./, ''), p = u.pathname; let m;
    if (canTube() && (h === 'youtu.be' || /^(music\.)?youtube(-nocookie)?\.com$/.test(h))) {
      const id = h === 'youtu.be' ? p.slice(1, 12) : u.searchParams.get('v') || (p.match(/^\/(?:shorts|embed|live)\/([\w-]{11})/) || [])[1], t = (u.searchParams.get('t') || u.searchParams.get('start') || '').match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?$/);
      const at = t ? (+t[1] || 0) * 3600 + (+t[2] || 0) * 60 + (+t[3] || 0) : 0; return /^[\w-]{11}$/.test(id || '') ? { k: 'yt', id, ...(at > 0 && at <= 36000 && { at }) } : null;
    }
    if (h === 'open.spotify.com' && (m = p.match(/\/(track|album|playlist)\/([A-Za-z0-9]{22})/))) return { k: 'sp', id: `${m[1]}/${m[2]}` };
    if (h === 'soundcloud.com' && (m = p.match(/^\/([\w-]+\/(?:sets\/)?[\w-]+)\/?$/))) return { k: 'sc', id: m[1] }; return null;
  };
  const noSong = s => /on\.soundcloud|spotify\.link/.test(s) ? 'นี่เป็นลิงก์ย่อ เปิดในเบราว์เซอร์ก่อน แล้วคัดลอกลิงก์เต็มมาวาง' : `ลิงก์นี้ใช้ไม่ได้ ใช้ลิงก์เพลงจาก ${songSites()}`;
  const mmss = n => n ? `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}` : '';
  // เพลงที่มักใช้ในงานแต่ง ตรวจแล้วว่าเล่นนอก YouTube ได้ แตะแล้วใส่ได้เลย ไม่เสียโควตาค้นและใช้ได้แม้ยังไม่ใส่ key
  const POPULAR = [['3mYVyVY-lU4', 'คู่ชีวิต', 'COCKTAIL'], ['ESEXG1HFIik', 'พรหมลิขิต', 'ธีรนัยน์ และ อภิวัชร์'], ['CO6czXRsUPI', 'บุพเพสันนิวาส', 'เอกราช สุวรรณภูมิ'], ['1H3P2CLyb6Y', 'แต่งงาน', 'PREM'], ['2Vv-BfVoq4g', 'Perfect', 'Ed Sheeran'], ['rtOvBOTyX00', 'A Thousand Years', 'Christina Perri'], ['450p7goxZqg', 'All of Me', 'John Legend'], ['vGJTaP6anOU', "Can't Help Falling in Love", 'Elvis Presley'], ['NlprozGcs80', 'Canon in D', 'Pachelbel']].map(([id, title, by]) => ({ k: 'yt', id, title, by }));
  const flat = t => t.toLowerCase().replace(/[^\p{L}\p{M}\p{N}]/gu, ''), known = q => { const w = flat(q); return POPULAR.find(v => [v.title, v.title + v.by, v.by + v.title].some(t => flat(t) === w)); };
  let found = null; // ผลค้นล่าสุด ไว้สลับเวอร์ชันได้หลังใส่เพลงแล้ว
  // ชื่อคลิปมักพ่วงคำอย่าง [Official MV] บนการ์ดเอาแค่ชื่อเพลง แก้เองต่อได้
  const tidy = t => { const cut = x => x.replace(/\s*[[(「【『][^[\](){}「」【】『』]*(official|mv|m\/v|audio|video|lyric|visualizer|version|เนื้อเพลง)[^[\](){}「」【】『』]*[\])」】』]/gi, ''); return cut(cut(t)).replace(/\s*\|.*$/, '').replace(/\s*[-–]?\s*(official\s*(mv|music video|video|audio)?|lyrics?( video)?)\s*$/i, '').trim() || t; };
  const thumb = id => el('img', { src: `https://i.ytimg.com/vi/${id}/mqdefault.jpg`, width: 320, height: 180, alt: '', loading: 'lazy', referrerPolicy: 'no-referrer' });
  const sheets = {
    song() {
      const s = CONFIG.song, up = s?.k === 'up', own = up || s?.k === 'yt', from = { up: 'ไฟล์ของคุณ', yt: 'YouTube', sc: 'SoundCloud', sp: 'Spotify' }, again = () => sheets.song();
      const use = v => { change('song', dr => { dr.song = { k: v.k, id: v.id, title: tidy(v.title || ''), by: v.by || '', ...(v.at && { at: v.at }) }; }); again(); body.scrollTop = 0; reveal($('.song')); };
      const file = el('input', { type: 'file', accept: 'audio/mpeg,audio/mp4,audio/x-m4a,.mp3,.m4a', hidden: true, onchange: async () => {
        const f = file.files[0]; file.value = ''; if (!f) return; if (f.size > 12 * 1024 * 1024) return toast.bad('ไฟล์ใหญ่เกิน 12 MB เลือกไฟล์ที่เล็กกว่านี้');
        const t = toast.wait('กำลังอัปโหลดเพลง'); pick.disabled = true;
        try { use({ k: 'up', id: await Cloud.song(f), title: f.name.replace(/\.[^.]+$/, '').replace(/_+/g, ' ').trim().slice(0, 150), by: '' }); t.ok('ใส่เพลงแล้ว กดฟังบนการ์ดได้ใน “ดูแบบแขก”'); } catch (e) { pick.disabled = false; t.bad(e.message); }
      } });
      const pick = el('button', { type: 'button', className: 'quiet', onclick: () => file.click() }, 'ใช้ไฟล์เพลงจากเครื่องแทน');
      const link = el('input', { id: 'ed-song', type: 'search', enterKeyHint: 'search', maxLength: 500, autocomplete: 'off', placeholder: canTube() ? 'ชื่อเพลง ศิลปิน หรือวางลิงก์' : 'https://soundcloud.com/…' }), say = el('p', { className: 'tip', role: 'status' }), hand = el('div', { className: 'byhand' });
      // ค้นเองไม่ได้ (ยังไม่ใส่ key หรือครบโควตาของวัน) ยังไปหยิบลิงก์จาก YouTube มาวางได้ ลูกค้าไม่ติดอยู่ตรงนี้
      const byHand = q => hand.replaceChildren(el('a', { className: 'main', href: `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`, target: '_blank', rel: 'noopener' }, icon(I.out), `เปิดหา “${q}” ใน YouTube`), el('p', { className: 'tip' }, 'เจอเพลงแล้วกด แชร์ → คัดลอกลิงก์ แล้วกลับมาวางในช่องด้านบน'));
      const go = async () => {
        const v = link.value.trim(); if (!v) return link.focus(); hand.replaceChildren(); link.blur();
        if (/https?:\/\//.test(v) || !canTube()) { const p = songOf(v); if (!p) return void (say.textContent = noSong(v)); say.textContent = 'กำลังอ่านลิงก์'; try { found = null; use({ ...await Cloud.songName({ k: p.k, id: p.id }), ...(p.at && { at: p.at }) }); toast.ok('ใส่เพลงแล้ว'); } catch (e) { say.textContent = e.message; } return; }
        const hit = known(v); if (hit && !Cloud.config.songs) { use(hit); return void toast.ok('เจอแล้ว ใส่เพลงให้แล้ว'); }
        if (!Cloud.config.songs) { say.textContent = ''; return byHand(v); }
        const t = toast.wait(`กำลังหา “${v}” ใน YouTube`); seek.disabled = true;
        try { const L = await Cloud.songs(v.slice(0, 100)); if (!L.list.length) { t.close(); seek.disabled = false; say.textContent = L.full ? 'วันนี้มีคนค้นเพลงเยอะ หยิบลิงก์จาก YouTube มาวางแทนได้เลย' : `ไม่พบ “${v}” ลองใส่ชื่อศิลปินด้วย`; return byHand(v); } found = L.list; use(L.list[0]); t.ok('เจอแล้ว ใส่เพลงให้แล้ว'); }
        catch (e) { seek.disabled = false; t.bad(e.message); byHand(v); }
      };
      const seek = el('button', { className: 'main' }, canTube() ? 'หาเพลง' : 'ใส่ลิงก์');
      const finder = el('form', { className: 'songfind', noValidate: true, onsubmit: e => { e.preventDefault(); go(); } }, field(s ? 'เปลี่ยนเพลง' : canTube() ? 'พิมพ์ชื่อเพลง ระบบหาให้' : `วางลิงก์ ${songSites()}`, link), seek);
      const row = (say, L) => el('div', { className: 'songalt' }, el('p', { className: 'tip' }, say), el('ul', {}, ...L.map(v => el('li', {}, el('button', { type: 'button', 'aria-pressed': String(v.id === s?.id), onclick: () => { use(v); toast.ok('ใส่เพลงแล้ว'); } }, thumb(v.id), el('span', { className: 'what' }, el('b', {}, v.title), el('small', {}, v.by)))))));
      const more = s?.k === 'yt' && found?.some(v => v.id === s.id), others = more && row('ยังไม่ใช่เวอร์ชันที่อยากได้ แตะเลือกอันอื่น', found), tips = canTube() && !more && row('เพลงที่มักใช้ในงานแต่ง แตะแล้วใส่ให้เลย', POPULAR);
      link.addEventListener('paste', () => setTimeout(() => { if (songOf(link.value)) go(); }));
      const part = (k, label, max, need) => field(label, el('input', { id: 'ed-song' + k, value: s[k] || '', maxLength: max, placeholder: need, oninput: e => change('song-' + k, dr => { dr.song = { ...dr.song, [k]: e.target.value }; }) }));
      const setAt = n => { change('song-at', dr => { const v = { ...dr.song }; if (n > 0 && n <= 36000) v.at = n; else delete v.at; dr.song = v; }); at.value = mmss(CONFIG.song.at); };
      const hear = up && el('audio', { controls: true, preload: 'metadata', src: Draft.base + s.id, onplay: () => Music.set(false) });
      const at = own && el('input', { id: 'ed-songat', placeholder: '0:00', value: mmss(s.at), maxLength: 7, onchange: () => { const v = at.value.trim(), m = v.match(/^(?:(\d{1,3})[:.])?(\d{1,5})$/); if (v && !m) toast.bad('ใส่เป็น นาที:วินาที เช่น 1:05'); setAt(m ? (+m[1] || 0) * 60 + +m[2] : 0); } });
      open('เพลงของเรา', { kind: 'song' },
        s && el('div', { className: 'songon' }, s.k === 'yt' ? thumb(s.id) : el('i', {}, icon(I.music)), el('span', { className: 'what' }, el('b', {}, s.title || 'เพลงที่เลือกไว้'), el('small', {}, [s.by, from[s.k]].filter(Boolean).join(' · '))), el('button', { type: 'button', className: 'quiet', onclick: () => { change('song', dr => { delete dr.song; }); again(); toast.ok('เอาเพลงออกแล้ว'); } }, 'เอาออก')),
        others,
        ...(own ? [part('title', 'ชื่อเพลง', 150, 'เช่น คู่ชีวิต'), part('by', 'ศิลปิน (ไม่ใส่ก็ได้)', 100, ''), hear || null, el('div', { className: 'songfind' }, field('เริ่มเล่นที่ (นาที:วินาที)', at), up ? el('button', { type: 'button', className: 'quiet', onclick: () => { setAt(Math.floor(hear.currentTime)); toast.ok(CONFIG.song.at ? `เริ่มที่ ${mmss(CONFIG.song.at)}` : 'เริ่มตั้งแต่ต้นเพลง'); } }, 'ใช้ท่อนที่ฟังอยู่') : '')] : []),
        ...(s ? two('songTitle') : []), finder, say, tips, hand, el('p', { className: 'tip' }, `วางลิงก์จาก ${songSites()} ก็ได้`),
        pick, file, el('p', { className: 'tip' }, 'MP3 หรือ M4A ไม่เกิน 12 MB ใช้เพลงที่คุณมีสิทธิ์นำมาใช้'),
        el('p', { className: 'tip' }, s?.k === 'sp' ? 'แขกที่ไม่ได้เข้าสู่ระบบ Spotify อาจได้ฟังแค่ตัวอย่างเพลง' : s?.k === 'yt' ? 'วิดีโอขึ้นแทนรูปบนปกแผ่นเสียง แขกกดเล่นแล้วดนตรีของธีมจะหยุดให้เอง' : up ? 'เพลงเริ่มตอนแขกเปิดซองแทนดนตรีของธีม และกดหยุดหรือเล่นที่แผ่นเพลงได้' : 'แขกกดเล่นที่แถบเพลง ดนตรีของธีมจะหยุดให้เอง'));
    },
    doll() {
      const theme = themeOf(CONFIG.skin || 'rose'), r = Doll.full(theme, CONFIG.dolls)[who], w = who, thumbs = []; if (stage?.theme !== theme) stage = dollStage(theme);
      const sw = (k, name, list, own) => el('div', { className: 'field' }, el('span', {}, name), el('div', { className: 'dots', role: 'group', 'aria-label': name }, ...list.map(([c, n]) => { const b = el('button', { type: 'button', 'aria-label': n, title: n, 'aria-pressed': String(r[k] === c), onclick: () => setDoll(k, c) }); b.style.setProperty('--c', c); return b; }),
        own ? el('label', { className: 'own', title: 'เลือกสีเอง' }, el('input', { type: 'color', value: r[k], 'aria-label': `${name} เลือกสีเอง`, onchange: e => setDoll(k, e.target.value) })) : null));
      const cloth = DOLL.cloth[w], def = Doll.SETS[theme][w];
      // ค่าเริ่มต้นคือตุ๊กตา 3D ใครอยากได้ภาพวาดหรือรูปตัวเองค่อยเปลี่ยน ลุคตุ๊กตาที่แต่งไว้ยังเก็บอยู่ เปลี่ยนกลับมาก็ไม่หาย
      // หลังบ้านรุ่นเก่ายังไม่รู้จัก pair จึงซ่อนทางเลือกไว้ก่อน ไม่อย่างนั้นการ์ดจะบันทึกไม่ได้
      const mode = CONFIG.pair || 'doll', ways = [['ตุ๊กตา 3D', 'doll'], ['ภาพวาด', 'art'], ['รูปของเรา', 'photo']], more = !Cloud.on || Cloud.config.pair === 2 || mode !== 'doll';
      const pick = el('div', { className: 'whose', role: 'group', 'aria-label': 'ใครอยู่หน้าแรก', hidden: !more }, ...ways.map(([n, m]) => el('button', { type: 'button', 'aria-pressed': String(mode === m), onclick: () => { if (mode === m) return; change('doll-use', dr => { if (m === 'doll') delete dr.pair; else dr.pair = m; }); sheets.doll(); } }, n)));
      if (more) pick.style.gridTemplateColumns = 'repeat(3, 1fr)'; else pick.style.display = 'none';
      if (mode === 'art') { open('คู่บ่าวสาวหน้าแรก', { kind: 'doll' }, pick, el('p', { className: 'tip' }, 'ภาพวาดประจำธีมนี้ เปลี่ยนธีมแล้วท่าและชุดเปลี่ยนตาม')); return; }
      if (mode === 'photo') { open('คู่บ่าวสาวหน้าแรก', { kind: 'doll' }, pick, el('p', { className: 'tip' }, 'ใช้รูปแรกในอัลบั้มของคุณ ใส่ในกรอบของธีมนี้ อยากเปลี่ยนรูปหรือสลับลำดับ กดปุ่มด้านล่าง'), el('button', { type: 'button', className: 'quiet', onclick: () => sheets.photos() }, 'เลือกรูปของเรา')); return; }
      open('แต่งตุ๊กตาให้เหมือนคุณ', { kind: 'doll' }, pick, stage.box,
        el('div', { className: 'whose', role: 'group', 'aria-label': 'แต่งใคร' }, ...[['f', 'เจ้าสาว'], ['g', 'เจ้าบ่าว']].map(([k, n]) => el('button', { type: 'button', 'aria-pressed': String(k === w), onclick: () => { who = k; sheets.doll(); } }, n))),
        el('div', { className: 'field' }, el('span', {}, 'ทรงผม'), el('div', { className: 'hairs', role: 'group', 'aria-label': 'ทรงผม' }, ...Doll.HAIR[w].map(id => { const cv = el('canvas', { width: 144, height: 144 }); thumbs.push([cv, id]); return el('button', { type: 'button', 'data-hair': id, 'aria-pressed': String(r.hair === id), onclick: () => setDoll('hair', id) }, cv, el('span', {}, DOLL.hair[id])); }))),
        sw('tint', 'สีผม', DOLL.tint), sw('skin', 'สีผิว', DOLL.skin),
        sw('cloth', theme === 'lotus' ? (w === 'g' ? 'สีโจงกระเบน' : 'สีสไบและผ้านุ่ง') : w === 'g' ? 'สีสูท' : 'สีชุดเจ้าสาว', cloth.some(x => x[0] === def) ? cloth : [[def, 'สีของธีม'], ...cloth.slice(0, 5)], true),
        CONFIG.dolls ? el('button', { type: 'button', className: 'quiet', onclick: () => { change('doll-reset', dr => delete dr.dolls); sheets.doll(); } }, 'กลับเป็นตุ๊กตาแบบเดิม') : el('p', { className: 'tip' }, 'ปัดที่ตุ๊กตาเพื่อหมุนดูรอบตัว เปลี่ยนธีมแล้วลุคนี้ตามไปด้วย'));
      stage.set(CONFIG.dolls); thumbs.forEach(([cv, id]) => hairThumb(cv, theme, w, id));
    },
    text(key) { Acts.show(key); const e = marked?.dataset.t === key ? marked : $(`#card [data-t="${key}"]`); open('แก้ข้อความ', { kind: 'text', arg: key }, e && styler(Type.slotOf(e)), ...two(key), el('p', { className: 'tip' }, 'กด Enter เพื่อขึ้นบรรทัดใหม่ ลบจนว่างเพื่อซ่อน')); },
    info(from) {
      const [day, time] = parts(), name = (l, k, label) => field(label, el('input', { id: `ed-${k}-${l}`, value: words(l, k), maxLength: 40, lang: l, oninput: e => change(`${l}.${k}`, dr => put(dr, l, k, e.target.value), liveText(l, k)) }));
      open('ข้อมูลงาน', { kind: 'info', arg: from }, from === 'date' && styler('date'),
        el('div', { className: 'pair' }, name('th', 'name1', 'ชื่อคนแรก'), name('th', 'name2', 'ชื่อคนที่สอง')),
        el('div', { className: 'pair' }, name('en', 'name1', 'ชื่ออังกฤษคนแรก'), name('en', 'name2', 'ชื่ออังกฤษคนที่สอง')),
        /[ก-๙]/.test(words('en', 'name1') + words('en', 'name2')) && el('p', { className: 'tip' }, 'ชื่ออังกฤษยังเป็นตัวไทย พิมพ์เป็น A-Z เพื่อให้แขกที่กด EN อ่านได้'),
        el('div', { className: 'pair' }, field('วันแต่งงาน', el('input', { type: 'date', id: 'ed-day', value: day, onchange: e => e.target.value && setDate(e.target.value, parts()[1]) })), field('เวลาเริ่ม', el('input', { type: 'time', id: 'ed-time', value: time, onchange: e => e.target.value && setDate(parts()[0], e.target.value) }))),
        el('p', { className: 'tip' }, 'วันที่บนการ์ด นาฬิกานับถอยหลัง และวันสุดท้ายที่ให้ตอบรับ (30 วันก่อนงาน) เปลี่ยนตามให้เอง'),
        mapField(), el('button', { type: 'button', className: 'quiet', onclick: restart }, 'เริ่มทำการ์ดใหม่'));
    },
    map() { open('แผนที่นำทาง', { kind: 'map' }, mapField(), hallButton(), ...two('map'), ...two('mapNote').map((f, i) => (f.lastChild.id = 'ed-n' + i, f.firstChild.textContent += ' (บรรทัดเล็ก)', f))); },
    skin() {
      const now = CONFIG.skin || 'rose', fam = themeOf(now), shown = id => id === 'rose' && fam === 'rose' ? now : id;
      const themes = el('div', { className: 'themes', role: 'group', 'aria-label': 'ธีม' }, ...Object.keys(THEMES).map(id => [id, id === 'rose' ? 'สวนกุหลาบ' : SKINS[id].name]).map(([id, n]) => el('button', { type: 'button', 'aria-pressed': String(fam === id), onclick: e => setSkinDraft(shown(id), e.currentTarget) }, el('img', { src: `assets/${shown(id) === 'rose' ? '' : shown(id) + '/'}palms.webp`, alt: '' }), el('span', {}, n))));
      if (fam !== 'rose') return open('ธีม', { kind: 'skin' }, themes, el('p', { className: 'tip' }, 'แต่ละธีมมีฉากเปิดและลูกเล่นของตัวเอง ข้อความและรูปของคุณยังอยู่ครบ'));
      open('ธีมและสี', { kind: 'skin' }, themes, el('div', { className: 'cards', role: 'group', 'aria-label': 'ชุดสี' }, ...Object.entries(SKINS).filter(([id]) => themeOf(id) === 'rose' && !THEMES[id] || id === 'rose').map(([id, s]) => el('button', { type: 'button', className: 'skin', 'aria-pressed': String((CONFIG.skin || 'rose') === id), onclick: e => setSkinDraft(id, e.currentTarget) },
        el('img', { src: `assets/${id === 'rose' ? '' : id + '/'}gift-front.webp`, alt: '' }), el('i', {}, ...s.dots.map(c => { const b = el('b'); b.style.background = c; return b; })), el('span', {}, s.name)))),
        el('p', { className: 'tip' }, 'ดอกไม้ ซอง ฉาก และสีชุดเปลี่ยนให้เข้ากันทั้งใบ'));
    },
    face(k) { fontList(k); },
    font() { if (canStyle()) return fontHome(); open('แบบอักษร', { kind: 'font' }, el('div', { className: 'cards fonts', role: 'group', 'aria-label': 'แบบอักษร' }, ...Object.entries(FONTS).map(([id, n]) => el('button', { type: 'button', 'data-font': id, 'aria-pressed': String((CONFIG.font || 'hand') === id), onclick: () => { change('font', dr => dr.font = id); sheets.font(); } }, el('b', { className: 'script' }, `${words(lang, 'name1')} & ${words(lang, 'name2')}`), el('span', {}, n))))); },
    photos(i) {
      const n = CONFIG.photos.length; i = i == null ? null : Math.min(i, n - 1);
      const set = (key, fn, at) => { change(key, dr => { const p = [...CONFIG.photos], caps = { th: [...TEXT.th.photos], en: [...TEXT.en.photos] }; for (const l in caps) while (caps[l].length < p.length) caps[l].push(''); fn(p, caps); dr.photos = p; for (const l in caps) dr.text[l].photos = caps[l].slice(0, p.length); }); gallery.rebuild(at ?? 0); sheets.photos(at); };
      const add = () => crop(700, 1000, u => set('photo-add', (p, c) => { p.push(u); c.th[p.length - 1] = c.en[p.length - 1] = ''; }, n));
      const grid = el('div', { className: 'grid' }, ...CONFIG.photos.map((s, k) => el('button', { type: 'button', 'aria-label': `รูปที่ ${k + 1}`, 'aria-pressed': String(k === i), onclick: () => { gallery.rebuild(k); sheets.photos(k); } }, el('img', { src: s, alt: '' }))), n < 12 ? btn('เพิ่มรูป', I.plus, add, 'add') : null);
      const tools = i == null ? el('p', { className: 'tip' }, 'แตะรูปเพื่อเปลี่ยน ย้าย หรือลบ') : el('div', { className: 'row' },
        el('button', { type: 'button', className: 'main', onclick: () => crop(700, 1000, u => set('photo' + i, p => p[i] = u, i)) }, 'เปลี่ยนรูปนี้'),
        i > 0 ? btn('ย้ายไปก่อนหน้า', I.left, () => set('photo-move', (p, c) => { for (const a of [p, c.th, c.en]) a.splice(0, a.length, ...move(a, i, -1)); }, i - 1)) : null,
        i < n - 1 ? btn('ย้ายไปถัดไป', I.right, () => set('photo-move', (p, c) => { for (const a of [p, c.th, c.en]) a.splice(0, a.length, ...move(a, i, 1)); }, i + 1)) : null,
        n > 3 ? btn('ลบรูปนี้', I.bin, () => set('photo-del', (p, c) => { for (const a of [p, c.th, c.en]) a.splice(i, 1); }, Math.max(0, i - 1))) : null);
      open('รูปของเรา', { kind: 'photos', arg: i }, grid, tools, i == null && hallButton(), ...(i == null ? [] : [styler('cap')]), ...(i == null ? [] : two('photos.' + i).map(f => (f.firstChild.textContent = 'คำใต้รูป ' + f.firstChild.textContent, f))));
    },
    // รูปที่แตะบนการ์ด: แก้เฉพาะรูปนั้น หน้าจอไม่ย้ายไปแกลเลอรี
    pic(id) {
      const im = $('#' + id), i = id === 'lead' ? 0 : id === 'coda' ? CONFIG.photos.length - 1 : Math.min((th().pics || []).find(p => p[0] === id)?.[1] ?? 0, CONFIG.photos.length - 1), alone = canPic();
      const put = u => { change('pic-' + id, dr => { if (alone) { const p = { ...dr.pics }; if (u) p[id] = u; else delete p[id]; dr.pics = p; } else { dr.photos = [...CONFIG.photos]; dr.photos[i] = u; } }); sheets.pic(id); };
      open(id === 'lead' ? 'รูปหน้าแรก' : id === 'coda' ? 'รูปปิดท้ายการ์ด' : 'รูปนี้', { kind: 'pic', arg: id }, el('div', { className: 'row' }, el('img', { className: 'thumb', src: im.src, alt: '' }), el('button', { type: 'button', className: 'main', onclick: () => crop(...(alone ? shape(im) : [700, 1000]), put) }, 'เปลี่ยนรูปนี้')),
        CONFIG.pics?.[id] ? el('button', { type: 'button', className: 'quiet', onclick: () => put('') }, 'กลับไปใช้รูปเดิม') : null,
        el('p', { className: 'tip' }, alone ? 'เปลี่ยนเฉพาะรูปตรงนี้ รูปในแกลเลอรีไม่เปลี่ยนตาม' : `รูปนี้ใช้ร่วมกับรูปที่ ${i + 1} ในแกลเลอรี เปลี่ยนแล้วเปลี่ยนทั้งสองที่`));
    },
    hall() {
      const im = $('.place .barn'), own = CONFIG.venuePhoto, put = u => { change('venuePhoto', dr => { dr.venuePhoto = u || undefined; }); sheets.hall(); };
      open('รูปสถานที่จัดงาน', { kind: 'hall' }, el('div', { className: 'row' }, el('img', { className: 'thumb', src: own || asset('assets/barn.webp'), alt: '' }), el('button', { type: 'button', className: 'main', onclick: () => crop(...shape(im), put) }, own ? 'เปลี่ยนรูปนี้' : 'ใส่รูปสถานที่ของเรา')),
        own ? el('button', { type: 'button', className: 'quiet', onclick: () => put('') }, 'กลับไปใช้รูปของธีม') : el('p', { className: 'tip' }, 'ตอนนี้เป็นรูปตัวอย่าง ใส่รูปโรงแรม สวน หรือบ้านที่จัดงานจริง แขกจะจำสถานที่ได้'),
        el('button', { type: 'button', className: 'quiet', onclick: () => sheets.map() }, 'เปลี่ยนแผนที่'));
    },
    watch() { open('รูปในนาฬิกา', { kind: 'watch' }, el('div', { className: 'row' }, el('img', { className: 'thumb round', src: CONFIG.watchPhoto, alt: '' }), el('button', { type: 'button', className: 'main', onclick: () => crop(480, 480, u => change('watchPhoto', dr => dr.watchPhoto = u), true) }, 'เปลี่ยนรูปนี้'))); },
    qr() {
      open('QR รับของขวัญ', { kind: 'qr' }, el('div', { className: 'row' }, el('img', { className: 'thumb', src: CONFIG.giftQr, alt: '' }), el('button', { type: 'button', className: 'main', onclick: async () => {
        const im = await openImage(); if (!im) return; const k = Math.min(1, 900 / Math.max(im.naturalWidth, im.naturalHeight)), cv = el('canvas', { width: Math.round(im.naturalWidth * k), height: Math.round(im.naturalHeight * k) }); cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); URL.revokeObjectURL(im.src); change('giftQr', dr => dr.giftQr = cv.toDataURL('image/png')); sheets.qr();
      } }, 'ใส่ QR ของเรา')), el('p', { className: 'tip' }, 'ตัดรูปให้เหลือเฉพาะ QR แล้วลองสแกนทดสอบก่อนส่งการ์ด'), ...two('giftAccount'));
    },
    dress(i) {
      const L = dye.cols;
      open('สีชุดของแขก', { kind: 'dress', arg: i }, field('สีนี้', el('input', { type: 'color', id: 'ed-color', value: L[i], oninput: e => { change('dress' + i, dr => { dr.dress = [...dye.cols]; dr.dress[i] = e.target.value; dr.ownDress = true; }, () => { CONFIG.dress = d().dress; dye.recolor(CONFIG.dress); }); } })), el('p', { className: 'tip' }, THEMES[themeOf(d().skin || 'rose')]?.print ? 'ชุดตัวอย่างในการ์ดเปลี่ยนสีตามทันที' : 'ชุดของตุ๊กตาทุกตัวเปลี่ยนตามทันที'), ...two('color' + (i + 1)));
    },
    plan(i, part = planPart) {
      planPart = part;
      const rows = CONFIG.plan, set = (key, fn, at) => { change(key, dr => { const p = copy(CONFIG.plan), t = { th: copy(TEXT.th.plan), en: copy(TEXT.en.plan) }; fn(p, t); dr.plan = p; dr.text.th.plan = t.th; dr.text.en.plan = t.en; }); sheets.plan(at); };
      const list = el('div', { className: 'list' }, ...rows.map(([t], k) => el('div', { className: 'item' + (k === i ? ' on' : '') }, el('button', { type: 'button', className: 'name', onclick: () => sheets.plan(k) }, el('b', {}, t), ' ' + (words(lang, `plan.${k}.0`) || '')),
        k ? btn('เลื่อนขึ้น', I.up, () => set('plan-move', (p, t) => { for (const a of [p, t.th, t.en]) a.splice(0, a.length, ...move(a, k, -1)); }, k - 1)) : null, rows.length > 1 ? btn('ลบช่วงนี้', I.bin, () => set('plan-del', (p, t) => { for (const a of [p, t.th, t.en]) a.splice(k, 1); }, null)) : null)));
      const add = rows.length < 10 ? el('button', { type: 'button', className: 'quiet', onclick: () => set('plan-add', (p, t) => { p.push([p.at(-1)[0], PLAN_ICONS[4]]); t.th.push(['ช่วงใหม่', 'รายละเอียด']); t.en.push(['New moment', 'Details']); }, rows.length) }, 'เพิ่มช่วงเวลา') : null;
      if (i == null || !rows[i]) return open('กำหนดการ', { kind: 'plan' }, list, add);
      const icons = el('div', { className: 'icons', role: 'group', 'aria-label': 'ไอคอน' }, ...PLAN_ICONS.map((p, k) => { const b = btn(`ไอคอนแบบที่ ${k + 1}`, p, () => set('plan-icon' + i, q => q[i][1] = p, i)); b.firstChild.setAttribute('viewBox', '0 0 48 48'); b.setAttribute('aria-pressed', String(rows[i][1] === p)); return b; }));
      const det = two(`plan.${i}.1`).map((f, k) => (f.lastChild.id = 'ed-p' + k, f.firstChild.textContent = 'รายละเอียด ' + f.firstChild.textContent, f));
      const which = canStyle() && el('div', { className: 'whose three', role: 'group', 'aria-label': 'แต่งตัวหนังสือส่วนไหน' }, ...[['planTime', 'เวลา'], ['planName', 'ชื่อช่วง'], ['planNote', 'รายละเอียด']].map(([k, n]) => el('button', { type: 'button', 'aria-pressed': String(part === k), onclick: () => sheets.plan(i, k) }, n)));
      open('กำหนดการ', { kind: 'plan', arg: i }, which, styler(part), which && el('p', { className: 'tip' }, 'แบบตัวหนังสือใช้เหมือนกันทุกช่วงเวลา'), field('เวลา', el('input', { type: 'time', id: 'ed-ptime', value: rows[i][0], onchange: e => e.target.value && set('plan-time' + i, p => p[i][0] = e.target.value, i) })), ...two(`plan.${i}.0`), ...det, icons, list, add);
    },
    parts() {
      const L = CONFIG.order || SECTIONS, off = CONFIG.hidden || [];
      open('ส่วนต่าง ๆ ของการ์ด', { kind: 'parts' }, el('div', { className: 'list' }, ...L.map((k, i) => el('div', { className: 'item' },
        el('label', { className: 'name' }, el('input', { type: 'checkbox', id: 'ed-on-' + k, checked: !off.includes(k), onchange: e => { const on = e.target.checked; change('hide', dr => dr.hidden = on ? off.filter(x => x !== k) : [...off, k]); if (on) go(k); sheets.parts(); } }), NAMES[k]),
        i ? btn('เลื่อนขึ้น', I.up, () => { change('order', dr => dr.order = move(L, i, -1)); go(k); sheets.parts(); }) : null, i < L.length - 1 ? btn('เลื่อนลง', I.down, () => { change('order', dr => dr.order = move(L, i, 1)); go(k); sheets.parts(); }) : null))), el('p', { className: 'tip' }, 'เอาเครื่องหมายออกเพื่อซ่อน แตะลูกศรเพื่อย้ายลำดับ'),
        el('label', { className: 'credit' }, el('input', { type: 'checkbox', id: 'ed-credit', checked: CONFIG.credit !== false, onchange: e => { const on = e.target.checked; change('credit', dr => { if (on) delete dr.credit; else dr.credit = false; }); } }), el('span', {}, 'แสดงลิงก์ “สร้างการ์ดแบบนี้” ท้ายการ์ด', el('small', {}, 'ช่วยบอกต่อเพื่อนที่กำลังจะแต่งงาน ปิดได้ฟรี'))));
    }
  };
  /* ---------- ส่งการ์ด: ลิงก์แขก ลิงก์แก้ไข และคำตอบ ---------- */
  const STATE = { '': '', saving: 'กำลังบันทึก', saved: 'บันทึกแล้ว', failed: 'ยังบันทึกไม่ได้ จะลองใหม่เมื่อแก้ครั้งถัดไป', conflict: 'การ์ดถูกแก้จากเครื่องอื่น โหลดหน้าใหม่เพื่อดูฉบับล่าสุด' };
  const stateLine = el('p', { className: 'tip', role: 'status' }); Cloud.listen(s => { stateLine.textContent = STATE[s]; if (s === 'conflict') toast.bad(STATE[s]); });
  function copyRow(label, get, id) {
    const i = el('input', { id, readOnly: true, value: get(), onfocus: e => e.target.select() });
    return el('div', { className: 'copy' }, field(label, i), el('button', { type: 'button', className: 'main', onclick: async () => { try { await navigator.clipboard.writeText(i.value); toast.ok('คัดลอกลิงก์แล้ว'); } catch { i.focus(); toast.bad('แตะค้างที่ลิงก์เพื่อคัดลอก'); } } }, 'คัดลอก'));
  }
  const slugGuess = () => { const s = ['name1', 'name2'].map(k => TEXT.en[k].normalize('NFD').toLowerCase().replace(/[^a-z0-9]+/g, '')).filter(Boolean).join('-').slice(0, 40); return /^[a-z0-9][a-z0-9-]{1,38}[a-z0-9]$/.test(s) ? s : ''; };
  let slugText = null; const spare = 'wedding-' + Math.random().toString(36).slice(2, 6).padEnd(4, 'x'); // ชื่อไทยแปลงเป็นลิงก์ไม่ได้ ตั้งให้ก่อน ลูกค้าไม่ต้องคิดเอง
  /* ของตัวอย่างที่ยังไม่ได้แก้ ถ้าไม่บอก ลูกค้าอาจส่งวันงานหรือสถานที่ปลอมให้แขกจริง */
  const later = () => {
    const B = BASE, off = CONFIG.hidden || [], sample = x => String(x).startsWith('assets/'), sec = s => { mark(null); go(s); };
    const L = [
      [CONFIG.date === B.config.date, 'วันและเวลางาน', () => sheets.info()],
      [!off.includes('place') && TEXT.th.venue === B.text.th.venue, 'ชื่อสถานที่', () => { sec('place'); sheets.text('venue'); }],
      [!off.includes('place') && canHall() && !CONFIG.venuePhoto && $('.place .barn').offsetWidth > 0, 'รูปสถานที่', () => { sec('place'); sheets.hall(); }],
      [!off.includes('place') && CONFIG.mapQuery === B.config.mapQuery, 'แผนที่นำทาง', () => { sec('place'); sheets.map(); }],
      [/[฀-๿]/.test(TEXT.en.name1 + TEXT.en.name2), 'ชื่อภาษาอังกฤษ', () => sheets.info()],
      [!off.includes('gallery') && CONFIG.photos.some(sample), 'รูปของคุณสองคน', () => { sec('gallery'); sheets.photos(); }, 'gallery'],
      [!off.includes('plan') && JSON.stringify([CONFIG.plan, TEXT.th.plan]) === JSON.stringify([B.config.plan, B.text.th.plan]), 'กำหนดการ', () => { sec('plan'); sheets.plan(null); }, 'plan'],
      [!off.includes('menu') && ['starterNote', 'mainNote', 'dessertNote'].every(k => TEXT.th[k] === B.text.th[k]), 'เมนูอาหาร', () => { sec('menu'); sheets.text('starterNote'); }, 'menu'],
      [!off.includes('gift') && sample(CONFIG.giftQr), 'QR รับของขวัญ', () => { sec('gift'); sheets.qr(); }, 'gift']
    ].filter(x => x[0]);
    if (!L.length) return null;
    return el('div', { className: 'later' }, el('h3', {}, 'ตรงนี้ยังเป็นข้อมูลตัวอย่าง'), el('p', { className: 'tip' }, 'แก้ให้เป็นของคุณก่อนส่ง หรือซ่อนส่วนที่ไม่ใช้'), ...L.map(([, n, fn, part]) => el('div', { className: 'item' }, el('span', { className: 'name' }, n),
      ...(part ? [el('button', { type: 'button', className: 'quiet', 'aria-label': `ซ่อน${n}`, onclick: () => { change('hide', dr => dr.hidden = [...off, part]); sheets.share(); } }, 'ซ่อน')] : []), el('button', { type: 'button', className: 'quiet fix', 'aria-label': `แก้${n}`, onclick: fn }, 'แก้'))));
  };
  const viaChat = () => el('a', { className: 'line', target: '_blank', rel: 'noopener', href: '#', onclick: e => { e.currentTarget.href = 'https://line.me/R/msg/text/?' + encodeURIComponent(`${TEXT.th.invited}\n${TEXT.th.name1} & ${TEXT.th.name2}\n${$('#ed-link').value}`); } }, 'ส่งให้แขกทาง LINE');
  sheets.share = () => {
    const live = Cloud.me?.slug; if (live && Cloud.me.due) return sheets.praise();
    if (!live) {
      const i = el('input', { id: 'ed-slug', value: slugText ?? (slugGuess() || spare), maxLength: 40, autocapitalize: 'none', spellcheck: false, placeholder: 'phum-mali', oninput: e => slugText = e.target.value = e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '') });
      const b = el('button', { type: 'button', className: 'main', onclick: async () => { b.disabled = true; const t = toast.wait('กำลังสร้างลิงก์'); try { await publish(i.value); t.close(); } catch (e) { if (e.code === 'unpaid' || e.code === 'review_first') { t.close(); slugText = i.value; return e.code === 'unpaid' ? sheets.pay() : sheets.praise(); } t.bad(e.message); i.focus(); } finally { b.disabled = false; } } }, 'สร้างลิงก์ให้แขก');
      // ลูกค้าต้องรู้วันสุดท้ายก่อนกด จะได้ไม่เจอราคาแบบไม่ทันตั้งตัว
      const till = () => { const d = Cloud.config.free_until; return d ? ` ถึง ${new Date(`${d}T12:00:00+07:00`).toLocaleDateString('th-TH', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Bangkok' })}` : ''; };
      const price = el('p', { className: 'tip' }); const show = () => { const c = Cloud.config, deal = Track.deal; price.classList.toggle('trial', !!c.free && !Cloud.me?.paid); price.textContent = c.free && !Cloud.me?.paid ? `ช่วงทดลอง ฟรี${till()} ไม่ต้องจ่ายเงิน ${c.review_first ? 'ขอแค่รีวิวสั้น ๆ ก่อนรับลิงก์ ' : ''}การ์ดใบนี้ใช้ต่อได้แม้จบช่วงทดลอง` : c.price && !c.free && !Cloud.me?.paid ? `${deal ? `โค้ด ${deal.code} ลดเหลือ ${deal.price.toLocaleString()}` : c.price.toLocaleString()} บาทต่องาน จ่ายครั้งเดียว ใช้ได้ถึง 1 ปีหลังวันงาน รวมเกมวันงาน คืนเงินเต็มจำนวนใน 7 วันถ้ายังไม่สร้างลิงก์` : Cloud.me?.paid && !c.free ? 'จ่ายแล้ว ตรวจการ์ดให้พร้อมก่อนกด สร้างลิงก์แล้วขอคืนเงินไม่ได้' : ''; }; show(); Cloud.listen(show); Track.ready.then(show);
      return open('ส่งการ์ด', { kind: 'share' }, later(), field('ชื่อลิงก์ ตั้งเองได้ ใช้ a-z 0-9 และขีดกลาง', i), el('p', { className: 'tip' }, `แขกจะเปิดที่ ${location.host}/w/ตามด้วยชื่อนี้ สร้างแล้วเปลี่ยนชื่อไม่ได้`), price, b, el('p', { className: 'tip' }, 'การสร้างลิงก์ถือว่ายอมรับ ', el('a', { href: '/terms', target: '_blank' }, 'ข้อกำหนดการใช้บริการ'), ' และรับทราบ', el('a', { href: '/privacy', target: '_blank' }, 'นโยบายความเป็นส่วนตัว')), el('p', { className: 'tip' }, 'สร้างลิงก์แล้วใช้เกมวันงานได้ทันที ', el('a', { href: '/games' }, 'ดูเกม 3 แบบ')), account(), stateLine, ...(Cloud.me ? own() : []));
    }
    const to = el('input', { id: 'ed-to', maxLength: 40, placeholder: 'เช่น คุณสมชาย', oninput: e => { link.querySelector('input').value = Cloud.guestLink(e.target.value.trim()); } }), link = copyRow('ลิงก์ของแขก', () => Cloud.guestLink(''), 'ed-link'), list = el('div', {}, el('p', { className: 'tip' }, 'กำลังโหลดคำตอบ'));
    open('ส่งการ์ด', { kind: 'share' }, field('ชื่อแขกบนซอง (ไม่ใส่ก็ได้)', to), link, viaChat(), later(), el('p', { className: 'tip' }, 'แก้การ์ดหลังส่งแล้วได้ แขกเห็นฉบับล่าสุดเสมอ'), el('a', { className: 'main', href: '/live' }, 'เกมวันงาน'), el('p', { className: 'tip' }, 'ตอบคำถาม สุ่มผู้โชคดี และบิงโก แขกใช้ลิงก์การ์ดใบเดิม'), el('h3', {}, 'สวนคำอวยพร'), list, account(), ...own(), stateLine);
    Cloud.replies().then(r => list.replaceChildren(...garden(r))).catch(e => list.replaceChildren(el('p', { className: 'bad' }, e.message)));
  };
  /* ช่วงทดลอง: รีวิวก่อนรับลิงก์ กี่ดาวก็ได้ลิงก์เหมือนกัน รีวิวจึงเป็นความเห็นจริง */
  const FEEL = ['', 'ยังไม่โอเค', 'พอใช้', 'ดี', 'ดีมาก', 'ชอบที่สุด'], STAR = 'M12 2.6l2.9 6 6.600.9-4.800 4.600 1.200 6.500L12 17.500l-5.900 3.100 1.200-6.500L2.500 9.500l6.600-.9z';
  let said = { rating: 0, body: '', name: null };
  sheets.praise = () => {
    const feel = el('b', { role: 'status' }, FEEL[said.rating]), paint = () => { stars.querySelectorAll('label').forEach((l, n) => l.classList.toggle('on', n < said.rating)); feel.textContent = FEEL[said.rating]; };
    const stars = el('div', { className: 'stars', role: 'radiogroup', 'aria-label': 'ให้กี่ดาว' }, ...[1, 2, 3, 4, 5].map(n => { const l = el('label', {}, el('input', { type: 'radio', name: 'ed-star', value: n, checked: said.rating === n, 'aria-label': `${n} ดาว ${FEEL[n]}`, onchange: () => { said.rating = n; paint(); } })); l.insertAdjacentHTML('beforeend', `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${STAR}"/></svg>`); return l; }));
    const text = el('textarea', { id: 'ed-say', rows: 4, maxLength: 600, value: said.body, placeholder: 'ชอบตรงไหน หรืออยากให้ปรับตรงไหน', oninput: e => { said.body = e.target.value; } });
    const hint = t => el('button', { type: 'button', className: 'quiet', onclick: () => { text.value = said.body = (text.value.trim() ? text.value.trim() + ' ' : '') + t; text.focus(); } }, t.trim());
    const name = el('input', { id: 'ed-as', maxLength: 80, value: said.name ?? `${TEXT.th.name1} & ${TEXT.th.name2}`.slice(0, 80), oninput: e => { said.name = e.target.value; } });
    const b = el('button', { type: 'button', className: 'main', onclick: async () => {
      if (!said.rating) { toast.bad('แตะเลือกจำนวนดาวก่อน'); stars.querySelector('input').focus(); return; } if (text.value.trim().length < 10) { toast.bad('เล่าอีกนิด อย่างน้อย 10 ตัวอักษร'); text.focus(); return; } if (!name.value.trim()) { toast.bad('ใส่ชื่อที่จะแสดงก่อน'); name.focus(); return; }
      b.disabled = true; const t = toast.wait('กำลังส่งรีวิว');
      try { await Cloud.review('PUT', { rating: said.rating, body: text.value.trim(), name: name.value.trim() }); } catch (e) { t.bad(e.message); b.disabled = false; return; }
      try { if (Cloud.me.slug) { sheets.share(); body.scrollTop = 0; } else await publish(slugText); t.ok('ขอบคุณมาก ลิงก์พร้อมส่งให้แขกแล้ว'); } catch (e) { sheets.share(); t.bad(e.message); }
    } }, 'ส่งรีวิวแล้วรับลิงก์');
    open('อีกนิดเดียว ได้ลิงก์แล้ว', { kind: 'share' }, el('p', { className: 'lead' }, 'ช่วงนี้คุณใช้ฟรีทุกอย่าง ขอแลกกับรีวิวสั้น ๆ หนึ่งข้อ ให้กี่ดาวก็ได้ลิงก์เหมือนกัน'), stars, feel, field('ทำการ์ดแล้วเป็นอย่างไรบ้าง', text), el('div', { className: 'hints' }, hint('ชอบที่ '), hint('อยากให้ปรับ ')), field('ชื่อที่จะแสดง ใช้ชื่อเล่นได้', name), b, el('p', { className: 'tip' }, 'ชื่อ ดาว และข้อความจะแสดงบนหน้าเว็บของเราหลังร้านตรวจ พร้อมบอกว่าเขียนในช่วงใช้ฟรี แก้หรือลบได้ที่หน้างานของฉัน'), el('button', { type: 'button', className: 'quiet', onclick: Cloud.me?.slug ? shut : sheets.share }, 'กลับไปก่อน'));
    paint();
  };
  async function publish(slug) { await Cloud.publish(slug); sheets.share(); body.scrollTop = 0; thanks('', true, '', ['การ์ดพร้อมส่งแล้ว', 'ขอให้เป็นวันที่ดีที่สุดของคุณสองคน', 'กดคัดลอก แล้ววางในแชตให้แขกได้เลย']); }
  // ฉากฉลองบังแผ่นส่งการ์ดอยู่ ให้คัดลอกได้จากตรงนี้เลย
  $('#thx').before(el('button', { type: 'button', id: 'thx-copy', className: 'btn', onclick: async () => { try { await navigator.clipboard.writeText(Cloud.guestLink('')); toast.ok('คัดลอกลิงก์แล้ว ส่งให้แขกได้เลย'); } catch { toast.bad('คัดลอกไม่ได้ ปิดหน้านี้แล้วแตะค้างที่ลิงก์'); } $('#thanks').close(); } }, 'คัดลอกลิงก์ส่งแขก'));

  /* ---------- สวนคำอวยพร: แขกตอบหนึ่งคน ดอกไม้บานหนึ่งดอก แตะดอกอ่านคำอวยพร ---------- */
  function garden(r) {
    if (!r.list.length) return [el('p', { className: 'tip' }, 'ยังไม่มีใครตอบ แขกตอบหนึ่งคน ดอกไม้จะบานหนึ่งดอกที่นี่')];
    const read = el('p', { className: 'wish', role: 'status' }), show = x => { read.replaceChildren(el('b', {}, x.name), x.note ? ` ${x.note}` : x.going ? ` มา ${x.guests} คน` : ' มาไม่ได้'); };
    let seen = []; const mine = 'wedding-seen-' + Cloud.me.id; try { seen = JSON.parse(localStorage[mine] || '[]'); } catch { }
    const key = x => x.name + x.at, bed = el('div', { className: 'garden', role: 'group', 'aria-label': 'ดอกไม้จากแขก' }, ...r.list.slice(0, 60).map((x, i) => { const k = [...x.name].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7), b = el('button', { type: 'button', className: (x.going ? '' : 'bud ') + (seen.includes(key(x)) ? '' : 'new'), 'aria-label': `อ่านคำอวยพรจาก ${x.name}`, onclick: () => show(x) }); b.style.cssText = `--i:${i};--s:${.8 + k % 5 / 10};--h:${k % 34 - 17}deg;--r:${k % 90}deg;--y:${k % 14}px`; return b; }));
    try { localStorage[mine] = JSON.stringify(r.list.map(key).slice(0, 300)); } catch { }
    show(r.list.find(x => x.note) || r.list[0]);
    return [el('p', { className: 'sum' }, el('b', {}, String(r.going)), ' คนจะมา  ', el('b', {}, String(r.declined)), ' คำตอบมาไม่ได้'), bed, read, el('details', {}, el('summary', {}, 'ดูเป็นรายชื่อ'), el('div', { className: 'list' }, ...r.list.map(x => el('div', { className: 'item reply' }, el('span', { className: 'name' }, x.name, x.note ? el('small', {}, x.note) : null), el('span', {}, x.going ? `${x.guests} คน` : 'มาไม่ได้')))))];
  }

  /* ---------- จ่ายเงิน: สแกน แล้วส่งสลิป ผ่านแล้วตราครั่งประทับ แล้วลูกค้ากดสร้างลิงก์เอง ---------- */
  const help = (p, pre = '') => p.line_oa ? el('p', { className: 'tip' }, pre + 'ทัก ', el('a', { href: 'https://line.me/R/ti/p/' + encodeURIComponent(p.line_oa), target: '_blank', rel: 'noopener' }, 'LINE ' + p.line_oa)) : p.contact ? el('p', { className: 'tip' }, pre + 'ติดต่อ ' + p.contact) : '';
  let payT = 0;
  // ใส่โค้ดแล้วเลขราคาวิ่งลงให้เห็นว่าลดจริง
  function fall(b, a, z) { if (calm || a === z) { b.textContent = z.toLocaleString(); return; } const t0 = performance.now(), f = t => { const k = Math.min(1, (t - t0) / 900), e = 1 - (1 - k) ** 3; b.textContent = Math.round(a + (z - a) * e).toLocaleString(); if (k < 1 && b.isConnected) requestAnimationFrame(f); }; b.textContent = a.toLocaleString(); setTimeout(() => requestAnimationFrame(f), 250); }
  function coupon(p, use) {
    const run = async (c, b) => { b.disabled = true; try { const r = await Cloud.code(c); if (c) toast.ok(`ใช้โค้ด ${r.code || c} แล้ว`); else Track.drop(); use(r, p.price); } catch (e) { toast.bad(e.message); b.disabled = false; } };
    if (p.code) { const off = el('button', { type: 'button', className: 'quiet', onclick: () => run('', off) }, 'เอาออก'); return el('div', { className: 'coupon on' }, el('p', { role: 'status' }, 'โค้ด ', el('b', {}, p.code), ` ลด ${p.discount.toLocaleString()} บาท`), off); }
    const i = el('input', { id: 'ed-code', maxLength: 20, autocapitalize: 'characters', autocomplete: 'off', spellcheck: false, oninput: e => { e.target.value = Track.clean(e.target.value); } }), b = el('button', { className: 'main' }, 'ใช้โค้ด');
    return el('details', { className: 'coupon' }, el('summary', {}, 'มีโค้ดส่วนลด'), el('form', { onsubmit: e => { e.preventDefault(); if (i.value) run(i.value, b); else i.focus(); } }, field('โค้ด', i), b));
  }
  sheets.pay = async () => {
    clearTimeout(payT); const box = el('div', { className: 'pay' }, el('p', { className: 'tip' }, 'กำลังเตรียม QR')); open('ชำระเงิน', { kind: 'pay' }, box);
    const here = () => view?.kind === 'pay';
    const draw = (p, old = p.price) => {
      if (!here()) return; if (p.paid) return done();
      if (!p.qr) return box.replaceChildren(el('p', {}, 'ยังไม่เปิดรับชำระเงิน การ์ดของคุณถูกเก็บไว้แล้ว'), help(p), ...own());
      const msg = el('p', { className: p.message ? 'bad' : 'tip', role: 'status' }, p.message);
      const send = el('button', { type: 'button', className: 'main', onclick: async () => { const f = await pickFile(); if (!f) return; send.disabled = true; const t = toast.wait('กำลังตรวจสลิปกับธนาคาร'); try { const r = await Cloud.slip(await slipFile(f)); if (r.paid || r.status === 'review' || !r.message) t.close(); else t.bad(r.message); draw(r); } catch (e) { t.bad(e.message); } send.disabled = false; } }, 'ส่งรูปสลิป');
      if (p.status === 'review') { box.replaceChildren(el('h3', {}, 'ได้รับสลิปแล้ว'), el('p', {}, 'กำลังให้เจ้าหน้าที่ตรวจ เปิดหน้านี้ทิ้งไว้หรือกลับมาใหม่ได้ การ์ดถูกเก็บไว้แล้ว'), help(p), ...own()); payT = setTimeout(() => here() && Cloud.payment().then(draw).catch(() => draw(p)), 15000); return; }
      const sum = el('b', {}); Track.hit('pay');
      box.replaceChildren(el('p', { className: 'price' }, p.discount ? el('s', {}, p.full.toLocaleString()) : null, sum, ' บาท จ่ายครั้งเดียวต่องาน'), coupon(p, draw), el('img', { src: p.qr, alt: `คิวอาร์พร้อมเพย์ ${p.price} บาท` }), el('p', {}, 'บัญชี ' + (p.account || 'พร้อมเพย์')), el('div', { className: 'row' }, el('a', { className: 'quiet', href: p.qr, download: 'promptpay.png' }, 'บันทึก QR'), send), msg, el('p', { className: 'tip' }, 'สแกนด้วยแอปธนาคาร แล้วส่งรูปสลิปเต็มใบกลับมาที่นี่'), el('p', { className: 'tip' }, 'จ่ายแล้วยังไม่สร้างลิงก์ทันที คืนเงินได้ใน 7 วันถ้ายังไม่สร้างลิงก์ ', el('a', { href: '/refund', target: '_blank' }, 'ดูเงื่อนไข')), el('p', { className: 'tip' }, 'การส่งสลิปถือว่ายอมรับ ', el('a', { href: '/terms', target: '_blank' }, 'ข้อกำหนดการใช้บริการ'), ' และรับทราบ', el('a', { href: '/privacy', target: '_blank' }, 'นโยบายความเป็นส่วนตัว')), help(p, 'มีปัญหา')); fall(sum, old, p.price);
    };
    const done = async () => { Cloud.me.paid = true; await stamp(); sheets.share(); toast.ok('จ่ายเรียบร้อย กดสร้างลิงก์เมื่อการ์ดพร้อม'); }; // ไม่สร้างลิงก์ให้เอง เพราะสร้างแล้วลูกค้าหมดสิทธิ์ขอคืนเงิน
    // มาจากลิงก์พาร์ตเนอร์หลังสร้างการ์ดแล้ว ใส่โค้ดให้เลย ใส่ไม่ได้ก็จ่ายราคาเต็มต่อได้
    try { let p = await Cloud.payment(); const full = p.full; if (p.qr && !p.code && Track.code && p.status !== 'review') { try { p = await Cloud.code(Track.code); } catch { Track.drop(); } } draw(p, p.discount ? full : p.price); } catch (e) { box.replaceChildren(el('p', { className: 'bad', role: 'alert' }, e.message)); }
  };
  // รูปจาก iPhone อาจเป็น HEIC หรือใหญ่เกิน แปลงเป็น JPG ก่อนส่ง
  async function slipFile(f) {
    if (/^image\/(jpeg|png)$/.test(f.type) && f.size < 4e6) return f; const u = URL.createObjectURL(f), im = new Image(); im.src = u; try { await im.decode(); } catch { throw new Error('เปิดรูปนี้ไม่ได้ ใช้รูปสลิป JPG หรือ PNG'); }
    const k = Math.min(1, 2400 / Math.max(im.naturalWidth, im.naturalHeight)), cv = el('canvas', { width: im.naturalWidth * k, height: im.naturalHeight * k }); cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); URL.revokeObjectURL(u); return new Promise(ok => cv.toBlob(ok, 'image/jpeg', .92));
  }
  function stamp() {
    if (calm) return Promise.resolve(); const skin = CONFIG.skin && CONFIG.skin !== 'rose' ? CONFIG.skin + '/' : '';
    const s = el('div', { id: 'stamp', role: 'status', 'aria-label': 'ชำระเงินเรียบร้อย' }, el('div', { className: 'letter' }, el('img', { src: `assets/${skin}envelope.webp`, alt: '' }), el('i', { className: 'wave' }), el('b', { className: 'seal' }, el('span', { className: 'script' }, [...words('en', 'name1')][0] || '♥', '&', [...words('en', 'name2')][0] || '♥'))), el('p', {}, 'ชำระเงินเรียบร้อย'));
    document.body.append(s); setTimeout(() => navigator.vibrate?.(60), 900); return new Promise(ok => setTimeout(() => { s.remove(); ok(); }, 3600));
  }

  /* ---------- บัญชี LINE ---------- */
  function account() {
    const box = el('div', { className: 'acct' }); const draw = () => {
      if (Cloud.user) box.replaceChildren(el('p', {}, `เก็บไว้ในบัญชี LINE ของ ${Cloud.user.name || 'คุณ'} แล้ว`), el('div', { className: 'row' }, el('button', { type: 'button', className: 'quiet', onclick: () => sheets.mine() }, 'การ์ดของฉัน'), el('button', { type: 'button', className: 'quiet', onclick: async () => { await Cloud.signOut(); draw(); } }, 'ออกจากระบบ')));
      else if (Cloud.config.line) box.replaceChildren(lineIn('เก็บการ์ดไว้กับ LINE'), el('p', { className: 'tip' }, 'เปิดแก้จากเครื่องไหนก็ได้ ไม่ต้องกลัวลิงก์หาย เราเก็บแค่ชื่อและรหัสผู้ใช้ LINE ', el('a', { href: '/privacy', target: '_blank' }, 'นโยบายความเป็นส่วนตัว'))); else box.replaceChildren();
    }; draw(); Cloud.listen(() => box.isConnected && draw()); return box;
  }
  const lineIn = (t, back) => el('button', { type: 'button', className: 'line', onclick: async e => { const b = e.currentTarget; b.disabled = true; try { if (back && d()) localStorage['wedding-after'] = '1'; await Cloud.signIn(d() ? '/create' : '/my'); } catch (x) { b.disabled = false; toast.bad(x.message); } } }, t);
  // ลบเสร็จแล้วเริ่มหน้าใหม่ ถ้าใบที่เปิดอยู่หายไปก็ไม่มีอะไรให้แก้ต่อ
  const bin = (c, after) => el('button', { type: 'button', className: 'bin', 'aria-label': `ลบการ์ดของ ${c ? c.names : `${d().text.th.name1} & ${d().text.th.name2}`}`, onclick: async e => { const b = e.currentTarget; b.disabled = true; try { const here = !c || c.id === Cloud.me?.id, m = await Cloud.drop(c); if (m && here) { try { sessionStorage['wedding-say'] = m; } catch { } location.replace('/create'); if (location.pathname === '/create') location.reload(); return; } if (m) { toast.ok(m); after(); } } catch (x) { toast.bad(x.message); } b.disabled = false; } }, 'ลบ');
  // รายการการ์ดในบัญชี ใช้ทั้งในแผ่น "การ์ดของฉัน" และหน้าเริ่มทำการ์ด
  function myList(none, skip) {
    const list = el('div', { className: 'list' }, el('p', { className: 'tip' }, 'กำลังโหลดการ์ดของคุณ'));
    const draw = () => Cloud.myCards().then(r => { const L = r.list.filter(c => c.id !== skip); list.replaceChildren(...(L.length ? L.map(c => el('div', { className: 'item' }, el('button', { type: 'button', className: 'name', onclick: async e => { if (c.id === Cloud.me?.id && d()) return sheets.share(); const b = e.currentTarget; b.disabled = true; const m = await Cloud.openCard(c.id); b.disabled = false; if (m) toast.bad(m); } }, el('b', {}, c.names)), el('span', {}, c.id === Cloud.me?.id && d() ? 'ใบที่เปิดอยู่' : c.published_at ? 'ส่งแล้ว' : 'ฉบับร่าง'), bin(c, draw))) : r.list.length ? [] : [el('p', { className: 'tip' }, none)])); }).catch(e => list.replaceChildren(el('p', { className: 'bad' }, e.message), ...(Cloud.user ? [] : [lineIn('เข้าด้วย LINE', true)])));
    draw(); return list;
  }
  sheets.mine = () => { open('การ์ดของฉัน', { kind: 'mine' }, Cloud.user ? myList('ยังไม่มีการ์ดในบัญชีนี้') : lineIn('เข้าด้วย LINE', true)); };
  sheets.save = async () => {
    clearTimeout(saveT); if (!Draft.write()) return toast.bad('เครื่องนี้เก็บเพิ่มไม่ได้แล้ว ลองลดจำนวนรูป'); mark(null);
    if (!Cloud.on) return toast.ok('เก็บไว้ในเครื่องนี้แล้ว');
    const say = el('p', { role: 'status' }, 'กำลังบันทึก'), more = el('div', { className: 'keep' }); open('บันทึกการ์ด', { kind: 'save' }, say, more);
    try { if (Cloud.state === 'conflict') throw new Error(STATE.conflict); await Cloud.save(); say.textContent = 'บันทึกแล้ว ปิดหน้านี้ได้เลย กลับมาแก้ต่อเมื่อไรก็ได้ หลังจากนี้ระบบบันทึกให้เองทุกครั้งที่แก้'; }
    catch (e) { say.className = 'bad'; say.textContent = `${e.message} ที่แก้ไว้ยังอยู่ในเครื่องนี้`; }
    if (Cloud.me) more.replaceChildren(account(), ...own()); more.append(el('a', { className: 'main', href: '/my', onclick: leave }, 'ไปที่งานของฉัน'));
  };
  const own = () => Cloud.me.key ? [copyRow('ลิงก์แก้ไข เก็บไว้เองคนเดียว', Cloud.editLink, 'ed-own'), el('p', { className: 'tip' }, 'ใครมีลิงก์นี้แก้การ์ดและเห็นคำตอบแขกได้ ใช้เปิดแก้จากเครื่องอื่น'), rekey('ลิงก์หลุดไปถึงคนอื่น ออกลิงก์ใหม่')] : [rekey('สร้างลิงก์แก้ไขให้อีกคน')];
  const rekey = t => { const b = el('button', { type: 'button', className: 'quiet', onclick: async () => { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'แตะอีกครั้ง ลิงก์แก้ไขเดิมจะใช้ไม่ได้'; return; } try { await Cloud.newKey(); toast.ok('ได้ลิงก์แก้ไขใหม่แล้ว'); sheets[view.kind](); } catch (e) { toast.bad(e.message); } } }, t); return b; };
  const go = k => $('section.' + k).scrollIntoView({ behavior: calm ? 'instant' : 'smooth', block: 'start' });
  /* ลูกค้าชอบวางสิ่งที่ก๊อปจากแอปแผนที่ ค้นด้วยลิงก์ตรง ๆ ไม่เจอที่ จึงดึงหมุดหรือชื่อออกมาก่อน
     ลิงก์ย่อ (maps.app.goo.gl) อ่านจากหน้าเว็บไม่ได้ ถ้ามีชื่อมาด้วยใช้ชื่อ ถ้าไม่มีคืนค่าว่างแล้วบอกให้พิมพ์ชื่อ */
  const placeOf = s => {
    const u = s.match(/https?:\/\/\S+/)?.[0]; if (!u) return s.slice(0, 160); const name = s.replace(u, '').replace(/\s+/g, ' ').trim(); if (name) return name.slice(0, 160);
    const pin = u.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/); if (pin) return `${pin[1]},${pin[2]}`;
    try { const x = new URL(u), q = x.searchParams.get('q') || x.searchParams.get('query'), p = x.pathname.match(/\/maps\/(?:place|search)\/([^/@]+)/), at = x.pathname.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/); return (q || (p && decodeURIComponent(p[1].replace(/\+/g, ' '))) || (at && `${at[1]},${at[2]}`) || '').slice(0, 160); } catch { return ''; }
  };
  /* ช่องสถานที่: พิมพ์แล้วขึ้นรายชื่อจาก Google ให้เลือก ชื่อที่เลือกมาพร้อมที่อยู่ หมุดจึงไม่ไปผิดสาขา
     ร้านยังไม่ใส่ key ก็ใช้ได้ แค่ไม่มีรายการ และวางลิงก์จากปุ่มแชร์ของแอปแผนที่ได้เสมอ */
  const mapField = () => {
    const input = el('input', { id: 'ed-map', value: mapQ(), maxLength: 2000, placeholder: 'เช่น โรงแรม ห้องจัดเลี้ยง จังหวัด', autocomplete: 'off', role: 'combobox', 'aria-expanded': 'false', 'aria-controls': 'ed-places', 'aria-autocomplete': 'list' });
    const list = el('ul', { id: 'ed-places', className: 'places', role: 'listbox', 'aria-label': 'สถานที่จาก Google Maps', hidden: true }), hint = el('p', { className: 'tip' }), say = t => { hint.textContent = t; };
    let wait = 0, no = 0, at = -1;
    const use = v => change('map', dr => dr.mapQuery = v.slice(0, 160), () => { CONFIG.mapQuery = d().mapQuery; mapLink.href = mapHref(); gmap.draw(); });
    const fold = () => { clearTimeout(wait); no++; at = -1; list.hidden = true; input.setAttribute('aria-expanded', 'false'); input.removeAttribute('aria-activedescendant'); };
    const take = p => { const v = `${p.name} ${p.area}`.trim(); fold(); input.value = v; use(v); say('ปักหมุดที่นี่แล้ว แผนที่บนการ์ดเปลี่ยนตามให้เอง'); };
    const show = L => {
      if (!L.length) { fold(); return say('ไม่พบในรายการ ลองพิมพ์ชื่อเต็มกับจังหวัด หรือวางลิงก์จากปุ่มแชร์ใน Google Maps'); }
      list.replaceChildren(...L.map((p, k) => el('li', { id: 'ed-place' + k, role: 'option', 'aria-selected': 'false', onpointerdown: e => e.preventDefault(), onclick: () => take(p) }, icon(I.pin), el('span', {}, el('b', {}, p.name), p.area && el('small', {}, p.area)))), el('li', { className: 'by', role: 'presentation' }, 'Google Maps'));
      list.hidden = false; input.setAttribute('aria-expanded', 'true'); say('แตะสถานที่ที่ถูกต้อง');
    };
    const look = v => { if (!Cloud.config.places) return; clearTimeout(wait); if (v.trim().length < 2) return fold(); const me = ++no; wait = setTimeout(async () => { try { const { list: L } = await Cloud.places(v.trim().slice(0, 100)); if (me === no && input.isConnected) show(L); } catch { if (me === no) fold(); } }, 350); };
    // วางลิงก์: ลิงก์เต็มอ่านได้เลย ลิงก์ย่อให้หลังบ้านตามไปดูว่าชี้ที่ไหน ระหว่างนั้นยังไม่แตะค่าเดิม
    const link = async s => {
      fold(); let v = placeOf(s); const u = s.match(/https?:\/\/\S+/)[0];
      if (!v && Cloud.config.map_link) { say('กำลังอ่านลิงก์'); try { v = placeOf((await Cloud.mapLink(u)).url); } catch (e) { toast.bad(e.message); } }
      if (!v) { input.value = CONFIG.mapQuery; return say('อ่านลิงก์นี้ไม่ได้ พิมพ์ชื่อเต็มของสถานที่แทนได้เลย'); } input.value = v; use(v); say('ปักหมุดจากลิงก์แล้ว ลองเปิดดูว่าตรงไหม');
    };
    input.oninput = () => { const v = input.value; if (/https?:\/\/\S{6}/.test(v)) { clearTimeout(wait); wait = setTimeout(() => link(v), 250); return; } use(v); if (Cloud.config.places) say(''); look(v); };
    input.onblur = () => setTimeout(() => { if (document.activeElement !== input) fold(); }, 200);
    input.onkeydown = e => {
      const L = list.hidden ? [] : $$('[role=option]', list); if (!L.length) return;
      if (e.key === 'Escape') { e.stopPropagation(); return fold(); } if (e.key === 'Enter' && at >= 0) { e.preventDefault(); return L[at].click(); }
      const by = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (!by) return; e.preventDefault(); at = (at + by + L.length) % L.length; L.forEach((x, k) => x.setAttribute('aria-selected', String(k === at))); input.setAttribute('aria-activedescendant', L[at].id); L[at].scrollIntoView({ block: 'nearest' });
    };
    if (!Cloud.config.places) say('ถ้าแผนที่ไม่ขึ้นหมุด ใส่ชื่อเต็มกับจังหวัด หรือวางลิงก์จากปุ่มแชร์ใน Google Maps');
    mapLink.href = $('#map').href; return el('div', { className: 'where' }, field('ชื่อสถานที่จัดงาน', input), list, hint, mapLink);
  };
  const mapLink = el('a', { target: '_blank', rel: 'noopener', className: 'tip' }, 'ลองเปิดดูใน Google Maps');
  // สีใหม่แผ่เป็นวงจากปุ่มที่แตะไปทั้งการ์ด โหลดรูปให้ครบก่อน จะได้ไม่สะดุดกลางทาง
  // หลังบ้านรุ่นเก่ายังไม่รู้จักธีมใหม่ ถ้าปล่อยให้เลือก การ์ดจะบันทึกไม่ได้
  const usable = id => { const c = Cloud.config; return !('price' in c) || (c.skins || ['rose', 'lavender', 'blue', 'sage', 'lotus', 'night', 'sky', 'villa', 'palace']).includes(id) || (toast.bad('ธีมนี้ยังไม่เปิดให้ใช้ ดูตัวอย่างก่อน แล้วเลือกธีมอื่นไปพลาง ๆ ได้'), false); };
  async function setSkinDraft(id, from) {
    if (!usable(id)) return;
    if (id === (CONFIG.skin || 'rose') || root.classList.contains('busy')) return; root.classList.add('busy');
    const q = from.getBoundingClientRect(), names = THEMES[themeOf(id)].own;
    await Promise.all(names.map(n => { const im = new Image(); im.src = `assets/${id === 'rose' ? '' : id + '/'}${n}.webp`; return im.decode().catch(() => {}); }));
    if (calm || !document.startViewTransition) return paintSkin(id);
    root.style.setProperty('--vx', q.left + q.width / 2 + 'px'); root.style.setProperty('--vy', q.top + q.height / 2 + 'px');
    try { await document.startViewTransition(() => paintSkin(id)).finished; } catch { } root.classList.remove('busy');
  }
  async function paintSkin(id) {
    const own = d().ownDress, n = SKINS[id].dress;
    const done = change('skin', dr => {
      dr.skin = id; if (!own) dressUp(dr, n);
      // สีที่เลือกไว้เข้ากับพื้นของธีมเดิม พื้นใหม่อาจกลืนจนอ่านไม่ออก จึงกลับไปใช้สีของธีม ฟอนต์กับขนาดยังอยู่
      for (const k in dr.style || {}) { delete dr.style[k].c; if (!Object.keys(dr.style[k]).length) delete dr.style[k]; }
    });
    sheets.skin(); await done; root.classList.remove('busy');
  }
  function dressUp(dr, n) {
    dr.dress = n ? n.map(x => x[0]) : DRESS0;
    [0, 1, 2].forEach(i => { dr.text.th['color' + (i + 1)] = n ? n[i][1] : BASE.text.th['color' + (i + 1)]; dr.text.en['color' + (i + 1)] = n ? n[i][2] : BASE.text.en['color' + (i + 1)]; });
  }
  const DRESS0 = $$('#swatch button').map((b, i) => ['#b9a59d', '#8d93c4', '#2742b8'][i]);

  /* ---------- แถบเครื่องมือ ---------- */
  const undo = btn('ย้อนกลับ', I.undo, () => step(past, future)), redo = btn('ทำซ้ำ', I.redo, () => step(future, past));
  // บันทึกเองอยู่แล้ว แต่ลูกค้าต้องเห็นสถานะและมีปุ่มให้กด จึงกล้าปิดหน้า
  const keepB = el('button', { type: 'button', className: 'save', onclick: () => sheets.save() });
  function saveLook() { const s = Cloud.state, bad = s === 'failed' || s === 'conflict', ok = Cloud.me && !bad && s !== 'saving'; keepB.replaceChildren(icon(bad ? I.warn : ok ? I.check : I.disk), bad ? 'ยังไม่บันทึก' : s === 'saving' && Cloud.me ? 'กำลังบันทึก' : ok ? 'บันทึกแล้ว' : 'บันทึก'); keepB.classList.toggle('bad', bad); }
  saveLook(); Cloud.listen(saveLook);
  // ออกจากหน้านี้โดยไม่ทิ้งงานที่ยังส่งไม่เสร็จ ร่างอยู่ในเครื่องแล้วจึงรอไม่เกินหนึ่งวินาทีครึ่ง และต้องบอกทันทีว่ากำลังไป เน็ตช้าจะได้ไม่ดูเหมือนปุ่มเสีย
  let going; const leave = async e => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); const to = e.currentTarget.href; if (going) return location.assign(to);
    going = toast.wait(to.endsWith('/my') ? 'กำลังไปที่งานของฉัน' : 'กำลังกลับหน้าแรก'); if (d()) Draft.write(); if (Cloud.me?.dirty && Cloud.state !== 'conflict') await Promise.race([Cloud.save().catch(() => {}), new Promise(f => setTimeout(f, 1500))]); location.assign(to); };
  // กดย้อนกลับแล้วเบราว์เซอร์คืนหน้าเดิมจากความจำ: ข้อความรอต้องหาย และหน้าเลือกธีมต้องรู้ว่ามีการ์ดแล้ว ไม่งั้นเลือกซ้ำจะเริ่มใบใหม่ทับ
  addEventListener('pageshow', e => { if (!e.persisted) return; going?.close(); going = null; if ($('#start')) location.reload(); });
  const topbar = el('div', { id: 'edtop' }, el('a', { href: '/', className: 'home', 'aria-label': 'กลับหน้าแรก', title: 'กลับหน้าแรก', onclick: leave }, icon(I.home), el('span', {}, 'หน้าแรก')), keepB, undo, redo, el('button', { type: 'button', className: 'main', 'aria-label': 'ดูแบบแขก', onclick: preview }, icon(I.eye), 'ดู', el('span', {}, 'แบบแขก')));
  const TOOLS = [['info', 'ข้อมูลงาน', I.info], ['skin', 'ธีม', I.color], ['doll', 'คู่รัก', I.doll], ['font', 'ตัวอักษร', I.font], ['photos', 'รูป', I.photo], ['song', 'เพลง', I.music], ['parts', 'จัดส่วน', I.list], ...(Cloud.on ? [['share', 'ส่งการ์ด', I.send]] : [])];
  const tools = el('nav', { id: 'edbar', 'aria-label': 'เครื่องมือแก้การ์ด' }, ...TOOLS.map(([k, n, i]) => el('button', { type: 'button', 'data-tool': k, onclick: () => { if (view?.kind === k) return shut(); mark(null); sheets[k](); /* ไม่พาหน้าไปแกลเลอรีเอง เห็นรูปครบในแผ่นเครื่องมืออยู่แล้ว */ } }, icon(i), el('span', {}, n))));
  const back = el('button', { type: 'button', id: 'edback', className: 'main', onclick: resume }, 'กลับไปแก้ต่อ');
  const ui = el('div', { id: 'studio' }, topbar, tools, sheet, back, pick);
  // หลังบ้านรุ่นเก่ายังเก็บเพลงไม่ได้ ซ่อนปุ่มไว้ก่อน
  const songTool = () => { $('[data-tool=song]', tools).style.display = canSong() ? '' : 'none'; }; songTool(); Cloud.listen(songTool);
  function bar() { undo.disabled = !past.length; redo.disabled = !future.length; $$('button', tools).forEach(b => b.setAttribute('aria-pressed', String(view?.kind === b.dataset.tool))); }
  // คีย์บอร์ดมือถือบังส่วนล่างของจอ ยกแผ่นเครื่องมือขึ้นพ้น
  if (window.visualViewport) visualViewport.addEventListener('resize', () => { root.style.setProperty('--kb', Math.max(0, innerHeight - visualViewport.height - visualViewport.offsetTop) + 'px'); if (marked) reveal(marked); });

  /* ---------- แตะบนการ์ด ---------- */
  const editing = () => root.classList.contains('editing');
  document.addEventListener('click', e => {
    if (!editing() || !e.target.closest('#card')) return;
    const t = e.target, hit = s => t.closest(s); let m, fn;
    if (hit('.nav,.acts')) return; // ลูกศรแกลเลอรียังเลื่อนรูปได้ตามปกติ
    if (hit('.reel')) return;
    if (hit('.song')) { mark(hit('.song')); sheets.song(); reveal(hit('.song')); return void (e.preventDefault(), e.stopPropagation()); }
    if (m = hit('#cap')) fn = () => sheets.photos(gallery.cur);
    else if (m = hit('#swatch button')) { const i = $$('#swatch button').indexOf(m); mark(m); sheets.dress(i); reveal(m); return; }
    else if (m = hit('#plan li')) { const i = $$('#plan li').indexOf(m); const p = Type.slotOf(t); fn = () => sheets.plan(i, /^plan/.test(p) ? p : 'planName'); }
    else if (m = hit('.qr')) fn = () => sheets.qr();
    else if (m = hit('#watch')) fn = () => { m.classList.add('open'); sheets.watch(); };
    else if (m = canHall() && hit('.barn')) fn = () => sheets.hall();
    else if (m = hit('#map, .gmap')) fn = () => sheets.map();
    else if (m = leads().map(x => x[0]).find(im => im === t || im.parentElement === t || (t.matches('i,canvas,svg') && im.closest('figure')?.contains(t)))) { const { id } = m; fn = () => sheets.pic(id); }
    else if (m = hit('#couple, #pose, #duo')) { mark(null); sheets.doll(); return; }
    else if (m = hit('.date, .cal, .d8:not(.gho)')) fn = () => sheets.info('date');
    else if (m = hit('.clock b')) fn = () => sheets.info();
    else if (m = hit('[data-t]') || $('[data-t]', hit('#rsvp') || document.createElement('i'))) { const k = m.dataset.t; fn = () => sheets.text(k); }
    // ผ้าม่านหรือดอกไม้ทับรูปพื้นหลังอยู่ แตะตรงนั้นลูกค้าหมายถึงรูป ไม่ใช่ของตกแต่ง
    if (!fn && (m = leads().map(x => x[0]).filter(im => { const r = im.getBoundingClientRect(); return im.closest('section') === t.closest('section') && r.width && e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom; }).sort((p, q) => p.offsetWidth * p.offsetHeight - q.offsetWidth * q.offsetHeight)[0])) { const { id } = m; fn = () => sheets.pic(id); }
    e.preventDefault(); e.stopPropagation(); if (!fn) return shut();
    mark(m); fn(); reveal(spot() || m); if (view.kind === 'text' && matchMedia('(pointer:fine)').matches) $('#ed-t0').focus();
  }, true);
  window.onPhoto = i => { if (!editing()) return false; mark(null); sheets.photos(i); reveal($('#reel')); return true; };
  addEventListener('keydown', e => {
    if (!editing()) return; if (e.key === 'Escape' && view) shut();
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? step(future, past) : step(past, future); }
  });
  $('#lang').addEventListener('click', () => view && sheets[view.kind]?.(view.arg));

  /* ---------- เริ่ม / ดูแบบแขก / กลับมาแก้ ---------- */
  function edit() { root.classList.remove('preview'); root.classList.add('editing'); dye.stop(); bar(); /* ใส่ชื่อมาจากหน้าแรกแล้วจะข้ามสองขั้นแรก นับให้ครบ ตัวเลขจึงไม่เพิ่มสวนทาง */ ['pick', 'named', 'start'].forEach(Track.hit); Track.view('edit'); }
  function preview() { shut(); root.classList.remove('editing'); root.classList.add('preview'); replay(); $('#open', env).focus({ preventScroll: true }); }
  async function resume() { if ($('#view').open) $('#view').close(); if ($('#dlg').open) $('#dlg').close(); await skip(); edit(); }
  let hello = false; addEventListener('card-open', () => { if (!hello && !root.classList.contains('preview')) { hello = true; setTimeout(() => { edit(); toast('แตะตรงไหน แก้ตรงนั้นได้เลย'); }, calm ? 0 : 3200); } });
  function restart() {
    open('เริ่มทำการ์ดใหม่', { kind: 'restart' }, el('p', {}, Cloud.me ? 'การ์ดใบเดิมยังอยู่ แต่ต้องใช้ลิงก์แก้ไขนี้กลับมาเปิด คัดลอกเก็บไว้ก่อน' : 'ข้อความและรูปที่แก้ไว้จะหายทั้งหมด'), ...(Cloud.me?.key ? [copyRow('ลิงก์แก้ไขของใบเดิม', Cloud.editLink, 'ed-own')] : []), el('div', { className: 'row' }, el('button', { type: 'button', className: 'main', onclick: () => { Draft.clear(); location.reload(); } }, 'เริ่มใหม่'), el('button', { type: 'button', className: 'quiet', onclick: () => sheets.info() }, 'ทำใบเดิมต่อ')));
  }
  document.body.append(ui); bar();
  // ใส่ชื่อใหม่จากหน้าขายทั้งที่มีการ์ดค้างอยู่: เปิดใบเดิมไว้ก่อน ชื่อใหม่รอใช้ตอนกดเริ่มใบใหม่
  const other = () => { try { const s = JSON.parse(localStorage['wedding-start'] || 'null'); if (!s || !d()) return ''; if (s.a && s.a !== d().text.th.name1) return 'นี่คือการ์ดใบเดิมของคุณ เริ่มใบใหม่ได้ที่ “ข้อมูลงาน”';
    localStorage.removeItem('wedding-start'); return s.skin && s.skin !== (d().skin || 'rose') ? 'นี่คือการ์ดใบเดิมของคุณ เปลี่ยนธีมได้ที่ปุ่ม “ธีม”' : ''; } catch { return ''; } };
  /* มาจากปุ่ม LINE หน้าแรก (#line): เข้าสู่ระบบ แล้วเปิดรายการการ์ดให้เลย
     รอ boot ก่อน เพราะต้องได้ฉบับล่าสุดก่อนบันทึก และหน้าอาจโหลดใหม่ระหว่างนั้น */
  async function viaLine() {
    let after = ''; try { after = localStorage['wedding-after'] || ''; localStorage.removeItem('wedding-after'); } catch { }
    if (location.hash === '#line') return location.replace('/my#line'); // ลิงก์เก่าของปุ่มเข้าด้วย LINE
    // หน้างานของฉันพามา เปิดแผ่นส่งการ์ดให้เลย
    if (location.hash === '#share' && d()) { history.replaceState(null, '', location.pathname); await booted; sheets.share(); }
    if (after && Cloud.user && d()) { await booted; sheets.mine(); }
  }
  try { const m = sessionStorage['wedding-say']; if (m) { sessionStorage.removeItem('wedding-say'); toast.ok(m); } } catch { }
  let booted; Cloud.boot().then(m => { m = m || (browse ? '' : other()); if (m && !(/^เข้าสู่ระบบแล้ว/.test(m) && $('#start'))) toast(m); return viaLine(); }); // หน้าเริ่มทักชื่ออยู่แล้ว ไม่ต้องบอกซ้ำ

  if (Draft.fresh) { const n = SKINS[d().skin || 'rose']?.dress; if (n) { dressUp(d(), n); Draft.write(); applyDraft(); } }
  // เพิ่งเลือกธีมใหม่: เปิดซองของธีมนั้นก่อน ไม่ข้ามเข้าหน้าแก้
  const picking = location.hash === '#themes', browse = !!d() && picking && !Draft.fresh;
  // #themes ต้องค้างใน URL ตลอดที่เลือกธีม ไม่งั้นรีเฟรชแล้วเด้งไปหน้าแต่งการ์ด ถอดออกเมื่อเลือกเสร็จเท่านั้น
  const chosen = () => { const u = new URLSearchParams(location.search); ['q', 'cat', 'page'].forEach(k => u.delete(k)); history.replaceState(null, '', location.pathname + (u.size ? '?' + u : '')); }; if (picking && d() && !browse) chosen();
  // อยู่หน้านี้แล้วกด “ดูธีมทั้งหมด” (เช่น จากผู้ช่วย) เบราว์เซอร์เปลี่ยนแค่ # ไม่โหลดหน้าใหม่ให้
  addEventListener('hashchange', () => { if (location.hash === '#themes') location.reload(); });
  let sealed = false; try { sealed = !!sessionStorage['wedding-env']; sessionStorage.removeItem('wedding-env'); } catch { }
  if (d() && sealed && !browse) { Track.hit('named'); Track.view('seal'); }
  if (d() && sealed && !browse) booted = new Promise(ok => addEventListener('card-open', () => setTimeout(ok, calm ? 50 : 3300), { once: true }));
  else if (d() && !browse) { document.body.classList.add('loading'); hello = true; booted = skip().then(() => { edit(); document.body.classList.remove('loading'); }); }
  else {
    /* หน้าเริ่ม: เลือกธีมก่อน แล้วค่อยใส่ชื่อ ข้อไหนรู้จากหน้าขายแล้วไม่ถามซ้ำ */
    const wish = { a: '', b: '', skin: '', ...Draft.wish }; if (!SKINS[wish.skin]) wish.skin = '';
    const kept = browse && d().text.th; if (kept) Object.assign(wish, { a: kept.name1 || '', b: kept.name2 || '', skin: '' });
    // กดเลือกธีมมาจากหน้าขายแล้ว ถามยืนยันธีมนั้นเลย ใช้ครั้งเดียว ครั้งหน้าจะได้เห็นทุกธีม
    if (kept) try { const s = JSON.parse(localStorage['wedding-start'] || 'null'); if (s && SKINS[s.skin]) { wish.skin = s.skin; delete s.skin; localStorage['wedding-start'] = JSON.stringify(s); } } catch { }
    const a = el('input', { id: 'st-a', maxLength: 40, autocomplete: 'off', required: true, value: wish.a }), b = el('input', { id: 'st-b', maxLength: 40, autocomplete: 'off', required: true, value: wish.b });
    // ค่าจากเซิร์ฟเวอร์มาหลังวาดหน้า จึงซ่อนไว้ก่อนแล้วค่อยเปิดเมื่อรู้ว่าฟรีจริง
    const trials = [], trial = () => { const t = el('p', { className: 'trial', hidden: !Cloud.config.free }, 'ช่วงทดลอง ฟรีทุกธีม ไม่ต้องจ่ายเงิน'); trials.push(t); return t; };
    const home = () => el('a', { className: 'back', href: '/' }, icon(I.left), 'หน้าแรก');
    const choose = id => { if (!usable(id)) return; wish.skin = id; if (page === form) { wish.a = a.value.trim(); wish.b = b.value.trim(); } kept ? swap() : wish.a && wish.b ? begin() : step2(); };
    // มีการ์ดค้างอยู่: กลับไปทำต่อได้ทันที และถามก่อนเปลี่ยนธีม เพราะใบที่ส่งแขกแล้วแขกจะเห็นทันที
    const named = kept && `การ์ดของ ${wish.a} & ${wish.b}`, goOn = () => { chosen(); location.reload(); };
    const swap = () => { const same = wish.skin === themeOf(d().skin || 'rose'), nm = wish.skin === 'rose' ? 'สวนกุหลาบ' : SKINS[wish.skin].name;
      const ok = el('button', { type: 'button', className: 'main', onclick: () => { if (same) return goOn(); if (!usable(wish.skin)) return turn(pick); d().skin = wish.skin; if (!d().ownDress) dressUp(d(), SKINS[wish.skin].dress); if (!Draft.write()) return toast.bad('เครื่องนี้เก็บเพิ่มไม่ได้ ลบรูปที่ไม่ใช้ออกก่อน'); Cloud.later(); try { sessionStorage['wedding-env'] = '1'; } catch { } goOn(); } }, same ? 'ทำการ์ดต่อ' : 'ใช้ธีมนี้ แล้วเปิดซองดู');
      turn(el('div', { className: 'swap' }, el('img', { src: `/shots/${wish.skin}-hero.webp?v=5`, width: 585, height: 1266, alt: '' }), el('h1', {}, ...(same ? [el('span', {}, `ธีม${nm}`), ' ', el('span', {}, 'ใช้อยู่แล้ว')] : [el('span', {}, 'เปลี่ยนเป็นธีม'), el('span', {}, nm)])), el('p', { className: 'sub' }, same ? named : `${named} ข้อความกับรูปอยู่ครบ${Cloud.me?.slug ? ' แขกที่มีลิงก์จะเห็นธีมใหม่ทันที' : ''}`), ok, el('button', { type: 'button', className: 'quiet', onclick: () => turn(pick) }, 'ดูธีมอื่น'))); };
    const pick = el('div', { className: 'pick' }, home(), ...(kept ? [el('div', { className: 'onhand' }, el('p', {}, named), bin(), el('button', { type: 'button', className: 'main', onclick: goOn }, 'ทำต่อ'))] : []), el('h1', {}, 'เลือกธีมการ์ดของคุณ'), el('p', { className: 'sub' }, 'เปลี่ยนทีหลังได้ ข้อความกับรูปไม่หาย'), trial(), shelf());
    // แท็บตัวอย่างเรียกกลับมาเมื่อลูกค้ากด "เลือกธีมนี้"
    window.pickTheme = id => { if (SKINS[id] && start.isConnected) choose(id); };

    /* ชั้นธีม: ค้น เลือกหมวด เปลี่ยนหน้า เก็บไว้ใน URL กดย้อนกลับหรือโหลดใหม่แล้วอยู่ที่เดิม */
    function shelf() {
      const old = new URLSearchParams(location.search), at = { q: old.get('q') || '', cat: old.get('cat') || '', page: +old.get('page') || 1 }, kept = new Map(); let turnNo = 0, wait;
      const box = el('input', { type: 'search', id: 'th-q', maxLength: 60, autocomplete: 'off', enterKeyHint: 'search', placeholder: 'ชื่อธีม สี หรือสถานที่', value: at.q, 'aria-label': 'ค้นหาธีม' });
      const kinds = el('div', { className: 'kinds', role: 'group', 'aria-label': 'หมวด' }), said = el('p', { className: 'found', role: 'status', tabIndex: -1 }), grid = el('div', { className: 'themes6' }), pages = el('nav', { className: 'pages', 'aria-label': 'หน้าของธีม' });
      const root = el('div', { className: 'shelf' }, el('form', { className: 'find', role: 'search', onsubmit: e => { e.preventDefault(); clearTimeout(wait); box.blur(); go({ q: box.value.trim(), page: 1 }); } }, icon(I.find), box), kinds, said, grid, pages);
      box.oninput = () => { clearTimeout(wait); wait = setTimeout(() => go({ q: box.value.trim(), page: 1 }), 300); };
      const go = (to, top) => { Object.assign(at, to); const u = new URLSearchParams(location.search); for (const k of ['q', 'cat', 'page']) at[k] && !(k === 'page' && at.page < 2) ? u.set(k, at[k]) : u.delete(k); history.replaceState(history.state, '', location.pathname + (u.size ? '?' + u : '') + location.hash); load(top); };
      async function load(top) {
        const n = ++turnNo, key = new URLSearchParams(at).toString(); root.classList.add('wait');
        // เน็ตช้าต้องเห็นว่าธีมกำลังมา หน้าว่างทำให้คนกดออก
        if (!grid.firstChild) grid.replaceChildren(...Array.from({ length: 6 }, () => el('div', { className: 'bone', 'aria-hidden': 'true' })));
        try {
          let r = kept.get(key); if (!r) { const f = await fetch('/themes.json?' + key, { signal: AbortSignal.timeout?.(15000) }); if (!f.ok) throw 0; r = await f.json(); kept.set(key, r); }
          if (n !== turnNo) return; at.page = r.page; draw(r); if (top) { said.focus({ preventScroll: true }); root.scrollIntoView({ block: 'start', behavior: calm ? 'auto' : 'smooth' }); }
        } catch { if (n !== turnNo) return; grid.replaceChildren(); pages.replaceChildren(); said.textContent = ''; grid.append(empty('โหลดธีมไม่สำเร็จ ตรวจอินเทอร์เน็ตแล้วลองใหม่', 'ลองใหม่', () => load())); }
        root.classList.remove('wait');
      }
      const badge = k => el('b', { className: 'badge ' + k }, ...(k === 'hot' ? [icon(I.flame)] : []), k === 'hot' ? 'HOT' : 'NEW');
      const empty = (t, label, fn) => el('div', { className: 'none' }, el('p', {}, t), el('button', { type: 'button', onclick: fn }, label));
      const card = t => { const href = `/preview/${t.id}${wish.a && wish.b ? '?' + new URLSearchParams({ a: wish.a, b: wish.b }) : ''}`, see = (p, ...k) => el('a', { href, target: '_blank', rel: 'opener', ...p }, ...k);
        return el('article', {}, see({ className: 'shot', tabIndex: -1, 'aria-hidden': 'true' }, el('img', { src: `/shots/${t.id}-hero-s.webp?v=5`, width: 585, height: 1266, alt: '', loading: 'lazy' })), t.tags?.length ? el('span', { className: 'badges', 'aria-hidden': 'true' }, ...t.tags.map(k => badge(k))) : null, el('h2', {}, t.name, ...(t.tags || []).map(k => el('span', { className: 'sr' }, k === 'hot' ? ' มาแรง' : ' ธีมใหม่'))), el('p', {}, t.kind),
          see({ className: 'see', 'aria-label': `ดูตัวอย่างธีม${t.name} เปิดแท็บใหม่` }, 'ดูตัวอย่าง', icon(I.out)), el('button', { type: 'button', 'data-pick': t.id, 'aria-label': `เลือกธีม${t.name}`, onclick: () => choose(t.id) }, 'เลือกธีมนี้')); };
      function draw(r) {
        kinds.replaceChildren(...[{ id: '', name: 'ทั้งหมด' }, ...(r.tags || []), ...r.cats].map(c => el('button', { type: 'button', 'data-cat': c.id, ...(c.id === 'new' ? { className: 'tag new', 'aria-label': 'ธีมใหม่' } : c.id === 'pop' ? { className: 'tag pop' } : {}), 'aria-pressed': String(r.cat === c.id), onclick: () => go({ cat: c.id, page: 1 }) }, ...(c.id === 'pop' ? [icon(I.flame)] : []), c.name)));
        const on = kinds.querySelector('[aria-pressed=true]'); if (on) kinds.scrollLeft = on.offsetLeft - kinds.offsetLeft - (kinds.clientWidth - on.offsetWidth) / 2;
        said.textContent = !r.total ? '' : r.near ? `ไม่พบ “${r.q}” ตรงตัว ลองดูธีมใกล้เคียง` : `${r.total.toLocaleString()} ธีม${r.pages > 1 ? ` หน้า ${r.page} จาก ${r.pages}` : ''}`;
        grid.replaceChildren(...(r.total ? r.list.filter(t => SKINS[t.id]).map(card) : [r.cat && r.q ? empty(`ไม่พบ “${r.q}” ในหมวดนี้`, 'ค้นในทุกหมวด', () => go({ cat: '', page: 1 })) : empty(`ไม่พบ “${r.q}” ลองชื่อดอกไม้ สี หรือสถานที่`, 'ดูธีมทั้งหมด', () => { box.value = ''; go({ q: '', cat: '', page: 1 }); })]));
        const to = (n, label, more) => el('button', { type: 'button', onclick: () => go({ page: n }, true), ...more }, label), near = [...new Set([1, r.page - 1, r.page, r.page + 1, r.pages])].filter(n => n > 0 && n <= r.pages);
        pages.replaceChildren(...(r.pages < 2 ? [] : [to(r.page - 1, 'ก่อนหน้า', { disabled: r.page < 2, className: 'step' }), ...near.flatMap((n, i) => [i && n - near[i - 1] > 1 ? el('i', {}, '…') : null, to(n, String(n), { 'aria-label': `หน้า ${n}`, ...(n === r.page && { 'aria-current': 'page' }) })]).filter(Boolean), to(r.page + 1, 'ถัดไป', { disabled: r.page >= r.pages, className: 'step' })]));
      }
      load(); return root;
    }
    const chose = el('p', { className: 'chose' });
    const form = el('form', {}, el('h1', {}, 'การ์ดแต่งงาน', el('br'), 'ของคุณสองคน'), chose, el('div', { className: 'names' }, field('ชื่อคนแรก', a), el('span', { className: 'script', 'aria-hidden': 'true' }, '&'), field('ชื่อคนที่สอง', b)), el('button', { className: 'main' }, 'เปิดซองดูการ์ดของเรา'), el('small', {}, 'ลองทำได้เลย ไม่ต้องสมัครสมาชิก'), trial(), el('p', { className: 'more' }, el('a', { href: '/#price' }, 'ราคาและสิ่งที่ได้')));
    // ลูกค้าเก่าที่เปิดจากเครื่องใหม่ ไม่ต้องหาลิงก์แก้ไข
    const acct = el('div', { className: 'acct' }); let shown, page = pick;
    // มีบัญชีแล้ว การ์ดเดิมอยู่บนสุด ยังไม่มีอยู่ท้ายหน้า
    const seat = () => Cloud.user ? page.querySelector('h1')?.before(acct) : page.append(acct);
    const door = () => { const now = Cloud.user ? Cloud.user.token : Cloud.config.line ? 'line' : ''; if (now === shown) return; shown = now;
      seat(); acct.classList.toggle('in', !!Cloud.user);
      acct.replaceChildren(...(Cloud.user ? [el('p', {}, `สวัสดี ${Cloud.user.name || 'คุณ'}`), myList('ยังไม่มีการ์ด เลือกธีมเพื่อเริ่มใบแรก', kept && Cloud.me?.id), el('button', { type: 'button', className: 'quiet', onclick: () => Cloud.signOut() }, 'ออกจากระบบ')] : now ? [el('p', {}, 'เคยทำการ์ดไว้แล้ว'), lineIn('เข้าด้วย LINE')] : [])); };
    const start = el('div', { id: 'start' });
    const turn = to => { page = to; Track.view(to === form ? 'names' : 'pick'); start.replaceChildren(to); start.classList.toggle('choosing', to === pick); start.scrollTop = 0; seat(); };
    // ระหว่างที่ลูกค้าพิมพ์ชื่อ โหลดซองของธีมที่เลือกไว้ก่อน กดแล้วจึงเปิดได้ทันที
    const warm = id => { const n = calm ? 0 : THEMES[themeOf(id)].film, dir = id === 'rose' ? 'assets/' : `assets/${id}/`; for (const u of [...(window.PRE?.[id] || []), ...(n ? [0, 1, 2].map(i => `${dir}open-${i}.webp?v=2`) : [])]) new Image().src = u; };
    const step2 = () => { warm(wish.skin || 'rose'); chose.replaceChildren(`ธีม${wish.skin === 'rose' ? 'สวนกุหลาบ' : SKINS[wish.skin].name} `, el('button', { type: 'button', onclick: () => { wish.a = a.value.trim(); wish.b = b.value.trim(); turn(pick); } }, 'เปลี่ยนธีม')); turn(form); if (matchMedia('(pointer:fine)').matches) (a.value ? b : a).focus(); };
    // โหลดหน้าใหม่ด้วยธีมที่เลือก ซองของธีมนั้นจึงมาครบตั้งแต่ภาพแรก
    function begin() {
      if (!usable(wish.skin || 'rose')) return turn(pick);
      try { localStorage['wedding-start'] = JSON.stringify(wish); sessionStorage['wedding-env'] = '1'; chosen(); location.reload(); }
      catch { Draft.data = Draft.named(wish.a, wish.b); if (wish.skin !== 'rose') Draft.data.skin = wish.skin; applyDraft(); wake?.(); env.inert = false; start.remove(); chosen(); } // เบราว์เซอร์ปิดที่เก็บข้อมูล ทำต่อได้ในหน้านี้
    }
    form.onsubmit = e => { e.preventDefault(); wish.a = a.value.trim(); wish.b = b.value.trim(); if (!wish.a || !wish.b) return (wish.a ? b : a).focus(); begin(); };
    Track.hit('pick'); document.body.append(start); env.inert = true; wish.skin ? (kept ? swap() : step2()) : turn(pick); door(); Cloud.listen(() => { if (!start.isConnected) return; door(); trials.forEach(t => { t.hidden = !Cloud.config.free; }); });
  }
}
