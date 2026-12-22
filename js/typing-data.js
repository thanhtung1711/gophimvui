// CONTENT: typing lessons. Edit this file to add or change lessons.
//
// Stage:  { id, name, sub, icon, lessons: [...] }  (lessons: [] = "sắp có")
// Lesson: { id (unique), label (on the map dot), title, intro, text }
//   text: items separated by spaces; the child types each item in turn.
//   Default: key-by-key practice (no Vietnamese marks).
//   ime: true    = words with marks, typed through the computer's IME; the
//                  child presses space after each word.
//   scheme: 'vni' = lesson shown only to kids who type with VNI.

var TYPING_STAGES = [
  {
    id: 'home', name: 'Nhà của các ngón', sub: 'hàng phím cơ sở', icon: '🏡',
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
  { id: 'marks1', name: 'Chữ có dấu đầu tiên', sub: 'sắc, huyền, nặng và chữ đ', icon: '🎵',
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
  { id: 'top', name: 'Hàng phím trên', sub: 'q w e r t y u i o p', icon: '⬆️', lessons: [] },
  { id: 'bottom', name: 'Hàng phím dưới', sub: 'z x c v b n m', icon: '⬇️', lessons: [] },
  { id: 'words', name: 'Từ và câu', sub: 'câu ngắn, câu đố, bài thơ', icon: '📖', lessons: [] }
];
