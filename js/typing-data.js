// CONTENT: typing lessons. Edit this file to add or change lessons.
//
// Stage:  { id, name, sub, icon, lessons: [...] }  (lessons: [] = "sắp có")
// Lesson: { id (unique), label (on the map dot), title, intro, text }
//   text: items separated by spaces; the child types each item in turn.
//   Stage 1 is key-by-key practice (letters and ; only, no Vietnamese marks).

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
  { id: 'marks1', name: 'Chữ có dấu đầu tiên', sub: 'dấu sắc, huyền, nặng', icon: '🎵', lessons: [] },
  { id: 'top', name: 'Hàng phím trên', sub: 'q w e r t y u i o p', icon: '⬆️', lessons: [] },
  { id: 'bottom', name: 'Hàng phím dưới', sub: 'z x c v b n m', icon: '⬇️', lessons: [] },
  { id: 'words', name: 'Từ và câu', sub: 'câu ngắn, câu đố, bài thơ', icon: '📖', lessons: [] }
];
