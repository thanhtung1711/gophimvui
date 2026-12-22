// CONTENT: typing lessons. Edit this file to add or change lessons.
//
// Stage:  { id, name, sub, icon, lessons: [...] }  (lessons: [] = "sắp có")
//   game: { seconds } = "catch the fruit" at the end of the stage, with the
//         keys or words of that stage (opens after the last lesson).
//         words: [...] = use these instead; a pair of words is fine.
// Lesson: { id (unique), label (on the map dot), title, intro, text }
//   text: items separated by spaces; the child types each item in turn.
//   lines: [...] instead of text = sentences; one line is shown at a time.
//          Capitals and . , ! ? are allowed (ime lessons only).
//   Default: key-by-key practice (no Vietnamese marks).
//   ime: true    = words with marks, typed through the computer's IME; the
//                  child presses space after each word.
//   All words must be suitable for children: no swearing or rude slang, also
//   not as abbreviations or by reading neighbouring items together.
//   scheme: 'vni' = lesson shown only to kids who type with VNI.

var TYPING_STAGES = [
  {
    id: 'home', name: 'Nhà của các ngón', sub: 'hàng phím cơ sở', icon: '🏡', game: { seconds: 90 },
    lessons: [
      {
        id: 'home-fj', label: 'f j', title: 'Hai phím có gờ',
        intro: 'Sờ thấy gờ nhỏ trên phím F và J không? Đặt ngón trỏ trái lên F, ngón trỏ phải lên J.',
        text: 'f j f j ff jj fj jf f j fff jjj fjf jfj ffj jjf fj jf jff fjj'
      },
      {
        id: 'home-dk', label: 'd k', title: 'Ngón giữa',
        intro: 'Ngón giữa trái đặt lên D, ngón giữa phải đặt lên K.',
        text: 'd k d k dk kd dk kd fd jk df kj dfd kjk fdk jkd dkf kdj fd jk'
      },
      {
        id: 'home-sl', label: 's l', title: 'Ngón áp út',
        intro: 'Ngón áp út trái đặt lên S, ngón áp út phải đặt lên L.',
        text: 's l s l sl ls sl ls sd lk sdf lkj fds jkl sl ls dsl kls sfl ljs'
      },
      {
        id: 'home-a', label: 'a ;', title: 'Ngón út',
        intro: 'Ngón út trái đặt lên A, ngón út phải đặt lên phím ; (chấm phẩy).',
        text: 'a ; a ; a; ;a as l; asd ;lk asdf ;lkj fdsa jkl; sad lad ask all fall salad'
      },
      {
        id: 'home-gh', label: 'g h', title: 'Duỗi ngón trỏ',
        intro: 'Ngón trỏ trái duỗi sang G, ngón trỏ phải duỗi sang H. Gõ xong nhớ về lại F và J nhé.',
        text: 'g h g h gh hg fg jh fgf jhj gas has had dash half flag glad hall'
      },
      {
        id: 'home-review', label: '⭐', title: 'Ôn cả hàng',
        intro: 'Ôn lại cả hàng phím cơ sở. Nhớ đặt tay lên A S D F và J K L ;',
        text: 'asdf jkl; fdsa ;lkj gh hg sad lad ask flag hall glass salad gas has dash all fall'
      }
    ]
  },
  { id: 'marks1', name: 'Chữ có dấu đầu tiên', sub: 'sắc, huyền, nặng và chữ đ', icon: '🎵', game: { seconds: 90 },
    // Only letters from stage 1 (a s d g h k l), so the marks are the new part.
    lessons: [
      {
        id: 'marks-sac', label: 'á', title: 'Dấu sắc', ime: true,
        intro: 'Gõ chữ trước, bỏ dấu sau. Xong mỗi chữ thì bấm phím cách.',
        text: 'á á lá lá la lá há ha há khá ga lá khá há la lá'
      },
      {
        id: 'marks-digits', label: '1 2 5', title: 'Hàng phím số', scheme: 'vni',
        intro: 'Phím số dùng để bỏ dấu: 1 là sắc, 2 là huyền, 5 là nặng, 9 là chữ đ. Với lên gõ rồi về lại hàng cơ sở nhé.',
        text: '1 2 1 2 5 9 5 9 12 25 59 a1 a2 a5 d9 la1 ga2 da5 d9a la5 ha1 d9a1'
      },
      {
        id: 'marks-huyen', label: 'à', title: 'Dấu huyền', ime: true,
        intro: 'Bây giờ là dấu huyền. Gõ chữ trước, bỏ dấu sau, rồi bấm phím cách.',
        text: 'à à là là gà gà ga gà hà là lá là gà sà há hà là gà'
      },
      {
        id: 'marks-nang', label: 'ạ', title: 'Dấu nặng', ime: true,
        intro: 'Dấu nặng là dấu chấm nằm dưới chữ. Gõ chữ trước, bỏ dấu sau nhé.',
        text: 'ạ ạ lạ lạ dạ dạ hạ la lạ lá lạ hạ dạ là lạ khá dạ gà'
      },
      {
        id: 'marks-dd', label: 'đ', title: 'Chữ đ', ime: true,
        intro: 'Chữ đ là chữ d có thêm gạch ngang. Nhìn gợi ý để biết phím nào nhé.',
        text: 'đ đ đa đa da đa đá đá đà đá dạ đa đà đá lá đá gà đa'
      },
      {
        id: 'marks-review', label: '⭐', title: 'Ôn các dấu', ime: true,
        intro: 'Ôn lại dấu sắc, huyền, nặng và chữ đ. Gõ đúng quan trọng hơn gõ nhanh!',
        text: 'lá đa gà là đá dạ lạ hạ khá đà há gà lá hà đa lạ đá dạ khá gà'
      }
    ]
  },
  { id: 'top', name: 'Hàng phím trên', sub: 'q w e r t y u i o p, dấu hỏi', icon: '⬆️', game: { seconds: 90 },
    // Letters from the home and top rows only (no b c m n v x, so no dấu ngã:
    // its Telex key x is on the bottom row).
    lessons: [
      {
        id: 'top-ei', label: 'e i', title: 'Ngón giữa với lên',
        intro: 'Ngón giữa trái với lên E, ngón giữa phải với lên I. Gõ xong nhớ về lại D và K nhé.',
        text: 'd e d e k i k i de ki ed ik ei ie kid side like idea slide field hide ideal'
      },
      {
        id: 'top-ru', label: 'r u', title: 'Ngón trỏ với lên',
        intro: 'Ngón trỏ trái với lên R, ngón trỏ phải với lên U. Gõ xong về lại F và J.',
        text: 'f r f r j u j u fr ju rf uj ru ur rau sau ria sir rule user fire sugar'
      },
      {
        id: 'top-wo', label: 'w o', title: 'Ngón áp út với lên',
        intro: 'Ngón áp út trái với lên W, ngón áp út phải với lên O.',
        text: 's w s w l o o l sw lo ws ol wo ow low how wood word glow slow world flower'
      },
      {
        id: 'top-qp', label: 'q p', title: 'Ngón út với lên',
        intro: 'Ngón út trái với lên Q, ngón út phải với lên P. Hai ngón này hơi yếu, gõ từ từ thôi.',
        text: 'a q a q ; p ; p aq ;p qa p; qp pq page equal apple paper pupil queue squid'
      },
      {
        id: 'top-ty', label: 't y', title: 'Duỗi ngón trỏ lên',
        intro: 'Ngón trỏ trái duỗi lên T, ngón trỏ phải duỗi lên Y.',
        text: 'f t f t j y j y ft jy tf yj ty yt tay try toy tray story party today water'
      },
      {
        id: 'top-words', label: 'từ', title: 'Ghép thành từ', ime: true,
        intro: 'Giờ mình gõ từ thật nhé! Gõ chữ trước, bỏ dấu sau, rồi bấm phím cách.',
        text: 'đi đi to tay quà quà táo tre kẹo hát đẹp gạo sáo dép lúa hoa trái'
      },
      {
        id: 'top-digits', label: '3 6 7 8', title: 'Thêm phím số', scheme: 'vni',
        intro: '6 làm mũ cho ê ô â, 7 thêm râu cho ơ ư, 8 là chữ ă, còn 3 là dấu hỏi.',
        text: '6 7 6 7 3 8 3 8 36 78 67 38 e6 o6 a6 o7 u7 a8 a3 o63 o72 u71 a85'
      },
      {
        id: 'top-hat', label: 'ê ô â', title: 'Chữ có mũ', ime: true,
        intro: 'Ba chữ này đội mũ: ê, ô, â. Nhìn gợi ý để biết phím làm mũ nhé.',
        text: 'ê ê ô ô â â tô kê lê đôi tôi quê hồ ghế gấu đất tết tập đố kệ'
      },
      {
        id: 'top-horn', label: 'ơ ư ă', title: 'Chữ có râu và ă', ime: true,
        intro: 'Chữ ơ, ư có thêm cái râu, còn chữ ă đội vành trăng nhỏ.',
        text: 'ơ ơ ư ư ă ă thơ thư tư dưa dứa lớp trời đợi sắp gặp tắt đặt'
      },
      {
        id: 'top-hoi', label: 'ỏ', title: 'Dấu hỏi', ime: true,
        intro: 'Dấu hỏi giống cái móc nhỏ trên đầu chữ. Gõ chữ trước, bỏ dấu sau nhé.',
        text: 'hổ hổ thỏ thỏ quả quả tổ rổ đủ phở hỏi kể lửa trả giỏ sẻ khỉ tủ ổi'
      },
      {
        id: 'top-review', label: '⭐', title: 'Ôn hàng phím trên', ime: true,
        intro: 'Ôn lại tất cả nào! Gõ đúng quan trọng hơn gõ nhanh.',
        text: 'đi hổ thỏ quà táo lớp tập thơ đẹp trời ghế gấu quả ổi phở tết kẹo dứa hỏi tay'
      }
    ]
  },
  { id: 'bottom', name: 'Hàng phím dưới', sub: 'z x c v b n m, dấu ngã', icon: '⬇️', game: { seconds: 90 },
    lessons: [
      {
        id: 'bot-vm', label: 'v m', title: 'Ngón trỏ co xuống',
        intro: 'Ngón trỏ trái co xuống V, ngón trỏ phải co xuống M. Gõ xong về lại F và J nhé.',
        text: 'f v f v j m j m fv jm vf mj vm mv me home move love live time movie river summer'
      },
      {
        id: 'bot-bn', label: 'b n', title: 'Ngón trỏ với chéo',
        intro: 'Ngón trỏ trái với chéo xuống B, ngón trỏ phải co xuống N.',
        text: 'f b f b j n j n fb jn bf nj bn nb sun moon rain blue green number rabbit banana balloon'
      },
      {
        id: 'bot-c', label: 'c ,', title: 'Ngón giữa co xuống',
        intro: 'Ngón giữa trái co xuống C, ngón giữa phải co xuống phím , (dấu phẩy).',
        text: 'd c d c k , k , dc k, cd ,k cat, car, ice, duck, nice, music, cream, clock, circle'
      },
      {
        id: 'bot-xz', label: 'x z .', title: 'Áp út và út xuống',
        intro: 'Ngón áp út trái co xuống X, ngón út trái co xuống Z, ngón áp út phải co xuống phím . (dấu chấm).',
        text: 's x a z s x a z l . l . az l. fox. box. zoo. six. taxi. next. zebra. puzzle.'
      },
      {
        id: 'bot-words', label: 'từ', title: 'Ghép thành từ', ime: true,
        intro: 'Bây giờ có đủ chữ cái rồi! Gõ chữ trước, bỏ dấu sau, rồi bấm phím cách.',
        text: 'mẹ mẹ bà bà cá cá mèo cún vịt bò bé nón vở bút cam xe mận sen'
      },
      {
        id: 'bot-digits', label: '4', title: 'Phím số 4', scheme: 'vni',
        intro: 'Phím số 4 là dấu ngã. Ngón trỏ trái với lên gõ 4 nhé.',
        text: '4 4 3 4 5 4 34 45 14 24 a4 e4 o4 u4 i4 mu4 ve4 vo4 go64 su7a4'
      },
      {
        id: 'bot-nga', label: 'õ', title: 'Dấu ngã', ime: true,
        intro: 'Dấu ngã uốn lượn như con sóng nhỏ. Gõ chữ trước, bỏ dấu sau nhé.',
        text: 'mũ mũ vẽ vẽ sữa sữa đũa gỗ võ vẫy muỗi bão chữ chỗ nữa mỡ dễ cũ'
      },
      {
        id: 'bot-ng', label: 'ng nh', title: 'Chữ ghép', ime: true,
        intro: 'Có những chữ cái hay đi với nhau: ng, nh, ch, kh, th, tr. Gõ liền tay nhé.',
        text: 'nhà nhà nghe nghe bánh bánh ong ngô nhanh chanh xanh không trăng sóng chăn thích tranh cánh'
      },
      {
        id: 'bot-uo', label: 'ươ', title: 'Vần ươ', ime: true,
        intro: 'Vần ươ có hai chữ mang râu. Nhìn gợi ý, làm từng chữ một.',
        text: 'nước nước vườn vườn đường đường trường mượn gương hương thương sương tường cười người lưới'
      },
      {
        id: 'bot-review', label: '⭐', title: 'Ôn cả bàn phím', ime: true,
        intro: 'Con đã học hết các phím chữ rồi! Ôn lại tất cả nào.',
        text: 'mẹ bé nhà vườn mèo sữa bánh mũ vẽ trường chăm ngoan bạn vui nước xanh trăng sao mưa nắng'
      }
    ]
  },
  { id: 'words', name: 'Từ và câu', sub: 'câu ngắn, câu đố, bài thơ', icon: '📖',
    game: {
      seconds: 120,
      words: [
        'bạn bè', 'trường lớp', 'cô giáo', 'sách vở', 'ông bà', 'bố mẹ', 'mùa hè', 'bánh mì', 'đi học',
        'bút chì', 'bàn ghế', 'mặt trời', 'ngôi sao', 'gia đình', 'cây xanh', 'dòng sông', 'bông hoa',
        'quả cam', 'xe đạp', 'áo mưa', 'đôi dép', 'con mèo', 'con thỏ', 'sân trường', 'đồng hồ', 'cầu vồng'
      ]
    },
    // All sentences, riddles and the poem are written for this game.
    lessons: [
      {
        id: 'sent-shift', label: 'Aa', title: 'Phím Shift', ime: true,
        intro: 'Muốn viết hoa: một tay giữ phím Shift, tay kia gõ chữ. Cùng gõ tên các bạn nhé!',
        text: 'A A H H M M An An Hà Hà Lan Nam Mai Bình Sơn Hoa Đức Tú'
      },
      {
        id: 'sent-pairs', label: '2 từ', title: 'Từ đôi', ime: true,
        intro: 'Hai từ đi với nhau thành một từ mới. Gõ xong mỗi từ thì bấm phím cách.',
        lines: [
          'bạn bè',
          'trường lớp',
          'cô giáo',
          'sách vở',
          'ông bà',
          'bố mẹ',
          'mùa hè',
          'con mèo',
          'bánh mì',
          'đi học'
        ]
      },
      {
        id: 'sent-home', label: '🏠', title: 'Gia đình', ime: true,
        intro: 'Mình gõ cả câu nhé! Đầu câu viết hoa, cuối câu có dấu chấm.',
        lines: [
          'Mẹ nấu cơm rất ngon.',
          'Bố đọc sách cho bé.',
          'Bà kể chuyện cổ tích.',
          'Cả nhà cùng ăn cơm.'
        ]
      },
      {
        id: 'sent-school', label: '🏫', title: 'Đi học', ime: true,
        intro: 'Câu cuối có dấu chấm than: giữ Shift rồi gõ phím số 1.',
        lines: [
          'Em đi học rất vui.',
          'Cô giáo dạy em viết chữ.',
          'Các bạn cùng nhau đọc bài.',
          'Giờ ra chơi thật là vui!'
        ]
      },
      {
        id: 'sent-animals', label: '🐰', title: 'Con vật', ime: true,
        intro: 'Gõ câu về các con vật. Đúng trước, nhanh sau nhé!',
        lines: [
          'Mèo con nằm ngủ trên ghế.',
          'Đàn vịt bơi dưới ao.',
          'Chú thỏ trắng thích ăn cà rốt.',
          'Gà trống gáy vang buổi sáng.'
        ]
      },
      {
        id: 'sent-riddle', label: '❓', title: 'Câu đố', ime: true,
        intro: 'Gõ xong câu đố thì đáp án sẽ hiện ra. Dấu hỏi chấm: giữ Shift rồi gõ phím / nhé.',
        lines: [
          'Con gì kêu meo meo,',
          'thích nằm sưởi nắng?',
          'Là con mèo.',
          'Quả gì vỏ xanh, ruột đỏ,',
          'ăn vào ngọt mát?',
          'Là quả dưa hấu.',
          'Cái gì có kim mà không khâu áo?',
          'Là cái đồng hồ.'
        ]
      },
      {
        id: 'sent-poem', label: '📜', title: 'Bài thơ', ime: true,
        intro: 'Một bài thơ nhỏ về buổi sáng đến trường. Vừa gõ vừa đọc nhé!',
        lines: [
          'Mặt trời thức dậy',
          'Gọi bé đến trường',
          'Hàng cây ven đường',
          'Vẫy tay chào bé.',
          'Gió thổi rì rào',
          'Lá hát xôn xao',
          'Bé cười chào bạn',
          'Cùng vào lớp nào!'
        ]
      },
      {
        id: 'sent-review', label: '⭐', title: 'Ôn từ và câu', ime: true,
        intro: 'Bài cuối cùng rồi! Gõ thật đúng để nhận huy hiệu nhé.',
        lines: [
          'Hôm nay trời nắng đẹp.',
          'Bé và mẹ ra công viên.',
          'Hai mẹ con ngắm hoa, xem cá.',
          'Bé gõ phím giỏi quá!',
          'Gõ mười ngón thật là vui.'
        ]
      }
    ]
  }
];

// Extra words for free practice. A word is used only when the kid has learned
// all its letters and marks. Words are drawn in random order, so also avoid
// words that turn rude next to another one.
var PRACTICE_WORDS = [
  'ba bạn bàn bảng bánh báo bay bắp bầu bếp biển bình bơi bưởi buồm bút',
  'cá cam canh cây cát cầu chăm chạy chanh cháo chân chậu chén chị chín chợ chơi chú chua chuối chuồn chuột chuyện cỏ cò cốc cổng cơm cua cười',
  'dài dép dế diều dưa dừa dứa dòng dạy đàn đèn đẹp đêm đen đi điểm đỏ đọc đũa đường đợi đủ em êm ếch',
  'gà gạo gấu ghế gió giúp giỏi gỗ gối gương giày giấy hai hát hè hoa học hỏi hổ hồ hồng hươu hạt hương',
  'kem kẹo kể kéo khăn khế kính kiến kim lá lạc lan lành lê lớp lớn lúa lược lửa lụa lưới',
  'mái mây mát mắt mèo mía mít mơ mới mũ mũi mưa mua múa mùa muỗi muối mười mướp mận',
  'nai nắng nấm nhà nhảy nhanh nho nhỏ nhớ núi nước nón nôi ngày ngủ nghe nghỉ ngọt ngoan ngựa ong ổi ông ốc',
  'phấn phở phố phòng phượng quả quà quạt quần quê quen quýt rau răng rùa rừng rổ rồng ruộng',
  'sách sao sáng sáo sân sen sẻ sóc sông sóng sữa sưởi sương tai tay táo tàu tập tết thơ thỏ thích thuyền thư thước tím tô tôm tôi trái trăng tranh trà tre trống trời trường trứng trưa tủ tuổi tươi tưới',
  'vàng váy vẽ vịt vở võng voi vòi vui vườn xanh xe xinh xoài xôi xuân xương yêu yến'
].join(' ').split(' ');
