// ============================================================================
// YUICHAT - EMOJI & SMART KEYWORD SUGGESTION ENGINE
// Hỗ trợ gợi ý Emoji và Hình Sticker SVG theo ngữ cảnh tiếng Việt & tiếng Anh
// ============================================================================

/**
 * Bộ hình minh họa Vector SVG chất lượng cao cho các Emoji/Sticker đặc trưng.
 * Khi người dùng gửi riêng 1 emoji trong danh sách này (VD: 🎂) hoặc chọn "Gửi hình"
 * từ thanh gợi ý khi gõ "chúc mừng sinh nhật", hệ thống sẽ hiển thị hình minh họa sắc nét.
 */
export const CUSTOM_STICKER_SVGS = {
  '🎂': {
    id: 'birthday_cake',
    name: 'Bánh sinh nhật',
    emoji: '🎂',
    svg: `<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="60" cy="60" r="56" fill="url(#cakeBg)" opacity="0.18"/>
      <!-- Confetti -->
      <circle cx="22" cy="30" r="3" fill="#FF6B8B"/>
      <circle cx="96" cy="26" r="3.5" fill="#FFB800"/>
      <circle cx="18" cy="70" r="2.5" fill="#4ECDC4"/>
      <circle cx="102" cy="68" r="3" fill="#A78BFA"/>
      <rect x="28" y="16" width="6" height="3" rx="1.5" transform="rotate(-25 28 16)" fill="#38BDF8"/>
      <rect x="86" y="14" width="6" height="3" rx="1.5" transform="rotate(30 86 14)" fill="#FB7185"/>
      <!-- Plate -->
      <ellipse cx="60" cy="101" rx="46" ry="7" fill="#E2E8F0"/>
      <ellipse cx="60" cy="99" rx="42" ry="5" fill="#F8FAFC"/>
      <!-- Bottom Tier -->
      <rect x="22" y="68" width="76" height="30" rx="8" fill="#F472B6"/>
      <rect x="22" y="80" width="76" height="8" fill="#FBCFE8" opacity="0.7"/>
      <!-- Bottom Frosting Drips -->
      <path d="M22 72C22 68 25 66 29 66H91C95 66 98 68 98 72V74C94 74 94 80 90 80C86 80 86 73 82 73C78 73 78 81 74 81C70 81 70 73 66 73C62 73 62 80 58 80C54 80 54 73 50 73C46 73 46 81 42 81C38 81 38 73 34 73C30 73 30 79 26 79C23 79 22 75 22 74V72Z" fill="#FFF1F2"/>
      <!-- Top Tier -->
      <rect x="32" y="44" width="56" height="24" rx="6" fill="#FB7185"/>
      <!-- Top Frosting Drips -->
      <path d="M32 48C32 45 35 43 38 43H82C85 43 88 45 88 48V50C85 50 85 56 81 56C77 56 77 49 73 49C69 49 69 57 65 57C61 57 61 49 57 49C53 49 53 56 49 56C45 56 45 49 41 49C37 49 37 55 34 55C32 55 32 51 32 50V48Z" fill="#FFFFFF"/>
      <!-- Strawberries on top -->
      <circle cx="42" cy="42" r="4" fill="#E11D48"/>
      <circle cx="60" cy="42" r="4" fill="#E11D48"/>
      <circle cx="78" cy="42" r="4" fill="#E11D48"/>
      <!-- Candles -->
      <rect x="47" y="25" width="5" height="18" rx="2" fill="#38BDF8"/>
      <rect x="57.5" y="22" width="5" height="21" rx="2" fill="#FBBF24"/>
      <rect x="68" y="25" width="5" height="18" rx="2" fill="#A78BFA"/>
      <!-- Candle Flames -->
      <path d="M49.5 14C49.5 14 54 19 52 22.5C50.8 24.5 48.2 24.5 47 22.5C45 19 49.5 14 49.5 14Z" fill="#F59E0B"/>
      <path d="M49.5 17C49.5 17 52 20 51 22C50.3 23 48.7 23 48 22C47 20 49.5 17 49.5 17Z" fill="#FEF08A"/>
      <path d="M60 11C60 11 64.5 16 62.5 19.5C61.3 21.5 58.7 21.5 57.5 19.5C55.5 16 60 11 60 11Z" fill="#F59E0B"/>
      <path d="M60 14C60 14 62.5 17 61.5 19C60.8 20 59.2 20 58.5 19C57.5 17 60 14 60 14Z" fill="#FEF08A"/>
      <path d="M70.5 14C70.5 14 75 19 73 22.5C71.8 24.5 69.2 24.5 68 22.5C66 19 70.5 14 70.5 14Z" fill="#F59E0B"/>
      <path d="M70.5 17C70.5 17 73 20 72 22C71.3 23 69.7 23 69 22C68 20 70.5 17 70.5 17Z" fill="#FEF08A"/>
      <!-- Decorative sprinkles -->
      <circle cx="36" cy="91" r="2" fill="#FEF08A"/>
      <circle cx="52" cy="92" r="2" fill="#38BDF8"/>
      <circle cx="68" cy="91" r="2" fill="#A78BFA"/>
      <circle cx="84" cy="92" r="2" fill="#FEF08A"/>
      <defs>
        <radialGradient id="cakeBg" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(60 60) rotate(90) scale(56)">
          <stop stop-color="#F43F5E"/>
          <stop offset="1" stop-color="#F59E0B" stop-opacity="0"/>
        </radialGradient>
      </defs>
    </svg>`
  },
  '🎉': {
    id: 'party_popper',
    name: 'Pháo chúc mừng',
    emoji: '🎉',
    svg: `<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="60" cy="60" r="54" fill="#FEF3C7" opacity="0.35"/>
      <!-- Cone -->
      <path d="M22 98L46 42L78 74L22 98Z" fill="#F59E0B"/>
      <path d="M31 77L55 51L63 59L35 89L31 77Z" fill="#EF4444"/>
      <path d="M40 56L46 42L78 74L64 80L40 56Z" fill="#3B82F6"/>
      <ellipse cx="62" cy="58" rx="8" ry="22" transform="rotate(-45 62 58)" fill="#D97706"/>
      <!-- Streamers & Stars -->
      <path d="M68 44C76 32 90 28 100 34" stroke="#EC4899" stroke-width="4" stroke-linecap="round"/>
      <path d="M56 34C60 20 72 14 84 16" stroke="#3B82F6" stroke-width="4" stroke-linecap="round"/>
      <path d="M76 58C88 54 98 58 104 68" stroke="#10B981" stroke-width="4" stroke-linecap="round"/>
      <circle cx="92" cy="22" r="5" fill="#FBBF24"/>
      <circle cx="72" cy="28" r="4" fill="#A855F7"/>
      <circle cx="96" cy="48" r="4.5" fill="#EF4444"/>
      <circle cx="44" cy="24" r="3.5" fill="#10B981"/>
    </svg>`
  },
  '🎁': {
    id: 'gift_box',
    name: 'Hộp quà sinh nhật',
    emoji: '🎁',
    svg: `<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="60" cy="62" r="52" fill="#FEE2E2" opacity="0.35"/>
      <!-- Box Body -->
      <rect x="26" y="52" width="68" height="50" rx="8" fill="#EF4444"/>
      <rect x="53" y="52" width="14" height="50" fill="#FBBF24"/>
      <rect x="26" y="71" width="68" height="12" fill="#FBBF24"/>
      <!-- Box Lid -->
      <rect x="22" y="38" width="76" height="16" rx="5" fill="#DC2626"/>
      <rect x="53" y="38" width="14" height="16" fill="#F59E0B"/>
      <!-- Ribbon Bow -->
      <path d="M60 38C50 22 34 22 36 33C38 40 52 38 60 38Z" fill="#FBBF24"/>
      <path d="M60 38C70 22 86 22 84 33C82 40 68 38 60 38Z" fill="#F59E0B"/>
      <circle cx="60" cy="36" r="5" fill="#D97706"/>
    </svg>`
  },
  '❤️': {
    id: 'sparkling_heart',
    name: 'Trái tim yêu thương',
    emoji: '❤️',
    svg: `<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M60 102C60 102 16 74 16 41C16 25 28 14 43 14C52 14 57 19 60 25C63 19 68 14 77 14C92 14 104 25 104 41C104 74 60 102 60 102Z" fill="url(#heartGrad)"/>
      <circle cx="38" cy="34" r="6" fill="white" opacity="0.35"/>
      <path d="M94 18L97 26L105 29L97 32L94 40L91 32L83 29L91 26L94 18Z" fill="#FBBF24"/>
      <path d="M22 76L24 81L29 83L24 85L22 90L20 85L15 83L20 81L22 76Z" fill="#FBBF24"/>
      <defs>
        <linearGradient id="heartGrad" x1="60" y1="14" x2="60" y2="102" gradientUnits="userSpaceOnUse">
          <stop stop-color="#FB7185"/>
          <stop offset="1" stop-color="#E11D48"/>
        </linearGradient>
      </defs>
    </svg>`
  }
};

/**
 * Từ điển gợi ý Emoji & Sticker theo từ khóa Tiếng Việt (có dấu & không dấu) và Tiếng Anh.
 * Ưu tiên khớp cụm từ dài trước (VD: "chúc mừng sinh nhật"), sau đó khớp từ đơn ở cuối câu.
 */
export const KEYWORD_EMOJI_RULES = [
  {
    id: 'birthday',
    label: 'Chúc mừng sinh nhật',
    keywords: [
      'chúc mừng sinh nhật',
      'chuc mung sinh nhat',
      'sinh nhật vui vẻ',
      'sinh nhat vui ve',
      'bánh sinh nhật',
      'banh sinh nhat',
      'sinh nhật',
      'sinh nhat',
      'happy birthday',
      'hpbd',
      'cmsn',
      'bánh kem',
      'banh kem',
      'thổi nến',
      'thoi nen',
    ],
    featuredStickers: ['🎂', '🎉', '🎁'],
    emojis: ['🎂', '🎉', '🥳', '🎁', '🍰', '🎈', '🕯️', '💐', '🥂', '👑'],
  },
  {
    id: 'congrats',
    label: 'Chúc mừng & Tuyệt vời',
    keywords: [
      'chúc mừng',
      'chuc mung',
      'congratulations',
      'congrats',
      'tuyệt vời',
      'tuyet voi',
      'xuất sắc',
      'xuat sac',
      'đỉnh quá',
      'dinh qua',
      'quá đỉnh',
      'qua dinh',
      'thành công',
      'thanh cong',
    ],
    featuredStickers: ['🎉', '🎁'],
    emojis: ['🎉', '🥳', '👏', '🔥', '🏆', '💯', '✨', '🥂', '🎊'],
  },
  {
    id: 'thanks',
    label: 'Cảm ơn',
    keywords: [
      'cảm ơn',
      'cam on',
      'cám ơn',
      'thank you',
      'thanks',
      'tks',
      'biết ơn',
      'biet on',
      'đa tạ',
    ],
    featuredStickers: ['❤️'],
    emojis: ['🙏', '❤️', '🥰', '💐', '😊', '🫶', '✨', '🌹'],
  },
  {
    id: 'love',
    label: 'Yêu thương & Thả tim',
    keywords: [
      'yêu em',
      'yêu anh',
      'yêu bạn',
      'thương quá',
      'thả tim',
      'tha tim',
      'trái tim',
      'i love you',
      'love u',
      'nhớ quá',
      'nho qua',
      'đáng yêu',
      'dang yeu',
      'cute',
      'dễ thương',
      'de thuong',
      'yêu',
      'thương',
    ],
    featuredStickers: ['❤️'],
    emojis: ['❤️', '🥰', '😍', '😘', '💕', '💖', '🫶', '💗', '💓', '🌹'],
  },
  {
    id: 'laugh',
    label: 'Vui vẻ & Cười',
    keywords: [
      'hahaha',
      'haha',
      'hihi',
      'hehe',
      'cười chết',
      'cuoi chet',
      'buồn cười',
      'buon cuoi',
      'mắc cười',
      'mac cuoi',
      'cười',
      'cuoi',
      'lol',
      'lmao',
    ],
    featuredStickers: [],
    emojis: ['😂', '🤣', '😆', '😄', '😹', '🤪', '😁', '🤭'],
  },
  {
    id: 'sad',
    label: 'Buồn & Chia sẻ',
    keywords: [
      'buồn quá',
      'buon qua',
      'khóc',
      'khoc',
      'tổn thương',
      'ton thuong',
      'mệt mỏi',
      'met moi',
      'áp lực',
      'ap luc',
      'chán quá',
      'chan qua',
      'buồn',
      'sad',
      'cry',
    ],
    featuredStickers: [],
    emojis: ['😢', '😭', '🥺', '💔', '🫂', '😔', '😞', '🥀'],
  },
  {
    id: 'sorry',
    label: 'Xin lỗi',
    keywords: ['xin lỗi', 'xin loi', 'sorry', 'sr nha', 'thông cảm', 'thong cam'],
    featuredStickers: [],
    emojis: ['🙏', '🥺', '🙇', '😢', '❤️‍🩹', '😓'],
  },
  {
    id: 'agree_ok',
    label: 'Đồng ý & Chốt',
    keywords: [
      'đồng ý',
      'dong y',
      'okela',
      'okie',
      'okay',
      'chốt đơn',
      'chot don',
      'chốt nhé',
      'chot nhe',
      'nhất trí',
      'nhat tri',
      'chuẩn luôn',
      'chuan luon',
      'ok',
      'chốt',
    ],
    featuredStickers: [],
    emojis: ['👍', '👌', '✅', '🤝', '💯', '🫡', '🙌'],
  },
  {
    id: 'greeting',
    label: 'Chào hỏi',
    keywords: [
      'xin chào',
      'xin chao',
      'chào buổi sáng',
      'chao buoi sang',
      'good morning',
      'hello',
      'hi bạn',
      'chào nhé',
      'chao nhe',
      'tạm biệt',
      'tam biet',
      'bye bye',
      'goodbye',
    ],
    featuredStickers: [],
    emojis: ['👋', '😊', '✨', '☀️', '🙌', '🤗'],
  },
  {
    id: 'goodnight',
    label: 'Chúc ngủ ngon',
    keywords: ['chúc ngủ ngon', 'chuc ngu ngon', 'ngủ ngon', 'ngu ngon', 'good night', 'g9', 'đi ngủ', 'di ngu'],
    featuredStickers: [],
    emojis: ['🌙', '😴', '💤', '✨', '🌌', '🛌', '🧸'],
  },
  {
    id: 'food_drink',
    label: 'Ăn uống & Cà phê',
    keywords: [
      'trà sữa',
      'tra sua',
      'cà phê',
      'ca phe',
      'coffee',
      'đi ăn',
      'di an',
      'đói bụng',
      'doi bung',
      'ăn cơm',
      'an com',
      'nhậu',
      'uống bia',
      'bánh ngọt',
      'banh ngot',
    ],
    featuredStickers: ['🎂'],
    emojis: ['🧋', '☕', '🍜', '🍕', '🍰', '🍔', '🍻', '🍣', '🥗', '🍩'],
  },
  {
    id: 'encouragement',
    label: 'Cố lên & Cổ vũ',
    keywords: ['cố lên', 'co len', 'fighting', 'vững tin', 'chúc may mắn', 'chuc may man', 'good luck'],
    featuredStickers: [],
    emojis: ['💪', '🔥', '🍀', '🌟', '🚀', '🙌', '🏅'],
  },
  {
    id: 'work_study',
    label: 'Học tập & Công việc',
    keywords: ['deadline', 'họp nhóm', 'hop nhom', 'báo cáo', 'bao cao', 'đồ án', 'do an', 'code', 'lập trình'],
    featuredStickers: [],
    emojis: ['💻', '📚', '📝', '⏰', '☕', '🚀', '✅', '🧠'],
  },
];

/**
 * Danh mục Emoji đầy đủ cho bảng chọn Emoji Picker
 */
export const EMOJI_CATEGORIES = [
  {
    id: 'celebration',
    name: 'Sinh nhật & Lễ hội',
    icon: '🎂',
    items: [
      { emoji: '🎂', tags: 'bánh sinh nhật banh sinh nhat birthday cake cmsn hpbd' },
      { emoji: '🎉', tags: 'pháo chúc mừng phao chuc mung party popper' },
      { emoji: '🥳', tags: 'mặt tiệc sinh nhật party face chúc mừng' },
      { emoji: '🎁', tags: 'hộp quà hop qua gift present sinh nhật' },
      { emoji: '🍰', tags: 'bánh kem banh ngot shortcake' },
      { emoji: '🧁', tags: 'bánh cupcake' },
      { emoji: '🎈', tags: 'bóng bay bong bay balloon' },
      { emoji: '🕯️', tags: 'nến sinh nhật nen candle' },
      { emoji: '🎊', tags: 'quả cầu giấy confetti' },
      { emoji: '🥂', tags: 'cụng ly chúc mừng cheers champagne' },
      { emoji: '💐', tags: 'bó hoa bo hoa bouquet chúc mừng' },
      { emoji: '👑', tags: 'vương miện vuong mien crown' },
      { emoji: '🏆', tags: 'cúp chiến thắng cup trophy' },
      { emoji: '🏅', tags: 'huy chương medal' },
      { emoji: '🎆', tags: 'pháo hoa phao hoa fireworks' },
      { emoji: '🎇', tags: 'pháo sáng sparkler' },
      { emoji: '🧨', tags: 'pháo tết firecracker' },
      { emoji: '🪄', tags: 'đũa thần magic wand' },
      { emoji: '🎀', tags: 'nơ hồng ribbon' },
      { emoji: '🪅', tags: 'pinata tiệc' },
    ],
  },
  {
    id: 'smileys',
    name: 'Cảm xúc & Mặt cười',
    icon: '😊',
    items: [
      { emoji: '😀', tags: 'cười vui smile grin' },
      { emoji: '😃', tags: 'cười tươi happy' },
      { emoji: '😄', tags: 'cười híp mắt laugh' },
      { emoji: '😁', tags: 'cười toe toét' },
      { emoji: '😆', tags: 'cười lớn haha' },
      { emoji: '😂', tags: 'cười ra nước mắt lol haha' },
      { emoji: '🤣', tags: 'cười lăn lộn lmao' },
      { emoji: '😊', tags: 'mỉm cười dễ thương blush' },
      { emoji: '😇', tags: 'thiên thần ngoan hiền' },
      { emoji: '🙂', tags: 'cười nhẹ' },
      { emoji: '😉', tags: 'nháy mắt wink' },
      { emoji: '😌', tags: 'nhẹ nhõm thư giãn' },
      { emoji: '😍', tags: 'mắt trái tim yêu thích love' },
      { emoji: '🥰', tags: 'ngập tràn yêu thương thương quá' },
      { emoji: '😘', tags: 'hôn gió kiss' },
      { emoji: '😋', tags: 'ngon miệng yummy' },
      { emoji: '😜', tags: 'lè lưỡi tinh nghịch' },
      { emoji: '🤪', tags: 'nhắng nhít' },
      { emoji: '😎', tags: 'ngầu kính râm cool' },
      { emoji: '🤩', tags: 'mắt ngôi sao ngưỡng mộ' },
      { emoji: '🥳', tags: 'chúc mừng sinh nhật tiệc' },
      { emoji: '😏', tags: 'cười nửa miệng' },
      { emoji: '🥺', tags: 'năn nỉ rưng rưng xin lỗi' },
      { emoji: '😢', tags: 'buồn khóc sad tear' },
      { emoji: '😭', tags: 'khóc to nức nở cry' },
      { emoji: '😤', tags: 'hờn dỗi cố gắng' },
      { emoji: '😡', tags: 'tức giận angry' },
      { emoji: '🤯', tags: 'nổ tung bất ngờ' },
      { emoji: '😱', tags: 'hoảng hốt sợ hãi' },
      { emoji: '🤗', tags: 'ôm ấm áp hug' },
      { emoji: '🤔', tags: 'suy nghĩ thinking' },
      { emoji: '🤭', tags: 'che miệng cười' },
      { emoji: '🤫', tags: 'bí mật suỵt' },
      { emoji: '😴', tags: 'buồn ngủ ngủ ngon sleep' },
      { emoji: '🤒', tags: 'ốm sốt bệnh' },
    ],
  },
  {
    id: 'gestures',
    name: 'Cử chỉ & Con người',
    icon: '👍',
    items: [
      { emoji: '👍', tags: 'thích đồng ý ok like good' },
      { emoji: '👎', tags: 'không thích dislike' },
      { emoji: '👌', tags: 'ok chuẩn đồng ý' },
      { emoji: '🫶', tags: 'bắn tim thả tim yêu thương' },
      { emoji: '👏', tags: 'vỗ tay chúc mừng clap' },
      { emoji: '🙌', tags: 'hoan hô tuyệt vời' },
      { emoji: '🙏', tags: 'cảm ơn xin lỗi cầu nguyện thanks' },
      { emoji: '🤝', tags: 'bắt tay hợp tác chốt' },
      { emoji: '👋', tags: 'vẫy tay xin chào tạm biệt hello bye' },
      { emoji: '✌️', tags: 'chiến thắng peace' },
      { emoji: '🤞', tags: 'may mắn' },
      { emoji: '💪', tags: 'cố lên mạnh mẽ fighting' },
      { emoji: '🫡', tags: 'tuân lệnh rõ rồi' },
      { emoji: '🫂', tags: 'ôm chia sẻ an ủi' },
      { emoji: '🙇', tags: 'cúi đầu xin lỗi cảm ơn' },
    ],
  },
  {
    id: 'hearts',
    name: 'Trái tim & Biểu tượng',
    icon: '❤️',
    items: [
      { emoji: '❤️', tags: 'trái tim đỏ yêu thương heart love' },
      { emoji: '🧡', tags: 'trái tim cam' },
      { emoji: '💛', tags: 'trái tim vàng' },
      { emoji: '💚', tags: 'trái tim xanh lá' },
      { emoji: '💙', tags: 'trái tim xanh dương' },
      { emoji: '💜', tags: 'trái tim tím' },
      { emoji: '🩷', tags: 'trái tim hồng' },
      { emoji: '💖', tags: 'tim lấp lánh' },
      { emoji: '💕', tags: 'hai trái tim' },
      { emoji: '💓', tags: 'tim đập' },
      { emoji: '💔', tags: 'tim tan vỡ buồn' },
      { emoji: '❤️‍🔥', tags: 'tim rực cháy' },
      { emoji: '🔥', tags: 'lửa cháy hết mình hot fire' },
      { emoji: '✨', tags: 'lấp lánh sao sparkle' },
      { emoji: '🌟', tags: 'ngôi sao tỏa sáng' },
      { emoji: '💯', tags: 'một trăm điểm tuyệt đối' },
      { emoji: '✅', tags: 'đã xong hoàn thành check ok' },
      { emoji: '💤', tags: 'ngủ ngon zzz' },
    ],
  },
  {
    id: 'food',
    name: 'Đồ ăn & Đồ uống',
    icon: '🧋',
    items: [
      { emoji: '🎂', tags: 'bánh sinh nhật kem' },
      { emoji: '🍰', tags: 'bánh ngọt lát bánh' },
      { emoji: '🧁', tags: 'bánh cupcake' },
      { emoji: '🍩', tags: 'bánh vòng donut' },
      { emoji: '🍪', tags: 'bánh quy cookie' },
      { emoji: '🧋', tags: 'trà sữa trân châu boba' },
      { emoji: '☕', tags: 'cà phê trà nóng coffee' },
      { emoji: '🍜', tags: 'mì phở bún' },
      { emoji: '🍕', tags: 'pizza' },
      { emoji: '🍔', tags: 'hamburger' },
      { emoji: '🍟', tags: 'khoai tây chiên' },
      { emoji: '🍣', tags: 'sushi nhật bản' },
      { emoji: '🍻', tags: 'bia cụng ly nhậu' },
      { emoji: '🥂', tags: 'rượu vang chúc mừng' },
      { emoji: '🍓', tags: 'dâu tây' },
      { emoji: '🍉', tags: 'dưa hấu' },
    ],
  },
];

/**
 * Bỏ dấu tiếng Việt để hỗ trợ khớp từ khóa ngay cả khi người dùng gõ không dấu
 */
export function removeVietnameseTones(str) {
  if (!str) return '';
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
}

/**
 * Phân tích văn bản đang gõ và trả về gợi ý Emoji + Hình Sticker phù hợp nhất.
 * @param {string} rawText Văn bản người dùng đang gõ trong ô chat
 * @returns {{ id: string, label: string, matchedKeyword: string, featuredStickers: Array, emojis: Array } | null}
 */
export function getEmojiSuggestions(rawText) {
  if (!rawText || typeof rawText !== 'string') return null;

  const trimmed = rawText.trim();
  if (trimmed.length < 2) return null;

  const lowerText = trimmed.toLowerCase();
  const normalizedText = removeVietnameseTones(lowerText);

  // Lấy tối đa 6 từ cuối cùng người dùng vừa gõ để gợi ý bám sát ngữ cảnh con trỏ nhất
  const words = lowerText.split(/\s+/);
  const tailText = words.slice(-6).join(' ');
  const normalizedTail = removeVietnameseTones(tailText);

  let bestMatch = null;
  let bestScore = 0;

  for (const rule of KEYWORD_EMOJI_RULES) {
    for (const kw of rule.keywords) {
      const kwLower = kw.toLowerCase();
      const kwNorm = removeVietnameseTones(kwLower);

      // 1. Khớp chính xác ở cuối câu đang gõ (ưu tiên cao nhất)
      const endsWithExact =
        tailText === kwLower ||
        tailText.endsWith(' ' + kwLower) ||
        normalizedTail === kwNorm ||
        normalizedTail.endsWith(' ' + kwNorm);

      // 2. Hoặc xuất hiện dưới dạng từ/cụm từ độc lập trong 6 từ cuối
      const boundaryRegex = new RegExp(`(^|\\s)${kwNorm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(\\s|$|[!?.~,])`, 'i');
      const containsInTail = boundaryRegex.test(normalizedTail) || boundaryRegex.test(normalizedText);

      if (endsWithExact || containsInTail) {
        // Điểm ưu tiên dựa trên độ dài cụm từ khóa (VD: "chúc mừng sinh nhật" > "sinh nhật" > "chúc")
        const score = kwLower.length * (endsWithExact ? 3 : 1);
        if (score > bestScore) {
          bestScore = score;
          bestMatch = {
            id: rule.id,
            label: rule.label,
            matchedKeyword: kw,
            featuredStickers: (rule.featuredStickers || [])
              .map((emoji) => CUSTOM_STICKER_SVGS[emoji])
              .filter(Boolean),
            emojis: rule.emojis,
          };
        }
      }
    }
  }

  return bestMatch;
}

/**
 * Kiểm tra xem nội dung tin nhắn có phải là tin nhắn chỉ chứa 1-3 Emoji (Jumbo Emoji) hay không.
 * Nếu chỉ chứa 1 Emoji nằm trong CUSTOM_STICKER_SVGS (như 🎂), trả về cả dữ liệu SVG minh họa cỡ lớn.
 */
export function parseJumboEmoji(content) {
  if (!content || typeof content !== 'string') {
    return { isJumbo: false, count: 0, sticker: null };
  }

  const trimmed = content.trim();
  if (!trimmed || trimmed.length > 24) {
    return { isJumbo: false, count: 0, sticker: null };
  }

  // Nếu khớp chính xác với 1 Sticker SVG đặc trưng (VD: 🎂, 🎉, 🎁, ❤️)
  if (CUSTOM_STICKER_SVGS[trimmed]) {
    return {
      isJumbo: true,
      count: 1,
      sticker: CUSTOM_STICKER_SVGS[trimmed],
    };
  }

  // Loại bỏ khoảng trắng và kiểm tra xem chuỗi chỉ gồm các ký tự Emoji (không chứa chữ cái/chữ số thường)
  const noSpace = trimmed.replace(/\s+/g, '');
  const hasAsciiAlphanumeric = /[a-zA-Z0-9À-ỹ]/.test(noSpace);
  if (hasAsciiAlphanumeric) {
    return { isJumbo: false, count: 0, sticker: null };
  }

  // Tách grapheme clusters bằng Intl.Segmenter nếu trình duyệt hỗ trợ
  let segments = [];
  if (typeof Intl !== 'undefined' && Intl.Segmenter) {
    const segmenter = new Intl.Segmenter('vi', { granularity: 'grapheme' });
    segments = Array.from(segmenter.segment(noSpace), (s) => s.segment);
  } else {
    segments = Array.from(noSpace);
  }

  const emojiRegex = /\p{Extended_Pictographic}/u;
  const allEmojis = segments.length > 0 && segments.every((seg) => emojiRegex.test(seg));

  if (allEmojis && segments.length >= 1 && segments.length <= 3) {
    const singleSticker = segments.length === 1 ? CUSTOM_STICKER_SVGS[segments[0]] || null : null;
    return {
      isJumbo: true,
      count: segments.length,
      sticker: singleSticker,
    };
  }

  return { isJumbo: false, count: 0, sticker: null };
}
