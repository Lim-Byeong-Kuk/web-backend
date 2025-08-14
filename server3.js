const express = require("express");
const cors = require("cors");
const app = express();

const PORT = 5000;

// 반복문을 활용해서 slice 를 활용하여 마지막 문자열을 짤라서 parseInt 를 활용하여 값이 같은
//것을 찾아서 보내준다.
// {"홍길동1" : 17 +117 + ..., "김말자1": 256+756 + ...}
var li = [
  { 홍길동1: 17, 김말자1: 256 },
  { 홍길동1: 117, 김말자1: 756 },
  { 홍길동1: 217, 김말자1: 856 },
  { 홍길동1: 317, 김말자1: 956 },
];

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
  var obj = {};
  var sumHong = li.map((i) => i.홍길동1).reduce((acc, j) => acc + j, 0);
  var sumKim = li.map((i) => i.김말자1).reduce((acc, j) => acc + j, 0);
  var obj = { 홍길동1: sumHong, 김말자1: sumKim };
  console.log(obj);
  res.status(200).json({ message: obj });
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
