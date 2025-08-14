const express = require("express");
const cors = require("cors");
const app = express();

const PORT = 5000;
//frontend에서 a에 값을 1을보내면 { 홍길동1: 3 } 를 찾아서 3을  frontend에 보낸다
//반복문을 활용해서 slice를 활용하여 마지막 문자열을 짤라서 parseInt를 활용하여 값이 같은 것을 찾아서 보내준다
var li = [{ 홍길동1: 3 }, { 홍길동2: 13 }, { 홍길동3: 23 }, { 홍길동4: 33 }];
//미들웨어
app.use(cors());
app.use(express.json());
var cnt = 0;
//라우트
app.post("/api/submit", (req, res) => {
  const { a, b } = req.body;
  console.log(typeof a);
  const resData = `안녕하세요  저는 이름은 ${a} 이고 ,나이는 ${b} 입니다`;
  console.log("받은 이름:", a, b);
  var keys = [];
  var values = [];
  for (const i of li) {
    var k = Object.keys(i);
    keys.push(k[0]);
    var v = Object.values(i);
    // console.log(k, v);
    values.push(v[0]);
  }
  console.log(keys, values);
  var re = 0;
  for (let i = 0; i < keys.length; i++) {
    var u = parseInt(keys[i].slice(-1));
    console.log(u);
    if (u == a) re = values[i];
  }
  //코드는 1을 보내면 홍길동1의 마지막 문자 1에 대응되는 3을 반환 
  console.log(re);
  res.send(re);
});

app.get("/a", (req, res) => {
  res.json({ a: li });
});
//서버 시작
app.listen(PORT, () => {
  console.log(`서버실행중: http://localhost:${PORT}`);
});
