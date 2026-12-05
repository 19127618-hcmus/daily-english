// Bài mẫu (cùng nội dung với prototype). Dùng cho: npm run seed-demo
const yt = (q) => 'https://www.youtube.com/results?search_query=' + encodeURIComponent(q);
const P = (x, y) => ({ x: x / 800, y: y / 460 });
export const LESSONS=[
{id:'p1',type:'phonics',title:'Âm a ngắn /æ/',video:yt('phonics short a song for kids'),qs:[
 {type:'listen',q:'Nghe và chọn hình đúng',say:'cat',opts:['🐱','🐶','🐟'],ans:0},
 {type:'mcq',q:'Từ nào có âm /æ/ giống trong “cat”?',opts:['bag','bed','pig'],ans:0},
 {type:'fill',q:'The c___t sits on the m___t.',ans:['a','a']},
 {type:'order',q:'Sắp xếp thành câu đúng',ans:'Sam has a red hat'}]},
{id:'p2',type:'phonics',title:'Âm sh và ch',video:yt('phonics sh ch digraph song'),qs:[
 {type:'listen',q:'Nghe và chọn hình đúng',say:'ship',opts:['🚢','🧀','🍒'],ans:0},
 {type:'listen',q:'Nghe và chọn hình đúng',say:'cheese',opts:['🐑','🧀','👟'],ans:1},
 {type:'match',q:'Nối từ với hình',pairs:[['ship','🚢'],['shoe','👟'],['chair','🪑'],['chick','🐤']]},
 {type:'fill',q:'I can see a ___ip on the sea.',ans:['sh']}]},
{id:'p3',type:'phonics',title:'Âm ee và ea /iː/',video:yt('phonics ee ea long e song'),qs:[
 {type:'listen',q:'Nghe và chọn hình đúng',say:'bee',opts:['🐝','🐻','🍌'],ans:0},
 {type:'mcq',q:'Từ nào KHÔNG có âm /iː/?',opts:['tea','sea','ten'],ans:2},
 {type:'drop',q:'Kéo từ vào đúng hình',cards:[['🌳','tree'],['🍵','tea'],['🦶','feet'],['🌊','sea']]}]},
{id:'c1',type:'cambridge',title:'Movers Listening · Part 1',video:yt('Cambridge Movers listening part 1'),qs:[
 {type:'lines',q:'Nghe và nối tên với bạn trong tranh. Có một ví dụ.',scene:'park',h:460,names:['Ben','Dan','May','Eva','Lucy'],ex:'Ben',
  spots:[{...P(330,372),a:'Ben'},{...P(150,316),a:'Dan'},{...P(700,146),a:'May'},{...P(300,206),a:'Eva'},{...P(505,300),a:'Lucy'},{...P(570,170),a:''}],
  say:"Look at the picture. Can you see the boy on the bike? That's Ben. Now listen. Dan is playing football. He is kicking a red ball. May is on the hill. She is flying a yellow kite. Eva likes reading. She is sitting on the bench with her book. And Lucy is next to the water. She is giving bread to the ducks."}]},
{id:'c2',type:'cambridge',title:'Animals at the zoo',video:yt('zoo animals vocabulary for kids'),qs:[
 {type:'drop',q:'Kéo tên con vật vào đúng hình',cards:[['🐘','elephant'],['🦒','giraffe'],['🐒','monkey'],['🦁','lion']]},
 {type:'mcq',q:'Which animal has a very long neck?',opts:['a giraffe','a monkey','a lion'],ans:0},
 {type:'fill',q:'The elephant is very ___ . It is not small.',ans:['big|large']}]},
{id:'c3',type:'cambridge',title:'Starters Reading · Look and read',video:yt('Cambridge Starters reading and writing'),qs:[
 {type:'mcq',q:'🍎 This is an …',opts:['apple','orange','egg'],ans:0},
 {type:'mcq',q:'⚽ The children are playing …',opts:['tennis','football','basketball'],ans:1},
 {type:'fill',q:'🍌🍌🍌 There are three ___ on the table.',ans:['bananas']},
 {type:'order',q:'Sắp xếp thành câu đúng',ans:'My school bag is blue'}]},
{id:'g1',type:'giaotiep',title:'Chào hỏi · Greetings',video:yt('greetings song for kids hello how are you'),qs:[
 {type:'listen',q:'Nghe và chọn câu đúng',say:'Good morning, class!',opts:['Good morning','Good night','Goodbye'],ans:0},
 {type:'mcq',q:'A: How are you?  B: …',opts:["I'm fine, thank you.","I'm ten.","My name is An."],ans:0},
 {type:'mcq',q:"A: What's your name?  B: …",opts:['I am nine.','My name is Lan.','Yes, I am.'],ans:1},
 {type:'order',q:'Sắp xếp thành câu đúng',ans:'Nice to meet you'}]},
{id:'g2',type:'giaotiep',title:'Ở căng tin · At the canteen',video:yt('ordering food English for kids'),qs:[
 {type:'match',q:'Nối từ tiếng Anh với nghĩa',pairs:[['rice','cơm'],['noodles','mì'],['milk','sữa'],['chicken','thịt gà']]},
 {type:'mcq',q:'A: What would you like?  B: …',opts:["I'd like some noodles, please.","I like blue.","It's on the table."],ans:0},
 {type:'fill',q:'Can I ___ some water, please?',ans:['have|get']},
 {type:'order',q:'Sắp xếp thành câu đúng',ans:'I would like orange juice'}]},
{id:'g3',type:'giaotiep',title:'Hỏi đường · Where is the library?',video:yt('asking for directions English for kids'),qs:[
 {type:'mcq',q:'Where is the library?',opts:["It's next to the park.","It's sunny.","It's a book."],ans:0},
 {type:'fill',q:'Go ___ and turn left.',ans:['straight']},
 {type:'listen',q:'Nghe và chọn mũi tên đúng',say:'Turn right',opts:['⬅️','➡️','⬆️'],ans:1}]},
];
