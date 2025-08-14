const express = require("express");
const cors = require("cors");
const app = express();

const PORT = 5000;
// frontend 에서 a 에 값을 1을 보내면 {홍길동1: 3} 을 찾아서 3을 frontend 에 보낸다
// 반복문을 활용해서 slice 를 활용하여 마지막 문자열을 짤라서 parseInt 를 활용하여 값이 같은
//것을 찾아서 보내준다.
//문제 수정 1 보내면 3 찾고, 2 보내면 13 찾고 3 보내면 23찾고
var li = [{ 홍길동1: 3 }, { 홍길동2: 13 }, { 홍길동3: 23 }, { 홍길동4: 33 }];

//

//미들웨어
app.use(cors());
app.use(express.json());

//라우트
app.post("/api/submit", (req, res) => {
  const { a, b } = req.body;
  const restData = `안녕하세요 저는 이름은 ${a} 이고, 나이는 ${b} 입니다`;
  console.log("받은 이름:", a);
  console.log("받은 나이", b);
  res.status(200).json({ message: restData });
});

app.post("/api/hong", (req, res) => {
  const { a } = req.body;

  var keys = [];
  var values = [];
  for (const i of li) {
    var k = Object.keys(i);
    keys.push(k[0]);
    var v = Object.values(i);
    values.push(v[0]);
  }
  console.log(keys, values);

  const realKey = keys.filter((i) => parseInt(i.slice(-1)) == a);
  console.log("realKey");
  console.log(realKey);
  console.log("realKey[0]");
  console.log(realKey[0]);

  const result = li.filter((i) => realKey[0] in i);
  console.log("result[0]");
  console.log(result[0]);
  console.log("result");
  console.log(result);
  console.log(typeof result);

  const tmp = li.filter((i) => realKey[0] in i).map((j) => j[realKey[0]]);

  console.log(tmp);

  res.status(200).json({ message: result });
});

app.get("/a", (req, res) => {
  //   res.json({ a: li });
  const name = req.query.name;
  res.send(`name: ${name}`);
});
//서버 시작
app.listen(PORT, () => {
  console.log(`서버실행중: https://localhost:${PORT}`);
});
