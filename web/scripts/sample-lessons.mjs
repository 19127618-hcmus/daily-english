// Bài mẫu (toàn bộ bằng tiếng Anh). Dùng cho: npm run seed-demo
const yt = (q) => 'https://www.youtube.com/results?search_query=' + encodeURIComponent(q);
const P = (x, y) => ({ x: x / 800, y: y / 460 });
export const LESSONS=[
{id:'p1',type:'phonics',title:'Short a /æ/',video:yt('phonics short a song for kids'),qs:[
 {type:'listen',q:'Listen and choose the right picture',say:'cat',opts:['🐱','🐶','🐟'],ans:0},
 {type:'mcq',q:'Which word has the /æ/ sound, like in “cat”?',opts:['bag','bed','pig'],ans:0},
 {type:'fill',q:'The c___t sits on the m___t.',ans:['a','a']},
 {type:'order',q:'Put the words in order',ans:'Sam has a red hat'}]},
{id:'p2',type:'phonics',title:'Sounds sh and ch',video:yt('phonics sh ch digraph song'),qs:[
 {type:'listen',q:'Listen and choose the right picture',say:'ship',opts:['🚢','🧀','🍒'],ans:0},
 {type:'listen',q:'Listen and choose the right picture',say:'cheese',opts:['🐑','🧀','👟'],ans:1},
 {type:'match',q:'Match the words to the pictures',pairs:[['ship','🚢'],['shoe','👟'],['chair','🪑'],['chick','🐤']]},
 {type:'fill',q:'I can see a ___ip on the sea.',ans:['sh']}]},
{id:'p3',type:'phonics',title:'Long e: ee and ea /iː/',video:yt('phonics ee ea long e song'),qs:[
 {type:'listen',q:'Listen and choose the right picture',say:'bee',opts:['🐝','🐻','🍌'],ans:0},
 {type:'mcq',q:'Which word does NOT have the /iː/ sound?',opts:['tea','sea','ten'],ans:2},
 {type:'drop',q:'Drag each word to the right picture',cards:[['🌳','tree'],['🍵','tea'],['🦶','feet'],['🌊','sea']]}]},
{id:'c1',type:'cambridge',title:'Movers Listening · Part 1',video:yt('Cambridge Movers listening part 1'),qs:[
 {type:'lines',q:'Listen and draw lines from the names to the children. There is one example.',scene:'park',h:460,names:['Ben','Dan','May','Eva','Lucy'],ex:'Ben',
  spots:[{...P(330,372),a:'Ben'},{...P(150,316),a:'Dan'},{...P(700,146),a:'May'},{...P(300,206),a:'Eva'},{...P(505,300),a:'Lucy'},{...P(570,170),a:''}],
  say:"Look at the picture. Can you see the boy on the bike? That's Ben. Now listen. Dan is playing football. He is kicking a red ball. May is on the hill. She is flying a yellow kite. Eva likes reading. She is sitting on the bench with her book. And Lucy is next to the water. She is giving bread to the ducks."}]},
{id:'c2',type:'cambridge',title:'Animals at the zoo',video:yt('zoo animals vocabulary for kids'),qs:[
 {type:'drop',q:'Drag each animal name to the right picture',cards:[['🐘','elephant'],['🦒','giraffe'],['🐒','monkey'],['🦁','lion']]},
 {type:'mcq',q:'Which animal has a very long neck?',opts:['a giraffe','a monkey','a lion'],ans:0},
 {type:'fill',q:'The elephant is very ___ . It is not small.',ans:['big|large']}]},
{id:'c3',type:'cambridge',title:'Starters Reading · Look and read',video:yt('Cambridge Starters reading and writing'),qs:[
 {type:'mcq',q:'🍎 This is an …',opts:['apple','orange','egg'],ans:0},
 {type:'mcq',q:'⚽ The children are playing …',opts:['tennis','football','basketball'],ans:1},
 {type:'fill',q:'🍌🍌🍌 There are three ___ on the table.',ans:['bananas']},
 {type:'order',q:'Put the words in order',ans:'My school bag is blue'}]},
{id:'g1',type:'giaotiep',title:'Greetings · Hello!',video:yt('greetings song for kids hello how are you'),qs:[
 {type:'listen',q:'Listen and choose the right answer',say:'Good morning, class!',opts:['Good morning','Good night','Goodbye'],ans:0},
 {type:'mcq',q:'A: How are you?  B: …',opts:["I'm fine, thank you.","I'm ten.","My name is An."],ans:0},
 {type:'mcq',q:"A: What's your name?  B: …",opts:['I am nine.','My name is Lan.','Yes, I am.'],ans:1},
 {type:'order',q:'Put the words in order',ans:'Nice to meet you'}]},
{id:'g2',type:'giaotiep',title:'At the canteen',video:yt('ordering food English for kids'),qs:[
 {type:'match',q:'Match the food words to the pictures',pairs:[['rice','🍚'],['noodles','🍜'],['milk','🥛'],['chicken','🍗']]},
 {type:'mcq',q:'A: What would you like?  B: …',opts:["I'd like some noodles, please.","I like blue.","It's on the table."],ans:0},
 {type:'fill',q:'Can I ___ some water, please?',ans:['have|get']},
 {type:'order',q:'Put the words in order',ans:'I would like orange juice'}]},
{id:'g3',type:'giaotiep',title:'Where is the library?',video:yt('asking for directions English for kids'),qs:[
 {type:'mcq',q:'Where is the library?',opts:["It's next to the park.","It's sunny.","It's a book."],ans:0},
 {type:'fill',q:'Go ___ and turn left.',ans:['straight']},
 {type:'listen',q:'Listen and choose the right arrow',say:'Turn right',opts:['⬅️','➡️','⬆️'],ans:1}]},
];
